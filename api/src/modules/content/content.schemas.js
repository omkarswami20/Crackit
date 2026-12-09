const { z } = require('zod');

const slug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,60}$/);
const questionId = z.string().regex(/^[a-z0-9][a-z0-9-]{1,80}$/);

const listQuestionsQuery = z.object({
  track: slug.optional(),
  topic: slug.optional(),
  type: z.enum(['flashcard', 'concept', 'coding', 'sql']).optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

const trackParams = z.object({ slug });
const questionParams = z.object({ id: questionId });
const hintParams = z.object({
  id: questionId,
  number: z.coerce.number().int().min(1).max(10),
});

module.exports = { listQuestionsQuery, trackParams, questionParams, hintParams };
