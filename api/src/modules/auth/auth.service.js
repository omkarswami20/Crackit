const crypto = require('node:crypto');
const bcrypt = require('bcrypt');
const { AppError } = require('../../utils/appError');
const {
  signAccessToken,
  generateRefreshToken,
  hashToken,
} = require('../../utils/tokens');

// Business rules for authentication. No HTTP and no SQL in here.
function createAuthService({ repository, env, now = () => new Date() }) {
  // Used when the email does not exist, so "unknown user" and "wrong password"
  // take about the same time and return the same message.
  const dummyHash = bcrypt.hashSync('not-a-real-password', env.BCRYPT_ROUNDS);

  function expiryIso(seconds) {
    return new Date(now().getTime() + seconds * 1000).toISOString();
  }

  async function issueTokens(user, familyId = crypto.randomUUID()) {
    const refreshToken = generateRefreshToken();
    await repository.insertRefreshToken({
      userId: user.id,
      familyId,
      tokenHash: hashToken(refreshToken),
      expiresAt: expiryIso(env.REFRESH_TOKEN_TTL_SECONDS),
    });
    return {
      accessToken: signAccessToken({
        user,
        secret: env.JWT_SECRET,
        ttlSeconds: env.ACCESS_TOKEN_TTL_SECONDS,
      }),
      refreshToken,
      expiresIn: env.ACCESS_TOKEN_TTL_SECONDS,
    };
  }

  function publicUser(user) {
    return { id: user.id, email: user.email, name: user.name, role: user.role };
  }

  return {
    // Everyone registers as USER. ADMIN can only be created from the server (see scripts/create-admin.js).
    async register({ name, email, password }) {
      if (await repository.findUserByEmail(email)) {
        throw new AppError('Email is already registered', 409);
      }
      const passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);

      let user;
      try {
        user = await repository.createUser({ email, name, passwordHash });
      } catch (error) {
        // Two simultaneous registrations: the UNIQUE constraint decides.
        if (/UNIQUE/i.test(error.message)) throw new AppError('Email is already registered', 409);
        throw error;
      }
      return { user: publicUser(user), ...(await issueTokens(user)) };
    },

    async login({ email, password }) {
      const credentials = await repository.findCredentialsByEmail(email);
      const valid = await bcrypt.compare(password, credentials?.passwordHash ?? dummyHash);
      if (!credentials || !valid) throw new AppError('Invalid email or password', 401);

      const user = await repository.findUserById(credentials.id);
      if (user.isSuspended) throw new AppError('This account has been suspended', 403);

      return { user: publicUser(user), ...(await issueTokens(user)) };
    },

    // Rotation: the presented token is consumed and a new one is issued in the same
    // transaction. Presenting a token that was already used means it may have been
    // stolen, so the whole token family (every session from that login) is revoked.
    async refresh({ refreshToken }) {
      const nowIso = now().toISOString();
      const newRefreshToken = generateRefreshToken();

      const result = await repository.rotateRefreshToken({
        oldHash: hashToken(refreshToken),
        newHash: hashToken(newRefreshToken),
        newExpiresAt: expiryIso(env.REFRESH_TOKEN_TTL_SECONDS),
        nowIso,
      });

      if (!result.ok) {
        if (result.reason === 'reused') {
          await repository.revokeFamily(result.familyId, nowIso);
          throw new AppError('Refresh token reuse detected. Please log in again', 401);
        }
        throw new AppError('Invalid or expired refresh token', 401);
      }

      const user = await repository.findUserById(result.userId);
      if (!user) throw new AppError('Invalid or expired refresh token', 401);
      if (user.isSuspended) {
        await repository.revokeAllForUser(user.id, nowIso);
        throw new AppError('This account has been suspended', 403);
      }

      return {
        user: publicUser(user),
        accessToken: signAccessToken({
          user,
          secret: env.JWT_SECRET,
          ttlSeconds: env.ACCESS_TOKEN_TTL_SECONDS,
        }),
        refreshToken: newRefreshToken,
        expiresIn: env.ACCESS_TOKEN_TTL_SECONDS,
      };
    },

    async logout({ refreshToken }) {
      await repository.revokeByHash(hashToken(refreshToken), now().toISOString());
      return { loggedOut: true };
    },

    async logoutAll(userId) {
      await repository.revokeAllForUser(userId, now().toISOString());
      return { loggedOut: true };
    },

    async getUser(userId) {
      const user = await repository.findUserById(userId);
      return user ? publicUser(user) : null;
    },
  };
}

module.exports = { createAuthService };
