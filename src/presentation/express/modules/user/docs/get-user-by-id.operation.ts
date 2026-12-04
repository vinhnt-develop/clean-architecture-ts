import type { RouteConfig } from "@asteasolutions/zod-to-openapi";
import {
  apiErrorResponses,
  errorResponseSchema,
} from "@/presentation/express/responses/rest-response.schema.js";
import { getUserByIdParams, getUserByIdResult } from "../dtos/user.http.dto.js";

export const getUserByIdOperation = {
  method: "get",
  path: "/:id",
  summary: "Read a public user sample",
  tags: ["Users"],
  request: { params: getUserByIdParams },
  responses: {
    ...apiErrorResponses,
    200: {
      description: "User ID and display name",
      content: { "application/json": { schema: getUserByIdResult } },
    },
    400: {
      description: "Invalid user ID",
      content: { "application/json": { schema: errorResponseSchema } },
    },
    404: {
      description: "User not found",
      content: { "application/json": { schema: errorResponseSchema } },
    },
  },
} satisfies RouteConfig;
