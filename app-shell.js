/* Syllabus Tracker — shell layer. Loaded after the main app scripts; reads app globals, never renames them.
   New localStorage keys only: syllabusLang, syllabusNavTab, syllabusOnboardingV1, syllabusFocusSubjects, syllabusGamificationV1. */
(function(){
"use strict";
var LS=localStorage, $=function(i){return document.getElementById(i)};
function rd(k,d){try{var v=JSON.parse(LS.getItem(k));return v==null?d:v}catch(e){return d}}
function wr(k,v){try{LS.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function g(n){try{return(0,eval)("typeof "+n+"!=='undefined'?"+n+":undefined")}catch(e){return undefined}}

/* ---------- i18n (new UI + navigation labels; existing panels keep their current text) ---------- */
var D={en:{home:"Home",scheduler:"Study Scheduler",syllabus:"Syllabus",focus:"Focus",community:"Community",more:"More",exams:"Exam Planner",todo:"To-Do",history:"History",insights:"Insights",notes:"Notes",revision:"Revision",reports:"Reports",settings:"Settings",language:"Language",
offline:"Offline — local study tools work; Community & sync resume when you're back online.",
streak:"Study streak",best:"Best streak",level:"Level",xp:"XP",days:"days",toNext:"XP to next level",weekly:"Weekly challenges",
c_min:"Focus minutes this week",c_days:"Study days this week",c_ch:"Chapters completed this week",c_rev:"Revisions done this week",
goalHit:"🎯 Daily goal reached — great work!",lvlUp:"⬆️ Level up! You are now level ",
recTitle:"Today's recommended study plan",recEmpty:"Nothing to recommend yet — you've completed everything or have no data.",goalLeft:"min left to reach today's goal",goalDone:"Daily goal reached",open:"Open",start:"Focus",
r_unf:"Continue your unfinished chapter",r_exam:"Included in exam “%n” in %d day(s)",r_today:"Exam “%n” is today",r_focus:"One of your focus subjects",r_new:"Not started yet",r_rev:"Revision due — review a completed chapter",r_last:"You studied this most recently",
obWelcome:"Welcome to Syllabus Tracker",obWelcomeP:"Track chapters, focus with Pomodoro, plan exams and study with friends. Setup takes under a minute.",obName:"Your name (optional)",
obSubj:"Which subjects matter most?",obSubjP:"We'll prioritise them in your daily plan. Skip to include everything.",obLoad:"Your syllabus is ready",obLoadP:"%b books and %c chapters are loaded on this device. Your progress is saved locally.",
obGoal:"Daily study goal",obGoalP:"You can change this any time.",obDone:"You're all set!",obDoneP:"Head to Home to see your dashboard and today's plan.",
next:"Next",back:"Back",skip:"Skip",finish:"Go to Home",skipAll:"Skip setup",min:"min"},
bn:{home:"হোম",scheduler:"স্টাডি শিডিউলার",syllabus:"সিলেবাস",focus:"ফোকাস",community:"কমিউনিটি",more:"আরও",exams:"পরীক্ষা পরিকল্পনা",todo:"করণীয়",history:"ইতিহাস",insights:"ইনসাইট",notes:"নোট",revision:"রিভিশন",reports:"রিপোর্ট",settings:"সেটিংস",language:"ভাষা",
offline:"অফলাইন — লোকাল স্টাডি টুল কাজ করছে; অনলাইনে ফিরলে কমিউনিটি ও সিঙ্ক চালু হবে।",
streak:"স্টাডি স্ট্রিক",best:"সেরা স্ট্রিক",level:"লেভেল",xp:"এক্সপি",days:"দিন",toNext:"পরবর্তী লেভেলে এক্সপি",weekly:"সাপ্তাহিক চ্যালেঞ্জ",
c_min:"এই সপ্তাহের ফোকাস মিনিট",c_days:"এই সপ্তাহে পড়ার দিন",c_ch:"এই সপ্তাহে সম্পন্ন অধ্যায়",c_rev:"এই সপ্তাহে রিভিশন",
goalHit:"🎯 আজকের লক্ষ্য পূরণ — চমৎকার!",lvlUp:"⬆️ লেভেল আপ! এখন লেভেল ",
recTitle:"আজকের প্রস্তাবিত পড়ার পরিকল্পনা",recEmpty:"এখনো কোনো সুপারিশ নেই — সব সম্পন্ন অথবা ডেটা নেই।",goalLeft:"মিনিট বাকি আজকের লক্ষ্যে",goalDone:"আজকের লক্ষ্য পূরণ হয়েছে",open:"খুলুন",start:"ফোকাস",
r_unf:"অসম্পূর্ণ অধ্যায়টি চালিয়ে যান",r_exam:"পরীক্ষা “%n” এ আছে — %d দিন বাকি",r_today:"পরীক্ষা “%n” আজ",r_focus:"আপনার ফোকাস বিষয়গুলোর একটি",r_new:"এখনো শুরু হয়নি",r_rev:"রিভিশনের সময় — সম্পন্ন অধ্যায় ঝালিয়ে নিন",r_last:"সবশেষ এটি পড়েছেন",
obWelcome:"সিলেবাস ট্র্যাকারে স্বাগতম",obWelcomeP:"অধ্যায় ট্র্যাক করুন, পোমোডোরোয় ফোকাস করুন, পরীক্ষার পরিকল্পনা করুন। সেটআপে এক মিনিটও লাগবে না।",obName:"আপনার নাম (ঐচ্ছিক)",
obSubj:"কোন বিষয়গুলো সবচেয়ে গুরুত্বপূর্ণ?",obSubjP:"দৈনিক পরিকল্পনায় এগুলোকে অগ্রাধিকার দেওয়া হবে। বাদ দিলে সব অন্তর্ভুক্ত হবে।",obLoad:"আপনার সিলেবাস প্রস্তুত",obLoadP:"%b টি বই ও %c টি অধ্যায় এই ডিভাইসে লোড হয়েছে। অগ্রগতি লোকালি সংরক্ষিত।",
obGoal:"দৈনিক পড়ার লক্ষ্য",obGoalP:"যেকোনো সময় বদলাতে পারবেন।",obDone:"সব প্রস্তুত!",obDoneP:"ড্যাশবোর্ড ও আজকের পরিকল্পনা দেখতে হোমে যান।",
next:"পরবর্তী",back:"পেছনে",skip:"বাদ দিন",finish:"হোমে যান",skipAll:"সেটআপ বাদ দিন",min:"মিনিট"}};
var lang=LS.getItem("syllabusLang")==="bn"?"bn":"en";
function T(k){return(D[lang]&&D[lang][k])||D.en[k]||k}

/* ---------- complete UI text localization (safe exact-match layer) ---------- */
var UI_PAIRS = {"Welcome back":"স্বাগতম","Subject progress":"বিষয়ভিত্তিক অগ্রগতি","Today's plan":"আজকের পরিকল্পনা","You're building consistency!":"তুমি নিয়মিত পড়াশোনার অভ্যাস গড়ে তুলছ!","Weekly study activity":"সাপ্তাহিক পড়াশোনার কার্যক্রম","Weekly study time":"সাপ্তাহিক পড়ার সময়","Custom Exam Planner":"নিজস্ব পরীক্ষার পরিকল্পনা","To-Do List":"করণীয় তালিকা","Weekly Calendar":"সাপ্তাহিক ক্যালেন্ডার","Study Time Graph":"পড়ার সময়ের গ্রাফ","Recent History":"সাম্প্রতিক ইতিহাস","Book-wise Study Time":"বইভিত্তিক পড়ার সময়","Today's Focus Queue":"আজকের ফোকাস তালিকা","Milestones & Achievements":"মাইলফলক ও অর্জন","Subject Performance":"বিষয়ভিত্তিক পারফরম্যান্স","Goals":"লক্ষ্যসমূহ","Personal Notes":"ব্যক্তিগত নোট","Revision Manager":"রিভিশন ম্যানেজার","Study Report":"পড়াশোনার প্রতিবেদন","Monthly archive":"মাসিক আর্কাইভ","Syllabus Tracker Community":"সিলেবাস ট্র্যাকার কমিউনিটি","Your Communities":"তোমার কমিউনিটিগুলো","Create Community":"কমিউনিটি তৈরি করো","Join with invite code":"আমন্ত্রণ কোড দিয়ে যোগ দাও","Discover public groups":"পাবলিক গ্রুপ খুঁজে দেখো","Study progress sharing":"পড়াশোনার অগ্রগতি শেয়ার","Select a Community":"একটি কমিউনিটি নির্বাচন করো","Members":"সদস্য","Study progress":"পড়াশোনার অগ্রগতি","Session Settings":"সেশনের সেটিংস","Today's Stats":"আজকের পরিসংখ্যান","Last 7 Days Study History":"গত ৭ দিনের পড়াশোনার ইতিহাস","Clear Study History?":"পড়াশোনার ইতিহাস মুছে ফেলবে?","Reset Daily Study Target?":"দৈনিক পড়ার লক্ষ্য রিসেট করবে?","Pomodoro Alert Enabled":"পোমোডোরো অ্যালার্ট চালু হয়েছে","Delete Exam Plan?":"পরীক্ষার পরিকল্পনা মুছে ফেলবে?","Reset Syllabus Progress?":"সিলেবাসের অগ্রগতি রিসেট করবে?","Create Exam Plan":"পরীক্ষার পরিকল্পনা তৈরি করো","Add Task":"কাজ যোগ করো","Multi-Day Study Plan":"একাধিক দিনের পড়ার পরিকল্পনা","Chapter complete — update related tasks?":"অধ্যায় সম্পন্ন — সংশ্লিষ্ট কাজগুলো আপডেট করবে?","Reschedule Task":"কাজের সময় পরিবর্তন","Revision Interval":"রিভিশনের বিরতি","Exam Chapters":"পরীক্ষার অধ্যায়","New Note":"নতুন নোট","Mark for Revision":"রিভিশনের জন্য চিহ্নিত করো","Leaderboard":"লিডারবোর্ড","Study challenges":"পড়াশোনার চ্যালেঞ্জ","Announcements":"ঘোষণা","Polls":"ভোট","Closed polls":"বন্ধ ভোট","Badges":"ব্যাজ","Community activity":"কমিউনিটির কার্যক্রম","Achievements":"অর্জন","Notifications":"নোটিফিকেশন","Study partners & groups":"পড়ার সঙ্গী ও গ্রুপ","Your groups":"তোমার গ্রুপগুলো","Set Your Name":"তোমার নাম সেট করো","Monthly Study Graph":"মাসিক পড়াশোনার গ্রাফ","Study Reminders":"পড়ার রিমাইন্ডার","App Locked":"অ্যাপ লক করা আছে","Set your name":"তোমার নাম সেট করো","Reminders":"রিমাইন্ডার","View all →":"সব দেখো →","Start studying":"পড়াশোনা শুরু করো","View":"দেখো","View Achievements →":"অর্জন দেখো →","Reports →":"রিপোর্ট →","History →":"ইতিহাস →","All":"সব","Not Started":"শুরু হয়নি","In Progress":"চলছে","Complete":"সম্পন্ন","Expand All":"সব খুলুন","Collapse All":"সব বন্ধ করুন","Reset Syllabus Progress":"সিলেবাসের অগ্রগতি রিসেট","New Exam":"নতুন পরীক্ষা","Multi-Day Plan":"একাধিক দিনের পরিকল্পনা","Today":"আজ","This Week":"এই সপ্তাহ","History":"ইতিহাস","Prev":"আগের","Next":"পরের","Daily":"দৈনিক","Weekly":"সাপ্তাহিক","Monthly":"মাসিক","Save":"সংরক্ষণ","Reset":"রিসেট","Clear History":"ইতিহাস মুছুন","Save Goals":"লক্ষ্য সংরক্ষণ","Upcoming":"আসন্ন","Overdue":"সময় পেরিয়েছে","Done":"সম্পন্ন","Download PDF":"PDF ডাউনলোড","Communities & progress sharing":"কমিউনিটি ও অগ্রগতি শেয়ার","Refresh":"রিফ্রেশ","Clean stale list":"পুরোনো তালিকা পরিষ্কার","Join Community":"কমিউনিটিতে যোগ দাও","Find":"খুঁজুন","Share my progress":"আমার অগ্রগতি শেয়ার করো","Stop sharing":"শেয়ার বন্ধ করো","Leave":"বের হয়ে যাও","Send":"পাঠাও","Edit Profile":"প্রোফাইল সম্পাদনা","Back":"ফিরে যাও","Cancel":"বাতিল","Enable Alert":"অ্যালার্ট চালু করো","Full":"পূর্ণ পর্দা","Close":"বন্ধ","Preview Sound":"সাউন্ড শুনুন","Apply Settings":"সেটিংস প্রয়োগ","Start":"শুরু","Yes, Clear":"হ্যাঁ, মুছে ফেলো","Yes, Reset":"হ্যাঁ, রিসেট করো","Got it":"বুঝেছি","Yes, Delete":"হ্যাঁ, মুছে ফেলো","Save Exam":"পরীক্ষা সংরক্ষণ","Save Task":"কাজ সংরক্ষণ","Create Plan":"পরিকল্পনা তৈরি","No, keep tasks":"না, কাজগুলো রাখো","Yes, mark tasks complete":"হ্যাঁ, কাজগুলো সম্পন্ন করো","Save Date":"তারিখ সংরক্ষণ","Backup":"ব্যাকআপ","Restore":"পুনরুদ্ধার","Focus":"ফোকাস","Syllabus":"সিলেবাস","Exam Planner":"পরীক্ষার পরিকল্পনা","To-Do":"করণীয়","Insights":"বিশ্লেষণ","Notes":"নোট","Revision":"রিভিশন","Reports":"রিপোর্ট","Settings":"সেটিংস","Community":"কমিউনিটি","Home":"হোম","More":"আরও","Language":"ভাষা","Offline":"অফলাইন","Premium Dashboard (always visible summary)":"প্রিমিয়াম ড্যাশবোর্ড (সবসময় দৃশ্যমান সারসংক্ষেপ)","Keep going! Your hard work will pay off.":"এগিয়ে চলো! তোমার পরিশ্রমের ফল পাবে।","Overall Progress":"সামগ্রিক অগ্রগতি","of":"এর মধ্যে","chapters completed":"টি অধ্যায় সম্পন্ন","Study time":"পড়ার সময়","Keep it going":"চালিয়ে যাও","Today's goal":"আজকের লক্ষ্য","Daily target":"দৈনিক লক্ষ্য","Upcoming exam":"আসন্ন পরীক্ষা","None scheduled":"কোনো পরীক্ষা নির্ধারিত নেই","Continue studying":"পড়াশোনা চালিয়ে যাও","No tasks for today":"আজকের জন্য কোনো কাজ নেই","Start studying to unlock achievements":"অর্জন আনলক করতে পড়াশোনা শুরু করো","Pick chapters included in an upcoming exam.":"আসন্ন পরীক্ষায় থাকা অধ্যায়গুলো বেছে নাও।","Daily tasks, multi-day plans & progress tracking":"দৈনিক কাজ, একাধিক দিনের পরিকল্পনা ও অগ্রগতি ট্র্যাকিং","Stats":"পরিসংখ্যান","Total":"মোট","All tasks":"সব কাজ","Completed":"সম্পন্ন","Finished":"শেষ হয়েছে","Pending":"বাকি","Not done":"অসম্পন্ন","Past due":"সময় পেরিয়েছে","Filters":"ফিল্টার","View:":"দেখুন:","All Priority":"সব অগ্রাধিকার","🔴 High":"🔴 বেশি","🟡 Medium":"🟡 মাঝারি","🟢 Low":"🟢 কম","Weekly Calendar strip":"সাপ্তাহিক ক্যালেন্ডার","Task list":"কাজের তালিকা","Focus time grouped by day, week, or month.":"দিন, সপ্তাহ বা মাস অনুযায়ী ফোকাসের সময়।","minutes/day":"মিনিট/দিন","In-progress chapters first, then the next unfinished chapters.":"প্রথমে চলমান অধ্যায়, এরপর পরবর্তী অসম্পন্ন অধ্যায়গুলো।","Unlock badges as you complete chapters.":"অধ্যায় সম্পন্ন করার সঙ্গে সঙ্গে ব্যাজ আনলক করো।","Completion % and study-time distribution from your actual progress data.":"তোমার প্রকৃত অগ্রগতির তথ্য থেকে সম্পন্নের হার ও পড়ার সময়ের বণ্টন।","Daily & weekly study targets (minutes).":"দৈনিক ও সাপ্তাহিক পড়ার লক্ষ্য (মিনিট)।","Daily (min)":"দৈনিক (মিনিট)","Weekly (min)":"সাপ্তাহিক (মিনিট)","Subject & chapter notes — saved automatically":"বিষয় ও অধ্যায়ের নোট — স্বয়ংক্রিয়ভাবে সংরক্ষিত","Mark chapters for revision and track due dates":"রিভিশনের জন্য অধ্যায় চিহ্নিত করো এবং নির্ধারিত তারিখ দেখো","Reports Tab — Monthly Study Reports":"রিপোর্ট — মাসিক পড়াশোনার প্রতিবেদন","Missed or overdue tasks from your To-Do list (never auto-deletes)":"তোমার করণীয় তালিকার বাদ পড়া বা সময় পেরোনো কাজ (কখনো নিজে থেকে মুছে যায় না)","Respect other learners. No passwords or private data.":"অন্য শিক্ষার্থীদের সম্মান করো। পাসওয়ার্ড বা ব্যক্তিগত তথ্য শেয়ার কোরো না।","Chat and member progress will appear here.":"চ্যাট ও সদস্যদের অগ্রগতি এখানে দেখা যাবে।","Select a member to see their profile, badges and study progress.":"প্রোফাইল, ব্যাজ ও পড়াশোনার অগ্রগতি দেখতে একজন সদস্য নির্বাচন করো।","Members who share progress appear here with their summary.":"যেসব সদস্য অগ্রগতি শেয়ার করেন, তাঁদের সারসংক্ষেপ এখানে দেখা যাবে।","Select a community to see members.":"সদস্যদের দেখতে একটি কমিউনিটি নির্বাচন করো।","Left: settings":"বামে: সেটিংস","🍅 Focus · Session 1":"🍅 ফোকাস · সেশন ১","🍅 Focus Time":"🍅 ফোকাসের সময়","☕ Short Break":"☕ ছোট বিরতি","🌿 Long Break":"🌿 দীর্ঘ বিরতি","🔁 Sessions / Cycle":"🔁 প্রতি চক্রে সেশন","🔔 Alert Sound":"🔔 অ্যালার্টের শব্দ","🔔 Classic Chime":"🔔 ক্লাসিক সুর","🛎️ Soft Bell":"🛎️ হালকা ঘণ্টা","📟 Digital Beep":"📟 ডিজিটাল বিপ","🌊 Soft Wave":"🌊 নরম ঢেউ","✨ Bright Ping":"✨ উজ্জ্বল পিং","🥁 Deep Pulse":"🥁 গভীর পালস","🎹 Marimba":"🎹 মারিম্বা","⏰ Alarm":"⏰ অ্যালার্ম","🔇 Silent":"🔇 নীরব","Book":"বই","Chapter":"অধ্যায়","Center: clock":"মাঝখানে: ঘড়ি","FOCUS SESSION":"ফোকাস সেশন","You can do it! 🚀":"তুমি পারবে! 🚀","Please select a subject and chapter":"অনুগ্রহ করে একটি বিষয় ও অধ্যায় নির্বাচন করো","Session cycle":"সেশন চক্র","Right Column: Today's Stats + Last 7 Days Study History":"ডান পাশ: আজকের পরিসংখ্যান + গত ৭ দিনের পড়ার ইতিহাস","⏱️ Study time":"⏱️ পড়ার সময়","🍅 Sessions":"🍅 সেশন","🎯 Goal":"🎯 লক্ষ্য","🔥 Streak":"🔥 ধারাবাহিকতা","Tips:":"পরামর্শ:","Focus sessions auto-start the next break. Long break runs every cycle. Sound & alerts work as before.":"ফোকাস সেশন শেষে পরবর্তী বিরতি স্বয়ংক্রিয়ভাবে শুরু হয়। প্রতি চক্রে দীর্ঘ বিরতি চলে। শব্দ ও অ্যালার্ট আগের মতোই কাজ করে।","Are you sure you want to clear all logged study focus sessions? Your syllabus progress and exam plans remain safe?":"সব সংরক্ষিত ফোকাস সেশন মুছে ফেলতে চাও? তোমার সিলেবাসের অগ্রগতি ও পরীক্ষার পরিকল্পনা নিরাপদ থাকবে।","Reset your daily study goal back to the default 120 minutes (2 hours)?":"দৈনিক পড়ার লক্ষ্য কি ডিফল্ট ১২০ মিনিটে (২ ঘণ্টা) ফিরিয়ে নিতে চাও?","Are you sure you want to delete this exam plan?":"এই পরীক্ষার পরিকল্পনাটি মুছে ফেলতে চাও?","Chapter statuses will return to Not Started. Exam plans and study history stay safe.":"অধ্যায়ের অবস্থা 'শুরু হয়নি' হয়ে যাবে। পরীক্ষার পরিকল্পনা ও পড়ার ইতিহাস নিরাপদ থাকবে।","📚 Select subjects & chapters":"📚 বিষয় ও অধ্যায় নির্বাচন করো","selected":"নির্বাচিত","Task title":"কাজের শিরোনাম","Date":"তারিখ","Priority":"অগ্রাধিকার","📚 Subject (optional)":"📚 বিষয় (ঐচ্ছিক)","📖 Chapter (optional)":"📖 অধ্যায় (ঐচ্ছিক)","Notes (optional)":"নোট (ঐচ্ছিক)","Plan name":"পরিকল্পনার নাম","Start date":"শুরুর তারিখ","End date":"শেষের তারিখ","Default priority":"ডিফল্ট অগ্রাধিকার","Daily target note (optional)":"দৈনিক লক্ষ্যের নোট (ঐচ্ছিক)","Study • Track • Complete":"পড়ো • ট্র্যাক করো • সম্পন্ন করো","Enter your name to personalize your dashboard greeting.":"ড্যাশবোর্ডের শুভেচ্ছা বার্তায় ব্যবহারের জন্য তোমার নাম লেখো।","Your Name":"তোমার নাম","Save Name":"নাম সংরক্ষণ","Search chapters, subjects… ( / )":"অধ্যায় বা বিষয় খুঁজুন… ( / )","Search chapter or subject...":"অধ্যায় বা বিষয় খুঁজুন...","Tap to set your name":"নাম সেট করতে ট্যাপ করো","Progress animation":"অগ্রগতির অ্যানিমেশন","Community name":"কমিউনিটির নাম","Short description (optional)":"সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)","Invite code":"আমন্ত্রণ কোড","Community workspace":"কমিউনিটি ওয়ার্কস্পেস","Community sections":"কমিউনিটির বিভাগ","Private · Invite code required":"প্রাইভেট · আমন্ত্রণ কোড প্রয়োজন","Public · Anyone can join":"পাবলিক · যে কেউ যোগ দিতে পারে","Find public groups.":"পাবলিক গ্রুপ খুঁজে দেখো।","Login / Create account":"লগইন / অ্যাকাউন্ট তৈরি","Email address":"ইমেইল ঠিকানা","Password":"পাসওয়ার্ড","Display name (registration only)":"নাম (শুধু নিবন্ধনের জন্য)","⚪ Not Started":"⚪ শুরু হয়নি","🟡 In Progress":"🟡 চলছে","🟢 Complete":"🟢 সম্পন্ন","🔎 Search chapter or subject...":"🔎 অধ্যায় বা বিষয় খুঁজুন...","🎯 Custom Exam Planner":"🎯 নিজস্ব পরীক্ষার পরিকল্পনা","📋 To-Do List":"📋 করণীয় তালিকা","📊 Study Time Graph":"📊 পড়ার সময়ের গ্রাফ","📅 Recent History":"📅 সাম্প্রতিক ইতিহাস","📚 Book-wise Study Time":"📚 বইভিত্তিক পড়ার সময়","🎯 Daily Target":"🎯 দৈনিক লক্ষ্য","🧠 Today's Focus Queue":"🧠 আজকের ফোকাস তালিকা","🏆 Milestones & Achievements":"🏆 মাইলফলক ও অর্জন","📊 Subject Performance":"📊 বিষয়ভিত্তিক পারফরম্যান্স","📝 Personal Notes":"📝 ব্যক্তিগত নোট","🔄 Revision Manager":"🔄 রিভিশন ম্যানেজার","📊 Study Report":"📊 পড়াশোনার প্রতিবেদন","📁 Monthly archive":"📁 মাসিক আর্কাইভ","📅 Weekly Calendar":"📅 সাপ্তাহিক ক্যালেন্ডার","📅 Multi-Day Study Plan":"📅 একাধিক দিনের পড়ার পরিকল্পনা","⏱️ Pomodoro Timer":"⏱️ পোমোডোরো টাইমার","⚙️ Session Settings":"⚙️ সেশনের সেটিংস","🏆 Today's Stats":"🏆 আজকের পরিসংখ্যান","📊 Last 7 Days Study History":"📊 গত ৭ দিনের পড়ার ইতিহাস"};
var UI_EN_TO_BN=UI_PAIRS, UI_BN_TO_EN={};
Object.keys(UI_PAIRS).forEach(function(k){UI_BN_TO_EN[UI_PAIRS[k]]=k});
Object.assign(UI_BN_TO_EN,{"Daily report":"দিনের রিপোর্ট","Monthly summary":"মাসিক সারসংক্ষেপ","Subject-wise time distribution":"বিষয়ভিত্তিক সময় বণ্টন","Daily study history":"দৈনিক পড়ার ইতিহাস","Smart Catch-up":"স্মার্ট ক্যাচ-আপ","Community থেকে বের হবে?":"Leave this Community?","তুমি কি এই Community থেকে বের হতে চাও?":"Do you want to leave this Community?","হ্যাঁ, Leave":"Yes, Leave","একটি study group তৈরি করো।":"Create a study group.","অন্য সদস্যের দেওয়া code ব্যবহার করো।":"Use a code shared by another member.","Public Community-তে invite code ছাড়াই join করা যায়।":"You can join public communities without an invite code.","বাম পাশ থেকে একটি Community নির্বাচন করো।":"Select a Community from the left side.","Community ব্যবহার করতে আগে Login করতে হবে। Login, Create account ও Logout এখন":"Login is required to use Community. Login, Create account and Logout are currently","⚙️ Settings এ গিয়ে Login করো":"⚙️ Go to Settings to log in","একই plan-এর জন্য কয়েকদিনে আলাদা target সেট করো।":"Set separate targets for different days in the same plan.","Subjects & Chapters (একাধিক বই থেকে বেছে নাও)":"Subjects & Chapters (choose from multiple books)","Calendar থেকে একটি তারিখ বেছে নাও":"Choose a date from the calendar","কত দিন পর পর revision মনে করাবে (1–90)":"Remind me to revise every how many days (1–90)","এই note আর ফেরত আনা যাবে না।":"This note cannot be recovered.","অ্যাপ ব্যবহার করতে আগে Login করো। নতুন হলে Create account চাপো।":"Log in before using the app. If you're new, tap Create account.","Community, cloud sync ও account features ব্যবহার করতে Login করো। প্রথমবার হলে Create account চাপো।":"Log in to use Community, cloud sync and account features. If this is your first time, tap Create account.","নতুন Reminder":"New Reminder","Reminder edit":"Edit Reminder","বিষয়ভিত্তিক সময় বণ্টন":"Subject-wise time distribution","দৈনিক পড়ার ইতিহাস":"Daily study history","মাসিক সারসংক্ষেপ —":"Monthly summary —","দিনের রিপোর্ট":"Daily report"});
var uiOriginal=new WeakMap(), uiObserver=null;
function uiTranslateTextNode(n){
  if(!n||n.nodeType!==3)return;
  var p=n.parentElement;if(!p||/^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION)$/i.test(p.tagName)||p.isContentEditable)return;
  if(p.closest('[data-user-content],.community-message,.chat-message,.message-bubble,.user-note,.personal-note,.chapter-name,.book-name'))return;
  var original=uiOriginal.get(n);
  if(original===undefined){original=n.nodeValue;uiOriginal.set(n,original)}
  var raw=original.trim();if(!raw)return;
  var translated=lang==="bn"?(UI_EN_TO_BN[raw]||raw):(UI_BN_TO_EN[raw]||raw);
  if(n.nodeValue!==translated)n.nodeValue=translated;
}
function uiTranslateElement(el){
  if(!el||el.nodeType!==1)return;
  if(el.matches('input,textarea,select,option,[contenteditable="true"]'))return;
  if(el.matches('[data-user-content],.community-message,.chat-message,.message-bubble,.user-note,.personal-note,.chapter-name,.book-name'))return;
  if(el.hasAttribute('placeholder')){
    var po=el.getAttribute('data-i18n-placeholder-original');
    if(po===null){po=el.getAttribute('placeholder');el.setAttribute('data-i18n-placeholder-original',po)}
    var pt=lang==="bn"?(UI_EN_TO_BN[po]||po):(UI_BN_TO_EN[po]||po);if(el.getAttribute('placeholder')!==pt)el.setAttribute('placeholder',pt);
  }
  if(el.hasAttribute('title')){
    var to=el.getAttribute('data-i18n-title-original');
    if(to===null){to=el.getAttribute('title');el.setAttribute('data-i18n-title-original',to)}
    var tt=lang==="bn"?(UI_EN_TO_BN[to]||to):(UI_BN_TO_EN[to]||to);if(el.getAttribute('title')!==tt)el.setAttribute('title',tt);
  }
  Array.prototype.forEach.call(el.childNodes,function(n){if(n.nodeType===3)uiTranslateTextNode(n);else if(n.nodeType===1)uiTranslateElement(n)});
}
function translateUI(root){
  if(!root)return;uiTranslateElement(root);
  if(!uiObserver&&document.body){
    uiObserver=new MutationObserver(function(records){records.forEach(function(r){
      if(r.type==="childList")Array.prototype.forEach.call(r.addedNodes,function(n){if(n.nodeType===3)uiTranslateTextNode(n);else if(n.nodeType===1)uiTranslateElement(n)});
      else if(r.type==="characterData")uiTranslateTextNode(r.target);
    })});
    uiObserver.observe(document.body,{subtree:true,childList:true,characterData:true});
  }
}

function applyLang(){
  document.documentElement.setAttribute("lang",lang==="bn"?"bn":"en");
  translateUI(document.body);
  [].forEach.call(document.querySelectorAll(".tab[data-tab] .tab-lbl"),function(el){var k=el.parentNode.dataset.tab;if(D.en[k])el.textContent=T(k)});
  buildNav();buildMore();renderOff();renderCards(true);
}
function setLang(l){lang=l==="bn"?"bn":"en";try{LS.setItem("syllabusLang",lang)}catch(e){}applyLang()}
window.setAppLanguage=setLang;

/* ---------- navigation ---------- */
var SECOND=["scheduler","exams","todo","history","insights","notes","revision","reports","settings"];
var ICO={scheduler:"🗓️",exams:"🎯",todo:"✅",history:"📊",insights:"💡",notes:"📝",revision:"🔄",reports:"📈",settings:"⚙️"};
var cur="home",fromPop=false,origSwitch=null;
function paint(t){
  document.body.classList.toggle("is-home",t==="home");
  var on=t==="home"||t==="syllabus"||t==="community"?t:(SECOND.indexOf(t)>-1?"more":"");
  [].forEach.call(document.querySelectorAll("#bnav button"),function(b){var a=b.dataset.n===on;b.classList.toggle("on",a);b.setAttribute("aria-current",a?"page":"false")});
}
function go(t){
  if(t!=="home"&&!$(t+"Panel"))t="home";
  var prev=cur;cur=t;
  origSwitch.call(window,t,{scroll:false});
  paint(t);closeMore();try{if(typeof window.closePomodoro==="function")window.closePomodoro()}catch(e){}
  try{LS.setItem("syllabusNavTab",t)}catch(e){}
  if(!fromPop&&prev!==t)try{window.history.pushState({shellTab:t},"")}catch(e){}
  if(t==="home"){renderCards(false);window.scrollTo(0,0)}
}
function buildNav(){
  var el=$("bnav");if(!el){el=document.createElement("nav");el.id="bnav";el.setAttribute("aria-label","Primary");document.body.appendChild(el);
    el.addEventListener("click",function(e){var b=e.target.closest("button[data-n]");if(!b)return;var n=b.dataset.n;
      if(n==="focus"){closeMore();if(typeof window.openPomodoro==="function")window.openPomodoro();return}
      if(n==="more"){toggleMore();return}
      go(n)})}
  var items=[["home","🏠"],["syllabus","📚"],["focus","🍅"],["community","👥"],["more","☰"]];
  el.innerHTML=items.map(function(i){return'<button type="button" data-n="'+i[0]+'"><span class="bi" aria-hidden="true">'+i[1]+'</span><span>'+esc(T(i[0]))+'</span></button>'}).join("");
  paint(cur);
}
function buildMore(){
  var s=$("moreSheet"),sc=$("moreScrim");
  if(!s){sc=document.createElement("div");sc.id="moreScrim";sc.onclick=closeMore;s=document.createElement("div");s.id="moreSheet";s.setAttribute("role","dialog");s.setAttribute("aria-label","More");
    document.body.appendChild(sc);document.body.appendChild(s);
    s.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;if(b.dataset.go)go(b.dataset.go);else if(b.dataset.lang)setLang(b.dataset.lang)})}
  s.innerHTML='<h4>'+esc(T("more"))+'</h4><div class="mgrid">'+SECOND.map(function(k){return'<button type="button" data-go="'+k+'"><span style="font-size:22px">'+ICO[k]+'</span>'+esc(T(k))+'</button>'}).join("")+'</div><h4 style="margin-top:16px">'+esc(T("language"))+'</h4><div class="mlang"><button type="button" data-lang="en" class="'+(lang==="en"?"on":"")+'">English</button><button type="button" data-lang="bn" class="'+(lang==="bn"?"on":"")+'">বাংলা</button></div>';
}
function toggleMore(){var s=$("moreSheet");s.classList.contains("open")?closeMore():(s.classList.add("open"),$("moreScrim").classList.add("open"))}
function closeMore(){var s=$("moreSheet");if(s){s.classList.remove("open");$("moreScrim").classList.remove("open")}}
function addDesktopHome(){
  var nav=document.querySelector(".tabs.top-nav");if(!nav||nav.querySelector('[data-tab="home"]'))return;
  var b=document.createElement("button");b.className="tab";b.dataset.tab="home";b.setAttribute("role","tab");b.innerHTML='<span class="tab-ico" aria-hidden="true">🏠</span><span class="tab-lbl">Home</span>';
  b.onclick=function(){go("home")};nav.insertBefore(b,nav.firstChild);
}

/* ---------- offline indicator ---------- */
function renderOff(){var b=$("offlineBar");if(!b){b=document.createElement("div");b.id="offlineBar";b.setAttribute("role","status");document.body.appendChild(b)}b.textContent=T("offline");document.body.classList.toggle("is-offline",!navigator.onLine)}
window.addEventListener("offline",renderOff);
window.addEventListener("online",function(){renderOff();try{if(typeof window.notifyCommunity==="function")window.notifyCommunity()}catch(e){}});

/* ---------- study data helpers ---------- */
function PLD(x){var f=window.parseLocalDate;return typeof f==="function"?f(x):null}
var FDK=null;function dayKey(d){if(!FDK)FDK=g("formatDateKey");return typeof FDK==="function"?FDK(d):""}
function tdy(){return dayKey(new Date())}
function hist(){var h=g("history");return h&&typeof h==="object"?h:{}}
function todaySec(){var s=Number((hist()[tdy()]||{}).totalSeconds)||0,p=Number(g("pendingStudySeconds"))||0;return s+(g("pendingStudyDay")===tdy()?p:0)}
function secOf(k){return k===tdy()?todaySec():Number((hist()[k]||{}).totalSeconds)||0}
function curStreak(){var c=new Date(),n=0;if(todaySec()<=0)c.setDate(c.getDate()-1);while(secOf(dayKey(c))>0&&n<2000){n++;c.setDate(c.getDate()-1)}return n}
function bestStreak(){var ks=Object.keys(hist()).filter(function(k){return secOf(k)>0}).sort(),b=0,r=0,p=null;
  ks.forEach(function(k){var d=PLD(k);if(!d)return;r=(p&&Math.round((d-p)/864e5)===1)?r+1:1;if(r>b)b=r;p=d});return b}
function weekStart(){var d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d}
var GK="syllabusGamificationV1";
var FK="syllabusFocusSubjects";
function levelShellKeys(){
  try{
    var lv=(typeof getAcademicLevel==="function"?getAcademicLevel():null)||localStorage.getItem("syllabusAcademicLevel")||"hsc";
    if(lv==="ssc") return {gk:"syllabusGamificationV1_ssc", fk:"syllabusFocusSubjects_ssc"};
  }catch(e){}
  return {gk:"syllabusGamificationV1", fk:"syllabusFocusSubjects"};
}
function syncShellKeys(){var k=levelShellKeys();GK=k.gk;FK=k.fk;}
syncShellKeys();
window.__setLevelAwareShellKeys=function(level){
  if(level==="ssc"){GK="syllabusGamificationV1_ssc";FK="syllabusFocusSubjects_ssc";}
  else {GK="syllabusGamificationV1";FK="syllabusFocusSubjects";}
  try{scheduleCards();}catch(e){}
};
function GS(){syncShellKeys();var x=rd(GK,{});if(!x||typeof x!=="object"||Array.isArray(x))x={};x.completions=x.completions&&typeof x.completions==="object"?x.completions:{};x.goalDays=x.goalDays&&typeof x.goalDays==="object"?x.goalDays:{};return x}
function lvl(xp){var L=1;while(xp>=100*L*(L+1)/2)L++;return{L:L,base:100*(L-1)*L/2,next:100*L*(L+1)/2}}
/* XP is derived from persisted study data, so refreshes, repeated events and multiple tabs can never double-award it. */
function calc(){
  var h=hist(),prog=g("progress")||{},B=g("BOOKS")||{},xp=0,days=0,ws=weekStart(),wMin=0,wDays=0;
  Object.keys(h).forEach(function(k){var s=secOf(k);if(s>0){xp+=Math.min(Math.floor(s/60),600);days++;var d=PLD(k);if(d&&d>=ws){wMin+=Math.floor(s/60);wDays++}}});
  if(!h[tdy()]&&todaySec()>0){xp+=Math.min(Math.floor(todaySec()/60),600);wMin+=Math.floor(todaySec()/60);wDays++}
  var done=0;Object.keys(B).forEach(function(b){B[b].forEach(function(_,i){if(prog[b+"__"+(i+1)]==="complete")done++})});xp+=done*50;
  var rv=g("revisions")||{},rd_=0,wRev=0;Object.keys(rv).forEach(function(k){if(rv[k]&&rv[k].status==="done"){rd_++;var t=Date.parse(rv[k].doneAt);if(t&&t>=ws.getTime())wRev++}});xp+=rd_*20;
  var G=GS(),wCh=0;Object.keys(G.completions).forEach(function(k){if(prog[k]==="complete"){var t=Date.parse(G.completions[k]);if(t&&t>=ws.getTime())wCh++}});
  var cs=curStreak(),best=Math.max(bestStreak(),Number(G.best)||0,cs),wg=Number(g("weeklyGoal"))||600;
  return{xp:xp,lv:lvl(xp),cs:cs,best:best,ch:[[T("c_min"),wMin,wg],[T("c_days"),wDays,5],[T("c_ch"),wCh,2],[T("c_rev"),wRev,1]]};
}
function persistAndCheer(c){
  var G=GS(),goal=Number(g("goal"))||120,td=tdy(),ch=false;
  if(c.best>(Number(G.best)||0)){G.best=c.best;ch=true}
  if(G.lastLevel==null){G.lastLevel=c.lv.L;ch=true}else if(c.lv.L>G.lastLevel){G.lastLevel=c.lv.L;ch=true;toast(T("lvlUp")+c.lv.L)}
  if(todaySec()>=goal*60&&!G.goalDays[td]){G.goalDays[td]=1;ch=true;toast(T("goalHit"));var ks=Object.keys(G.goalDays).sort();while(ks.length>60)delete G.goalDays[ks.shift()]}
  if(ch)wr(GK,G);
}
function toast(m){try{if(typeof window.toast==="function")window.toast(m)}catch(e){}}

/* ---------- recommendations (deterministic, from real data only) ---------- */
function chName(b,c){var B=g("BOOKS")||{};return B[b]&&B[b][c-1]}
function recs(){
  var B=g("BOOKS")||{},prog=g("progress")||{},ex=g("exams")||[],last=g("last"),foc=rd((syncShellKeys(),FK),[]),td=tdy(),tdD=PLD(td),ek={};
  ex.forEach(function(e){var d=e&&e.date&&PLD(e.date);if(!d||d<tdD)return;var n=Math.round((d-tdD)/864e5);
    (e.chapters||[]).forEach(function(x){var k=typeof x==="string"?x:(x&&x.book?x.book+"__"+x.chapter:"");if(k&&(!ek[k]||n<ek[k].n))ek[k]={n:n,name:e.name}})});
  var out=[];
  Object.keys(B).forEach(function(b){B[b].forEach(function(_,i){var c=i+1,k=b+"__"+c,s=prog[k]||"not-started";if(s==="complete")return;
    var sc=0,why=[];
    if(s==="in-progress"){sc+=50;why.push(T("r_unf"))}
    if(ek[k]){var u=ek[k].n<=7?40:ek[k].n<=30?25:10;sc+=u;why.push(ek[k].n===0?T("r_today").replace("%n",ek[k].name||""):T("r_exam").replace("%n",ek[k].name||"").replace("%d",ek[k].n))}
    if(last&&last.book===b&&Number(last.chapter)===c){sc+=15;if(!why.length)why.push(T("r_last"))}
    if(foc.indexOf(b)>-1){sc+=8;if(!why.length)why.push(T("r_focus"))}
    if(!why.length)why.push(T("r_new"));
    out.push({b:b,c:c,sc:sc-i*0.01,why:why.join(" · ")})})});
  out.sort(function(a,b){return b.sc-a.sc});
  var pick=out.slice(0,2),rv=g("revisions")||{},due=null;
  Object.keys(rv).forEach(function(k){var r=rv[k];if(!r||r.status==="done")return;var dd=r.due||r.dueDate;if(dd&&dd<=td&&chName(r.book,Number(r.chapter))&&(!due||dd<(due.due||due.dueDate)))due=r});
  if(due)pick.push({b:due.book,c:Number(due.chapter),why:T("r_rev")});else if(out[2])pick.push(out[2]);
  return pick;
}
window.shellOpenChapter=function(b,c,focus){
  try{
    if(focus&&typeof window.openPomodoroFor==="function"){window.openPomodoroFor(b,c);return}
    try{(0,eval)('search="";bookFilter="all";statusFilter="all"')}catch(e){}
    var si=$("searchInput");if(si)si.value="";var bs=$("bookSelectFilter");if(bs)bs.value="all";
    [].forEach.call(document.querySelectorAll(".filter[data-status]"),function(x){x.classList.toggle("active",x.dataset.status==="all")});
    go("syllabus");var col=g("collapsed");if(col){col[b]=false;wr("syllabusCollapsed",col)}
    if(typeof window.renderSyllabus==="function")window.renderSyllabus();
    setTimeout(function(){var el=$("ch_"+b.replace(/[^a-zA-Z0-9]/g,"_")+"_"+c);if(el)el.scrollIntoView({behavior:"smooth",block:"center"})},140);
  }catch(e){}
};

/* ---------- Home cards ---------- */
var pend=0;
function renderCards(force){
  if(!document.body.classList.contains("is-home")&&!force)return;
  if(!document.body.classList.contains("is-home"))return;
  var host=$("dashHome");if(!host)return;
  var box=$("shellHomeCards");
  if(!box){box=document.createElement("section");box.id="shellHomeCards";var st=host.querySelector(".dash-stats");st&&st.nextSibling?host.insertBefore(box,st.nextSibling):host.appendChild(box)}
  var c=calc();persistAndCheer(c);
  var pct=Math.min(100,Math.round((c.xp-c.lv.base)/(c.lv.next-c.lv.base)*100)),goal=Number(g("goal"))||120,mins=Math.floor(todaySec()/60),left=Math.max(0,goal-mins);
  var h='<div class="card shell-card"><div class="gm-top"><div class="gm-pill"><b>🔥 '+c.cs+'</b><span>'+esc(T("streak"))+' ('+esc(T("days"))+')</span></div><div class="gm-pill"><b>🏅 '+c.best+'</b><span>'+esc(T("best"))+'</span></div><div class="gm-pill"><b>'+esc(T("level"))+' '+c.lv.L+'</b><span>'+c.xp+' '+esc(T("xp"))+'</span></div></div>'+
   '<div class="gm-bar" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+pct+'%"></i></div><div class="gm-row"><span>'+(c.lv.next-c.xp)+' '+esc(T("toNext"))+'</span><span>'+mins+'/'+goal+' '+esc(T("min"))+'</span></div>'+
   '<h4 style="margin:14px 0 6px">'+esc(T("weekly"))+'</h4>'+c.ch.map(function(x){var p=Math.min(100,Math.round(x[1]/x[2]*100));return'<div class="gm-row"><span>'+esc(x[0])+'</span><b>'+Math.min(x[1],x[2])+'/'+x[2]+(p>=100?' ✓':'')+'</b></div><div class="gm-bar"><i style="width:'+p+'%"></i></div>'}).join("")+'</div>';
  var R=recs();
  h+='<div class="card shell-card"><h3 class="dash-panel-title" style="margin:0 0 4px">📋 '+esc(T("recTitle"))+'</h3><p class="sub" style="margin:0 0 6px">'+(left>0?left+' '+esc(T("goalLeft")):esc(T("goalDone")))+'</p>'+
   (R.length?R.map(function(r,i){return'<div class="rec-item"><span class="rec-n">'+(i+1)+'</span><div class="rec-b"><strong>'+esc(chName(r.b,r.c))+'</strong><small>'+esc(r.b)+' · '+esc(r.why)+'</small></div><div class="rec-act"><button class="mini" data-o="'+i+'">'+esc(T("open"))+'</button><button class="mini" data-f="'+i+'">🍅</button></div></div>'}).join(""):'<p class="sub">'+esc(T("recEmpty"))+'</p>')+'</div>';
  if(typeof window.__domSet==="function")window.__domSet(box,h);else box.innerHTML=h;box._r=R;
  if(!box._bound){box._bound=1;box.addEventListener("click",function(e){var b=e.target.closest("button[data-o],button[data-f]");if(!b)return;var i=b.dataset.o!=null?b.dataset.o:b.dataset.f,r=box._r[i];if(r)window.shellOpenChapter(r.b,r.c,b.dataset.f!=null)})}
}
function scheduleCards(){if(pend)return;pend=requestAnimationFrame(function(){pend=0;renderCards(false)})}

/* ---------- onboarding (new users only) ---------- */
var OK="syllabusOnboardingV1";
function hasData(){
  var p=rd("syllabusTracker",{}),h=rd("pomodoroDailyHistory",{}),e=rd("studentExamPlanner",[]);
  var p2=rd("syllabusTracker_ssc",{}),h2=rd("pomodoroDailyHistory_ssc",{});
  return Object.keys(p||{}).length||Object.keys(h||{}).length||(e&&e.length)||LS.getItem("syllabusUserName")||LS.getItem("dailyStudyGoal")||LS.getItem("syllabusLastChapter")||rd("syllabusTodos",[]).length||LS.getItem("syllabusNotes")||Object.keys(p2||{}).length||Object.keys(h2||{}).length||LS.getItem("syllabusAcademicLevel");
}
function maybeOnboard(){
  if(rd(OK,null)||$("obOverlay"))return;
  if(hasData()){wr(OK,{done:true,existing:true,at:Date.now()});return}
  var de=document.documentElement;if(de.classList.contains("auth-gate")||de.classList.contains("app-locked"))return;
  runOnboarding();
}
function runOnboarding(){
  var levelPick=null,B=g("BOOKS")||{},names=Object.keys(B),total=names.reduce(function(a,b){return a+B[b].length},0),step=0,sel=[],goal=null,nm="",ov=document.createElement("div");
  ov.id="obOverlay";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");document.body.appendChild(ov);
  function refreshBooks(){
    B=g("BOOKS")||{};names=Object.keys(B);total=names.reduce(function(a,b){return a+B[b].length},0);sel=sel.filter(function(s){return names.indexOf(s)>-1});
  }
  function finish(skipped){
    if(!levelPick){levelPick="hsc"}
    try{ if(typeof setAcademicLevel==="function") setAcademicLevel(levelPick,{force:true}); else try{LS.setItem("syllabusAcademicLevel",levelPick)}catch(e){} }catch(e){}
    refreshBooks();
    if(nm&&!LS.getItem("syllabusUserName"))try{LS.setItem("syllabusUserName",nm)}catch(e){}
    if(sel.length){
      try{
        var fk = (levelPick==="ssc") ? "syllabusFocusSubjects_ssc" : "syllabusFocusSubjects";
        wr(fk, sel);
        // also write generic for shell cards if HSC
        if(levelPick!=="ssc") wr("syllabusFocusSubjects",sel);
      }catch(e){}
    }
    if(goal){try{
      var gk = (levelPick==="ssc") ? "dailyStudyGoal_ssc" : "dailyStudyGoal";
      LS.setItem(gk,String(goal));
      if(levelPick!=="ssc") LS.setItem("dailyStudyGoal",String(goal));
      try{(0,eval)("goal="+goal)}catch(e){}
    }catch(e){}}
    wr(OK,{done:true,skipped:!!skipped,level:levelPick,at:Date.now()});ov.remove();go("home");
    try{if(typeof window.updateDashboard==="function")window.updateDashboard()}catch(e){}
  }
  function draw(){
    var h='<div class="ob"><div class="ob-dots">'+[0,1,2,3,4,5].map(function(i){return'<i class="'+(i<=step?"on":"")+'"></i>'}).join("")+'</div>';
    if(step===0)h+='<h2>👋 '+esc(T("obWelcome"))+'</h2><p>'+esc(T("obWelcomeP"))+'</p><input id="obName" maxlength="32" placeholder="'+esc(T("obName"))+'" value="'+esc(nm)+'">';
    if(step===1)h+='<h2>🎓 Academic Level</h2><p>Select SSC (Class 9–10) or HSC (Class 11–12). You can change this later in Settings.</p><div class="ob-opts"><button type="button" data-level="hsc" class="'+(levelPick==="hsc"?"on":"")+'">🎓 HSC Science (11–12)</button><button type="button" data-level="ssc" class="'+(levelPick==="ssc"?"on":"")+'">📘 SSC Science (9–10)</button></div>';
    if(step===2){refreshBooks();h+='<h2>'+esc(T("obSubj"))+'</h2><p>'+esc(T("obSubjP"))+'</p><div class="ob-opts">'+names.map(function(b,i){return'<button type="button" data-s="'+i+'" class="'+(sel.indexOf(b)>-1?"on":"")+'">'+esc((g("ICONS")||{})[b]||"")+" "+esc(b)+'</button>'}).join("")+'</div>';}
    if(step===3){refreshBooks();h+='<h2>📚 '+esc(T("obLoad"))+'</h2><p>'+esc(T("obLoadP").replace("%b",names.length).replace("%c",total))+'</p>';}
    if(step===4)h+='<h2>🎯 '+esc(T("obGoal"))+'</h2><p>'+esc(T("obGoalP"))+'</p><div class="ob-opts">'+[60,120,180,240].map(function(m){return'<button type="button" data-g="'+m+'" class="'+(goal===m?"on":"")+'">'+m+' '+esc(T("min"))+'</button>'}).join("")+'</div>';
    if(step===5)h+='<h2>🎉 '+esc(T("obDone"))+'</h2><p>'+esc(T("obDoneP"))+'</p>';
    h+='<div class="ob-foot"><button type="button" class="btn" data-a="'+(step?"back":"skipall")+'">'+esc(T(step?"back":"skipAll"))+'</button><span>'+(step>0&&step<4?'<button type="button" class="btn" data-a="skip">'+esc(T("skip"))+'</button> ':"")+'<button type="button" class="btn primary" data-a="next">'+esc(T(step===4?"finish":"next"))+'</button></span></div>'+
     '<div class="mlang" style="display:flex;gap:8px;justify-content:center;margin-top:14px"><button type="button" class="mini" data-l="en">English</button><button type="button" class="mini" data-l="bn">বাংলা</button></div></div>';
    ov.innerHTML=h;
  }
  ov.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var n=$("obName");if(n)nm=n.value.trim().slice(0,32);
    if(b.dataset.l){setLang(b.dataset.l);draw();return}
    if(b.dataset.level){
      levelPick=b.dataset.level==="ssc"?"ssc":"hsc";
      try{ if(typeof setAcademicLevel==="function") setAcademicLevel(levelPick,{force:true}); else LS.setItem("syllabusAcademicLevel",levelPick); }catch(e){}
      refreshBooks(); draw(); return;
    }
    if(b.dataset.s!=null){var s=names[b.dataset.s],i=sel.indexOf(s);i>-1?sel.splice(i,1):sel.push(s);draw();return}
    if(b.dataset.g){goal=Number(b.dataset.g);draw();return}
    var a=b.dataset.a;if(a==="skipall")return finish(true);if(a==="back"){step=Math.max(0,step-1);draw()}
    if(a==="skip"){if(step===1){levelPick=levelPick||"hsc";try{if(typeof setAcademicLevel==="function")setAcademicLevel(levelPick,{force:true})}catch(e){}} if(step===2)sel=[];if(step===4)goal=null;step++;draw()}
    if(a==="next"){
      if(step===1 && !levelPick){levelPick="hsc";try{if(typeof setAcademicLevel==="function")setAcademicLevel("hsc",{force:true})}catch(e){}}
      if(step===5)return finish(false);step++;draw()
    }});
  draw();
}

