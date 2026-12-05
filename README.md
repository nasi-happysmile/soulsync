# Soul Sync — Full-Stack Wellness Workspace

Soul Sync is a full-stack personal wellness tracker combining Physical Health, Mental Mood Bubbles & Journaling, and Daily Lifestyle habits.

## Architecture

- `frontend/` — React 19 + TypeScript + Vite + Tailwind CSS + Recharts (proxies `/api` to `http://localhost:5000`)
- `backend/` — Node.js + Express + TypeScript + PostgreSQL (`pg`) with JWT HTTP-only cookie authentication

## Quick Start

### 1. Configure Cloud PostgreSQL (`backend/.env`)

Copy the example environment file:

```bash
cp backend/.env.example backend/.env
```

Set `DATABASE_URL` to your Supabase, Neon, or Render PostgreSQL connection string, and set a strong `JWT_SECRET`.

### 2. Install Dependencies, Migrate, and Seed

```bash
cd backend
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

The API server runs on `http://localhost:5000` (health check: `GET /api/health`).

### 3. Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. You can register a new account, sign in, or use **Demo Account** (`maya@soulsync.app`) seeded in PostgreSQL.

## Database Tables (`backend/src/db/schema.sql`)

- `users` — account credentials, onboarding baseline, goals, and password reset tokens
- `user_privacy_settings` — nudge, summary, encryption, and retention preferences
- `daily_checkins` — physical, mental/journal, and lifestyle metrics per user and date
- `habit_nudges` — personalized and pattern-generated gentle nudges
- `pinned_suggestions` — bookmarked weekly report suggestions
- `monthly_summaries` — long-term monthly rollups preserved across retention cleanup

## Deploy to Render

This repository includes a `render.yaml` Blueprint that serves both the built React frontend and the Express API from a single Render Web Service (avoiding cross-domain cookie issues).

1. Open [Render Blueprint Deploy](https://render.com/deploy?repo=https://github.com/nasi-happysmile/soulsync) (or in the Render Dashboard click **New +** → **Blueprint** and connect `nasi-happysmile/soulsync`).
2. When prompted for `DATABASE_URL`, paste your Neon/Supabase PostgreSQL connection string.
3. Click **Apply** — Render will install dependencies, build `frontend/` and `backend/`, start the server, and verify `/api/health`.
