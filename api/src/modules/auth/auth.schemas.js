const { z } = require('zod');

const email = z.string().trim().toLowerCase().email().max(254);

// bcrypt only uses the first 72 bytes, so longer passwords are rejected up front.
const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Password is too long (max 72 bytes)');

const registerSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email,
  password,
});

// Login does not enforce password rules, so it never reveals the policy.
const loginSchema = z.object({
  email,
  password: z.string().min(1).max(200),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(20).max(200),
});

module.exports = { registerSchema, loginSchema, refreshSchema };
