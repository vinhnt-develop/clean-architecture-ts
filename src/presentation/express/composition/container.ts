import { createServer } from "node:http";
import { Redis } from "ioredis";
import { GetUserByIdUseCase } from "../../../application/user/use-cases/index.js";
import type { IUserRepository } from "../../../domain/user/repositories/user.repository.js";
import { RedisRateLimitBackend } from "../../../infrastructure/cache/redis/redis-rate-limit.js";
import { readEnvironment } from "../../../infrastructure/config/joi/env.config.js";
import { readDatabaseOptions } from "../../../infrastructure/database/drizzle/connection-options.js";
import { createDatabase } from "../../../infrastructure/database/drizzle/database.js";
import { UserRepositoryDrizzle } from "../../../infrastructure/database/drizzle/repositories/user.repository.js";
import { PinoLoggerService } from "../../../infrastructure/logger/pino/index.js";
import { ExpressApplication } from "../app.js";
import { DocsRouter } from "../docs/docs.routes.js";
import { ApiDocumentation } from "../docs/openapi.js";
import { createApiRateLimiter } from "../middleware/rate-limit/api-rate-limit.middleware.js";
import { HealthModule } from "../modules/health/health.module.js";
import { UserModule } from "../modules/user/user.module.js";
import { HttpPlatform } from "../platform.js";
import { API_PREFIX, API_V1_SEGMENT } from "../routes/api-paths.js";
import { createApiRouter } from "../routes/api.routes.js";
import { RouteRegistrar } from "../routes/route-registrar.js";
import { RouteRegistry, type RouteMount } from "../routes/route-registry.js";
import { RuntimeResources } from "./runtime-resources.js";
import { HttpServer, ServerReadiness } from "./server.js";

/**
 * Điểm ghép dependency của tiến trình HTTP. Hàm này chọn implementation
 * và truyền chúng qua constructor. main.ts gọi start() để mở cổng.
 */
