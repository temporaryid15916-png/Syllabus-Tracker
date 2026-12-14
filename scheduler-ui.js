/* Smart Study Scheduler — interface (Today / Calendar / My Routines / Missed / Statistics), bilingual. Depends on scheduler-core.js */
(function(){"use strict";
var C=window.SchedCore;if(!C)return;var S=function(){return C.S},$=function(i){return document.getElementById(i)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
var D={en:{title:"Study Scheduler",today:"Today",calendar:"Calendar",routines:"My Routines",missed:"Missed",stats:"Statistics",add:"+ Routine",quick:"⚡ Quick add",notif:"🔔 Notifications",
 synced:"Synced",syncing:"Syncing…",pending:"Waiting to sync",offline:"Offline — changes are queued",local:"Not signed in — saved on this device only",error:"Sync problem",
 noToday:"Nothing planned for today",noTodayP:"Create a routine or quick-add a session to build your day.",upNext:"Up next & in progress",doneT:"Completed today",otherT:"Skipped / missed / moved",
 planned:"Planned",actual:"Actual",completed:"Completed",missedL:"Missed",resched:"Rescheduled",skipped:"Skipped",
 st_scheduled:"Scheduled",st_upcoming:"Upcoming",st_in_progress:"In progress",st_completed:"Completed",st_missed:"Missed",st_rescheduled:"Rescheduled",st_skipped:"Skipped",
 start:"▶ Start studying",openPomo:"▶ Open timer",finish:"Finish…",done:"✓ Done",skip:"Skip",edit:"Edit",move:"Reschedule",del:"Delete",min:"min",hr:"h",
 copyY:"Copy yesterday",save:"Save",cancel:"Cancel",close:"Close",name:"Routine name",mode:"Schedule type",single:"Single day",range:"Multiple days",recurring:"Recurring",
 startD:"Start date",endD:"End date",noEnd:"No end (60-day rolling)",weekdays:"Weekdays",every:"Repeat every",weeks:"week(s)",slots:"Study sessions",addSlot:"+ Add session",subject:"Subject / book",chapter:"Chapter",time:"Start time",dur:"Duration (min)",brk:"Break (min)",
 early:"Early reminder",earlyOff:"None",atStart:"Remind at start",atMissed:"Missed reminder",atDone:"Completion reminder",notes:"Notes",active:"Active",paused:"Paused",pause:"Pause",resume:"Resume",dup:"Duplicate",
 chDone:"✓ Chapter already completed — scheduling as revision.",conf:"⚠ Time overlaps with another session",confOk:"I understand, allow overlaps",selectBook:"Select subject",selectCh:"Select chapter",
 scope:"Apply change to",sOne:"This occurrence only",sFuture:"This and future occurrences",sAll:"Entire recurring schedule",
 recoverNext:"Reschedule to next free time",pick:"Pick date & time",keep:"Keep as missed",markDone:"Mark completed",kept:"Kept as missed",noMissed:"No missed sessions 🎉",olderM:"Older than recovery window",
 confirmMove:"Confirm new time",newTime:"New date & time",free:"Suggested free time",allowOv:"Allow overlap",none:"None",
 actualMin:"Actual study minutes (confirm or edit)",contStudy:"Continue studying",stopSave:"Stop & save actual time",remain:"Reschedule remaining time",finishT:"Finish routine session",measured:"Measured by Pomodoro",goal:"Goal",
 search:"Search routines…",all:"All",tpl:"Templates",useTpl:"Use",saveTpl:"Save as template",empty:"No routines yet",emptyP:"Create your first routine — single day, a date range, or recurring.",
 week:"Week",month:"Month",day:"Day",
 totPlan:"Total planned",totAct:"Actual study",dayPct:"Today completion",wkPct:"This week",moPct:"This month",bySubj:"Subject-wise study time",pva:"Planned vs actual (7 days)",cons:"Weekly consistency",statNote:"Routine statistics only — separate from syllabus chapter progress.",
 todayRoutine:"Today's Routine",open:"Open",nextUp:"Next",allDone:"All sessions done 🎉",none2:"No sessions today",
 pushH:"Notification status",perm:"Browser permission",swS:"Service worker",subS:"This device subscription",srvS:"Server record",cfgS:"Push configured",enable:"Enable notifications",disable:"Disable",test:"Send test",revalidate:"Re-check",dailySum:"Daily summary",dailyAt:"Summary time",recov:"Recovery window (hours)",earlyDef:"Default early reminder (min)",
 yes:"Yes",no:"No",granted:"Granted",denied:"Blocked",default:"Not asked",unsupported:"Unsupported",notCfg:"Not configured — add VAPID public key in scheduler-config.js",needLogin:"Sign in first (Settings)",iosHint:"On iPhone/iPad, install the app to the Home Screen first (Share → Add to Home Screen).",
 saved:"Saved — syncing…",moved:"Rescheduled",delConf:"Delete?",delRoutine:"Delete this routine and its future sessions? Completed sessions are kept.",delSess:"Delete this session?",sessDone:"Session completed 🎉",started:"Session linked to Pomodoro — press Start in the timer.",busy:"Finish or reset the running Pomodoro first.",otherAct:"Another routine session is active.",
 vName:"Enter a routine name",vSlots:"Add at least one valid session (subject, chapter, time)",vDate:"Check the dates",vPast:"Start date cannot be in the past",vRange:"Range is limited to 90 days",
 pomoBar:"Routine session",prev:"‹",next:"›",todayBtn:"Today",sun:"Sun,Mon,Tue,Wed,Thu,Fri,Sat",weekShort:"S,M,T,W,T,F,S",ack:"OK"},
bn:{title:"স্টাডি শিডিউলার",today:"আজ",calendar:"ক্যালেন্ডার",routines:"আমার রুটিন",missed:"মিসড",stats:"পরিসংখ্যান",add:"+ রুটিন",quick:"⚡ দ্রুত যোগ",notif:"🔔 নোটিফিকেশন",
 synced:"সিঙ্ক হয়েছে",syncing:"সিঙ্ক হচ্ছে…",pending:"সিঙ্কের অপেক্ষায়",offline:"অফলাইন — পরিবর্তন জমা থাকছে",local:"লগইন নেই — শুধু এই ডিভাইসে সংরক্ষিত",error:"সিঙ্কে সমস্যা",
 noToday:"আজ কিছু পরিকল্পনা নেই",noTodayP:"রুটিন বানান বা দ্রুত একটি সেশন যোগ করুন।",upNext:"আসন্ন ও চলমান",doneT:"আজ সম্পন্ন",otherT:"বাদ / মিসড / সরানো",
 planned:"পরিকল্পিত",actual:"প্রকৃত",completed:"সম্পন্ন",missedL:"মিসড",resched:"পুনঃনির্ধারিত",skipped:"বাদ",
 st_scheduled:"নির্ধারিত",st_upcoming:"আসন্ন",st_in_progress:"চলছে",st_completed:"সম্পন্ন",st_missed:"মিসড",st_rescheduled:"পুনঃনির্ধারিত",st_skipped:"বাদ",
 start:"▶ পড়া শুরু করুন",openPomo:"▶ টাইমার খুলুন",finish:"শেষ করুন…",done:"✓ সম্পন্ন",skip:"বাদ দিন",edit:"সম্পাদনা",move:"সময় বদলান",del:"মুছুন",min:"মি.",hr:"ঘ.",
 copyY:"গতকালের কপি",save:"সংরক্ষণ",cancel:"বাতিল",close:"বন্ধ",name:"রুটিনের নাম",mode:"শিডিউলের ধরন",single:"একদিন",range:"একাধিক দিন",recurring:"পুনরাবৃত্ত",
 startD:"শুরুর তারিখ",endD:"শেষের তারিখ",noEnd:"শেষ নেই (৬০ দিনের রোলিং)",weekdays:"সপ্তাহের দিন",every:"প্রতি",weeks:"সপ্তাহ পরপর",slots:"পড়ার সেশন",addSlot:"+ সেশন যোগ",subject:"বিষয় / বই",chapter:"অধ্যায়",time:"শুরুর সময়",dur:"সময়কাল (মিনিট)",brk:"বিরতি (মিনিট)",
 early:"আগাম রিমাইন্ডার",earlyOff:"নেই",atStart:"শুরুর সময়ে রিমাইন্ডার",atMissed:"মিসড রিমাইন্ডার",atDone:"সমাপ্তির রিমাইন্ডার",notes:"নোট",active:"সক্রিয়",paused:"স্থগিত",pause:"স্থগিত করুন",resume:"চালু করুন",dup:"ডুপ্লিকেট",
 chDone:"✓ অধ্যায়টি আগেই সম্পন্ন — রিভিশন হিসেবে শিডিউল হচ্ছে।",conf:"⚠ অন্য সেশনের সাথে সময় মিলে গেছে",confOk:"বুঝেছি, ওভারল্যাপ অনুমতি দিন",selectBook:"বিষয় নির্বাচন",selectCh:"অধ্যায় নির্বাচন",
 scope:"পরিবর্তন প্রযোজ্য হবে",sOne:"শুধু এই দিনের জন্য",sFuture:"এটি ও পরবর্তী সব",sAll:"পুরো পুনরাবৃত্ত শিডিউল",
 recoverNext:"পরবর্তী ফাঁকা সময়ে নিন",pick:"তারিখ ও সময় বাছুন",keep:"মিসড হিসেবেই রাখুন",markDone:"সম্পন্ন করুন",kept:"মিসড হিসেবে রাখা",noMissed:"কোনো মিসড সেশন নেই 🎉",olderM:"রিকভারি সময়ের পুরোনো",
 confirmMove:"নতুন সময় নিশ্চিত করুন",newTime:"নতুন তারিখ ও সময়",free:"প্রস্তাবিত ফাঁকা সময়",allowOv:"ওভারল্যাপ অনুমতি দিন",none:"নেই",
 actualMin:"প্রকৃত পড়ার মিনিট (নিশ্চিত বা সম্পাদনা করুন)",contStudy:"পড়া চালিয়ে যান",stopSave:"থামান ও প্রকৃত সময় সংরক্ষণ",remain:"বাকি সময় পুনঃনির্ধারণ",finishT:"রুটিন সেশন শেষ",measured:"পোমোডোরোতে মাপা",goal:"লক্ষ্য",
 search:"রুটিন খুঁজুন…",all:"সব",tpl:"টেমপ্লেট",useTpl:"ব্যবহার",saveTpl:"টেমপ্লেট হিসেবে রাখুন",empty:"এখনো কোনো রুটিন নেই",emptyP:"প্রথম রুটিন বানান — একদিন, তারিখের পরিসর বা পুনরাবৃত্ত।",
 week:"সপ্তাহ",month:"মাস",day:"দিন",
 totPlan:"মোট পরিকল্পিত",totAct:"প্রকৃত পড়া",dayPct:"আজকের সম্পন্ন",wkPct:"এই সপ্তাহ",moPct:"এই মাস",bySubj:"বিষয়ভিত্তিক পড়ার সময়",pva:"পরিকল্পিত বনাম প্রকৃত (৭ দিন)",cons:"সাপ্তাহিক ধারাবাহিকতা",statNote:"শুধু রুটিনের পরিসংখ্যান — সিলেবাসের অধ্যায় অগ্রগতি থেকে আলাদা।",
 todayRoutine:"আজকের রুটিন",open:"খুলুন",nextUp:"পরবর্তী",allDone:"সব সেশন সম্পন্ন 🎉",none2:"আজ কোনো সেশন নেই",
 pushH:"নোটিফিকেশনের অবস্থা",perm:"ব্রাউজার অনুমতি",swS:"সার্ভিস ওয়ার্কার",subS:"এই ডিভাইসের সাবস্ক্রিপশন",srvS:"সার্ভার রেকর্ড",cfgS:"পুশ কনফিগার",enable:"নোটিফিকেশন চালু করুন",disable:"বন্ধ করুন",test:"টেস্ট পাঠান",revalidate:"আবার যাচাই",dailySum:"দৈনিক সারসংক্ষেপ",dailyAt:"সারসংক্ষেপের সময়",recov:"রিকভারি সময় (ঘণ্টা)",earlyDef:"ডিফল্ট আগাম রিমাইন্ডার (মি.)",
 yes:"হ্যাঁ",no:"না",granted:"অনুমোদিত",denied:"ব্লক করা",default:"জিজ্ঞাসা করা হয়নি",unsupported:"সমর্থিত নয়",notCfg:"কনফিগার করা নেই — scheduler-config.js এ VAPID পাবলিক কী দিন",needLogin:"আগে লগইন করুন (সেটিংস)",iosHint:"আইফোন/আইপ্যাডে আগে অ্যাপটি Home Screen-এ ইনস্টল করুন (Share → Add to Home Screen)।",
 saved:"সংরক্ষিত — সিঙ্ক হচ্ছে…",moved:"সময় বদলানো হয়েছে",delConf:"মুছবেন?",delRoutine:"এই রুটিন ও ভবিষ্যৎ সেশন মুছবেন? সম্পন্ন সেশন থাকবে।",delSess:"সেশনটি মুছবেন?",sessDone:"সেশন সম্পন্ন 🎉",started:"সেশন পোমোডোরোর সাথে যুক্ত — টাইমারে Start চাপুন।",busy:"চলমান পোমোডোরো আগে শেষ বা রিসেট করুন।",otherAct:"অন্য একটি রুটিন সেশন চলছে।",
 vName:"রুটিনের নাম দিন",vSlots:"কমপক্ষে একটি বৈধ সেশন দিন (বিষয়, অধ্যায়, সময়)",vDate:"তারিখ যাচাই করুন",vPast:"শুরুর তারিখ অতীতে হতে পারবে না",vRange:"পরিসর সর্বোচ্চ ৯০ দিন",
 pomoBar:"রুটিন সেশন",prev:"‹",next:"›",todayBtn:"আজ",sun:"রবি,সোম,মঙ্গল,বুধ,বৃহ,শুক্র,শনি",weekShort:"র,সো,ম,বু,বৃ,শু,শ",ack:"ঠিক আছে"}};
function bn(){return document.documentElement.lang==="bn"}
function t(k){var L=D[bn()?"bn":"en"];return L[k]!=null?L[k]:(D.en[k]!=null?D.en[k]:k)}
function digits(s){if(!bn())return String(s);return String(s).replace(/\d/g,function(d){return"০১২৩৪৫৬৭৮৯"[d]})}
var PAL=["#8b5cf6","#6366f1","#10b981","#14b8a6","#f59e0b","#f97316","#22c55e","#ec4899"];
function color(b){var i=Object.keys(C.BOOKS()).indexOf(b);return PAL[(i<0?0:i)%PAL.length]}
function icon(b){var I=window.ICONS||{};try{I=(0,eval)("typeof ICONS!=='undefined'?ICONS:{}")}catch(e){}return I[b]||"📘"}
function hm(min){min=Math.round(min);return min>=60?digits(Math.floor(min/60))+t("hr")+(min%60?" "+digits(min%60)+t("min"):""):digits(min)+t("min")}
function fmtT(tm){var a=tm.split(":"),h=+a[0],ap=h>=12?"PM":"AM";h=h%12||12;return digits(h+":"+a[1])+" "+(bn()?(ap==="AM"?"পূর্বাহ্ণ":"অপরাহ্ণ"):ap)}
function endT(s){return C.msToParts(s.end_ms).time}
var MN=["January","February","March","April","May","June","July","August","September","October","November","December"],MB=["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"];
function fmtD(k,short){var a=k.split("-"),m=(bn()?MB:MN)[+a[1]-1];return digits(+a[2])+" "+(short?m.slice(0,3):m)}
function dn(k){return t("sun").split(",")[C.dow(k)]}
var V={tab:"today",cal:{view:"month",ref:C.todayKey(),sel:C.todayKey()},q:"",rf:"all"};
var root=null;
/* ---------- modal ---------- */
var modal=null,mState=null;
function openModal(html,onMount){
  if(!modal){modal=document.createElement("div");modal.id="schedModal";modal.className="modal";modal.setAttribute("role","dialog");modal.setAttribute("aria-modal","true");modal.style.zIndex="9600";document.body.appendChild(modal);
    modal.addEventListener("click",function(e){if(e.target===modal&&!modal.dataset.sticky)closeModal()})}
  modal.innerHTML='<div class="card modalbox sc-mbox">'+html+'</div>';modal.classList.add("show");if(onMount)onMount(modal);
}
function closeModal(){if(modal){modal.classList.remove("show");modal.innerHTML="";delete modal.dataset.sticky}mState=null}
function toast(m){try{window.toast(m)}catch(e){}}
function confirmBox(msg,yes,cb,danger){openModal('<h3>'+esc(t("delConf"))+'</h3><p class="sub">'+esc(msg)+'</p><div class="modal-actions"><button class="btn" data-m="x">'+t("cancel")+'</button><button class="btn '+(danger?"danger":"primary")+'" data-m="ok">'+esc(yes)+'</button></div>');
  modal.onclick=function(e){var b=e.target.closest("[data-m]");if(!b){if(e.target===modal)closeModal();return}if(b.dataset.m==="ok"){closeModal();cb()}else closeModal()}}
/* ---------- chips ---------- */
function stChip(s){var d=C.dispStatus(s);return'<span class="sc-chip st-'+d+'">'+esc(t("st_"+d))+'</span>'}
/* ---------- session card ---------- */
function sessCard(s,o){
  o=o||{};var open=s.status==="scheduled"||s.status==="in_progress"||s.status==="missed",ac=C.activeRec(),isAct=ac&&ac.sid===s.id,act=Math.round((s.actual_sec||0)/60+(isAct?C.measured()/60:0));
  var warn=C.chState(s.book,s.ch)==="complete"?'<span class="sc-chip sc-rev">↻ '+esc(bn()?"রিভিশন":"Revision")+'</span>':"";
  return'<div class="sc-sess card" draggable="'+(s.status==="scheduled"?"true":"false")+'" data-sid="'+s.id+'" style="--sc:'+color(s.book)+'"><div class="sc-time"><b>'+esc(fmtT(s.time))+'</b><small>'+esc(endT(s)?fmtT(endT(s)):"")+'</small></div>'+
  '<div class="sc-body"><div class="sc-row"><strong>'+icon(s.book)+" "+esc(s.book)+'</strong>'+stChip(s)+warn+'</div><div class="sc-ch">'+esc(s.ch_name||C.chName(s.book,s.ch))+'</div>'+
  '<div class="sc-meta">'+hm(s.dur)+(s.brk?" · ☕ "+hm(s.brk):"")+(act?" · "+esc(t("actual"))+" "+hm(act):"")+(o.showDate?" · "+esc(fmtD(s.date,1)):"")+'</div>'+
  '<div class="sc-acts">'+(s.status==="in_progress"?'<button class="btn primary sc-btn pri" data-a="start">'+t("openPomo")+'</button><button class="btn" data-a="finish">'+t("finish")+'</button>':
   (s.status==="scheduled"||s.status==="missed")?'<button class="btn primary sc-btn pri" data-a="start">'+t("start")+'</button><button class="btn" data-a="done">'+t("done")+'</button>':"")+
  (open?'<button class="btn" data-a="move">'+t("move")+'</button><button class="btn" data-a="edit">'+t("edit")+'</button>':"")+(s.status==="scheduled"?'<button class="btn" data-a="skip">'+t("skip")+'</button>':"")+'<button class="btn" data-a="del" aria-label="'+esc(t("del"))+'">🗑</button></div></div></div>';
}
/* ---------- views ---------- */
function daySessions(d){return C.allSessions().filter(function(s){return s.date===d}).sort(function(a,b){return a.start_ms-b.start_ms})}
function ring(p,label){return'<div class="sc-ring" style="--p:'+p+'"><b>'+digits(p)+'%</b><small>'+esc(label)+'</small></div>'}
function sums(list){var pl=0,ac=0,dn=0,tot=0;list.forEach(function(s){if(s.status==="rescheduled"||s.status==="skipped")return;tot++;pl+=s.dur;ac+=(s.actual_sec||0)/60;if(s.status==="completed")dn++});return{pl:pl,ac:ac,dn:dn,tot:tot,pct:tot?Math.round(dn/tot*100):0}}
function viewToday(){
  var d=C.todayKey(),L=daySessions(d),m=sums(L),open=L.filter(function(s){return s.status==="scheduled"||s.status==="in_progress"}),dn=L.filter(function(s){return s.status==="completed"}),ot=L.filter(function(s){return["missed","skipped","rescheduled"].indexOf(s.status)>-1});
  var h='<div class="sc-hero card"><div class="sc-hero-l">'+ring(m.pct,t("today"))+'</div><div class="sc-hero-r"><div class="sc-big">'+digits(m.dn)+'/'+digits(m.tot)+'</div><div class="sub">'+esc(t("completed"))+'</div><div class="sc-kv"><span>'+esc(t("planned"))+'</span><b>'+hm(m.pl)+'</b></div><div class="sc-kv"><span>'+esc(t("actual"))+'</span><b>'+hm(m.ac)+'</b></div><div class="sc-bar"><i style="width:'+m.pct+'%"></i></div></div></div>'+
   '<div class="sc-tools"><button class="btn" data-g="quick">'+t("quick")+'</button><button class="btn" data-g="copyY">'+t("copyY")+'</button></div>';
  if(!L.length)h+='<div class="sc-empty card"><div style="font-size:38px">🗓️</div><h3>'+esc(t("noToday"))+'</h3><p class="sub">'+esc(t("noTodayP"))+'</p><button class="btn primary" data-g="new">'+t("add")+'</button></div>';
  if(open.length)h+='<h4 class="sc-h">'+esc(t("upNext"))+'</h4>'+open.map(function(s){return sessCard(s)}).join("");
  if(dn.length)h+='<h4 class="sc-h">'+esc(t("doneT"))+'</h4>'+dn.map(function(s){return sessCard(s)}).join("");
  if(ot.length)h+='<h4 class="sc-h">'+esc(t("otherT"))+'</h4>'+ot.map(function(s){return sessCard(s)}).join("");
  return h;
}
function calNav(){var r=V.cal.ref,v=V.cal.view,lab;
  if(v==="month"){var a=r.split("-");lab=(bn()?MB:MN)[+a[1]-1]+" "+digits(a[0])}else if(v==="week"){var m=C.mondayOf(r);lab=fmtD(m,1)+" – "+fmtD(C.addDays(m,6),1)}else lab=fmtD(r)+", "+dn(r);
  return'<div class="sc-calnav"><div class="sc-seg">'+["month","week","day"].map(function(x){return'<button class="'+(v===x?"on":"")+'" data-cv="'+x+'">'+t(x)+'</button>'}).join("")+'</div><div class="sc-navb"><button class="btn" data-cn="-1" aria-label="prev">‹</button><b>'+esc(lab)+'</b><button class="btn" data-cn="1" aria-label="next">›</button><button class="btn" data-cn="0">'+t("todayBtn")+'</button></div></div>'}
function dots(d){var L=daySessions(d).filter(function(s){return s.status!=="rescheduled"});if(!L.length)return"";var h=L.slice(0,3).map(function(s){return'<i style="background:'+color(s.book)+';opacity:'+(s.status==="completed"?1:s.status==="missed"?.35:.75)+'"></i>'}).join("");return'<span class="sc-dots">'+h+(L.length>3?'<em>+'+digits(L.length-3)+'</em>':"")+'</span>'}
function viewCal(){
  var h=calNav(),v=V.cal.view,today=C.todayKey(),sel=V.cal.sel;
  if(v==="month"){var a=V.cal.ref.split("-"),first=a[0]+"-"+a[1]+"-01",start=C.addDays(first,-C.dow(first)),cells="";
    for(var i=0;i<42;i++){var d=C.addDays(start,i),inM=d.slice(0,7)===first.slice(0,7);cells+='<button class="sc-cell'+(inM?"":" off")+(d===today?" today":"")+(d===sel?" sel":"")+'" data-day="'+d+'"><span>'+digits(+d.slice(8))+'</span>'+dots(d)+'</button>'}
    h+='<div class="sc-month"><div class="sc-wk">'+t("sun").split(",").map(function(x){return"<span>"+esc(x)+"</span>"}).join("")+'</div><div class="sc-grid">'+cells+'</div></div>';
    h+='<h4 class="sc-h">'+esc(fmtD(sel))+' · '+esc(dn(sel))+'</h4>'+agenda(sel);
  }else if(v==="week"){var m=C.mondayOf(V.cal.ref);h+='<div class="sc-week">';for(var j=0;j<7;j++){var dd=C.addDays(m,j),L=daySessions(dd).filter(function(s){return s.status!=="rescheduled"});h+='<div class="sc-wcol'+(dd===today?" today":"")+'" data-dropday="'+dd+'"><div class="sc-wh"><b>'+esc(dn(dd))+'</b><span>'+digits(+dd.slice(8))+'</span></div>'+(L.length?L.map(function(s){return'<div class="sc-mini" draggable="'+(s.status==="scheduled")+'" data-sid="'+s.id+'" style="--sc:'+color(s.book)+'"><b>'+esc(fmtT(s.time))+'</b> '+esc(s.book)+'<br><small>'+esc(s.ch_name)+'</small></div>'}).join(""):'<div class="sc-none">—</div>')+'</div>'}h+='</div>'}
  else h+=agenda(V.cal.ref);
  return h;
}
function agenda(d){var L=daySessions(d);return L.length?L.map(function(s){return sessCard(s)}).join(""):'<div class="sc-empty card"><p class="sub">'+esc(t("none2"))+'</p><button class="btn" data-g="quick" data-d="'+d+'">'+t("quick")+'</button></div>'}
function rModeLab(r){return t(r.mode)}
function routineCard(r){
  var L=C.sessionsOf(r.id),dn=L.filter(function(s){return s.status==="completed"}).length,rg=r.mode==="recurring"?(r.weekdays&&r.weekdays.length&&r.weekdays.length<7?r.weekdays.map(function(x){return t("sun").split(",")[x]}).join(" "):(bn()?"প্রতিদিন":"Daily")):fmtD(r.start,1)+(r.end&&r.end!==r.start?" → "+fmtD(r.end,1):"");
  return'<div class="card sc-rcard" data-rid="'+r.id+'"><div class="sc-row"><strong>'+esc(r.name)+'</strong><span class="sc-chip '+(r.status==="active"?"st-completed":"st-skipped")+'">'+esc(t(r.status==="active"?"active":"paused"))+'</span><span class="sc-chip">'+esc(rModeLab(r))+'</span></div><div class="sc-meta">'+esc(rg)+' · '+digits(r.slots.length)+' '+esc(t("slots").toLowerCase())+' · '+digits(dn)+'/'+digits(L.length)+' '+esc(t("completed").toLowerCase())+'</div>'+
  '<div class="sc-slots">'+r.slots.slice(0,4).map(function(s){return'<span style="--sc:'+color(s.book)+'">'+esc(fmtT(s.time))+' · '+esc(s.book)+'</span>'}).join("")+'</div>'+
  '<div class="sc-acts"><button class="btn" data-ra="edit">'+t("edit")+'</button><button class="btn" data-ra="toggle">'+t(r.status==="active"?"pause":"resume")+'</button><button class="btn" data-ra="dup">'+t("dup")+'</button><button class="btn" data-ra="tpl">'+t("saveTpl")+'</button><button class="btn" data-ra="del">🗑</button></div></div>'}
function routineList(){var q=V.q.toLowerCase(),f=V.rf,L=Object.keys(S().routines).map(function(k){return S().routines[k]}).filter(function(r){return(!q||(r.name+" "+r.slots.map(function(s){return s.book+" "+C.chName(s.book,s.ch)}).join(" ")).toLowerCase().indexOf(q)>-1)&&(f==="all"||f===r.status||f===r.mode)});
  return L.length?L.map(routineCard).join(""):'<div class="sc-empty card"><div style="font-size:38px">🧭</div><h3>'+esc(t("empty"))+'</h3><p class="sub">'+esc(t("emptyP"))+'</p></div>'}
var TPL=[{n:"Early bird",s:[["06:00",90],["08:00",60]],nb:"ভোরের পাখি"},{n:"Evening revision",s:[["19:00",60],["21:00",45]],nb:"সন্ধ্যার রিভিশন"},{n:"Weekend marathon",s:[["09:00",90],["11:00",90],["15:00",90]],nb:"সাপ্তাহিক ম্যারাথন"}];
function viewRoutines(){
  return'<div class="sc-tools"><input id="scQ" class="input" placeholder="'+esc(t("search"))+'" value="'+esc(V.q)+'"><select id="scF" class="input" style="max-width:150px">'+["all","active","paused","single","range","recurring"].map(function(x){return'<option value="'+x+'"'+(V.rf===x?" selected":"")+'>'+esc(x==="all"?t("all"):t(x==="active"?"active":x==="paused"?"paused":x))+'</option>'}).join("")+'</select><button class="btn" data-g="tpls">'+t("tpl")+'</button><button class="btn primary" data-g="new">'+t("add")+'</button></div><div id="scRL">'+routineList()+'</div>'}
function missedLists(){var rec=S().settings.recoveryH*3600e3,now=Date.now(),all=C.allSessions().filter(function(s){return s.status==="missed"}).sort(function(a,b){return b.start_ms-a.start_ms});
  return{act:all.filter(function(s){return now-s.end_ms<=rec&&!(s.notify&&s.notify.kept)}),kept:all.filter(function(s){return s.notify&&s.notify.kept}),old:all.filter(function(s){return now-s.end_ms>rec&&!(s.notify&&s.notify.kept)})}}
function missedCard(s,old){return'<div class="sc-mwrap" data-sid="'+s.id+'">'+sessCard(s,{showDate:1}).replace(/<div class="sc-acts">[\s\S]*$/,"")+'<div class="sc-acts"><button class="btn primary sc-btn pri" data-a="recNext">'+t("recoverNext")+'</button><button class="btn" data-a="move">'+t("pick")+'</button><button class="btn" data-a="done">'+t("markDone")+'</button>'+(old?"":'<button class="btn" data-a="keep">'+t("keep")+'</button>')+'</div></div></div>'}
function viewMissed(){var m=missedLists(),h=m.act.length?m.act.map(function(s){return missedCard(s)}).join(""):'<div class="sc-empty card"><p>'+esc(t("noMissed"))+'</p></div>';
  if(m.kept.length)h+='<h4 class="sc-h">'+esc(t("kept"))+'</h4>'+m.kept.map(function(s){return missedCard(s,1)}).join("");
  if(m.old.length)h+='<h4 class="sc-h">'+esc(t("olderM"))+'</h4>'+m.old.map(function(s){return missedCard(s,1)}).join("");return h}
function viewStats(){
  var all=C.allSessions(),td=C.todayKey(),wk=C.mondayOf(td),mo=td.slice(0,7),per=function(f){return sums(all.filter(f))};
  var T=sums(all),dayS=per(function(s){return s.date===td}),wkS=per(function(s){return s.date>=wk&&s.date<=C.addDays(wk,6)}),moS=per(function(s){return s.date.slice(0,7)===mo});
  var cnt=function(st){return all.filter(function(s){return s.status===st}).length};
  var sub={};all.forEach(function(s){if(s.actual_sec>0||s.status==="completed")sub[s.book]=(sub[s.book]||0)+(s.actual_sec||0)/60});var mx=Math.max.apply(null,Object.keys(sub).map(function(k){return sub[k]}).concat([1]));
  var days=[];for(var i=6;i>=0;i--){var d=C.addDays(td,-i),x=sums(daySessions(d));days.push({d:d,p:x.pl,a:x.ac})}var dm=Math.max.apply(null,days.map(function(x){return Math.max(x.p,x.a)}).concat([1]));
  var wks="";for(var w=7;w>=0;w--){var ws=C.addDays(wk,-w*7),dd="";for(var k=0;k<7;k++){var dk=C.addDays(ws,k),y=sums(daySessions(dk));dd+='<i title="'+dk+'" style="opacity:'+(y.tot?(.25+.75*y.pct/100):.08)+'"></i>'}wks+='<div class="sc-hw">'+dd+'</div>'}
  return'<p class="sub">'+esc(t("statNote"))+'</p><div class="sc-statgrid"><div class="card sc-stat"><small>'+esc(t("totPlan"))+'</small><b class="sc-big">'+hm(T.pl)+'</b></div><div class="card sc-stat"><small>'+esc(t("totAct"))+'</small><b class="sc-big">'+hm(T.ac)+'</b></div><div class="card sc-stat"><small>'+esc(t("completed"))+'</small><b class="sc-big">'+digits(cnt("completed"))+'</b></div><div class="card sc-stat"><small>'+esc(t("missedL"))+'</small><b class="sc-big">'+digits(cnt("missed"))+'</b></div><div class="card sc-stat"><small>'+esc(t("resched"))+'</small><b class="sc-big">'+digits(cnt("rescheduled"))+'</b></div><div class="card sc-stat"><small>'+esc(t("skipped"))+'</small><b class="sc-big">'+digits(cnt("skipped"))+'</b></div></div>'+
  '<div class="card sc-rings">'+ring(dayS.pct,t("dayPct"))+ring(wkS.pct,t("wkPct"))+ring(moS.pct,t("moPct"))+'</div>'+
  '<div class="card"><h4 class="sc-h">'+esc(t("bySubj"))+'</h4>'+(Object.keys(sub).length?Object.keys(sub).sort(function(a,b){return sub[b]-sub[a]}).map(function(b){return'<div class="sc-hb"><span>'+icon(b)+" "+esc(b)+'</span><div class="sc-bar"><i style="width:'+Math.round(sub[b]/mx*100)+'%;background:'+color(b)+'"></i></div><b>'+hm(sub[b])+'</b></div>'}).join(""):'<p class="sub">—</p>')+'</div>'+
  '<div class="card"><h4 class="sc-h">'+esc(t("pva"))+'</h4><div class="sc-cols">'+days.map(function(x){return'<div class="sc-col"><div class="sc-pair"><i class="p" style="height:'+Math.round(x.p/dm*100)+'%"></i><i class="a" style="height:'+Math.round(x.a/dm*100)+'%"></i></div><small>'+digits(+x.d.slice(8))+'</small></div>'}).join("")+'</div><div class="sc-leg"><span><i class="p"></i>'+esc(t("planned"))+'</span><span><i class="a"></i>'+esc(t("actual"))+'</span></div></div>'+
  '<div class="card"><h4 class="sc-h">'+esc(t("cons"))+'</h4><div class="sc-heat">'+wks+'</div></div>';
}
/* ---------- shell ---------- */
function syncChip(){var st=C.sync.state,map={synced:"✓",syncing:"⟳",pending:"⏳",offline:"📴",local:"💾",error:"⚠"};return'<span class="sc-sync s-'+st+'" title="'+esc(C.sync.err||"")+'">'+(map[st]||"")+" "+esc(t(st==="idle"?"synced":st))+(S().outbox.length?" · "+digits(S().outbox.length):"")+'</span>'}
function render(){
  root=$("schedRoot");if(!root)return;var sy=window.scrollY,mc=missedLists().act.length,focusQ=document.activeElement&&document.activeElement.id==="scQ";if(focusQ)return;
  var tabs=[["today","today"],["calendar","calendar"],["routines","routines"],["missed","missed"],["stats","stats"]];
  var body=V.tab==="today"?viewToday():V.tab==="calendar"?viewCal():V.tab==="routines"?viewRoutines():V.tab==="missed"?viewMissed():viewStats();
  var fresh=lastTab!==V.tab||!root.firstChild;lastTab=V.tab;
  root.innerHTML='<div class="sc-top"><div><h2 class="sc-h2">🗓️ '+esc(t("title"))+'</h2>'+syncChip()+'</div><div class="sc-topb"><button class="btn primary" data-g="new">'+t("add")+'</button><button class="btn" data-g="notif">'+t("notif")+'</button></div></div>'+
   '<nav class="sc-tabs" role="tablist">'+tabs.map(function(x){return'<button role="tab" class="'+(V.tab===x[0]?"on":"")+'" data-tab="'+x[0]+'">'+esc(t(x[1]))+(x[0]==="missed"&&mc?' <em>'+digits(mc)+'</em>':"")+'</button>'}).join("")+'</nav><div class="sc-view'+(fresh?' fresh':'')+'" id="scView">'+body+'</div>';
  window.scrollTo(0,sy);homeCard();
}
var lastTab=null;var rq=0;function queue(){if(rq)return;rq=requestAnimationFrame(function(){rq=0;if($("schedulerPanel")&&$("schedulerPanel").classList.contains("active"))render();else homeCard()})}
/* ---------- Home card ---------- */
function homeCard(){
  var host=$("dashHome");if(!host)return;var el=$("schedHomeCard");
  /* Always keep Today's Routine at the bottom of the Home dashboard. */
  if(!el){el=document.createElement("section");el.id="schedHomeCard";el.className="sc-home";host.appendChild(el)}
  else if(el.parentNode===host&&el!==host.lastElementChild){host.appendChild(el)}
  var L=daySessions(C.todayKey()).filter(function(s){return s.status!=="rescheduled"&&s.status!=="skipped"}),m=sums(L),nx=L.filter(function(s){return s.status==="scheduled"||s.status==="in_progress"})[0];
  el.innerHTML='<div class="card sc-homec"><div class="sc-row"><h3 class="dash-panel-title" style="margin:0">🗓️ '+esc(t("todayRoutine"))+'</h3><button class="mini" data-hc="open">'+esc(t("open"))+'</button></div>'+
   (L.length?'<div class="sc-bar" style="margin:10px 0 6px"><i style="width:'+m.pct+'%"></i></div><div class="sc-meta">'+digits(m.dn)+'/'+digits(m.tot)+' · '+esc(t("planned"))+' '+hm(m.pl)+'</div>'+(nx?'<div class="sc-next" style="--sc:'+color(nx.book)+'"><b>'+esc(t("nextUp"))+' · '+esc(fmtT(nx.time))+'</b> '+esc(nx.book)+' — '+esc(nx.ch_name)+'<button class="mini" data-hc="start" data-sid="'+nx.id+'">▶</button></div>':'<p class="sub" style="margin:8px 0 0">'+esc(t("allDone"))+'</p>'):'<p class="sub" style="margin:8px 0 0">'+esc(t("none2"))+'</p><button class="btn" style="margin-top:8px" data-hc="new">'+t("add")+'</button>')+'</div>';
  if(!el._b){el._b=1;el.addEventListener("click",function(e){var b=e.target.closest("[data-hc]");if(!b)return;var a=b.dataset.hc;if(a==="open"||a==="new"){go();if(a==="new")setTimeout(function(){builder()},60)}else if(a==="start"){startFlow(b.dataset.sid)}})}
}
function go(tab){if(tab)V.tab=tab;try{window.switchTab("scheduler")}catch(e){}render()}
/* ---------- Pomodoro bridge UI ---------- */
function startFlow(sid){
  var r=C.startSession(sid);
  if(!r.ok){toast(r.reason==="pomo-busy"?t("busy"):t("otherAct"));return}
  toast(t("started"));mountBar();render();
}
function mountBar(){
  var shell=document.querySelector("#pomodoroOverlay .pomo-shell");if(!shell)return;var b=$("schedPomoBar");var a=C.activeRec();
  if(!a){if(b)b.remove();return}
  if(!b){b=document.createElement("div");b.id="schedPomoBar";b.className="sc-pbar";shell.insertBefore(b,shell.firstChild);b.addEventListener("click",function(e){if(e.target.closest("[data-pb=fin]"))finishDialog()})}
  var s=S().sessions[a.sid];if(!s){b.remove();return}
  var act=Math.round(((s.actual_sec||0)+C.measured())/60),p=Math.min(100,Math.round(act/s.dur*100));
  b.innerHTML='<div class="sc-row"><b>🗓️ '+esc(t("pomoBar"))+'</b><span>'+esc(s.book)+' · '+esc(s.ch_name)+'</span></div><div class="sc-bar"><i style="width:'+p+'%"></i></div><div class="sc-row"><small>'+esc(t("goal"))+': '+hm(s.dur)+' · '+esc(t("actual"))+': '+hm(act)+'</small><button class="btn" data-pb="fin">'+t("finish")+'</button></div>';
}
function finishDialog(){
  var a=C.activeRec();if(!a)return;var s=S().sessions[a.sid];if(!s)return;var m=Math.round(((s.actual_sec||0)+C.measured())/60);
  openModal('<h3>'+esc(t("finishT"))+'</h3><p class="sub">'+esc(s.book)+' — '+esc(s.ch_name)+'<br>'+esc(t("goal"))+': '+hm(s.dur)+' · '+esc(t("measured"))+': '+hm(m)+'</p><label class="sc-lab">'+esc(t("actualMin"))+'<input id="scAct" class="input" type="number" min="0" max="1440" value="'+m+'"></label>'+
   '<div class="sc-stack"><button class="btn primary" data-m="complete">'+t("markDone")+'</button><button class="btn" data-m="stop">'+t("stopSave")+'</button><button class="btn" data-m="remain">'+t("remain")+'</button><button class="btn" data-m="cont">'+t("contStudy")+'</button></div>');
  modal.onclick=function(e){var b=e.target.closest("[data-m]");if(!b)return;var v=parseFloat($("scAct").value),act=b.dataset.m;if(act==="cont"){closeModal();return}
    var man=isFinite(v)?v:null;
    if(act==="complete"){C.finishActive("complete",man);closeModal();toast(t("sessDone"));try{V2Motion.celebrate("done")}catch(x){}}
    else if(act==="stop"){C.finishActive("stop",man);closeModal()}
    else if(act==="remain"){var rem=Math.max(5,s.dur-Math.round(man!=null?man:m));C.finishActive("stop",man);closeModal();var cur=S().sessions[s.id];setTimeout(function(){moveDialog(cur,{dur:rem,asNew:1})},50)}
    mountBar();render()};
}
/* ---------- reschedule / recover ---------- */
function moveDialog(s,o){
  o=o||{};var f=o.free||C.findFree(o.dur||s.dur,Date.now()),p=f?C.msToParts(f):{date:C.todayKey(),time:"20:00"},dur=o.dur||s.dur;
  openModal('<h3>'+esc(t("confirmMove"))+'</h3><p class="sub">'+esc(s.book)+' — '+esc(s.ch_name)+' · '+hm(dur)+'</p>'+(f?'<p class="sc-hint">'+esc(t("free"))+': '+esc(fmtD(p.date))+' '+esc(fmtT(p.time))+'</p>':"")+
   '<div class="sc-two"><label class="sc-lab">'+esc(t("newTime"))+'<input id="mvD" class="input" type="date" value="'+p.date+'" min="'+C.todayKey()+'"></label><label class="sc-lab">&nbsp;<input id="mvT" class="input" type="time" value="'+p.time+'"></label></div><div id="mvW"></div><div class="modal-actions"><button class="btn" data-m="x">'+t("cancel")+'</button><button class="btn primary" data-m="ok">'+t("confirmMove")+'</button></div>');
  var allow=false;function chk(){var d=$("mvD").value,tm=$("mvT").value;if(!d||!tm)return null;var st=C.utcMs(d,tm),cf=C.conflicts(st,st+dur*60000,s.id);$("mvW").innerHTML=cf.length?'<div class="sc-warn">'+esc(t("conf"))+': '+cf.map(function(x){return esc(x.book)+" "+esc(fmtT(x.time))}).join(", ")+'<label><input type="checkbox" id="mvA"> '+esc(t("allowOv"))+'</label></div>':"";return cf}
  $("mvD").oninput=$("mvT").oninput=chk;chk();
  modal.onclick=function(e){var b=e.target.closest("[data-m]");if(!b){if(e.target===modal)closeModal();return}if(b.dataset.m==="x")return closeModal();
    var cf=chk();if(cf&&cf.length&&!($("mvA")&&$("mvA").checked))return;var d=$("mvD").value,tm=$("mvT").value;if(!d||!tm)return;
    if(o.asNew){var n=C.moveSession(s,d,tm,{dur:dur});s.status==="rescheduled";}else C.moveSession(s,d,tm,{dur:o.dur});
    closeModal();toast(t("moved"));render()};
}
function completeDialog(s){
  openModal('<h3>'+esc(t("markDone"))+'</h3><p class="sub">'+esc(s.book)+' — '+esc(s.ch_name)+'</p><label class="sc-lab">'+esc(t("actualMin"))+'<input id="scAct" class="input" type="number" min="0" max="1440" value="'+Math.round((s.actual_sec||0)/60)+'"></label><div class="modal-actions"><button class="btn" data-m="x">'+t("cancel")+'</button><button class="btn primary" data-m="ok">'+t("markDone")+'</button></div>');
  modal.onclick=function(e){var b=e.target.closest("[data-m]");if(!b)return;if(b.dataset.m==="x")return closeModal();var v=parseFloat($("scAct").value);C.setStatus(s.id,"completed",{actual_sec:Math.max(0,Math.round((isFinite(v)?v:0)*60)),manual:true});closeModal();toast(t("sessDone"));try{V2Motion.celebrate("done")}catch(x){}render()};
}
/* ---------- builder ---------- */
function bookOpts(sel){var B=C.BOOKS();return'<option value="">'+esc(t("selectBook"))+'</option>'+Object.keys(B).map(function(b){return'<option value="'+esc(b)+'"'+(sel===b?" selected":"")+'>'+esc(b)+'</option>'}).join("")}
function chOpts(b,sel){var B=C.BOOKS();if(!B[b])return'<option value="">'+esc(t("selectCh"))+'</option>';return'<option value="">'+esc(t("selectCh"))+'</option>'+B[b].map(function(n,i){var st=C.chState(b,i+1);return'<option value="'+(i+1)+'"'+(+sel===i+1?" selected":"")+'>'+digits(i+1)+". "+esc(n)+(st==="complete"?" ✓":st==="in-progress"?" …":"")+'</option>'}).join("")}
function rangeDates(d){if(!d.start)return[];var e=d.mode==="single"?d.start:(d.end||d.start),out=[];for(var x=d.start,i=0;x<=e&&i<92;x=C.addDays(x,1),i++)out.push(x);return out}
function builder(existing,preset){
  var d=existing?JSON.parse(JSON.stringify(existing)):C.newRoutine(preset||{});if(!d.slots.length)d.slots.push({id:C.uuid(),book:"",ch:"",time:"08:00",dur:60,brk:0,dates:[],notes:""});
  var isNew=!existing,allowOv=false;
  function ensureDates(){var rd=rangeDates(d);d.slots.forEach(function(s){if(d.mode==="recurring")return;s.dates=(s.dates||[]).filter(function(x){return rd.indexOf(x)>-1});if(!s.dates.length||s._all)s.dates=rd.slice();})}
  function paint(){
    ensureDates();var rd=rangeDates(d),B=C.BOOKS();
    var h='<h3>'+esc(isNew?t("add"):t("edit"))+'</h3><div class="sc-form"><label class="sc-lab">'+esc(t("name"))+'<input class="input" data-f="name" value="'+esc(d.name)+'" maxlength="60"></label>'+
    '<div class="sc-seg wide">'+["single","range","recurring"].map(function(x){return'<button type="button" class="'+(d.mode===x?"on":"")+'" data-mode="'+x+'">'+t(x)+'</button>'}).join("")+'</div>'+
    '<div class="sc-two"><label class="sc-lab">'+esc(t("startD"))+'<input class="input" type="date" data-f="start" value="'+d.start+'"></label>'+(d.mode==="single"?"":'<label class="sc-lab">'+esc(t("endD"))+(d.mode==="recurring"?" ("+esc(t("none")).toLowerCase()+")":"")+'<input class="input" type="date" data-f="end" value="'+(d.end||"")+'"></label>')+'</div>';
    if(d.mode==="recurring")h+='<div class="sc-lab">'+esc(t("weekdays"))+'<div class="sc-days">'+[0,1,2,3,4,5,6].map(function(x){return'<button type="button" class="'+(d.weekdays.indexOf(x)>-1?"on":"")+'" data-wd="'+x+'">'+esc(t("sun").split(",")[x])+'</button>'}).join("")+'</div></div><label class="sc-lab">'+esc(t("every"))+' <select class="input" data-f="interval" style="max-width:110px">'+[1,2,3,4].map(function(n){return'<option'+(d.interval===n?" selected":"")+' value="'+n+'">'+digits(n)+" "+esc(t("weeks"))+'</option>'}).join("")+'</select></label>';
    h+='<h4 class="sc-h">'+esc(t("slots"))+'</h4>';
    d.slots.forEach(function(s,i){var warn=s.book&&s.ch&&C.chState(s.book,+s.ch)==="complete";
      h+='<div class="sc-slot" data-i="'+i+'" style="--sc:'+(s.book?color(s.book):"var(--primary)")+'"><div class="sc-two"><select class="input" data-s="book">'+bookOpts(s.book)+'</select><select class="input" data-s="ch">'+chOpts(s.book,s.ch)+'</select></div>'+(warn?'<div class="sc-hint">'+esc(t("chDone"))+'</div>':"")+
      '<div class="sc-three"><label class="sc-lab">'+esc(t("time"))+'<input class="input" type="time" data-s="time" value="'+s.time+'"></label><label class="sc-lab">'+esc(t("dur"))+'<input class="input" type="number" min="5" max="600" step="5" data-s="dur" value="'+s.dur+'"></label><label class="sc-lab">'+esc(t("brk"))+'<input class="input" type="number" min="0" max="120" step="5" data-s="brk" value="'+(s.brk||0)+'"></label></div>'+
      (d.mode==="range"&&rd.length>1?'<div class="sc-days dates">'+rd.map(function(x){return'<button type="button" class="'+(s.dates.indexOf(x)>-1?"on":"")+'" data-dt="'+x+'">'+digits(+x.slice(8))+'<small>'+esc(dn(x))+'</small></button>'}).join("")+'</div>':"")+
      (d.slots.length>1?'<button type="button" class="mini" data-rm="'+i+'">🗑</button>':"")+'</div>'});
    h+='<button type="button" class="btn" data-addslot="1">'+esc(t("addSlot"))+'</button><h4 class="sc-h">🔔</h4><div class="sc-two"><label class="sc-lab">'+esc(t("early"))+'<select class="input" data-n="early">'+[0,5,10,15,30,60].map(function(n){return'<option value="'+n+'"'+(+d.notify.early===n?" selected":"")+'>'+(n?digits(n)+" "+esc(t("min")):esc(t("earlyOff")))+'</option>'}).join("")+'</select></label></div>'+
     ['start','missed','completion'].map(function(k){return'<label class="sc-chk"><input type="checkbox" data-n="'+k+'"'+(d.notify[k]?" checked":"")+'> '+esc(t(k==="start"?"atStart":k==="missed"?"atMissed":"atDone"))+'</label>'}).join("")+
     '<label class="sc-lab">'+esc(t("notes"))+'<textarea class="input" data-f="notes" rows="2">'+esc(d.notes)+'</textarea></label><label class="sc-chk"><input type="checkbox" data-f="active"'+(d.status==="active"?" checked":"")+'> '+esc(t("active"))+'</label><div id="bErr" class="sc-warn" style="display:none"></div></div><div class="modal-actions"><button class="btn" data-m="x">'+t("cancel")+'</button><button class="btn primary" data-m="ok">'+t("save")+'</button></div>';
    var sc=modal&&modal.querySelector(".sc-mbox"),top=sc?sc.scrollTop:0;openModal(h);modal.dataset.sticky="1";var nb=modal.querySelector(".sc-mbox");if(nb)nb.scrollTop=top;
  }
  function err(m){var e=$("bErr");e.textContent=m;e.style.display="block";e.scrollIntoView({block:"nearest"})}
  function validate(){
    var today=C.todayKey();if(!d.name.trim())d.name=(bn()?"রুটিন ":"Routine ")+d.start;
    if(!/^\d{4}-\d\d-\d\d$/.test(d.start))return t("vDate");if(isNew&&d.start<today)return t("vPast");
    if(d.mode==="single")d.end=d.start;else if(d.end&&d.end<d.start)return t("vDate");
    if(d.mode==="range"){if(!d.end)return t("vDate");if(C.diffDays(d.start,d.end)>90)return t("vRange")}
    var bad=d.slots.some(function(s){return!s.book||!s.ch||!s.time||!(+s.dur>=5)||+s.dur>600});if(bad)return t("vSlots");
    if(d.mode!=="recurring"&&d.slots.some(function(s){return!s.dates.length}))return t("vDate");return null;
  }
  function overlaps(){var out=[],tmp=[];d.slots.forEach(function(sl){var dts=d.mode==="recurring"?(function(){var r=JSON.parse(JSON.stringify(d));r.mode="recurring";return slotDatesPreview(r,sl)})():sl.dates;dts.forEach(function(x){var st=C.utcMs(x,sl.time),en=st+sl.dur*60000;if(en<Date.now())return;
      C.conflicts(st,en).forEach(function(c){if(c.routine_id!==d.id)out.push(c.book+" "+fmtD(c.date,1)+" "+fmtT(c.time))});
      tmp.forEach(function(q){if(q[0]<en&&q[1]>st)out.push(sl.book+" "+fmtD(x,1)+" ↔ "+q[2])});tmp.push([st,en,sl.book+" "+fmtT(sl.time)])})});return out.slice(0,5)}
  function slotDatesPreview(r,sl){var res=[],t0=C.todayKey(),from=r.start>t0?r.start:t0,to=C.addDays(t0,60);if(r.end&&r.end<to)to=r.end;var wk=r.weekdays.length?r.weekdays:[0,1,2,3,4,5,6];for(var x=from;x<=to;x=C.addDays(x,1)){if(wk.indexOf(C.dow(x))<0)continue;if(Math.floor(C.diffDays(C.mondayOf(r.start),C.mondayOf(x))/7)%Math.max(1,r.interval)!==0)continue;res.push(x)}return res}
  paint();
  function handler(e){
    var el=e.target,i=el.closest&&el.closest("[data-i]"),sl=i?d.slots[+i.dataset.i]:null;
    if(e.type==="input"||e.type==="change"){
      if(el.dataset.f){var f=el.dataset.f;if(f==="active")d.status=el.checked?"active":"paused";else if(f==="interval")d.interval=+el.value;else d[f]=el.value||(f==="end"?null:"");if(f==="start"||f==="end"){ensureDates();if(e.type==="change")paint()}}
      else if(el.dataset.n){var k=el.dataset.n;d.notify[k]=k==="early"?+el.value:el.checked}
      else if(el.dataset.s&&sl){var k2=el.dataset.s;if(k2==="book"){sl.book=el.value;sl.ch="";paint()}else if(k2==="ch"){sl.ch=+el.value||"";paint()}else sl[k2]=(k2==="time"?el.value:+el.value)}
      return}
    var b=el.closest("button");if(!b&&el!==modal)return;if(!b)return;
    if(b.dataset.mode){d.mode=b.dataset.mode;if(d.mode==="single")d.end=d.start;d.slots.forEach(function(s){s._all=1});paint();d.slots.forEach(function(s){delete s._all});return}
    if(b.dataset.wd!=null){var w=+b.dataset.wd,ix=d.weekdays.indexOf(w);ix>-1?d.weekdays.splice(ix,1):d.weekdays.push(w);b.classList.toggle("on");return}
    if(b.dataset.dt&&sl){var ix2=sl.dates.indexOf(b.dataset.dt);ix2>-1?sl.dates.splice(ix2,1):sl.dates.push(b.dataset.dt);b.classList.toggle("on");return}
    if(b.dataset.addslot){var last=d.slots[d.slots.length-1]||{};d.slots.push({id:C.uuid(),book:last.book||"",ch:"",time:C.fromMin(Math.min(1380,C.toMin(last.time||"08:00")+(+last.dur||60)+(+last.brk||0))),dur:60,brk:0,dates:rangeDates(d),notes:""});paint();return}
    if(b.dataset.rm){d.slots.splice(+b.dataset.rm,1);paint();return}
    if(b.dataset.m==="x")return closeModal();
    if(b.dataset.m==="ok"){var v=validate();if(v)return err(v);
      var ov=overlaps();if(ov.length&&!allowOv){err(t("conf")+": "+ov.join("; "));var ee=$("bErr");if(!ee.querySelector("button")){var bt=document.createElement("button");bt.type="button";bt.className="btn";bt.style.marginTop="6px";bt.textContent=t("confOk");bt.onclick=function(){allowOv=true;ee.style.display="none"};ee.appendChild(bt)}return}
      d.slots.forEach(function(s){delete s._all;s.ch=+s.ch;s.dur=+s.dur;s.brk=+s.brk||0});if(d.mode!=="recurring")d.slots.forEach(function(s){s.dates.sort()});
      d.weekdays.sort();C.saveRoutine(d,isNew);closeModal();toast(t("saved"));C.syncNow();V.tab=V.tab==="routines"?"routines":V.tab;render()}
  }
  modal.oninput=handler;modal.onchange=handler;modal.onclick=handler;
  /* repaint replaces modal content but handlers live on the modal element, so they persist */
}
function quickAdd(date){
  var f=C.findFree(60,Date.now()),p=f?C.msToParts(f):{date:C.todayKey(),time:"20:00"},dd=date||p.date;
  openModal('<h3>'+esc(t("quick"))+'</h3><div class="sc-form"><select id="qB" class="input">'+bookOpts("")+'</select><select id="qC" class="input">'+chOpts("")+'</select><div class="sc-three"><label class="sc-lab">'+esc(t("startD"))+'<input id="qD" class="input" type="date" min="'+C.todayKey()+'" value="'+dd+'"></label><label class="sc-lab">'+esc(t("time"))+'<input id="qT" class="input" type="time" value="'+p.time+'"></label><label class="sc-lab">'+esc(t("dur"))+'<input id="qM" class="input" type="number" min="5" max="600" step="5" value="60"></label></div><div id="qW"></div></div><div class="modal-actions"><button class="btn" data-m="x">'+t("cancel")+'</button><button class="btn primary" data-m="ok">'+t("save")+'</button></div>');
  $("qB").onchange=function(){$("qC").innerHTML=chOpts($("qB").value)};
  modal.onclick=function(e){var b=e.target.closest("[data-m]");if(!b){if(e.target===modal)closeModal();return}if(b.dataset.m==="x")return closeModal();
    var bk=$("qB").value,ch=+$("qC").value,d=$("qD").value,tm=$("qT").value,du=+$("qM").value;if(!bk||!ch||!d||!tm||du<5){$("qW").innerHTML='<div class="sc-warn">'+esc(t("vSlots"))+'</div>';return}
    if(d<C.todayKey()){$("qW").innerHTML='<div class="sc-warn">'+esc(t("vPast"))+'</div>';return}
    var st=C.utcMs(d,tm),cf=C.conflicts(st,st+du*60000);if(cf.length&&!$("qA")){$("qW").innerHTML='<div class="sc-warn">'+esc(t("conf"))+'<label><input type="checkbox" id="qA"> '+esc(t("allowOv"))+'</label></div>';return}if(cf.length&&!$("qA").checked)return;
    var r=C.newRoutine({name:(bn()?"দ্রুত: ":"Quick: ")+bk,mode:"single",start:d,end:d,slots:[{id:C.uuid(),book:bk,ch:ch,time:tm,dur:du,brk:0,dates:[d],notes:""}]});C.saveRoutine(r,true);closeModal();toast(t("saved"));render()};
}
function scopeDialog(title,cb){openModal('<h3>'+esc(title)+'</h3><p class="sub">'+esc(t("scope"))+'</p><div class="sc-stack"><button class="btn" data-sc="one">'+t("sOne")+'</button><button class="btn" data-sc="future">'+t("sFuture")+'</button><button class="btn" data-sc="all">'+t("sAll")+'</button><button class="btn" data-sc="x">'+t("cancel")+'</button></div>');
  modal.onclick=function(e){var b=e.target.closest("[data-sc]");if(!b)return;closeModal();if(b.dataset.sc!=="x")cb(b.dataset.sc)}}
function isRec(s){var r=S().routines[s.routine_id];return r&&r.mode==="recurring"}
function editSessionDialog(s){
  openModal('<h3>'+esc(t("edit"))+'</h3><div class="sc-form"><select id="eB" class="input">'+bookOpts(s.book)+'</select><select id="eC" class="input">'+chOpts(s.book,s.ch)+'</select><div class="sc-three"><label class="sc-lab">'+esc(t("startD"))+'<input id="eD" class="input" type="date" value="'+s.date+'"></label><label class="sc-lab">'+esc(t("time"))+'<input id="eT" class="input" type="time" value="'+s.time+'"></label><label class="sc-lab">'+esc(t("dur"))+'<input id="eM" class="input" type="number" min="5" max="600" step="5" value="'+s.dur+'"></label></div><div id="eW"></div></div><div class="modal-actions"><button class="btn" data-m="x">'+t("cancel")+'</button><button class="btn primary" data-m="ok">'+t("save")+'</button></div>');
  $("eB").onchange=function(){$("eC").innerHTML=chOpts($("eB").value)};
  modal.onclick=function(e){var b=e.target.closest("[data-m]");if(!b){if(e.target===modal)closeModal();return}if(b.dataset.m==="x")return closeModal();
    var p={book:$("eB").value,ch:+$("eC").value,date:$("eD").value,time:$("eT").value,dur:+$("eM").value};if(!p.book||!p.ch||!p.date||!p.time||p.dur<5){$("eW").innerHTML='<div class="sc-warn">'+esc(t("vSlots"))+'</div>';return}
    var st=C.utcMs(p.date,p.time),cf=C.conflicts(st,st+p.dur*60000,s.id);if(cf.length&&!$("eA")){$("eW").innerHTML='<div class="sc-warn">'+esc(t("conf"))+'<label><input type="checkbox" id="eA"> '+esc(t("allowOv"))+'</label></div>';return}if(cf.length&&!$("eA").checked)return;
    var dateChanged=p.date!==s.date;closeModal();
    var apply=function(sc){if(sc!=="one"){delete p.date}C.editSession(s.id,p,sc);toast(t("saved"));render()};
    if(isRec(s)&&!dateChanged)scopeDialog(t("edit"),apply);else apply("one")};
}
/* ---------- notification settings ---------- */
async function notifDialog(){
  openModal('<h3>'+esc(t("pushH"))+'</h3><div id="nBody"><div class="v2-skel" style="height:90px"></div></div>');
  async function paint(){
    var st=await C.pushStatus(),se=S().settings,R=function(k,v,ok){return'<div class="sc-kv"><span>'+esc(t(k))+'</span><b class="'+(ok===true?"ok":ok===false?"bad":"")+'">'+esc(v)+'</b></div>'};
    var permT=st.permission==="granted"?t("granted"):st.permission==="denied"?t("denied"):st.permission==="default"?t("default"):t("unsupported");
    var h=R("perm",permT,st.permission==="granted")+R("swS",st.sw?t("yes"):t("no"),st.sw)+R("cfgS",st.configured?t("yes"):t("no"),st.configured)+R("subS",st.sub?t("yes"):t("no"),st.sub)+R("srvS",st.server?(st.server.enabled?t("yes"):t("no"))+(st.server.failure_count?" ("+digits(st.server.failure_count)+"⚠)":""):t("no"),!!st.server);
    if(!st.supported)h+='<div class="sc-warn">'+esc(t("unsupported"))+'</div>';else if(!st.configured)h+='<div class="sc-warn">'+esc(t("notCfg"))+'</div>';else if(!st.loggedIn)h+='<div class="sc-warn">'+esc(t("needLogin"))+'</div>';
    if(st.ios&&!st.standalone)h+='<div class="sc-hint">'+esc(t("iosHint"))+'</div>';
    h+='<div class="sc-stack"><button class="btn primary" data-n="en">'+t("enable")+'</button><button class="btn" data-n="test">'+t("test")+'</button><button class="btn" data-n="re">'+t("revalidate")+'</button><button class="btn" data-n="dis">'+t("disable")+'</button></div><div id="nMsg" class="sc-hint" style="display:none"></div>'+
     '<h4 class="sc-h">⚙</h4><label class="sc-lab">'+esc(t("earlyDef"))+'<select class="input" data-p="early">'+[0,5,10,15,30,60].map(function(n){return'<option value="'+n+'"'+(se.early===n?" selected":"")+'>'+digits(n)+'</option>'}).join("")+'</select></label><label class="sc-chk"><input type="checkbox" data-p="daily"'+(se.daily?" checked":"")+'> '+esc(t("dailySum"))+'</label><label class="sc-lab">'+esc(t("dailyAt"))+'<input class="input" type="time" data-p="dailyTime" value="'+se.dailyTime+'"></label><label class="sc-lab">'+esc(t("recov"))+'<select class="input" data-p="recoveryH">'+[12,24,48,72,168].map(function(n){return'<option value="'+n+'"'+(se.recoveryH===n?" selected":"")+'>'+digits(n)+'</option>'}).join("")+'</select></label><div class="modal-actions"><button class="btn" data-n="x">'+t("close")+'</button></div>';
    var nb=$("nBody");if(nb)nb.innerHTML=h;
  }
  await paint();
  function say(m){var e=$("nMsg");if(e){e.textContent=m;e.style.display="block"}}
  modal.onchange=function(e){var p=e.target.dataset.p;if(!p)return;var v=e.target.type==="checkbox"?e.target.checked:e.target.type==="time"?e.target.value:+e.target.value;var o={};o[p]=v;C.saveSettings(o)};
  modal.onclick=async function(e){var b=e.target.closest("[data-n]");if(!b){if(e.target===modal)closeModal();return}var a=b.dataset.n;if(a==="x")return closeModal();
    try{b.disabled=true;if(a==="en"){await C.enablePush();say("✓")}else if(a==="dis"){await C.disablePush();say("✓")}else if(a==="test"){var r=await C.testPush();say(JSON.stringify(r&&r.summary||r))}else if(a==="re"){await C.revalidatePush();say("✓")}}
    catch(x){say(String(x&&x.message||x))}finally{b.disabled=false}await paint()};
}
function tplDialog(){var U=S().tpl;
  openModal('<h3>'+esc(t("tpl"))+'</h3>'+TPL.map(function(x,i){return'<div class="sc-row card" style="padding:10px;margin:6px 0"><div><b>'+esc(bn()?x.nb:x.n)+'</b><div class="sc-meta">'+x.s.map(function(q){return fmtT(q[0])+" · "+hm(q[1])}).join(" | ")+'</div></div><button class="btn" data-t="b'+i+'">'+t("useTpl")+'</button></div>'}).join("")+U.map(function(x,i){return'<div class="sc-row card" style="padding:10px;margin:6px 0"><b>'+esc(x.name)+'</b><button class="btn" data-t="u'+i+'">'+t("useTpl")+'</button><button class="btn" data-t="d'+i+'">🗑</button></div>'}).join("")+'<div class="modal-actions"><button class="btn" data-t="x">'+t("close")+'</button></div>');
  modal.onclick=function(e){var b=e.target.closest("[data-t]");if(!b){if(e.target===modal)closeModal();return}var k=b.dataset.t;if(k==="x")return closeModal();
    if(k[0]==="d"){S().tpl.splice(+k.slice(1),1);C.emit();return tplDialog()}
    var slots=k[0]==="b"?TPL[+k.slice(1)].s.map(function(q){return{id:C.uuid(),book:"",ch:"",time:q[0],dur:q[1],brk:0,dates:[],notes:""}}):JSON.parse(JSON.stringify(S().tpl[+k.slice(1)].slots)).map(function(s){s.id=C.uuid();return s});
    closeModal();builder(null,{name:k[0]==="b"?(bn()?TPL[+k.slice(1)].nb:TPL[+k.slice(1)].n):S().tpl[+k.slice(1)].name,slots:slots,mode:"recurring"})};
}
/* ---------- events ---------- */
function onClick(e){
  var el=e.target;
  var tb=el.closest("[data-tab]");if(tb&&tb.closest("#schedRoot")){V.tab=tb.dataset.tab;render();return}
  var g_=el.closest("[data-g]");if(g_){var a=g_.dataset.g;if(a==="new")builder();else if(a==="quick")quickAdd(g_.dataset.d);else if(a==="notif")notifDialog();else if(a==="tpls")tplDialog();else if(a==="copyY"){var n=C.copyDay(C.addDays(C.todayKey(),-1),C.todayKey());toast(n?t("saved"):t("none2"));render()}return}
  var cv=el.closest("[data-cv]");if(cv){V.cal.view=cv.dataset.cv;render();return}
  var cn=el.closest("[data-cn]");if(cn){var n2=+cn.dataset.cn,r=V.cal.ref,v=V.cal.view;if(!n2){V.cal.ref=V.cal.sel=C.todayKey()}else if(v==="month"){var a2=r.split("-"),dt=new Date(Date.UTC(+a2[0],+a2[1]-1+n2,1));V.cal.ref=C.ymd(dt);V.cal.sel=V.cal.ref}else if(v==="week"){V.cal.ref=C.addDays(r,7*n2)}else V.cal.ref=C.addDays(r,n2);render();return}
  var dy=el.closest("[data-day]");if(dy){V.cal.sel=dy.dataset.day;V.cal.ref=V.cal.sel;render();return}
  var ra=el.closest("[data-ra]");if(ra){var rc=ra.closest("[data-rid]"),r=S().routines[rc.dataset.rid],x=ra.dataset.ra;if(!r)return;
    if(x==="edit")builder(r);else if(x==="toggle"){C.setRoutineStatus(r.id,r.status==="active"?"paused":"active");render()}else if(x==="dup"){C.duplicateRoutine(r.id);render()}else if(x==="tpl"){S().tpl.push({name:r.name,slots:JSON.parse(JSON.stringify(r.slots))});C.emit();toast(t("saved"))}else if(x==="del")confirmBox(t("delRoutine"),t("del"),function(){C.deleteRoutine(r.id,true);render()},true);return}
  var ac=el.closest("[data-a]");if(ac){var sc=ac.closest("[data-sid]"),s=S().sessions[sc.dataset.sid];if(!s)return;var a3=ac.dataset.a;
    if(a3==="start")startFlow(s.id);else if(a3==="finish")finishDialog();else if(a3==="done")completeDialog(s);else if(a3==="skip"){C.setStatus(s.id,"skipped");render()}
    else if(a3==="move")moveDialog(s);else if(a3==="edit")editSessionDialog(s);else if(a3==="keep"){s.notify=Object.assign({},s.notify,{kept:true});C.setStatus(s.id,"missed");render()}
    else if(a3==="recNext"){moveDialog(s)}
    else if(a3==="del")confirmBox(t("delSess"),t("del"),function(){isRec(s)?scopeDialog(t("del"),function(scope){C.deleteSession(s.id,scope);render()}):(C.deleteSession(s.id),render())},true);return}
}
function dnd(){
  var drag=null;
  document.addEventListener("dragstart",function(e){var s=e.target.closest&&e.target.closest("[data-sid][draggable=true]");if(!s||!s.closest("#schedRoot"))return;drag=s.dataset.sid;try{e.dataTransfer.setData("text/plain",drag);e.dataTransfer.effectAllowed="move"}catch(x){}});
  document.addEventListener("dragover",function(e){if(!drag)return;if(e.target.closest&&e.target.closest("[data-day],[data-dropday]"))e.preventDefault()});
  document.addEventListener("drop",function(e){if(!drag)return;var c=e.target.closest&&e.target.closest("[data-day],[data-dropday]");if(!c)return;e.preventDefault();var s=S().sessions[drag];drag=null;if(!s)return;var d=c.dataset.day||c.dataset.dropday;if(d<C.todayKey()||d===s.date)return;
    var st=C.utcMs(d,s.time);moveDialog(s,{free:st})});
  document.addEventListener("dragend",function(){drag=null});
}
/* ---------- boot ---------- */
function deepLink(u){
  try{var p=new URL(u,location.href).searchParams,a=p.get("sched"),sid=p.get("sid");if(!a)return;
    if(p.has("sched")&&u===location.href)history.replaceState(null,"",location.pathname);
    go("today");if(a==="start"&&sid)setTimeout(function(){startFlow(sid)},400);else if(a==="snooze"&&sid)C.snooze(sid,10).then(function(){toast("⏰ +10 "+t("min"))}).catch(function(){toast(t("error"))});
  }catch(e){}
}
function init(){
  var main=document.querySelector("main.container");if(!main||$("schedulerPanel"))return;
  var sec=document.createElement("section");sec.id="schedulerPanel";sec.className="panel";sec.innerHTML='<div id="schedRoot" class="sc-root"></div>';main.appendChild(sec);
  sec.addEventListener("click",onClick);
  var q;sec.addEventListener("input",function(e){if(e.target.id==="scQ"){V.q=e.target.value;clearTimeout(q);q=setTimeout(function(){var l=$("scRL");if(l)l.innerHTML=routineList()},120)}});
  sec.addEventListener("change",function(e){if(e.target.id==="scF"){V.rf=e.target.value;$("scRL").innerHTML=routineList()}});
  new MutationObserver(function(){if(sec.classList.contains("active")){lastTab=null;render()}}).observe(sec,{attributes:true,attributeFilter:["class"]});
  new MutationObserver(function(){render();mountBar()}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  C.onChange(queue);dnd();
  var dh=$("dashHome");if(dh)new MutationObserver(function(){if(!$("schedHomeCard"))homeCard()}).observe(dh,{childList:true});
  document.addEventListener("click",function(e){if(e.target.closest("#pomoHeaderBtn,#bnav [data-n=focus],.pomo-floating"))setTimeout(mountBar,120)});
  setInterval(function(){var ov=$("pomodoroOverlay");if(ov&&ov.classList.contains("show")&&C.activeRec())mountBar()},1000);
  var rp=window.resetPomodoro;if(typeof rp==="function"&&!rp.__sc){window.resetPomodoro=function(){var had=!!C.activeRec();var r=rp.apply(this,arguments);if(had)setTimeout(function(){mountBar();finishDialog()},350);return r};window.resetPomodoro.__sc=1}
  if("serviceWorker"in navigator)navigator.serviceWorker.addEventListener("message",function(e){var d=e.data||{};if(d.type==="SCHED_NAV"&&d.url)deepLink(d.url);else if(d.type==="pomodoro-notif-click"){try{var ov=$("pomodoroOverlay");if(ov&&!ov.classList.contains("show")&&typeof window.openPomodoro==="function")window.openPomodoro()}catch(x){}}});
  homeCard();setTimeout(function(){deepLink(location.href)},900);setInterval(function(){if(!document.hidden)homeCard()},60000);
  window.SchedUI={render:render,go:go,builder:builder,quickAdd:quickAdd,startFlow:startFlow,V:V,t:t,openModal:openModal,closeModal:closeModal};
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
