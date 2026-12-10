const test = require('node:test');
const assert = require('node:assert/strict');
const { makeApp } = require('./helpers');
const { seedContent } = require('../src/db/seed');
const { loadContent } = require('../src/content');
const { schedule, streaks, addDays } = require('../src/modules/progress/srs');
const { gradeSubmission } = require('../src/modules/progress/grader');
const vm = require('node:vm');

// ---------- spaced repetition (pure) ----------

test('srs: good ratings grow the interval 1, 3, then by ease', () => {
  let c = { reps: 0, ease: 2.5, intervalDays: 0 };
  const a = schedule(c, 'good', '2026-01-01');
  assert.equal(a.intervalDays, 1);
  assert.equal(a.dueAt, '2026-01-02');
  const b = schedule(a, 'good', '2026-01-02');
  assert.equal(b.intervalDays, 3);
  const d = schedule(b, 'good', '2026-01-05');
  assert.equal(d.intervalDays, 8); // round(3 * 2.5)
});

test('srs: again resets progress and is due today; ease never drops below 1.3', () => {
  let c = { reps: 5, ease: 1.35, intervalDays: 20 };
  const r = schedule(c, 'again', '2026-01-10');
  assert.equal(r.reps, 0);
  assert.equal(r.dueAt, '2026-01-10');
  assert.equal(r.ease, 1.3);
  assert.equal(schedule({ reps: 3, ease: 2.5, intervalDays: 8 }, 'good', '2026-01-10').status, 'mastered');
});

test('streaks: current, longest and the grace of one day', () => {
  const days = ['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-10', '2026-01-11'];
  assert.deepEqual(streaks(days, '2026-01-11'), { current: 2, longest: 3, activeToday: true });
  assert.equal(streaks(days, '2026-01-12').current, 2); // yesterday still counts
  assert.equal(streaks(days, '2026-01-13').current, 0); // missed a day
  assert.equal(addDays('2026-01-31', 1), '2026-02-01');
  assert.deepEqual(streaks([], '2026-01-01'), { current: 0, longest: 0, activeToday: false });
});

// ---------- API ----------

async function setup() {
  const ctx = await makeApp();
  await seedContent(ctx.db, loadContent());
  const reg = (
    await ctx.app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: { name: 'Om', email: 'om@example.com', password: 'correct-horse-9' },
    })
  ).json();
  const call = (method, url, payload, token = reg.accessToken) =>
    ctx.app.inject({
      method,
      url: `/api/v1${url}`,
      payload,
      headers: token ? { authorization: `Bearer ${token}` } : {},
    });
  const finish = async () => {
    await ctx.app.close();
    ctx.cleanup();
  };
  return { ...ctx, call, finish };
}

test('progress routes require login', async () => {
  const t = await setup();
  for (const [m, u] of [['GET', '/progress/summary'], ['POST', '/questions/fc-rest/review'], ['GET', '/progress/daily-plan']]) {
    assert.equal((await t.call(m, u, undefined, null)).statusCode, 401);
  }
  await t.finish();
});

test('review: validates rating, schedules the card and counts activity', async () => {
  const t = await setup();
  assert.equal((await t.call('POST', '/questions/fc-rest/review', { rating: 'nope' })).statusCode, 400);
  assert.equal((await t.call('POST', '/questions/nope-nope/review', { rating: 'good' })).statusCode, 404);

  const ok = await t.call('POST', '/questions/fc-rest/review', { rating: 'good' });
  assert.equal(ok.statusCode, 200);
  assert.equal(ok.json().intervalDays, 1);

  const summary = (await t.call('GET', '/progress/summary')).json();
  assert.equal(summary.streak.current, 1);
  assert.equal(summary.streak.activeToday, true);
  const statuses = (await t.call('GET', '/progress/statuses')).json().statuses;
  assert.equal(statuses['fc-rest'], 'learning');
  await t.finish();
});

