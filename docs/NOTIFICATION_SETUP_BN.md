# নোটিফিকেশন সেটআপ (Web Push)

## আর্কিটেকচার
অ্যাপ সেশন সংরক্ষণ → ডাটাবেস ট্রিগার জব বানায় → `pg_cron` প্রতি মিনিটে `process-study-notifications` ডাকে → ফাংশন due জব নিরাপদে "claim" করে (`FOR UPDATE SKIP LOCKED`) → সেশনের বর্তমান অবস্থা যাচাই → VAPID দিয়ে Web Push → ফলাফল লগ। অ্যাপ বন্ধ থাকলেও কাজ করে, যদি ব্রাউজার/ডিভাইস ব্যাকগ্রাউন্ড পুশ সমর্থন করে ও অনুমতি দেওয়া থাকে।

## নির্ভরযোগ্যতার বাস্তব সীমা (সৎভাবে)
Web Push ১০০% ডেলিভারির নিশ্চয়তা দেয় না। ডিভাইসের পাওয়ার-সেভার, ব্রাউজার বন্ধ/ফোর্স-স্টপ, নোটিফিকেশন ব্লক, iOS-এ অ্যাপ হোম স্ক্রিনে ইনস্টল না থাকা (iOS ১৬.৪+ প্রয়োজন) — এসবে নোটিফিকেশন নাও আসতে পারে। সিস্টেম যা করে: সাবস্ক্রিপশন যাচাই, ডিভাইস-ভিত্তিক সাবস্ক্রিপশন, ব্যর্থ হলে ৩০s→৬০s→২মি→৪মি→৮মি ব্যাকঅফে ৫ বার চেষ্টা, ডুপ্লিকেট প্রতিরোধ (idempotency key), মেয়াদোত্তীর্ণ (404/410) সাবস্ক্রিপশন নিষ্ক্রিয়, লগ, মিসড-সেশন রিকনসিলিয়েশন (সার্ভারে প্রতি ৫ মিনিটে + অ্যাপ খুললে)। ২০ মিনিটের বেশি দেরিতে "start" নোটিফিকেশন আর পাঠানো হয় না (বাসি বার্তা এড়াতে)।

## ধাপ ১ — VAPID কী তৈরি
```
npx web-push generate-vapid-keys
```
**Public key** → `scheduler-config.js`-এ `vapidPublicKey`। **Private key** → শুধু Supabase secrets (`VAPID_PRIVATE_KEY`)। কখনো ফ্রন্টএন্ড/গিটে দেবেন না।

## ধাপ ২ — সিক্রেট ও ফাংশন
DEPLOYMENT_GUIDE_BN.md ধাপ ৩–৪।

## ধাপ ৩ — এক্সটেনশন
Dashboard → Database → Extensions: `pg_cron` ও `pg_net` চালু করুন।

## ধাপ ৪ — Vault সিক্রেট ও Cron
SQL Editor-এ (আপনার মান বসিয়ে):
```sql
select vault.create_secret('https://nnengzucbzfbadnuvcfx.supabase.co','study_project_url');
select vault.create_secret('<ধাপ ২-এর CRON_SECRET-এর একই মান>','study_cron_secret');
```
এরপর মাইগ্রেশন `20261209000400_study_scheduler_cron.sql` চালান (বা পুনরায় `supabase db push`)। যাচাই: `select jobname, schedule from cron.job where jobname like 'study-%';` এবং `select * from cron.job_run_details order by start_time desc limit 5;`

## ধাপ ৫ — অ্যাপে চালু করা
লগইন → স্টাডি শিডিউলার → 🔔 Notifications → "Enable notifications" → ব্রাউজারের অনুমতি দিন → "Send test"। ডায়াগনস্টিকসে অনুমতি, সার্ভিস ওয়ার্কার, ডিভাইস সাবস্ক্রিপশন, সার্ভার রেকর্ড ও কনফিগারেশন স্ট্যাটাস দেখা যায়; "Re-check" হারানো সার্ভার রেকর্ড পুনরায় তৈরি করে।

## ধাপ ৬ — iPhone/iPad
Safari → Share → Add to Home Screen, তারপর সেই আইকন থেকে অ্যাপ খুলে ধাপ ৫।

## অ্যাকশন বাটন
নোটিফিকেশনে *Start Studying / Snooze / Open Routine* (যেখানে ব্রাউজার অ্যাকশন বাটন সমর্থন করে)। **Snooze** ও **Start** অ্যাপ খুলে সম্পন্ন হয়, কারণ সার্ভিস ওয়ার্কার লগইন সেশন পড়তে পারে না; অ্যাকশন বাটন না থাকলে নোটিফিকেশনে ট্যাপ করলে রুটিন খোলে।

## সমস্যা সমাধান
| লক্ষণ | দেখুন |
|---|---|
| Test আসে না | সিক্রেট সেট? ফাংশন ডিপ্লয়? ডায়াগনস্টিকস "Server record: Yes"? `study_notification_logs` |
| নির্ধারিত নোটিফিকেশন আসে না, Test আসে | cron চলছে? `cron.job_run_details`; `CRON_SECRET` দুই জায়গায় একই? `study_notification_jobs` স্ট্যাটাস |
| `dead` জব | `last_error` কলাম |
