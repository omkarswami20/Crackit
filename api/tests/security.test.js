const test = require('node:test');
const assert = require('node:assert/strict');
const { makeApp } = require('./helpers');

const USER = { name: 'Omkar', email: 'omkar@example.com', password: 'correct-horse-9' };

test('RBAC: 401 without token, 403 for USER, 200 for ADMIN', async () => {
  const { app, db, cleanup } = await makeApp();
  const reg = (
    await app.inject({ method: 'POST', url: '/api/v1/auth/register', payload: USER })
  ).json();

  const none = await app.inject({ method: 'GET', url: '/api/v1/admin/ping' });
  assert.equal(none.statusCode, 401);

  const asUser = await app.inject({
    method: 'GET',
    url: '/api/v1/admin/ping',
    headers: { authorization: `Bearer ${reg.accessToken}` },
  });
  assert.equal(asUser.statusCode, 403);

  // Promote on the server side; the same token now carries ADMIN rights
  // because the role is read from the database, not trusted from the token.
  await db.execute("UPDATE users SET role = 'ADMIN'");
  const asAdmin = await app.inject({
    method: 'GET',
    url: '/api/v1/admin/ping',
    headers: { authorization: `Bearer ${reg.accessToken}` },
  });
  assert.equal(asAdmin.statusCode, 200);

  await app.close();
  cleanup();
});

test('auth endpoints are rate limited (429)', async () => {
  const { app, cleanup } = await makeApp(undefined, { AUTH_RATE_LIMIT_MAX: '3' });
  const attempt = () =>
    app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: 'a@b.com', password: 'whatever123' },
    });

  const codes = [];
  for (let i = 0; i < 5; i += 1) codes.push((await attempt()).statusCode);
  assert.deepEqual(codes, [401, 401, 401, 429, 429]);

  await app.close();
  cleanup();
});

test('CORS allows listed origins and not others', async () => {
  const { app, cleanup } = await makeApp();

  const allowed = await app.inject({
    method: 'GET',
    url: '/health',
    headers: { origin: 'http://localhost:5050' },
  });
  assert.equal(allowed.headers['access-control-allow-origin'], 'http://localhost:5050');

  const denied = await app.inject({
    method: 'GET',
    url: '/health',
    headers: { origin: 'https://evil.example.com' },
  });
  assert.equal(denied.headers['access-control-allow-origin'], undefined);

  const preflight = await app.inject({
    method: 'OPTIONS',
    url: '/api/v1/auth/login',
    headers: {
      origin: 'http://localhost:5050',
      'access-control-request-method': 'POST',
    },
  });
  assert.equal(preflight.statusCode, 204);

  await app.close();
  cleanup();
});

test('helmet security headers are set', async () => {
  const { app, cleanup } = await makeApp();
  const res = await app.inject({ method: 'GET', url: '/health' });
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
  assert.ok(res.headers['content-security-policy']);
  assert.equal(res.headers['x-powered-by'], undefined);
  await app.close();
  cleanup();
});

test('oversized request bodies are rejected', async () => {
  const { app, cleanup } = await makeApp();
  const res = await app.inject({
    method: 'POST',
    url: '/api/v1/auth/login',
    payload: { email: 'a@b.com', password: 'x'.repeat(200 * 1024) },
  });
  assert.equal(res.statusCode, 413);
  await app.close();
  cleanup();
});
