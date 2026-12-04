import assert from "node:assert/strict";
import { createServer } from "node:http";
import test from "node:test";
import request from "supertest";
import { z } from "zod";
import { ExpressApplication } from "../../../../dist/presentation/express/app.js";
import { RuntimeResources } from "../../../../dist/presentation/express/composition/runtime-resources.js";
import { DocsRouter } from "../../../../dist/presentation/express/docs/docs.routes.js";
import { ApiDocumentation } from "../../../../dist/presentation/express/docs/openapi.js";
import { createApiRateLimiter } from "../../../../dist/presentation/express/middleware/rate-limit/api-rate-limit.middleware.js";
import { HealthModule } from "../../../../dist/presentation/express/modules/health/health.module.js";
import { UserModule } from "../../../../dist/presentation/express/modules/user/user.module.js";
import { HttpPlatform } from "../../../../dist/presentation/express/platform.js";
import { API_PREFIX } from "../../../../dist/presentation/express/routes/api-paths.js";
import { createApiRouter } from "../../../../dist/presentation/express/routes/api.routes.js";
import { RouteRegistrar } from "../../../../dist/presentation/express/routes/route-registrar.js";
import { RouteRegistry } from "../../../../dist/presentation/express/routes/route-registry.js";
import {
  HttpServer,
  ServerReadiness,
} from "../../../../dist/presentation/express/composition/server.js";

const id = "ee17a2d8-1a65-4c19-88ef-177e0383f912";
const user = {
  id,
  fullName: "Example User",
  email: "private@example.com",
  phone: "+84775922008",
  password: "private",
};

function setup(overrides = {}) {
  const errors = [];
  const logs = [];
  const documentation = overrides.apiDocument
    ? new ApiDocumentation()
    : undefined;
  const registrar = new RouteRegistrar(
    (endpoint) => logs.push(`Express endpoint registered: ${endpoint}`),
    "",
    (operation) => documentation?.register(operation),
  );
  const userModule = new UserModule(
    overrides.getUserById ?? {
      async execute() {
        return user;
      },
    },
    registrar.at("/api/v1"),
  );
  const health = new HealthModule(
    overrides.readiness ?? {
      async isReady() {
        return true;
      },
    },
    registrar,
  );
  const mounts = [
    health,
    {
      path: API_PREFIX,
      router: createApiRouter(
        new RouteRegistry([userModule]),
        registrar.at(API_PREFIX),
      ),
      middleware: overrides.apiMiddleware,
    },
  ];
  if (documentation)
    mounts.push(new DocsRouter(documentation.build(), registrar));
  const platform = new HttpPlatform(
    { corsOrigins: overrides.corsOrigins ?? [], compressionEnabled: true },
    {
      info(message) {
        logs.push(message);
      },
      error(...args) {
        errors.push(args);
      },
    },
  );
  const { app } = new ExpressApplication({
    platform,
    routes: new RouteRegistry(mounts),
  });
  return { http: request(app), errors, logs };
}

test("startup logs canonical endpoint patterns from their route declarations", async () => {
  const { http, logs } = setup({ apiDocument: true });
  const prefix = "Express endpoint registered: ";
  const registrations = () => logs.filter((line) => line.startsWith(prefix));
  const expected = [
    "GET /api/v1/users/:id",
    "GET /health/live",
    "GET /health/ready",
    "GET /api/v1/public",
    "GET /api-doc/openapi.json",
    "GET /api-doc/",
  ].map((line) => prefix + line);
  assert.deepEqual(registrations(), expected);
  await http.get(`/api/v1/users/${id}`).expect(200);
  assert.deepEqual(registrations(), expected);
  assert.ok(logs.some((line) => line.startsWith("HTTP GET 200")));
});

test("public endpoint and User lookup return the REST envelope", async () => {
  let seenId;
  const { http } = setup({
    getUserById: {
      async execute(userId) {
        seenId = userId;
        return user;
      },
    },
  });
  await http.get("/api/v1/public").expect(200);
  await http.get("/api/public").expect(200);
  await http.get("/api/v2/public").expect(404);
  const { body } = await http.get(`/api/v1/users/${id}`).expect(200);
  assert.equal(seenId, id);
  assert.equal(body.status, "success");
  assert.deepEqual(body.data, { id, fullName: user.fullName });
});

