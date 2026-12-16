/* Syllabus Tracker — shell layer. Loaded after the main app scripts; reads app globals, never renames them. 
   New localStorage keys only: syllabusLang, syllabusNavTab, syllabusOnboardingV1, syllabusFocusSubjects, syllabusGamificationV1,
   syllabusTourV1, syllabusHelpV1. Protected keys (syllabusTracker, syllabusTheme, syllabusLastChapter, syllabusCollapsed,
   pomodoroDailyHistory, studentExamPlanner, dailyStudyGoal, syllabusPomoState) are never modified. */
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
next:"Next",back:"Back",skip:"Skip",finish:"Go to Home",skipAll:"Skip setup",min:"min",
/* Welcome / Tour / Help */
wTitle:"Welcome to Syllabus Tracker!",
wTag:"Your personal companion for smarter studying.",
wGet:"Get Started",wSkip:"Skip Introduction",
wFeat1:"Syllabus Tracking",wFeat1d:"Track every chapter — Not Started, In Progress, Complete.",
wFeat2:"Study Progress",wFeat2d:"See overall and subject-wise progress at a glance.",
wFeat3:"Focus / Pomodoro",wFeat3d:"Timed study sessions with breaks and daily stats.",
wFeat4:"Study Scheduler",wFeat4d:"Plan routines, calendar sessions and recover missed work.",
wFeat5:"XP & Achievements",wFeat5d:"Earn XP, keep streaks and unlock milestones.",
wFeat6:"Study Community",wFeat6d:"Join groups, share progress and stay motivated.",
wFeat7:"Study Statistics",wFeat7d:"History, insights, weekly activity and reports.",
tourProgress:"Step %s of %t",tourSkip:"Skip tour",tourNext:"Next",tourBack:"Back",tourDone:"Finish tour",
t1t:"Home Dashboard",t1d:"Your command centre: overall progress, subject cards, XP, streaks, daily recommendations and weekly activity.",
t2t:"Syllabus Tracker",t2d:"Browse subjects and chapters. Tap a chapter to cycle Not Started → In Progress → Complete. Progress percentages update automatically.",
t3t:"Focus / Pomodoro",t3d:"Start a timed focus session. Study and break intervals, background timer, notifications and daily focus stats live here.",
t4t:"Study Scheduler",t4d:"Create routines, schedule sessions on the calendar, handle missed sessions and get scheduled reminders.",
t5t:"Community",t5d:"Discover or create study groups, join with invite codes, chat and share progress with other learners.",
t6t:"More & Settings",t6d:"Exam Planner, To-Do, History, Insights, Notes, Revision, Reports, themes, language, goals, notifications and account options.",
help:"Help / Guide",helpTitle:"Help Center",helpSearch:"Search help…",helpClose:"Close",
helpOverview:"Overview",helpInstall:"Installation",helpFeatures:"Feature Guides",helpFAQ:"FAQ",helpReplay:"Replay Introduction",
hcEmpty:"No matching articles. Try different keywords.",
hcCatGS:"Getting Started",hcCatIN:"Installation",hcCatSY:"Syllabus Management",hcCatHM:"Home Dashboard",
hcCatFO:"Focus Mode",hcCatSC:"Study Scheduler",hcCatCO:"Community",hcCatSE:"Settings",hcCatAC:"Account Management",hcCatTR:"Troubleshooting"
},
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
next:"পরবর্তী",back:"পেছনে",skip:"বাদ দিন",finish:"হোমে যান",skipAll:"সেটআপ বাদ দিন",min:"মিনিট",
wTitle:"সিলেবাস ট্র্যাকারে স্বাগতম!",
wTag:"তোমার স্মার্ট পড়াশোনার সঙ্গী।",
wGet:"শুরু করুন",wSkip:"পরিচিতি বাদ দিন",
wFeat1:"সিলেবাস ট্র্যাকিং",wFeat1d:"প্রতিটি অধ্যায় ট্র্যাক করুন — শুরু হয়নি, চলমান, সম্পন্ন।",
wFeat2:"পড়ার অগ্রগতি",wFeat2d:"মোট ও বিষয়ভিত্তিক অগ্রগতি এক নজরে দেখুন।",
wFeat3:"ফোকাস / পোমোডোরো",wFeat3d:"সময়মতো পড়া, বিরতি ও দৈনিক পরিসংখ্যান।",
wFeat4:"স্টাডি শিডিউলার",wFeat4d:"রুটিন তৈরি, ক্যালেন্ডার সেশন ও মিসড সেশন পুনরুদ্ধার।",
wFeat5:"এক্সপি ও অর্জন",wFeat5d:"এক্সপি অর্জন, স্ট্রিক রাখুন ও মাইলফলক আনলক করুন।",
wFeat6:"স্টাডি কমিউনিটি",wFeat6d:"গ্রুপে যোগ দিন, অগ্রগতি শেয়ার করুন ও অনুপ্রাণিত থাকুন।",
wFeat7:"পড়ার পরিসংখ্যান",wFeat7d:"ইতিহাস, ইনসাইট, সাপ্তাহিক কার্যক্রম ও রিপোর্ট।",
tourProgress:"ধাপ %s / %t",tourSkip:"ট্যুর বাদ দিন",tourNext:"পরবর্তী",tourBack:"পেছনে",tourDone:"ট্যুর শেষ",
t1t:"হোম ড্যাশবোর্ড",t1d:"আপনার কমান্ড সেন্টার: মোট অগ্রগতি, বিষয় কার্ড, এক্সপি, স্ট্রিক, দৈনিক সুপারিশ ও সাপ্তাহিক কার্যক্রম।",
t2t:"সিলেবাস ট্র্যাকার",t2d:"বিষয় ও অধ্যায় ব্রাউজ করুন। অধ্যায়ে ট্যাপ করে শুরু হয়নি → চলমান → সম্পন্ন সাইকেল করুন। শতাংশ স্বয়ংক্রিয় আপডেট হয়।",
t3t:"ফোকাস / পোমোডোরো",t3d:"টাইমড ফোকাস সেশন শুরু করুন। পড়া ও বিরতি, ব্যাকগ্রাউন্ড টাইমার, নোটিফিকেশন ও দৈনিক ফোকাস স্ট্যাট এখানে।",
t4t:"স্টাডি শিডিউলার",t4d:"রুটিন তৈরি করুন, ক্যালেন্ডারে সেশন নির্ধারণ করুন, মিসড সেশন হ্যান্ডল করুন ও রিমাইন্ডার পান।",
t5t:"কমিউনিটি",t5d:"স্টাডি গ্রুপ খুঁজুন বা তৈরি করুন, আমন্ত্রণ কোডে যোগ দিন, চ্যাট করুন ও অগ্রগতি শেয়ার করুন।",
t6t:"আরও ও সেটিংস",t6d:"পরীক্ষা পরিকল্পনা, করণীয়, ইতিহাস, ইনসাইট, নোট, রিভিশন, রিপোর্ট, থিম, ভাষা, লক্ষ্য, নোটিফিকেশন ও অ্যাকাউন্ট অপশন।",
help:"সহায়তা / গাইড",helpTitle:"সহায়তা কেন্দ্র",helpSearch:"সহায়তা খুঁজুন…",helpClose:"বন্ধ",
helpOverview:"সংক্ষিপ্ত বিবরণ",helpInstall:"ইনস্টলেশন",helpFeatures:"ফিচার গাইড",helpFAQ:"প্রশ্নোত্তর",helpReplay:"পরিচিতি আবার দেখুন",
hcEmpty:"কোনো মিল পাওয়া যায়নি। অন্য কীওয়ার্ড চেষ্টা করুন।",
hcCatGS:"শুরু করা",hcCatIN:"ইনস্টলেশন",hcCatSY:"সিলেবাস ব্যবস্থাপনা",hcCatHM:"হোম ড্যাশবোর্ড",
hcCatFO:"ফোকাস মোড",hcCatSC:"স্টাডি শিডিউলার",hcCatCO:"কমিউনিটি",hcCatSE:"সেটিংস",hcCatAC:"অ্যাকাউন্ট ব্যবস্থাপনা",hcCatTR:"সমস্যা সমাধান"
}};
var lang=LS.getItem("syllabusLang")==="bn"?"bn":"en";
function T(k){return(D[lang]&&D[lang][k])||D.en[k]||k}

