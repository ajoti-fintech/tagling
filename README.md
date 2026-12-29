# Tagling

**Learn the whole web, from first tag to full stack — with Pip, a cheerful tagling who lives between tags.**

Tagling is a full-stack learning platform: 16 modules and 53 lessons covering HTML, CSS, JavaScript, React, Node, REST APIs, SQL/PostgreSQL and deployment, plus quizzes, hands-on challenges, a sandboxed playground, AI code review/debugging, a glossary, a searchable lesson index, and a real server-graded leaderboard.

## Live

| What | URL |
| --- | --- |
| App (canonical) | <https://tagling.devs.surf> |
| Vercel alias | <https://tagling-app.vercel.app> |
| API (Render) | <https://tagling-api.onrender.com> (`/api/health`) |
| Source | <https://github.com/ajoti-fintech/tagling> |

Vercel builds the Next.js app on `main` with `NEXT_PUBLIC_SITE_URL=https://tagling.devs.surf` and `NEXT_PUBLIC_API_URL=https://tagling-api.onrender.com`. Render runs the API from `server/` on `main` (Oregon, free instance - first request after idle is a cold start) against Render PostgreSQL `tagling-db`.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16 (App Router, React 19, TypeScript), plain CSS design system, GSAP for selective motion |
| Backend | Zero-dependency `node:http` API in `server/`, bundled with esbuild, `pg` for PostgreSQL |
| Database | Render PostgreSQL (`leaderboard_entries`, `learner_progress`) |
| AI | Prexzy APIs multi-endpoint chain (DeepSeek V4 Flash → DeepSeek V4.1 Flash → AI Writer Chat → AiServ → AskGPT5 → Gemini), falling back to the QasimDev proxy chain (Groq → Kimi → DeepSeek → Mistral) |
| Hosting | Vercel (frontend, Web Analytics + Speed Insights) and Render (API + Postgres) |

```
src/app/                 Next.js routes (home, learn, quiz, challenges, playground, review, glossary, leaderboard, search, privacy)
src/components/          UI, Pip mascot and dock, lesson/challenge/review/playground apps
src/lib/curriculum/      The full 16-module course content and helpers (shared with the server bundle)
src/lib/quiz/            Question bank and grading helpers (shared with the server bundle)
src/lib/ai/              Prompts and AI provider service (shared with the server bundle)
src/lib/state/learner.ts Local progress store, optimistic cloud sync, XP and achievements
server/src/              API server (routes, Postgres schema, progress merge, rate limits)
server/build.mjs         esbuild bundle → server/dist/index.js
```

## Local development

Requirements: Node 20+ (22 recommended) and a PostgreSQL database (optional for local work — the leaderboard reports itself unavailable and progress stays local if the API/database is down).

```bash
# 1. Frontend
npm install
npm run dev                 # http://localhost:3000

# 2. API (in a second terminal)
npm run server:install
npm run server:build
# Create server/.env from server/.env.example, then:
npm --prefix server run start   # listens on :8787
```

With no `NEXT_PUBLIC_API_URL` set, Next.js rewrites `/api/*` to `http://127.0.0.1:8787` (override with `TAGLING_LOCAL_API`).

### Environment variables

Frontend (Vercel):

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Public origin of the Render API (`https://tagling-api.onrender.com` in production). Leave unset locally to use the rewrite proxy. |
| `NEXT_PUBLIC_SITE_URL` | Canonical public origin used for metadata, Open Graph, JSON-LD, `robots.txt` and `sitemap.xml` (`https://tagling.devs.surf`). Falls back to `https://tagling-app.vercel.app`. |

Backend (`server/.env` on Render):

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string (use Render's internal URL on Render). |
| `PORT` | Port to listen on (Render injects this; defaults to `8787`). |
| `WEB_ORIGIN` | Comma-separated allowed browser origins (CORS). |
| `PREXZY_BASE_URL` | Optional. Prexzy APIs base URL; defaults to `https://prexzyapis.com`. No key needed. |
| `QASIMDEV_BASE_URL` | QasimDev AI proxy base URL (fallback chain). |
| `QASIMDEV_API_KEY` | QasimDev API key (fallback chain). |
| `NODE_ENV` | `production` on Render. |

## API overview

| Method | Route | Notes |
| --- | --- | --- |
| `GET` | `/api/health` | Liveness + database status |
| `GET` | `/api/stats` | Course and content counts |
| `GET` | `/api/courses`, `/api/courses/:module/:lesson` | Curriculum data |
| `GET` | `/api/glossary` | Glossary terms |
| `GET` | `/api/quiz/questions?size=10\|20\|30\|50` | Questions without the answer key |
| `POST` | `/api/quiz/submit` | Server-side grading; optional publish writes a recomputed leaderboard row |
| `GET` | `/api/leaderboard?range=global\|weekly\|monthly` | Public leaderboard |
| `GET` / `PUT` | `/api/progress/:learnerKey` | Merge-based progress backup, keyed by a random browser ID |
| `POST` | `/api/pip/chat`, `/api/ai/chat` | Pip tutor/chat (`mode: "tutor" \| "chat"`) |
| `POST` | `/api/ai/review` | Structured code review |
| `POST` | `/api/ai/debug` | Debugging analysis |
| `POST` | `/api/ai/challenge` | Generate a challenge or request a hint |

AI endpoints are rate-limited per IP in memory (24 requests/minute); write endpoints allow 80 requests/minute.

## Data & honesty notes

- No accounts, emails, or passwords. Local progress lives in `localStorage` under `tagling:v1`; cloud backup uses a random key in `tagling:learner-key`.
- The leaderboard contains only real attempts that a learner chose to publish. There are no seeded or demo entries.
- Built-in challenges are checked deterministically in the browser with `DOMParser`; AI-generated challenges are self-confirmed and labelled as such.
- AI replies are advisory and never persisted by Tagling's server.
- Vercel Web Analytics and Speed Insights are mounted once in `src/app/layout.tsx`, production-only. See `/privacy` for the full data description.
