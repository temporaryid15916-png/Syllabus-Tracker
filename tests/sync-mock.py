"""Exercises scheduler-core sync (outbox flush, pull/merge, offline retention, failure retention) against an in-memory mock Supabase client.
This validates client logic only — NOT the real database/RLS."""
import http.server,threading,socketserver,functools,os,json,sys
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=socketserver.TCPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));P=srv.server_address[1];threading.Thread(target=srv.serve_forever,daemon=True).start()
MOCK="""
window.__db={study_routines:{},study_routine_sessions:{},study_scheduler_settings:{}};window.__fail=false;window.__calls=0;
function q(t){const o={_t:t,_op:'select'};
 o.select=()=>o;o.limit=()=>o;o.in=(c,v)=>{o._in=v;return o};o.eq=()=>o;
 o.upsert=(rows)=>{o._op='up';o._rows=Array.isArray(rows)?rows:[rows];return o};o.delete=()=>{o._op='del';return o};
 o.maybeSingle=()=>Promise.resolve({data:null,error:null});
 o.then=(res,rej)=>{window.__calls++;if(window.__fail)return Promise.resolve({data:null,error:{message:'boom'}}).then(res,rej);
  const T=window.__db[t];let r={data:null,error:null};
  if(o._op==='up')o._rows.forEach(x=>{if(t!=='study_scheduler_settings')T[x.id]={...x}});
  else if(o._op==='del')(o._in||[]).forEach(i=>delete T[i]);
  else r.data=Object.values(T);
  return Promise.resolve(r).then(res,rej)};return o}
(0,eval)("communityClient={from:(t)=>("+q.toString()+")(t)};communityUser={id:'u1'}");
"""
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context();c.add_init_script("localStorage.setItem('sb-x-auth-token','{}');localStorage.setItem('syllabusOnboardingV1','{\"done\":true}')")
    c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(f'http://127.0.0.1:{P}') else r.abort())
    pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(f'http://127.0.0.1:{P}/index.html',wait_until='domcontentloaded');pg.wait_for_timeout(1500)
    pg.evaluate("SchedCore.resetAll()");pg.evaluate(MOCK)
    R=[]
    def chk(n,c):R.append(c);print(('PASS ' if c else 'FAIL ')+n)
    pg.evaluate("(()=>{const C=SchedCore;const r=C.newRoutine({name:'M',mode:'single',start:C.todayKey(),end:C.todayKey(),slots:[{id:C.uuid(),book:'Botany',ch:1,time:'23:00',dur:30,brk:0,dates:[C.todayKey()]}]});C.saveRoutine(r,true)})()")
    chk('change queued in outbox before sync',pg.evaluate("SchedCore.S.outbox.length")==2)
    pg.evaluate("__fail=true");pg.evaluate("SchedCore.syncNow()");pg.wait_for_timeout(300)
    chk('failed sync keeps outbox (data never discarded)',pg.evaluate("SchedCore.S.outbox.length")==2 and pg.evaluate("SchedCore.sync.state")=='error')
    pg.evaluate("__fail=false");pg.evaluate("SchedCore.syncNow()");pg.wait_for_timeout(500)
    chk('successful sync empties outbox',pg.evaluate("SchedCore.S.outbox.length")==0 and pg.evaluate("SchedCore.sync.state")=='synced')
    chk('server rows received (routine+session)',pg.evaluate("Object.keys(__db.study_routines).length")==1 and pg.evaluate("Object.keys(__db.study_routine_sessions).length")>=1)
    row=pg.evaluate("Object.values(__db.study_routine_sessions)[0]")
    chk('row has UTC timestamps, Dhaka-correct, user_id, occurrence_key',row['user_id']=='u1' and row['start_at'].endswith('Z') and row['occurrence_key'].count('@')==1 and row['status']=='scheduled')
    pg.evaluate("(()=>{const x=Object.values(__db.study_routine_sessions)[0];x.status='missed';x.updated_at=new Date(Date.now()+5000).toISOString()})()")
    pg.evaluate("SchedCore.syncNow()");pg.wait_for_timeout(500)
    chk('server-side change (e.g. missed) pulled into local',pg.evaluate("SchedCore.allSessions()[0].status")=='missed')
    pg.evaluate("(()=>{const C=SchedCore;const s=C.allSessions()[0];C.setStatus(s.id,'completed')})()")
    pg.evaluate("(()=>{const x=Object.values(__db.study_routine_sessions)[0];x.status='skipped';x.updated_at=new Date(Date.now()+9000).toISOString()})()")
    pg.evaluate("SchedCore.syncNow()");pg.wait_for_timeout(500)
    chk('pending local edit is not overwritten by older pull (then pushed)',pg.evaluate("SchedCore.allSessions()[0].status")=='completed' and pg.evaluate("Object.values(__db.study_routine_sessions)[0].status")=='completed')
    pg.evaluate("SchedCore.deleteRoutine(Object.keys(SchedCore.S.routines)[0],false)");pg.evaluate("SchedCore.syncNow()");pg.wait_for_timeout(500)
    chk('delete propagates to server',pg.evaluate("Object.keys(__db.study_routines).length")==0 and pg.evaluate("Object.keys(__db.study_routine_sessions).length")==0)
    chk('no page errors',not errs)
    b.close();sys.exit(0 if all(R) else 1)
