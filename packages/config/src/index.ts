/**
 * @nexora/config
 * Shared configuration with Zod validation.
 * Environment variables loaded and validated here.
 */

import { z } from "zod";

const envSchema = z.object({
  NEXORA_SUPABASE_URL: z.string().url(),
  NEXORA_SUPABASE_ANON_KEY: z.string().min(1),
  NEXORA_SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  NEXORA_FFMPEG_PATH: z.string().default("ffmpeg"),
  NEXORA_WORKER_PORT: z.string().transform(Number).default("3001"),
  NEXORA_AI_PROVIDER: z.enum(["mock", "openai", "anthropic"]).default("mock"),
  NEXORA_OPENAI_API_KEY: z.string().optional(),
  NEXORA_META_APP_ID: z.string().optional(),
  NEXORA_META_APP_SECRET: z.string().optional(),
  NEXORA_META_REDIRECT_URI: z.string().url().optional(),
  NEXORA_ENABLE_MOCK_SOCIAL: z
    .string()
    .transform((val) => val === "true")
    .default("true"),
  NEXORA_ENABLE_PAID_AI: z
    .string()
    .transform((val) => val === "true")
    .default("false"),
  NEXORA_ENABLE_PAID_VIDEO: z
    .string()
    .transform((val) => val === "true")
    .default("false"),
  NEXORA_LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

export type Env = z.infer<typeof envSchema>;

let cachedEnv: Env | null = null;

export function loadEnv(): Env {
  if (cachedEnv) return cachedEnv;

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const missing = Object.keys(parsed.error.flatten().fieldErrors);
    throw new Error(`Missing or invalid environment variables: ${missing.join(", ")}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

export function getEnv(): Env {
  return loadEnv();
}

export function isMockSocial(): boolean {
  return getEnv().NEXORA_ENABLE_MOCK_SOCIAL;
}

export function isPaidAIEnabled(): boolean {
  return getEnv().NEXORA_ENABLE_PAID_AI;
}

export function isPaidVideoEnabled(): boolean {
  return getEnv().NEXORA_ENABLE_PAID_VIDEO;
}

export function getAiProvider(): Env["NEXORA_AI_PROVIDER"] {
  return getEnv().NEXORA_AI_PROVIDER;
}
