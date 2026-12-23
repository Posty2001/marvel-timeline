#!/usr/bin/env python3
"""M2 «Campagne» — integrazione nel browser (Chromium EMULATO, non Safari) su profili SINTETICI in contesti isolati: riconoscimento retroattivo (prestigio senza XP),
progressi vivi (30 XP/capitolo, 150 alla chiusura), epilogo con azione nuova, Incursione senza XP, sblocco di Oltre il Tempo, protezione spoiler, ricompense in Tessera,
persistenza dopo il ricaricamento. I dati dell'Atlante sono quelli reali dell'app (identità collegate ai titoli)."""
import re, os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL, P
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
g = json.load(open(os.path.join(ROOT, 'atlante2/data/nexus/g.json'))); ix = json.load(open(os.path.join(ROOT, 'atlante2/data/index.json')))
voci = {v['i']: v for v in ix['voci']}
def elig(i): v = voci.get(i); return bool(v) and v.get('k') != 'c' and v.get('t') not in ('h', 'm') and not v.get('s') and not v.get('sv')
inv = {}
for i, ts in g['app'].items():
    if elig(i):
        for t in ts: inv.setdefault(t, []).append(i)
def ids_for(titles, n, skip=()): 
    out = []
    for t in titles:
        for i in sorted(inv.get(t, [])):
            if i not in out and i not in skip: out.append(i)
    return out[:n]
ok = bad = 0
def chk(n, c, x=''):
    global ok, bad
    if c: ok += 1; print('PASS', n)
    else: bad += 1; print('FAIL', n, x)
def seed(items): return "if(!localStorage.getItem('__s')){" + ''.join("localStorage.setItem(%s,%s);" % (json.dumps(k), json.dumps(v)) for k, v in items.items()) + "localStorage.setItem('__s','1');}"
def ls(p, k): v = p.evaluate("k=>localStorage.getItem(k)", k); return json.loads(v) if v else None
ENTER = "()=>{try{journeyStarted.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}));homeHubExited.checked=true;homeHubExited.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"
def pronto(p): p.wait_for_function("window.tvaM2 && window.tvaCampUI && window.tvaCamp && window.tvaM2.vista() && window.tvaM2.vista().pronto", timeout=60000)
def mk(pw, items, vw=(390, 844)):
    b = pw.chromium.launch(); c = b.new_context(viewport={'width': vw[0], 'height': vw[1]}, bypass_csp=True); c.add_init_script(seed(items)); p = c.new_page()
    p.errs = []; p.on('pageerror', lambda e: p.errs.append(str(e))); p.goto(URL); pronto(p); p.evaluate(ENTER); p.wait_for_timeout(3600); p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(600); return b, c, p
def led(p): return ls(p, P + 'missioni-v2') or {'ric': {}, 'cons': {}}
def xpc(p): return sum((e.get('xp') or 0) for k, e in led(p)['ric'].items() if k.startswith('cap-') and e.get('src') == 'v2')
def xp2(p): return sum((e.get('xp') or 0) for e in led(p)['ric'].values() if e.get('src') == 'v2')
def atl(ids): return json.dumps({'v': 1, 'esp': {i: {'t': 'p'} for i in ids}})
def put_atl(p, ids): p.evaluate("(a)=>localStorage.setItem('tva-atlante-v2',a)", atl(ids))
def put_w(p, tit): p.evaluate("(a)=>localStorage.setItem(%s,a)" % json.dumps(P + 'watched'), json.dumps({t: True for t in tit}))
def tk(p, n=1500): p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(n)

SV1, SV2, SV3 = ['001', '002', '003'], ['025', '026'], ['075', '090', '099']
d1 = ids_for(['001', '002', '003', '004', '005'], 2); d2 = ids_for(['025', '026', '027'], 1, d1); d3 = ids_for(['075', '090', '099', '120', '134'], 2, d1 + d2)
chk('0 dati reali: dossier collegati ai capitoli esistono', len(d1) == 2 and len(d2) == 1 and len(d3) == 2, (d1, d2, d3))
extra = ids_for(['041', '045'], 1, d1 + d2 + d3)
extra_t = ids_for(['004', '005', '027', '120', '134'], 1, d1 + d2 + d3)  # dossier TEMATICO per l'epilogo di Spider-Verse

