import sys; sys.path.insert(0,'tests')
from playwright.sync_api import sync_playwright
import t2_common as C
res=[]
def ok(n,c,d=''): res.append((n,bool(c))); print('PASS' if c else 'FAIL',n,d)
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    pg=ctx.new_page(); pg.goto(C.URL); pg.wait_for_timeout(2500)
    top=lambda: pg.evaluate("()=>Math.round(document.getElementById('mmFab').getBoundingClientRect().top)")
    def drag(dy):
        r=pg.evaluate("()=>{const r=document.getElementById('mmFab').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}")
        pg.mouse.move(*r); pg.mouse.down(); pg.mouse.move(r[0],r[1]+dy/2,steps=4); pg.mouse.move(r[0],r[1]+dy,steps=4); pg.mouse.up(); pg.wait_for_timeout(150)
    # legacy: valore salvato come prima => stessa posizione mostrata
    pg.evaluate("()=>{localStorage.removeItem('tva-mm-fab-t');localStorage.setItem('tva-mm-fab-y','0.3')}"); pg.reload(); pg.wait_for_timeout(2000)
    leg=top(); ok('legacy preservato (0.3*844≈253)', abs(leg-253)<=2, leg)
    seq=[]
    for dy in (-80,40,-30):
        drag(dy); t=top(); pg.reload(); pg.wait_for_timeout(2000); t2=top(); seq.append((t,t2))
        ok('trascinamento+riapertura senza deriva (%d)'%dy, abs(t-t2)<=1, (t,t2))
    for i in range(4):
        pg.reload(); pg.wait_for_timeout(1500); t3=top(); ok('riapertura consecutiva %d stabile'%i, abs(t3-seq[-1][1])<=1, t3)
    drag(2000); t=top(); mx=pg.evaluate("()=>{let m=innerHeight;document.querySelectorAll('.app-tabbar').forEach(b=>{const r=b.getBoundingClientRect();if(r.height>0&&r.top>innerHeight*.4)m=Math.min(m,r.top)});return m}")
    ok('clamp sopra la barra', t+60<=mx, (t,mx)); pg.reload(); pg.wait_for_timeout(2000); ok('clamp stabile dopo riapertura', abs(top()-t)<=1, top())
    ok('chiave legacy non cancellata', pg.evaluate("()=>localStorage.getItem('tva-mm-fab-y')")=='0.3')
    b.close()
bad=[n for n,c in res if not c]; print('fab_t91: %d ok, %d falliti'%(len(res)-len(bad),len(bad))); sys.exit(1 if bad else 0)
