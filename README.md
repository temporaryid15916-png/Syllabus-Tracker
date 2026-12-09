# Syllabus Tracker — Visual Experience 2.0 + Smart Study Scheduler

HSC Science syllabus tracker (PWA). Build `2026-12-09-v2`.

## What is new
- **Visual Experience 2.0** — all 16 themes redesigned (`visual2.css`), bilingual font pairing (Orbitron/Exo 2 for Cyber Core, Quicksand/Nunito for Anime Twilight, Hind Siliguri / Noto Sans Bengali for Bangla), a separate motion system with an *Animation intensity* setting (Off / Subtle / Normal / Dynamic) in **Settings** (`visual2.js`). The A–P progress animation engine and its saved choice are untouched.
- **Smart Study Scheduler** — *More → Study Scheduler* (desktop: top tab) plus a *Today's Routine* card on Home: Today, Calendar (month/week/day, drag & drop), My Routines, Missed, Statistics; single-day / date-range / recurring routines; chapter picker from the app's own syllabus data; conflict detection; missed-session recovery; Pomodoro bridge with measured actual time.
- **Server-backed Web Push** — Supabase tables + RLS, trigger-planned notification jobs, two Edge Functions, pg_cron every minute, VAPID, retries with exponential backoff, idempotency keys, expired-subscription cleanup, logs.

## Layout
```
index.html  app-shell.js/.css  sw.js  manifest.webmanifest   (existing app, extended)
visual2.css visual2.js                                        (themes + motion)
scheduler.css scheduler-config.js scheduler-core.js scheduler-ui.js
supabase/migrations/*.sql   supabase/functions/{process,send}-study-notifications + _shared   supabase/config.toml
supabase/tests/rls_selftest.sql
tests/ (unit-logic.mjs, e2e.py, sync-mock.py, screenshots, e2e-results.json)
docs/  SETUP_GUIDE_BN.md DEPLOYMENT_GUIDE_BN.md NOTIFICATION_SETUP_BN.md DATABASE_GUIDE_BN.md TEST_REPORT.md
```
Start with `docs/SETUP_GUIDE_BN.md`. **Push notifications do nothing until the manual steps in `docs/NOTIFICATION_SETUP_BN.md` are done** (nothing was deployed to your Supabase project by this delivery).
