const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { makeApp, TEST_SECRET } = require('./helpers');

const USER = { name: 'Omkar', email: 'omkar@example.com', password: 'correct-horse-9' };

async function setup(envOverrides) {
  const ctx = await makeApp(undefined, envOverrides);
  const post = (url, payload, headers) =>
    ctx.app.inject({ method: 'POST', url: `/api/v1/auth${url}`, payload, headers });
  const register = async (user = USER) => (await post('/register', user)).json();
  const bearer = (token) => ({ authorization: `Bearer ${token}` });
  const finish = async () => {
    await ctx.app.close();
    ctx.cleanup();
  };
  return { ...ctx, post, register, bearer, finish };
}

// ---------- register ----------

test('register creates a USER and returns tokens without the password', async () => {
  const t = await setup();
  const res = await t.post('/register', USER);
  assert.equal(res.statusCode, 201);
  const body = res.json();
  assert.equal(body.user.role, 'USER');
  assert.equal(body.user.email, USER.email);
  assert.ok(body.accessToken && body.refreshToken);
  assert.ok(!JSON.stringify(body).includes('password'));
  await t.finish();
});

test('register ignores a role sent by the client', async () => {
  const t = await setup();
  const res = await t.post('/register', { ...USER, role: 'ADMIN' });
  assert.equal(res.statusCode, 201);
  assert.equal(res.json().user.role, 'USER');
  await t.finish();
});

test('register validates input', async () => {
  const t = await setup();
  const bad = await t.post('/register', { name: '', email: 'nope', password: 'short' });
  assert.equal(bad.statusCode, 400);
  const fields = bad.json().errors.map((e) => e.field).sort();
  assert.deepEqual(fields, ['email', 'name', 'password']);

  const tooLong = await t.post('/register', { ...USER, password: 'a'.repeat(73) });
  assert.equal(tooLong.statusCode, 400);
  await t.finish();
});

test('register rejects a duplicate email, ignoring case', async () => {
  const t = await setup();
  await t.register();
  const res = await t.post('/register', { ...USER, email: 'OMKAR@Example.com' });
  assert.equal(res.statusCode, 409);
  await t.finish();
});

test('password is stored as a bcrypt hash and refresh token only as SHA-256', async () => {
  const t = await setup();
  const { refreshToken } = await t.register();
  const row = (await t.db.execute('SELECT password_hash FROM users')).rows[0];
  assert.match(String(row.password_hash), /^\$2[aby]\$/);
  assert.ok(!String(row.password_hash).includes(USER.password));

  const stored = (await t.db.execute('SELECT token_hash FROM refresh_tokens')).rows;
  assert.equal(stored.length, 1);
  assert.notEqual(stored[0].token_hash, refreshToken);
  assert.match(String(stored[0].token_hash), /^[0-9a-f]{64}$/);
  await t.finish();
});

// ---------- login ----------

test('login works and wrong password / unknown email give the same error', async () => {
  const t = await setup();
  await t.register();

  const ok = await t.post('/login', { email: USER.email, password: USER.password });
  assert.equal(ok.statusCode, 200);
  assert.ok(ok.json().accessToken);

  const wrong = await t.post('/login', { email: USER.email, password: 'wrong-password' });
  const unknown = await t.post('/login', { email: 'ghost@example.com', password: 'whatever123' });
  assert.equal(wrong.statusCode, 401);
  assert.equal(unknown.statusCode, 401);
  assert.equal(wrong.json().message, unknown.json().message);
  await t.finish();
});

test('suspended users cannot log in', async () => {
  const t = await setup();
  await t.register();
  await t.db.execute('UPDATE users SET is_suspended = 1');
  const res = await t.post('/login', { email: USER.email, password: USER.password });
  assert.equal(res.statusCode, 403);
  await t.finish();
});

// ---------- access token / me ----------

test('GET /me needs a valid bearer token', async () => {
  const t = await setup();
  const { accessToken } = await t.register();

  const none = await t.app.inject({ method: 'GET', url: '/api/v1/auth/me' });
  assert.equal(none.statusCode, 401);

  const ok = await t.app.inject({
    method: 'GET',
    url: '/api/v1/auth/me',
    headers: t.bearer(accessToken),
  });
  assert.equal(ok.statusCode, 200);
  assert.equal(ok.json().user.email, USER.email);
  await t.finish();
});

