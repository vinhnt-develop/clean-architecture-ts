import { z } from "zod";

export function successResponseSchema<T extends z.ZodType>(data: T) {
  return z.object({ status: z.literal("success"), message: z.string(), data });
}

export const errorResponseSchema = z.object({
  status: z.literal("error"),
  message: z.string(),
  errorCode: z.string().optional(),
  details: z.record(z.string(), z.unknown()).optional(),
});

export const apiErrorResponses = {
  429: {
    description: "API rate limit exceeded (when enabled)",
    content: { "application/json": { schema: errorResponseSchema } },
  },
  500: {
    description: "Unexpected server error",
    content: { "application/json": { schema: errorResponseSchema } },
  },
};
