#!/usr/bin/env python3
"""Who Am I? G2.0 — UI con CSP reale (bypass_csp=False). Chromium emulato, NON Safari/iPad reali."""
import sys, json
from playwright.sync_api import sync_playwright
ROOT = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8124/'
URL = ROOT + 'arcade/who-am-i/index.html'
F = []; N = [0]
def ok(c, m):
    N[0] += 1
    if not c: F.append(m); print('FAIL', m)
ST = "()=>{const s=TvaWaiUi.state;return {id:s.run&&s.run.cur&&s.run.cur.id,label:s.run&&s.ix.labels[s.run.cur.id],mode:s.run&&s.run.mode,k:s.run&&s.run.cur.k,score:s.run&&s.run.score,tl:s.run&&s.run.tleft,done:s.run&&!!s.run.cur.done,tries:s.run&&s.run.cur.tries}}"
def openp(b, vp, msgs, seed=None):
    ctx = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, bypass_csp=False)
    pg = ctx.new_page()
    pg.on('console', lambda m: msgs.append(m.text[:160]) if ('Content Security' in m.text or 'Refused' in m.text) else None)
    pg.on('pageerror', lambda e: msgs.append('pageerror ' + str(e)[:200]))
    pg.add_init_script("try{if(!localStorage.getItem('tva-who-v2-tut'))localStorage.setItem('tva-who-v2-tut','\"skip\"')}catch(e){}")
    if seed: pg.add_init_script(seed)
    pg.goto(URL); pg.wait_for_selector('#new', state='visible', timeout=9000)
    return ctx, pg
def pick_mode(pg, m): pg.click(f'.mode[data-mode={m}]')
def wrong_label(pg):
    return pg.evaluate("()=>{const s=TvaWaiUi.state,a=s.run.cur.id;const c=s.ix.data.casi.find(x=>!TvaWai.sameIdentity(s.ix,x.i,a)&&!TvaWai.sameFamily(s.ix,x.i,a));return s.ix.labels[c.i]}")
def answer(pg, label):
    pg.fill('#guess', label); pg.press('#guess', 'Escape'); pg.click('#ask'); pg.wait_for_timeout(250)