export function createContainer(env: NodeJS.ProcessEnv): HttpServer {
  // Kiểm tra cấu hình runtime và PostgreSQL trước khi tạo các tài nguyên.
  const config = readEnvironment(env);
  const databaseOptions = readDatabaseOptions(env);

  // Dùng một logger chung cho vòng đời server, request và lỗi kết nối.
  const logger = new PinoLoggerService({
    production: config.NODE_ENV === "production",
    level: config.LOG_LEVEL,
  });
  logger.info(`Starting Express (environment: ${config.NODE_ENV})`);
  logger.info("Runtime configuration validated; Pino logger ready");

  // Drizzle dùng pool PostgreSQL để truy vấn. Listener này ghi lỗi ở các
  // kết nối nhàn rỗi. Kết nối lúc khởi động được kiểm tra riêng trong HttpServer.
  const database = createDatabase(databaseOptions);
  const { db, pool } = database;
  pool.on("error", (error) =>
    logger.error("Idle PostgreSQL connection failed", error.stack),
  );

  // Tạo Redis chỉ khi API bật rate limit và chọn Redis làm nơi lưu bộ đếm.
  // Khởi tạo client chưa mở socket. Lệnh Redis đầu tiên sẽ mở kết nối.
  let redisBackend: RedisRateLimitBackend | undefined;
  if (
    config.APP_RATE_LIMIT_MAX > 0 &&
    config.APP_RATE_LIMIT_STORE === "redis"
  ) {
    const redis = new Redis({
      host: config.REDIS_HOST,
      port: config.REDIS_PORT,
      username: config.REDIS_USERNAME || undefined,
      password: config.REDIS_PASSWORD || undefined,
      lazyConnect: true,
      // Giới hạn riêng thời gian mở kết nối, chờ lệnh và số lần thử lại.
      connectTimeout: 2_000,
      commandTimeout: 2_000,
      maxRetriesPerRequest: 1,
    });
    redis.on("error", (error) =>
      logger.error("Redis rate-limit connection failed", error.stack),
    );
    redisBackend = new RedisRateLimitBackend(
      redis,
      config.REDIS_RATE_LIMIT_PREFIX,
    );
  }

  // PostgreSQL luôn bắt buộc. Redis chỉ tham gia kiểm tra và đóng tài nguyên
  // khi được chọn làm store. Readiness dùng cùng danh sách để phản ánh khả năng phục vụ.
  const resources = new RuntimeResources([
    { name: "PostgreSQL", resource: database },
    ...(redisBackend
      ? [{ name: "Redis rate-limit store", resource: redisBackend }]
      : []),
  ]);
  if (!redisBackend) {
    const rateLimit = config.APP_RATE_LIMIT_MAX > 0 ? "in-memory" : "disabled";
    logger.info(`Redis not enabled (API rate limit: ${rateLimit})`);
  }
  const readiness = new ServerReadiness(resources);

  // Registrar thu thập route đã đăng ký. HttpServer ghi danh sách sau khi hạ tầng sẵn sàng.
  // UserModule tự khai báo /users. Use case nhận repository qua hợp đồng Domain.
  const endpoints: string[] = [];
  const documentation = config.APP_API_DOCUMENT
    ? new ApiDocumentation()
    : undefined;
  const registrar = new RouteRegistrar(
    (endpoint) => endpoints.push(endpoint),
    "",
    (operation) => documentation?.register(operation),
  );
  const apiRegistrar = registrar.at(API_PREFIX);
  const userRepository: IUserRepository = new UserRepositoryDrizzle(db);
  const apiModules = [
    new UserModule(
      new GetUserByIdUseCase(userRepository),
      apiRegistrar.at(API_V1_SEGMENT),
    ),
  ];
  const healthModule = new HealthModule(readiness, registrar);
  const apiRouter = createApiRouter(
    new RouteRegistry(apiModules),
    apiRegistrar,
  );
  const docs = documentation
    ? new DocsRouter(documentation.build(), registrar)
    : undefined;

  // Rate limit áp dụng riêng cho mount /api. Thiếu Redis store thì middleware
  // dùng bộ nhớ tiến trình. Giới hạn bằng 0 thì bỏ qua middleware này.
  const apiMiddleware =
    config.APP_RATE_LIMIT_MAX > 0
      ? [
          createApiRateLimiter({
            windowMs: config.APP_RATE_LIMIT_WINDOW_MS,
            maxRequests: config.APP_RATE_LIMIT_MAX,
            store: redisBackend,
          }),
        ]
      : [];

  // Health và Docs tự cung cấp path cùng router. API router ghép /v1 bên dưới /api.
  const mounts: RouteMount[] = [
    healthModule,
    {
      path: API_PREFIX,
      router: apiRouter,
      middleware: apiMiddleware,
    },
    ...(docs ? [docs] : []),
  ];

  // Nền HTTP cấu hình request logging, Helmet, compression, CORS và trust proxy.
  // ExpressApplication đăng ký router giữa middleware nền và nhóm xử lý 404/lỗi.
  const platform = new HttpPlatform(
    {
      corsOrigins: config.APP_CORS_ORIGINS.split(",")
        .map((origin) => origin.trim())
        .filter(Boolean),
      compressionEnabled: config.APP_COMPRESSION_ENABLED,
      trustedProxies: config.APP_TRUSTED_PROXIES.split(",")
        .map((proxy) => proxy.trim())
        .filter(Boolean),
    },
    logger,
  );
  const { app } = new ExpressApplication({
    platform,
    routes: new RouteRegistry(mounts),
  });

  if (!config.APP_API_DOCUMENT) logger.info("Swagger UI disabled");

  // Đặt timeout nhận dữ liệu HTTP ở listener. HttpServer sở hữu việc mở cổng,
  // đánh dấu readiness và đóng tài nguyên khi shutdown.
  const listener = createServer(
    {
      headersTimeout: config.APP_HTTP_HEADERS_TIMEOUT_MS,
      requestTimeout: config.APP_HTTP_REQUEST_TIMEOUT_MS,
      keepAliveTimeout: config.APP_HTTP_KEEP_ALIVE_TIMEOUT_MS,
    },
    app,
  );
  return new HttpServer(listener, resources, readiness, logger, {
    host: config.APP_HOST,
    port: config.APP_PORT,
    shutdownTimeoutMs: config.APP_SHUTDOWN_TIMEOUT_MS,
    endpoints,
  });
}
