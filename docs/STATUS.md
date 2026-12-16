# Project status

Last updated: 2026-12-17. The frontend now lives in its own repo, [crackit-web](https://github.com/omkarswami20/crackit-web) (this repo is the API). The master plan is in `PROJECT_PLAN.md`. This file is a short summary. The plan for the next session (env, database, deploy) is in [NEXT_STEPS.md](NEXT_STEPS.md).

Numbers: 12 tracks, 50 topics, **487 questions** (87 coding with 458 test cases, 259 concept, 141 flashcards). **72 API tests and 13 frontend tests pass.** The frontend production build succeeds. Pushed to GitHub. The API is live on Render with a Turso database. The frontend is live on Vercel (its own repo, `crackit-web`); login there needs the CORS fix in `docs/NEXT_STEPS.md`.

## Deployment

| Part | State |
|---|---|
| Database | Turso `crackit`, seeded with 487 questions |
| API | https://crackit-api-txea.onrender.com on Render (free tier, cold starts up to a minute) |
| Frontend | https://crackit-web-alpha.vercel.app on Vercel, repo `crackit-web` |
| Open | `CORS_ORIGINS` on Render must include the Vercel URL; rotate the Turso token, JWT secret and passwords that were shared in chat |

## Done

| Chunk | What |
|---|---|
| 1, 2, 3 | Backend skeleton, auth (bcrypt, JWT, rotating hashed refresh tokens, RBAC), content tables, API and verified seed |
| 6R | React frontend (Vite): dashboard, lists, question pages, CodeMirror editor, hints, themes |
| 8L | Logic Building: 10 pattern-printing coding, 12 output prediction, 8 dry run |
| 8c | React, React Native and machine-coding concept questions (35) |
| 8d | Node (core, backend, structure, Express, Fastify, NestJS: 92), SQL/PostgreSQL/MySQL (36), MongoDB (16) |
| 4 | Progress, spaced repetition (SM-2 style), streaks, daily plan, Today page |
| 7 | Server-side grading with hidden tests. Escape hardening done and covered by regression tests |
| 9 | Optional AI feedback, using Anthropic (not Gemini), `POST /questions/:id/feedback` |
| Extra | REST API, Cloud, Linux & SSH, Hosting tracks (36), flashcards for cloud, Linux and hosting |

## Partial

| Chunk | What is missing |
|---|---|
| 0 | Resume vs code check: SlotsyncApi and the Vistora frontend mutex are not read yet |
| 4 | "Gate the coding solution on an attempt" is not built |
| 8a | DSA now has 45 questions across 11 topics (added stack/queue, linked lists, binary search, recursion, graphs, sorting: 3 each). More per topic can still be added |
| 8b | JavaScript depth added: 16 concept questions (event loop, promises, this, call/apply/bind, prototypes, debounce, delegation and more) and 9 coding utilities. Concept code examples were checked by hand, not run |
| 8c | No wealth-app scenario questions |

## Not started

- 5: SQL practice engine (running SQL against a read-only sample database). SQL questions are theory only today.
- 8e: Questions based on the real Vistora and SlotSync code, and AI-tools questions.
- 10: Deploy is done except the CORS fix and secret rotation (see docs/NEXT_STEPS.md).

## Other open items

- Frontend tests for the Today page, rating buttons and Submit flow.
- Per-question status (solved, learning) in question lists.
- Admin area to add and edit questions, password reset, email verification.
- Choose a license.

## Known limitations

- `node:vm` is not a hard security boundary. For a public deployment, run the grader worker in a container with no network and no secrets.
- Most content was written by AI agents and checked by validation and tests (and, for coding, by running the solutions). A human read is still needed before relying on it.
- Tree questions use a heap-layout array, which differs from LeetCode's level-order format. The prompts explain it.
- Spaced repetition is a simplified SM-2 with whole-day intervals in UTC.
