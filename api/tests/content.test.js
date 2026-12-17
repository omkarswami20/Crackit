const test = require('node:test');
const assert = require('node:assert/strict');
const { makeApp } = require('./helpers');
const { seedContent } = require('../src/db/seed');
const { loadContent } = require('../src/content');
const { validateContent } = require('../src/content/schema');
const { callFunction } = require('../src/content/sandbox');

const USER = { name: 'Omkar', email: 'omkar@example.com', password: 'correct-horse-9' };

async function setup() {
  const ctx = await makeApp();
  const summary = await seedContent(ctx.db, loadContent());
  const reg = (
    await ctx.app.inject({ method: 'POST', url: '/api/v1/auth/register', payload: USER })
  ).json();
  const get = (url, token = reg.accessToken) =>
    ctx.app.inject({
      method: 'GET',
      url: `/api/v1${url}`,
      headers: token ? { authorization: `Bearer ${token}` } : {},
    });
  const finish = async () => {
    await ctx.app.close();
    ctx.cleanup();
  };
  return { ...ctx, summary, get, finish };
}

const goodCoding = () => ({
  type: 'coding',
  id: 'js-double',
  topic: 'javascript/loops-and-logic',
  difficulty: 'easy',
  title: 'Double a number',
  prompt: 'Return the number multiplied by two.',
  hints: ['Multiply it.', 'Use the * operator.'],
  tags: [],
  constraints: '- any number',
  functionName: 'double',
  starterCode: 'function double(n) {\n  // your code\n}',
  approach: 'Multiply the input by two.',
  solutionCode: 'function double(n) { return n * 2; }',
  explanation: 'The result is the input times two, nothing more.',
  timeComplexity: 'O(1)',
  spaceComplexity: 'O(1)',
  tests: [
    { input: [1], expected: 2, hidden: false },
    { input: [2], expected: 4, hidden: false },
    { input: [0], expected: 0, hidden: true },
    { input: [-3], expected: -6, hidden: false },
  ],
});

// ---------- content integrity ----------

test('shipped content is valid and every solution passes its own tests', () => {
  const data = validateContent(loadContent());
  assert.ok(data.questions.length > 100);
});

test('validator rejects a wrong solution', () => {
  const content = loadContent();
  const bad = goodCoding();
  bad.solutionCode = 'function double(n) { return n * 3; }';
  assert.throws(
    () => validateContent({ ...content, questions: [bad] }),
    /solution fails test 1/
  );
});

test('validator rejects missing fields, too few tests and duplicates', () => {
  const content = loadContent();

  const fewTests = goodCoding();
  fewTests.tests = fewTests.tests.slice(0, 2);
  assert.throws(() => validateContent({ ...content, questions: [fewTests] }), /at least 4 test cases/);

  const noHidden = goodCoding();
  noHidden.tests.forEach((t) => (t.hidden = false));
  assert.throws(() => validateContent({ ...content, questions: [noHidden] }), /hidden test case/);

  const missing = goodCoding();
  delete missing.explanation;
  assert.throws(() => validateContent({ ...content, questions: [missing] }), /js-double/);

  assert.throws(
    () => validateContent({ ...content, questions: [goodCoding(), goodCoding()] }),
    /duplicate question id/
  );

  const unknownTopic = { ...goodCoding(), topic: 'javascript/nope' };
  assert.throws(() => validateContent({ ...content, questions: [unknownTopic] }), /unknown topic/);

  const sameTitle = { ...goodCoding(), id: 'js-double-2', title: 'DOUBLE a number' };
  assert.throws(
    () => validateContent({ ...content, questions: [goodCoding(), sameTitle] }),
    /duplicate title/
  );
});

test('sandbox stops an infinite loop', () => {
  assert.throws(
    () => callFunction('function f() { while (true) {} }', 'f', [], 100),
    /timed out/i
  );
});

test('every coding question has enough tests and every starter differs from its solution', () => {
  const { questions } = loadContent();
  for (const q of questions.filter((item) => item.type === 'coding')) {
    assert.ok(q.tests.length >= 4, `${q.id} needs 4+ tests`);
    assert.notEqual(q.starterCode.trim(), q.solutionCode.trim(), q.id);
    assert.ok(q.hints.length >= 2, `${q.id} needs hints`);
  }
});

// ---------- seeding ----------

test('seeding twice is safe: same counts, no duplicates', async () => {
  const t = await setup();
  const count = async (table) => Number((await t.db.execute(`SELECT COUNT(*) AS n FROM ${table}`)).rows[0].n);

  const before = { q: await count('questions'), tc: await count('test_cases'), tp: await count('topics') };
  const again = await seedContent(t.db, loadContent());
  const after = { q: await count('questions'), tc: await count('test_cases'), tp: await count('topics') };

  assert.deepEqual(after, before);
  assert.equal(again.questions, t.summary.questions);

  const dupes = await t.db.execute(
    'SELECT topic_id, lower(title) AS t, COUNT(*) AS n FROM questions GROUP BY topic_id, lower(title) HAVING n > 1'
  );
  assert.equal(dupes.rows.length, 0);
  await t.finish();
});

