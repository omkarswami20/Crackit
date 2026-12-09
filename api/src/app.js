const Fastify = require('fastify');
const { ZodError } = require('zod');
const { createAuthRepository } = require('./modules/auth/auth.repository');

// Dependencies (env, db, logger) are passed in, so tests can build the app
// with a temporary database and no real network or config.
function buildApp({ env, db, logger = false }) {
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

    const statusCode = error.statusCode && error.statusCode < 500 ? error.statusCode : 500;
    if (statusCode === 500) request.log.error(error);

    // Never leak internals for server errors.
    const body = { message: statusCode === 500 ? 'Internal server error' : error.message };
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

  return app;
}

module.exports = { buildApp };
