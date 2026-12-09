# ডাটাবেস গাইড

## নতুন টেবিল (বিদ্যমান কোনো টেবিল/RPC/Community অবজেক্ট বদলানো হয়নি)
| টেবিল | কাজ |
|---|---|
| `study_scheduler_settings` | ইউজারের নোটিফিকেশন ও রিকভারি সেটিংস, ভাষা (`en`/`bn`) |
| `study_routines` | রুটিন (mode: single/range/recurring), slots JSON, exdates |
| `study_routine_sessions` | প্রতিটি তৈরি সেশন; `unique(user_id, occurrence_key)` ডুপ্লিকেট আটকায়; সময় UTC (`timestamptz`), টাইমজোন `Asia/Dhaka` |
| `study_push_subscriptions` | প্রতি ডিভাইসে আলাদা সাবস্ক্রিপশন (`endpoint` unique) |
| `study_notification_jobs` | নোটিফিকেশন কাজ; `idempotency_key` unique; স্ট্যাটাস pending/processing/sent/failed/cancelled/dead |
| `study_notification_logs` | প্রতিটি পাঠানোর ফলাফল (sent/failed/expired/skipped) |

## মাইগ্রেশন চালানোর নিয়ম (ক্রমানুসারে)
```
supabase link --project-ref nnengzucbzfbadnuvcfx
supabase db push
```
অথবা Dashboard → SQL Editor-এ ফাইলগুলো নাম অনুযায়ী ক্রমে (`..0100_schema`, `..0200_rls`, `..0300_jobs`, `..0400_cron`) পেস্ট করে Run করুন। প্রতিটি ফাইল পুনরায় চালালেও নিরাপদ (idempotent)। `0400_cron` চালানোর আগে `pg_cron` ও `pg_net` এক্সটেনশন চালু ও Vault সিক্রেট সেট করতে হবে (`NOTIFICATION_SETUP_BN.md`)।

## নিরাপত্তা (RLS)
- সব টেবিলে RLS চালু। রুটিন/সেশন/সেটিংস/সাবস্ক্রিপশন: শুধু মালিক (`user_id = auth.uid()`)। সেশনের `routine_id` অবশ্যই নিজের রুটিনের হতে হবে।
- `study_notification_jobs` ও `..._logs`: মালিক শুধু **পড়তে** পারে; কোনো insert/update/delete পলিসি নেই ⇒ ক্লায়েন্ট নিজে নোটিফিকেশন জব বানাতে পারে না। জব বানায় `SECURITY DEFINER` ট্রিগার `study_plan_jobs`।
- `anon` রোলের কোনো অধিকার নেই। সার্ভিস-রোল ফাংশন (`study_claim_jobs` ইত্যাদি) শুধু `service_role` চালাতে পারে।
- `snooze_study_session(uuid,int)` RPC শুধু সেশনের মালিকের জন্য।
- যাচাই: `supabase/tests/rls_selftest.sql` SQL Editor-এ চালান (শেষে rollback হয়)। **এটি আমি আপনার ডাটাবেসে চালাইনি।**

## ট্রিগার ও জব
সেশন insert/update হলে পুরোনো pending জব বাতিল করে নতুন জব তৈরি হয়: `upcoming` (শুরুর N মিনিট আগে), `start`, `missed` (শেষের ১০ মিনিট পরে), `completion` (ঐচ্ছিক)। `daily_summary` তৈরি করে `study_plan_daily_summaries()` (cron, প্রতি ১০ মিনিটে, দিনে একবার)। একই সেশন আবার সেভ করলে `idempotency_key` এর কারণে জব দ্বিতীয়বার পাঠানো হয় না।

## ব্যাকআপ/রোলব্যাক
টেবিলগুলো আলাদা; বাতিল করতে: `drop table study_notification_logs, study_notification_jobs, study_push_subscriptions, study_routine_sessions, study_routines, study_scheduler_settings cascade;` (সতর্কতা: ডেটা মুছে যাবে) এবং cron জব `select cron.unschedule('study-process-notifications');` ইত্যাদি।
