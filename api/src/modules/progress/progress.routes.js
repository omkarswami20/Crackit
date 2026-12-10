const { z } = require('zod');
const { createContentRepository } = require('../content/content.repository');
const { createProgressRepository } = require('./progress.repository');
const { createProgressService } = require('./progress.service');
const { gradeSubmission } = require('./grader');
const { RATINGS } = require('./srs');
const { validateBody, validateParams } = require('../../utils/validate');

const idParams = z.object({ id: z.string().regex(/^[a-z0-9][a-z0-9-]{1,80}$/) });
const reviewBody = z.object({ rating: z.enum(RATINGS) });
const submitBody = z.object({ code: z.string().min(1).max(10000) });

async function progressRoutes(app, options = {}) {
  const service = createProgressService({
    repository: createProgressRepository(app.db),
    contentRepository: createContentRepository(app.db),
    grade: options.grade ?? gradeSubmission,
    now: options.now,
  });

  app.addHook('preHandler', app.authenticate);

  app.post(
    '/questions/:id/review',
    { preHandler: [validateParams(idParams), validateBody(reviewBody)] },
    async (request) => service.review(request.user.id, request.params.id, request.body.rating)
  );

  // Grading is CPU work, so it has its own tighter rate limit.
  app.post(
    '/questions/:id/submit',
    {
      config: { rateLimit: { max: 20, timeWindow: '1 minute' } },
      preHandler: [validateParams(idParams), validateBody(submitBody)],
    },
    async (request) => service.submit(request.user.id, request.params.id, request.body.code)
  );

  app.get('/progress/summary', async (request) => service.summary(request.user.id));
  app.get('/progress/statuses', async (request) => ({ statuses: await service.statuses(request.user.id) }));
  app.get('/progress/due', async (request) => service.due(request.user.id));
  app.get('/progress/daily-plan', async (request) => service.dailyPlan(request.user.id));
}

module.exports = progressRoutes;