/* ---------- complete UI text localization (safe exact-match layer) ---------- */
var UI_PAIRS = {"Welcome back":"স্বাগতম","Subject progress":"বিষয়ভিত্তিক অগ্রগতি","Today's plan":"আজকের পরিকল্পনা","You're building consistency!":"তুমি নিয়মিত পড়াশোনার অভ্যাস গড়ে তুলছ!","Weekly study activity":"সাপ্তাহিক পড়াশোনার কার্যক্রম","Weekly study time":"সাপ্তাহিক পড়ার সময়","Custom Exam Planner":"নিজস্ব পরীক্ষার পরিকল্পনা","To-Do List":"করণীয় তালিকা","Weekly Calendar":"সাপ্তাহিক ক্যালেন্ডার","Study Time Graph":"পড়ার সময়ের গ্রাফ","Recent History":"সাম্প্রতিক ইতিহাস","Book-wise Study Time":"বইভিত্তিক পড়ার সময়","Today's Focus Queue":"আজকের ফোকাস তালিকা","Milestones & Achievements":"মাইলফলক ও অর্জন","Subject Performance":"বিষয়ভিত্তিক পারফরম্যান্স","Goals":"লক্ষ্যসমূহ","Personal Notes":"ব্যক্তিগত নোট","Revision Manager":"রিভিশন ম্যানেজার","Study Report":"পড়াশোনার প্রতিবেদন","Monthly archive":"মাসিক আর্কাইভ","Syllabus Tracker Community":"সিলেবাস ট্র্যাকার কমিউনিটি","Your Communities":"তোমার কমিউনিটিগুলো","Create Community":"কমিউনিটি তৈরি করো","Join with invite code":"আমন্ত্রণ কোড দিয়ে যোগ দাও","Discover public groups":"পাবলিক গ্রুপ খুঁজে দেখো","Study progress sharing":"পড়াশোনার অগ্রগতি শেয়ার","Select a Community":"একটি কমিউনিটি নির্বাচন করো","Members":"সদস্য","Study progress":"পড়াশোনার অগ্রগতি","Session Settings":"সেশনের সেটিংস","Today's Stats":"আজকের পরিসংখ্যান","Last 7 Days Study History":"গত ৭ দিনের পড়াশোনার ইতিহাস","Clear Study History?":"পড়াশোনার ইতিহাস মুছে ফেলবে?","Reset Daily Study Target?":"দৈনিক পড়ার লক্ষ্য রিসেট করবে?","Pomodoro Alert Enabled":"পোমোডোরো অ্যালার্ট চালু হয়েছে","Delete Exam Plan?":"পরীক্ষার পরিকল্পনা মুছে ফেলবে?","Reset Syllabus Progress?":"সিলেবাসের অগ্রগতি রিসেট করবে?","Create Exam Plan":"পরীক্ষার পরিকল্পনা তৈরি করো","Add Task":"কাজ যোগ করো","Multi-Day Study Plan":"একাধিক দিনের পড়ার পরিকল্পনা","Chapter complete — update related tasks?":"অধ্যায় সম্পন্ন — সংশ্লিষ্ট কাজগুলো আপডেট করবে?","Reschedule Task":"কাজের সময় পরিবর্তন","Revision Interval":"রিভিশনের বিরতি","Exam Chapters":"পরীক্ষার অধ্যায়","New Note":"নতুন নোট","Edit Note":"নোট সম্পাদনা","Delete Note?":"নোট মুছে ফেলবে?","Study Reminders":"পড়ার রিমাইন্ডার","Add Reminder":"রিমাইন্ডার যোগ করো","No reminders yet":"এখনো কোনো রিমাইন্ডার নেই","Mark as done":"সম্পন্ন হিসেবে চিহ্নিত করো","Daily goal":"দৈনিক লক্ষ্য","Weekly goal":"সাপ্তাহিক লক্ষ্য","Focus subjects":"ফোকাস বিষয়","Academic Level":"একাডেমিক লেভেল","Manage Syllabus":"সিলেবাস ব্যবস্থাপনা","Appearance":"অ্যাপিয়ারেন্স","Animation intensity":"অ্যানিমেশন তীব্রতা","Study Goals":"পড়ার লক্ষ্য","Notifications":"নোটিফিকেশন","Data Management":"ডেটা ব্যবস্থাপনা","Export data":"ডেটা এক্সপোর্ট","Import data":"ডেটা ইমপোর্ট","Account":"অ্যাকাউন্ট","Login":"লগইন","Logout":"লগআউট","Create account":"অ্যাকাউন্ট তৈরি","Dark Mode":"ডার্ক মোড","Light Mode":"লাইট মোড","Help / Guide":"সহায়তা / গাইড","Help Center":"সহায়তা কেন্দ্র"};
var UI_EN_TO_BN=UI_PAIRS, UI_BN_TO_EN={};
Object.keys(UI_PAIRS).forEach(function(k){UI_BN_TO_EN[UI_PAIRS[k]]=k});
Object.assign(UI_BN_TO_EN,{"Community থেকে বের হবে?":"Leave this Community?","তুমি কি এই Community থেকে বের হতে চাও?":"Do you want to leave this Community?","হ্যাঁ, Leave":"Yes, Leave","একটি study group তৈরি করো।":"Create a study group.","অন্য সদস্যের দেওয়া code ব্যবহার করো।":"Use a code shared by another member.","Public Community-তে invite code ছাড়াই join করা যায়।":"You can join public communities without an invite code.","বাম পাশ থেকে একটি Community নির্বাচন করো।":"Select a Community from the left side.","Community ব্যবহার করতে আগে Login করতে হবে। Login, Create account ও Logout এখন":"Login is required to use Community. Login, Create account and Logout are currently","⚙️ Settings এ গিয়ে Login করো":"⚙️ Go to Settings to log in","একই plan-এর জন্য কয়েকদিনে আলাদা target সেট করো।":"Set separate targets for different days in the same plan.","Subjects & Chapters (একাধিক বই থেকে বেছে নাও)":"Subjects & Chapters (choose from multiple books)","Calendar থেকে একটি তারিখ বেছে নাও":"Choose a date from the calendar","কত দিন পর পর revision মনে করাবে (1–90)":"Remind me to revise every how many days (1–90)","এই note আর ফেরত আনা যাবে না।":"This note cannot be recovered.","অ্যাপ ব্যবহার করতে আগে Login করো। নতুন হলে Create account চাপো।":"Log in before using the app. If you're new, tap Create account.","Community, cloud sync ও account features ব্যবহার করতে Login করো। প্রথমবার হলে Create account চাপো।":"Log in to use Community, cloud sync and account features. If this is your first time, tap Create account.","নতুন Reminder":"New Reminder","Reminder edit":"Edit Reminder","বিষয়ভিত্তিক সময় বণ্টন":"Subject-wise time distribution","দৈনিক পড়ার ইতিহাস":"Daily study history","মাসিক সারসংক্ষেপ —":"Monthly summary —","দিনের রিপোর্ট":"Daily report"});
var uiOriginal=new WeakMap(), uiWritten=new WeakMap(), uiHas=Object.prototype.hasOwnProperty;
/* Exact-match lookup that also understands decoration around a label: "📚 Subject progress", "View all →", "Search…".
   The decoration (emoji, arrows, punctuation, spaces) is kept; only the words are translated. */