with sync_playwright() as p:
    b = p.chromium.launch(); msgs = []
    # ---- libera, iPhone
    ctx, pg = openp(b, (390, 844), msgs)
    ok(pg.locator('.mode').count() == 6, 'sei modalità')
    pick_mode(pg, 'libera'); pg.click('#new'); pg.wait_for_selector('#clues .clue', timeout=5000)
    s = pg.evaluate(ST); ok(s['k'] == 1 and pg.locator('#clues .clue:not(.red)').count() == 1, 'un solo indizio all inizio')
    ok(pg.locator('#reveal img').count() == 0 and not pg.locator('#reveal').is_visible(), 'nessuna immagine prima della rivelazione')
    pg.click('#more'); s2 = pg.evaluate(ST); ok(s2['k'] == 2, 'indizio extra')
    answer(pg, wrong_label(pg)); ok(pg.locator('#hist li').count() == 1, 'errore in cronologia')
    ok(pg.evaluate(ST)['tries'] == 5, 'tentativo consumato')
    answer(pg, s['label']); pg.wait_for_selector('#reveal .hd', timeout=4000)
    ok('caso risolto' in pg.inner_text('#reveal').lower(), 'vittoria')
    pts = pg.evaluate(ST)['score']; ok(pts == 1000 - 100 - 80, f'punteggio 820, trovato {pts}')
    ok(pg.locator('#dossierlink').get_attribute('href').startswith('../../index.html#atl='), 'link dossier')
    ok(pg.locator('#reveal .why li').count() >= 3, 'spiegazione indizi')
    # resume
    pg.click('#nextcase'); pg.wait_for_timeout(200); before = pg.evaluate(ST)
    pg.reload(); pg.wait_for_selector('#resumebtn', timeout=6000) if False else None
    pg.wait_for_selector('#new', state='visible'); pick_mode(pg, 'libera'); ok(pg.locator('#resumebtn').count() == 1, 'ripresa disponibile')
    pg.click('#resumebtn'); pg.wait_for_selector('#clues .clue'); after = pg.evaluate(ST)
    ok(after['id'] == before['id'] and after['score'] == before['score'], 'ripresa identica')
    # ambiguo non consuma
    amb = pg.evaluate("()=>{const ix=TvaWaiUi.state.ix;const k=Object.keys(ix.names).find(k=>ix.names[k].length>1&&TvaWai.resolve(ix,k).kind==='ambiguo');return k||null}")
    if amb:
        t0 = pg.evaluate(ST)['tries']; pg.fill('#guess', amb); pg.press('#guess', 'Escape'); pg.click('#ask'); pg.wait_for_timeout(200)
        ok(pg.locator('#amb .chip').count() >= 2 and pg.evaluate(ST)['tries'] == t0, 'omonimi: scelta senza consumare tentativi')
    # overflow multi-viewport
    for vp in [(320, 568), (390, 844), (820, 1180), (1180, 820), (1440, 900), (2560, 1440)]:
        pg.set_viewport_size({'width': vp[0], 'height': vp[1]}); pg.wait_for_timeout(120)
        ok(pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth+1"), f'niente overflow orizzontale {vp}')
    small = pg.evaluate("()=>[...document.querySelectorAll('button,a.btn,input')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<40).map(e=>e.id||e.className)")
    ok(not small, f'bersagli >= 40px {small}')
    ctx.close()
    # ---- giornaliera + compatibilità
    ctx, pg = openp(b, (390, 844), msgs)
    pick_mode(pg, 'giornaliera'); pg.click('#new'); pg.wait_for_selector('#clues .clue')
    s = pg.evaluate(ST); answer(pg, s['label']); pg.wait_for_selector('#reveal .hd')
    rec = pg.evaluate("()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('tva-who-daily-v1-'));return k?JSON.parse(localStorage[k]):null}")
    ok(rec and rec['won'] is True and rec['points'] == 1000 and rec['answer'] == s['id'] and rec['version'] == 3, 'record storico compatibile')
    pg.click('#endrun'); pg.wait_for_selector('#home'); pg.click('#home'); pick_mode(pg, 'giornaliera'); pg.click('#new')
    ok('già' in pg.inner_text('#final').lower() or 'risolto' in pg.inner_text('#final').lower(), 'sfida già giocata mostrata come conclusa')
    st = pg.evaluate("()=>JSON.parse(localStorage['tva-who-v2-stats'])"); ok(st['m']['giornaliera']['ds'] == 1 and st['m']['giornaliera']['w'] == 1, 'statistiche giornaliere')
    ctx.close()
    # ---- record v1 preesistente
    seed = "(()=>{const d=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome'}).format(new Date());localStorage.setItem('tva-who-daily-v1-'+d,JSON.stringify({version:3,date:d,difficulty:'agente',won:true,points:700,answer:'iron-man'}))})()"
    ctx, pg = openp(b, (390, 844), msgs, seed)
    pick_mode(pg, 'giornaliera'); pg.click('#new'); pg.wait_for_selector('#final h2')
    ok('700' in pg.inner_text('#final'), 'record v1 rispettato')
    ctx.close()
    # ---- tempo
    ctx, pg = openp(b, (390, 844), msgs)
    pick_mode(pg, 'tempo'); pg.click('#new'); pg.wait_for_selector('#timer'); t0 = pg.evaluate(ST)['tl']; pg.wait_for_timeout(1600); t1 = pg.evaluate(ST)['tl']
    ok(1000 < t0 - t1 < 3000, f'timer scorre {t0 - t1}')
    pg.click('#more'); ok(pg.evaluate(ST)['tl'] <= t1 - 5000 + 1, 'indizio costa tempo')
    ctx.close()
    # ---- sopravvivenza, multiverso, tematiche partono
    for m in ('sopravvivenza', 'multiverso', 'tematiche'):
        ctx, pg = openp(b, (820, 1180), msgs); pick_mode(pg, m); pg.click('#new'); pg.wait_for_selector('#clues .clue', timeout=5000)
        ok(pg.evaluate(ST)['mode'] == m, f'avvio {m}')
        if m == 'multiverso': ok('Personaggio' in pg.inner_text('#gbar'), 'multiverso mostra il personaggio')
        ctx.close()
    # ---- ritratto privato: solo a rivelazione, sola lettura
    seedidb = """(()=>{window.__seed=new Promise(r=>{const q=indexedDB.open('tva-atlante-ritratti',1);q.onupgradeneeded=()=>q.result.createObjectStore('ritratti',{keyPath:'id'});q.onsuccess=()=>r(q.result)});})()"""
    ctx, pg = openp(b, (390, 844), msgs)
    pick_mode(pg, 'libera'); pg.click('#new'); pg.wait_for_selector('#clues .clue'); s = pg.evaluate(ST)
    nodb = pg.evaluate("()=>indexedDB.databases().then(l=>l.some(d=>d.name==='tva-atlante-ritratti'))"); ok(nodb is False, 'il gioco non crea il database dell Atlante')
    pg.evaluate("""(id)=>new Promise(res=>{const q=indexedDB.open('tva-atlante-ritratti',1);q.onupgradeneeded=()=>q.result.createObjectStore('ritratti',{keyPath:'id'});q.onsuccess=()=>{const db=q.result;const c=document.createElement('canvas');c.width=30;c.height=40;c.getContext('2d').fillRect(0,0,30,40);c.toBlob(bl=>{const tx=db.transaction('ritratti','readwrite');tx.objectStore('ritratti').put({id:ATLID,kind:'copy',blob:bl});tx.oncomplete=()=>{db.close();res()}})}})""".replace('ATLID', "(TvaWaiUi.state.ix.by[id].dz||id)").replace('(id)=>', '(id)=>'), s['id'])
    ok(pg.locator('#reveal img').count() == 0, 'ritratto assente durante il gioco')
    answer(pg, s['label']); pg.wait_for_selector('#reveal .hd'); pg.wait_for_timeout(600)
    ok(pg.locator('#reveal img').count() == 1, 'ritratto privato mostrato alla rivelazione')
    ctx.close(); b.close()
ok(not msgs, f'nessuna violazione CSP/errori: {msgs[:3]}')
print('wai_g20_ui:', N[0], 'controlli,', len(F), 'falliti'); sys.exit(1 if F else 0)