test('reseeding does not touch users or tokens', async () => {
  const t = await setup();
  const users = Number((await t.db.execute('SELECT COUNT(*) AS n FROM users')).rows[0].n);
  await seedContent(t.db, loadContent());
  const after = Number((await t.db.execute('SELECT COUNT(*) AS n FROM users')).rows[0].n);
  assert.equal(after, users);
  await t.finish();
});

test('questions removed from the seed are hidden, not deleted', async () => {
  const t = await setup();
  const content = loadContent();
  const trimmed = { ...content, questions: content.questions.filter((q) => q.id !== 'fc-rest') };
  await seedContent(t.db, trimmed);

  const row = (await t.db.execute("SELECT is_active FROM questions WHERE id = 'fc-rest'")).rows[0];
  assert.equal(Number(row.is_active), 0);
  assert.equal((await t.get('/questions/fc-rest')).statusCode, 404);

  await seedContent(t.db, content); // comes back
  assert.equal((await t.get('/questions/fc-rest')).statusCode, 200);
  await t.finish();
});

test('a failed seed changes nothing', async () => {
  const t = await setup();
  const before = Number((await t.db.execute('SELECT COUNT(*) AS n FROM questions')).rows[0].n);
  const content = loadContent();
  const bad = goodCoding();
  bad.solutionCode = 'function double(n) { return 0; }';
  await assert.rejects(() => seedContent(t.db, { ...content, questions: [...content.questions, bad] }));
  const after = Number((await t.db.execute('SELECT COUNT(*) AS n FROM questions')).rows[0].n);
  assert.equal(after, before);
  await t.finish();
});

// ---------- API ----------

test('content routes require login', async () => {
  const t = await setup();
  for (const url of ['/tracks', '/tracks/flashcards', '/questions', '/questions/fc-rest', '/questions/fc-rest/answer']) {
    assert.equal((await t.get(url, null)).statusCode, 401, url);
  }
  await t.finish();
});

test('GET /tracks returns tracks with counts', async () => {
  const t = await setup();
  const res = await t.get('/tracks');
  assert.equal(res.statusCode, 200);
  const { tracks } = res.json();
  assert.deepEqual(tracks.map((x) => x.slug).slice(0, 6), ['flashcards', 'javascript', 'rest-api', 'cloud', 'linux-ssh', 'hosting']);
  const flash = tracks.find((x) => x.slug === 'flashcards');
  assert.equal(flash.topicCount, 7);
  assert.equal(flash.questions.byType.flashcard, flash.questions.total);
  const js = tracks.find((x) => x.slug === 'javascript');
  assert.equal(js.questions.byType.coding, 58);
  assert.equal(js.questions.byType.concept, 24);
  await t.finish();
});

test('GET /tracks/:slug lists topics; unknown slug is 404', async () => {
  const t = await setup();
  const ok = await t.get('/tracks/javascript');
  assert.equal(ok.statusCode, 200);
  assert.deepEqual(ok.json().track.topics.map((x) => x.slug), ['warm-up', 'basics', 'loops-and-logic', 'strings', 'depth', 'depth-coding']);
  assert.equal((await t.get('/tracks/nope')).statusCode, 404);
  assert.equal((await t.get('/tracks/BAD SLUG!')).statusCode, 400);
  await t.finish();
});

test('GET /questions filters and paginates', async () => {
  const t = await setup();

  const coding = (await t.get('/questions?type=coding&track=javascript&limit=100')).json();
  assert.equal(coding.total, 58);
  assert.ok(coding.items.every((q) => q.type === 'coding'));

  const strings = (await t.get('/questions?track=javascript&topic=strings&limit=100')).json();
  assert.equal(strings.total, 10);

  const hardFlash = (await t.get('/questions?track=flashcards&difficulty=hard&limit=100')).json();
  assert.ok(hardFlash.total > 0);
  assert.ok(hardFlash.items.every((q) => q.difficulty === 'hard'));

  const page1 = (await t.get('/questions?limit=5&offset=0')).json();
  const page2 = (await t.get('/questions?limit=5&offset=5')).json();
  assert.equal(page1.items.length, 5);
  assert.notEqual(page1.items[0].id, page2.items[0].id);
  assert.equal(page1.total, page2.total);

  assert.equal((await t.get('/questions?limit=1000')).statusCode, 400);
  assert.equal((await t.get('/questions?type=banana')).statusCode, 400);
  await t.finish();
});

