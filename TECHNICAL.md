# Crystal People Lite — technical note

## Why this shape

Crystal People Lite is a small internal tool, not a full HR system. Login is hardcoded because the brief allows it. The important path is: manager writes one monthly review, Supabase stores one row, employee reads that history.

Scoring stays simple on purpose. Each dimension is an integer from 1 to 5. The overall score is the average of Output Quality, Attendance, and Teamwork, rounded to one decimal. The UI does not invent extra weights.

## Data

`reviews` stores employee, month, the three scores, overall score, comment, manager name, and timestamp. A unique constraint on `(employee_id, review_month)` keeps one row per monthly review. Saving the same employee and month updates that row.

The prototype uses the Supabase anon key with open policies. That is acceptable for a hiring demo with fake users. A live tool would add real auth and row-level rules so employees can read only their own reviews.

## Why AI is used this way

The useful problem is not generating a score. Managers already choose the numbers. The weak point is the written comment: vague praise or criticism that an employee cannot act on.

Gemini is used in three places, all through `POST /api/review`:

1. Draft a comment from the scores and optional manager notes.
2. Check whether the comment matches the scores before submit.
3. Give the employee a plain-language trend from their own history.

The manager still edits and submits the comment. The model does not write the database row.

The API key is read only in `app/api/review/route.ts` from `GEMINI_API_KEY`. It is not exposed with a `NEXT_PUBLIC_` prefix.

## What I would improve with more time

- Real authentication and per-employee access rules
- A manager view of who is still missing this month's review
- Comment history that keeps the original manager notes beside the final text
- Hosted environment variables and a seeded demo dataset for reviewers
