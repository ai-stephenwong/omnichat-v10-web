import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'staging', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(8080),

  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string(),

  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_PREVIEW_SECRET: z.string().min(32),
  JWT_MFA_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRY: z.coerce.number().default(900),
  JWT_REFRESH_EXPIRY: z.coerce.number().default(604800),

  RESEND_API_KEY: z.string().min(1),
  RESEND_FROM_EMAIL: z.string().email().default('noreply@omnichat.ai'),

  SENTRY_DSN: z.string().optional(),

  APP_BASE_URL: z.string().url(),
  FRONTEND_URL: z.string().url(),
  CMS_URL: z.string().url(),

  GIT_COMMIT: z.string().optional(),
  GIT_COMMIT_TIME: z.string().optional(),
  DEPLOY_TIME: z.string().optional(),

  MEDIA_UPLOAD_DIR: z.string().default('./uploads'),
  MEDIA_MAX_SIZE_BYTES: z.coerce.number().default(10485760),
  MEDIA_CDN_BASE_URL: z.string().default('http://localhost:8080/uploads'),
});

export type Env = z.infer<typeof envSchema>;

let _env: Env | null = null;

export function getEnv(): Env {
  if (!_env) {
    const result = envSchema.safeParse(process.env);
    if (!result.success) {
      console.error('Invalid environment variables:', result.error.flatten().fieldErrors);
      throw new Error('Invalid environment variables');
    }
    _env = result.data;
  }
  return _env;
}

export function resetEnvCache(): void {
  _env = null;
}