test('again makes a card due today and it appears in /progress/due', async () => {
  const t = await setup();
  await t.call('POST', '/questions/fc-api/review', { rating: 'again' });
  const due = (await t.call('GET', '/progress/due')).json();
  assert.deepEqual(due.items.map((i) => i.id), ['fc-api']);
  assert.equal((await t.call('GET', '/progress/summary')).json().dueToday, 1);
  await t.finish();
});

async function firstCoding(t) {
  const list = (await t.call('GET', '/questions?type=coding&limit=1')).json();
  const id = list.items[0].id;
  const row = await t.db.execute({ sql: 'SELECT solution_code FROM questions WHERE id = ?', args: [id] });
  return { id, solution: String(row.rows[0].solution_code) };
}

test('submit: correct solution is graded against all tests, marks solved', async () => {
  const t = await setup();
  const { id, solution } = await firstCoding(t);
  const res = await t.call('POST', `/questions/${id}/submit`, { code: solution });
  assert.equal(res.statusCode, 200);
  const body = res.json();
  assert.equal(body.passed, true);
  assert.equal(body.passedCount, body.total);
  assert.equal(body.status, 'solved');
  assert.equal((await t.call('GET', '/progress/statuses')).json().statuses[id], 'solved');
  await t.finish();
});

test('submit: wrong code fails, and hidden tests never leak their data', async () => {
  const t = await setup();
  const { id } = await firstCoding(t);
  const functionName = String(
    (await t.db.execute({ sql: 'SELECT function_name FROM questions WHERE id = ?', args: [id] })).rows[0].function_name
  );
  const res = await t.call('POST', `/questions/${id}/submit`, {
    code: `function ${functionName}() { return 'definitely wrong'; }`,
  });
  const body = res.json();
  assert.equal(body.passed, false);
  assert.equal(body.status, 'learning');
  const hidden = body.cases.filter((c) => c.hidden);
  assert.ok(hidden.length >= 1);
  for (const c of hidden) assert.deepEqual(Object.keys(c).sort(), ['hidden', 'passed']);
  await t.finish();
});

test('submit: infinite loop is stopped, syntax error and non-coding ids are handled', async () => {
  const t = await setup();
  const { id } = await firstCoding(t);
  const fn = String(
    (await t.db.execute({ sql: 'SELECT function_name FROM questions WHERE id = ?', args: [id] })).rows[0].function_name
  );
  const loop = await t.call('POST', `/questions/${id}/submit`, { code: `function ${fn}() { while (true) {} }` });
  assert.equal(loop.statusCode, 200);
  assert.equal(loop.json().passed, false);

  const bad = await t.call('POST', `/questions/${id}/submit`, { code: 'function (((' });
  assert.equal(bad.json().passed, false);

  assert.equal((await t.call('POST', '/questions/fc-rest/submit', { code: 'x' })).statusCode, 400);
  assert.equal((await t.call('POST', `/questions/${id}/submit`, { code: '' })).statusCode, 400);
  await t.finish();
});

test('daily plan: new theory plus one coding question, then the due card', async () => {
  const t = await setup();
  const plan = (await t.call('GET', '/progress/daily-plan')).json();
  assert.equal(plan.newItems.filter((q) => q.type === 'coding').length, 1);
  assert.ok(plan.newItems.length >= 4);
  assert.equal(plan.reviews.length, 0);

  const seen = plan.newItems[0].id;
  await t.call('POST', `/questions/${seen}/review`, { rating: 'again' });
  const next = (await t.call('GET', '/progress/daily-plan')).json();
  assert.deepEqual(next.reviews.map((r) => r.id), [seen]);
  assert.ok(!next.newItems.some((q) => q.id === seen));
  await t.finish();
});

// ---------- grader sandbox: escape regression tests ----------

