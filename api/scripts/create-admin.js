// Creates (or promotes) an admin from the server side. Credentials come from
// environment variables so the password never appears in shell history:
//   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=... ADMIN_NAME="You" npm run create-admin
require('dotenv').config({ quiet: true });
const bcrypt = require('bcrypt');
const { loadEnv } = require('../src/config/env');
const { createDb } = require('../src/db/client');
const { runMigrations } = require('../src/db/migrate');
const { createAuthRepository } = require('../src/modules/auth/auth.repository');
const { registerSchema } = require('../src/modules/auth/auth.schemas');

(async () => {
  const env = loadEnv();
  const parsed = registerSchema.safeParse({
    name: process.env.ADMIN_NAME || 'Admin',
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  });
  if (!parsed.success) {
    throw new Error(
      'Set valid ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars): ' +
        parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')
    );
  }

  const db = createDb({ url: env.TURSO_DATABASE_URL, authToken: env.TURSO_AUTH_TOKEN });
  try {
    await runMigrations(db);
    const repository = createAuthRepository(db);
    const { name, email, password } = parsed.data;

    if (await repository.findUserByEmail(email)) {
      await db.execute({ sql: "UPDATE users SET role = 'ADMIN' WHERE email = ?", args: [email] });
      console.log(`Existing user promoted to ADMIN: ${email}`);
    } else {
      const passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);
      await repository.createUser({ email, name, passwordHash, role: 'ADMIN' });
      console.log(`Admin created: ${email}`);
    }
  } finally {
    db.close();
  }
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
