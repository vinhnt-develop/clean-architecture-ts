import type { RequestHandler } from "express";
import { z } from "zod";
import { RestResponse } from "../responses/rest.response.js";
import { successResponseSchema } from "../responses/rest-response.schema.js";

export const statusResponse = successResponseSchema(
  z.object({ message: z.string() }),
);

export const getPublicStatus: RequestHandler = (_request, response) => {
  response.json(
    statusResponse.parse(
      RestResponse.success({ message: "User template is running" }),
    ),
  );
};
