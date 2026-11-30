# Implementation report — shell update `2026-11-30-shell-1`

## Files
**Added:** `app-shell.css`, `app-shell.js`, `sql/00_audit_readonly.sql`, `sql/01_OPTIONAL_generated_search_path_fix.sql`, `sql/README.md`, this report.
**Modified:** `index.html` (APP_BUILD bumped; 1 stylesheet link; 1 script tag; first-install reload guard on service-worker `controllerchange`), `sw.js` (install/activate/fetch rewritten; Pomodoro notification code untouched), `manifest.webmanifest` (added `id`, orientation, categories, Focus shortcut).
**Removed:** none.

## New localStorage keys (no existing key changed)
`syllabusLang`, `syllabusNavTab`, `syllabusOnboardingV1`, `syllabusFocusSubjects`, `syllabusGamificationV1`.

## Implemented
- Mobile bottom nav (Home, Syllabus, Focus, Community, More), safe-area aware; More sheet holds Exam Planner, To-Do, History, Insights, Notes, Revision, Reports, Settings + language switch. Focus opens the existing Pomodoro overlay. Desktop keeps the top tabs and gains a Home tab. Browser/Android back steps through visited sections.
- Dashboard shows only on Home (CSS gate on one `body.is-home` class; no duplicated components).
- Onboarding for genuinely new users only (no local data and no flag); existing users are silently flagged and never see it. Steps: welcome/name, focus subjects, syllabus loaded, daily goal, done. Every step skippable.
- Gamification on Home: current streak (same rule as the existing dashboard streak), best streak, XP, level, weekly challenges, goal/level-up toasts. XP is *derived* from existing data (1 XP per focused minute, max 600/day; 50 per completed chapter; 20 per finished revision), so refresh/multi-tab cannot double-award it.
- Recommendations on Home: deterministic scoring from in-progress chapters, upcoming exam chapters, last-studied chapter, focus subjects, due revisions; never lists completed chapters as new; each item shows its reasons and has Open / Focus buttons.
- PWA: versioned precache, network-first HTML (4 s timeout) with offline fallback, cache-first versioned assets, offline banner, Google Fonts and the supabase-js library cached after first online visit, Supabase API/auth never intercepted or cached.
- English / Bengali toggle with a dictionary for all new UI and the navigation labels.

## Tests actually run (headless Chromium via Playwright, local server, 41 checks, 0 failed)
New-user onboarding flow and result; existing-user (seeded data) no onboarding and data byte-identical; every section reachable from bottom nav / More sheet and dashboard hidden outside Home; Focus opens the Pomodoro overlay; back button; desktop layout; language switch persists across reload; XP unchanged by reload; streak/XP values against seeded data; recommendation content and Open button; offline banner; service worker activates, precaches, and an offline reload renders the app. No page errors were raised in these runs.

## Not tested / limitations (please read)
- **Not done: CSS/JS cleanup (item 7).** Deduplicating the ~4,500 lines of layered CSS safely needs visual regression comparison I did not run; nothing was removed or rewritten. New code lives in separate files only.
- **Language:** existing screens (Syllabus, Exam Planner, To-Do, Insights, Community, Settings, dashboard widgets, dialogs) are still in their original wording. Only navigation, the More menu, onboarding, Home cards, and the offline banner are translated.
- **Fonts:** font files could not be downloaded here, so fonts are not self-hosted; they are cached after the first online visit, with system-font fallbacks before that.
- **Offline queue:** none. Local features work offline; Community/auth/sync simply need internet and the existing sync runs again when you reconnect (`online` event triggers the existing community progress notifier).
- **Not tested:** real Supabase login/registration, chat, members, progress sharing (no network/credentials); real-device PWA install/update; iOS Safari; light themes other than default dark; the weekly "chapters completed" challenge only counts chapters completed after this update (older completions have no dates).
- **Onboarding** waits behind the existing login gate; someone signing in on a fresh device before cloud data restores may see it once and can skip it.
- **Supabase/RLS (item 10):** no SQL history was supplied, so no policy could be judged safe. No new migration is needed. Run `sql/00_audit_readonly.sql` and share blocks 3, 6, 7 for a concrete review. Nothing was run against your database.

## Deploy to GitHub Pages
1. Unzip. Upload **all** files at the repo root (replace existing `index.html`, `sw.js`, `manifest.webmanifest`; add `app-shell.css`, `app-shell.js`, `sql/`).
2. Commit to the branch Pages serves (Settings → Pages). Wait ~1 minute.
3. Open the site, hard-refresh once. Installed users update on next open (new build string triggers the new worker, then one reload).
4. For any future release, change the build string in the same three places: `APP_BUILD` in `index.html`, the two `?v=` values in `index.html`, and the default in `sw.js`.