test("the injected rate limiter applies to API routes and leaves probes available", async () => {
  const limiter = createApiRateLimiter({
    windowMs: 60_000,
    maxRequests: 1,
  });
  const { http } = setup({
    apiDocument: true,
    apiMiddleware: [limiter],
  });
  await http.get("/api/v1/public").expect("RateLimit", /r=0/).expect(200);
  await http.get(`/api/v1/users/${id}`).expect(429, {
    status: "error",
    message: "Too many requests",
    errorCode: "RATE_LIMIT_EXCEEDED",
  });
  await http.get("/api/public").expect(429);
  await http.get("/health/live").expect(200);
  await http.get("/api-doc/openapi.json").expect(200);
});

test("health probes report traffic readiness without exposing database errors", async () => {
  let checks = 0;
  let databaseUp = true;
  const readiness = new ServerReadiness({
    async check() {
      checks += 1;
      if (!databaseUp) throw new Error("private connection details");
    },
  });
  const { http } = setup({ readiness });

  await http
    .get("/health/live")
    .expect("Cache-Control", "no-store")
    .expect(200, { status: "alive" });
  await http.get("/health/ready").expect(503, { status: "unavailable" });
  assert.equal(checks, 0);

  readiness.setAcceptingTraffic(true);
  await http.get("/health/ready").expect(200, { status: "ready" });
  databaseUp = false;
  await http.get("/health/ready").expect(503, { status: "unavailable" });
  await http.get("/health/live").expect(200, { status: "alive" });
  readiness.setAcceptingTraffic(false);
  await http.get("/health/ready").expect(503, { status: "unavailable" });
  assert.equal(checks, 2);
});

test("HTTP lifecycle disables readiness and closes the database once", async () => {
  let closed = 0;
  const logs = [];
  const database = {
    async check() {
      return ["PostgreSQL", "Redis rate-limit store"];
    },
    async close() {
      closed += 1;
    },
  };
  const readiness = new ServerReadiness(database);
  const listener = createServer();
  const server = new HttpServer(
    listener,
    database,
    readiness,
    { info: (message) => logs.push(message), error: assert.fail },
    {
      host: "127.0.0.1",
      port: 0,
      shutdownTimeoutMs: 1_000,
      endpoints: ["GET /health/live"],
    },
  );

  const starting = server.start();
  assert.equal(server.start(), starting);
  await starting;
  try {
    assert.equal(listener.listening, true);
    assert.deepEqual(logs.slice(0, 3), [
      "PostgreSQL ready",
      "Redis rate-limit store ready",
      "Express endpoint registered: GET /health/live",
    ]);
    assert.match(logs[3], /^Express listening/);
    assert.equal(await readiness.isReady(), true);
    const stopped = server.stop();
    assert.equal(await readiness.isReady(), false);
    assert.equal(server.stop(), stopped);
    await stopped;
    assert.equal(listener.listening, false);
    assert.equal(closed, 1);
    await assert.rejects(server.start(), /stopping or stopped/);
  } finally {
    await server.stop();
  }
});

test("shutdown requested during a startup check prevents the listener from opening", async () => {
  const pending = Promise.withResolvers();
  let closed = 0;
  const resources = {
    check: () => pending.promise,
    async close() {
      closed += 1;
    },
  };
  const readiness = new ServerReadiness(resources);
  const listener = createServer();
  const server = new HttpServer(
    listener,
    resources,
    readiness,
    { info() {}, error: assert.fail },
    { host: "127.0.0.1", port: 0, shutdownTimeoutMs: 1000 },
  );
  const starting = server.start();
  const stopping = server.stop();
  pending.resolve(["PostgreSQL"]);
  await Promise.all([starting, stopping]);
  assert.equal(listener.listening, false);
  assert.equal(await readiness.isReady(), false);
  assert.equal(closed, 1);
});

test("resource checks report dependency names in configuration order and identify failures", async () => {
  let redisAvailable = true;
  const resources = new RuntimeResources([
    { name: "PostgreSQL", resource: { async check() {}, async close() {} } },
    {
      name: "Redis rate-limit store",
      resource: {
        async check() {
          if (!redisAvailable) throw new Error("Redis is unavailable");
        },
        async close() {},
      },
    },
  ]);
  assert.deepEqual(await resources.check(), [
    "PostgreSQL",
    "Redis rate-limit store",
  ]);
  redisAvailable = false;
  await assert.rejects(
    resources.check(),
    /Redis rate-limit store check failed/,
  );
});

