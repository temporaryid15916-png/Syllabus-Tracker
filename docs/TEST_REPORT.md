# Test report — build 2026-12-09-v2

Environment: sandbox with headless Chromium (Playwright), Node, **no internet, no Deno, no Supabase access**. Re-run: `python3 tests/e2e.py`, `python3 tests/sync-mock.py`, `node tests/unit-logic.mjs`. Raw results: `tests/e2e-results.json`.

## Tests actually run and PASSED
**Browser E2E — 82/82** (`tests/e2e.py`): app loads with no page errors; protected `progressAnimEngine` + `#overallPix` present; all 11 panels open; language switch persists; chapter status toggle works; all 16 themes define tokens and have no horizontal overflow; Cyber/Anime font stacks include Orbitron/Exo 2 / Quicksand and Bengali fonts; motion Off/Dynamic apply, persist after reload, particles removed at Off, `prefers-reduced-motion` forces off, low-end device caps Dynamic→Subtle; single-day, multi-day (different sessions per day), recurring (daily + Friday-only) generation; no duplicates after repeated refresh; pause/resume; delete; conflict detection (core + builder UI warning); edit *this occurrence / this & future (routine split) / entire*; completed sessions never overwritten; past sessions reconcile to Missed; recovery reschedule keeps history and is not regenerated; chapter names come from the app's real `BOOKS`; Dhaka↔UTC conversion; builder saves through the UI; Pomodoro bridge (opens overlay, preselects subject+chapter, measures real focus time ≈3 s, banking twice never double counts, existing history written once, timer end does not auto-complete); stats/home card/More sheet entries; service worker registers and precaches new assets; screenshots on desktop (16 themes), 390 px, 320 px, Bangla, reduced-motion with no horizontal overflow.
**Sync logic against an in-memory mock client — 9/9** (`tests/sync-mock.py`): outbox queues; failed sync keeps data; success clears; rows carry UTC + user_id + occurrence key; server changes are pulled; a pending local edit is not overwritten by an older server row; deletes propagate.
**Server pure logic — 14/14** (`tests/unit-logic.mjs`): backoff, dead-letter, payload text (matches the requested example), deep link, stale-start cancellation, cancel on completed/deleted, missed handling, constant-time secret compare.

## Failed during development (fixed)
Entrance animation restarted on every re-render making scheduler cards invisible/flickering (fixed: animation only on tab change). Three test assertions were wrong (amoled `#000` length check; sandbox low-end CPU capped "Dynamic"; builder correctly blocked an overlapping save) — tests corrected, and the low-end and overlap behaviours are now tested explicitly.

## NOT possible in this environment — NOT tested
- Real Supabase: migrations, RLS (`supabase/tests/rls_selftest.sql` is provided but **never run**), triggers, pg_cron/pg_net, Vault.
- Edge Functions (`.ts`) were **never executed or type-checked** (no Deno). Their pure logic is tested in Node; the Deno/`web-push` glue is untested.
- Real push delivery on any device, notification action buttons, `pushsubscriptionchange`, iOS Safari/PWA behaviour.
- Real login + cloud sync round trip (only mock client tested), real multi-device conflicts.
- Fonts rendering: no internet ⇒ Orbitron/Quicksand etc. could not load; screenshots show **fallback fonts**. Font pairing is verified at CSS-token level only. Fonts are not bundled.
- Existing features not re-verified in depth beyond the checks above: Pomodoro finish/cycle, Study History, To-Do, Exam Planner, Notes, Revision, Reports/PDF export, Community (needs network/auth), Gamification. No code in those areas was edited; only CSS overrides were layered on top, so **visual** regressions there (e.g. new card backgrounds) have not been reviewed screen-by-screen.
- Light-theme scheduler screenshots were generated but only cyber/anime desktop+mobile were visually inspected by me.

## Known limitations / design decisions
- Conflict handling in sync: pending local edits win over server rows (last-writer-wins by `updated_at` otherwise); no field-level merge.
- Dhaka time is a fixed UTC+6 offset (Bangladesh has no DST today); if that changes the offset constant (`DH`, `logic.js`, SQL) must be updated.
- Snooze/Start from a notification need the app to open (service worker cannot read the login session).
- Drag-and-drop works with mouse/desktop; on touch use *Reschedule*.
- Offline: viewing and editing work from the local copy; edits show "waiting to sync" and are queued — never reported as saved on the server until the flush succeeds. Notification jobs only exist after the server receives the session.
- Notification language follows the language last saved in Settings (`study_scheduler_settings.lang`).
- `index.html` still contains the pre-existing ~4,500 lines of layered CSS; new theme CSS is layered on top rather than deduplicated.
