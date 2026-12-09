const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');

const ISSUER = 'crackit-api';

function signAccessToken({ user, secret, ttlSeconds }) {
  return jwt.sign({ role: user.role }, secret, {
    algorithm: 'HS256',
    subject: user.id,
    issuer: ISSUER,
    expiresIn: ttlSeconds,
  });
}

// Pin the algorithm so tokens using "none" or another algorithm are rejected.
function verifyAccessToken(token, secret) {
  return jwt.verify(token, secret, { algorithms: ['HS256'], issuer: ISSUER });
}

// Refresh tokens are random opaque strings, not JWTs: nothing to decode or forge.
function generateRefreshToken() {
  return crypto.randomBytes(48).toString('base64url');
}

// Refresh tokens are high-entropy random values, so a fast hash is enough
// (unlike passwords, which need a slow hash such as bcrypt).
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

module.exports = { signAccessToken, verifyAccessToken, generateRefreshToken, hashToken };
