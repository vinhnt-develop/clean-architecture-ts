import Joi from "joi";
import type { PoolConfig } from "pg";

interface DatabaseEnvironment {
  DB_HOST: string;
  DB_PORT: number;
  DB_USERNAME: string;
  DB_PASSWORD: string;
  DB_DATABASE: string;
}

const schema = Joi.object<DatabaseEnvironment>({
  DB_HOST: Joi.string().trim().required(),
  DB_PORT: Joi.number().port().min(1).required(),
  DB_USERNAME: Joi.string().trim().required(),
  DB_PASSWORD: Joi.string().allow("").required(),
  DB_DATABASE: Joi.string().trim().required(),
}).unknown();

export function readDatabaseOptions(env: NodeJS.ProcessEnv): PoolConfig {
  const { value, error } = schema.validate(env);
  if (error)
    throw new Error(`Database config validation error: ${error.message}`);
  return {
    host: value.DB_HOST,
    port: value.DB_PORT,
    user: value.DB_USERNAME,
    password: value.DB_PASSWORD,
    database: value.DB_DATABASE,
    connectionTimeoutMillis: 5_000,
  };
}
