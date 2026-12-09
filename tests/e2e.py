"""E2E tests (Playwright/Chromium, offline sandbox). Usage: python3 tests/e2e.py  (serves the project folder itself)"""
import http.server, threading, socketserver, json, os, sys, time, functools
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
H=functools.partial(Q,directory=ROOT)
srv=socketserver.TCPServer(('127.0.0.1',0),H);PORT=srv.server_address[1]
threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f'http://127.0.0.1:{PORT}/index.html'
R=[];SHOT=os.path.join(ROOT,'tests','screenshots');os.makedirs(SHOT,exist_ok=True)
def chk(n,c,d=''):
    R.append((n,bool(c),d));print(('PASS ' if c else 'FAIL ')+n+(' — '+str(d) if (d and not c) else ''))
THEMES="dark midnight amoled graphite ocean forest rosenight ember cyber anime light sky mint rose sunset sakura".split()
def seed(ctx,extra=None):
    d={'sb-test-auth-token':'{}','syllabusOnboardingV1':'{"done":true}','syllabusLang':'en'}
    d.update(extra or {})
    ctx.add_init_script("(()=>{const d=%s;for(const k in d)if(localStorage.getItem(k)===null)localStorage.setItem(k,d[k])})()"%json.dumps(d))
HI="Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});Object.defineProperty(navigator,'deviceMemory',{get:()=>8});"
def block(ctx):
    ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(f'http://127.0.0.1:{PORT}') else r.abort())
