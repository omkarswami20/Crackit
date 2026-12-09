const { createAuthRepository } = require('./auth.repository');
const { createAuthService } = require('./auth.service');
const { registerSchema, loginSchema, refreshSchema } = require('./auth.schemas');
const { validateBody } = require('../../utils/validate');

// HTTP layer only: validate input, call the service, shape the response.
async function authRoutes(app, { env, repository }) {
  const service = createAuthService({ repository, env });

  // Stricter limit for endpoints attackers hammer (password guessing, token guessing).
  const strict = {
    rateLimit: { max: env.AUTH_RATE_LIMIT_MAX, timeWindow: env.RATE_LIMIT_WINDOW },
  };

  app.post(
    '/register',
    { config: strict, preHandler: validateBody(registerSchema) },
    async (request, reply) => reply.code(201).send(await service.register(request.body))
  );

  app.post(
    '/login',
    { config: strict, preHandler: validateBody(loginSchema) },
    async (request) => service.login(request.body)
  );

  app.post(
    '/refresh',
    { config: strict, preHandler: validateBody(refreshSchema) },
    async (request) => service.refresh(request.body)
  );

  app.post(
    '/logout',
    { config: strict, preHandler: validateBody(refreshSchema) },
    async (request) => service.logout(request.body)
  );

  app.post('/logout-all', { preHandler: app.authenticate }, async (request) =>
    service.logoutAll(request.user.id)
  );

  app.get('/me', { preHandler: app.authenticate }, async (request) => ({
    user: await service.getUser(request.user.id),
  }));
}

module.exports = authRoutes;
module.exports.createAuthRepository = createAuthRepository;
