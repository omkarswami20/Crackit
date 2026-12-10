const { z } = require('zod');
const { createContentRepository } = require('../content/content.repository');
const { createFeedbackService } = require('./feedback.service');
const { validateBody, validateParams } = require('../../utils/validate');

const idParams = z.object({ id: z.string().regex(/^[a-z0-9][a-z0-9-]{1,80}$/) });
const body = z.object({ answer: z.string().trim().min(5).max(2000) });

async function feedbackRoutes(app, { env, fetchImpl }) {
  const service = createFeedbackService({ contentRepository: createContentRepository(app.db), env, fetchImpl });

  app.addHook('preHandler', app.authenticate);

  // The frontend asks this once to decide whether to show the feedback box.
  app.get('/ai/status', async () => ({ enabled: service.enabled }));

  app.post(
    '/questions/:id/feedback',
    {
      config: { rateLimit: { max: 10, timeWindow: '1 minute' } },
      preHandler: [validateParams(idParams), validateBody(body)],
    },
    async (request) => service.feedback(request.params.id, request.body.answer)
  );
}

module.exports = feedbackRoutes;
