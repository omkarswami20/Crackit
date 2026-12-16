# Next steps (handoff for the next session)

Written: 2026-12-11 (end of day). Read this first, then `docs/STATUS.md` and `PROJECT_PLAN.md`.

## Where things stand

- Everything built so far is **committed and pushed** to `origin/main` (latest `b923fe7`). Working tree was clean.
- 12 tracks, 487 questions, 72 API tests and 13 frontend tests pass, the frontend build succeeds.
- Runs locally: API on 7777, web on 5050. The local database `api/data/dev.db` is seeded and has a local dev admin plus test users. It is git-ignored and for development only. Do not reuse that password in production.
- The grader escape found in review is fixed and covered by regression tests.
- AI feedback uses Anthropic (not Gemini) and is off unless `ANTHROPIC_API_KEY` is set.

## Owner's plan for tomorrow

Study time comes first (JS loops and strings, flashcards, the Today page). Then, in this order:

### 1. Environment (the owner edits the .env files; never paste secrets in chat)

API variables (names from `api/src/config/env.js`, examples in `api/.env.example`):

| Variable | Notes |
|---|---|
| `NODE_ENV` | `production` on the server |
| `PORT`, `HOST` | Render sets `PORT`. Default host `0.0.0.0` is fine |
| `JWT_SECRET` | Required, at least 32 random characters. Generate a NEW one for production. Command is in the README |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | From the Turso database (step 2) |
| `CORS_ORIGINS` | Comma separated exact origins. Must include the Vercel URL, with no trailing slash |
| `TRUST_PROXY` | `true` behind Render so rate limiting sees real client IPs |
| `ACCESS_TOKEN_TTL_SECONDS`, `REFRESH_TOKEN_TTL_SECONDS`, `BCRYPT_ROUNDS` | Defaults are fine (900, 7 days, 12) |
| `RATE_LIMIT_MAX`, `AUTH_RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW` | Defaults 120, 10, 1 minute |
| `ANTHROPIC_API_KEY`, `AI_MODEL` | Optional. Leave the key empty to keep AI feedback off |

Frontend (repo `crackit-web`): `VITE_API_BASE` (the deployed API URL), set in Vercel.

**Update 2026-12-17:** Turso database is seeded and the API is live on Render (`https://crackit-api-txea.onrender.com`). The frontend moved to its own repo, `crackit-web`; deploy it on Vercel (root directory is the repo root, `vercel.json` handles SPA routing), then add its URL to `CORS_ORIGINS` on Render.

### 2. Database (Turso)

1. Create a Turso database. Put the URL and token in `api/.env` (or Render env vars). Never in chat or Git.
2. From `api/`: `npm run seed` runs the migrations (0001 to 0004) and loads the content. It is safe to rerun.
3. Create the production admin: `ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run create-admin` (use a new strong password).

### 3. Deploy (API and Turso first, then the frontend)

1. API on Render (free tier, a cold start of up to about a minute is accepted). Start command `npm start` in `api/`. Check `/health` and `/ready`.
2. Frontend on Vercel (repo `crackit-web`, build `npm run build`, output `dist`). Set `VITE_API_BASE`. Add the Vercel URL to `CORS_ORIGINS` on the API.
3. Single-page app routing: make sure Vercel rewrites unknown paths to `index.html`.
4. Smoke test: register, log in, open a question, rate a flashcard, Submit a coding answer.

### 4. Before any public launch

- Run the grader worker in a container with no network and no secrets. `node:vm` is hardened but is not a hard security boundary.
- Decide whether to keep the repo public. The question bank and code are visible.

## Rules (the owner's)

1. Ask before building anything. Read-only investigation is fine.
2. Never commit, push or deploy without asking.
3. Never expose secrets. Never read or print `api/.env`.
4. Do not invent features.
5. Every change needs a test.

## Not done (do not start unless asked)

- Chunk 0: resume vs code check (SlotsyncApi, Vistora frontend mutex).
- Rest of DSA: stack and queue, linked lists, binary search, recursion, graphs, sorting.
- JavaScript depth: promises, call/apply/bind, prototypes, debounce, event delegation.
- SQL practice engine (SQL questions are theory only).
- Chunk 8e: questions based on the owner's real projects, and AI-tools questions.
- Gating the coding solution behind an attempt.
- Frontend tests for the Today page, rating buttons and Submit flow. Per-question status in lists.
- Admin UI, password reset, email verification, license.

## Handy facts and gotchas

- Run locally: `cd api && npm run dev`, `cd web && npm run dev`. Tests: `npm test` in each. Content check: `npm run seed`.
- Content lives in `api/src/content/*.js`, registered in `index.js`, topics in `tracks.js`. The seed validator runs every coding solution against its own tests and blocks wrong ones.
- API errors: 5xx from `AppError` (for example 502 and 503) pass through; any other 5xx becomes a generic 500.
- `auth.test.js` failed once under load and then passed on repeated runs. If it flakes again, look at timing and rate limits.
- Windows: Python's default file encoding corrupted a non-ASCII character once. Write files with UTF-8.
- Git warns that LF will become CRLF. This is harmless.
- `PROJECT_PLAN.md` is git-ignored on purpose, so it is local only. This file and `STATUS.md` are tracked.
- Git push needed a fresh login once (403 from a stale cached credential). `gh auth setup-git` fixes it.
