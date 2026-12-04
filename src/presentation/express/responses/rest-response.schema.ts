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
