#!/usr/bin/env python3
"""Q4 «Campagna 90» — test d'interfaccia (Chromium EMULATO, non Safari/iPad reali) su profili SINTETICI: mappa dei 10 livelli per mondo senza
sovrapposizioni (320/390/768), scheda livello con selezione e capienza, blocco dichiarato sotto «già visti», cancello del boss con le sole stelle legacy,
marcatori cp: nel registro v2, reduced-motion, nessun errore di pagina."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL
from playwright.sync_api import sync_playwright
ok = bad = 0
def expand(pg):
    """Q7 Final Device Polish: la scheda livello è compatta; i dettagli (selezione, capienza) si aprono con «Dettagli»."""
    try:
        if pg.locator('#qvSheetTg').count() and pg.get_attribute('#qvSheetTg', 'aria-expanded') == 'false': pg.click('#qvSheetTg'); pg.wait_for_timeout(200)
    except Exception: pass

def chk(n, c, x=''):
    global ok, bad
    if c: ok += 1; print('PASS', n)
    else: bad += 1; print('FAIL', n, x)
base = os.path.dirname(URL)
LEG = {'w01': 'mcu', 'w02': 'fumetti', 'w03': 'spider', 'w04': 'xmen', 'w05': 'avengers', 'w06': 'multiverso', 'w07': 'nonmcu', 'w08': 'animazione'}
def legacy_levels(stars):
    lv = {}
    for pre in LEG.values():
        for k in range(1, 6): lv['%s-L%d' % (pre, k)] = {'stars': stars, 'best': 100, 'plays': 1, 'first': 1760000000000}
        lv[pre + '-S'] = {'stars': stars, 'best': 100, 'plays': 1, 'first': 1760000000000}
    for k in range(1, 6): lv['varco-L%d' % k] = {'stars': stars, 'best': 100, 'plays': 1, 'first': 1760000000000}
    return lv
def v1(levels, extra=None):
    d = {'v': 1, 'created': 1760000000000, 'stats': {'games': 0, 'wins': 0, 'answered': 0, 'correct': 0, 'points': 0, 'bestCombo': 0, 'byCat': {}, 'byDiff': {}, 'byT': {}, 'bestByMode': {}, 'hist': [], 'clues': {'used': 0, 'who': 0}, 'ords': 0, 'spins': 0}, 'campaign': {'levels': levels, 'bosses': {}}}
    if extra: d.update(extra)
    return d
def page(b, items=None, vp=None, reduced=False):
    c = b.new_context(bypass_csp=True, viewport=vp or {'width': 390, 'height': 844}, reduced_motion='reduce' if reduced else 'no-preference')
    if items: c.add_init_script("if(!localStorage.getItem('__s')){" + ''.join("localStorage.setItem(%s,%s);" % (json.dumps(k), json.dumps(v if isinstance(v, str) else json.dumps(v))) for k, v in items.items()) + "localStorage.setItem('__s','1');}")
    p = c.new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
    p.goto(base + '/quiz/index.html'); p.wait_for_function("window.TVAQuizQ3 && window.TVAQuizQ3.state.ready", timeout=40000); p.wait_for_timeout(400); return c, p, errs
def overlaps(p):
    return p.evaluate("""()=>{const n=[...document.querySelectorAll('#map .node')].map(e=>({id:e.id,r:e.getBoundingClientRect()}));const out=[];
      for(let i=0;i<n.length;i++)for(let j=i+1;j<n.length;j++){const a=n[i].r,b=n[j].r,w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
        if(w>1&&h>1)out.push([n[i].id,n[j].id,Math.round(w),Math.round(h)]);}
      return {count:n.length,out:out};}""")
def labels(p):
    return p.evaluate("""()=>{const out=[];const m=document.getElementById('map').getBoundingClientRect();const nodes=[...document.querySelectorAll('#map .node')];const ls=nodes.map(n=>n.querySelector('.nl')).filter(Boolean);
      nodes.forEach(n=>{const l=n.querySelector('.nl');if(!l)return;const a=l.getBoundingClientRect();if(a.left<m.left-1||a.right>m.right+1)out.push(['fuori',l.textContent]);
        nodes.forEach(k=>{if(k===n)return;const b=k.getBoundingClientRect();const w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(w>2&&h>2)out.push([l.textContent,k.id])});
        ls.forEach(l2=>{if(l2===l)return;const b=l2.getBoundingClientRect();const w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(w>2&&h>2)out.push(['etichetta',l.textContent,l2.textContent])})});return out}""")
PROF = {'tvaquiz-lab-v1': v1(legacy_levels(3))}
with sync_playwright() as pw:
    b = pw.chromium.launch()
    # ---- mappa dei mondi ----
    c, p, errs = page(b, PROF)
    p.evaluate("TVAQuizLab.go('camp')"); p.wait_for_selector('#campStars')
    chk('1 Mappa dei Mondi: totale stelle su 270 (90 livelli × 3)', '/ 270' in p.inner_text('#campStars'), p.inner_text('#campStars'))
    chk('1b nove mondi', p.locator('[id^=world-]').count() == 9)
    for vp in ({'width': 320, 'height': 568}, {'width': 390, 'height': 844}, {'width': 768, 'height': 1024}):
        c2, p2, e2 = page(b, PROF, vp)
        for w in ('w01', 'w02', 'w05', 'w09'):
            p2.evaluate("TVAQuizLab.go('world',{w:'%s'})" % w); p2.wait_for_selector('#map'); p2.wait_for_timeout(200)
            o = overlaps(p2); nl = p2.evaluate("document.querySelectorAll('#map .node:not(.boss)').length"); exp = 10 if w != 'w09' else 10
            chk('2 %dpx mondo %s: %d nodi livello + boss, nessuna sovrapposizione' % (vp['width'], w, nl), nl == exp and o['count'] == nl + 1 and not o['out'], o['out'][:3])
            lb = labels(p2); chk('2a %dpx mondo %s: etichette dentro la mappa e senza collisioni con nodi o altre etichette' % (vp['width'], w), not lb, lb[:3])
            sw = p2.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"); chk('2b %dpx %s: nessuno scorrimento orizzontale' % (vp['width'], w), sw)
        chk('2c %dpx: nessun errore di pagina' % vp['width'], not e2, str(e2[:2])); c2.close()
    # ---- scheda livello ----
    p.evaluate("TVAQuizLab.go('world',{w:'w01'})"); p.wait_for_selector('#map')
    p.click('#lvl-mcu-A2'); p.wait_for_selector('#btnEnter'); expand(p)
    t = p.inner_text('#sheet')
    chk('3a scheda: «Percorso opzionale», nome, selezione per formato «indizi»', 'percorso opzionale' in t.lower() and 'Volti e voci' in t and 'formato indizi' in p.inner_text('#lvlFilter'), t[:200])
    chk('3b pulsante attivo (livello sbloccato, capienza sufficiente)', p.get_attribute('#btnEnter', 'disabled') is None)
    p.click('#lvl-mcu-A1'); expand(p); p.wait_for_selector('#lvlFilter'); chk('3c tipologia mostrata («personaggi, poteri e artefatti»)', 'artefatti' in p.inner_text('#lvlFilter'))
    p.click('#lvl-mcu-A2'); p.click('#btnEnter'); p.wait_for_selector('#prog')
    g = p.evaluate("()=>{const g=TVAQuiz.resume();return {mode:g.mode,n:g.n,fmt:g.fmt||null,lvl:g.lvl&&g.lvl.id,tipo:g.tipo||null}}")
    chk('3d la partita parte con livello, formato e lunghezza del livello', g['mode'] == 'campagna' and g['lvl'] == 'mcu-A2' and g['fmt'] == ['who'] and g['n'] == 10, str(g))
    p.evaluate("TVAQuiz.abandon()")
    # livello legacy: nessun filtro aggiunto
    p.evaluate("TVAQuizLab.go('world',{w:'w01'})"); p.wait_for_selector('#map'); p.click('#lvl-mcu-L2'); p.click('#btnEnter'); p.wait_for_selector('#prog')
    g = p.evaluate("()=>{const g=TVAQuiz.resume();return {fmt:g.fmt||null,tipo:g.tipo||null,lvl:g.lvl.id}}"); chk('3e livello legacy invariato (nessun formato/tipologia)', g['fmt'] is None and g['tipo'] is None and g['lvl'] == 'mcu-L2', str(g))
    p.evaluate("TVAQuiz.abandon()")
    # ---- cancello del boss: solo stelle legacy ----
    lv = {k: v for k, v in legacy_levels(0).items()}
    for k in range(1, 6): lv['mcu-L%d' % k] = {'stars': 1, 'best': 80, 'plays': 1, 'first': 1760000000000}
    for k in range(1, 5): lv['mcu-A%d' % k] = {'stars': 3, 'best': 300, 'plays': 1, 'first': 1760000000000}
    c3, p3, e3 = page(b, {'tvaquiz-lab-v1': v1(lv)})
    p3.evaluate("TVAQuizLab.go('world',{w:'w01'})"); p3.wait_for_selector('#map'); p3.click('#node-boss'); p3.wait_for_selector('#sheetWhy')
    why = p3.inner_text('#sheetWhy'); chk('4a boss bloccato con 5 stelle legacy (+12 da livelli nuovi): motivo dichiarato', 'Servono 8' in why and 'nuovi' in why and '(ne hai 5)' in why, why)
    chk('4b con le stelle dei livelli nuovi il mondo 2 è comunque sbloccato (tutte le stelle valgono per i mondi)', p3.evaluate("TVAQuiz.campaignView()[1].unlocked") is True)
    chk('4c nessun errore di pagina', not e3, str(e3[:2])); c3.close()
    # ---- «già visti»: blocco dichiarato ----
    c4, p4, e4 = page(b, {'tvaquiz-lab-v1': v1(legacy_levels(3)), 'tvaquiz-q3-prefs': {'v': 1, 'spoil': 'visti', 'comics': 'auto'}})
    p4.evaluate("TVAQuizLab.go('world',{w:'w01'})"); p4.wait_for_selector('#map'); p4.click('#lvl-mcu-A3'); p4.wait_for_selector('#sheetWhy')
    why = p4.inner_text('#sheetWhy'); chk('5a «già visti» senza titoli visti: livello non avviabile, motivo con i numeri', 'Il livello non parte' in why and 'almeno 10' in why and 'concetti disponibili' in why, why)
    chk('5b pulsante disattivato e nessuna partita creata', p4.get_attribute('#btnEnter', 'disabled') is not None and p4.evaluate("TVAQuiz.resume()") is None)
    chk('5c la preferenza resta «già visti» (mai riaperta in automatico)', json.loads(p4.evaluate("localStorage.getItem('tvaquiz-q3-prefs')"))['spoil'] == 'visti')
    p4.evaluate("TVAQuizQ3.setPrefs({spoil:'moderato'})"); p4.evaluate("TVAQuizLab.go('world',{w:'w01'})"); p4.wait_for_selector('#map'); p4.click('#lvl-mcu-A3'); p4.wait_for_selector('#btnEnter')
    chk('5d cambiando la protezione l\'utente sblocca il livello', p4.get_attribute('#btnEnter', 'disabled') is None)
    chk('5e nessun errore di pagina', not e4, str(e4[:2])); c4.close()
    # ---- registro permanente cp: ----
    c5, p5, e5 = page(b, {'tvaquiz-lab-v1': v1({k: v for k, v in legacy_levels(2).items() if k.startswith(('mcu-L', 'fumetti-L'))})})
    p5.wait_for_timeout(2600)
    led = p5.evaluate("()=>{try{return (JSON.parse(localStorage.getItem('tvaquiz-v2'))||{}).led||{}}catch(e){return {}}}")
    cps = {k: v for k, v in led.items() if k.startswith('cp:')}
    chk('6a registrazione retroattiva all\'avvio: una chiave cp: per ciascuno dei 10 livelli già superati, con rt:1', len(cps) == 10 and all(v.get('rt') == 1 for v in cps.values()), len(cps))
    chk('6b nessuna chiave diversa da cp: e da quelle di Carriera Q6 (qm/tg/tr/pc/pm/qc/qx/qf/qd) nel registro (nessun XP/ricompensa)', all(k.split(':')[0] in ('cp', 'qm', 'tg', 'tr', 'pc', 'pm', 'qc', 'qx', 'qf', 'qd') for k in led), [k for k in led if k.split(':')[0] not in ('cp', 'qm', 'tg', 'tr', 'pc', 'pm', 'qc', 'qx', 'qf', 'qd')])
    v1_before = p5.evaluate("localStorage.getItem('tvaquiz-lab-v1')")
    p5.evaluate("TVAQuizLab.go('world',{w:'w02'})"); p5.wait_for_selector('#map')
    p5.evaluate("()=>{const g=TVAQuiz.startLevel('fumetti-A2'); if(!g) return; for(let i=0;i<10;i++){const q=TVAQuiz.nextQuestion(g); TVAQuiz.answer(g,{value:q.val,choice:q.ans,order:q.key,map:q.key,slot:q.key}); TVAQuiz.advance(g);} }")
    p5.wait_for_timeout(300)
    led2 = p5.evaluate("()=>(JSON.parse(localStorage.getItem('tvaquiz-v2'))||{}).led||{}")
    chk('6c primo superamento di fumetti-A2 (formato numerico): marcatore cp:fumetti-A2 con ts, senza rt', 'cp:fumetti-A2' in led2 and led2['cp:fumetti-A2'].get('ts', 0) > 0 and 'rt' not in led2['cp:fumetti-A2'], led2.get('cp:fumetti-A2'))
    st = p5.evaluate("TVAQuiz.state().campaign.levels['fumetti-A2']"); chk('6d stelle del livello salvate (3★) nel salvataggio legacy', st and st['stars'] == 3, str(st))
    chk('6e nessun errore di pagina', not e5, str(e5[:2])); c5.close()
    # ---- reduced motion ----
    c6, p6, e6 = page(b, PROF, reduced=True)
    p6.evaluate("TVAQuizLab.go('world',{w:'w03'})"); p6.wait_for_selector('#map'); o = overlaps(p6)
    chk('7 prefers-reduced-motion: mappa con 10 nodi senza sovrapposizioni e senza errori', o['count'] == 11 and not o['out'] and not e6, str(e6[:2]))
    c6.close(); c.close(); b.close()
print('\nQ4 UI: %d PASS, %d FAIL' % (ok, bad)); sys.exit(1 if bad else 0)
