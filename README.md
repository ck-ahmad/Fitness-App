# Forge PPL — PERN stack

A 16-week PPL training + nutrition tracker, rebuilt on **Postgres + Express + React + Node**, deployable on **Vercel**, with a new **Gemini Vision** feature: snap a photo of your food and get an instant calorie/macro estimate.

## Stack
- **Postgres** — all data (users, settings, logs, weight, food library, kegel/supplement/set checkmarks)
- **Express** — REST API in `/api`, runs as a Vercel serverless function (`api/index.js`)
- **React** — Vite-based client in `/client`
- **Node** — runtime for the API
- **Gemini 2.0 Flash** (`@google/generative-ai`) — vision model for the photo → calorie feature

## New feature: photo calorie estimation
Open the **Fuel** tab → "Scan a meal" card → take/upload a photo. The image is sent to
`POST /api/gemini/estimate` (multipart `photo` field), which calls Gemini with a vision
prompt and gets back structured JSON: `{ name, serving, kcal, protein, fat, fiber, confidence, notes }`.
You review the estimate, then tap **Log this estimate** to save it to that day's log (`type: 'gemini'`).

## 1. Database
Create a Postgres database (e.g. [Neon](https://neon.tech) or [Supabase](https://supabase.com) — both have free tiers and work well with Vercel serverless).

```bash
cp .env.example .env   # fill in DATABASE_URL, JWT_SECRET, GEMINI_API_KEY
npm install
npm run db:migrate     # applies db/schema.sql
```

## 2. Local development
Run the API and client in two terminals:

```bash
npm run dev:api      # http://localhost:8787  (Express)
npm run dev:client   # http://localhost:5173  (Vite, proxies /api to 8787)
```

Open http://localhost:5173, sign up, and go.

## 3. Get a Gemini API key
Create a key at [Google AI Studio](https://aistudio.google.com/app/apikey) and put it in `.env` / your Vercel project as `GEMINI_API_KEY`.

## 4. Deploy to Vercel
This repo is already wired for Vercel via `vercel.json` (static client build + Express API as a serverless function).

```bash
npm i -g vercel
vercel
```

In the Vercel dashboard, set these **Environment Variables** on the project:
- `DATABASE_URL` — your Postgres connection string
- `JWT_SECRET` — a long random string
- `GEMINI_API_KEY` — your Gemini API key
- `PGSSL` — leave unset (defaults to SSL) unless your DB doesn't use SSL

Then run the migration once against your production database (from your machine, with `DATABASE_URL` pointed at prod):
```bash
npm run db:migrate
```

> If you'd rather deploy the client and API as two separate Vercel projects (simpler to reason about), just import `/client` as one project (framework: Vite) and `/api` as a second project (framework: Other / Node), and point the client's `vite.config.js` proxy / fetch base at the API's deployed URL instead of relative `/api`.

## API overview
| Method & path | Purpose |
|---|---|
| `POST /api/auth/register`, `/login` | account creation / login (JWT) |
| `GET /api/program` | static training/meal/supplement/ISSB reference data |
| `GET/PUT /api/settings` | calorie/protein/water targets, program start date |
| `GET/POST/DELETE /api/logs` | the day's nutrition log entries |
| `POST /api/gemini/estimate` | **photo → calorie estimate** (multipart `photo`) |
| `GET/POST/DELETE /api/food-library` | saved custom foods |
| `GET/POST/DELETE /api/weight` | weigh-ins |
| `GET/POST/DELETE /api/freq` | weekly frequency tracker |
| `GET/POST/DELETE /api/kegel` | kegel session log |
| `GET /api/supplements`, `POST /api/supplements/toggle` | daily supplement checkmarks |
| `GET /api/set-checks`, `POST /api/set-checks/toggle` | per-exercise set checkmarks on Train tab |

## Notes / what's simplified vs. the original single-file prototype
- Multi-user with email/password + JWT auth (the original was local-only, single-user).
- All fixed-food macro math (eggs, roti, milk, yogurt, meat) now happens **server-side** in `api/macros.js`, so the client can't be tricked into logging bogus macros.
- Local export/import-JSON backup was dropped since data now lives durably in Postgres — back it up with normal Postgres tooling (e.g. `pg_dump`) instead.
