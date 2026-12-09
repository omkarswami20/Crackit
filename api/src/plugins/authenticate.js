const fp = require('fastify-plugin');
const { AppError } = require('../utils/appError');
const { verifyAccessToken } = require('../utils/tokens');

// Adds app.authenticate and app.requireRole(...) as preHandler hooks.
// The user is reloaded on every request, so a suspended or deleted account
// is locked out immediately instead of staying valid until the token expires.
async function authenticatePlugin(app, { env, repository }) {
  app.decorateRequest('user', null);

  app.decorate('authenticate', async (request) => {
    const header = request.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      throw new AppError('Authorization token required', 401);
    }

    let payload;
    try {
      payload = verifyAccessToken(header.slice('Bearer '.length).trim(), env.JWT_SECRET);
    } catch (error) {
      throw new AppError(
        error.name === 'TokenExpiredError' ? 'Access token expired' : 'Invalid access token',
        401
      );
    }

    const user = await repository.findUserById(payload.sub);
    if (!user) throw new AppError('User no longer exists', 401);
    if (user.isSuspended) throw new AppError('This account has been suspended', 403);

    request.user = { id: user.id, email: user.email, name: user.name, role: user.role };
  });

  // 401 = not logged in, 403 = logged in but not allowed.
  app.decorate('requireRole', (...roles) => async (request) => {
    if (!request.user) throw new AppError('Authentication required', 401);
    if (!roles.includes(request.user.role)) {
      throw new AppError('You do not have permission to do this', 403);
    }
  });
}

module.exports = fp(authenticatePlugin, { name: 'authenticate' });