test("invalid UUID fails validation before the use case is called", async () => {
  const { http } = setup({
    getUserById: {
      async execute() {
        assert.fail("Unexpected use-case call");
      },
    },
  });
  const { body } = await http.get("/api/v1/users/not-a-uuid").expect(400);
  assert.equal(body.errorCode, "INVALID_FORMAT");
  const malformed = await http.get("/api/v1/users/%E0%A4%A").expect(400);
  assert.equal(malformed.body.errorCode, "INVALID_FORMAT");
});

test("missing users and retired routes return structured 404 errors", async () => {
  const { http } = setup({
    getUserById: {
      async execute() {
        return null;
      },
    },
  });
  const { body } = await http.get(`/api/v1/users/${id}`).expect(404);
  assert.equal(body.errorCode, "USER_NOT_FOUND");
  await http.post("/api/auth/sign-in").expect(404);
  await http.get("/api/files").expect(404);
});

test("async failure is logged and the client sees a generic 500", async () => {
  const { http, errors } = setup({
    getUserById: {
      async execute() {
        throw new Error("private implementation details");
      },
    },
  });
  const { body, headers } = await http.get(`/api/v1/users/${id}`).expect(500);
  assert.equal(body.message, "Internal server error");
  assert.equal(errors.length, 1);
  assert.ok(errors[0][0].includes(headers["x-request-id"]));
});

test("OpenAPI rejects a duplicate method and path", () => {
  const docs = new ApiDocumentation();
  const operation = { method: "get", path: "/api/v1/sample", responses: {} };
  docs.register(operation);
  assert.throws(() => docs.register(operation), /Duplicate OpenAPI operation/);
});

test("OpenAPI rejects a path parameter that does not match the DTO", () => {
  const docs = new ApiDocumentation();
  assert.throws(
    () =>
      docs.register({
        method: "get",
        path: "/api/v1/sample/{id}",
        request: { params: z.object({ wrong: z.string() }) },
        responses: {},
      }),
    /path parameters must match/,
  );
});

test("OpenAPI and CORS are enabled from explicit app config", async () => {
  const origin = "https://frontend.example";
  const { http } = setup({ apiDocument: true, corsOrigins: [origin] });
  const allowed = await http
    .get("/api/v1/public")
    .set("Origin", origin)
    .expect("Access-Control-Allow-Origin", origin);
  assert.equal(allowed.headers["x-powered-by"], undefined);
  assert.equal(allowed.headers["x-content-type-options"], "nosniff");
  const denied = await http
    .get("/api/v1/public")
    .set("Origin", "https://unlisted.example")
    .expect(200);
  assert.equal(denied.headers["access-control-allow-origin"], undefined);
  const { body } = await http.get("/api-doc/openapi.json").expect(200);
  assert.equal(body.openapi, "3.1.0");
  assert.deepEqual(body.servers, [{ url: "/api/v1" }]);
  assert.deepEqual(Object.keys(body.paths).sort(), ["/public", "/users/{id}"]);
  const operation = body.paths["/users/{id}"].get;
  assert.equal(operation.parameters[0].name, "id");
  assert.equal(operation.parameters[0].in, "path");
  assert.equal(operation.parameters[0].required, true);
  assert.equal(operation.parameters[0].schema.format, "uuid");
  assert.equal(operation.parameters[0].schema.example, id);
  const schema = operation.responses[200].content["application/json"].schema;
  assert.equal(
    schema.properties.data.properties.fullName.example,
    "Nguyễn Minh An",
  );
  const { body: actual } = await http.get(`/api/v1/users/${id}`).expect(200);
  assert.deepEqual(schema.required.sort(), Object.keys(actual).sort());
  assert.deepEqual(
    schema.properties.data.required.sort(),
    Object.keys(actual.data).sort(),
  );
  assert.ok(operation.responses[400].content["application/json"].schema);
  assert.ok(operation.responses[404].content["application/json"].schema);
  assert.ok(operation.responses[429].content["application/json"].schema);
  assert.ok(operation.responses[500].content["application/json"].schema);
  await http.get("/api-doc/").expect(200);
});

test("request ID is emitted and logged before error responses complete", async () => {
  const { http, logs } = setup();
  const { headers } = await http.get("/api/v1/users/not-a-uuid").expect(400);
  const requestId = headers["x-request-id"];
  assert.match(requestId, /^[\da-f-]{36}$/);
  const missing = await http.get("/api/missing").expect(404);
  assert.notEqual(missing.headers["x-request-id"], requestId);
  assert.ok(
    logs.some((line) => line.includes("GET 400") && line.includes(requestId)),
  );
});
