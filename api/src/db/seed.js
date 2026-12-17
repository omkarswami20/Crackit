const { validateContent } = require('../content/schema');

// Upserts all content by stable id, so it is safe to run any number of times.
// Everything is written in ONE batch (a single transaction): either all of it
// lands or none of it does. Existing user data (users, progress) is never touched.
async function seedContent(db, content) {
  const data = validateContent(content);
  const statements = [];

  data.tracks.forEach((track, trackIndex) => {
    statements.push({
      sql: `INSERT INTO tracks (id, slug, title, description, position) VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET slug = excluded.slug, title = excluded.title,
              description = excluded.description, position = excluded.position`,
      args: [track.slug, track.slug, track.title, track.description, trackIndex],
    });

    track.topics.forEach((topic, topicIndex) => {
      statements.push({
        sql: `INSERT INTO topics (id, track_id, slug, title, description, position)
              VALUES (?, ?, ?, ?, ?, ?)
              ON CONFLICT(id) DO UPDATE SET track_id = excluded.track_id, slug = excluded.slug,
                title = excluded.title, description = excluded.description, position = excluded.position`,
        args: [`${track.slug}--${topic.slug}`, track.slug, topic.slug, topic.title, topic.description, topicIndex],
      });
    });
  });

  const positionByTopic = new Map();
  let testCaseCount = 0;

  for (const q of data.questions) {
    const [trackSlug, topicSlug] = q.topic.split('/');
    const position = positionByTopic.get(q.topic) ?? 0;
    positionByTopic.set(q.topic, position + 1);

    statements.push({
      sql: `INSERT INTO questions (
              id, topic_id, type, difficulty, title, prompt,
              short_answer, answer, example, use_case, follow_up,
              function_name, starter_code, constraints, approach, solution_code,
              explanation, time_complexity, space_complexity,
              hints, tags, position, interview, is_active
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
            ON CONFLICT(id) DO UPDATE SET
              topic_id = excluded.topic_id, type = excluded.type, difficulty = excluded.difficulty,
              title = excluded.title, prompt = excluded.prompt,
              short_answer = excluded.short_answer, answer = excluded.answer,
              example = excluded.example, use_case = excluded.use_case, follow_up = excluded.follow_up,
              function_name = excluded.function_name, starter_code = excluded.starter_code,
              constraints = excluded.constraints, approach = excluded.approach,
              solution_code = excluded.solution_code, explanation = excluded.explanation,
              time_complexity = excluded.time_complexity, space_complexity = excluded.space_complexity,
              hints = excluded.hints, tags = excluded.tags, position = excluded.position,
              interview = excluded.interview,
              is_active = 1, updated_at = datetime('now')`,
      args: [
        q.id,
        `${trackSlug}--${topicSlug}`,
        q.type,
        q.difficulty,
        q.title,
        q.prompt,
        q.shortAnswer ?? null,
        q.answer ?? null,
        q.example ?? null,
        q.useCase ?? null,
        q.followUp ?? null,
        q.functionName ?? null,
        q.starterCode ?? null,
        q.constraints ?? null,
        q.approach ?? null,
        q.solutionCode ?? null,
        q.explanation ?? null,
        q.timeComplexity ?? null,
        q.spaceComplexity ?? null,
        JSON.stringify(q.hints ?? []),
        JSON.stringify(q.tags ?? []),
        position,
        q.interview ? JSON.stringify(q.interview) : null,
      ],
    });

    if (q.type === 'coding') {
      // Replace this question's test cases so removed tests do not linger.
      statements.push({ sql: 'DELETE FROM test_cases WHERE question_id = ?', args: [q.id] });
      q.tests.forEach((t, index) => {
        testCaseCount += 1;
        statements.push({
          sql: `INSERT INTO test_cases (id, question_id, input, expected, is_hidden, explanation, position)
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
          args: [
            `${q.id}:${index + 1}`,
            q.id,
            JSON.stringify(t.input),
            JSON.stringify(t.expected),
            t.hidden ? 1 : 0,
            t.explanation ?? null,
            index,
          ],
        });
      });
    }
  }

  // Questions removed from the seed files are hidden, not deleted, so history is kept.
  statements.push({
    sql: `UPDATE questions SET is_active = 0
          WHERE is_active = 1 AND id NOT IN (SELECT value FROM json_each(?))`,
    args: [JSON.stringify(data.questions.map((q) => q.id))],
  });

  await db.batch(statements, 'write');

  const counts = await db.execute(
    'SELECT type, COUNT(*) AS n FROM questions WHERE is_active = 1 GROUP BY type'
  );
  return {
    tracks: data.tracks.length,
    topics: data.tracks.reduce((sum, t) => sum + t.topics.length, 0),
    questions: data.questions.length,
    testCases: testCaseCount,
    activeByType: Object.fromEntries(counts.rows.map((row) => [row.type, Number(row.n)])),
  };
}

module.exports = { seedContent };

// `npm run seed`
if (require.main === module) {
  require('dotenv').config({ quiet: true });
  const { loadEnv } = require('../config/env');
  const { createDb } = require('./client');
  const { runMigrations } = require('./migrate');
  const { loadContent } = require('../content');

  (async () => {
    const env = loadEnv();
    const db = createDb({ url: env.TURSO_DATABASE_URL, authToken: env.TURSO_AUTH_TOKEN });
    try {
      await runMigrations(db);
      const summary = await seedContent(db, loadContent());
      console.log('Seed complete:', JSON.stringify(summary));
    } finally {
      db.close();
    }
  })().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