test('list items never include answers or solutions', async () => {
  const t = await setup();
  const body = JSON.stringify((await t.get('/questions?limit=100')).json());
  assert.ok(!body.includes('solutionCode'));
  assert.ok(!body.includes('shortAnswer'));
  await t.finish();
});

test('coding detail hides the solution and hidden tests', async () => {
  const t = await setup();
  const res = await t.get('/questions/js-sum-to-n');
  assert.equal(res.statusCode, 200);
  const q = res.json().question;
  assert.equal(q.type, 'coding');
  assert.equal(q.functionName, 'sumToN');
  assert.ok(q.starterCode.includes('function sumToN'));
  assert.equal(q.hintCount, 3);
  assert.equal(q.testCases.length, 3);
  assert.equal(q.hiddenTestCaseCount, 2);

  const raw = JSON.stringify(res.json());
  assert.ok(!raw.includes('solutionCode'));
  assert.ok(!raw.includes('total += i')); // the actual solution text
  assert.ok(!raw.includes('"approach"'));
  await t.finish();
});

test('theory detail hides the answer until requested', async () => {
  const t = await setup();
  const detail = (await t.get('/questions/fc-rest')).json().question;
  assert.equal(detail.type, 'flashcard');
  assert.ok(!('answer' in detail) && !('shortAnswer' in detail));

  const answer = await t.get('/questions/fc-rest/answer');
  assert.equal(answer.statusCode, 200);
  assert.equal(answer.json().shortAnswer, 'Representational State Transfer');
  await t.finish();
});

test('coding answer endpoint returns the solution and complexity', async () => {
  const t = await setup();
  const body = (await t.get('/questions/js-sum-to-n/answer')).json();
  assert.equal(body.type, 'coding');
  assert.ok(body.solutionCode.includes('function sumToN'));
  assert.equal(body.timeComplexity, 'O(n)');
  await t.finish();
});

test('hints are served one at a time', async () => {
  const t = await setup();
  const first = (await t.get('/questions/js-sum-to-n/hints/1')).json();
  assert.equal(first.number, 1);
  assert.equal(first.total, 3);
  assert.ok(first.hint.length > 5);
  assert.equal((await t.get('/questions/js-sum-to-n/hints/9')).statusCode, 404);
  assert.equal((await t.get('/questions/js-sum-to-n/hints/0')).statusCode, 400);
  await t.finish();
});

test('unknown or malformed question ids are handled', async () => {
  const t = await setup();
  assert.equal((await t.get('/questions/does-not-exist')).statusCode, 404);
  assert.equal((await t.get('/questions/Bad_ID!')).statusCode, 400);
  await t.finish();
});

test('content size: required quantities are seeded', async () => {
  const t = await setup();
  assert.ok(t.summary.activeByType.flashcard >= 100);
  assert.ok(t.summary.activeByType.coding >= 20);
  assert.ok(t.summary.testCases >= 100);
  await t.finish();
});

// ---------- interview answers ----------

test('every concept and flashcard has a complete interview answer', () => {
  const data = validateContent(loadContent(), { verifySolutions: false });
  const missing = [];
  for (const q of data.questions) {
    if (q.type === 'coding') continue;
    const i = q.interview;
    if (!i) missing.push(q.id);
    else if (q.type === 'concept' && !(i.basics?.length >= 3 && i.followUps?.length >= 2 && i.avoid?.length >= 2)) {
      missing.push(`${q.id} (incomplete)`);
    }
  }
  assert.deepEqual(missing, []);
});

test('the answer endpoint returns the interview block, and coding answers do not have one', async () => {
  const t = await setup();
  const card = (await t.get('/questions/fc-rest/answer')).json();
  assert.ok(card.interview.say.includes('REST'));
  assert.ok(card.interview.hinglish.length > 20);
  const coding = (await t.get('/questions/js-sum-to-n/answer')).json();
  assert.ok(!('interview' in coding));
  await t.finish();
});

test('a theory question without an interview block still validates and is allowed', () => {
  const q = {
    type: 'flashcard', id: 'fc-x', topic: 'flashcards/web-and-apis', difficulty: 'easy',
    title: 'Term X', prompt: 'What is X?', shortAnswer: 'x', answer: 'x is the letter x.',
  };
  const { questions } = validateContent({ tracks: loadContent().tracks, questions: [q] }, { verifySolutions: false });
  assert.equal(questions[0].interview, undefined);
});

test('the warm-up topic comes first in JavaScript and holds only easy coding questions', async () => {
  const t = await setup();
  const topics = (await t.get('/tracks/javascript')).json().track.topics;
  assert.equal(topics[0].slug, 'warm-up');
  const list = (await t.get('/questions?track=javascript&topic=warm-up&limit=100')).json();
  assert.ok(list.total >= 20);
  assert.ok(list.items.every((q) => q.type === 'coding' && q.difficulty === 'easy'));
  await t.finish();
});