var UI_DECO=/^((?:[^\p{L}\p{N}\p{M}]|[\uFE0E\uFE0F\u200D])*)([\s\S]*?)((?:[^\p{L}\p{N}\p{M}]|[\uFE0E\uFE0F\u200D])*)$/u;
function uiLookup(map,raw){
  if(uiHas.call(map,raw))return map[raw];
  var m=UI_DECO.exec(raw);
  if(m&&m[2]&&(m[1]||m[3])&&uiHas.call(map,m[2]))return m[1]+map[m[2]]+m[3];
  return null;
}
/* Additional English -> Bangla UI strings. Existing translations above always win. */
(function(extra){Object.keys(extra).forEach(function(k){if(!uiHas.call(UI_EN_TO_BN,k))UI_EN_TO_BN[k]=extra[k]})})({"Home":"হোম","Syllabus":"সিলেবাস","Exam Planner":"পরীক্ষা পরিকল্পনা","To-Do":"করণীয়","History":"ইতিহাস","Insights":"ইনসাইট","Notes":"নোট","Revision":"রিভিশন","Reports":"রিপোর্ট","Scheduler":"শিডিউলার","Community":"কমিউনিটি","Settings":"সেটিংস","Pomodoro":"পোমোডোরো","Focus":"ফোকাস","Progress animation":"প্রগ্রেস অ্যানিমেশন","Themes":"থিম","Tap to set your name":"নাম সেট করতে ট্যাপ করো","Search chapters, subjects":"অধ্যায়, বিষয় খোঁজো","Search chapter or subject":"অধ্যায় বা বিষয় খোঁজো","Older":"আগের","Newer":"পরের","Drag left/right · Tap to open":"ডানে-বামে টানো · খুলতে ট্যাপ করো","Fullscreen":"ফুলস্ক্রিন","Reset":"রিসেট","Skip":"এড়িয়ে যাও","Study • Track • Complete":"পড়ো • ট্র্যাক করো • সম্পন্ন করো","Made with ❤️ for Students":"শিক্ষার্থীদের জন্য ❤️ দিয়ে তৈরি","Backup":"ব্যাকআপ","Restore":"রিস্টোর","Download all local data as JSON":"সব লোকাল ডেটা JSON হিসেবে ডাউনলোড করো","Restore from a backup file":"ব্যাকআপ ফাইল থেকে রিস্টোর করো","Previous month":"আগের মাস","Next month":"পরের মাস","Overall Progress":"সামগ্রিক অগ্রগতি","of":"/","chapters completed":"অধ্যায় সম্পন্ন","Study time":"পড়ার সময়","Today":"আজ","Yesterday":"গতকাল","Study streak":"টানা পড়ার দিন","Keep it going":"চালিয়ে যাও","Today's goal":"আজকের লক্ষ্য","Daily target":"দৈনিক টার্গেট","Upcoming exam":"আসন্ন পরীক্ষা","None scheduled":"কিছু নির্ধারিত নেই","Reminders":"রিমাইন্ডার","Set your name":"নাম সেট করো","View all":"সব দেখো","Continue studying":"পড়া চালিয়ে যাও","Next Uncompleted":"পরবর্তী অসম্পন্ন","Start studying":"পড়া শুরু করো","View":"দেখো","No tasks for today — add from To-Do":"আজকের কোনো কাজ নেই — করণীয় থেকে যোগ করো","Keep going! Start your first chapter today.":"এগিয়ে চলো! আজই প্রথম অধ্যায় শুরু করো।","Keep going! Your hard work will pay off.":"এগিয়ে চলো! তোমার পরিশ্রম সার্থক হবে।","Syllabus complete — time for revision":"সিলেবাস শেষ — এবার রিভিশনের সময়","Ready to begin?":"শুরু করতে প্রস্তুত?","Start studying to unlock achievements.":"অর্জন আনলক করতে পড়া শুরু করো।","Start studying to unlock achievements":"অর্জন আনলক করতে পড়া শুরু করো","Solid progress!":"দারুণ অগ্রগতি!","Great start!":"চমৎকার শুরু!","Every chapter counts. Stay consistent.":"প্রতিটি অধ্যায়ই গুরুত্বপূর্ণ। নিয়মিত থাকো।","View Achievements":"অর্জনগুলো দেখো","Sun":"রবি","Mon":"সোম","Tue":"মঙ্গল","Wed":"বুধ","Thu":"বৃহ","Fri":"শুক্র","Sat":"শনি","Status":"অবস্থা","All":"সব","Not Started":"শুরু হয়নি","In Progress":"চলমান","Complete":"সম্পন্ন","complete":"সম্পন্ন","Expand All":"সব খোলো","Collapse All":"সব বন্ধ করো","Reset Syllabus Progress":"সিলেবাসের অগ্রগতি রিসেট করো","Pick chapters included in an upcoming exam.":"আসন্ন পরীক্ষার অধ্যায়গুলো বেছে নাও।","New Exam":"নতুন পরীক্ষা","No exams planned yet. Create your first exam plan.":"এখনো কোনো পরীক্ষা পরিকল্পনা নেই। প্রথমটি তৈরি করো।","Daily tasks, multi-day plans & progress tracking":"দৈনিক কাজ, একাধিক দিনের পরিকল্পনা ও অগ্রগতি ট্র্যাকিং","Multi-Day Plan":"একাধিক দিনের পরিকল্পনা","Total":"মোট","All tasks":"সব কাজ","Completed":"সম্পন্ন","Finished":"শেষ","Pending":"বাকি","Not done":"শেষ হয়নি","Overdue":"বকেয়া","Past due":"সময় পেরিয়েছে","This Week":"এই সপ্তাহ","Upcoming":"আসন্ন","Done":"সম্পন্ন","Focus time grouped by day, week, or month.":"ফোকাস সময় দিন, সপ্তাহ বা মাস অনুযায়ী সাজানো।","Daily":"দৈনিক","Weekly":"সাপ্তাহিক","Monthly":"মাসিক","Daily Target":"দৈনিক টার্গেট","minutes/day":"মিনিট/দিন","Save":"সংরক্ষণ করো","Clear History":"ইতিহাস মুছো","In-progress chapters first, then the next unfinished chapters.":"আগে চলমান অধ্যায়, তারপর পরের অসম্পন্ন অধ্যায়গুলো।","Unlock badges as you complete chapters.":"অধ্যায় শেষ করার সাথে সাথে ব্যাজ আনলক করো।","First Step":"প্রথম পদক্ষেপ","Spark":"স্ফুলিঙ্গ","Getting Started":"শুরুটা হলো","Early Bird":"আর্লি বার্ড","Bookworm":"বইপোকা","Focused":"মনোযোগী","Dedicated Learner":"নিবেদিত শিক্ষার্থী","Momentum":"গতি","Halfway There":"অর্ধেক পথ","Strong Progress":"দৃঢ় অগ্রগতি","High Achiever":"সেরা অর্জনকারী","Almost There":"প্রায় শেষ","Elite":"এলিট","Syllabus Master":"সিলেবাস মাস্টার","Completion % and study-time distribution from your actual progress data.":"তোমার প্রকৃত অগ্রগতির ডেটা থেকে সম্পন্নের হার ও পড়ার সময়ের বণ্টন।","Daily & weekly study targets (minutes).":"দৈনিক ও সাপ্তাহিক পড়ার টার্গেট (মিনিটে)।","Daily (min)":"দৈনিক (মিনিট)","Weekly (min)":"সাপ্তাহিক (মিনিট)","Save Goals":"লক্ষ্য সংরক্ষণ করো","Subject & chapter notes — saved automatically":"বিষয় ও অধ্যায়ের নোট — স্বয়ংক্রিয়ভাবে সংরক্ষিত","Mark chapters for revision and track due dates":"রিভিশনের জন্য অধ্যায় চিহ্নিত করো এবং তারিখ ট্র্যাক করো","Mark for Revision":"রিভিশনের জন্য চিহ্নিত করো","Interval":"ব্যবধান","View Graph":"গ্রাফ দেখো","Download PDF":"PDF ডাউনলোড","focus sessions":"ফোকাস সেশন","per active day":"প্রতি সক্রিয় দিনে","Missed or overdue tasks from your To-Do list (never auto-deletes)":"করণীয় তালিকার বাদ পড়া বা বকেয়া কাজ (নিজে থেকে কখনো মুছে যায় না)","No overdue tasks — great job!":"কোনো বকেয়া কাজ নেই — দারুণ!","Password & Security":"পাসওয়ার্ড ও নিরাপত্তা","App Lock":"অ্যাপ লক","Lock your app with PIN":"PIN দিয়ে অ্যাপ লক করো","Recommended":"প্রস্তাবিত","Auto Lock":"অটো লক","Lock automatically after inactivity":"নিষ্ক্রিয় থাকলে নিজে থেকে লক হবে","Help & Guide":"সহায়তা ও গাইড","How to use the app — guides & FAQ":"অ্যাপ ব্যবহারের নিয়ম — গাইড ও প্রশ্নোত্তর","Replay Introduction":"পরিচিতি আবার দেখো","Welcome screen and guided tour again":"ওয়েলকাম স্ক্রিন ও গাইডেড ট্যুর আবার","Installation Guide":"ইনস্টলেশন গাইড","Install on Android, Windows, iPhone":"Android, Windows, iPhone-এ ইনস্টল করো","App Preferences":"অ্যাপের পছন্দ","SSC (9–10) or HSC (11–12)":"SSC (৯–১০) বা HSC (১১–১২)","Add, edit, reorder subjects & chapters":"বিষয় ও অধ্যায় যোগ, সম্পাদনা ও সাজাও","Themes & look":"থিম ও চেহারা","Language":"ভাষা","Interface motion only (not progress A–P)":"শুধু ইন্টারফেসের মুভমেন্ট (প্রগ্রেস A–P নয়)","Daily and weekly study targets":"দৈনিক ও সাপ্তাহিক পড়ার টার্গেট","Reminders & alerts":"রিমাইন্ডার ও অ্যালার্ট","Export or import your study data":"পড়ার ডেটা এক্সপোর্ট বা ইমপোর্ট করো","Cancel":"বাতিল","Close":"বন্ধ করো","Got it":"বুঝেছি","Are you sure you want to clear all logged study focus sessions? Your syllabus progress and exam plans remain safe.":"সব ফোকাস সেশনের হিসাব মুছে ফেলতে চাও? তোমার সিলেবাসের অগ্রগতি ও পরীক্ষা পরিকল্পনা নিরাপদ থাকবে।","Yes, Clear":"হ্যাঁ, মুছো","Yes, Reset":"হ্যাঁ, রিসেট করো","Yes, Delete":"হ্যাঁ, মুছো","Reset your daily study goal back to the default 120 minutes (2 hours)?":"দৈনিক পড়ার লক্ষ্য ডিফল্ট ১২০ মিনিটে (২ ঘণ্টা) ফিরিয়ে নেবে?","Are you sure you want to delete this exam plan?":"এই পরীক্ষা পরিকল্পনাটি মুছে ফেলতে চাও?","Chapter statuses will return to Not Started. Exam plans and study history stay safe.":"সব অধ্যায় আবার “শুরু হয়নি” অবস্থায় ফিরবে। পরীক্ষা পরিকল্পনা ও পড়ার ইতিহাস নিরাপদ থাকবে।","Select subjects & chapters":"বিষয় ও অধ্যায় বেছে নাও","Save Exam":"পরীক্ষা সংরক্ষণ করো","Exam name":"পরীক্ষার নাম","Task title":"কাজের শিরোনাম","Date":"তারিখ","Priority":"অগ্রাধিকার","Subject (optional)":"বিষয় (ঐচ্ছিক)","Chapter (optional)":"অধ্যায় (ঐচ্ছিক)","Notes (optional)":"নোট (ঐচ্ছিক)","Save Task":"কাজ সংরক্ষণ করো","e.g. Physics Ch-3 revise":"যেমন: পদার্থবিজ্ঞান ৩য় অধ্যায় রিভিশন","Extra notes":"অতিরিক্ত নোট","Plan name":"পরিকল্পনার নাম","Start date":"শুরুর তারিখ","End date":"শেষের তারিখ","Default priority":"ডিফল্ট অগ্রাধিকার","Daily target note (optional)":"দৈনিক টার্গেটের নোট (ঐচ্ছিক)","Create Plan":"পরিকল্পনা তৈরি করো","e.g. Physics 1st Paper week plan":"যেমন: পদার্থবিজ্ঞান ১ম পত্রের সাপ্তাহিক পরিকল্পনা","e.g. 2 chapters / day":"যেমন: দিনে ২টি অধ্যায়","No, keep tasks":"না, কাজগুলো রাখো","Yes, mark tasks complete":"হ্যাঁ, কাজগুলো সম্পন্ন করো","Save Date":"তারিখ সংরক্ষণ করো","Set Your Name":"তোমার নাম সেট করো","Enter your name to personalize your dashboard greeting.":"ড্যাশবোর্ডের শুভেচ্ছা নিজের করে নিতে নাম লেখো।","Your Name":"তোমার নাম","Save Name":"নাম সংরক্ষণ করো","Enter your name":"তোমার নাম লেখো","Monthly Study Graph":"মাসিক পড়ার গ্রাফ","Add Subject":"বিষয় যোগ করো","Defaults":"ডিফল্ট","At least 8 characters":"কমপক্ষে ৮ অক্ষর","Enter new password":"নতুন পাসওয়ার্ড দাও","Confirm new password":"নতুন পাসওয়ার্ড নিশ্চিত করো","Good morning":"শুভ সকাল","Good afternoon":"শুভ অপরাহ্ন","Good evening":"শুভ সন্ধ্যা","Good night":"শুভ রাত্রি","Daily report":"দিনের রিপোর্ট","Monthly summary":"মাসিক সারসংক্ষেপ","Subject-wise time distribution":"বিষয়ভিত্তিক সময় বণ্টন","Daily study history":"দৈনিক পড়ার ইতিহাস","Smart Catch-up":"স্মার্ট ক্যাচ-আপ"});
/* Labels that embed numbers or a person's name. Captured numbers/names are kept verbatim. */
var UI_RULES=[
 [/^(\d+) \/ (\d+) chapters$/,"$1 / $2 অধ্যায়"],
 [/^(\d+)\/(\d+) chapters · (.+) studied$/,"$1/$2 অধ্যায় · $3 পড়া হয়েছে"],
 [/^(\d+) complete · (\d+) in progress · (\d+) total$/,"$1 সম্পন্ন · $2 চলমান · $3 মোট"],
 [/^Complete all (\d+) chapters$/,"সব $1টি অধ্যায় সম্পন্ন করো"],
 [/^Complete (\d+) chapters?$/,"$1টি অধ্যায় সম্পন্ন করো"],
 [/^(\d+) days?$/,"$1 দিন"],
 [/^(\d+) selected$/,"$1টি নির্বাচিত"],
 [/^(.+) · Chapter (\d+)$/,"$1 · অধ্যায় $2"],
 [/^(\d+)% active days$/,"$1% সক্রিয় দিন"],
 [/^of (\d+) days$/,"মোট $1 দিনের মধ্যে"],
 [/^Today: (.+) \/ (.+) · Week: (.+) \/ (.+)$/,"আজ: $1 / $2 · সপ্তাহ: $3 / $4"],
 [/^(Good morning|Good afternoon|Good evening|Good night), (.+)$/,function(m){return(UI_EN_TO_BN[m[1]]||m[1])+", "+m[2]}],
 [/^(\d+) days study streak is amazing!$/,"টানা $1 দিন পড়া — দারুণ!"],
 [/^(\d+)-day streak is amazing! Keep the momentum\.$/,"টানা $1 দিন — দারুণ! এই গতি ধরে রাখো।"],
 [/^(\d+) chapters completed — keep pushing\.$/,"$1টি অধ্যায় সম্পন্ন — এগিয়ে চলো।"]
];
function uiRule(raw){
  for(var i=0;i<UI_RULES.length;i++){
    var m=UI_RULES[i][0].exec(raw);if(!m)continue;
    var t=UI_RULES[i][1];
    return typeof t==="function"?t(m):t.replace(/\$(\d)/g,function(_,d){return m[+d]});
  }
  return null;
}
function uiTranslateTextNode(n){
  if(!n||n.nodeType!==3)return;
  var p=n.parentElement;if(!p||/^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION)$/i.test(p.tagName)||p.isContentEditable)return;
  if(p.closest('[data-user-content],.community-message,.chat-message,.message-bubble,.user-note,.personal-note,.chapter-name,.book-name,.todo-title,.dash-todo-title,.exam h3,#hcRoot,#obOverlay,#tourTip,#welcomeScreen'))return;
  var cur=n.nodeValue,original=uiOriginal.get(n);
  /* the app rewrote this node itself since we last touched it: that is the new original */
  if(original===undefined||(cur!==original&&cur!==uiWritten.get(n))){original=cur;uiOriginal.set(n,original)}
  var raw=original.trim();if(!raw)return;
  var hit=uiLookup(lang==="bn"?UI_EN_TO_BN:UI_BN_TO_EN,raw);
  if(hit===null&&lang==="bn")hit=uiRule(raw);
  var at=original.indexOf(raw);
  /* no translation: restore the untouched original (never a whitespace-trimmed copy) */
  var translated=hit===null?original:original.slice(0,at)+hit+original.slice(at+raw.length);
  if(n.nodeValue!==translated)n.nodeValue=translated;
  uiWritten.set(n,translated);
}
function uiTranslateElement(el){
  if(!el||el.nodeType!==1)return;
  if(el.matches('option,[contenteditable="true"]'))return; /* only placeholder/title attributes are rewritten below, never values */
  if(el.closest('#hcRoot,#obOverlay,#tourTip,#welcomeScreen,[data-user-content]'))return;
  var po=el.getAttribute('data-i18n-placeholder-original');
  if(po===null){po=el.getAttribute('placeholder');if(po!=null)el.setAttribute('data-i18n-placeholder-original',po)}
  if(po!=null){var pt=uiLookup(lang==="bn"?UI_EN_TO_BN:UI_BN_TO_EN,po.trim());pt=pt===null?po:pt;if(el.getAttribute('placeholder')!==pt)el.setAttribute('placeholder',pt)}
  var to=el.getAttribute('data-i18n-title-original');
  if(to===null){to=el.getAttribute('title');if(to!=null)el.setAttribute('data-i18n-title-original',to)}
  if(to!=null){var tt=uiLookup(lang==="bn"?UI_EN_TO_BN:UI_BN_TO_EN,to.trim());tt=tt===null?to:tt;if(el.getAttribute('title')!==tt)el.setAttribute('title',tt)}
}
function translateUI(root){
  root=root||document.body;
  if(!root)return;
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);
  var n;while(n=walker.nextNode())uiTranslateTextNode(n);
  root.querySelectorAll('[placeholder],[title]').forEach(uiTranslateElement);
}
function applyLang(){
  document.documentElement.lang=lang==="bn"?"bn":"en";
  translateUI(document.body);
  try{buildNav();buildMore()}catch(e){}
  try{if($("hcRoot")&&$("hcRoot").classList.contains("open"))renderHelpCenter()}catch(e){}
}
var UI_LIVE_SKIP='#communityPanel,#communityV2Dialog,#hcRoot,#obOverlay,#tourTip,#welcomeScreen';
function uiWatch(){
  if(!window.MutationObserver||!document.body)return;
  new MutationObserver(function(ms){
    if(lang!=="bn")return;
    for(var i=0;i<ms.length;i++)for(var j=0;j<ms[i].addedNodes.length;j++){
      var n=ms[i].addedNodes[j];
      if(!n.isConnected)continue;
      if(n.nodeType===3){uiTranslateTextNode(n);continue}
      if(n.nodeType!==1||n.closest(UI_LIVE_SKIP))continue;
      translateUI(n);uiTranslateElement(n);
    }
  }).observe(document.body,{childList:true,subtree:true});
}
function setLang(l){lang=l==="bn"?"bn":"en";try{LS.setItem("syllabusLang",lang)}catch(e){}applyLang()}
window.setAppLanguage=setLang;

