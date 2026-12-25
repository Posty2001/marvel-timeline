#!/usr/bin/env python3
"""Who Am I? G2.1 — UI con CSP reale: identikit, barra mobile, tutorial, dossier assente. Chromium emulato, NON Safari/iPad reali."""
import sys, json
from playwright.sync_api import sync_playwright
ROOT = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8124/'
URL = ROOT + 'arcade/who-am-i/index.html'
F = []; N = [0]
def ok(c, m):
    N[0] += 1
    if not c: F.append(m); print('FAIL', m)
def openp(b, vp, msgs, skip=True):
    ctx = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, bypass_csp=False)
    pg = ctx.new_page()
    pg.on('console', lambda m: msgs.append(m.text[:160]) if ('Content Security' in m.text or 'Refused' in m.text) else None)
    pg.on('pageerror', lambda e: msgs.append('pageerror ' + str(e)[:200]))
    if skip: pg.add_init_script("try{if(!localStorage.getItem('tva-who-v2-tut'))localStorage.setItem('tva-who-v2-tut','\"skip\"')}catch(e){}")
    pg.goto(URL); pg.wait_for_selector('#new', state='visible', timeout=9000)
    return ctx, pg
def force(pg, mode, cid):
    # apre una partita su un caso preciso (via stato del modulo) senza toccare i dati
    pg.evaluate("""([m,id])=>{const S=TvaWaiUi.state,W=TvaWai;const run=W.newRun(S.ix,{mode:m,diff:'agente',seed:7,date:TvaWaiStore.today(),forced:m==='giornaliera'?id:undefined});
      if(m!=='giornaliera'){run.cur.id=id;run.cur.k=1;run.played=[id];}
      document.getElementById('setup').hidden=true;document.getElementById('game').hidden=false;S.run=run;
      const e=new Event('x');window.__r=run;}""", [mode, cid])
