# Crackit

**Practice interviews by writing the code yourself.**

Crackit is a self-hosted interview preparation platform for developers. Instead of reading answers, you type the solution, run the tests, and check your understanding of the concepts and full forms that interviewers expect you to say instantly.

> Status: early development. The core platform (auth, content API, React app) works today. More question tracks are being added.

## Features

- **Manual coding practice.** Write a function in an in-browser editor, run the tests, get hints one at a time, and unlock the solution only when you decide to.
- **Concept questions.** Think first, then reveal the answer, an example, a real use case and a common follow-up.
- **Flashcards and full forms.** REST, JWT, CORS, ACID, DOM, SPA, MCP and more, with a plain-language meaning for each.
- **Safe code execution.** Your code runs in a browser Web Worker with a timeout, never on the server, so an infinite loop cannot hurt anything.
- **Verified content.** Every coding solution is executed against its own test cases when the content is seeded. A wrong solution or test blocks the seed.
- **Light and dark themes**, responsive layout for phone and desktop.

### What is seeded today

| Track | Content |
|---|---|
| Flashcards & Full Forms | 141 cards across web, databases, JavaScript, security, engineering, cloud/Linux/hosting and AI terms |
| JavaScript | 8 concept questions and 23 coding questions (loops, logic, strings) with 121 test cases |
| REST API | 10 concept questions: methods, status codes, URL design, pagination, security, caching and CORS |
| Cloud Computing | 9 concept questions: IaaS/PaaS/SaaS, regions, AWS core services, scaling, serverless, IAM, Docker |
| Linux & SSH | 9 concept questions: permissions, commands, pipes, systemd, users, SSH keys, tunnels, server hardening |
| Hosting & Deployment | 8 concept questions: hosting types, DNS, HTTPS, Nginx, secrets, CI/CD, VPS deployment, monitoring |

## Tech stack

| Part | Technology |
|---|---|
| API | Node.js, **Fastify 5**, Zod, pino |
| Database | **Turso / libSQL** (a local file database in development) |
| Frontend | **React** (Vite), React Router, CodeMirror |
| Auth | bcrypt, JWT access tokens, hashed rotating refresh tokens |
| Tests | `node:test` for the API, Vitest for the frontend |

## Architecture

```
crackit/
  api/    Fastify backend: content, auth, progress logic
  web/    React frontend
```

The frontend is intentionally **thin**. It only draws what the API returns. All content, rules and security live in the backend, so the frontend could be rewritten with a different framework without touching the API.

The API follows a layered structure: **routes** (HTTP) call a **service** (rules), which calls a **repository** (SQL). Dependencies such as the database are passed in, which keeps the code easy to test.

## Getting started

Requirements: Node.js 20 or newer.

### 1. API

```bash
cd api
npm install
cp .env.example .env        # on Windows: copy .env.example .env
```

Set `JWT_SECRET` in `.env` (at least 32 random characters). Generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Then create the tables, load the content and start the server:

```bash
npm run seed                # runs migrations and seeds the content (safe to rerun)
npm run dev                 # http://localhost:7777
```

### 2. Frontend

```bash
cd web
npm install
npm run dev                 # http://localhost:5050
```

The frontend talks to `http://localhost:7777` by default. Override it with `VITE_API_BASE` (see `web/.env.example`).

Open http://localhost:5050 and register an account.

### Optional: create an admin

```bash
cd api
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='choose-a-strong-one' npm run create-admin
```

Admins can only be created from the server side. Registering through the API always creates a normal user.

## Scripts

**API (`api/`)**

| Command | What it does |
|---|---|
| `npm run dev` | Start with auto-reload |
| `npm start` | Start normally |
| `npm run migrate` | Apply database migrations |
| `npm run seed` | Migrate, then validate and load the content |
| `npm run create-admin` | Create or promote an admin from environment variables |
| `npm test` | Run the API tests |

**Frontend (`web/`)**

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on port 5050 |
| `npm run build` | Production build |
| `npm test` | Run the frontend tests |

## API overview

All content routes require a logged-in user. Routes are versioned under `/api/v1`.

| Method and path | Purpose |
|---|---|
| `GET /health`, `GET /ready` | Liveness and readiness (readiness checks the database) |
| `POST /api/v1/auth/register` | Create an account |
| `POST /api/v1/auth/login` | Log in and receive tokens |
| `POST /api/v1/auth/refresh` | Rotate the refresh token |
| `POST /api/v1/auth/logout`, `/logout-all` | End one session or all sessions |
| `GET /api/v1/auth/me` | Current user |
| `GET /api/v1/tracks`, `/tracks/:slug` | Tracks and their topics with counts |
| `GET /api/v1/questions` | List questions (filter by track, topic, type, difficulty; paged) |
| `GET /api/v1/questions/:id` | A question without its answer or solution |
| `GET /api/v1/questions/:id/hints/:n` | One hint at a time |
| `GET /api/v1/questions/:id/answer` | The answer or solution |

## Security notes

- Passwords are stored as bcrypt hashes.
- Access tokens last 15 minutes and use a pinned algorithm.
- Refresh tokens are random values. Only their **SHA-256 hash** is stored, and they are **rotated atomically**. Reusing an old token is detected and revokes the whole login family.
- Role-based access control: 401 when not logged in, 403 when not allowed. The role is read from the database on every request.
- helmet headers, a CORS allow-list, global and stricter auth rate limits, request size limits, and error responses that never expose internals.
- Secrets live only in `.env` files, which are git-ignored.

## Content and seeding

Content lives in `api/src/content/` as plain JavaScript files. Running `npm run seed`:

1. validates every question (required fields, no duplicates, enough tests),
2. runs each coding solution against its own tests in an isolated VM,
3. upserts everything by stable id in a single transaction.

It never touches user accounts or progress. Questions removed from the files are hidden, not deleted.

## Roadmap

- Logic building track: pattern printing, output prediction and dry-run questions
- DSA track (arrays, strings, hashing, two pointers, sliding window, trees)
- React and React Native questions, plus machine-coding exercises
- Node, SQL, PostgreSQL, MySQL and MongoDB questions
- Progress tracking, spaced repetition, streaks and a daily plan
- Server-side grading with hidden tests
- Optional AI feedback on written answers

## License

No license has been chosen yet.
