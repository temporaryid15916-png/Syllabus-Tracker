# ডিপ্লয়মেন্ট গাইড (Supabase + ফ্রন্টএন্ড)

> আমি আপনার Supabase অ্যাকাউন্টে প্রবেশ করিনি; **কিছুই ডিপ্লয় করা হয়নি।** নিচের ধাপগুলো আপনাকে নিজে করতে হবে।

## পূর্বশর্ত
Supabase CLI ইনস্টল (`npm i -g supabase`), `supabase login`, প্রজেক্ট রেফ: `nnengzucbzfbadnuvcfx` (অ্যাপে ব্যবহৃত বিদ্যমান প্রজেক্ট — URL/anon key বদলানো হয়নি)।

## ধাপ
1. প্রজেক্ট ফোল্ডারে: `supabase link --project-ref nnengzucbzfbadnuvcfx`
   (আপনার যদি আগে থেকেই `supabase/config.toml` থাকে, সেটি **ওভাররাইট করবেন না**; শুধু `[functions.*]` অংশ যোগ করুন।)
2. মাইগ্রেশন: `supabase db push` (বিস্তারিত: DATABASE_GUIDE_BN.md)।
3. সিক্রেট সেট (VAPID তৈরির জন্য NOTIFICATION_SETUP_BN.md দেখুন):
```
supabase secrets set VAPID_PUBLIC_KEY="..." VAPID_PRIVATE_KEY="..." VAPID_SUBJECT="mailto:you@example.com" CRON_SECRET="$(openssl rand -hex 32)"
```
   `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` ফাংশনে নিজে থেকেই থাকে — এগুলো কোথাও ফ্রন্টএন্ডে বা ফাইলে লিখবেন না।
4. ফাংশন ডিপ্লয়:
```
supabase functions deploy process-study-notifications --no-verify-jwt
supabase functions deploy send-study-notifications
```
5. Cron সেটআপ: NOTIFICATION_SETUP_BN.md-এর "ধাপ ৪"।
6. ফ্রন্টএন্ড: `scheduler-config.js`-এ **পাবলিক** VAPID কী বসান, তারপর সব ফাইল GitHub Pages-এ আপলোড করুন।
7. পরবর্তী রিলিজে বিল্ড স্ট্রিং বদলাতে হলে: `index.html`-এ `APP_BUILD` ও সব `?v=` মান, এবং `sw.js`-এর ডিফল্ট `BUILD` — একই মান।

## ফাংশন লগ দেখা
Dashboard → Edge Functions → process-study-notifications → Logs; অথবা টেবিল `study_notification_logs`।
