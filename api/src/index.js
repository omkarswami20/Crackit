require('dotenv').config({ quiet: true });

const { loadEnv } = require('./config/env');
const { createDb } = require('./db/client');
const { runMigrations } = require('./db/migrate');
const { buildApp } = require('./app');

async function main() {
  const env = loadEnv();

  const logger =
    env.NODE_ENV === 'development'
      ? { level: env.LOG_LEVEL, transport: { target: 'pino-pretty' } }
      : { level: env.LOG_LEVEL };

  const db = createDb({ url: env.TURSO_DATABASE_URL, authToken: env.TURSO_AUTH_TOKEN });
  const app = buildApp({ env, db, logger });

  const applied = await runMigrations(db);
  if (applied.length) app.log.info({ applied }, 'migrations applied');

  const shutdown = async (signal) => {
    app.log.info({ signal }, 'shutting down');
    await app.close();
    process.exit(0);
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  await app.listen({ port: env.PORT, host: env.HOST });
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
