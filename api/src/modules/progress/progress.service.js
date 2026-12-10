const { AppError } = require('../../utils/appError');
const { schedule, streaks, toDay } = require('./srs');

const DAILY_REVIEWS = 10;
const DAILY_NEW_THEORY = 4;
const DAILY_NEW_CODING = 1;

function createProgressService({ repository, contentRepository, grade, now = () => new Date() }) {
  const today = () => toDay(now());

  async function requireQuestion(id, type) {
    const q = await contentRepository.findQuestionById(id);
    if (!q) throw new AppError('Question not found', 404);
    if (type === 'coding' && q.type !== 'coding') throw new AppError('Only coding questions can be submitted', 400);
    return q;
  }

  async function applyRating(userId, questionId, rating, extra = {}) {
    const day = today();
    const prev = (await repository.findProgress(userId, questionId)) ?? {
      attempts: 0, reps: 0, ease: 2.5, intervalDays: 0, solvedAt: null,
    };
    const next = schedule(prev, rating, day);
    const saved = {
      ...next,
      attempts: prev.attempts + 1,
      solvedAt: prev.solvedAt,
      lastRating: rating,
      ...extra,
    };
    await repository.saveProgress(userId, questionId, saved);
    await repository.bumpActivity(userId, day);
    return saved;
  }

  return {
    // Theory questions: the user rates how well they knew the answer.
    async review(userId, questionId, rating) {
      await requireQuestion(questionId);
      const p = await applyRating(userId, questionId, rating);
      return { status: p.status, dueAt: p.dueAt, intervalDays: p.intervalDays };
    },

    // Coding questions: graded on the server against every test, including hidden ones.
    async submit(userId, questionId, code) {
      const q = await requireQuestion(questionId, 'coding');
      const tests = await contentRepository.findTestCases(q.id);
      const result = await grade({ code, functionName: q.functionName, tests });

      const day = today();
      if (result.passed) {
        const prev = await repository.findProgress(userId, questionId);
        const p = await applyRating(userId, questionId, 'good', {
          status: 'solved',
          solvedAt: prev?.solvedAt ?? day,
          lastResult: { passedCount: result.passedCount, total: result.total },
        });
        return { ...result, status: 'solved', dueAt: p.dueAt };
      }

      const prev = (await repository.findProgress(userId, questionId)) ?? {
        status: 'seen', attempts: 0, reps: 0, ease: 2.5, intervalDays: 0, dueAt: null, solvedAt: null,
      };
      await repository.saveProgress(userId, questionId, {
        ...prev,
        status: prev.status === 'solved' ? 'solved' : 'learning',
        attempts: prev.attempts + 1,
        lastResult: { passedCount: result.passedCount, total: result.total },
      });
      await repository.bumpActivity(userId, day);
      return { ...result, status: prev.status === 'solved' ? 'solved' : 'learning' };
    },

    statuses: (userId) => repository.statuses(userId),

    async summary(userId) {
      const day = today();
      const [tracks, days, due] = await Promise.all([
        repository.trackSummary(userId),
        repository.activityDays(userId),
        repository.dueCount(userId, day),
      ]);
      return {
        streak: streaks(days, day),
        dueToday: due,
        totals: {
          questions: tracks.reduce((s, t) => s + t.total, 0),
          done: tracks.reduce((s, t) => s + t.done, 0),
        },
        tracks,
      };
    },

    async due(userId) {
      return { items: await repository.dueQuestions(userId, today(), 50) };
    },

    // Today's plan: reviews that are due, then a few new theory questions and one coding question.
    async dailyPlan(userId) {
      const day = today();
      const [reviews, theory, coding, days] = await Promise.all([
        repository.dueQuestions(userId, day, DAILY_REVIEWS),
        repository.newQuestions(userId, { coding: false, limit: DAILY_NEW_THEORY }),
        repository.newQuestions(userId, { coding: true, limit: DAILY_NEW_CODING }),
        repository.activityDays(userId),
      ]);
      return {
        date: day,
        reviews,
        newItems: [...theory, ...coding],
        streak: streaks(days, day),
      };
    },
  };
}

module.exports = { createProgressService };
