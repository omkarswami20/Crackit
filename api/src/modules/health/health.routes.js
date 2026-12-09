const { createHealthRepository } = require('./health.repository');
const { createHealthService } = require('./health.service');

// HTTP layer: wires the request to the service and shapes the response.
async function healthRoutes(app) {
  const service = createHealthService({
    repository: createHealthRepository(app.db),
  });

  // Liveness: is the process up? Never touches the database.
  app.get('/health', async () => service.liveness());

  // Readiness: can it serve traffic? 503 when the database is unreachable.
  app.get('/ready', async (request, reply) => {
    const result = await service.readiness();
    return reply.code(result.ready ? 200 : 503).send({
      status: result.ready ? 'ready' : 'not_ready',
      checks: result.checks,
    });
  });
}

module.exports = healthRoutes;
