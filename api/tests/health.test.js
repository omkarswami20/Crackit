const test = require('node:test');
const assert = require('node:assert/strict');
const { makeApp } = require('./helpers');

test('GET /health returns ok without touching the database', async () => {
  const { app, cleanup } = await makeApp();
  const res = await app.inject({ method: 'GET', url: '/health' });
  assert.equal(res.statusCode, 200);
  assert.equal(res.json().status, 'ok');
  await app.close();
  cleanup();
});

test('GET /ready returns 200 when the database is up', async () => {
  const { app, cleanup } = await makeApp();
  const res = await app.inject({ method: 'GET', url: '/ready' });
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.json(), { status: 'ready', checks: { database: 'up' } });
  await app.close();
  cleanup();
});

test('GET /ready returns 503 when the database fails', async () => {
  const { app, db, cleanup } = await makeApp();
  db.execute = async () => {
    throw new Error('db down');
  };
  const res = await app.inject({ method: 'GET', url: '/ready' });
  assert.equal(res.statusCode, 503);
  assert.equal(res.json().checks.database, 'down');
  await app.close();
  cleanup();
});

test('unknown routes return a clean 404 JSON', async () => {
  const { app, cleanup } = await makeApp();
  const res = await app.inject({ method: 'GET', url: '/nope' });
  assert.equal(res.statusCode, 404);
  assert.match(res.json().message, /not found/);
  await app.close();
  cleanup();
});

test('server errors do not leak internals', async () => {
  const { app, cleanup } = await makeApp((instance) => {
    instance.get('/boom', async () => {
      throw new Error('secret stack detail');
    });
  });
  const res = await app.inject({ method: 'GET', url: '/boom' });
  assert.equal(res.statusCode, 500);
  assert.equal(res.json().message, 'Internal server error');
  await app.close();
  cleanup();
});
