const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_DIR = path.join(__dirname, 'migrations');

// Applies every *.sql file in order, once. Each migration and its bookkeeping
// row run in one transaction, so a failed migration leaves nothing half-applied.
async function runMigrations(db, dir = DEFAULT_DIR) {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id         TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  const doneRows = await db.execute('SELECT id FROM schema_migrations');
  const done = new Set(doneRows.rows.map((row) => String(row.id)));

  const files = fs
    .readdirSync(dir)
    .filter((name) => name.endsWith('.sql'))
    .sort();

  const applied = [];
  for (const file of files) {
    if (done.has(file)) continue;

    const sql = fs.readFileSync(path.join(dir, file), 'utf8');
    const tx = await db.transaction('write');
    try {
      await tx.executeMultiple(sql);
      await tx.execute({
        sql: 'INSERT INTO schema_migrations (id) VALUES (?)',
        args: [file],
      });
      await tx.commit();
      applied.push(file);
    } catch (error) {
      await tx.rollback();
      throw new Error(`Migration ${file} failed: ${error.message}`);
    } finally {
      tx.close();
    }
  }

  return applied;
}

module.exports = { runMigrations };

// `npm run migrate`
if (require.main === module) {
  require('dotenv').config({ quiet: true });
  const { loadEnv } = require('../config/env');
  const { createDb } = require('./client');

  (async () => {
    const env = loadEnv();
    const db = createDb({ url: env.TURSO_DATABASE_URL, authToken: env.TURSO_AUTH_TOKEN });
    try {
      const applied = await runMigrations(db);
      console.log(applied.length ? `Applied: ${applied.join(', ')}` : 'No new migrations');
    } finally {
      db.close();
    }
  })().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
