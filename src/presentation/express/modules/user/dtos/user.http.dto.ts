import { z } from "zod";
import { successResponseSchema } from "../../../responses/rest-response.schema.js";

const userId = z
  .guid()
  .meta({
    description: "User UUID",
    example: "ee17a2d8-1a65-4c19-88ef-177e0383f912",
  });

export const getUserByIdParams = z.object({ id: userId });

const publicUser = z.object({
  id: userId,
  fullName: z
    .string()
    .meta({ description: "Display name", example: "Nguyễn Minh An" }),
});

export const getUserByIdResult = successResponseSchema(publicUser);
