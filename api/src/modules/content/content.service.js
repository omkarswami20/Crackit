const { AppError } = require('../../utils/appError');

const THEORY = ['flashcard', 'concept'];

// Decides what the client may see. The question detail never contains answers
// or solutions; those come from separate endpoints, so the frontend stays dumb
// and the backend stays in control (later chunks gate the solution on attempts).
function createContentService({ repository }) {
  async function requireQuestion(id) {
    const question = await repository.findQuestionById(id);
    if (!question) throw new AppError('Question not found', 404);
    return question;
  }

  return {
    listTracks: () => repository.listTracks(),

    async getTrack(slug) {
      const track = await repository.findTrackBySlug(slug);
      if (!track) throw new AppError('Track not found', 404);
      return track;
    },

    async listQuestions(filters) {
      const { items, total } = await repository.listQuestions(filters);
      return { items, total, limit: filters.limit, offset: filters.offset };
    },

    async getQuestion(id) {
      const q = await requireQuestion(id);
      const detail = {
        id: q.id,
        type: q.type,
        difficulty: q.difficulty,
        title: q.title,
        prompt: q.prompt,
        track: q.track,
        topic: q.topic,
        tags: q.tags,
        hintCount: q.hints.length,
      };

      if (q.type === 'coding') {
        const tests = await repository.findTestCases(q.id);
        detail.functionName = q.functionName;
        detail.starterCode = q.starterCode;
        detail.constraints = q.constraints;
        detail.testCases = tests
          .filter((test) => !test.hidden)
          .map(({ input, expected, explanation }) => ({ input, expected, explanation }));
        detail.hiddenTestCaseCount = tests.filter((test) => test.hidden).length;
      }
      return detail;
    },

    async getHint(id, number) {
      const q = await requireQuestion(id);
      const hint = q.hints[number - 1];
      if (hint === undefined) throw new AppError('Hint not found', 404);
      return { number, total: q.hints.length, hint };
    },

    async getAnswer(id) {
      const q = await requireQuestion(id);
      if (THEORY.includes(q.type)) {
        return {
          id: q.id,
          type: q.type,
          shortAnswer: q.shortAnswer,
          answer: q.answer,
          example: q.example,
          useCase: q.useCase,
          followUp: q.followUp,
          interview: q.interview,
        };
      }
      return {
        id: q.id,
        type: q.type,
        approach: q.approach,
        solutionCode: q.solutionCode,
        explanation: q.explanation,
        timeComplexity: q.timeComplexity,
        spaceComplexity: q.spaceComplexity,
      };
    },
  };
}

module.exports = { createContentService };
