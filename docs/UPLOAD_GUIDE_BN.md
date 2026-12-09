# আপলোড গাইড (GitHub Pages)

## ফ্রন্টএন্ড — রিপোর root-এ আপলোড/প্রতিস্থাপন করুন
**প্রতিস্থাপন (পুরোনোর উপর):** `index.html`, `sw.js`, `app-shell.js`
**নতুন ফাইল (যোগ করুন):** `visual2.css`, `visual2.js`, `scheduler.css`, `scheduler-config.js`, `scheduler-core.js`, `scheduler-ui.js`
**অপরিবর্তিত (আবার দিলেও সমস্যা নেই):** `app-shell.css`, `manifest.webmanifest`, সব `.png` আইকন
**ঐচ্ছিক (সাইটে লাগে না, রাখলে ভালো):** `docs/`, `tests/`, `README.md`

> সবচেয়ে সহজ: ZIP আনজিপ করে ভেতরের **সব ফাইল ও ফোল্ডার** রিপোতে drag-drop করে "Replace" দিন।
> `sw.js` ও `index.html` একসাথে আপলোড করতে হবে (দুটোর বিল্ড `2026-12-09-v2` মিলতে হবে)।

## Supabase (আপনার কম্পিউটার থেকে, GitHub-এ নয়)
`supabase/` ফোল্ডার GitHub Pages-এ কাজে লাগে না। এটি দিয়ে `supabase db push` ও `supabase functions deploy ...` চালাতে হয় — ধাপগুলো `DEPLOYMENT_GUIDE_BN.md`-এ।

## আপলোডের পর
1. সাইট খুলে `Ctrl+Shift+R`। 2. ইনস্টল করা PWA একবার বন্ধ করে আবার খুলুন (নতুন Service Worker নেবে)। 3. `scheduler-config.js`-এ VAPID পাবলিক কী বসাতে ভুলবেন না (নোটিফিকেশন সেটআপ গাইড)।
