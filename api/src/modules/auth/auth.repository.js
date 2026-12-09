const crypto = require('node:crypto');

const USER_FIELDS = 'id, email, name, role, is_suspended, created_at';

function toUser(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    role: String(row.role),
    isSuspended: Number(row.is_suspended) === 1,
    createdAt: String(row.created_at),
  };
}

// Data access only: SQL lives here and nowhere else. All queries are parameterized.
function createAuthRepository(db) {
  return {
    async createUser({ email, name, passwordHash, role = 'USER' }) {
      const id = crypto.randomUUID();
      await db.execute({
        sql: 'INSERT INTO users (id, email, name, password_hash, role) VALUES (?, ?, ?, ?, ?)',
        args: [id, email, name, passwordHash, role],
      });
      return this.findUserById(id);
    },

    async findUserById(id) {
      const result = await db.execute({
        sql: `SELECT ${USER_FIELDS} FROM users WHERE id = ?`,
        args: [id],
      });
      return toUser(result.rows[0]);
    },

    async findUserByEmail(email) {
      const result = await db.execute({
        sql: `SELECT ${USER_FIELDS} FROM users WHERE email = ?`,
        args: [email],
      });
      return toUser(result.rows[0]);
    },

    // The only place that returns the password hash.
    async findCredentialsByEmail(email) {
      const result = await db.execute({
        sql: 'SELECT id, password_hash FROM users WHERE email = ?',
        args: [email],
      });
      const row = result.rows[0];
      return row ? { id: String(row.id), passwordHash: String(row.password_hash) } : null;
    },

    async insertRefreshToken({ userId, familyId, tokenHash, expiresAt }) {
      await db.execute({
        sql: `INSERT INTO refresh_tokens (id, user_id, family_id, token_hash, expires_at)
              VALUES (?, ?, ?, ?, ?)`,
        args: [crypto.randomUUID(), userId, familyId, tokenHash, expiresAt],
      });
    },

    // Atomic rotation. The UPDATE only succeeds for a token that is unused, not revoked
    // and not expired, so two requests with the same token can never both win.
    // Returns the rotated row, or a reason why it could not be rotated.
    async rotateRefreshToken({ oldHash, newHash, newExpiresAt, nowIso }) {
      const tx = await db.transaction('write');
      try {
        const claimed = await tx.execute({
          sql: `UPDATE refresh_tokens
                SET used_at = ?
                WHERE token_hash = ? AND used_at IS NULL AND revoked_at IS NULL AND expires_at > ?
                RETURNING user_id, family_id`,
          args: [nowIso, oldHash, nowIso],
        });

        if (claimed.rows.length === 0) {
          const existing = await tx.execute({
            sql: 'SELECT user_id, family_id, used_at, revoked_at, expires_at FROM refresh_tokens WHERE token_hash = ?',
            args: [oldHash],
          });
          await tx.commit();
          const row = existing.rows[0];
          if (!row) return { ok: false, reason: 'unknown' };
          if (row.used_at !== null || row.revoked_at !== null) {
            return { ok: false, reason: 'reused', familyId: String(row.family_id) };
          }
          return { ok: false, reason: 'expired' };
        }

        const { user_id: userId, family_id: familyId } = claimed.rows[0];
        await tx.execute({
          sql: `INSERT INTO refresh_tokens (id, user_id, family_id, token_hash, expires_at)
                VALUES (?, ?, ?, ?, ?)`,
          args: [crypto.randomUUID(), userId, familyId, newHash, newExpiresAt],
        });
        await tx.commit();
        return { ok: true, userId: String(userId), familyId: String(familyId) };
      } catch (error) {
        await tx.rollback();
        throw error;
      } finally {
        tx.close();
      }
    },

    async revokeFamily(familyId, nowIso) {
      await db.execute({
        sql: 'UPDATE refresh_tokens SET revoked_at = ? WHERE family_id = ? AND revoked_at IS NULL',
        args: [nowIso, familyId],
      });
    },

    async revokeByHash(tokenHash, nowIso) {
      const found = await db.execute({
        sql: 'SELECT family_id FROM refresh_tokens WHERE token_hash = ?',
        args: [tokenHash],
      });
      if (!found.rows[0]) return false;
      await this.revokeFamily(String(found.rows[0].family_id), nowIso);
      return true;
    },

    async revokeAllForUser(userId, nowIso) {
      await db.execute({
        sql: 'UPDATE refresh_tokens SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL',
        args: [nowIso, userId],
      });
    },
  };
}

module.exports = { createAuthRepository };