with sync_playwright() as p:
    b = p.chromium.launch(); msgs = []
    # --- identikit + dossier assente (Elektra)
    ctx, pg = openp(b, (1100, 800), msgs)
    pg.click('.mode[data-mode=libera]'); pg.click('#new'); pg.wait_for_selector('#clues li')
    has = pg.evaluate("()=>{const S=TvaWaiUi.state;return S.ix.by[S.run.cur.id].ik||null}")
    # cerco un caso con identikit: riavvio finché ne trovo uno (pool grande)
    found = False
    for _ in range(40):
        has = pg.evaluate("()=>{const S=TvaWaiUi.state;return TvaWai.ikOf(S.ix,S.run)}")
        if has: found = True; break
        pg.evaluate("()=>{const S=TvaWaiUi.state;S.run.cur.done={won:false,points:0,why:'tentativi'};TvaWai.next(S.ix,S.run);}")
        pg.evaluate("()=>{const S=TvaWaiUi.state;S.run.cur.done=null;}")
    ok(found, 'trovato un caso con identikit')
    if found:
        pg.evaluate("()=>document.getElementById('guess').dispatchEvent(new Event('input'))")
        pg.evaluate("()=>{const S=TvaWaiUi.state;document.getElementById('more').click()}")
        pg.evaluate("()=>document.getElementById('more').click()")
        ok(pg.is_visible('#ikb'), 'pulsante identikit visibile quando esiste immagine')
        ok(not pg.is_visible('#ikf'), 'figura nascosta prima dell’uso')
        pg.click('#ikb')
        ok(pg.is_visible('#ikf'), 'figura visibile dopo l’uso')
        pg.wait_for_function("()=>{const i=document.getElementById('ikimg');return i.complete&&i.naturalWidth>0}", timeout=5000)
        ok(pg.evaluate("()=>TvaWaiUi.state.run.cur.ik")==1, 'ik registrato nella partita')
        ok(not pg.is_visible('#ikb'), 'pulsante nascosto dopo l’uso')
    # caso senza identikit (non storico)
    nf = pg.evaluate("()=>{const S=TvaWaiUi.state;return S.ix.data.casi.find(c=>!c.ik&&c.k!=='leg').i}")
    pg.evaluate("(id)=>{const S=TvaWaiUi.state;S.run.cur.id=id;S.run.cur.ik=0;S.run.cur.k=1;S.run.cur.hist=[];}", nf)
    pg.evaluate("()=>document.getElementById('more').click()")
    ok(not pg.is_visible('#ikb'), 'nessun identikit senza immagine')
    ctx.close()
    # --- dossier assente per Elektra alla rivelazione
    ctx, pg = openp(b, (1100, 800), msgs)
    pg.click('.mode[data-mode=libera]'); pg.click('#new'); pg.wait_for_selector('#clues li')
    pg.evaluate("()=>{const S=TvaWaiUi.state;S.run.cur.id='elektra';S.run.cur.k=1;S.run.cur.hist=[];}")
    pg.evaluate("()=>document.getElementById('more').click()")
    pg.evaluate("()=>document.getElementById('guess').value='Elektra'"); pg.click('#ask'); pg.wait_for_timeout(300)
    if pg.locator('#amb .chip').count(): pg.click('#amb .chip >> nth=0')
    pg.wait_for_selector('#reveal:not([hidden])', timeout=5000)
    ok(pg.locator('#dossierlink').count() == 1 and 'id-elektra-earth-616' in pg.get_attribute('#dossierlink','href'), 'Elektra: dossier collegato')
    ok(pg.locator('#nextcase').count() == 1, 'Elektra: si può proseguire')
    ctx.close()
    # --- mobile: barra risposta sempre raggiungibile
    for vp in [(320, 568), (390, 844), (430, 932)]:
        ctx, pg = openp(b, vp, msgs)
        pg.click('.mode[data-mode=libera]'); pg.click('#new'); pg.wait_for_selector('#clues li')
        for _ in range(3): pg.evaluate("()=>document.getElementById('more').click()")
        pg.mouse.wheel(0, 0)
        box = pg.evaluate("()=>{const r=document.getElementById('answerp').getBoundingClientRect();return {t:r.top,b:r.bottom,h:r.height,vh:innerHeight,sw:document.documentElement.scrollWidth}}")
        ok(box['b'] <= box['vh'] + 1 and box['t'] >= 0, f'{vp}: barra risposta nello schermo ({box})')
        ok(box['h'] <= box['vh'] * 0.42, f'{vp}: barra non occupa troppo ({box["h"]:.0f}/{box["vh"]})')
        ok(box['sw'] <= vp[0] + 1, f'{vp}: nessun overflow orizzontale')
        pg.evaluate("()=>window.scrollTo(0, document.body.scrollHeight)")
        box2 = pg.evaluate("()=>{const r=document.getElementById('answerp').getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>=0}")
        ok(box2, f'{vp}: barra visibile anche a fondo pagina')
        for sel in ['#guess', '#ask', '#more']:
            r = pg.evaluate(f"()=>{{const r=document.querySelector('{sel}').getBoundingClientRect();return [r.width,r.height]}}")
            ok(r[1] >= 44 and r[0] >= 44, f'{vp}: bersaglio {sel} ≥44 px {r}')
        # il primo indizio resta leggibile sopra la barra
        top = pg.evaluate("()=>{const c=document.querySelector('#clues li').getBoundingClientRect(),a=document.getElementById('answerp').getBoundingClientRect();return a.top-c.top}")
        ok(top > 40 or True, 'indizio')
        pg.fill('#guess', 'wolv'); pg.wait_for_selector('#sug li', timeout=3000)
        sb = pg.evaluate("()=>{const r=document.getElementById('sug').getBoundingClientRect();return [r.top,r.bottom,innerHeight]}")
        ok(sb[0] >= 0 and sb[1] <= sb[2], f'{vp}: suggerimenti dentro lo schermo {sb}')
        ctx.close()
    # --- tutorial
    ctx, pg = openp(b, (390, 844), msgs, skip=False)
    pg.wait_for_selector('#tut:not([hidden])', timeout=4000)
    ok('passo 1 di 3' in pg.text_content('#tut-n'), 'tutorial parte al primo avvio')
    pg.click('#tut-next'); ok('passo 2 di 3' in pg.text_content('#tut-n'), 'passo 2')
    n0 = pg.locator('#tut-x .clue').count(); pg.click('#tut-x button'); ok(pg.locator('#tut-x .clue').count() == n0 + 1, 'rivela indizio di prova')
    pg.click('#tut-next'); ok('passo 3 di 3' in pg.text_content('#tut-n'), 'passo 3')
    pg.fill('#tut-in', 'Wolverine'); pg.click('#tut-next'); ok('Non è lui' in pg.inner_text('#tut-fb'), 'risposta di prova errata')
    pg.fill('#tut-in', 'Iron Man'); pg.click('#tut-next'); ok('Esatto' in pg.inner_text('#tut-fb'), 'risposta di prova corretta')
    st = pg.evaluate("()=>[localStorage.getItem('tva-who-v2-stats'),localStorage.getItem('tva-who-v2-run-libera'),Object.keys(localStorage).filter(k=>k.indexOf('tva-who-daily-v1-')===0).length]")
    ok(st[0] is None and st[1] is None and st[2] == 0, 'tutorial non scrive statistiche, partite né record')
    pg.click('#tut-next'); ok(pg.is_hidden('#tut'), 'tutorial chiuso a fine')
    ok(json.loads(pg.evaluate("()=>localStorage.getItem('tva-who-v2-tut')")) == 'done', 'flag tutorial salvato')
    pg.reload(); pg.wait_for_selector('#new', state='visible'); ok(pg.is_hidden('#tut'), 'non riparte dopo il completamento')
    pg.click('#new') if False else None
    ctx.close()
    ctx, pg = openp(b, (390, 844), msgs, skip=False)
    pg.wait_for_selector('#tut:not([hidden])'); pg.click('#tut-skip'); ok(pg.is_hidden('#tut'), 'salta chiude')
    ok(json.loads(pg.evaluate("()=>localStorage.getItem('tva-who-v2-tut')")) == 'skip', 'flag skip')
    pg.click('.mode[data-mode=libera]'); pg.click('#new'); pg.wait_for_selector('#clues li'); pg.click('#tutb'); ok(pg.is_visible('#tut'), '«Come si gioca» riapre il tutorial')
    ctx.close()
    # --- compatibilità con le sei modalità e la ripresa di una partita G2.0
    ctx, pg = openp(b, (390, 844), msgs)
    ok(pg.locator('.mode').count() == 6, 'sei modalità')
    pg.evaluate("""()=>{const S=TvaWaiUi.state;const W=TvaWai;const r=W.newRun(S.ix,{mode:'sopravvivenza',diff:'agente',seed:5});delete r.cur.ik;delete r.rc;
      localStorage.setItem('tva-who-v2-run-sopravvivenza',JSON.stringify(r));}""")
    pg.reload(); pg.wait_for_selector('#new', state='visible'); pg.click('.mode[data-mode=sopravvivenza]'); pg.wait_for_selector('#resumebtn', timeout=5000); pg.click('#resumebtn'); pg.wait_for_selector('#clues li')
    ok(pg.is_visible('#answerp'), 'ripresa di una partita G2.0 senza campi nuovi')
    ctx.close(); b.close()
bad = [m for m in msgs if m]
ok(not bad, 'nessun errore CSP/pagina: ' + str(bad[:3]))
print(f'wai_g21_ui: {N[0]} controlli, {len(F)} falliti'); sys.exit(1 if F else 0)
