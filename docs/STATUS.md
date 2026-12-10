# Project status

Last updated: 2026-12-11

## Completed chunks

| # | Chunk | Notes |
|---|---|---|
| 1 | Core platform | Fastify API, layered routes/service/repository, React app, themes |
| 2 | Auth | bcrypt, JWT access tokens, rotating hashed refresh tokens, RBAC, rate limits |
| 3 | Content engine | Tracks > topics > questions, validated seed, solutions executed against their own tests |
| 4 | JavaScript track | 8 concept, 23 coding |
| 5 | Flashcards | 141 cards including a Cloud, Linux and Hosting topic |
| 6 | REST API, Cloud, Linux & SSH, Hosting tracks | 36 concept questions |
| 7 | Logic Building track | 10 pattern coding, 12 output prediction, 8 dry run |
| 8 | DSA track | 27 coding questions across 5 topics |
| 9 | React & React Native track | 35 questions including machine-coding rounds |
| 10 | Node.js, SQL/PostgreSQL/MySQL, MongoDB tracks | 20, 36 and 16 questions |
| 11 | Progress, streaks, spaced repetition, daily plan | Migration `0004_progress.sql`, `/progress/*`, Today page, dashboard progress bars |
| 12 | Server-side grading | `POST /questions/:id/submit`, hidden tests never leaked, worker thread sandbox |
| 13 | Optional AI feedback | `POST /questions/:id/feedback`, off unless `ANTHROPIC_API_KEY` is set |

Tests: 67 API tests and 13 frontend tests pass. The frontend production build succeeds.

## Pending chunks

### Planned for next (owner: project owner)

- **Environment setup.** Real `JWT_SECRET`, `CORS_ORIGINS`, `TRUST_PROXY`, optional `ANTHROPIC_API_KEY` for production.
- **Database.** Create the hosted Turso database, set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`, run `npm run seed` against it, create the first admin.
- **Deployment.** Host the API and the frontend (set `VITE_API_BASE`), HTTPS, domain, health check monitoring, CI/CD.

### Not started (nice to have)

- Frontend tests for the Today page, the rating buttons and the Submit flow.
- Show per-question status (solved, learning) in question lists.
- Admin area to add and edit questions (today content is edited in files and seeded).
- Password reset and email verification.
- Container or microVM isolation for grading if the site is opened to the public.
- More content: more DSA (graphs, dynamic programming, stacks, linked lists), SQL query-writing questions, more machine-coding exercises.
- Choose a license.

## Known limitations

- Output-prediction and dry-run answers were checked by running the code where practical, but all content should get a human read before launch.
- Tree questions use a heap-layout array (children of index i at 2i+1 and 2i+2), which differs from LeetCode's level-order format. The prompts explain it.
- Spaced repetition is a simplified SM-2; intervals are in whole days (UTC).
