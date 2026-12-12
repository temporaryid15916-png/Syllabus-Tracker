/* Smart Study Scheduler — core (data, time, generation, sync, push, Pomodoro bridge).
   New localStorage keys only: syllabusSchedulerV1 (data+outbox), syllabusSchedulerActiveV1 (live Pomodoro link), syllabusSchedulerDeviceV1. */
(function(){"use strict";
var LS=localStorage,DH=6*3600*1000,SK="syllabusSchedulerV1",AK="syllabusSchedulerActiveV1",DK="syllabusSchedulerDeviceV1";
function _levelSchedKeys(){
  try{
    var lv=(typeof getAcademicLevel==="function"?getAcademicLevel():null)||LS.getItem("syllabusAcademicLevel")||"hsc";
    if(lv==="ssc") return {sk:"syllabusSchedulerV1_ssc", ak:"syllabusSchedulerActiveV1_ssc"};
  }catch(e){}
  return {sk:"syllabusSchedulerV1", ak:"syllabusSchedulerActiveV1"};
}
function _applySchedKeys(){var k=_levelSchedKeys();SK=k.sk;AK=k.ak;}
_applySchedKeys();
function g(n){try{return(0,eval)("typeof "+n+"!=='undefined'?"+n+":undefined")}catch(e){return undefined}}
function uuid(){if(window.crypto&&crypto.randomUUID)return crypto.randomUUID();return"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(c){var r=Math.random()*16|0;return(c==="x"?r:(r&3|8)).toString(16)})}
/* ---------- time (Asia/Dhaka, fixed UTC+6, no DST; all storage is UTC ms/ISO) ---------- */
function p2(n){return(n<10?"0":"")+n}
function dhaka(ms){return new Date((ms==null?Date.now():ms)+DH)}
function ymd(d){return d.getUTCFullYear()+"-"+p2(d.getUTCMonth()+1)+"-"+p2(d.getUTCDate())}
function todayKey(){return ymd(dhaka())}
function nowMin(){var d=dhaka();return d.getUTCHours()*60+d.getUTCMinutes()}
function pd(k){var a=k.split("-");return Date.UTC(+a[0],+a[1]-1,+a[2])}
function addDays(k,n){return ymd(new Date(pd(k)+n*864e5))}
function dow(k){return new Date(pd(k)).getUTCDay()}
function diffDays(a,b){return Math.round((pd(b)-pd(a))/864e5)}
function toMin(t){var a=String(t).split(":");return(+a[0])*60+(+a[1]||0)}
function fromMin(m){m=((m%1440)+1440)%1440;return p2(Math.floor(m/60))+":"+p2(m%60)}
function utcMs(dateKey,time){return pd(dateKey)+toMin(time)*60000-DH}
function mondayOf(k){return addDays(k,-((dow(k)+6)%7))}
/* ---------- store ---------- */
var S=null,listeners=[],saveT=null;
function blank(){return{v:1,routines:{},sessions:{},settings:{early:10,daily:true,dailyTime:"07:00",recoveryH:48,notif:true},outbox:[],lastPull:null,tpl:[]}}
function load(){_applySchedKeys();try{S=JSON.parse(LS.getItem(SK))}catch(e){S=null}if(!S||typeof S!=="object"||!S.routines)S=blank();S.outbox=S.outbox||[];S.tpl=S.tpl||[];S.settings=Object.assign(blank().settings,S.settings||{})}
function persist(){_applySchedKeys();try{LS.setItem(SK,JSON.stringify(S))}catch(e){}}
function emit(){clearTimeout(saveT);saveT=setTimeout(persist,60);listeners.forEach(function(f){try{f()}catch(e){}})}
function onChange(f){listeners.push(f)}
function enq(k,id,op){S.outbox=S.outbox.filter(function(o){return!(o.k===k&&o.id===id)});S.outbox.push({k:k,id:id,op:op,t:Date.now()})}
function pending(k,id){return S.outbox.some(function(o){return o.k===k&&o.id===id})}
function touchS(s){s.updated_at=new Date().toISOString();enq("s",s.id,"up")}
function touchR(r){r.updated_at=new Date().toISOString();enq("r",r.id,"up")}
/* ---------- syllabus bridge (uses the app's real BOOKS data; no second copy) ---------- */
function BOOKS(){return g("BOOKS")||{}}
function chName(b,c){var B=BOOKS();return B[b]&&B[b][c-1]||""}
function chState(b,c){var p=g("progress")||{};return p[b+"__"+c]||"not-started"}
/* ---------- generation (idempotent via occurrence key slot@date) ---------- */
var HORIZON=60;
function slotDates(r,sl){
  var out=[],t=todayKey();
  if(r.mode==="recurring"){
    var from=r.start>t?r.start:t,to=addDays(t,HORIZON);if(r.end&&r.end<to)to=r.end;
    var wk=(r.weekdays&&r.weekdays.length)?r.weekdays:[0,1,2,3,4,5,6],iv=Math.max(1,r.interval||1),m0=mondayOf(r.start);
    for(var d=from;d<=to;d=addDays(d,1)){if(wk.indexOf(dow(d))<0)continue;if(Math.floor(diffDays(m0,mondayOf(d))/7)%iv!==0)continue;out.push(d)}
  }else out=(sl.dates||[]).slice();
  return out.filter(function(d){return(r.exdates||[]).indexOf(d)<0});
}
function mkSession(r,sl,d){
  var s={id:uuid(),routine_id:r.id,slot_id:sl.id,occ:sl.id+"@"+d,date:d,time:sl.time,dur:+sl.dur||60,brk:+sl.brk||0,book:sl.book,ch:+sl.ch,ch_name:chName(sl.book,+sl.ch),status:"scheduled",actual_sec:0,completed_at:null,moved_to:null,moved_from:null,notify:Object.assign({},r.notify),notes:sl.notes||r.notes||"",override:false,manual:false};
  s.start_ms=utcMs(d,s.time);s.end_ms=s.start_ms+s.dur*60000;return s;
}
function generate(r){
  if(r.status!=="active")return 0;var n=0,have={};
  Object.keys(S.sessions).forEach(function(k){have[S.sessions[k].occ]=1});
  (r.slots||[]).forEach(function(sl){slotDates(r,sl).forEach(function(d){var occ=sl.id+"@"+d;if(have[occ])return;var s=mkSession(r,sl,d);S.sessions[s.id]=s;touchS(s);have[occ]=1;n++})});
  return n;
}
function refreshAll(){var n=0;Object.keys(S.routines).forEach(function(k){n+=generate(S.routines[k])});if(n)emit();return n}
function sessionsOf(rid){return Object.keys(S.sessions).map(function(k){return S.sessions[k]}).filter(function(s){return s.routine_id===rid})}
function isFutureOpen(s){return s.status==="scheduled"&&!s.override&&s.actual_sec===0&&s.end_ms>Date.now()}
function removeSession(s,keepTomb){delete S.sessions[s.id];enq("s",s.id,"del")}
/* regenerate: drop untouched future sessions of routine, then create again; completed/past/overridden/partial sessions are never touched */
function regenerate(r){sessionsOf(r.id).forEach(function(s){if(isFutureOpen(s))removeSession(s)});return generate(r)}
function saveRoutine(r,isNew){
  r.version=(r.version||0)+1;touchR(r);S.routines[r.id]=r;
  if(!isNew)regenerate(r);else generate(r);
  if(r.status!=="active")sessionsOf(r.id).forEach(function(s){if(isFutureOpen(s))removeSession(s)});
  emit();return r;
}
function newRoutine(o){return Object.assign({id:uuid(),name:"",mode:"single",start:todayKey(),end:null,weekdays:[],interval:1,status:"active",notes:"",notify:{early:S.settings.early,start:true,missed:true,completion:false},slots:[],exdates:[],version:0},o||{})}
function deleteRoutine(id,keepDone){
  sessionsOf(id).forEach(function(s){if(keepDone&&(s.status==="completed"||s.actual_sec>0)){s.routine_id=null;touchS(s)}else removeSession(s)});
  delete S.routines[id];enq("r",id,"del");emit();
}
function setRoutineStatus(id,st){var r=S.routines[id];if(!r)return;r.status=st;saveRoutine(r,false);if(st==="active")generate(r);emit()}
function duplicateRoutine(id){var r=S.routines[id];if(!r)return null;var c=JSON.parse(JSON.stringify(r));c.id=uuid();c.name=r.name+" (copy)";c.version=0;c.exdates=[];c.slots.forEach(function(s){s.id=uuid()});return saveRoutine(c,true)}
/* ---------- conflicts / free time ---------- */
function conflicts(startMs,endMs,ignoreId){return Object.keys(S.sessions).map(function(k){return S.sessions[k]}).filter(function(s){return s.id!==ignoreId&&(s.status==="scheduled"||s.status==="in_progress")&&s.start_ms<endMs&&s.end_ms>startMs})}
function findFree(durMin,fromMs,ignoreId){
  var step=5*60000,len=durMin*60000,t=Math.ceil((fromMs||Date.now())/step)*step;
  for(var i=0;i<7*24*12;i++,t+=step){var d=dhaka(t),m=d.getUTCHours()*60+d.getUTCMinutes();if(m<360||m+durMin>23*60+30)continue;if(!conflicts(t-5*60000,t+len+5*60000,ignoreId).length)return t}
  return null;
}
function msToParts(ms){var d=dhaka(ms);return{date:ymd(d),time:p2(d.getUTCHours())+":"+p2(d.getUTCMinutes())}}
/* ---------- session operations ---------- */
function moveSession(s,date,time,opts){
  opts=opts||{};var n=mkSession({id:s.routine_id,notify:s.notify,notes:s.notes},{id:s.slot_id||uuid(),book:s.book,ch:s.ch,time:time,dur:s.dur,brk:s.brk,notes:s.notes},date);
  n.occ=(s.slot_id||"m")+"@"+date+"#"+uuid().slice(0,6);n.slot_id=s.slot_id;n.moved_from=s.id;n.override=true;n.routine_id=s.routine_id;
  if(opts.dur)n.dur=opts.dur,n.end_ms=n.start_ms+n.dur*60000;
  S.sessions[n.id]=n;touchS(n);s.status="rescheduled";s.moved_to=n.id;touchS(s);emit();return n;
}
function setStatus(id,st,extra){var s=S.sessions[id];if(!s)return;s.status=st;if(st==="completed")s.completed_at=new Date().toISOString();if(extra)Object.assign(s,extra);touchS(s);emit();return s}
function reconcile(){
  var now=Date.now(),ch=0;
  Object.keys(S.sessions).forEach(function(k){var s=S.sessions[k];
    if(s.status==="scheduled"&&s.end_ms<now){s.status="missed";touchS(s);ch++}
    else if(s.status==="in_progress"&&s.end_ms+12*3600e3<now&&!(activeRec()&&activeRec().sid===s.id)){s.status="missed";touchS(s);ch++}});
  if(ch)emit();return ch;
}
function dispStatus(s){if(s.status==="scheduled"&&s.start_ms-Date.now()<=60*60000&&s.start_ms>Date.now())return"upcoming";return s.status}
function allSessions(){return Object.keys(S.sessions).map(function(k){return S.sessions[k]})}
function sessionsOn(d){return allSessions().filter(function(s){return s.date===d&&s.status!=="rescheduled"||(s.date===d&&s.status==="rescheduled")}).sort(function(a,b){return a.start_ms-b.start_ms})}
/* edit with scope: one | future | all (recurring). Completed sessions are never overwritten. */
function editSession(id,patch,scope){
  var s=S.sessions[id];if(!s||s.status==="completed")return false;var r=S.routines[s.routine_id];
  function applyTo(x){["book","ch","dur","brk","notes"].forEach(function(f){if(patch[f]!=null)x[f]=patch[f]});if(patch.time)x.time=patch.time;if(patch.date)x.date=patch.date;x.ch_name=chName(x.book,+x.ch);x.start_ms=utcMs(x.date,x.time);x.end_ms=x.start_ms+x.dur*60000;touchS(x)}
  if(!r||r.mode!=="recurring"||scope==="one"){applyTo(s);s.override=true;touchS(s);emit();return true}
  var sl=r.slots.filter(function(x){return x.id===s.slot_id})[0];
  function patchSlot(t){["book","ch","dur","brk","notes"].forEach(function(f){if(patch[f]!=null)t[f]=patch[f]});if(patch.time)t.time=patch.time}
  if(scope==="all"){if(sl)patchSlot(sl);saveRoutine(r,false);return true}
  if(scope==="future"){
    var r2=JSON.parse(JSON.stringify(r));r2.id=uuid();r2.start=s.date;r2.version=0;r2.exdates=(r.exdates||[]).filter(function(d){return d>=s.date});
    var map={};r2.slots.forEach(function(x){var o=x.id;x.id=uuid();map[o]=x.id});var sl2=r2.slots.filter(function(x){return x.id===map[s.slot_id]})[0];if(sl2)patchSlot(sl2);
    sessionsOf(r.id).forEach(function(x){if(x.date>=s.date&&(isFutureOpen(x)||x.id===s.id)&&x.status!=="completed")removeSession(x)});
    r.end=addDays(s.date,-1);r.version++;touchR(r);emit();saveRoutine(r2,true);return true}
  return false;
}
function deleteSession(id,scope){
  var s=S.sessions[id];if(!s)return;var r=S.routines[s.routine_id];
  if(r&&r.mode==="recurring"&&s.slot_id){
    if(scope==="all"){deleteRoutine(r.id,true);return}
    if(scope==="future"){r.end=addDays(s.date,-1);touchR(r);sessionsOf(r.id).forEach(function(x){if(x.date>=s.date&&isFutureOpen(x))removeSession(x)});emit();return}
    r.exdates=(r.exdates||[]).concat([s.date]);touchR(r);
  }
  removeSession(s);emit();
}
function copyDay(fromD,toD){var n=0;allSessions().filter(function(s){return s.date===fromD&&s.status!=="rescheduled"}).forEach(function(s){
  var r=newRoutine({name:"Copy "+fromD,mode:"single",start:toD,end:toD,slots:[{id:uuid(),book:s.book,ch:s.ch,time:s.time,dur:s.dur,brk:s.brk,dates:[toD],notes:s.notes}]});saveRoutine(r,true);n++});return n}
/* ---------- Pomodoro bridge: actual time is READ from the app's own history diff; nothing is ever written to history ---------- */
function chSecTotal(b,c){var h=g("history")||{},k=b+"__"+c,t=0;Object.keys(h).forEach(function(d){var x=h[d]&&h[d].byChapter;if(x&&x[k])t+=Number(x[k])||0});
  if(g("pendingStudyBook")===b&&Number(g("pendingStudyChapter"))===Number(c))t+=Number(g("pendingStudySeconds"))||0;return t}
function activeRec(){try{return JSON.parse(LS.getItem(AK))}catch(e){return null}}
function setActive(a){try{a?LS.setItem(AK,JSON.stringify(a)):LS.removeItem(AK)}catch(e){}}
function measured(){var a=activeRec();if(!a)return 0;return Math.max(0,Math.round(chSecTotal(a.book,a.ch)-a.base))}
function startSession(id){
  var s=S.sessions[id];if(!s)return{ok:false,reason:"missing"};var pomo=g("pomo");
  var a=activeRec();if(a&&a.sid!==id)return{ok:false,reason:"other-active",sid:a.sid};
  if(pomo&&pomo.started&&!(a&&a.sid===id))return{ok:false,reason:"pomo-busy"};
  if(!a){setActive({sid:id,book:s.book,ch:s.ch,base:chSecTotal(s.book,s.ch),acc:0,at:Date.now()})}
  if(pomo&&!pomo.started){pomo.book=s.book;pomo.chapter=+s.ch;try{savePomoState()}catch(e){}}
  s.status="in_progress";touchS(s);emit();
  try{openPomodoro()}catch(e){}return{ok:true};
}
/* bank what was measured so far into the session (actual_sec) and re-base so it can never be counted twice */
function bank(){var a=activeRec();if(!a)return 0;var s=S.sessions[a.sid],m=measured();if(s&&m>0){s.actual_sec=(s.actual_sec||0)+m;touchS(s)}a.base=chSecTotal(a.book,a.ch);setActive(a);emit();return m}
function finishActive(action,manualMin){
  var a=activeRec();if(!a)return null;var s=S.sessions[a.sid];bank();
  if(!s){setActive(null);return null}
  if(manualMin!=null&&isFinite(manualMin)&&Math.round(manualMin*60)!==s.actual_sec){s.actual_sec=Math.max(0,Math.round(manualMin*60));s.manual=true}
  if(action==="complete"){s.status="completed";s.completed_at=new Date().toISOString()}
  else if(action==="stop"){s.status=s.end_ms>Date.now()?"scheduled":"missed"}
  touchS(s);setActive(null);emit();return s;
}
/* ---------- sync ---------- */
var sync={state:"idle",err:"",last:null,busy:false};
function client(){return g("communityClient")||null}
function user(){return g("communityUser")||null}
function rRow(r,uid){return{id:r.id,user_id:uid,name:r.name,mode:r.mode,start_date:r.start,end_date:r.end,weekdays:r.weekdays||[],interval_weeks:r.interval||1,status:r.status,notes:r.notes||"",notify:r.notify||{},slots:r.slots||[],exdates:r.exdates||[],version:r.version||1,timezone:"Asia/Dhaka",updated_at:r.updated_at||new Date().toISOString()}}
function rFrom(x){return{id:x.id,name:x.name,mode:x.mode,start:x.start_date,end:x.end_date,weekdays:x.weekdays||[],interval:x.interval_weeks||1,status:x.status,notes:x.notes||"",notify:x.notify||{},slots:x.slots||[],exdates:x.exdates||[],version:x.version||1,updated_at:x.updated_at,synced:1}}
function sRow(s,uid){return{id:s.id,user_id:uid,routine_id:s.routine_id,occurrence_key:s.occ,slot_id:s.slot_id,session_date:s.date,start_at:new Date(s.start_ms).toISOString(),end_at:new Date(s.end_ms).toISOString(),duration_min:s.dur,break_min:s.brk||0,book:s.book,chapter:s.ch,chapter_name:s.ch_name,status:s.status,actual_seconds:Math.round(s.actual_sec||0),completed_at:s.completed_at,moved_to:s.moved_to,moved_from:s.moved_from,notify:s.notify||{},notes:s.notes||"",is_override:!!s.override,manual_entry:!!s.manual,updated_at:s.updated_at||new Date().toISOString()}}
function sFrom(x){var st=Date.parse(x.start_at),d=x.session_date;return{id:x.id,routine_id:x.routine_id,slot_id:x.slot_id,occ:x.occurrence_key,date:d,time:msToParts(st).time,dur:x.duration_min,brk:x.break_min||0,book:x.book,ch:x.chapter,ch_name:x.chapter_name,status:x.status,actual_sec:x.actual_seconds||0,completed_at:x.completed_at,moved_to:x.moved_to,moved_from:x.moved_from,notify:x.notify||{},notes:x.notes||"",override:!!x.is_override,manual:!!x.manual_entry,start_ms:st,end_ms:Date.parse(x.end_at),updated_at:x.updated_at,synced:1}}
function setSync(st,err){sync.state=st;sync.err=err||"";emit()}
async function pull(){
  var c=client(),u=user();if(!c||!u)return false;
  var R=await c.from("study_routines").select("*"),Q=await c.from("study_routine_sessions").select("*").limit(5000),G=await c.from("study_scheduler_settings").select("*").maybeSingle();
  if(R.error)throw R.error;if(Q.error)throw Q.error;
  var rr={},ss={};
  (R.data||[]).forEach(function(x){rr[x.id]=x});(Q.data||[]).forEach(function(x){ss[x.id]=x});
  (R.data||[]).forEach(function(x){var l=S.routines[x.id];if(!l||(!pending("r",x.id)&&x.updated_at>(l.updated_at||"")))S.routines[x.id]=rFrom(x)});
  (Q.data||[]).forEach(function(x){var l=S.sessions[x.id];if(!l||(!pending("s",x.id)&&x.updated_at>(l.updated_at||"")))S.sessions[x.id]=sFrom(x)});
  Object.keys(S.routines).forEach(function(k){if(S.routines[k].synced&&!rr[k]&&!pending("r",k))delete S.routines[k]});
  Object.keys(S.sessions).forEach(function(k){if(S.sessions[k].synced&&!ss[k]&&!pending("s",k))delete S.sessions[k]});
  if(G&&G.data&&!pending("g","me")){var d=G.data;S.settings=Object.assign(S.settings,{early:d.early_default,daily:d.daily_summary,dailyTime:(d.daily_summary_time||"07:00").slice(0,5),recoveryH:d.recovery_hours,notif:d.notifications_enabled})}
  S.lastPull=new Date().toISOString();return true;
}
async function flush(){
  var c=client(),u=user();if(!c||!u||!S.outbox.length)return true;var uid=u.id,box=S.outbox.slice(),done=[];
  function by(k,op){return box.filter(function(o){return o.k===k&&o.op===op})}
  async function chunk(arr,fn,size){for(var i=0;i<arr.length;i+=size){var e=await fn(arr.slice(i,i+size));if(e)throw e}}
  var rU=by("r","up").filter(function(o){return S.routines[o.id]}),sU=by("s","up").filter(function(o){return S.sessions[o.id]});
  await chunk(rU,async function(a){var x=await c.from("study_routines").upsert(a.map(function(o){return rRow(S.routines[o.id],uid)}),{onConflict:"id"});return x.error},100);
  await chunk(sU,async function(a){var x=await c.from("study_routine_sessions").upsert(a.map(function(o){return sRow(S.sessions[o.id],uid)}),{onConflict:"id"});return x.error},150);
  await chunk(by("s","del"),async function(a){var x=await c.from("study_routine_sessions").delete().in("id",a.map(function(o){return o.id}));return x.error},100);
  await chunk(by("r","del"),async function(a){var x=await c.from("study_routines").delete().in("id",a.map(function(o){return o.id}));return x.error},100);
  if(by("g","up").length){var st=S.settings,x=await c.from("study_scheduler_settings").upsert({user_id:uid,early_default:st.early,daily_summary:st.daily,daily_summary_time:st.dailyTime,recovery_hours:st.recoveryH,notifications_enabled:st.notif,timezone:"Asia/Dhaka",lang:document.documentElement.lang==="bn"?"bn":"en"},{onConflict:"user_id"});if(x.error)throw x.error}
  box.forEach(function(o){var cur=S.outbox.filter(function(q){return q.k===o.k&&q.id===o.id})[0];if(cur&&cur.t===o.t)S.outbox.splice(S.outbox.indexOf(cur),1);var rec=o.k==="r"?S.routines[o.id]:o.k==="s"?S.sessions[o.id]:null;if(rec&&o.op==="up")rec.synced=1});
  return true;
}
async function syncNow(){
  if(sync.busy)return;if(!navigator.onLine){setSync("offline");return}if(!client()||!user()){setSync("local");return}
  sync.busy=true;setSync("syncing");
  try{await flush();await pull();await flush();sync.last=Date.now();reconcile();refreshAll();await flush();setSync(S.outbox.length?"pending":"synced")}
  catch(e){setSync("error",(e&&e.message)||String(e))}finally{sync.busy=false}
}
function saveSettings(p){Object.assign(S.settings,p);enq("g","me","up");emit();syncNow()}
/* ---------- push ---------- */
function b64(s){var p="=".repeat((4-s.length%4)%4),b=(s+p).replace(/-/g,"+").replace(/_/g,"/"),r=atob(b),o=new Uint8Array(r.length);for(var i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o}
function cfg(){return window.SCHED_CONFIG||{}}
async function pushStatus(){
  var o={supported:"serviceWorker"in navigator&&"PushManager"in window&&"Notification"in window,permission:"Notification"in window?Notification.permission:"unsupported",configured:!!cfg().vapidPublicKey,sw:false,sub:false,server:null,loggedIn:!!user(),standalone:!!(window.matchMedia&&matchMedia("(display-mode: standalone)").matches||navigator.standalone),ios:/iPad|iPhone|iPod/.test(navigator.userAgent)};
  if(!o.supported)return o;
  try{var reg=await navigator.serviceWorker.getRegistration();o.sw=!!reg;if(reg){var sub=await reg.pushManager.getSubscription();o.sub=!!sub;o.endpoint=sub&&sub.endpoint;
    if(sub&&client()&&user()){var q=await client().from("study_push_subscriptions").select("id,enabled,status,failure_count,last_success_at").eq("endpoint",sub.endpoint).maybeSingle();o.server=q.data||null}}}catch(e){o.err=e.message}
  return o;
}
async function enablePush(){
  var st=await pushStatus();if(!st.supported)throw new Error("unsupported");if(!st.configured)throw new Error("not-configured");if(!client()||!user())throw new Error("login");
  var perm=await Notification.requestPermission();if(perm!=="granted")throw new Error("denied");
  var reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(cfg().vapidPublicKey)});
  var j=sub.toJSON(),dev=LS.getItem(DK)||uuid();LS.setItem(DK,dev);
  var x=await client().from("study_push_subscriptions").upsert({user_id:user().id,endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth,device_id:dev,user_agent:navigator.userAgent.slice(0,200),device_label:(navigator.platform||"device").slice(0,60),enabled:true,status:"active",failure_count:0,updated_at:new Date().toISOString()},{onConflict:"endpoint"});
  if(x.error)throw x.error;return true;
}
async function disablePush(){
  var reg=await navigator.serviceWorker.getRegistration(),sub=reg&&await reg.pushManager.getSubscription();
  if(sub){try{if(client()&&user())await client().from("study_push_subscriptions").delete().eq("endpoint",sub.endpoint)}catch(e){}await sub.unsubscribe()}return true;
}
async function testPush(){var r=await client().functions.invoke("send-study-notifications",{body:{action:"test"}});if(r.error)throw r.error;return r.data}
async function revalidatePush(){var st=await pushStatus();if(st.permission==="granted"&&st.configured&&st.sub&&!st.server&&user())await enablePush();return pushStatus()}
async function snooze(sid,min){var r=await client().rpc("snooze_study_session",{p_session_id:sid,p_minutes:min||10});if(r.error)throw r.error;return true}
/* ---------- boot ---------- */
load();
window.SchedCore={get S(){return S},sync:sync,uuid:uuid,todayKey:todayKey,nowMin:nowMin,addDays:addDays,dow:dow,diffDays:diffDays,toMin:toMin,fromMin:fromMin,utcMs:utcMs,mondayOf:mondayOf,dhaka:dhaka,ymd:ymd,msToParts:msToParts,
 BOOKS:BOOKS,chName:chName,chState:chState,newRoutine:newRoutine,saveRoutine:saveRoutine,deleteRoutine:deleteRoutine,setRoutineStatus:setRoutineStatus,duplicateRoutine:duplicateRoutine,generate:generate,refreshAll:refreshAll,sessionsOf:sessionsOf,reloadFromKey:function(k){if(k)SK=k;_applySchedKeys();load();try{if(typeof refreshAll==="function")refreshAll();}catch(e){}},
 conflicts:conflicts,findFree:findFree,moveSession:moveSession,setStatus:setStatus,reconcile:reconcile,dispStatus:dispStatus,allSessions:allSessions,editSession:editSession,deleteSession:deleteSession,copyDay:copyDay,
 chSecTotal:chSecTotal,activeRec:activeRec,setActive:setActive,measured:measured,startSession:startSession,bank:bank,finishActive:finishActive,
 syncNow:syncNow,saveSettings:saveSettings,pushStatus:pushStatus,enablePush:enablePush,disablePush:disablePush,testPush:testPush,revalidatePush:revalidatePush,snooze:snooze,onChange:onChange,emit:emit,persist:persist,reload:load,resetAll:function(){S=blank();persist();emit()},sRow:sRow,rRow:rRow,sFrom:sFrom};
window.addEventListener("online",function(){syncNow()});
document.addEventListener("visibilitychange",function(){if(!document.hidden){reconcile();refreshAll();syncNow()}});
window.addEventListener("pagehide",persist);
setTimeout(function(){reconcile();refreshAll();syncNow()},1200);
setInterval(function(){if(!document.hidden){if(reconcile())syncNow()}},60000);
setInterval(function(){if(!document.hidden&&navigator.onLine&&S.outbox.length)syncNow()},45000);
})();
