const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createDb } = require('../src/db/client');
const { runMigrations } = require('../src/db/migrate');
const { tempDbUrl, removeDir } = require('./helpers');

test('migrations apply once and are safe to rerun', async () => {
  const { url, dir } = tempDbUrl();
  const db = createDb({ url });

  const first = await runMigrations(db);
  assert.deepEqual(first, ['0001_baseline.sql', '0002_auth.sql', '0003_content.sql', '0004_progress.sql', '0005_interview.sql']);

  const second = await runMigrations(db);
  assert.deepEqual(second, []);

  const meta = await db.execute("SELECT value FROM app_meta WHERE key = 'schema_baseline'");
  assert.equal(meta.rows[0].value, '1');

  db.close();
  removeDir(dir);
});

test('a failing migration rolls back and is not recorded', async () => {
  const { url, dir } = tempDbUrl();
  const db = createDb({ url });
  const migDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ip-mig-'));
  fs.writeFileSync(
    path.join(migDir, '0001_bad.sql'),
    'CREATE TABLE ok_table (id INTEGER); INSERT INTO missing_table VALUES (1);'
  );

  await assert.rejects(() => runMigrations(db, migDir), /0001_bad\.sql failed/);

  const tables = await db.execute("SELECT name FROM sqlite_master WHERE name = 'ok_table'");
  assert.equal(tables.rows.length, 0);
  const rec = await db.execute('SELECT id FROM schema_migrations');
  assert.equal(rec.rows.length, 0);

  db.close();
  removeDir(dir);
  removeDir(migDir);
});
