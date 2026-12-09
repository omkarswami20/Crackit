// Business logic: decides what "alive" and "ready" mean.
function createHealthService({ repository, startedAt = Date.now() }) {
  return {
    liveness() {
      return {
        status: 'ok',
        uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
      };
    },

    async readiness() {
      try {
        const ok = await repository.ping();
        return { ready: ok, checks: { database: ok ? 'up' : 'down' } };
      } catch {
        return { ready: false, checks: { database: 'down' } };
      }
    },
  };
}

module.exports = { createHealthService };
