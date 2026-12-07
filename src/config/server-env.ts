import "server-only";

import { z } from "zod";

const serverEnvSchema = z.object({
  APP_BASE_URL: z.url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  CRON_SECRET: z.string().min(1).optional(),
  EMAIL_PROVIDER_API_KEY: z.string().min(1).optional(),
  EMAIL_FROM: z.email().optional(),
  DATABASE_URL: z.url().optional(),
  HOLIDAY_FETCH_TIMEOUT_MS: z.coerce.number().int().positive().default(5_000),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseServerEnv(
  source: Record<string, string | undefined>,
): ServerEnv {
  const result = serverEnvSchema.safeParse(source);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid server environment configuration: ${details}`);
  }

  return result.data;
}

export function getServerEnv(): ServerEnv {
  return parseServerEnv({
    APP_BASE_URL: process.env.APP_BASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    CRON_SECRET: process.env.CRON_SECRET,
    EMAIL_PROVIDER_API_KEY: process.env.EMAIL_PROVIDER_API_KEY,
    EMAIL_FROM: process.env.EMAIL_FROM,
    DATABASE_URL: process.env.DATABASE_URL,
    HOLIDAY_FETCH_TIMEOUT_MS: process.env.HOLIDAY_FETCH_TIMEOUT_MS,
  });
}