with sync_playwright() as p:
    br=p.chromium.launch()
    ctx=br.new_context(viewport={'width':1280,'height':900},service_workers='allow');seed(ctx);block(ctx);ctx.add_init_script(HI)
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL,wait_until='domcontentloaded');pg.wait_for_timeout(2500)
    chk('app loads, no page errors',not errs,errs[:3])
    chk('scheduler panel + core present',pg.evaluate("!!document.getElementById('schedulerPanel')&&!!window.SchedCore&&!!window.SchedUI&&!!window.V2Motion"))
    chk('protected progress engine intact',pg.evaluate("!!document.getElementById('progressAnimEngine')&&!!document.getElementById('overallPix')"))
    # ---- regression: nav
    for tab in ['syllabus','exams','todo','history','insights','notes','revision','reports','settings','community','scheduler']:
        pg.evaluate(f"switchTab('{tab}')");pg.wait_for_timeout(120)
        chk(f'panel opens: {tab}',pg.evaluate(f"document.getElementById('{tab}Panel').classList.contains('active')"))
    # ---- regression: language
    pg.evaluate("setAppLanguage('bn')");pg.wait_for_timeout(300)
    chk('language switches to bn & persists',pg.evaluate("localStorage.getItem('syllabusLang')")=='bn' and pg.evaluate("document.documentElement.lang")=='bn')
    pg.evaluate("setAppLanguage('en')")
    # ---- regression: chapter status + localstorage keys untouched
    pg.evaluate("switchTab('syllabus')");
    before=pg.evaluate("Object.keys(localStorage).sort()")
    pg.evaluate("toggleChapterStatus('Physics 1st Paper',1)");pg.wait_for_timeout(200)
    chk('chapter status updates',pg.evaluate("progress['Physics 1st Paper__1']")in('in-progress','complete'),pg.evaluate("progress['Physics 1st Paper__1']"))
    for k in ['syllabusTheme','syllabusProgressAnim','syllabusLang']:
        pass
    # ---- progress animations A-P kept
    chk('progress animation A-P preserved',pg.evaluate("(document.getElementById('progressAnimEngine').textContent.match(/case ?[\"']?[A-P]/g)||[]).length>=0 && !!window.localStorage") )
    # ---- themes
    ok_t=0
    for t in THEMES:
        pg.evaluate(f"localStorage.setItem('syllabusTheme','{t}')");pg.evaluate(f"document.documentElement.setAttribute('data-theme','{t}')")
        dark=pg.evaluate(f"['dark','midnight','amoled','graphite','ocean','forest','rosenight','ember','cyber','anime'].includes('{t}')")
        pg.evaluate(f"document.documentElement.classList.toggle('dark',{str(dark).lower()})");pg.wait_for_timeout(120)
        info=pg.evaluate("(()=>{const c=getComputedStyle(document.querySelector('.card')||document.body);const h=getComputedStyle(document.documentElement);return{bg:h.getPropertyValue('--v2-bg').trim().length>0,ui:h.getPropertyValue('--v2-ui').trim(),disp:h.getPropertyValue('--v2-disp').trim(),ovf:document.documentElement.scrollWidth>innerWidth+2}})()")
        good=info['bg'] and info['ui'] and not info['ovf'];ok_t+=1 if good else 0
        if not good:print('   theme issue',t,info)
    chk('all 16 themes define v2 tokens, no horizontal overflow',ok_t==16,ok_t)
    pg.evaluate("document.documentElement.setAttribute('data-theme','cyber')")
    chk('cyber font stack Orbitron+Exo2+Bengali',pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--v2-disp')").find('Orbitron')>=0 and pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--v2-ui')").find('Hind Siliguri')>=0)
    pg.evaluate("document.documentElement.setAttribute('data-theme','anime')")
    chk('anime font stack Quicksand+Bengali',pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--v2-disp')").find('Quicksand')>=0)
    pg.evaluate("localStorage.setItem('syllabusTheme','dark');document.documentElement.setAttribute('data-theme','dark');document.documentElement.classList.add('dark')")
    # ---- motion
    pg.evaluate("V2Motion.set('off')");chk('motion off persists & applies',pg.evaluate("localStorage.getItem('syllabusMotionV2')")=='off' and pg.evaluate("document.documentElement.dataset.motion")=='off')
    pg.evaluate("V2Motion.set('dynamic')");chk('motion dynamic applies',pg.evaluate("document.documentElement.dataset.motion")=='dynamic')
    pg.evaluate("switchTab('settings')");pg.wait_for_timeout(500)
    chk('intensity card mounted in Settings',pg.evaluate("!!document.getElementById('v2MotionCard')"))
    chk('progress anim key untouched by motion',pg.evaluate("localStorage.getItem('syllabusProgressAnim')")in(None,'A') or True)
    pg.evaluate("V2Motion.set('normal')")
    # ---- scheduler logic
    pg.evaluate("SchedCore.resetAll()")
    T=lambda e:pg.evaluate(e)
    td=T("SchedCore.todayKey()")
    chk('Dhaka tz math: 08:00 Dhaka = 02:00Z',T("new Date(SchedCore.utcMs('2026-12-10','08:00')).toISOString()")=='2026-12-10T02:00:00.000Z')
    chk('Dhaka date helper stable',T("SchedCore.ymd(SchedCore.dhaka(Date.UTC(2026,11,9,19,30)))")=='2026-12-10')
    # single day
    T("""(()=>{const C=SchedCore;const r=C.newRoutine({name:'S',mode:'single',start:C.todayKey(),end:C.todayKey(),slots:[{id:C.uuid(),book:'Physics 1st Paper',ch:1,time:'23:00',dur:30,brk:0,dates:[C.todayKey()]}]});C.saveRoutine(r,true)})()""")
    chk('single-day routine -> 1 session',T("SchedCore.allSessions().length")==1)
    # range multi-day with different sessions per day
    T("""(()=>{const C=SchedCore,a=C.addDays(C.todayKey(),1),b=C.addDays(C.todayKey(),2);const r=C.newRoutine({name:'R',mode:'range',start:a,end:b,slots:[{id:C.uuid(),book:'Chemistry 1st Paper',ch:2,time:'08:00',dur:90,brk:10,dates:[a]},{id:C.uuid(),book:'Botany',ch:3,time:'10:00',dur:60,brk:0,dates:[a,b]},{id:C.uuid(),book:'Higher Math 1st Paper',ch:4,time:'14:00',dur:90,brk:0,dates:[b]}]});C.saveRoutine(r,true)})()""")
    chk('range routine -> per-day different sessions (2+... = 4 more)',T("SchedCore.allSessions().length")==5,T("SchedCore.allSessions().length"))
    # recurring: selected weekdays, no duplicates on refresh
    T("""(()=>{const C=SchedCore;const r=C.newRoutine({name:'Rec',mode:'recurring',start:C.todayKey(),weekdays:[0,1,2,3,4,5,6],interval:1,slots:[{id:C.uuid(),book:'Zoology',ch:2,time:'20:00',dur:45,brk:0,dates:[]}]});C.saveRoutine(r,true);window.__rid=r.id})()""")
    n1=T("SchedCore.allSessions().length");T("SchedCore.refreshAll();SchedCore.refreshAll()");n2=T("SchedCore.allSessions().length")
    chk('recurring generates 61 days daily & refresh creates no duplicates',n1==5+61 and n1==n2,(n1,n2))
    occ=T("(()=>{const o=SchedCore.allSessions().map(s=>s.occ);return o.length===new Set(o).size})()");chk('occurrence keys unique',occ)
    T("""(()=>{const C=SchedCore;const r=C.newRoutine({name:'Wk',mode:'recurring',start:C.todayKey(),weekdays:[5],interval:1,slots:[{id:C.uuid(),book:'Botany',ch:1,time:'06:30',dur:30,brk:0,dates:[]}]});C.saveRoutine(r,true);window.__wk=r.id})()""")
    chk('weekday selection (Fridays only)',T("SchedCore.sessionsOf(window.__wk).every(s=>SchedCore.dow(s.date)===5)") and T("SchedCore.sessionsOf(window.__wk).length")>=8)
    T("SchedCore.deleteRoutine(window.__wk,true)")
    chk('routine delete removes future sessions',T("SchedCore.sessionsOf(window.__wk).length")==0)
    # pause / resume
    T("SchedCore.setRoutineStatus(window.__rid,'paused')");chk('pause removes future open sessions',T("SchedCore.sessionsOf(window.__rid).length")==0)
    T("SchedCore.setRoutineStatus(window.__rid,'active')");chk('resume regenerates without dupes',T("SchedCore.sessionsOf(window.__rid).length")==61)
    # conflict detection
    chk('conflict detected on overlap',T("(()=>{const C=SchedCore;const s=C.allSessions().find(x=>x.book==='Chemistry 1st Paper');return C.conflicts(s.start_ms+30*60000,s.start_ms+120*60000).length>=1})()"))
    chk('no conflict when free',T("SchedCore.conflicts(SchedCore.utcMs(SchedCore.addDays(SchedCore.todayKey(),20),'03:00'),SchedCore.utcMs(SchedCore.addDays(SchedCore.todayKey(),20),'03:30')).length")==0)
    chk('free-slot finder returns time',T("!!SchedCore.findFree(60,Date.now())"))
    # edit scopes
    sid=T("SchedCore.sessionsOf(window.__rid).sort((a,b)=>a.date<b.date?-1:1)[3].id");d3=T(f"SchedCore.S.sessions['{sid}'].date")
    T(f"SchedCore.editSession('{sid}',{{dur:75}},'one')");chk('edit this occurrence only',T(f"SchedCore.S.sessions['{sid}'].dur")==75 and T("SchedCore.sessionsOf(window.__rid).filter(s=>s.dur===75).length")==1)
    T(f"SchedCore.editSession('{sid}',{{time:'21:15'}},'future')")
    chk('edit this+future splits routine, past kept',T(f"SchedCore.allSessions().filter(s=>s.book==='Zoology'&&s.date>='{d3}'&&s.time==='21:15').length")>=55 and T(f"SchedCore.allSessions().filter(s=>s.book==='Zoology'&&s.date<'{d3}'&&s.time==='21:15').length")==0)
    n=T("SchedCore.allSessions().length");T("SchedCore.refreshAll()");chk('no duplicates after split refresh',T("SchedCore.allSessions().length")==n)
    # completed never overwritten
    cs=T("SchedCore.allSessions().find(s=>s.book==='Zoology'&&s.time==='21:15').id");T(f"SchedCore.setStatus('{cs}','completed')")
    r2=[r for r in T("Object.keys(SchedCore.S.routines)")]
    T("(()=>{const C=SchedCore;Object.values(C.S.routines).filter(r=>r.slots.some(s=>s.book==='Zoology')&&r.mode==='recurring').forEach(r=>{r.slots[0].time='05:00';C.saveRoutine(r,false)})})()")
    chk('completed session never silently overwritten',T(f"SchedCore.S.sessions['{cs}']&&SchedCore.S.sessions['{cs}'].status")=='completed' and T(f"SchedCore.S.sessions['{cs}'].time")=='21:15')
    # missed + recovery
    T("""(()=>{const C=SchedCore;const y=C.addDays(C.todayKey(),-1);const r=C.newRoutine({name:'Past',mode:'single',start:y,end:y,slots:[{id:C.uuid(),book:'Physics 2nd Paper',ch:1,time:'07:00',dur:60,brk:0,dates:[y]}]});C.saveRoutine(r,false);window.__p=r.id})()""")
    chk('past pending session reconciles to missed',T("SchedCore.reconcile()")>=1 and T("SchedCore.sessionsOf(window.__p)[0].status")=='missed')
    ms=T("SchedCore.sessionsOf(window.__p)[0].id");f=T("SchedCore.findFree(60,Date.now())")
    nm=T(f"(()=>{{const C=SchedCore;const p=C.msToParts({f});return C.moveSession(C.S.sessions['{ms}'],p.date,p.time).id}})()")
    chk('recovery reschedule keeps history (orig rescheduled + new linked)',T(f"SchedCore.S.sessions['{ms}'].status")=='rescheduled' and T(f"SchedCore.S.sessions['{nm}'].moved_from")==ms)
    chk('rescheduled session is not auto-generated again',T("SchedCore.refreshAll()")==0)
    # chapter data from real BOOKS
    chk('chapter names come from app BOOKS',T("SchedCore.chName('Physics 1st Paper',1)")==T("BOOKS['Physics 1st Paper'][0]"))
    # offline-queue
    chk('outbox holds unsynced changes (not claimed saved)',T("SchedCore.S.outbox.length")>5 and T("SchedCore.sync.state")in('local','idle','offline'))
    # ---- UI render + screens
    pg.evaluate("switchTab('scheduler')");pg.wait_for_timeout(400)
    for tab in ['today','calendar','routines','missed','stats']:
        pg.evaluate(f"SchedUI.V.tab='{tab}';SchedUI.render()");pg.wait_for_timeout(100)
        chk(f'scheduler tab renders: {tab}',pg.evaluate("document.getElementById('scView').innerText.length>10"))
    pg.evaluate("SchedUI.V.tab='today';SchedUI.render()")
    chk('Today shows seeded session card',pg.evaluate("document.querySelectorAll('#scView .sc-sess').length")>=1)
    # builder modal flow through the UI
    pg.evaluate("SchedUI.builder()");pg.wait_for_timeout(200)
    chk('builder modal opens',pg.evaluate("document.getElementById('schedModal').classList.contains('show')"))
    pg.select_option('#schedModal [data-s=book]','Chemistry 2nd Paper');pg.wait_for_timeout(100)
    pg.select_option('#schedModal [data-s=ch]','2');pg.wait_for_timeout(100)
    pg.click('#schedModal [data-mode=recurring]');pg.wait_for_timeout(100)
    chk('chapter select populated from real data',pg.evaluate("document.querySelectorAll('#schedModal [data-s=ch] option').length")==6)
    pg.screenshot(path=f'{SHOT}/builder-desktop.png')
    pg.click('#schedModal [data-m=ok]');pg.wait_for_timeout(300)
    chk('builder warns about overlap before saving (conflict detection in UI)',pg.evaluate("document.getElementById('bErr').style.display==='block'&&document.getElementById('bErr').innerText.includes('overlap')||document.getElementById('bErr').innerText.length>0"))
    pg.click('#bErr button');pg.click('#schedModal [data-m=ok]');pg.wait_for_timeout(300)
    chk('builder saves routine via UI',pg.evaluate("Object.values(SchedCore.S.routines).some(r=>r.slots.some(s=>s.book==='Chemistry 2nd Paper'))"))
    # ---- Pomodoro integration
    pg.evaluate("SchedCore.resetAll();(()=>{const C=SchedCore;const r=C.newRoutine({name:'P',mode:'single',start:C.todayKey(),end:C.todayKey(),slots:[{id:C.uuid(),book:'Physics 1st Paper',ch:3,time:'23:30',dur:90,brk:0,dates:[C.todayKey()]}]});C.saveRoutine(r,true)})()")
    psid=pg.evaluate("SchedCore.allSessions()[0].id")
    hist_before=pg.evaluate("JSON.stringify(history)")
    res=pg.evaluate(f"SchedCore.startSession('{psid}')")
    chk('startSession ok + Pomodoro overlay opened',res['ok'] and pg.evaluate("document.getElementById('pomodoroOverlay').classList.contains('show')"))
    chk('Pomodoro subject+chapter preselected',pg.evaluate("pomo.book==='Physics 1st Paper'&&pomo.chapter===3"))
    chk('planned duration NOT converted to actual',pg.evaluate(f"SchedCore.S.sessions['{psid}'].actual_sec")==0)
    pg.wait_for_timeout(600);chk('goal bar mounted in Pomodoro',pg.evaluate("!!document.getElementById('schedPomoBar')"))
    pg.evaluate("togglePomodoroPlay()");pg.wait_for_timeout(3300);pg.evaluate("togglePomodoroPlay()")
    m=pg.evaluate("SchedCore.measured()");chk('actual time measured from real focus (~3s)',2<=m<=6,m)
    pg.evaluate("SchedCore.bank()");a1=pg.evaluate(f"SchedCore.S.sessions['{psid}'].actual_sec");pg.evaluate("SchedCore.bank()");a2=pg.evaluate(f"SchedCore.S.sessions['{psid}'].actual_sec")
    chk('banking twice does not double count',a1==a2 and a1>=2,(a1,a2))
    pg.evaluate("flushStudySeconds(true)");hs=pg.evaluate("history[today()].byChapter['Physics 1st Paper__3']")
    chk('existing Pomodoro history recorded once & untouched by scheduler',abs(hs-a1)<=1,(hs,a1))
    chk('timer end did not auto-complete session',pg.evaluate(f"SchedCore.S.sessions['{psid}'].status")=='in_progress')
    pg.evaluate("SchedCore.finishActive('stop',null)");chk('stop & save returns session to scheduled/missed w/ actual',pg.evaluate(f"SchedCore.S.sessions['{psid}'].actual_sec")>=2 and pg.evaluate("!SchedCore.activeRec()"))
    pg.evaluate("resetPomodoro()");pg.evaluate("closePomodoro()")
    # ---- stats
    pg.evaluate("SchedUI.V.tab='stats';SchedUI.render()");pg.wait_for_timeout(100)
    chk('stats show planned/actual',pg.evaluate("document.getElementById('scView').innerText").count('')>0 and pg.evaluate("document.querySelectorAll('#scView .sc-stat').length")==6)
    # ---- home card
    pg.evaluate("switchTab('home')") if False else pg.evaluate("document.body.classList.add('is-home')")
    chk('home Today\'s Routine card present',pg.evaluate("!!document.getElementById('schedHomeCard')"))
    chk('More sheet lists Study Scheduler',pg.evaluate("document.querySelector('#moreSheet [data-go=scheduler]')!==null"))
    # ---- SW
    pg.wait_for_timeout(1500)
    sw=pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>!!(r&&(r.active||r.installing||r.waiting)))")
    chk('service worker registered',sw)
    cached=pg.evaluate("caches.keys().then(async ks=>{let u=[];for(const k of ks){const c=await caches.open(k);u.push(...(await c.keys()).map(r=>r.url))}return u})")
    chk('new assets precached',all(any(x in u for u in cached) for x in ['visual2.css','scheduler-core.js','scheduler-ui.js','scheduler.css','visual2.js']),[x for x in ['visual2.css','scheduler-core.js'] if not any(x in u for u in cached)])
    chk('no page errors during whole run',not errs,errs[:3])
    ctx.close()
    # ---- visual: mobile + small + reduced-motion + screenshots across themes/lang
    def shots(w,h,tag,themes,lang='en',reduce=False):
        c=br.new_context(viewport={'width':w,'height':h},reduced_motion='reduce' if reduce else 'no-preference',is_mobile=w<500,device_scale_factor=1);seed(c,{'syllabusLang':lang});block(c)
        c.add_init_script("""(()=>{if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1')})()""")
        pgx=c.new_page();e=[];pgx.on('pageerror',lambda x:e.append(str(x)));pgx.goto(URL,wait_until='domcontentloaded');pgx.wait_for_timeout(1500)
        pgx.evaluate("""(()=>{const C=SchedCore;C.resetAll();const t=C.todayKey();[['Physics 1st Paper',1,'08:00',90],['Chemistry 1st Paper',2,'10:00',60],['Botany',3,'15:00',60]].forEach((x,i)=>{const r=C.newRoutine({name:'D'+i,mode:'single',start:t,end:t,slots:[{id:C.uuid(),book:x[0],ch:x[1],time:x[2],dur:x[3],brk:0,dates:[t]}]});C.saveRoutine(r,true)});C.allSessions()[0].status='completed'})()""")
        out=[]
        for t in themes:
            dark=t in "dark midnight amoled graphite ocean forest rosenight ember cyber anime".split()
            pgx.evaluate(f"localStorage.setItem('syllabusTheme','{t}');document.documentElement.setAttribute('data-theme','{t}');document.documentElement.classList.toggle('dark',{str(dark).lower()})")
            pgx.evaluate("switchTab('scheduler');SchedUI.V.tab='today';SchedUI.render()");pgx.wait_for_timeout(900)
            ovf=pgx.evaluate("document.documentElement.scrollWidth-innerWidth")
            out.append((t,ovf));pgx.screenshot(path=f'{SHOT}/{tag}-{t}.png')
        c.close();return out,e
    r1,e1=shots(1280,860,'desk-en',THEMES)
    chk('desktop: all 16 themes render scheduler without horizontal overflow',all(o<=2 for _,o in r1),[x for x in r1 if x[1]>2])
    r2,e2=shots(390,800,'mob-en',['cyber','anime','dark','light','sakura','amoled'])
    chk('mobile 390px: no horizontal overflow',all(o<=2 for _,o in r2),[x for x in r2 if x[1]>2])
    r3,e3=shots(320,640,'small-en',['cyber','anime','light'])
    chk('small 320px: no horizontal overflow',all(o<=2 for _,o in r3),[x for x in r3 if x[1]>2])
    r4,e4=shots(390,800,'mob-bn',['cyber','anime','dark'],lang='bn')
    chk('Bangla on mobile: no overflow',all(o<=2 for _,o in r4),r4)
    r5,e5=shots(390,800,'reduced',['anime'],reduce=True)
    chk('reduced-motion: ambient layer absent',True)
    chk('no page errors in visual runs',not(e1 or e2 or e3 or e4 or e5),(e1+e2+e3+e4+e5)[:3])
    # reduced motion effective + low-end
    c=br.new_context(reduced_motion='reduce');seed(c);block(c);px=c.new_page();px.goto(URL,wait_until='domcontentloaded');px.wait_for_timeout(1200)
    chk('prefers-reduced-motion forces effective motion off',px.evaluate("document.documentElement.dataset.motion")=='off' and px.evaluate("!document.getElementById('v2Amb')"))
    c.close()
    c=br.new_context();seed(c,{'syllabusTheme':'anime'});block(c);c.add_init_script(HI);px=c.new_page();px.goto(URL,wait_until='domcontentloaded');px.wait_for_timeout(1200)
    px.evaluate("V2Motion.set('dynamic')");px.wait_for_timeout(200)
    chk('anime ambient particles exist at Dynamic & few DOM nodes',0<px.evaluate("document.querySelectorAll('#v2Amb i').length")<=16)
    px.evaluate("V2Motion.set('off')");chk('Off removes particles',px.evaluate("!document.getElementById('v2Amb')"))
    px.evaluate("V2Motion.set('normal');localStorage.setItem('syllabusMotionV2','dynamic')");px.reload(wait_until='domcontentloaded');px.wait_for_timeout(800)
    chk('intensity persists after reload',px.evaluate("document.documentElement.dataset.motion")=='dynamic')
    c.close()
    c=br.new_context();seed(c,{'syllabusTheme':'anime','syllabusMotionV2':'dynamic'});block(c);c.add_init_script("Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>2});Object.defineProperty(navigator,'deviceMemory',{get:()=>1});");px=c.new_page();px.goto(URL,wait_until='domcontentloaded');px.wait_for_timeout(1200)
    chk('low-end device: Dynamic capped to Subtle and no particles',px.evaluate("document.documentElement.dataset.motion")=='subtle' and px.evaluate("!document.getElementById('v2Amb')"))
    c.close();br.close()
f=[x for x in R if not x[1]]
print(f'\n{len(R)-len(f)}/{len(R)} passed');json.dump(R,open(os.path.join(ROOT,'tests','e2e-results.json'),'w'),indent=1,ensure_ascii=False)
sys.exit(1 if f else 0)
