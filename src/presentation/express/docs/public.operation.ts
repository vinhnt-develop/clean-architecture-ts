import type { RouteConfig } from "@asteasolutions/zod-to-openapi";
import { statusResponse } from "../controllers/public.controller.js";

export const publicStatusOperation = {
  method: "get",
  path: "/public",
  summary: "Check that the API is responding",
  responses: {
    200: {
      description: "Service is running",
      content: { "application/json": { schema: statusResponse } },
    },
  },
} satisfies RouteConfig;
