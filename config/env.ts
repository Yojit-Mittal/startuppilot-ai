import { z } from "zod";

const optionalNonEmpty = z.preprocess((value) => (value === "" ? undefined : value), z.string().min(1).optional());

const envSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  NEXT_PUBLIC_APP_NAME: z.string().min(1).optional(),
  NEXT_PUBLIC_APP_VERSION: z.string().min(1).optional(),
  NEXT_PUBLIC_BUILD_TIME: z.string().min(1).optional(),
  NEXT_PUBLIC_COMMIT_SHA: z.string().min(1).optional(),
  NEXT_PUBLIC_DEPLOYMENT_ENV: z.enum(["development", "staging", "production"]).optional(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: optionalNonEmpty,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: optionalNonEmpty,
  DATABASE_URL: z.string().url().optional(),
  DIRECT_URL: z.string().url().optional(),
  GEMINI_API_KEY: z.string().min(1).optional(),
  GEMINI_FREE_MODELS: z.string().min(1).optional(),
  JOB_WORKER_URL: z.string().url().optional(),
  JOB_WORKER_SECRET: z.string().min(16).optional(),
  QSTASH_TOKEN: z.string().min(1).optional(),
  QSTASH_PUBLISH_URL: z.string().url().optional(),
  ADMIN_USER_IDS: z.string().optional(),
  SEED_USER_ID: z.string().uuid().optional(),
  SEED_USER_EMAIL: z.string().email().optional(),
  NODE_ENV: z.enum(["development", "test", "production"]).optional(),
});

const _env = envSchema.safeParse({
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION,
  NEXT_PUBLIC_BUILD_TIME: process.env.NEXT_PUBLIC_BUILD_TIME,
  NEXT_PUBLIC_COMMIT_SHA: process.env.NEXT_PUBLIC_COMMIT_SHA,
  NEXT_PUBLIC_DEPLOYMENT_ENV: process.env.NEXT_PUBLIC_DEPLOYMENT_ENV,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  DATABASE_URL: process.env.DATABASE_URL,
  DIRECT_URL: process.env.DIRECT_URL,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  GEMINI_FREE_MODELS: process.env.GEMINI_FREE_MODELS,
  JOB_WORKER_URL: process.env.JOB_WORKER_URL,
  JOB_WORKER_SECRET: process.env.JOB_WORKER_SECRET,
  QSTASH_TOKEN: process.env.QSTASH_TOKEN,
  QSTASH_PUBLISH_URL: process.env.QSTASH_PUBLISH_URL,
  ADMIN_USER_IDS: process.env.ADMIN_USER_IDS,
  SEED_USER_ID: process.env.SEED_USER_ID,
  SEED_USER_EMAIL: process.env.SEED_USER_EMAIL,
  NODE_ENV: process.env.NODE_ENV,
});

if (!_env.success) {
  console.error("Invalid environment variables:", _env.error.format());
  throw new Error("Invalid environment variables");
}

export const env = _env.data;

export function getProductionEnv() {
  const result = envSchema
    .extend({
      NEXT_PUBLIC_APP_URL: z.string().url(),
      NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
      DATABASE_URL: z.string().url(),
      DIRECT_URL: z.string().url(),
    })
    .refine((value) => value.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || value.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
      message: "Either NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY is required.",
      path: ["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"],
    })
    .safeParse(env);

  if (!result.success) {
    throw new Error("Production environment is missing required deployment variables.");
  }

  return result.data;
}

export function getSupabaseEnv() {
  const result = z
    .object({
      NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
    })
    .safeParse({
      NEXT_PUBLIC_SUPABASE_URL: env.NEXT_PUBLIC_SUPABASE_URL,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    });

  if (!result.success) {
    throw new Error(
      "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local."
    );
  }

  return result.data;
}
