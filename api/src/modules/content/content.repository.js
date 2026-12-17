const parseJson = (value, fallback) => {
  try {
    return JSON.parse(String(value));
  } catch {
    return fallback;
  }
};

// Data access only. SQL text is fixed; user values are always bound parameters.
function createContentRepository(db) {
  const countsSql = `
    COUNT(q.id) AS total,
    COALESCE(SUM(q.difficulty = 'easy'), 0)   AS easy,
    COALESCE(SUM(q.difficulty = 'medium'), 0) AS medium,
    COALESCE(SUM(q.difficulty = 'hard'), 0)   AS hard,
    COALESCE(SUM(q.type = 'flashcard'), 0)    AS flashcard,
    COALESCE(SUM(q.type = 'concept'), 0)      AS concept,
    COALESCE(SUM(q.type = 'coding'), 0)       AS coding,
    COALESCE(SUM(q.type = 'sql'), 0)          AS sql`;

  const mapCounts = (row) => ({
    total: Number(row.total),
    byDifficulty: {
      easy: Number(row.easy),
      medium: Number(row.medium),
      hard: Number(row.hard),
    },
    byType: {
      flashcard: Number(row.flashcard),
      concept: Number(row.concept),
      coding: Number(row.coding),
      sql: Number(row.sql),
    },
  });

  return {
    async listTracks() {
      const result = await db.execute(`
        SELECT t.id, t.slug, t.title, t.description, COUNT(DISTINCT tp.id) AS topic_count,
               ${countsSql}
        FROM tracks t
        LEFT JOIN topics tp ON tp.track_id = t.id
        LEFT JOIN questions q ON q.topic_id = tp.id AND q.is_active = 1
        GROUP BY t.id
        ORDER BY t.position, t.title`);
      return result.rows.map((row) => ({
        id: String(row.id),
        slug: String(row.slug),
        title: String(row.title),
        description: String(row.description),
        topicCount: Number(row.topic_count),
        questions: mapCounts(row),
      }));
    },

    async findTrackBySlug(slug) {
      const track = await db.execute({
        sql: 'SELECT id, slug, title, description FROM tracks WHERE slug = ?',
        args: [slug],
      });
      if (!track.rows[0]) return null;
      const row = track.rows[0];

      const topics = await db.execute({
        sql: `SELECT tp.id, tp.slug, tp.title, tp.description, ${countsSql}
              FROM topics tp
              LEFT JOIN questions q ON q.topic_id = tp.id AND q.is_active = 1
              WHERE tp.track_id = ?
              GROUP BY tp.id
              ORDER BY tp.position, tp.title`,
        args: [row.id],
      });

      return {
        id: String(row.id),
        slug: String(row.slug),
        title: String(row.title),
        description: String(row.description),
        topics: topics.rows.map((topic) => ({
          id: String(topic.id),
          slug: String(topic.slug),
          title: String(topic.title),
          description: String(topic.description),
          questions: mapCounts(topic),
        })),
      };
    },

    async listQuestions({ track, topic, type, difficulty, limit, offset }) {
      const conditions = ['q.is_active = 1'];
      const args = [];
      if (track) {
        conditions.push('t.slug = ?');
        args.push(track);
      }
      if (topic) {
        conditions.push('tp.slug = ?');
        args.push(topic);
      }
      if (type) {
        conditions.push('q.type = ?');
        args.push(type);
      }
      if (difficulty) {
        conditions.push('q.difficulty = ?');
        args.push(difficulty);
      }
      const where = conditions.join(' AND ');
      const from = `FROM questions q
                    JOIN topics tp ON tp.id = q.topic_id
                    JOIN tracks t ON t.id = tp.track_id
                    WHERE ${where}`;

      const total = await db.execute({ sql: `SELECT COUNT(*) AS n ${from}`, args });
      const rows = await db.execute({
        sql: `SELECT q.id, q.title, q.type, q.difficulty, q.tags,
                     t.slug AS track_slug, tp.slug AS topic_slug, tp.title AS topic_title
              ${from}
              ORDER BY t.position, tp.position, q.position, q.id
              LIMIT ? OFFSET ?`,
        args: [...args, limit, offset],
      });

      return {
        total: Number(total.rows[0].n),
        items: rows.rows.map((row) => ({
          id: String(row.id),
          title: String(row.title),
          type: String(row.type),
          difficulty: String(row.difficulty),
          track: String(row.track_slug),
          topic: { slug: String(row.topic_slug), title: String(row.topic_title) },
          tags: parseJson(row.tags, []),
        })),
      };
    },

    // Returns every column; the service decides what is safe to expose.
    async findQuestionById(id) {
      const result = await db.execute({
        sql: `SELECT q.*, t.slug AS track_slug, tp.slug AS topic_slug, tp.title AS topic_title
              FROM questions q
              JOIN topics tp ON tp.id = q.topic_id
              JOIN tracks t ON t.id = tp.track_id
              WHERE q.id = ? AND q.is_active = 1`,
        args: [id],
      });
      const row = result.rows[0];
      if (!row) return null;
      return {
        id: String(row.id),
        type: String(row.type),
        difficulty: String(row.difficulty),
        title: String(row.title),
        prompt: String(row.prompt),
        track: String(row.track_slug),
        topic: { slug: String(row.topic_slug), title: String(row.topic_title) },
        shortAnswer: row.short_answer,
        answer: row.answer,
        example: row.example,
        useCase: row.use_case,
        followUp: row.follow_up,
        interview: parseJson(row.interview, null),
        functionName: row.function_name,
        starterCode: row.starter_code,
        constraints: row.constraints,
        approach: row.approach,
        solutionCode: row.solution_code,
        explanation: row.explanation,
        timeComplexity: row.time_complexity,
        spaceComplexity: row.space_complexity,
        hints: parseJson(row.hints, []),
        tags: parseJson(row.tags, []),
      };
    },

    async findTestCases(questionId) {
      const result = await db.execute({
        sql: `SELECT id, input, expected, is_hidden, explanation
              FROM test_cases WHERE question_id = ? ORDER BY position, id`,
        args: [questionId],
      });
      return result.rows.map((row) => ({
        id: String(row.id),
        input: parseJson(row.input, []),
        expected: parseJson(row.expected, null),
        hidden: Number(row.is_hidden) === 1,
        explanation: row.explanation === null ? null : String(row.explanation),
      }));
    },
  };
}

module.exports = { createContentRepository };