/* ---------- boot ---------- */
function init(){
  addDesktopHome();buildNav();buildMore();renderOff();
  origSwitch=window.switchTab;
  window.switchTab=function(t){if(t==="home"||$(t+"Panel")){var p=cur;cur=t;closeMore();try{if(typeof window.closePomodoro==="function")window.closePomodoro()}catch(e){}var r=origSwitch.apply(this,arguments);paint(t);if(t==="home")renderCards(false);if(!fromPop&&p!==t)try{window.history.pushState({shellTab:t},"")}catch(e){}try{LS.setItem("syllabusNavTab",t)}catch(e){}return r}return origSwitch.apply(this,arguments)};
  var ud=window.updateDashboard;if(typeof ud==="function")window.updateDashboard=function(){var r=ud.apply(this,arguments);scheduleCards();return r};
  var tc=window.toggleChapterStatus;if(typeof tc==="function")window.toggleChapterStatus=function(b,c){var r=tc.apply(this,arguments);try{var G=GS(),k=b+"__"+c;if((g("progress")||{})[k]==="complete"&&!G.completions[k]){G.completions[k]=new Date().toISOString();wr(GK,G)}}catch(e){}return r};
  window.addEventListener("popstate",function(e){var t=e.state&&e.state.shellTab;if(t){fromPop=true;try{window.switchTab(t)}finally{fromPop=false}}});
  window.addEventListener("storage",function(e){if(e.key&&/^(syllabusTracker|pomodoroDailyHistory|syllabusGamificationV1|syllabusTracker_ssc|pomodoroDailyHistory_ssc|syllabusGamificationV1_ssc)$/.test(e.key))scheduleCards()});
  var q=new URLSearchParams(location.search),start=LS.getItem("syllabusNavTab")||"home";
  if(start!=="home"&&!$(start+"Panel"))start="home";
  try{window.history.replaceState({shellTab:start},"")}catch(e){}
  cur="";go(start);
  applyLang();
  translateUI(document.body);
  if(q.get("tab")==="focus"&&typeof window.openPomodoro==="function")window.openPomodoro();
  new MutationObserver(maybeOnboard).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
  maybeOnboard();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
