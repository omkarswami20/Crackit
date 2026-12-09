// Placeholder admin area. It proves role-based access control works; real
// admin features arrive in later chunks.
async function adminRoutes(app) {
  app.addHook('preHandler', app.authenticate);
  app.addHook('preHandler', app.requireRole('ADMIN'));

  app.get('/ping', async (request) => ({ message: 'admin ok', admin: request.user.email }));
}

module.exports = adminRoutes;