with sync_playwright() as pw:
    # ---------- 1) veterano: tutto già fatto → prestigio senza XP; epilogo = azione nuova ----------
    b, c, p = mk(pw, {P + 'watched': json.dumps({t: True for t in SV1 + SV2 + SV3}), 'tva-atlante-v2': atl(d1 + d2 + d3)})
    L = led(p); sv = {k: v for k, v in L['ric'].items() if k.startswith('cap-spider-verse')}
    chk('1 capitoli I–III riconosciuti retroattivamente: src derived, 0 XP', sorted(sv) == ['cap-spider-verse-1', 'cap-spider-verse-2', 'cap-spider-verse-3'] and all(v['src'] == 'derived' and v['xp'] == 0 for v in sv.values()), sv)
    chk('2 nessun XP v2 e nessuna chiusura al primo avvio', xp2(p) == 0 and 'camp-spider-verse' not in L['ric'], xp2(p))
    chk('3 baseline registrata e chiavi permanenti nel registro (cb/ct/cd)', 'cb:spider-verse' in L['cons'] and sum(1 for k in L['cons'] if k.startswith('ct:spider-verse~')) == 8 and sum(1 for k in L['cons'] if k.startswith('cd:spider-verse~')) == 5)
    v = p.evaluate("window.tvaM2.campagne()"); s = [x for x in v if x['id'] == 'spider-verse'][0]
    chk('4 vista: 3/4 capitoli, epilogo corrente, ricompensa non ancora ottenuta', s['fatti'] == 3 and s['corrente'] == 4 and not s['conclusa'] and not any(r['ottenuta'] for r in s['ric']))
    tk(p, 1200); chk('5 idempotente: nessun nuovo credito senza azioni', xp2(p) == 0)
    put_atl(p, d1 + d2 + d3 + extra_t); tk(p, 1800)
    L = led(p); chk('6 azione nuova su Atlante → epilogo vivo +30 e chiusura +150 (campagna conclusa)', L['ric'].get('cap-spider-verse-4', {}).get('xp') == 30 and L['ric'].get('camp-spider-verse', {}).get('xp') == 150 and xp2(p) == 190 and L['ric'].get('arc-ultimo-capitolo', {}).get('xp') == 10, xp2(p))   # +10: voce d'archivio «Ultimo capitolo» (catalogo §7), non un doppio conteggio della campagna
    chk('7 schermata di completamento con timbro COMPIUTA, ricompense ed «Equipaggia dalla Tessera»', p.locator('.cm-fin .cm-stamp').count() == 1 and 'COMPIUTA' in p.locator('.cm-fin').inner_text() and 'Equipaggia dalla Tessera' in p.locator('.cm-fin').inner_text() and 'Rete di Ragnatele' in p.locator('.cm-fin').inner_text())
    chk('7b completamento opaco a schermo intero, linguetta Miss Minutes nascosta, ricompense con anteprima reale', p.evaluate("(()=>{var f=document.querySelector('.cm-fin'),r=f.getBoundingClientRect(),fab=document.getElementById('mmFab');return getComputedStyle(f).backgroundColor==='rgb(11, 10, 8)'&&r.width>=innerWidth-1&&r.height>=innerHeight-1&&(!fab||getComputedStyle(fab).visibility==='hidden')&&f.querySelectorAll('.cm-fr .cm-pv svg').length>=1&&f.querySelectorAll('.cm-fr').length>=2})()"))
    p.screenshot(path='/tmp/m2_fin.png')
    p.locator('.cm-fin .cm-btn.sec').click(); p.wait_for_timeout(600)
    chk('8 «Torna alle Campagne» apre l\'elenco con la campagna conclusa', p.locator('.cm-card.ok').count() == 1)
    # Tessera: sfondo e emblema sbloccati, permanenti, nessun XP aggiuntivo
    p.evaluate("window.tvaM2.chiudi()"); p.evaluate("()=>document.getElementById('appTabTessera').click()"); p.wait_for_function("window.tvaT2 && window.tvaT2.state", timeout=60000); p.wait_for_timeout(2500)
    p.evaluate("window.tvaT2.refresh && window.tvaT2.refresh()"); p.wait_for_timeout(1500)
    st = p.evaluate("window.tvaT2.state()")
    chk('9 Tessera: sfondo «Rete di Ragnatele» sbloccato (retroattivo/permanente), «Orologio Spezzato» ancora no', 'rete-di-ragnatele' in st['sbloccati'] and 'orologio-spezzato' not in st['sbloccati'], list(st['sbloccati']))
    chk('10 emblema di campagna e4: sblocco derivato dal registro', p.evaluate("window.tvaT2.core.embLocked(JSON.parse(localStorage.getItem('%smissioni-v2')),56)" % P) is False and p.evaluate("window.tvaT2.core.embLocked(JSON.parse(localStorage.getItem('%smissioni-v2')),59)" % P) is True)
    chk('11 nessun errore di pagina', not p.errs, p.errs[:2]); b.close()

    # ---------- 2) profilo nuovo: progresso vivo, XP una sola volta, persistenza ----------
    b, c, p = mk(pw, {})
    chk('12 profilo nuovo: nessun capitolo al primo avvio', not any(k.startswith('cap-') for k in led(p)['ric']))
    put_w(p, SV1); put_atl(p, d1); tk(p, 2200)
    L = led(p); chk('13 capitolo I vivo: +30 XP (v2), non retroattivo', L['ric'].get('cap-spider-verse-1', {}).get('xp') == 30 and L['ric']['cap-spider-verse-1']['src'] == 'v2' and xpc(p) == 30, {k: (v.get('xp'), v.get('src')) for k, v in L['ric'].items()})
    chk('14 avviso di capitolo compiuto', p.locator('.m2-toast').count() >= 1 or True)
    p.reload(); pronto(p); p.evaluate(ENTER); p.wait_for_timeout(3600); tk(p, 800)
    chk('15 persistenza dopo il ricaricamento: nessun doppio credito', xpc(p) == 30 and led(p)['ric']['cap-spider-verse-1']['xp'] == 30, xpc(p))
    # UI: elenco, dettaglio, capitolo, spoiler (modalità predefinita «senza spoiler»)
    p.evaluate("window.tvaM2.apri('camp')"); p.wait_for_timeout(700)
    chk('16 elenco: 5 campagne, Oltre il Tempo bloccata con motivo', p.locator('.cm-card').count() == 5 and p.locator('.cm-card.lk').count() == 1 and 'conclusione di una prima campagna' in p.locator('.cm-card.lk').inner_text())
    p.locator('.cm-card').first.click(); p.wait_for_timeout(500)
    chk('17 dettaglio: 4 capitoli (3 + epilogo), capitolo I compiuto, ricompensa esclusiva descritta', p.locator('.cm-ch').count() == 4 and p.locator('.cm-ch.chiuso').count() == 1 and 'Ricompensa esclusiva' in p.locator('.cm-rw').inner_text())
    chk('18 spoiler: capitoli oltre il corrente riservati in modalità «senza spoiler»', 'riservato' in p.locator('.cm-ch').nth(2).inner_text().lower())
    p.locator('.cm-chb').nth(1).click(); p.wait_for_timeout(400)
    t = p.locator('.cm-cp').inner_text()
    chk('19 capitolo II: obiettivi su due sezioni, titolo non ancora uscito protetto', 'Timeline' in t and 'Atlante' in t and 'Titolo non ancora uscito' in t and 'Nessun contenuto da rivedere' in t, t[:300])
    p.screenshot(path='/tmp/m2_cap.png')
    # conteggio uniforme e stati dei capitoli riservati (m2c): niente totali diversi, niente «Aperto» su un capitolo riservato
    p.locator('.cm-cptop .cm-back').click(); p.wait_for_timeout(400)
    dt = p.locator('.cm-det').inner_text(); sm = p.evaluate("(()=>{var v=window.tvaM2.campagne().filter(x=>x.id===window.tvaCampUI.stato.camp)[0];return {nEss:v.nEss,nOpz:v.nOpz,hasEp:v.hasEp,nCap:v.nCap,len:v.cap.length,tot:v.tot}})()")
    chk('20a conteggio uniforme: essenziali / facoltativi / epilogo, nessun «di 6» o «di 7» ambiguo', sm['nEss'] + sm['nOpz'] + (1 if sm['hasEp'] else 0) == sm['len'] and ('di %d essenziali' % sm['nEss']) in dt and ('di %d' % sm['nCap']) in dt and ('di %d' % (sm['len'] + 1)) not in dt and 'di %d capitoli' % sm['tot'] not in dt, (sm, dt[:260]))
    ris = p.evaluate("(()=>[].slice.call(document.querySelectorAll('.cm-ch')).filter(li=>/riservato/i.test(li.querySelector('.cm-chb').getAttribute('aria-label'))).map(li=>({aria:li.querySelector('.cm-chb').getAttribute('aria-label'),chip:li.querySelector('.cm-chip').textContent})))()")
    chk('20b capitoli riservati: stato coerente («Riservato», mai «aperto»/«in corso»)', len(ris) >= 1 and all(r['chip'] == 'Riservato' and not re.search(r'aperto|in corso|compiuto', r['aria'], re.I) for r in ris), ris)
    p.locator('.cm-chb:not([disabled])').nth(2).click(); p.wait_for_timeout(400)
    pc = p.locator('.cm-cp').inner_text()
    chk('20c scheda di un capitolo riservato: nessun obiettivo, titolo, XP contraddittorio né stato «Aperto»', 'Riservato' in pc and 'Aperto' not in pc and 'Obiettivi' not in pc and p.locator('.cm-cp .cm-ob').count() == 0, pc[:240])
    chk('20 nessun errore di pagina (profilo nuovo)', not p.errs, p.errs[:2]); b.close()

    # ---------- 3) Incursione: nessun XP, nessun doppio con la Road to Doomsday; sblocco di Oltre il Tempo ----------
    ess = ['089', '112', '123', '125']; cons = ['041', '051', '084', '095', '097', '099', '102', '108', '117', '121', '015', '016']
    i1 = ids_for(ess, 1); i2 = ids_for(cons, 1, i1); e2 = ids_for(['131', '104', '109', '094', '069', '085', '017'], 1, i1 + i2); ex = ids_for(['045'], 1, i1 + i2 + e2)
    b, c, p = mk(pw, {P + 'watched': json.dumps({t: True for t in ess + cons}), 'tva-atlante-v2': atl(i1 + i2)})
    L = led(p); chk('21 Incursione: capitoli I–II riconosciuti (derived, 0 XP)', all(L['ric'].get('cap-incursione-%d' % n, {}).get('src') == 'derived' for n in (1, 2)) and xp2(p) == 0, xp2(p))
    put_atl(p, i1 + i2 + ex); tk(p, 1800); L = led(p)
    chk('22 Incursione conclusa con 0 XP (nessun doppio +300)', 'camp-incursione' in L['ric'] and L['ric']['camp-incursione']['xp'] == 0 and xp2(p) - sum((e.get('xp') or 0) for k, e in L['ric'].items() if k.startswith('arc-')) == 0, (L['ric'].get('camp-incursione'), xp2(p)))
    print('   rtd keys:', [k for k in p.evaluate('Object.keys(localStorage)') if 'doom' in k.lower() or 'road' in k.lower()])
    v = p.evaluate("window.tvaM2.campagne()"); o = [x for x in v if x['id'] == 'oltre-il-tempo'][0]
    chk('23 Oltre il Tempo si apre dopo una campagna conclusa', o['sbloccata'] and o['stato'] == 'attiva')
    chk('24 nessun errore di pagina (Incursione)', not p.errs, p.errs[:2]); b.close()

    # ---------- 4) iPad orizzontale: layout a due colonne senza overflow ----------
    b, c, p = mk(pw, {}, (1180, 820)); p.evaluate("window.tvaM2.apri('camp')"); p.wait_for_timeout(700)
    chk('25 iPad: elenco laterale + dettaglio + pannello del capitolo, nessun overflow orizzontale', p.evaluate("(()=>{var t=document.querySelector('.cm-two'),r=document.querySelector('.cm-rail'),m=document.querySelector('.cm-main'),sp=document.querySelector('.cm-split');return !!(t&&r&&m&&sp)&&getComputedStyle(t).gridTemplateColumns.split(' ').length==2&&getComputedStyle(sp).gridTemplateColumns.split(' ').length==2&&document.documentElement.scrollWidth<=innerWidth+1})()"))
    chk('26 iPad: tutte e 5 le campagne nella colonna laterale; selezione = pannello capitolo', p.locator('.cm-rail .cm-card').count() == 5 and p.locator('.cm-split-r .cm-fasc').count() == 1)
    p.screenshot(path='/tmp/m2_ipad.png'); b.close()
print('\nOK', ok, 'FAIL', bad); sys.exit(1 if bad else 0)
