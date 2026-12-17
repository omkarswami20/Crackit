# Next steps (handoff for the next session)

Written: 2026-12-17, updated 2026-12-18. Read this first, then `docs/STATUS.md`. The frontend has its own repo with its own docs:
https://github.com/omkarswami20/crackit-web (see its `docs/` folder).

## Where things stand

| Part | Where | State |
|---|---|---|
| API (this repo) | https://crackit-api-txea.onrender.com (Render free tier) | Live. `/health` and `/ready` return 200 |
| Database | Turso database `crackit` (aws-ap-northeast-1) | Seeded on 2026-12-18: 12 tracks, 51 topics, 513 questions (400 theory questions with interview answers, 26 new warm-up coding questions) |
| Frontend | https://crackit-web-alpha.vercel.app (Vercel) | Deployed from `crackit-web` `main`. Redesigned UI, grouped practice pages, interview answer layout. Login works |
| Admin | One admin and one normal study account exist in Turso | Credentials are not stored in the repo |

- Tests: API 76 pass. Frontend 50 pass (in the `crackit-web` repo).
- The API was smoke tested against the live URL: register, login, tracks, hint, correct submit (passes), wrong submit (fails), hidden tests reveal only pass or fail, flashcard review, progress, 401 without a token.
- The frontend and the API are separate repos. This repo contains only `api/` and `docs/`.

## Pending, in order

### 1. CORS on Render (done: login works on the Vercel site)
Kept for reference.
In Render, open the `crackit-api` service, then Environment, and set `CORS_ORIGINS` to (no spaces, no trailing slash):

```
https://crackit-web-alpha.vercel.app,http://localhost:5050,http://127.0.0.1:5050
```

Save and wait until the service is Live (about a minute). Check it:

```
curl -i -X OPTIONS -H "Origin: https://crackit-web-alpha.vercel.app" -H "Access-Control-Request-Method: POST" https://crackit-api-txea.onrender.com/api/v1/auth/login
```

The response must contain `access-control-allow-origin: https://crackit-web-alpha.vercel.app`. Then log in on the Vercel site. Before the fix the browser shows "Cannot reach the server" because it blocks the response.

### 2. Rotate secrets that were pasted or shown in chat
- Turso: create a new auth token, put it in `api/.env` and in Render (`TURSO_AUTH_TOKEN`), then delete the old token.
- `JWT_SECRET` on Render: generate a new one (`node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`) and paste it straight into Render. Changing it logs everyone out, which is harmless.
- Change the admin and study account passwords. There is no password reset feature yet. To set one directly, hash it with bcrypt (12 rounds) and update `users.password_hash` in Turso.

### 3. Study (the plan from the owner)
Layoffs may start around 2027-01-01, followed by about 30 days of notice. Stop building and study with the app. Weekdays 1 to 1.5 hours, weekends 2 to 3 hours. Order: loops, strings and logic, then DSA patterns, then JS depth (event loop, promises, `this`), then Node, SQL and React concepts. Start applying in parallel. Ask each recruiter whether AI is allowed in the coding round and what the format is.

### 4. Optional, later
- Rename this repo to `crackit-api` so the names match (then refresh the repo link in Render).
- Run the grader worker in a container with no network and no secrets before any real public launch. `node:vm` is hardened but is not a hard security boundary.
- Decide whether the repos stay public (the question bank and code are visible).
- Learn a cloud (AWS first): containerize the API with Docker and run it on AWS or GCP Cloud Run as a study exercise, after the interview basics.

## Rules (the owner's)

1. Ask before building anything. Read-only investigation is fine.
2. Never commit, push or deploy without asking.
3. Never expose secrets. Never read or print `api/.env`. Secrets go into `.env` files or dashboards that the owner edits.
4. Do not invent features.
5. Every change needs a test.

## Not done (do not start unless asked)

- Chunk 0: resume vs code check (SlotsyncApi, Vistora frontend mutex).
- Project and AI-tools questions (chunk 8e), including questions from the owner's real projects.
- SQL practice engine (SQL questions are theory only).
- More DSA and JS depth questions (each new topic has only 3 questions so far).
- Gating the coding solution behind an attempt.
- Admin UI, password reset, email verification, license.
- Mobile layout check of the refreshed frontend.

## Handy facts and gotchas

- Run locally: `cd api && npm run dev` (port 7777). Tests: `npm test`. Content check: `npm run seed`.
- **Local `api/.env` now points at Turso**, so local dev and `npm run seed` use the production database. To use a local file instead, set `TURSO_DATABASE_URL=file:./data/dev.db` and clear `TURSO_AUTH_TOKEN`.
- Content lives in `api/src/content/*.js`, registered in `index.js`, topics in `tracks.js`. The seed validator runs every coding solution against its own tests and blocks wrong ones. `dsa-more.js` and `js-depth.js` hold the newest questions.
- `api/scripts/create-admin.js` only promotes an existing email or creates a new admin. It does not change a password.
- Render settings: root directory `api`, build `npm install`, start `npm start`. Environment: `NODE_ENV=production`, `LOG_LEVEL`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `JWT_SECRET`, `CORS_ORIGINS`, `TRUST_PROXY=true`. Do **not** set `PORT` or `HOST` (Render sets the port). Uploading a whole `.env` file to Render also uploads local `PORT`, `HOST` and a duplicate `NODE_ENV=development`; delete those.
- Render's free tier sleeps when idle. The first request after a pause can take up to a minute.
- Files in this repo use CRLF in the working copy. Scripted edits with multi-line patterns need `\r\n` normalized first.
- The root `.gitignore` once had `lib/`, which also hid `web/src/lib/` and left the frontend incomplete in Git. It is now `/lib/`.
- `PROJECT_PLAN.md` is git-ignored on purpose, so it is local only. This file and `STATUS.md` are tracked.
- Git push needed a fresh login once (403 from a stale credential). `gh auth setup-git` fixes it.
- Interview research (Dec 2026, mostly blog sources): live coding rounds are still mostly AI-free. A few big companies run AI-assisted rounds. Final rounds are moving back to onsite. Indian product companies use an online DSA test, a live DSA round and sometimes a machine coding round.
