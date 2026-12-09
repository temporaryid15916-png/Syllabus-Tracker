/* Visual Experience 2.0 — motion controller. New key: syllabusMotionV2. Independent of #progressAnimEngine / syllabusProgressAnim. */
(function(){"use strict";
var KEY="syllabusMotionV2",LV=["off","subtle","normal","dynamic"],root=document.documentElement,LS=localStorage;
var mq=window.matchMedia?matchMedia("(prefers-reduced-motion: reduce)"):{matches:false,addEventListener:function(){}};
var lowEnd=(navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2);
function pref(){var v=LS.getItem(KEY);return LV.indexOf(v)>-1?v:(lowEnd?"subtle":"normal")}
function effective(){var p=pref();if(mq.matches)return"off";if(lowEnd&&p==="dynamic")return"subtle";return p}
function isDark(){return root.classList.contains("dark")}
var amb=null,fx=null;
function theme(){return root.getAttribute("data-theme")||"dark"}
function buildAmbient(){
  if(amb){amb.remove();amb=null}
  var e=effective(),t=theme();
  if(e==="off"||e==="subtle"||lowEnd||innerWidth<700&&e!=="dynamic")return;
  if(["anime","sakura","cyber","rosenight"].indexOf(t)<0)return;
  amb=document.createElement("div");amb.id="v2Amb";amb.setAttribute("aria-hidden","true");
  var n=e==="dynamic"?14:8,cols={anime:["#fff","#ffd0ec","#cdd8ff"],sakura:["#f9a8c9","#fbc4da","#fdd5b0"],cyber:["#00e5ff","#38bdf8","#34f5c5"],rosenight:["#f9a8d4","#e9b4ff"]}[t];
  for(var i=0;i<n;i++){var s=document.createElement("i"),sz=(t==="cyber"?3:5+Math.random()*9)|0;
    s.style.cssText="--x:"+(Math.random()*100).toFixed(1)+"%;--s:"+sz+"px;--c:"+cols[i%cols.length]+";--t:"+(14+Math.random()*14).toFixed(1)+"s;--d:-"+(Math.random()*20).toFixed(1)+"s;--dx:"+((Math.random()-.5)*120|0)+"px"+(t==="cyber"?";border-radius:0":"");
    amb.appendChild(s)}
  document.body.appendChild(amb);
}
function apply(){root.setAttribute("data-motion",effective());buildAmbient();syncUI()}
function setLevel(l){if(LV.indexOf(l)<0)return;try{LS.setItem(KEY,l)}catch(e){}apply()}
function celebrate(kind){
  var e=effective();if(e==="off")return;
  if(!fx){fx=document.createElement("div");fx.id="v2Fx";fx.setAttribute("aria-hidden","true");document.body.appendChild(fx)}
  var t=theme(),n=e==="subtle"?8:e==="normal"?16:26;if(lowEnd)n=Math.min(n,8);
  var pal=t==="cyber"?["#00e5ff","#3b82f6","#34f5c5"]:t==="anime"||t==="sakura"?["#ff8fc7","#c3a2ff","#ffe08a","#9fb8ff"]:["var(--primary)","var(--purple,#a78bfa)","#fbbf24","#34d399"];
  var cx=innerWidth/2,cy=innerHeight*.38,frag=document.createDocumentFragment(),made=[];
  for(var i=0;i<n;i++){var p=document.createElement("i"),a=Math.PI*2*i/n+Math.random()*.4,d=90+Math.random()*(e==="dynamic"?190:120);
    p.style.cssText="--x:"+cx+"px;--y:"+cy+"px;--s:"+(t==="cyber"?6:6+Math.random()*7|0)+"px;--c:"+pal[i%pal.length]+";--dx:"+(Math.cos(a)*d|0)+"px;--dy:"+(Math.sin(a)*d-30|0)+"px;--r:"+(Math.random()*360|0)+"deg;--t:"+(700+Math.random()*500|0)+"ms;--br:"+(t==="cyber"?"0":t==="sakura"||t==="anime"?"60% 40% 60% 40%":"50%");
    frag.appendChild(p);made.push(p)}
  fx.appendChild(frag);setTimeout(function(){made.forEach(function(m){m.remove()})},1400);
}
function syncUI(){var c=document.getElementById("v2MotionCard");if(!c)return;var p=pref();[].forEach.call(c.querySelectorAll("button[data-lv]"),function(b){b.classList.toggle("primary",b.dataset.lv===p);b.setAttribute("aria-pressed",b.dataset.lv===p)});
  var n=c.querySelector("[data-note]");if(n){var bn=root.lang==="bn";n.textContent=mq.matches?(bn?"সিস্টেমে ‘রিডিউস মোশন’ চালু — অ্যানিমেশন বন্ধ থাকছে।":"System ‘reduce motion’ is on — animations are disabled."):lowEnd?(bn?"কম-শক্তির ডিভাইস শনাক্ত — ‘ডায়নামিক’ সীমিত করা হয়েছে।":"Low-power device detected — ‘Dynamic’ is capped."):""}}
var TXT={en:{h:"✨ Animation intensity",p:"Controls interface effects only. Your progress-animation style (A–P) is separate.",off:"Off",subtle:"Subtle",normal:"Normal",dynamic:"Dynamic"},bn:{h:"✨ অ্যানিমেশনের মাত্রা",p:"শুধু ইন্টারফেসের ইফেক্ট নিয়ন্ত্রণ করে। প্রগ্রেস অ্যানিমেশন (A–P) আলাদা।",off:"বন্ধ",subtle:"হালকা",normal:"স্বাভাবিক",dynamic:"ডায়নামিক"}};
function mountCard(host){
  if(!host||document.getElementById("v2MotionCard"))return;var L=TXT[root.lang==="bn"?"bn":"en"];
  var c=document.createElement("div");c.id="v2MotionCard";c.className="st-card";
  c.innerHTML='<div class="st-pad"><h3 style="margin:0 0 4px">'+L.h+'</h3><p class="sub" style="margin:0 0 10px">'+L.p+'</p><div style="display:flex;gap:6px;flex-wrap:wrap">'+LV.map(function(v){return'<button type="button" class="btn" data-lv="'+v+'">'+L[v]+'</button>'}).join("")+'</div><p class="sub" data-note style="margin:8px 0 0"></p></div>';
  c.addEventListener("click",function(e){var b=e.target.closest("button[data-lv]");if(b){setLevel(b.dataset.lv);if(b.dataset.lv!=="off")celebrate("pick")}});
  host.appendChild(c);syncUI();
}
function watchSettings(){
  var sp=document.getElementById("settingsPanel");if(!sp)return;
  var fn=function(){var h=document.getElementById("stGroups");if(h)mountCard(h)};fn();
  new MutationObserver(fn).observe(sp,{childList:true,subtree:true});
}
function init(){
  apply();watchSettings();
  new MutationObserver(function(){root.classList.add("v2-theming");setTimeout(function(){root.classList.remove("v2-theming")},500);buildAmbient()}).observe(root,{attributes:true,attributeFilter:["data-theme"]});
  new MutationObserver(function(){var c=document.getElementById("v2MotionCard");if(c){c.remove();watchSettings()}}).observe(root,{attributes:true,attributeFilter:["lang"]});
  document.addEventListener("visibilitychange",function(){root.classList.toggle("v2-paused",document.hidden)});
  (mq.addEventListener?mq.addEventListener("change",apply):mq.addListener&&mq.addListener(apply));
  var ot=window.toast;
  if(typeof ot==="function"&&!ot.__v2){var w=function(m){var r=ot.apply(this,arguments);try{if(/level up|লেভেল আপ|goal reached|লক্ষ্য পূরণ|achievement|🏆|streak|🔥/i.test(String(m)))celebrate("toast")}catch(e){}return r};w.__v2=1;window.toast=w}
}
window.V2Motion={set:setLevel,get:pref,effective:effective,celebrate:celebrate,mount:mountCard};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
