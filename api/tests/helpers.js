const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');
const { createDb } = require('../src/db/client');
const { runMigrations } = require('../src/db/migrate');
const { buildApp } = require('../src/app');
const { loadEnv } = require('../src/config/env');

// Each test gets its own throwaway database file.
function tempDbUrl() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ip-test-'));
  return { url: `file:${path.join(dir, 'test.db').replace(/\\/g, '/')}`, dir };
}

// Windows can keep the file locked briefly after close, so retry and never fail a test on cleanup.
function removeDir(dir) {
  try {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  } catch {
    /* temp folder, harmless if it stays */
  }
}

// `extra(app)` lets a test register routes before the app starts.
const TEST_SECRET = 'test-secret-test-secret-test-secret-1234';

async function makeApp(extra, envOverrides = {}) {
  const { url, dir } = tempDbUrl();
  const env = loadEnv({
    NODE_ENV: 'test',
    TURSO_DATABASE_URL: url,
    JWT_SECRET: TEST_SECRET,
    BCRYPT_ROUNDS: '4', // fast hashing in tests only
    AUTH_RATE_LIMIT_MAX: '1000',
    RATE_LIMIT_MAX: '1000',
    ...envOverrides,
  });
  const db = createDb({ url });
  await runMigrations(db);
  const app = buildApp({ env, db });
  if (extra) extra(app);
  await app.ready();
  return { app, db, cleanup: () => removeDir(dir) };
}

module.exports = { makeApp, tempDbUrl, removeDir, TEST_SECRET };
