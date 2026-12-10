const { z } = require('zod');

const bool = z
  .enum(['true', 'false'])
  .default('false')
  .transform((value) => value === 'true');

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(7777),
  HOST: z.string().min(1).default('0.0.0.0'),
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
    .default('info'),
  TURSO_DATABASE_URL: z.string().min(1).default('file:./data/dev.db'),
  TURSO_AUTH_TOKEN: z.string().optional(),

  JWT_SECRET: z.string().min(32, 'must be at least 32 characters'),
  ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(15 * 60),
  REFRESH_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(7 * 24 * 60 * 60),
  BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(15).default(12),

  // Comma separated list of exact origins allowed to call the API from a browser.
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:5050,http://127.0.0.1:5050')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean)
    ),

  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(120),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(10),
  RATE_LIMIT_WINDOW: z.string().default('1 minute'),

  // Optional AI feedback on written answers. Disabled when no key is set.
  ANTHROPIC_API_KEY: z.string().optional(),
  AI_MODEL: z.string().default('claude-sonnet-5-5'),

  // Set to true behind a proxy (Render) so rate limiting sees the real client IP.
  TRUST_PROXY: bool,
});

// Validates the environment once at startup so a bad config fails fast
// with a clear message instead of breaking later at runtime.
function loadEnv(source = process.env) {
  const result = schema.safeParse(source);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  const env = result.data;
  if (env.TURSO_AUTH_TOKEN === '') env.TURSO_AUTH_TOKEN = undefined;
  if (env.ANTHROPIC_API_KEY === '') env.ANTHROPIC_API_KEY = undefined;
  return env;
}

module.exports = { loadEnv };
