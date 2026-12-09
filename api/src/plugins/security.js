const fp = require('fastify-plugin');

// helmet (secure headers), CORS allow-list and a global rate limit.
async function securityPlugin(app, { env }) {
  await app.register(require('@fastify/helmet'));

  // Only the listed origins may call the API from a browser.
  // Requests with no Origin header (curl, mobile apps, server-to-server) are not affected.
  await app.register(require('@fastify/cors'), {
    origin: env.CORS_ORIGINS,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  await app.register(require('@fastify/rate-limit'), {
    global: true,
    max: env.RATE_LIMIT_MAX,
    timeWindow: env.RATE_LIMIT_WINDOW,
  });
}

module.exports = fp(securityPlugin, { name: 'security' });