// Each payload tries to reach the HOST `process` object. The user function returns 'escaped'
// if it got an object back and 'blocked' if anything threw.
const ESCAPES = {
  'args constructor chain': "__args.constructor.constructor('return process')()",
  'this constructor chain': "this.constructor.constructor('return process')()",
  'globalThis constructor chain': "globalThis.constructor.constructor('return process')()",
  'global prototype chain': "Object.getPrototypeOf(globalThis).constructor.constructor('return process')()",
  'function constructor': "(function () {}).constructor('return process')()",
  'async function constructor': "(async function () {}).constructor('return process')()",
  'array constructor chain': "[].constructor.constructor('return process')()",
  'error constructor chain': "(function () { try { null.x; } catch (e) { return e.constructor.constructor('return process')(); } })()",
  'new Function': "new Function('return process')()",
  eval: "eval('process')",
};

const attackCode = (expr) =>
  `function attack() { try { var r = ${expr}; return r ? 'escaped' : 'blocked'; } catch (e) { return 'blocked'; } }`;

const grade = (code, expected = 'blocked') =>
  gradeSubmission({ code, functionName: 'attack', tests: [{ input: [], expected, hidden: false }], totalMs: 5000 });

test('grader: every escape route to the host process is blocked', async () => {
  for (const [name, expr] of Object.entries(ESCAPES)) {
    const result = await grade(attackCode(expr));
    assert.equal(result.passed, true, `escape "${name}" was NOT blocked: ${JSON.stringify(result.cases)}`);
  }
});

test('grader: the test is real, because the OLD pattern (host-realm __args) does let the payload escape', () => {
  // Control: this is the vulnerable pattern the grader used before. It must be escapable,
  // otherwise the test above would prove nothing.
  const old = (expr) => {
    const context = vm.createContext({ __args: JSON.parse('[]') }, { codeGeneration: { strings: false, wasm: false } });
    try {
      return vm.runInContext(`typeof (${expr})`, context, { timeout: 500 });
    } catch {
      return 'blocked';
    }
  };
  assert.equal(old(ESCAPES['args constructor chain']), 'object');
  assert.equal(old(ESCAPES['this constructor chain']), 'object');
});

test('grader: a hostile error getter cannot climb back into host code via arguments.callee.caller', async () => {
  // Thrown at the top level, so the HOST catches it and reads .message (the risky path).
  const code = `throw { get message() { return arguments.callee.caller ? 'escaped' : 'blocked'; } }; function attack() {}`;
  const result = await grade(code);
  assert.equal(result.passed, false);
  // The getter must never report that it reached host code (it either throws or sees a null caller).
  assert.equal(typeof result.cases[0].error, 'string');
  assert.notEqual(result.cases[0].error, 'escaped');
});

test('grader: tampering with JSON inside the VM fails safely and cannot break the host', async () => {
  const tamper = await grade(`JSON.stringify = function () { return { toString() { return 'x'; } }; }; function attack() { return 'blocked'; }`);
  assert.equal(tamper.passed, false); // fails safely, never crashes the worker
  assert.equal(typeof tamper.cases[0].error, 'string');
});

test('grader: correct code with array and object arguments still passes', async () => {
  const result = await gradeSubmission({
    code: 'function sum(list, extra) { return list.reduce((a, b) => a + b, 0) + extra.n; }',
    functionName: 'sum',
    tests: [
      { input: [[1, 2, 3], { n: 4 }], expected: 10, hidden: false },
      { input: [[], { n: 0 }], expected: 0, hidden: true },
    ],
  });
  assert.equal(result.passed, true);
  assert.equal(result.passedCount, 2);
});

test('grader: sandbox.js (seed validator) uses the same hardened pattern', () => {
  const { callFunction } = require('../src/content/sandbox');
  assert.throws(() => callFunction("function f() { return this.constructor.constructor('return process')(); }", 'f', []));
  assert.equal(callFunction('function f(a, b) { return a + b; }', 'f', [2, 3]), 5);
});
