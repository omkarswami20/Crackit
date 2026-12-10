const Fastify = require('fastify');
const { ZodError } = require('zod');
const { AppError } = require('./utils/appError');
const { createAuthRepository } = require('./modules/auth/auth.repository');

// Dependencies (env, db, logger) are passed in, so tests can build the app
// with a temporary database and no real network or config.
function buildApp({ env, db, logger = false, now, fetchImpl }) {
  const app = Fastify({
    logger,
    trustProxy: env.TRUST_PROXY,
    bodyLimit: 100 * 1024, // 100 KB is plenty for JSON and blocks oversized payloads
  });

  app.decorate('db', db);
  app.addHook('onClose', async () => {
    db.close();
  });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ZodError) {
      return reply.code(400).send({ message: 'Validation failed' });
    }

    // AppError messages are written by us and safe to show, including deliberate 502/503
    // (upstream unavailable). Any other 5xx stays a generic 500.
    const safe = error instanceof AppError && error.statusCode >= 400 && error.statusCode < 600;
    const statusCode = safe || (error.statusCode && error.statusCode < 500) ? error.statusCode : 500;
    if (statusCode >= 500) request.log.error(error);

    // Never leak internals for server errors.
    const body = { message: statusCode === 500 && !safe ? 'Internal server error' : error.message };
    if (error.details) body.errors = error.details;
    reply.code(statusCode).send(body);
  });

  app.setNotFoundHandler((request, reply) => {
    reply.code(404).send({ message: `Route ${request.method} ${request.url} not found` });
  });

  const authRepository = createAuthRepository(db);

  app.register(require('./plugins/security'), { env });
  app.register(require('./plugins/authenticate'), { env, repository: authRepository });

  app.register(require('./modules/health'));
  app.register(require('./modules/auth'), {
    prefix: '/api/v1/auth',
    env,
    repository: authRepository,
  });
  app.register(require('./modules/admin'), { prefix: '/api/v1/admin' });
  app.register(require('./modules/content'), { prefix: '/api/v1' });
  app.register(require('./modules/feedback'), { prefix: '/api/v1', env, fetchImpl });
  app.register(require('./modules/progress'), { prefix: '/api/v1', now });

  return app;
}

module.exports = { buildApp };
