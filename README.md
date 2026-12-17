# Crackit

**Practice interviews by writing the code yourself.**

Crackit is a self-hosted interview preparation platform for developers. Instead of reading answers, you type the solution, run the tests, and check your understanding of the concepts and full forms that interviewers expect you to say instantly.

> Status: in active development, running locally. Most of the question bank, progress tracking and server-side grading are built. Environment setup, database hosting and deployment are not done yet, and some planned content is still missing (see the list below). Details are in [docs/STATUS.md](docs/STATUS.md).

## Features

- **Manual coding practice.** Write a function in an in-browser editor, run the tests, get hints one at a time, and unlock the solution only when you decide to.
- **Concept questions.** Think first, then reveal an interview-ready answer: what to say out loud (English), a Hinglish explanation, the basics underneath, follow-up questions with answers, and what not to say.
- **Warm-up coding.** 26 very easy questions come first in the JavaScript track, to build confidence before loops, strings and DSA.
- **Flashcards and full forms.** REST, JWT, CORS, ACID, DOM, SPA, MCP and more, with a plain-language meaning for each.
- **Two ways to run your code.** "Run tests" runs your code in a browser Web Worker with a timeout (quick, visible tests only). "Submit" sends it to the server, which grades it against every test including the hidden ones, in a worker thread with a time limit and a hardened `vm` context.
- **Verified content.** Every coding solution is executed against its own test cases when the content is seeded. A wrong solution or test blocks the seed.
- **Hidden tests stay hidden.** The server reports only pass or fail for hidden tests, never their inputs or expected values.
- **Progress, streaks and spaced repetition.** Rate how well you knew each answer; the API schedules the next review (SM-2 style), tracks your daily streak and builds a daily plan.
- **Optional AI feedback** on written answers (off unless `ANTHROPIC_API_KEY` is set).
- **Light and dark themes**, responsive layout for phone and desktop.

### What is seeded today

| Track | Content |
|---|---|
| Flashcards & Full Forms | 141 cards across web, databases, JavaScript, security, engineering, cloud/Linux/hosting and AI terms |
| JavaScript | 24 concept and 58 coding questions (a 26-question warm-up first, then loops, logic, strings, promises, this, prototypes, debounce, data utilities) |
| REST API | 10 concept questions: methods, status codes, URL design, pagination, security, caching, CORS |
| Cloud Computing | 9 concept questions: IaaS/PaaS/SaaS, regions, AWS core services, scaling, serverless, IAM, Docker |
| Linux & SSH | 9 concept questions: permissions, commands, pipes, systemd, users, SSH keys, tunnels, hardening |
| Hosting & Deployment | 8 concept questions: hosting types, DNS, HTTPS, Nginx, secrets, CI/CD, VPS deploy, monitoring |
| Logic Building | 10 pattern-printing coding questions, 12 output-prediction and 8 dry-run questions |
| DSA | 45 coding questions: arrays, strings and hashing, two pointers, sliding window, trees, stack and queue, linked lists, binary search, recursion, graphs, sorting |
| React & React Native | 35 questions: basics, hooks, React Native, machine-coding rounds |
| Node.js | 92 questions: core (10), backend (10), folder structure and architecture (14), Express (17), Fastify (28), NestJS (13) |
| SQL, PostgreSQL & MySQL | 36 questions: SQL basics, indexes and transactions, PostgreSQL, MySQL |
| MongoDB | 16 questions: basics, aggregation, indexing, schema design |

Total: 12 tracks, 513 questions (113 coding with test cases, 259 concept, 141 flashcards).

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
Crackit (this repo)   api/   Fastify backend: content, auth, progress logic
crackit-web           React frontend: https://github.com/omkarswami20/crackit-web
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

The frontend lives in its own repo, [crackit-web](https://github.com/omkarswami20/crackit-web). Clone it and run `npm install` then `npm run dev` (http://localhost:5050). It talks to `http://localhost:7777` by default. Override it with `VITE_API_BASE`.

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

**Frontend:** see the scripts in the [crackit-web](https://github.com/omkarswami20/crackit-web) repo.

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
| `POST /api/v1/questions/:id/review` | Rate a recall (`again`, `hard`, `good`, `easy`); schedules the next review |
| `POST /api/v1/questions/:id/submit` | Grade code on the server against all tests (20 per minute) |
| `GET /api/v1/progress/summary` | Streak, due count and progress per track |
| `GET /api/v1/progress/statuses` | Status of every question the user has touched |
| `GET /api/v1/progress/due` | Reviews due today or overdue |
| `GET /api/v1/progress/daily-plan` | Due reviews plus new questions for today |
| `GET /api/v1/ai/status`, `POST /api/v1/questions/:id/feedback` | Optional AI feedback on a written answer |

## Security notes

- Passwords are stored as bcrypt hashes.
- Access tokens last 15 minutes and use a pinned algorithm.
- Refresh tokens are random values. Only their **SHA-256 hash** is stored, and they are **rotated atomically**. Reusing an old token is detected and revokes the whole login family.
- Role-based access control: 401 when not logged in, 403 when not allowed. The role is read from the database on every request.
- helmet headers, a CORS allow-list, global and stricter auth rate limits, request size limits, and error responses that never expose internals.
- Submitted code is graded in a worker thread (hard timeout, memory cap, empty environment) inside a `vm` context with a null-prototype global and string code generation disabled. Arguments enter the VM as a JSON string and are parsed inside, so no host object is reachable. Regression tests try ten known escape routes. `node:vm` is still not a hard security boundary: **for a public deployment, run the grader worker in a container with no network and no secrets.**
- Secrets live only in `.env` files, which are git-ignored.

## Content and seeding

Content lives in `api/src/content/` as plain JavaScript files, one file per track area (for example `dsa.js`, `sql.js`). Running `npm run seed`:

1. validates every question (required fields, no duplicates, enough tests),
2. runs each coding solution against its own tests in an isolated VM,
3. upserts everything by stable id in a single transaction.

It never touches user accounts or progress. Questions removed from the files are hidden, not deleted.

## Roadmap

Built:

- Question bank across 12 tracks (JavaScript, Logic Building, DSA, React and React Native, Node.js with Express, Fastify and NestJS, SQL/PostgreSQL/MySQL, MongoDB, REST, Cloud, Linux and SSH, Hosting, flashcards)
- Progress tracking, spaced repetition, streaks and a daily plan
- Server-side grading with hidden tests
- Optional AI feedback on written answers (Anthropic)

Not built yet:

- Environment setup, hosted database (Turso) and deployment
- SQL practice engine that runs queries against a sample database (SQL questions are theory only today)
- Questions based on real projects, and AI-tools questions
- Gating the coding solution behind an attempt

See [docs/STATUS.md](docs/STATUS.md) for the full list.

## License

No license has been chosen yet.
