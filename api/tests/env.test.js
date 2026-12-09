const test = require('node:test');
const assert = require('node:assert/strict');
const { loadEnv } = require('../src/config/env');

const SECRET = 'x'.repeat(40);

test('loadEnv applies defaults', () => {
  const env = loadEnv({ JWT_SECRET: SECRET });
  assert.equal(env.PORT, 7777);
  assert.deepEqual(env.CORS_ORIGINS, ['http://localhost:5050', 'http://127.0.0.1:5050']);
  assert.equal(env.TURSO_DATABASE_URL, 'file:./data/dev.db');
});

test('loadEnv coerces PORT to a number', () => {
  assert.equal(loadEnv({ PORT: '8080', JWT_SECRET: SECRET }).PORT, 8080);
});

test('loadEnv rejects invalid values with a clear message', () => {
  assert.throws(() => loadEnv({ PORT: 'abc', JWT_SECRET: SECRET }), /Invalid environment configuration: PORT/);
  assert.throws(() => loadEnv({ NODE_ENV: 'staging', JWT_SECRET: SECRET }), /NODE_ENV/);
});

test('loadEnv requires a strong JWT_SECRET', () => {
  assert.throws(() => loadEnv({}), /JWT_SECRET/);
  assert.throws(() => loadEnv({ JWT_SECRET: 'short' }), /at least 32/);
});
