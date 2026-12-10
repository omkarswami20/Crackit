// Data access for progress. SQL is fixed; values are always bound parameters.
function createProgressRepository(db) {
  const num = (v) => Number(v);

  return {
    async findProgress(userId, questionId) {
      const r = await db.execute({
        sql: 'SELECT * FROM user_progress WHERE user_id = ? AND question_id = ?',
        args: [userId, questionId],
      });
      const row = r.rows[0];
      if (!row) return null;
      return {
        status: String(row.status),
        attempts: num(row.attempts),
        reps: num(row.reps),
        ease: num(row.ease),
        intervalDays: num(row.interval_days),
        dueAt: row.due_at ? String(row.due_at) : null,
        solvedAt: row.solved_at ? String(row.solved_at) : null,
      };
    },

    async saveProgress(userId, questionId, p) {
      await db.execute({
        sql: `INSERT INTO user_progress
                (user_id, question_id, status, attempts, reps, ease, interval_days, due_at,
                 last_rating, last_result, solved_at, updated_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
              ON CONFLICT(user_id, question_id) DO UPDATE SET
                status = excluded.status, attempts = excluded.attempts, reps = excluded.reps,
                ease = excluded.ease, interval_days = excluded.interval_days, due_at = excluded.due_at,
                last_rating = excluded.last_rating, last_result = excluded.last_result,
                solved_at = excluded.solved_at, updated_at = datetime('now')`,
        args: [
          userId, questionId, p.status, p.attempts, p.reps, p.ease, p.intervalDays, p.dueAt,
          p.lastRating ?? null, p.lastResult ? JSON.stringify(p.lastResult) : null, p.solvedAt ?? null,
        ],
      });
    },

    async bumpActivity(userId, day) {
      await db.execute({
        sql: `INSERT INTO user_activity (user_id, day, count) VALUES (?, ?, 1)
              ON CONFLICT(user_id, day) DO UPDATE SET count = count + 1`,
        args: [userId, day],
      });
    },

    async activityDays(userId) {
      const r = await db.execute({
        sql: 'SELECT day FROM user_activity WHERE user_id = ? ORDER BY day',
        args: [userId],
      });
      return r.rows.map((row) => String(row.day));
    },

    async statuses(userId) {
      const r = await db.execute({
        sql: 'SELECT question_id, status FROM user_progress WHERE user_id = ?',
        args: [userId],
      });
      return Object.fromEntries(r.rows.map((row) => [String(row.question_id), String(row.status)]));
    },

    // Per track: how many active questions, and how many the user has solved or mastered.
    async trackSummary(userId) {
      const r = await db.execute({
        sql: `SELECT t.slug, t.title, COUNT(q.id) AS total,
                     COUNT(CASE WHEN p.status IN ('solved', 'mastered') THEN 1 END) AS done,
                     COUNT(p.question_id) AS touched
              FROM tracks t
              JOIN topics tp ON tp.track_id = t.id
              JOIN questions q ON q.topic_id = tp.id AND q.is_active = 1
              LEFT JOIN user_progress p ON p.question_id = q.id AND p.user_id = ?
              GROUP BY t.id ORDER BY t.position`,
        args: [userId],
      });
      return r.rows.map((row) => ({
        slug: String(row.slug),
        title: String(row.title),
        total: num(row.total),
        done: num(row.done),
        touched: num(row.touched),
      }));
    },

    async dueCount(userId, today) {
      const r = await db.execute({
        sql: `SELECT COUNT(*) AS n FROM user_progress p JOIN questions q ON q.id = p.question_id
              WHERE p.user_id = ? AND p.due_at IS NOT NULL AND p.due_at <= ? AND q.is_active = 1`,
        args: [userId, today],
      });
      return num(r.rows[0].n);
    },

    async dueQuestions(userId, today, limit) {
      const r = await db.execute({
        sql: `SELECT q.id, q.type, q.difficulty, q.title, t.slug AS track, p.due_at
              FROM user_progress p
              JOIN questions q ON q.id = p.question_id AND q.is_active = 1
              JOIN topics tp ON tp.id = q.topic_id JOIN tracks t ON t.id = tp.track_id
              WHERE p.user_id = ? AND p.due_at IS NOT NULL AND p.due_at <= ?
              ORDER BY p.due_at, q.id LIMIT ?`,
        args: [userId, today, limit],
      });
      return r.rows.map((row) => ({
        id: String(row.id), type: String(row.type), difficulty: String(row.difficulty),
        title: String(row.title), track: String(row.track), dueAt: String(row.due_at),
      }));
    },

    // Questions the user has never opened, in curriculum order.
    async newQuestions(userId, { type, coding, limit }) {
      const typeSql = coding ? "q.type = 'coding'" : "q.type IN ('flashcard', 'concept')";
      const r = await db.execute({
        sql: `SELECT q.id, q.type, q.difficulty, q.title, t.slug AS track
              FROM questions q
              JOIN topics tp ON tp.id = q.topic_id JOIN tracks t ON t.id = tp.track_id
              LEFT JOIN user_progress p ON p.question_id = q.id AND p.user_id = ?
              WHERE q.is_active = 1 AND p.question_id IS NULL AND ${typeSql}
              ORDER BY CASE q.difficulty WHEN 'easy' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END,
                       t.position, tp.position, q.position
              LIMIT ?`,
        args: [userId, limit],
      });
      return r.rows.map((row) => ({
        id: String(row.id), type: String(row.type), difficulty: String(row.difficulty),
        title: String(row.title), track: String(row.track),
      }));
    },
  };
}

module.exports = { createProgressRepository };
