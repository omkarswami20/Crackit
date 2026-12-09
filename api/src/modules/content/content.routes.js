const { createContentRepository } = require('./content.repository');
const { createContentService } = require('./content.service');
const {
  listQuestionsQuery,
  trackParams,
  questionParams,
  hintParams,
} = require('./content.schemas');
const { validateQuery, validateParams } = require('../../utils/validate');

// HTTP layer only. Every content route needs a logged-in user.
async function contentRoutes(app) {
  const service = createContentService({ repository: createContentRepository(app.db) });

  app.addHook('preHandler', app.authenticate);

  app.get('/tracks', async () => ({ tracks: await service.listTracks() }));

  app.get('/tracks/:slug', { preHandler: validateParams(trackParams) }, async (request) => ({
    track: await service.getTrack(request.params.slug),
  }));

  app.get('/questions', { preHandler: validateQuery(listQuestionsQuery) }, async (request) =>
    service.listQuestions(request.query)
  );

  app.get('/questions/:id', { preHandler: validateParams(questionParams) }, async (request) => ({
    question: await service.getQuestion(request.params.id),
  }));

  app.get(
    '/questions/:id/hints/:number',
    { preHandler: validateParams(hintParams) },
    async (request) => service.getHint(request.params.id, request.params.number)
  );

  app.get('/questions/:id/answer', { preHandler: validateParams(questionParams) }, async (request) =>
    service.getAnswer(request.params.id)
  );
}

module.exports = contentRoutes;
