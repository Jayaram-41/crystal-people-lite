# Crystal People Lite

Monthly performance check-ins for a 20-person Crystal Group team.

## What it does

- Hardcoded login for one manager and twenty employees
- Manager scores Output Quality, Attendance, and Teamwork from 1 to 5, then saves a written comment
- Employee sees personal score history and feedback on a timeline
- Reviews persist in Supabase, one row per employee per month
- Gemini drafts comments, checks score/comment consistency, and summarises an employee trend

The Gemini key stays on the server. The browser calls `POST /api/review`.

## Setup

1. Copy `.env.example` to `.env.local` and fill in the values.
2. In Supabase, run `supabase/schema.sql`.
3. Install and start:

```bash
npm install
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000).

Demo accounts:

- Manager: `manager` / `crystal`
- Employee: `rahul` / `crystal`

## Environment

| Variable | Where it is used |
| --- | --- |
| `GEMINI_API_KEY` | Server only, in `app/api/review/route.ts` |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser Supabase client |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser Supabase client |

If `GEMINI_API_KEY` is missing, `/api/review` returns HTTP 500 with a clear error.
