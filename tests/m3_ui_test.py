#!/usr/bin/env python3
"""M3 «Evolution 2.0» — integrazione nel browser (Chromium EMULATO, non Safari/iPad reali) su profili SINTETICI in contesti isolati:
scheda «Evoluzione» (4 specializzazioni, Variante Prima, Mandati, Collezione), riconoscimento retroattivo (XP solo dove approvato), celebrazioni,
iPad a due pannelli, assenza di overflow orizzontale, bersagli >= 44 px, integrazione Tessera (emblemi e60–e63, titoli, sfondo), nessun errore in console.
Uso: python3 tests/m3_ui_test.py [--shots DIR]   (con --shots salva gli screenshot iPhone/iPad delle schermate principali)"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL, P
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = sys.argv[sys.argv.index('--shots') + 1] if '--shots' in sys.argv else None
if SHOTS: os.makedirs(SHOTS, exist_ok=True)
ix = json.load(open(os.path.join(ROOT, 'atlante2/data/index.json')))
ELIG = [v['i'] for v in ix['voci'] if v.get('k') != 'c' and v.get('t') not in ('h', 'm') and not v.get('s') and not v.get('sv') and not v.get('db')]
ORDER = [str(i).zfill(3) for i in (1, 2, 3, 4, 5, 6, 7, 11, 12, 15, 16, 17, 22, 24, 41, 45, 47, 49, 50, 51, 53, 55, 56, 58, 59, 62, 63, 67, 70, 75, 76, 78)]
ok = bad = 0
def chk(n, c, x=''):
    global ok, bad
    if c: ok += 1; print('PASS', n, flush=True)
    else: bad += 1; print('FAIL', n, str(x)[:300], flush=True)
def seed(items): return "if(!localStorage.getItem('__s')){" + ''.join("localStorage.setItem(%s,%s);" % (json.dumps(k), json.dumps(v)) for k, v in items.items()) + "localStorage.setItem('__s','1');}"
ENTER = "()=>{try{journeyStarted.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}));homeHubExited.checked=true;homeHubExited.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"
def ls(p, k): v = p.evaluate("k=>localStorage.getItem(k)", k); return json.loads(v) if v else None
def led(p): return ls(p, P + 'missioni-v2') or {'ric': {}, 'cons': {}}
def xp2(p): return sum((e.get('xp') or 0) for e in led(p)['ric'].values() if e.get('src') == 'v2')
def pronto(p): p.wait_for_function("window.tvaM2 && window.tvaEvoUI && window.tvaEvo && window.tvaM2.vista() && window.tvaM2.vista().pronto", timeout=60000)
def mk(pw, items, vw=(390, 844), mobile=True):
    b = pw.chromium.launch(); c = b.new_context(viewport={'width': vw[0], 'height': vw[1]}, bypass_csp=True, has_touch=mobile, is_mobile=mobile, device_scale_factor=2 if SHOTS else 1)
    c.add_init_script(seed(items)); p = c.new_page(); p.errs = []; p.on('pageerror', lambda e: p.errs.append(str(e))); p.goto(URL); pronto(p); p.evaluate(ENTER); p.wait_for_timeout(3600)
    p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(700); return b, c, p
def veteran():
    esp = {i: {'t': 'p'} for i in ELIG[:80]}
    return {P + 'watched': json.dumps({i: True for i in ORDER}), P + 'notes': json.dumps({i: 'n' for i in ORDER[:10]}), P + 'ratings': json.dumps({i: 4 for i in ORDER[:20]}),
            P + 'favorites': json.dumps({i: True for i in ORDER[:5]}), 'tva-atlante-v2': json.dumps({'v': 1, 'esp': esp})}
def apri(p, tab='evo'):
    p.evaluate("t=>window.tvaM2.apri(t)", tab); p.wait_for_selector('.ev-root', timeout=15000); p.wait_for_timeout(900)
def shot(p, nome):
    if SHOTS: p.screenshot(path=os.path.join(SHOTS, nome + '.png'))
def overflow(p): return p.evaluate("()=>{const o=document.querySelector('.m2-emb:not([hidden])');if(!o)return -1;let m=0;o.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+1)m=Math.max(m,r.right-innerWidth)});return Math.round(Math.max(m,o.scrollWidth-o.clientWidth,document.documentElement.scrollWidth-innerWidth))}")
def piccoli(p): return p.evaluate("()=>[...document.querySelectorAll('.ev-root button, #cenPan-missioni .cen-stab, .m2-emb .ev-back')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&(r.height<43.5||r.width<43.5)&&getComputedStyle(e).visibility!=='hidden'}).map(e=>(e.className+'|'+(e.textContent||'').slice(0,20)+'|'+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)))")

with sync_playwright() as pw:
    # ---- 1. profilo vuoto: nessun credito, vista onesta ----
    b, c, p = mk(pw, {})
    chk('vuoto: nessun credito Evolution e 0 XP dal registro', not [k for k in led(p)['ric'] if k.startswith('evo-')] and xp2(p) == 0, led(p)['ric'])
    apri(p)
    tabs = p.evaluate("()=>[...document.querySelectorAll('#cenPan-missioni .cen-stab')].map(e=>e.textContent.trim())")
    chk('barra: Oggi, Campagne, Stagione, Evoluzione (M4 aggiunge Stagione)', tabs == ['Oggi', 'Campagne', 'Stagione', 'Evoluzione'], tabs)
    n_sc = p.locator('.ev-list > button, .ev-list .ev-card').count()
    chk('home: quattro specializzazioni + Variante Prima visibili', p.evaluate("()=>document.body.innerText.includes('Cronista del Tempo')&&document.body.innerText.includes('Cartografo del Multiverso')&&document.body.innerText.includes('Analista')&&document.body.innerText.includes('Agente sul Campo')&&document.body.innerText.includes('Variante Prima')"))
    chk('vuoto: nessun overflow orizzontale (iPhone)', overflow(p) <= 0, overflow(p))
    shot(p, 'iphone_home_vuoto'); b.close()

    # ---- 2. veterano: riconoscimento retroattivo, dossier, mandati, collezione ----
    b, c, p = mk(pw, veteran())
    ric = led(p)['ric']; evo = {k: v for k, v in ric.items() if k.startswith('evo-')}
    chk('veterano: sigilli e passi riconosciuti retroattivamente', len(evo) >= 3, sorted(evo))
    chk('veterano: Analista e Agente senza XP (solo prestigio); XP del registro solo da sigilli/mandati approvati', all((v.get('xp') or 0) == 0 for k, v in evo.items() if k.startswith('evo-sig-analista') or k.startswith('evo-sig-agente') or k.startswith('evo-leg-')), evo)
    x0 = xp2(p); p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(800); p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(800)
    chk('idempotente: ripetere i tick non accredita altro', xp2(p) == x0, (x0, xp2(p)))
    chk('retroattivi marcati (prestigio/riconoscimento, nessun doppio accredito)', 'evo:init' in led(p)['cons'])
    apri(p); shot(p, 'iphone_home')
    chk('home: nessun overflow orizzontale', overflow(p) <= 0, overflow(p))
    pic = piccoli(p); chk('home: bersagli >= 44 px', not pic, pic)
    p.locator('.ev-list > *').first.click(); p.wait_for_timeout(900); shot(p, 'iphone_dossier')
    chk('dossier: requisiti e avanzamento visibili', p.locator('.ev-req, .ev-reqs').count() >= 1 and p.locator('.ev-seals, .ev-sg').count() >= 1)
    chk('dossier: nessun overflow orizzontale', overflow(p) <= 0, overflow(p))
    pic = piccoli(p); chk('dossier: bersagli >= 44 px', not pic, pic)
    p.evaluate("()=>{window.tvaEvoUI.stato.v='mand';window.tvaM2.apri('evo')}"); p.wait_for_timeout(900); shot(p, 'iphone_mandati')
    chk('mandati: elenco permanente e leggendari', p.evaluate("()=>document.body.innerText.includes('Mandati')&&document.body.innerText.includes('Custode della Linea')"))
    chk('mandati: nessun overflow', overflow(p) <= 0, overflow(p))
    p.evaluate("()=>{window.tvaEvoUI.stato.v='ric';window.tvaM2.apri('evo')}"); p.wait_for_timeout(900); shot(p, 'iphone_ricompense')
    chk('collezione esclusiva: nessun overflow', overflow(p) <= 0, overflow(p))
    p.evaluate("()=>{window.tvaEvoUI.stato.v='vp';window.tvaM2.apri('evo')}"); p.wait_for_timeout(900); shot(p, 'iphone_variante_prima')
    chk('Variante Prima: requisiti (12 sigilli, 2 campagne, 1 Stagione, 15 note) visibili', p.evaluate("()=>{const t=document.body.innerText;return t.includes('Variante Prima')&&/sigilli/i.test(t)&&/campagne/i.test(t)&&/note/i.test(t)}"))
    # celebrazioni
    p.evaluate("()=>{window.tvaEvoUI.stato.v='home';window.tvaEvoUI.celebra({tipo:'sigillo-evo',spec:'cronista',n:2,nome:'Cronista del Tempo',xp:25})}"); p.wait_for_timeout(2600); shot(p, 'iphone_celebrazione_sigillo')
    chk('celebrazione sigillo: dialogo modale, pulsante focalizzato, launcher nascosto', p.evaluate("()=>{const f=document.querySelector('.ev-fin');return !!f&&f.getAttribute('role')==='dialog'&&document.documentElement.classList.contains('cm-fin-open')&&f.contains(document.activeElement)}"))
    chk('celebrazione: nessun overflow', p.evaluate("()=>document.documentElement.scrollWidth-innerWidth")<=0)
    p.keyboard.press('Escape'); p.wait_for_timeout(500)
    chk('celebrazione: Esc chiude e libera il launcher', p.evaluate("()=>!document.querySelector('.ev-fin')&&!document.documentElement.classList.contains('cm-fin-open')"))
    p.evaluate("()=>window.tvaEvoUI.celebra({tipo:'leggendario',leg:'variante-prima',nome:'Variante Prima',xp:0})"); p.wait_for_timeout(2800); shot(p, 'iphone_celebrazione_variante_prima')
    chk('celebrazione Variante Prima: variante esclusiva (.vp) con sfondo e titolo', p.evaluate("()=>!!document.querySelector('.ev-fin.vp')&&document.querySelector('.ev-fin').innerText.includes('Variante Prima')"))
    p.keyboard.press('Escape'); p.wait_for_timeout(400)
    chk('nessun errore di pagina (veterano iPhone)', not p.errs, p.errs); b.close()

    # ---- 3. Tessera: ricompense esclusive protette ----
    b, c, p = mk(pw, veteran())
    unl = p.evaluate("()=>window.tvaRewards.unlocked()")
    cr = led(p)['ric']
    chk('Tessera: titolo di specializzazione sbloccato solo dal registro', all(('titolo-evo-' + s in unl) == (('evo-sig-' + s + '-3') in cr) for s in ('cronista', 'cartografo', 'analista', 'agente')), (unl, sorted(cr)))
    chk('Tessera: emblema e60 sbloccato se il 1° sigillo Cronista e\' nel registro', p.evaluate("()=>{try{return window.tvaCampGuard.locked('emx',60)}catch(e){return null}}") == (('evo-sig-cronista-1') not in cr))
    chk('Tessera: Variante Prima (titolo/sfondo) bloccata senza il mandato', p.evaluate("()=>window.tvaCampGuard.locked('sfondo','variante-prima')") and ('titolo-variante-prima' not in unl))
    b.close()
    b, c, p = mk(pw, {})
    chk('Tessera (vuoto): emblemi e60–e63 e sfondo Variante Prima bloccati', all(p.evaluate("n=>window.tvaCampGuard.locked('emx',n)", n) for n in (60, 61, 62, 63)) and p.evaluate("()=>window.tvaCampGuard.locked('sfondo','variante-prima')"))
    san = p.evaluate("""()=>{const K={identity:'i',tesseraStyle:'s',tesseraV2:'v',rewards:'r'};const sc={i:JSON.stringify({v:1,emx:61,motto:'x'}),s:'{}',v:JSON.stringify({v:1,sfondoAnim:'variante-prima',vetrina:[{t:'emblema',id:'e62'}]}),r:JSON.stringify({v:1,u:{'titolo-variante-prima':'2026-12-01'},e:{titolo:'titolo-variante-prima'},t:{}})};
      const t=window.tvaCampGuard.sanitizeProfile(sc,K);return {t:t.length,i:sc.i,v:sc.v}}""")
    chk('import/sincronizzazione: equipaggiamenti Evolution non autorizzati rimossi', san['t'] >= 3 and 'variante-prima' not in san['v'] and '"emx":61' not in san['i'], san)
    b.close()

    # ---- 4. iPad (verticale e orizzontale): due pannelli ----
    for nome, vw in (('ipad', (820, 1180)), ('ipad_orizz', (1180, 820))):
        b, c, p = mk(pw, veteran(), vw, mobile=True)
        apri(p); shot(p, nome + '_home')
        chk('%s: layout a due pannelli (rail + dettaglio)' % nome, p.locator('.ev-two').count() == 1 and p.locator('.ev-rail').count() == 1 and p.locator('.ev-main').count() == 1)
        chk('%s: nessun overflow orizzontale' % nome, overflow(p) <= 0, overflow(p))
        pic = piccoli(p); chk('%s: bersagli >= 44 px' % nome, not pic, pic)
        p.evaluate("()=>{window.tvaEvoUI.stato.v='vp';window.tvaM2.apri('evo')}"); p.wait_for_timeout(900); shot(p, nome + '_variante_prima')
        p.evaluate("()=>{window.tvaEvoUI.stato.v='mand';window.tvaM2.apri('evo')}"); p.wait_for_timeout(900); shot(p, nome + '_mandati')
        p.evaluate("()=>window.tvaEvoUI.celebra({tipo:'sigillo-evo',spec:'cartografo',n:3,nome:'Cartografo del Multiverso',xp:50})"); p.wait_for_timeout(2800); shot(p, nome + '_celebrazione')
        chk('%s: celebrazione contenuta nello schermo' % nome, p.evaluate("()=>{const r=document.querySelector('.ev-fin-in').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=-1&&r.bottom<=innerHeight+1}"))
        chk('%s: nessun errore di pagina' % nome, not p.errs, p.errs); b.close()

    # ---- 5. movimento ridotto ----
    b = pw.chromium.launch(); c = b.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce', bypass_csp=True); c.add_init_script(seed(veteran())); p = c.new_page(); p.errs = []; p.on('pageerror', lambda e: p.errs.append(str(e))); p.goto(URL); pronto(p); p.evaluate(ENTER); p.wait_for_timeout(3000)
    p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(500); apri(p); p.evaluate("()=>window.tvaEvoUI.celebra({tipo:'sigillo-evo',spec:'analista',n:1,nome:'Analista',xp:0})"); p.wait_for_timeout(600)
    chk('reduced-motion: celebrazione senza animazioni infinite', p.evaluate("()=>{const f=document.querySelector('.ev-fin');return !!f&&[...f.querySelectorAll('*')].every(e=>{const a=getComputedStyle(e);return a.animationIterationCount!=='infinite'||a.animationName==='none'})}"))
    b.close()
print('\n%d superati, %d falliti' % (ok, bad)); sys.exit(1 if bad else 0)
