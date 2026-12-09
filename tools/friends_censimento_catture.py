# Censimento grafico di Friends 2.0 (stato attuale, SOLO lettura): catture iPhone/iPad delle schermate. Emulazione Chromium, NON Safari reale.
import sys,os,json
os.environ.setdefault('Q_ROOT',os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
exec(open(os.path.join(os.environ['Q_ROOT'],'tests','_qcommon.py')).read())
OUT=os.path.join(os.environ['Q_ROOT'],'docs','friends3','censimento'); os.makedirs(OUT,exist_ok=True)
srv,base=start_server(); rows=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    for tag,w,h in (('iphone',390,844),('ipad',820,1180)):
        c=newctx(b,w,h);pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));enter(pg,base)
        for t in ('varianti','nexus','squadre','serate','sfide','archivio','com'):
            try:
                pg.evaluate("t=>tvaFriends.open(t)",t);pg.wait_for_timeout(500)
                ov=pg.evaluate("()=>{const r=document.getElementById('tfRoot');return r?{w:r.scrollWidth,cw:r.clientWidth,body:document.documentElement.scrollWidth,vw:innerWidth}:null}")
                pg.screenshot(path=os.path.join(OUT,'%s_%s.png'%(tag,t)));rows.append((tag,t,'ok',ov))
            except Exception as e: rows.append((tag,t,'ERR '+str(e)[:80],None))
        try:
            pg.evaluate("()=>tvaFriends.open('archivio')");pg.wait_for_timeout(300)
            pg.evaluate("()=>{const s=document.getElementById('tfSala');if(s)s.scrollIntoView()}");pg.wait_for_timeout(300)
            pg.screenshot(path=os.path.join(OUT,'%s_sala_storica.png'%tag));rows.append((tag,'sala','ok',None))
        except Exception as e: rows.append((tag,'sala','ERR '+str(e)[:80],None))
        rows.append((tag,'pageerror',str(errs[:3]),None));c.close()
    b.close()
finally: srv.terminate()
json.dump(rows,open(os.path.join(OUT,'censimento.json'),'w'),ensure_ascii=False,indent=1)
for r in rows: print(r)
