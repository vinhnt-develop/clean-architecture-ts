import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { parse } from "@babel/parser";

const sourceRoot = fileURLToPath(new URL(".", import.meta.url));
const dependencies = {
  "shared-kernel": ["shared-kernel"],
  domain: ["domain", "shared-kernel"],
  application: ["application", "domain", "shared-kernel"],
  infrastructure: [
    "infrastructure",
    "application",
    "domain",
    "shared-kernel",
    "external",
  ],
  presentation: ["presentation", "application", "shared-kernel", "external"],
  composition: [
    "composition",
    "presentation",
    "infrastructure",
    "application",
    "domain",
    "shared-kernel",
    "external",
  ],
};
const layers = Object.keys(dependencies).filter((layer) => layer !== "composition");

function layerOf(file) {
  const [layer, adapter, directory] = path
    .relative(sourceRoot, file)
    .split(path.sep);
  if (
    layer === "presentation" &&
    adapter === "express" &&
    directory === "composition"
  ) {
    return "composition";
  }
  return layer;
}

function importTargets(node) {
  if (!node || typeof node !== "object") return [];
  if (Array.isArray(node)) return node.flatMap(importTargets);
  if (
    [
      "ImportDeclaration",
      "ExportNamedDeclaration",
      "ExportAllDeclaration",
      "ImportExpression",
    ].includes(node.type) &&
    node.source
  ) {
    return [node.source.value];
  }
  if (node.type === "TSImportType")
    return [node.argument?.value ?? node.source?.value];
  return Object.values(node).flatMap(importTargets);
}

function violations(file, source) {
  const allowed = dependencies[layerOf(file)];
  const syntax = parse(source, {
    sourceType: "module",
    plugins: ["typescript"],
    createImportExpressions: true,
  });
  return importTargets(syntax.program).filter((specifier) => {
    if (typeof specifier !== "string" || specifier.startsWith("#")) return true;
    if (specifier.startsWith("@/")) {
      const [layer, ...segments] = specifier.slice(2).split("/");
      if (
        !layers.includes(layer) ||
        segments.length === 0 ||
        segments.some((segment) => !segment || segment === "." || segment === ".." || segment.includes("\\"))
      ) return true;
      return !allowed.includes(layerOf(path.join(sourceRoot, layer, ...segments)));
    }
    const target = specifier.startsWith(".")
      ? layerOf(path.resolve(path.dirname(file), specifier))
      : "external";
    return !allowed.includes(target);
  });
}

test("TypeScript imports and exports follow layer boundaries", () => {
  const errors = [];
  for (const layer of layers) {
    const dir = path.join(sourceRoot, layer);
    for (const entry of readdirSync(dir, {
      recursive: true,
      withFileTypes: true,
    })) {
      if (!entry.isFile() || !entry.name.endsWith(".ts")) continue;
      const file = path.join(entry.parentPath, entry.name);
      for (const specifier of violations(file, readFileSync(file, "utf8"))) {
        errors.push(
          `${path.relative(sourceRoot, file)} → ${specifier ?? "computed import"}`,
        );
      }
    }
  }
  assert.deepEqual(errors, []);
});

test("only the Express composition boundary can wire infrastructure into HTTP", () => {
  const express = path.join(sourceRoot, "presentation", "express");
  assert.deepEqual(
    violations(
      path.join(express, "composition", "wiring.ts"),
      'import "../../../infrastructure/database.js";',
    ),
    [],
  );
  assert.deepEqual(
    violations(
      path.join(express, "controller.ts"),
      'import "@/presentation/express/composition/container.js"; import "../../infrastructure/database.js";',
    ),
    ["@/presentation/express/composition/container.js", "../../infrastructure/database.js"],
  );
});

test("architecture check catches type imports, re-exports and dynamic imports across layers", () => {
  const file = path.join(sourceRoot, "application", "fixture.ts");
  const invalid = [
    "@/infrastructure/storage.js",
    "../presentation/express/app.js",
    "express",
    "@/other/tool.js",
  ];
  assert.deepEqual(
    violations(
      file,
      `
    import type { Storage } from "${invalid[0]}";
    export * from "${invalid[1]}";
    const adapter = import("${invalid[2]}");
    import "${invalid[3]}";
    import type { User } from "@/domain/user/entities/user.js";
  `,
    ),
    invalid,
  );
});