/* ---------- navigation shell ---------- */
var SECOND=["scheduler","exams","todo","history","insights","notes","revision","reports","settings"];
var NAVSVG={"help":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7\"/><path d=\"M12 17.2v.1\"/>","home":"<path d=\"m3 10.5 9-7.5 9 7.5\"/><path d=\"M5.5 9.2V21h13V9.2\"/><path d=\"M10 21v-6h4v6\"/>","syllabus":"<path d=\"M2.5 4.5H8a4 4 0 0 1 4 4V21a3 3 0 0 0-3-3H2.5z\"/><path d=\"M21.5 4.5H16a4 4 0 0 0-4 4V21a3 3 0 0 1 3-3h6.5z\"/>","focus":"<circle cx=\"12\" cy=\"13.5\" r=\"7.5\"/><path d=\"M12 9.5v4l2.5 1.5\"/><path d=\"M9.5 2.5h5\"/>","community":"<circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2.5 20.5a6.5 6.5 0 0 1 13 0\"/><path d=\"M16 4.6a3.5 3.5 0 0 1 0 6.8\"/><path d=\"M18 14.3a6.5 6.5 0 0 1 3.5 6.2\"/>","more":"<path d=\"M4 6.5h16M4 12h16M4 17.5h16\"/>","scheduler":"<rect x=\"3\" y=\"4.5\" width=\"18\" height=\"16.5\" rx=\"3\"/><path d=\"M3 9.5h18M8 2.5v4M16 2.5v4\"/>","exams":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"1.2\"/>","todo":"<rect x=\"3.5\" y=\"3.5\" width=\"17\" height=\"17\" rx=\"4.5\"/><path d=\"m8.5 12.3 2.5 2.5 4.5-5\"/>","history":"<path d=\"M5 21V11M12 21V4M19 21v-8\"/>","insights":"<path d=\"M9 18h6M10 21.5h4\"/><path d=\"M12 2.5a6.5 6.5 0 0 0-3.7 11.8c.7.5 1.2 1.3 1.2 2.2h5c0-.9.5-1.7 1.2-2.2A6.5 6.5 0 0 0 12 2.5z\"/>","notes":"<path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"/><path d=\"M14 3v5h5M9 13h6M9 17h4\"/>","revision":"<path d=\"M20 11a8 8 0 0 0-14.5-4.2L3.5 9\"/><path d=\"M3.5 4v5h5\"/><path d=\"M4 13a8 8 0 0 0 14.5 4.2l2-2.2\"/><path d=\"M20.5 20v-5h-5\"/>","reports":"<path d=\"m3 17 6-6 4 4 8-8\"/><path d=\"M15 7h6v6\"/>","settings":"<path d=\"M4 7h9M17 7h3M4 17h3M11 17h9\"/><circle cx=\"15\" cy=\"7\" r=\"2.3\"/><circle cx=\"9\" cy=\"17\" r=\"2.3\"/>"};
function navSvg(k){return'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(NAVSVG[k]||"")+'</svg>'}
var ICO={};SECOND.forEach(function(k){ICO[k]=navSvg(k)});
var cur="home",fromPop=false,origSwitch=null;
function paint(t){
  document.body.classList.toggle("is-home",t==="home");
  var on=t==="home"||t==="syllabus"||t==="community"?t:(SECOND.indexOf(t)>-1?"more":"");
  [].forEach.call(document.querySelectorAll("#bnav button"),function(b){var a=b.dataset.n===on;b.classList.toggle("on",a);b.setAttribute("aria-current",a?"page":"false")});
}
function go(t){
  if(t!=="home"&&!$(t+"Panel"))t="home";
  var prev=cur;cur=t;
  if(typeof origSwitch==="function")origSwitch.call(window,t,{scroll:false});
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
  var items=[["home",navSvg("home")],["syllabus",navSvg("syllabus")],["focus",navSvg("focus")],["community",navSvg("community")],["more",navSvg("more")]];
  el.innerHTML=items.map(function(i){return'<button type="button" data-n="'+i[0]+'"><span class="bi" aria-hidden="true">'+i[1]+'</span><span>'+esc(T(i[0]))+'</span></button>'}).join("");
  paint(cur);
}
function buildMore(){
  var s=$("moreSheet"),sc=$("moreScrim");
  if(!s){sc=document.createElement("div");sc.id="moreScrim";sc.onclick=closeMore;s=document.createElement("div");s.id="moreSheet";s.setAttribute("role","dialog");s.setAttribute("aria-label","More");
    document.body.appendChild(sc);document.body.appendChild(s);
    s.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;if(b.dataset.go)go(b.dataset.go);else if(b.dataset.lang)setLang(b.dataset.lang);else if(b.dataset.act==="help"){closeMore();openHelpCenter()}})}
  s.innerHTML='<h4>'+esc(T("more"))+'</h4><div class="mgrid">'+SECOND.map(function(k){return'<button type="button" data-go="'+k+'"><span style="font-size:22px">'+ICO[k]+'</span>'+esc(T(k))+'</button>'}).join("")+
    '<button type="button" data-act="help"><span style="font-size:22px">'+navSvg("help")+'</span>'+esc(T("help"))+'</button></div><h4 style="margin-top:16px">'+esc(T("language"))+'</h4><div class="mlang"><button type="button" data-lang="en" class="'+(lang==="en"?"on":"")+'">English</button><button type="button" data-lang="bn" class="'+(lang==="bn"?"on":"")+'">বাংলা</button></div>';
}
function toggleMore(){var s=$("moreSheet");s.classList.contains("open")?closeMore():(s.classList.add("open"),$("moreScrim").classList.add("open"))}
function closeMore(){var s=$("moreSheet");if(s){s.classList.remove("open");$("moreScrim").classList.remove("open")}}
function addDesktopHome(){
  var nav=document.querySelector(".tabs.top-nav");if(!nav||nav.querySelector('[data-tab="home"]'))return;
  var b=document.createElement("button");b.className="tab";b.dataset.tab="home";b.setAttribute("role","tab");b.innerHTML='<span class="tab-ico" aria-hidden="true">'+navSvg("home")+'</span><span class="tab-lbl">Home</span>';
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
function GS(){return rd("syllabusGamificationV1",{xp:0,level:1,completions:{}})}
var GK="syllabusGamificationV1";
function xpOf(){return Number(GS().xp)||0}
function lvlOf(){var x=xpOf();return Math.max(1,Math.floor(Math.sqrt(x/50))+1)}
function xpNext(){var l=lvlOf();return l*l*50}
function renderCards(){
  /* Streak / XP shell card removed from Home (greetings area stays clean). */
  var host=$("shellHomeCards");if(host&&host.parentNode)host.parentNode.removeChild(host);
}
function scheduleCards(){renderCards()}
window.renderCards=renderCards;

/* ================================================================
   PREMIUM WELCOME SCREEN + GUIDED TOUR + HELP CENTER
   ================================================================ */
var OK="syllabusOnboardingV1", TK="syllabusTourV1";

function hasData(){
  var p=rd("syllabusTracker",{}),h=rd("pomodoroDailyHistory",{}),e=rd("studentExamPlanner",[]);
  var p2=rd("syllabusTracker_ssc",{}),h2=rd("pomodoroDailyHistory_ssc",{});
  return Object.keys(p||{}).length||Object.keys(h||{}).length||(e&&e.length)||LS.getItem("syllabusUserName")||LS.getItem("dailyStudyGoal")||LS.getItem("syllabusLastChapter")||rd("syllabusTodos",[]).length||LS.getItem("syllabusNotes")||Object.keys(p2||{}).length||Object.keys(h2||{}).length||LS.getItem("syllabusAcademicLevel");
}

function markOnboarded(extra){
  var o=rd(OK,{})||{};
  o.done=true;o.at=Date.now();
  if(extra)for(var k in extra)if(Object.prototype.hasOwnProperty.call(extra,k))o[k]=extra[k];
  wr(OK,o);
}

function maybeOnboard(){
  if(rd(OK,null)||$("welcomeScreen")||$("obOverlay")||$("tourTip"))return;
  if(hasData()){markOnboarded({existing:true});return}
  var de=document.documentElement;
  if(de.classList.contains("auth-gate")||de.classList.contains("app-locked"))return;
  showWelcomeScreen();
}

/* ---------- Premium Welcome Screen ---------- */
function showWelcomeScreen(){
  if($("welcomeScreen"))return;
  var ov=document.createElement("div");
  ov.id="welcomeScreen";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");
  ov.innerHTML='<div class="ws-card">'+
    '<div class="ws-badge">📚 Syllabus Tracker</div>'+
    '<h1 class="ws-title">'+esc(T("wTitle"))+'</h1>'+
    '<p class="ws-tag">'+esc(T("wTag"))+'</p>'+
    '<div class="ws-feats">'+
      [[1,"📚"],[2,"📊"],[3,"🍅"],[4,"🗓️"],[5,"⭐"],[6,"👥"],[7,"📈"]].map(function(f){
        return '<div class="ws-feat"><span class="ws-ico" aria-hidden="true">'+f[1]+'</span><div><b>'+esc(T("wFeat"+f[0]))+'</b><small>'+esc(T("wFeat"+f[0]+"d"))+'</small></div></div>';
      }).join("")+
    '</div>'+
    '<div class="ws-actions">'+
      '<button type="button" class="btn primary ws-get" data-a="start">'+esc(T("wGet"))+'</button>'+
      '<button type="button" class="btn ws-skip" data-a="skip">'+esc(T("wSkip"))+'</button>'+
    '</div>'+
    '<div class="ws-lang"><button type="button" data-l="en" class="'+(lang==="en"?"on":"")+'">English</button><button type="button" data-l="bn" class="'+(lang==="bn"?"on":"")+'">বাংলা</button></div>'+
  '</div>';
  document.body.appendChild(ov);
  requestAnimationFrame(function(){ov.classList.add("in")});
  ov.addEventListener("click",function(e){
    var b=e.target.closest("button");if(!b)return;
    if(b.dataset.l){setLang(b.dataset.l);ov.remove();showWelcomeScreen();return}
    if(b.dataset.a==="skip"){markOnboarded({skipped:true,welcome:true});ov.classList.remove("in");setTimeout(function(){ov.remove()},280);go("home");return}
    if(b.dataset.a==="start"){ov.classList.remove("in");setTimeout(function(){ov.remove();startGuidedTour()},280)}
  });
}

/* ---------- Interactive Guided Tour ---------- */
var TOUR_STEPS=[
  {sel:'#bnav button[data-n="home"], #dashHome, .dash-home', tab:"home", titleKey:"t1t", bodyKey:"t1d"},
  {sel:'#bnav button[data-n="syllabus"], #syllabusPanel', tab:"syllabus", titleKey:"t2t", bodyKey:"t2d"},
  {sel:'#bnav button[data-n="focus"]', tab:null, titleKey:"t3t", bodyKey:"t3d", action:"focus"},
  {sel:'#bnav button[data-n="more"], #schedulerPanel, #moreSheet', tab:"scheduler", titleKey:"t4t", bodyKey:"t4d", viaMore:true},
  {sel:'#bnav button[data-n="community"], #communityPanel', tab:"community", titleKey:"t5t", bodyKey:"t5d"},
  {sel:'#bnav button[data-n="more"], #settingsPanel', tab:"settings", titleKey:"t6t", bodyKey:"t6d", viaMore:true}
];

function startGuidedTour(){
  if($("tourTip")||$("tourSpot"))return;
  var step=0, total=TOUR_STEPS.length;
  var spot=document.createElement("div");spot.id="tourSpot";
  var tip=document.createElement("div");tip.id="tourTip";tip.setAttribute("role","dialog");tip.setAttribute("aria-modal","true");
  document.body.appendChild(spot);document.body.appendChild(tip);
  document.body.classList.add("tour-active");

  function cleanup(){
    document.body.classList.remove("tour-active");
    if(spot.parentNode)spot.parentNode.removeChild(spot);
    if(tip.parentNode)tip.parentNode.removeChild(tip);
    document.querySelectorAll(".tour-hl").forEach(function(el){el.classList.remove("tour-hl")});
  }
  function finish(skipped){
    cleanup();
    markOnboarded({tour:true,skipped:!!skipped});
    wr(TK,{done:true,skipped:!!skipped,at:Date.now()});
    go("home");
    try{if(typeof window.updateDashboard==="function")window.updateDashboard()}catch(e){}
  }
  function place(){
    document.querySelectorAll(".tour-hl").forEach(function(el){el.classList.remove("tour-hl")});
    var s=TOUR_STEPS[step];
    if(s.tab){try{go(s.tab)}catch(e){}}
    else if(s.action==="focus"){/* stay on current; highlight nav focus */}
    closeMore();
    setTimeout(function(){
      var el=null, sels=s.sel.split(",");
      for(var i=0;i<sels.length;i++){el=document.querySelector(sels[i].trim());if(el)break}
      if(el){
        el.classList.add("tour-hl");
        try{el.scrollIntoView({behavior:"smooth",block:"center",inline:"nearest"})}catch(e){}
        var r=el.getBoundingClientRect();
        var pad=10;
        spot.style.display="block";
        spot.style.top=(r.top-pad+window.scrollY)+"px";
        spot.style.left=(r.left-pad)+"px";
        spot.style.width=(r.width+pad*2)+"px";
        spot.style.height=(r.height+pad*2)+"px";
      } else {
        spot.style.display="none";
      }
      var prog=T("tourProgress").replace("%s",String(step+1)).replace("%t",String(total));
      tip.innerHTML='<div class="tt-prog">'+esc(prog)+'</div>'+
        '<h3>'+esc(T(s.titleKey))+'</h3>'+
        '<p>'+esc(T(s.bodyKey))+'</p>'+
        '<div class="tt-foot">'+
          '<button type="button" class="btn" data-a="skip">'+esc(T("tourSkip"))+'</button>'+
          '<span class="tt-nav">'+
            (step>0?'<button type="button" class="btn" data-a="back">'+esc(T("tourBack"))+'</button>':'')+
            '<button type="button" class="btn primary" data-a="next">'+esc(T(step===total-1?"tourDone":"tourNext"))+'</button>'+
          '</span></div>';
      /* position tip */
      var tipH=tip.offsetHeight||180, tipW=Math.min(340,window.innerWidth-24);
      tip.style.width=tipW+"px";
      var top, left;
      if(el){
        var r2=el.getBoundingClientRect();
        if(r2.bottom+tipH+20<window.innerHeight){top=r2.bottom+12+window.scrollY}
        else if(r2.top-tipH-12>0){top=r2.top-tipH-12+window.scrollY}
        else{top=Math.max(12,window.scrollY+12)}
        left=Math.max(12,Math.min(r2.left,window.innerWidth-tipW-12));
      } else {
        top=window.scrollY+window.innerHeight/2-tipH/2;
        left=window.innerWidth/2-tipW/2;
      }
      tip.style.top=top+"px";tip.style.left=left+"px";
      tip.classList.add("in");
    },180);
  }
  tip.addEventListener("click",function(e){
    var b=e.target.closest("button");if(!b)return;
    var a=b.dataset.a;
    if(a==="skip")return finish(true);
    if(a==="back"){step=Math.max(0,step-1);place();return}
    if(a==="next"){if(step>=total-1)return finish(false);step++;place()}
  });
  place();
}
window.replayIntroduction=function(){
  try{LS.removeItem(OK);LS.removeItem(TK)}catch(e){}
  closeHelpCenter();
  showWelcomeScreen();
};

/* ---------- Bilingual Help Center ---------- */
function helpArticles(){
  var L=lang;
  /* Each article: id, cat, title, body (HTML-safe plain text with \n), keywords */
  var en=[
    {id:"gs-intro",cat:"gs",title:"What is Syllabus Tracker?",kw:"intro overview start app what",body:"Syllabus Tracker is a progressive web app (PWA) for tracking your academic syllabus, study time, focus sessions, schedules and community progress.\n\nMain features:\n• Syllabus Tracking — mark chapters Not Started / In Progress / Complete\n• Home Dashboard — progress, XP, streaks, recommendations\n• Focus / Pomodoro — timed study and breaks\n• Study Scheduler — routines and calendar\n• Community — groups, chat, shared progress\n• Statistics — history, insights, reports\n\nYour data is saved on this device. Optional login enables Community and cloud sync."},
    {id:"gs-account",cat:"gs",title:"Account creation & login",kw:"account create login signup register",body:"Community, cloud sync and some account features require login.\n\n1. Open More → Settings (or the account area when prompted).\n2. Choose Create account or Login.\n3. Enter your email and password.\n4. After signing in, Community and sync become available.\n\nYou can still use local study tools (syllabus, Pomodoro, scheduler, notes) without an account. Logout is available from Settings when signed in."},
    {id:"gs-setup",cat:"gs",title:"Initial setup",kw:"setup first time onboarding goal level",body:"On first visit you may see a Welcome screen and a short guided tour.\n\nRecommended first steps:\n1. Choose language (English / বাংলা) from More or the Welcome screen.\n2. Set Academic Level (SSC or HSC) in Settings if applicable.\n3. Optionally set a daily study goal and focus subjects.\n4. Explore Syllabus and mark a chapter to start tracking.\n\nYou can replay the introduction any time from Help Center → Replay Introduction."},
    {id:"in-android",cat:"in",title:"Install on Android",kw:"install android chrome pwa home screen add",body:"1. Open Syllabus Tracker in Chrome (or another Chromium browser).\n2. Tap the menu (⋮) → Install app / Add to Home screen / Install.\n3. Confirm the install prompt.\n4. Open the app from your Home Screen or app drawer like a normal app.\n\nIf you do not see Install:\n• Make sure you are using HTTPS and a supported browser.\n• Try the browser menu → Add to Home screen.\n• Clear site data and reload, then try again.\n• Some browsers show the install icon in the address bar."},
    {id:"in-windows",cat:"in",title:"Install on Windows / PC",kw:"install windows pc desktop edge chrome",body:"1. Open the app in Google Chrome or Microsoft Edge.\n2. Look for the Install icon in the address bar, or open the browser menu → Install Syllabus Tracker / Apps → Install this site as an app.\n3. Confirm installation.\n4. Launch from the Start Menu, Desktop shortcut, or the browser’s Apps page.\n\nNotes:\n• Installation options vary slightly between Chrome and Edge versions.\n• You can also pin the tab or use the browser without installing."},
    {id:"in-ios",cat:"in",title:"Install on iPhone / iPad",kw:"install iphone ipad ios safari add home screen",body:"On iOS, installation uses Safari’s Share sheet:\n\n1. Open Syllabus Tracker in Safari (not Chrome or other browsers).\n2. Tap the Share button (square with arrow).\n3. Scroll and select Add to Home Screen.\n4. Edit the name if you like, then tap Add.\n5. Open the icon from your Home Screen.\n\nIf Add to Home Screen is missing, scroll the Share sheet fully or use Edit Actions to enable it. Home Screen apps on iOS run in a standalone window but still rely on Safari’s engine."},
    {id:"in-trouble",cat:"in",title:"Installation troubleshooting",kw:"install problem fail not working pwa",body:"Common issues:\n• No install option — Use a supported browser (Chrome/Edge on Android & desktop; Safari on iOS). Ensure the site is served over HTTPS.\n• Icon missing after install — Check Home Screen folders or app drawer; reinstall if needed.\n• Old version after update — Close all app windows, clear site data or unregister the service worker, then reopen and reinstall.\n• Notifications blocked — Grant notification permission from the browser/site settings after install.\n• Offline not working — Open the app once online so the service worker can cache resources."},
    {id:"sy-select",cat:"sy",title:"Selecting subjects & viewing chapters",kw:"subject chapter syllabus select view book",body:"Open the Syllabus tab from the bottom navigation.\n\n• Subjects/books are listed with their chapters.\n• Expand a subject to see chapters.\n• Progress percentage for each subject is calculated from chapter statuses.\n• Use Settings → Manage Syllabus if custom subjects/chapters are available on your academic level."},
    {id:"sy-status",cat:"sy",title:"Chapter status (Not Started / In Progress / Complete)",kw:"chapter status complete progress not started in progress reset",body:"Tap a chapter to cycle its status:\n1. Not Started (default)\n2. In Progress\n3. Complete\n\nProgress percentages on Home and Syllabus update from these statuses. Completing chapters can contribute to XP and weekly challenges.\n\nTo reset a chapter, keep tapping until it returns to Not Started, or use any reset option provided in the syllabus/settings UI if available. Resetting does not delete your study history."},
    {id:"sy-custom",cat:"sy",title:"Custom subjects and chapters",kw:"custom subject chapter manage syllabus add edit",body:"Depending on your academic level and Settings → Manage Syllabus:\n• You may add, edit, reorder subjects and chapters.\n• Custom data is stored locally (and synced if you are logged in and sync is enabled).\n• Changing academic level (SSC/HSC) may switch the active syllabus set — existing progress for each level is kept separately where the app supports it."},
    {id:"hm-overview",cat:"hm",title:"Home Dashboard overview",kw:"home dashboard progress xp streak recommendation",body:"Home is your daily overview:\n• Overall and subject progress\n• XP and level\n• Study streak and best streak\n• Daily recommendations / today’s plan\n• Weekly activity and study time\n• Quick access cards for focus and tasks\n\nScroll the dashboard to see all cards. Data updates as you mark chapters and complete focus sessions."},
    {id:"fo-start",cat:"fo",title:"Starting Pomodoro / Focus",kw:"pomodoro focus timer start study break",body:"1. Tap Focus (🍅) on the bottom navigation, or start Focus from a recommendation/chapter action.\n2. Adjust session settings if needed (study length, break length).\n3. Start the timer.\n4. When the study interval ends, take a break or start the next session.\n\nThe floating timer and notifications (if permitted) help you stay on track when you leave the tab. Daily focus minutes appear in stats and challenges."},
    {id:"fo-stats",cat:"fo",title:"Focus stats & background timer",kw:"focus stats history notification background",body:"Focus sessions contribute to today’s study time and weekly focus-minute challenges.\n\n• Background timer continues according to browser rules; keep the app/tab available for best accuracy.\n• Enable notifications so you are alerted when a session ends.\n• History of study time is available under History / Reports areas and on the Home weekly charts."},
    {id:"sc-create",cat:"sc",title:"Creating schedules & routines",kw:"scheduler schedule routine create calendar session",body:"Open More → Study Scheduler (or the Scheduler entry when available).\n\n• Use Today, Calendar, My Routines, Missed and Statistics tabs.\n• Create a routine or quick-add a session; pick subjects/chapters from your syllabus.\n• Set single-day, date-range or recurring schedules.\n• Drag and drop on the calendar where supported.\n• Missed sessions can be reviewed and rescheduled from the Missed section."},
    {id:"sc-notif",cat:"sc",title:"Scheduled notifications",kw:"scheduler notification reminder push",body:"Scheduler can plan reminders for upcoming sessions.\n\n• Grant notification permission when prompted.\n• Server-backed push (if configured for your deployment) delivers reminders even when the app is closed.\n• Local reminders still depend on the browser remaining able to show notifications.\n• Manage notification preferences from Settings → Notifications."},
    {id:"co-access",cat:"co",title:"Accessing & joining Community",kw:"community join create invite code discover group",body:"Open the Community tab.\n\n• Login is required for Community features.\n• Create a community, join with an invite code, or discover public groups.\n• Select a community to open chat, members and progress sharing.\n• Leave a community from the room controls when available.\n\nRespect other learners; do not share passwords or private data in chat."},
    {id:"co-sync",cat:"co",title:"Progress synchronization",kw:"sync progress cloud community share",body:"When logged in, eligible progress can sync with the cloud and appear in community leaderboards/sharing views according to the app’s privacy and membership rules.\n\n• Local-first tools keep working offline.\n• Sync resumes when you are back online.\n• If progress looks stale, use refresh controls in Community or reconnect your session from Settings."},
    {id:"se-theme",cat:"se",title:"Themes & appearance",kw:"theme dark light appearance mode",body:"Open More → Settings → Appearance (or Themes).\n\n• Choose from the available themes (including light and dark variants).\n• Theme choice is stored in syllabusTheme and applies across the app.\n• Animation intensity (motion) can be adjusted separately — this does not change progress animations A–P."},
    {id:"se-lang",cat:"se",title:"Changing language",kw:"language english bangla বাংলা",body:"Switch language from:\n• More sheet → Language (English / বাংলা)\n• Settings → Language\n• Welcome / onboarding language buttons\n\nThe interface labels and Help Center update immediately. Your study data is unchanged."},
    {id:"se-other",cat:"se",title:"Goals, notifications & data",kw:"goals notifications export import data settings",body:"In Settings you can typically:\n• Set daily and weekly study goals\n• Manage notification preferences\n• Export or import study data (Data Management)\n• Adjust academic level and syllabus management\n• Control animation intensity\n\nExported files are for backup; import overwrites according to the on-screen warnings."},
    {id:"ac-profile",cat:"ac",title:"Profile, login & logout",kw:"profile account login logout delete",body:"Account options live under Settings / account section.\n\n• Login or Create account for Community and sync.\n• Logout ends the session on this device.\n• Profile display (name/email) follows the signed-in user.\n• Account deletion, if offered by the backend, is irreversible — follow on-screen confirmation carefully.\n\nLocal study data remains on the device unless you clear site data."},
    {id:"tr-login",cat:"tr",title:"Login problems",kw:"login error password email fail auth",body:"• Check email/password and internet connection.\n• Use Create account if you do not have one yet.\n• Clear site data only as a last resort (this can remove local progress).\n• Disable strict tracking blockers temporarily if auth requests are blocked.\n• Try another browser or private window to rule out extensions."},
    {id:"tr-sync",cat:"tr",title:"Synchronization problems",kw:"sync not working offline cloud",body:"• Confirm you are logged in and online.\n• Pull to refresh or use Community refresh buttons.\n• Re-open the app after connectivity returns — local tools work offline; sync catches up later.\n• If two devices conflict, the last successful sync wins according to server rules."},
    {id:"tr-notif",cat:"tr",title:"Notification problems",kw:"notification not showing permission blocked",body:"• Allow notifications for the site/app in system and browser settings.\n• On iOS, add to Home Screen and grant permission from the installed icon context.\n• Check Focus/Do Not Disturb modes.\n• For scheduler push, ensure the deployment’s notification setup is complete (VAPID / edge functions)."},
    {id:"tr-timer",cat:"tr",title:"Timer problems",kw:"timer pomodoro stop pause wrong",body:"• Keep the tab/app available; mobile browsers may throttle background timers.\n• Use notifications to learn when a session ends even if the screen is off.\n• Restart the session if the display looks frozen after a long background period.\n• Ensure the correct chapter/subject is selected before starting Focus from a recommendation."},
    {id:"tr-theme",cat:"tr",title:"Theme problems",kw:"theme broken contrast light dark",body:"• Re-select the theme from Settings → Appearance.\n• Hard-refresh the page (or close and reopen the installed app).\n• Mixed contrast after an update usually resolves after a full reload once the new CSS is cached."},
    {id:"tr-install",cat:"tr",title:"Installation problems",kw:"install fail pwa",body:"See Installation → Installation troubleshooting for device-specific steps. Most issues come from using an unsupported browser (e.g. non-Safari on iOS) or denying the install/permission prompts."}
  ];
  var bn=[
    {id:"gs-intro",cat:"gs",title:"সিলেবাস ট্র্যাকার কী?",kw:"পরিচিতি ওভারভিউ শুরু অ্যাপ",body:"সিলেবাস ট্র্যাকার একটি প্রগ্রেসিভ ওয়েব অ্যাপ (PWA) যাতে আপনি সিলেবাস, পড়ার সময়, ফোকাস সেশন, শিডিউল ও কমিউনিটি অগ্রগতি ট্র্যাক করতে পারেন।\n\nমূল ফিচার:\n• সিলেবাস ট্র্যাকিং — অধ্যায় শুরু হয়নি / চলমান / সম্পন্ন\n• হোম ড্যাশবোর্ড — অগ্রগতি, এক্সপি, স্ট্রিক, সুপারিশ\n• ফোকাস / পোমোডোরো — সময়মতো পড়া ও বিরতি\n• স্টাডি শিডিউলার — রুটিন ও ক্যালেন্ডার\n• কমিউনিটি — গ্রুপ, চ্যাট, শেয়ারড প্রগ্রেস\n• পরিসংখ্যান — ইতিহাস, ইনসাইট, রিপোর্ট\n\nডেটা এই ডিভাইসে সংরক্ষিত। ঐচ্ছিক লগইন কমিউনিটি ও ক্লাউড সিঙ্ক চালু করে।"},
    {id:"gs-account",cat:"gs",title:"অ্যাকাউন্ট তৈরি ও লগইন",kw:"অ্যাকাউন্ট তৈরি লগইন সাইনআপ",body:"কমিউনিটি, ক্লাউড সিঙ্ক ও কিছু অ্যাকাউন্ট ফিচারের জন্য লগইন প্রয়োজন।\n\n১. আরও → সেটিংস খুলুন।\n২. অ্যাকাউন্ট তৈরি বা লগইন বেছে নিন।\n৩. ইমেইল ও পাসওয়ার্ড দিন।\n৪. সাইন-ইন এর পর কমিউনিটি ও সিঙ্ক ব্যবহার করা যাবে।\n\nঅ্যাকাউন্ট ছাড়াই লোকাল টুল (সিলেবাস, পোমোডোরো, শিডিউলার, নোট) ব্যবহার করা যায়। সেটিংস থেকে লগআউট করা যায়।"},
    {id:"gs-setup",cat:"gs",title:"প্রাথমিক সেটআপ",kw:"সেটআপ প্রথমবার অনবোর্ডিং লক্ষ্য লেভেল",body:"প্রথমবার ওয়েলকাম স্ক্রিন ও সংক্ষিপ্ত গাইডেড ট্যুর দেখতে পারেন।\n\nপ্রস্তাবিত ধাপ:\n১. ভাষা বেছে নিন (English / বাংলা)।\n২. প্রয়োজনে সেটিংসে একাডেমিক লেভেল (SSC/HSC) সেট করুন।\n৩. দৈনিক লক্ষ্য ও ফোকাস বিষয় ঐচ্ছিকভাবে সেট করুন।\n৪. সিলেবাস খুলে একটি অধ্যায় মার্ক করে ট্র্যাকিং শুরু করুন।\n\nসহায়তা কেন্দ্র → পরিচিতি আবার দেখুন থেকে ট্যুর আবার চালানো যায়।"},
    {id:"in-android",cat:"in",title:"অ্যান্ড্রয়েডে ইনস্টল",kw:"ইনস্টল অ্যান্ড্রয়েড ক্রোম হোম স্ক্রিন",body:"১. ক্রোমে সিলেবাস ট্র্যাকার খুলুন।\n২. মেনু (⋮) → Install app / Add to Home screen বেছে নিন।\n৩. নিশ্চিত করুন।\n৪. হোম স্ক্রিন বা অ্যাপ ড্রয়ার থেকে খুলুন।\n\nইনস্টল না দেখলে:\n• HTTPS ও সাপোর্টেড ব্রাউজার ব্যবহার করুন।\n• মেনু থেকে Add to Home screen চেষ্টা করুন।\n• সাইট ডেটা ক্লিয়ার করে আবার চেষ্টা করুন।"},
    {id:"in-windows",cat:"in",title:"উইন্ডোজ / পিসিতে ইনস্টল",kw:"ইনস্টল উইন্ডোজ পিসি এজ ক্রোম",body:"১. ক্রোম বা এজে অ্যাপ খুলুন।\n২. অ্যাড্রেস বারের Install আইকন বা মেনু → Install this site as an app ব্যবহার করুন।\n৩. ইনস্টল নিশ্চিত করুন।\n৪. স্টার্ট মেনু বা ডেস্কটপ শর্টকাট থেকে চালু করুন।"},
    {id:"in-ios",cat:"in",title:"আইফোন / আইপ্যাডে ইনস্টল",kw:"ইনস্টল আইফোন আইপ্যাড সাফারি হোম স্ক্রিন",body:"১. সাফারিতে অ্যাপ খুলুন (অন্য ব্রাউজার নয়)।\n২. Share বাটন ট্যাপ করুন।\n৩. Add to Home Screen বেছে নিন।\n৪. Add চাপুন।\n৫. হোম স্ক্রিনের আইকন থেকে খুলুন।"},
    {id:"in-trouble",cat:"in",title:"ইনস্টলেশন সমস্যা সমাধান",kw:"ইনস্টল সমস্যা ব্যর্থ pwa",body:"• ইনস্টল অপশন নেই — সাপোর্টেড ব্রাউজার ও HTTPS ব্যবহার করুন; iOS-এ সাফারি বাধ্যতামূলক।\n• ইনস্টলের পর আইকন নেই — হোম স্ক্রিন ফোল্ডার চেক করুন বা আবার ইনস্টল করুন।\n• আপডেটের পর পুরনো ভার্সন — অ্যাপ বন্ধ করে সাইট ডেটা ক্লিয়ার/সার্ভিস ওয়ার্কার আনরেজিস্টার করে আবার খুলুন।\n• অফলাইন কাজ করছে না — একবার অনলাইনে খুলে ক্যাশ হতে দিন।"},
    {id:"sy-select",cat:"sy",title:"বিষয় বেছে নেওয়া ও অধ্যায় দেখা",kw:"বিষয় অধ্যায় সিলেবাস",body:"নিচের ন্যাভ থেকে সিলেবাস ট্যাব খুলুন।\n\n• বিষয়/বই ও অধ্যায় তালিকাভুক্ত থাকে।\n• বিষয় এক্সপ্যান্ড করে অধ্যায় দেখুন।\n• প্রতিটি বিষয়ের অগ্রগতির শতাংশ অধ্যায় স্ট্যাটাস থেকে হিসাব হয়।"},
    {id:"sy-status",cat:"sy",title:"অধ্যায়ের স্ট্যাটাস",kw:"অধ্যায় স্ট্যাটাস সম্পন্ন চলমান শুরু হয়নি",body:"অধ্যায়ে ট্যাপ করে স্ট্যাটাস সাইকেল করুন:\n১. শুরু হয়নি\n২. চলমান\n৩. সম্পন্ন\n\nহোম ও সিলেবাসের শতাংশ এ থেকে আপডেট হয়। সম্পন্ন অধ্যায় এক্সপি ও চ্যালেঞ্জে অবদান রাখতে পারে।"},
    {id:"sy-custom",cat:"sy",title:"কাস্টম বিষয় ও অধ্যায়",kw:"কাস্টম বিষয় অধ্যায় ম্যানেজ",body:"সেটিংস → সিলেবাস ব্যবস্থাপনা থেকে (লেভেল অনুযায়ী) বিষয়/অধ্যায় যোগ, সম্পাদনা বা সাজানো যেতে পারে। একাডেমিক লেভেল বদলালে আলাদা সিলেবাস সেট সক্রিয় হতে পারে; লেভেলভেদে অগ্রগতি আলাদা রাখা হয়।"},
    {id:"hm-overview",cat:"hm",title:"হোম ড্যাশবোর্ড",kw:"হোম ড্যাশবোর্ড অগ্রগতি এক্সপি স্ট্রিক",body:"হোম-এ থাকছে:\n• মোট ও বিষয়ভিত্তিক অগ্রগতি\n• এক্সপি ও লেভেল\n• স্ট্রিক\n• দৈনিক সুপারিশ\n• সাপ্তাহিক কার্যক্রম\n\nঅধ্যায় মার্ক ও ফোকাস সেশন অনুযায়ী ডেটা আপডেট হয়।"},
    {id:"fo-start",cat:"fo",title:"পোমোডোরো / ফোকাস শুরু",kw:"পোমোডোরো ফোকাস টাইমার",body:"১. নিচের ন্যাভ থেকে ফোকাস (🍅) চাপুন।\n২. প্রয়োজনে সেশন সেটিংস ঠিক করুন।\n৩. টাইমার চালু করুন।\n৪. পড়ার ইন্টারভাল শেষে বিরতি নিন বা পরবর্তী সেশন শুরু করুন।\n\nনোটিফিকেশন অনুমতি দিলে সেশন শেষে জানানো হয়।"},
    {id:"fo-stats",cat:"fo",title:"ফোকাস স্ট্যাট ও ব্যাকগ্রাউন্ড টাইমার",kw:"ফোকাস স্ট্যাট ইতিহাস নোটিফিকেশন",body:"ফোকাস সেশন আজকের পড়ার সময় ও সাপ্তাহিক ফোকাস মিনিটে যোগ হয়। ব্যাকগ্রাউন্ডে ব্রাউজারের নিয়ম অনুযায়ী টাইমার চলে; সেরা ফলাফলের জন্য অ্যাপ/ট্যাব খোলা রাখুন।"},
    {id:"sc-create",cat:"sc",title:"শিডিউল ও রুটিন তৈরি",kw:"শিডিউলার রুটিন ক্যালেন্ডার",body:"আরও → স্টাডি শিডিউলার খুলুন।\n\n• Today, Calendar, My Routines, Missed, Statistics ট্যাব ব্যবহার করুন।\n• রুটিন বা কুইক-অ্যাড সেশন তৈরি করুন; সিলেবাস থেকে অধ্যায় বেছে নিন।\n• মিসড সেশন থেকে পুনরায় সময় নির্ধারণ করুন।"},
    {id:"sc-notif",cat:"sc",title:"শিডিউলড নোটিফিকেশন",kw:"শিডিউলার নোটিফিকেশন রিমাইন্ডার",body:"আসন্ন সেশনের জন্য রিমাইন্ডার পেতে নোটিফিকেশন অনুমতি দিন। সেটিংস → নোটিফিকেশন থেকে পছন্দ নিয়ন্ত্রণ করুন। সার্ভার-ব্যাকড পুশ ডিপ্লয়মেন্ট অনুযায়ী কাজ করে।"},
    {id:"co-access",cat:"co",title:"কমিউনিটি ব্যবহার ও যোগদান",kw:"কমিউনিটি যোগ তৈরি আমন্ত্রণ কোড",body:"কমিউনিটি ট্যাব খুলুন। লগইন প্রয়োজন।\n\n• কমিউনিটি তৈরি করুন, আমন্ত্রণ কোডে যোগ দিন বা পাবলিক গ্রুপ খুঁজুন।\n• চ্যাট, সদস্য ও প্রগ্রেস শেয়ারিং দেখুন।\n• অন্য শিক্ষার্থীদের সম্মান করুন; পাসওয়ার্ড বা ব্যক্তিগত তথ্য শেয়ার করবেন না।"},
    {id:"co-sync",cat:"co",title:"অগ্রগতি সিঙ্ক",kw:"সিঙ্ক ক্লাউড কমিউনিটি",body:"লগইন অবস্থায় যোগ্য অগ্রগতি ক্লাউডে সিঙ্ক হতে পারে এবং কমিউনিটি ভিউতে দেখা যেতে পারে। অফলাইনে লোকাল টুল কাজ করে; অনলাইনে ফিরলে সিঙ্ক চালু হয়।"},
    {id:"se-theme",cat:"se",title:"থিম ও অ্যাপিয়ারেন্স",kw:"থিম ডার্ক লাইট",body:"আরও → সেটিংস → অ্যাপিয়ারেন্স থেকে থিম বেছে নিন। পছন্দ syllabusTheme-এ সংরক্ষিত হয়। অ্যানিমেশন তীব্রতা আলাদা সেটিং।"},
    {id:"se-lang",cat:"se",title:"ভাষা পরিবর্তন",kw:"ভাষা ইংরেজি বাংলা",body:"আরও শিট, সেটিংস বা ওয়েলকাম স্ক্রিন থেকে English / বাংলা বেছে নিন। ইন্টারফেস ও সহায়তা কেন্দ্র তৎক্ষণাৎ আপডেট হয়; পড়ার ডেটা অপরিবর্তিত থাকে।"},
    {id:"se-other",cat:"se",title:"লক্ষ্য, নোটিফিকেশন ও ডেটা",kw:"লক্ষ্য নোটিফিকেশন এক্সপোর্ট ইমপোর্ট",body:"সেটিংস থেকে দৈনিক/সাপ্তাহিক লক্ষ্য, নোটিফিকেশন পছন্দ, ডেটা এক্সপোর্ট-ইমপোর্ট, একাডেমিক লেভেল ও অ্যানিমেশন তীব্রতা নিয়ন্ত্রণ করা যায়।"},
    {id:"ac-profile",cat:"ac",title:"প্রোফাইল, লগইন ও লগআউট",kw:"প্রোফাইল অ্যাকাউন্ট লগইন লগআউট",body:"সেটিংস/অ্যাকাউন্ট সেকশন থেকে লগইন, অ্যাকাউন্ট তৈরি ও লগআউট করুন। অ্যাকাউন্ট মুছে ফেলার অপশন থাকলে তা অপরিবর্তনীয় — নিশ্চিত করে এগোবেন।"},
    {id:"tr-login",cat:"tr",title:"লগইন সমস্যা",kw:"লগইন সমস্যা পাসওয়ার্ড",body:"ইমেইল/পাসওয়ার্ড ও ইন্টারনেট চেক করুন। নতুন হলে অ্যাকাউন্ট তৈরি করুন। এক্সটেনশন ব্লক করলে অন্য ব্রাউজার চেষ্টা করুন।"},
    {id:"tr-sync",cat:"tr",title:"সিঙ্ক সমস্যা",kw:"সিঙ্ক অফলাইন",body:"লগইন ও অনলাইন নিশ্চিত করুন। রিফ্রেশ ব্যবহার করুন। অফলাইনে লোকাল টুল চলে; পরে সিঙ্ক হয়।"},
    {id:"tr-notif",cat:"tr",title:"নোটিফিকেশন সমস্যা",kw:"নোটিফিকেশন অনুমতি",body:"সিস্টেম ও ব্রাউজারে নোটিফিকেশন অনুমতি দিন। iOS-এ হোম স্ক্রিন অ্যাপ থেকে অনুমতি দিন। DND মোড চেক করুন।"},
    {id:"tr-timer",cat:"tr",title:"টাইমার সমস্যা",kw:"টাইমার পোমোডোরো",body:"মোবাইল ব্রাউজার ব্যাকগ্রাউন্ডে টাইমার থ্রোটল করতে পারে। নোটিফিকেশন চালু রাখুন। দীর্ঘ ব্যাকগ্রাউন্ডের পর সেশন রিস্টার্ট করুন।"},
    {id:"tr-theme",cat:"tr",title:"থিম সমস্যা",kw:"থিম কনট্রাস্ট",body:"সেটিংস থেকে থিম আবার বেছে নিন এবং পেজ পুরোপুরি রিলোড করুন।"},
    {id:"tr-install",cat:"tr",title:"ইনস্টল সমস্যা",kw:"ইনস্টল ব্যর্থ",body:"ইনস্টলেশন → সমস্যা সমাধান দেখুন। iOS-এ সাফারি ছাড়া ইনস্টল সীমিত।"}
  ];
  return L==="bn"?bn:en;
}

var HC_CATS=[
  {id:"gs",key:"hcCatGS"},
  {id:"in",key:"hcCatIN"},
  {id:"sy",key:"hcCatSY"},
  {id:"hm",key:"hcCatHM"},
  {id:"fo",key:"hcCatFO"},
  {id:"sc",key:"hcCatSC"},
  {id:"co",key:"hcCatCO"},
  {id:"se",key:"hcCatSE"},
  {id:"ac",key:"hcCatAC"},
  {id:"tr",key:"hcCatTR"}
];

function openHelpCenter(opts){
  opts=opts||{};
  var root=$("hcRoot");
  if(!root){
    root=document.createElement("div");root.id="hcRoot";root.setAttribute("role","dialog");root.setAttribute("aria-modal","true");
    document.body.appendChild(root);
    root.addEventListener("click",function(e){
      var t=e.target;
      if(t.id==="hcRoot"||t.classList.contains("hc-backdrop")){closeHelpCenter();return}
      var b=t.closest("button,a.hc-item");if(!b)return;
      var act=b.dataset.act;
      if(act==="close")closeHelpCenter();
      else if(act==="home"){hcState.view="home";hcState.article=null;hcState.cat=null;renderHelpCenter()}
      else if(act==="cat"){hcState.view="cat";hcState.cat=b.dataset.cat;hcState.article=null;renderHelpCenter()}
      else if(act==="article"){hcState.view="article";hcState.article=b.dataset.id;renderHelpCenter()}
      else if(act==="replay"){window.replayIntroduction()}
      else if(act==="lang"){setLang(b.dataset.l)}
    });
    root.addEventListener("input",function(e){
      if(e.target&&e.target.id==="hcSearch"){hcState.q=e.target.value;hcState.view=hcState.q.trim()?"search":"home";hcState.article=null;renderHelpCenter(true)}
    });
  }
  hcState={view:opts.view||"home",cat:opts.cat||null,article:opts.article||null,q:""};
  renderHelpCenter();
  root.classList.add("open");
  document.body.classList.add("hc-open");
}
function closeHelpCenter(){
  var root=$("hcRoot");if(root)root.classList.remove("open");
  document.body.classList.remove("hc-open");
}
var hcState={view:"home",cat:null,article:null,q:""};

function renderHelpCenter(keepFocus){
  var root=$("hcRoot");if(!root)return;
  var arts=helpArticles();
  var html='<div class="hc-backdrop"></div><div class="hc-panel">';
  html+='<header class="hc-head"><div class="hc-head-row"><button type="button" class="hc-iconbtn" data-act="close" aria-label="'+esc(T("helpClose"))+'">✕</button><h2>'+esc(T("helpTitle"))+'</h2><div class="hc-langs"><button type="button" data-act="lang" data-l="en" class="'+(lang==="en"?"on":"")+'">EN</button><button type="button" data-act="lang" data-l="bn" class="'+(lang==="bn"?"on":"")+'">বাং</button></div></div>';
  html+='<div class="hc-search-wrap"><input id="hcSearch" class="hc-search" type="search" placeholder="'+esc(T("helpSearch"))+'" value="'+esc(hcState.q||"")+'" autocomplete="off"></div></header>';
  html+='<div class="hc-body">';

  if(hcState.view==="article"&&hcState.article){
    var a=arts.filter(function(x){return x.id===hcState.article})[0];
    if(a){
      html+='<button type="button" class="hc-back" data-act="'+(hcState.cat?"cat":"home")+'"'+(hcState.cat?' data-cat="'+esc(hcState.cat)+'"':'')+'>← '+esc(T("back"))+'</button>';
      html+='<article class="hc-article"><h3>'+esc(a.title)+'</h3><div class="hc-content">'+esc(a.body).replace(/\n/g,"<br>")+'</div></article>';
    } else {hcState.view="home"}
  }

  if(hcState.view==="search"){
    var q=(hcState.q||"").trim().toLowerCase();
    var hits=arts.filter(function(x){
      return (x.title+" "+x.body+" "+(x.kw||"")).toLowerCase().indexOf(q)>-1;
    });
    html+='<div class="hc-list">';
    if(!hits.length)html+='<p class="hc-empty">'+esc(T("hcEmpty"))+'</p>';
    else hits.forEach(function(x){html+='<button type="button" class="hc-item" data-act="article" data-id="'+esc(x.id)+'"><b>'+esc(x.title)+'</b><small>'+esc(x.body.slice(0,100))+'…</small></button>'});
    html+='</div>';
  }

  if(hcState.view==="cat"&&hcState.cat){
    var list=arts.filter(function(x){return x.cat===hcState.cat});
    var catLabel=HC_CATS.filter(function(c){return c.id===hcState.cat})[0];
    html+='<button type="button" class="hc-back" data-act="home">← '+esc(T("back"))+'</button>';
    html+='<h3 class="hc-cat-title">'+esc(T(catLabel?catLabel.key:"helpFeatures"))+'</h3><div class="hc-list">';
    list.forEach(function(x){html+='<button type="button" class="hc-item" data-act="article" data-id="'+esc(x.id)+'"><b>'+esc(x.title)+'</b><small>'+esc(x.body.slice(0,90))+'…</small></button>'});
    html+='</div>';
  }

  if(hcState.view==="home"){
    html+='<div class="hc-quick">'+
      '<button type="button" class="hc-quickbtn" data-act="replay">🔄 '+esc(T("helpReplay"))+'</button>'+
    '</div>';
    html+='<div class="hc-cats">';
    HC_CATS.forEach(function(c){
      var count=arts.filter(function(x){return x.cat===c.id}).length;
      html+='<button type="button" class="hc-cat" data-act="cat" data-cat="'+c.id+'"><span>'+esc(T(c.key))+'</span><small>'+count+'</small></button>';
    });
    html+='</div>';
  }

  html+='</div></div>';
  root.innerHTML=html;
  if(keepFocus){var inp=$("hcSearch");if(inp){inp.focus();try{inp.setSelectionRange(inp.value.length,inp.value.length)}catch(e){}}}
}
window.openHelpCenter=openHelpCenter;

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
  uiWatch();
  if(q.get("tab")==="focus"&&typeof window.openPomodoro==="function")window.openPomodoro();
  new MutationObserver(maybeOnboard).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
  maybeOnboard();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
