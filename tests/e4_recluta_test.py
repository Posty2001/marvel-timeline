"""E4: il pulsante «Recluta» (barra fissa in basso) non deve ostacolare la selezione delle carte.
Per ogni viewport: nella fase di draft ogni carta, portata in vista, deve essere colpibile (elementFromPoint = la carta o un suo
discendente, non la barra); l'ultima carta, a fine pagina, deve restare interamente sopra la barra; il tocco seleziona e abilita Recluta;
Recluta è cliccabile (≥44 px) e conferma la scelta. Chromium emulato, non Safari reale."""
import sys
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8124'
fails = []
def ok(c, m):
    print(('ok  ' if c else 'FAIL'), m)
    if not c: fails.append(m)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for n, w, h in (('iphone', 390, 844), ('iphone-se', 320, 568), ('ipad-v', 820, 1180), ('ipad-o', 1180, 820), ('desktop', 1440, 900)):
        p = b.new_context(viewport={'width': w, 'height': h}, has_touch=n.startswith('ip'), service_workers='block').new_page()
        p.goto(BASE + '/arcade/draft/index.html'); p.wait_for_selector('#new'); p.click('#new'); p.wait_for_selector('#pool .card'); p.wait_for_timeout(500)
        N = p.locator('#pool .card').count()
        bar = p.evaluate("()=>{const r=document.querySelector('.actbar').getBoundingClientRect();return [r.top,r.height]}")
        # raggiungibilità: a fine pagina tutte le carte devono essere colpibili (fuori dalla barra fissa)
        p.evaluate('window.scrollTo(0,document.documentElement.scrollHeight)'); p.wait_for_timeout(150)
        blocked = p.evaluate("""()=>{const bt=document.querySelector('.actbar').getBoundingClientRect().top;const bad=[];
          document.querySelectorAll('#pool .card').forEach((e,i)=>{const q=e.getBoundingClientRect();const x=q.left+q.width/2,y=q.top+q.height/2;const t=document.elementFromPoint(x,y);
          if(!(q.bottom<=bt+1&&t&&e.contains(t)))bad.push(i)});return bad}""")
        ok(not blocked, f'{n}: {N} carte tutte colpibili e sopra la barra a fine pagina (bloccate: {blocked})')
        first = p.evaluate("()=>{const q=document.querySelector('#pool .card').getBoundingClientRect();return [q.top,document.querySelector('.actbar').getBoundingClientRect().top]}")
        p.evaluate('window.scrollTo(0,0)'); p.wait_for_timeout(100)
        f0 = p.evaluate("()=>{const q=document.querySelector('#pool .card').getBoundingClientRect();return q.top<document.querySelector('.actbar').getBoundingClientRect().top-20}")
        print('info', n, 'miniature visibili alla prima schermata:', f0)
        ok(p.evaluate("()=>document.querySelector('#pool .card').getAttribute('aria-pressed')==='true'"), f'{n}: la prima offerta è preselezionata e Recluta mostra il nome ({p.inner_text("#rtxt")!r})')
        p.evaluate('window.scrollTo(0,0)'); c = p.locator('#pool .card').first; c.scroll_into_view_if_needed()
        c = p.locator('#pool .card').nth(1); p.evaluate('window.scrollTo(0,document.documentElement.scrollHeight)'); n0 = p.inner_text('#rtxt'); c.click(); p.wait_for_timeout(150)
        ok(not p.is_disabled('#recruit') and p.inner_text('#rtxt') != n0 and p.evaluate("()=>document.querySelectorAll('#pool .card')[1].getAttribute('aria-pressed')==='true'"), f'{n}: il tocco su un\'altra carta cambia la selezione ({n0!r} → {p.inner_text("#rtxt")!r})')
        hb = p.evaluate("()=>document.getElementById('recruit').getBoundingClientRect().height")
        ok(hb >= 44, f'{n}: Recluta alto {hb:.0f} px (≥ 44)')
        t0 = p.evaluate("()=>document.querySelector('#t1 em')?.textContent")
        p.click('#recruit'); p.wait_for_timeout(1800)
        t1 = p.evaluate("()=>document.querySelector('#t1 em')?.textContent")
        ok(t0 != t1, f'{n}: Recluta conferma la scelta e il turno avanza ({t0} → {t1})')
        # dopo la conferma: la carta reclutata non deve restare sotto la barra e la selezione successiva funziona
        p.wait_for_selector('#pool .card', timeout=8000)
        p.evaluate('window.scrollTo(0,document.documentElement.scrollHeight)'); c2 = p.locator('#pool .card').nth(2); c2.click(); p.wait_for_timeout(150)
        ok(not p.is_disabled('#recruit'), f'{n}: seconda selezione nello stesso draft funziona')
    b.close()
sys.exit(1 if fails else 0)
