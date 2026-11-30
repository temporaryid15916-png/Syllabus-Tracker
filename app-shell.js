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
var D={en:{home:"Home",syllabus:"Syllabus",focus:"Focus",community:"Community",more:"More",exams:"Exam Planner",todo:"To-Do",history:"History",insights:"Insights",notes:"Notes",revision:"Revision",reports:"Reports",settings:"Settings",language:"Language",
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
bn:{home:"হোম",syllabus:"সিলেবাস",focus:"ফোকাস",community:"কমিউনিটি",more:"আরও",exams:"পরীক্ষা পরিকল্পনা",todo:"করণীয়",history:"ইতিহাস",insights:"ইনসাইট",notes:"নোট",revision:"রিভিশন",reports:"রিপোর্ট",settings:"সেটিংস",language:"ভাষা",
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
function applyLang(){
  document.documentElement.setAttribute("lang",lang==="bn"?"bn":"en");
  [].forEach.call(document.querySelectorAll(".tab[data-tab] .tab-lbl"),function(el){var k=el.parentNode.dataset.tab;if(D.en[k])el.textContent=T(k)});
  buildNav();buildMore();renderOff();renderCards(true);
}
function setLang(l){lang=l==="bn"?"bn":"en";try{LS.setItem("syllabusLang",lang)}catch(e){}applyLang()}
window.setAppLanguage=setLang;

/* ---------- navigation ---------- */
var SECOND=["exams","todo","history","insights","notes","revision","reports","settings"];
var ICO={exams:"🎯",todo:"✅",history:"📊",insights:"💡",notes:"📝",revision:"🔄",reports:"📈",settings:"⚙️"};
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
function GS(){var x=rd(GK,{});if(!x||typeof x!=="object"||Array.isArray(x))x={};x.completions=x.completions&&typeof x.completions==="object"?x.completions:{};x.goalDays=x.goalDays&&typeof x.goalDays==="object"?x.goalDays:{};return x}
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
  var B=g("BOOKS")||{},prog=g("progress")||{},ex=g("exams")||[],last=g("last"),foc=rd("syllabusFocusSubjects",[]),td=tdy(),tdD=PLD(td),ek={};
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
  box.innerHTML=h;box._r=R;
  if(!box._bound){box._bound=1;box.addEventListener("click",function(e){var b=e.target.closest("button[data-o],button[data-f]");if(!b)return;var i=b.dataset.o!=null?b.dataset.o:b.dataset.f,r=box._r[i];if(r)window.shellOpenChapter(r.b,r.c,b.dataset.f!=null)})}
}
function scheduleCards(){if(pend)return;pend=requestAnimationFrame(function(){pend=0;renderCards(false)})}

/* ---------- onboarding (new users only) ---------- */
var OK="syllabusOnboardingV1";
function hasData(){
  var p=rd("syllabusTracker",{}),h=rd("pomodoroDailyHistory",{}),e=rd("studentExamPlanner",[]);
  return Object.keys(p||{}).length||Object.keys(h||{}).length||(e&&e.length)||LS.getItem("syllabusUserName")||LS.getItem("dailyStudyGoal")||LS.getItem("syllabusLastChapter")||rd("syllabusTodos",[]).length||LS.getItem("syllabusNotes");
}
function maybeOnboard(){
  if(rd(OK,null)||$("obOverlay"))return;
  if(hasData()){wr(OK,{done:true,existing:true,at:Date.now()});return}
  var de=document.documentElement;if(de.classList.contains("auth-gate")||de.classList.contains("app-locked"))return;
  runOnboarding();
}
function runOnboarding(){
  var B=g("BOOKS")||{},names=Object.keys(B),total=names.reduce(function(a,b){return a+B[b].length},0),step=0,sel=[],goal=null,nm="",ov=document.createElement("div");
  ov.id="obOverlay";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");document.body.appendChild(ov);
  function finish(skipped){
    if(nm&&!LS.getItem("syllabusUserName"))try{LS.setItem("syllabusUserName",nm)}catch(e){}
    if(sel.length)wr("syllabusFocusSubjects",sel);
    if(goal){try{LS.setItem("dailyStudyGoal",String(goal))}catch(e){}try{(0,eval)("goal="+goal)}catch(e){}}
    wr(OK,{done:true,skipped:!!skipped,at:Date.now()});ov.remove();go("home");
    try{if(typeof window.updateDashboard==="function")window.updateDashboard()}catch(e){}
  }
  function draw(){
    var h='<div class="ob"><div class="ob-dots">'+[0,1,2,3,4].map(function(i){return'<i class="'+(i<=step?"on":"")+'"></i>'}).join("")+'</div>';
    if(step===0)h+='<h2>👋 '+esc(T("obWelcome"))+'</h2><p>'+esc(T("obWelcomeP"))+'</p><input id="obName" maxlength="32" placeholder="'+esc(T("obName"))+'" value="'+esc(nm)+'">';
    if(step===1)h+='<h2>'+esc(T("obSubj"))+'</h2><p>'+esc(T("obSubjP"))+'</p><div class="ob-opts">'+names.map(function(b,i){return'<button type="button" data-s="'+i+'" class="'+(sel.indexOf(b)>-1?"on":"")+'">'+esc((g("ICONS")||{})[b]||"")+" "+esc(b)+'</button>'}).join("")+'</div>';
    if(step===2)h+='<h2>📚 '+esc(T("obLoad"))+'</h2><p>'+esc(T("obLoadP").replace("%b",names.length).replace("%c",total))+'</p>';
    if(step===3)h+='<h2>🎯 '+esc(T("obGoal"))+'</h2><p>'+esc(T("obGoalP"))+'</p><div class="ob-opts">'+[60,120,180,240].map(function(m){return'<button type="button" data-g="'+m+'" class="'+(goal===m?"on":"")+'">'+m+' '+esc(T("min"))+'</button>'}).join("")+'</div>';
    if(step===4)h+='<h2>🎉 '+esc(T("obDone"))+'</h2><p>'+esc(T("obDoneP"))+'</p>';
    h+='<div class="ob-foot"><button type="button" class="btn" data-a="'+(step?"back":"skipall")+'">'+esc(T(step?"back":"skipAll"))+'</button><span>'+(step>0&&step<4?'<button type="button" class="btn" data-a="skip">'+esc(T("skip"))+'</button> ':"")+'<button type="button" class="btn primary" data-a="next">'+esc(T(step===4?"finish":"next"))+'</button></span></div>'+
     '<div class="mlang" style="display:flex;gap:8px;justify-content:center;margin-top:14px"><button type="button" class="mini" data-l="en">English</button><button type="button" class="mini" data-l="bn">বাংলা</button></div></div>';
    ov.innerHTML=h;
  }
  ov.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var n=$("obName");if(n)nm=n.value.trim().slice(0,32);
    if(b.dataset.l){setLang(b.dataset.l);draw();return}
    if(b.dataset.s!=null){var s=names[b.dataset.s],i=sel.indexOf(s);i>-1?sel.splice(i,1):sel.push(s);draw();return}
    if(b.dataset.g){goal=Number(b.dataset.g);draw();return}
    var a=b.dataset.a;if(a==="skipall")return finish(true);if(a==="back"){step--;draw()}
    if(a==="skip"){if(step===1)sel=[];if(step===3)goal=null;step++;draw()}
    if(a==="next"){if(step===4)return finish(false);step++;draw()}});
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
  window.addEventListener("storage",function(e){if(e.key&&/^(syllabusTracker|pomodoroDailyHistory|syllabusGamificationV1)$/.test(e.key))scheduleCards()});
  var q=new URLSearchParams(location.search),start=LS.getItem("syllabusNavTab")||"home";
  if(start!=="home"&&!$(start+"Panel"))start="home";
  try{window.history.replaceState({shellTab:start},"")}catch(e){}
  cur="";go(start);
  applyLang();
  if(q.get("tab")==="focus"&&typeof window.openPomodoro==="function")window.openPomodoro();
  new MutationObserver(maybeOnboard).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
  maybeOnboard();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