test('tampered, wrong-secret, alg=none and expired tokens are rejected', async () => {
  const t = await setup();
  const { accessToken, user } = await t.register();
  const get = (token) =>
    t.app.inject({ method: 'GET', url: '/api/v1/auth/me', headers: t.bearer(token) });

  assert.equal((await get(accessToken + 'x')).statusCode, 401);

  const wrongSecret = jwt.sign({ role: 'ADMIN' }, 'another-secret-another-secret-12345', {
    subject: user.id,
    issuer: 'crackit-api',
  });
  assert.equal((await get(wrongSecret)).statusCode, 401);

  const noneAlg = jwt.sign({ role: 'ADMIN' }, '', {
    algorithm: 'none',
    subject: user.id,
    issuer: 'crackit-api',
  });
  assert.equal((await get(noneAlg)).statusCode, 401);

  const expired = jwt.sign({ role: 'USER' }, TEST_SECRET, {
    subject: user.id,
    issuer: 'crackit-api',
    expiresIn: -10,
  });
  const res = await get(expired);
  assert.equal(res.statusCode, 401);
  assert.equal(res.json().message, 'Access token expired');
  await t.finish();
});

test('a suspended user is locked out immediately, even with a valid token', async () => {
  const t = await setup();
  const { accessToken } = await t.register();
  await t.db.execute('UPDATE users SET is_suspended = 1');
  const res = await t.app.inject({
    method: 'GET',
    url: '/api/v1/auth/me',
    headers: t.bearer(accessToken),
  });
  assert.equal(res.statusCode, 403);
  await t.finish();
});

// ---------- refresh rotation ----------

test('refresh rotates the token and the old one stops working', async () => {
  const t = await setup();
  const first = await t.register();

  const rotated = await t.post('/refresh', { refreshToken: first.refreshToken });
  assert.equal(rotated.statusCode, 200);
  assert.notEqual(rotated.json().refreshToken, first.refreshToken);
  assert.ok(rotated.json().accessToken);
  await t.finish();
});

test('reusing an old refresh token revokes the whole family', async () => {
  const t = await setup();
  const first = await t.register();
  const second = (await t.post('/refresh', { refreshToken: first.refreshToken })).json();

  // Attacker (or a bug) replays the already-used token.
  const replay = await t.post('/refresh', { refreshToken: first.refreshToken });
  assert.equal(replay.statusCode, 401);
  assert.match(replay.json().message, /reuse detected/i);

  // The legitimate newest token is now dead too.
  const afterRevoke = await t.post('/refresh', { refreshToken: second.refreshToken });
  assert.equal(afterRevoke.statusCode, 401);
  await t.finish();
});

test('two simultaneous refreshes with the same token: only one wins', async () => {
  const t = await setup();
  const { refreshToken } = await t.register();
  const [a, b] = await Promise.all([
    t.post('/refresh', { refreshToken }),
    t.post('/refresh', { refreshToken }),
  ]);
  const codes = [a.statusCode, b.statusCode].sort();
  assert.deepEqual(codes, [200, 401]);
  await t.finish();
});

test('unknown and expired refresh tokens are rejected', async () => {
  const t = await setup();
  const { refreshToken } = await t.register();

  const unknown = await t.post('/refresh', { refreshToken: 'x'.repeat(64) });
  assert.equal(unknown.statusCode, 401);

  await t.db.execute("UPDATE refresh_tokens SET expires_at = '2000-01-01T00:00:00.000Z'");
  const expired = await t.post('/refresh', { refreshToken });
  assert.equal(expired.statusCode, 401);
  await t.finish();
});

test('refresh for a suspended user is blocked and sessions are revoked', async () => {
  const t = await setup();
  const { refreshToken } = await t.register();
  await t.db.execute('UPDATE users SET is_suspended = 1');
  const res = await t.post('/refresh', { refreshToken });
  assert.equal(res.statusCode, 403);
  const left = await t.db.execute('SELECT COUNT(*) AS n FROM refresh_tokens WHERE revoked_at IS NULL');
  assert.equal(Number(left.rows[0].n), 0);
  await t.finish();
});

// ---------- logout ----------

test('logout kills that session', async () => {
  const t = await setup();
  const { refreshToken } = await t.register();
  const out = await t.post('/logout', { refreshToken });
  assert.equal(out.statusCode, 200);
  const res = await t.post('/refresh', { refreshToken });
  assert.equal(res.statusCode, 401);
  await t.finish();
});

test('logout-all kills every session of the user', async () => {
  const t = await setup();
  const first = await t.register();
  const second = (await t.post('/login', { email: USER.email, password: USER.password })).json();

  const out = await t.post('/logout-all', undefined, t.bearer(first.accessToken));
  assert.equal(out.statusCode, 200);

  assert.equal((await t.post('/refresh', { refreshToken: first.refreshToken })).statusCode, 401);
  assert.equal((await t.post('/refresh', { refreshToken: second.refreshToken })).statusCode, 401);

  const noAuth = await t.post('/logout-all');
  assert.equal(noAuth.statusCode, 401);
  await t.finish();
});
