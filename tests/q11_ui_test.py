#!/usr/bin/env python3
"""Q1.1 — test di integrazione nel browser (Chromium EMULATO, non Safari) su profili SINTETICI in contesti isolati.
Verifica: partita reale del motore → registrazione con `gid` (stessi valori di v1, nessun duplicato dopo la sincronizzazione); quota esaurita → avviso a schermo, nessuna falsa conferma, nulla perso al ritorno dello spazio;
corruzione → recupero dichiarato e originale conservato; azzeramento totale → nessuna traccia (anche del file corrotto); esportazione/importazione dello stato Q1.1 (agg, mem, gid)."""
import os, sys, json, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL
from playwright.sync_api import sync_playwright
ok = bad = 0
def chk(name, cond, extra=''):
    global ok, bad
    if cond: ok += 1; print('PASS', name)
    else: bad += 1; print('FAIL', name, extra)
T0 = 1796378400000
def hist(a, k, mode='misto'): return [{'ts': T0 + (a + i) * 60000, 'mode': mode, 'n': 10, 'ok': 8, 'pts': 100 + i} for i in range(k)]
V1 = {'v': 1, 'stats': {'games': 30, 'hist': hist(0, 30)}, 'campaign': {'levels': {}, 'bosses': {}}, 'unlocked': {}, 'missions': {'wins': 0}}
V1_RAW = json.dumps(V1)
def seed(items):
    return "if(!localStorage.getItem('__seeded')){" + ''.join("localStorage.setItem(%s,%s);" % (json.dumps(k), json.dumps(v if isinstance(v, str) else json.dumps(v))) for k, v in items.items()) + "localStorage.setItem('__seeded','1');}"
def ctx(b, items, csp=False):
    c = b.new_context(accept_downloads=True, bypass_csp=csp); c.add_init_script(seed(items)); p = c.new_page(); p.on('dialog', lambda d: d.accept()); return c, p
def ls(p, k): return p.evaluate("k=>localStorage.getItem(k)", k)
def lj(p, k):
    v = ls(p, k); return json.loads(v) if v else None
def boot(p):
    p.goto(URL); p.wait_for_function("window.tvaM0 && window.tvaQuiz2 && document.readyState==='complete'", timeout=20000); p.wait_for_timeout(1200)
PLAY = "()=>{const E=TVAQuiz; const g=E.newGame({mode:'misto',n:10}); for(let i=0;i<10;i++){E.answer(g,{choice:-1,order:[],skipped:true}); E.advance(g);} if(!g.done) E.finish(g); const h=E.state().stats.hist; return {gid:g.gid, done:!!g.done, last:h[h.length-1]};}"
def quiz(b, items):
    base = os.path.dirname(URL); c = b.new_context(bypass_csp=True); c.add_init_script(seed(items)); p = c.new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
    p.goto(base + '/quiz/index.html'); p.wait_for_function("window.tvaQuiz2 && window.TVAQuiz && window.TVAQuizLab", timeout=20000); p.wait_for_timeout(2500); return c, p, errs

with sync_playwright() as pw:
    b = pw.chromium.launch()
    # 1) partita reale: registrazione con gid, stessi valori di v1, nessun duplicato dopo la sincronizzazione differita
    c, p, errs = quiz(b, {'tvaquiz-lab-v1': V1_RAW}); r = p.evaluate(PLAY); p.wait_for_timeout(300)
    q2 = lj(p, 'tvaquiz-v2'); e = q2['hist'].get(r['gid']); last = r['last']
    chk('1a la partita del motore è conclusa', r['done'] and last)
    chk('1b v2 contiene la partita con il gid permanente e gli stessi valori di v1 (n, ok, pts, ts, modo)', e == [last['n'], last['ok'], last['pts'], last['ts'], last['mode']], str(e) + ' vs ' + str(last))
    p.wait_for_timeout(2600); q2 = lj(p, 'tvaquiz-v2'); gk = [k for k in q2['hist'] if k.startswith('g')]
    chk('1c dopo la sincronizzazione differita: nessun duplicato né perdite (30 storiche archiviate al caricamento + 1 con gid) e la voce legacy della stessa partita non c\'è', len(q2['hist']) == 31 and gk == [r['gid']] and ('%d:%s' % (last['ts'], last['mode'])) not in q2['hist'], str(len(q2['hist'])))
    chk('1d v1 contiene la partita (statistiche del gioco invariate nel formato legacy) e lo stato di salvataggio è ok', lj(p, 'tvaquiz-lab-v1')['stats']['hist'][-1]['ts'] == last['ts'] and p.evaluate("tvaQuiz2.status().ok") is True)
    # 2) quota esaurita: avviso a schermo, nessuna falsa conferma, nulla perso quando lo spazio torna
    p.evaluate("()=>{window.__realSet=Storage.prototype.setItem; Storage.prototype.setItem=function(k,v){ if(k==='tvaquiz-v2'||k==='tvaquiz-v2-bak'){ const e=new Error('quota'); e.name='QuotaExceededError'; throw e;} return window.__realSet.call(this,k,v); }; }")
    r2 = p.evaluate(PLAY); p.wait_for_timeout(600); st = p.evaluate("tvaQuiz2.status()")
    chk('2a quota esaurita: stato ok=false/dirty e errore «quota» (nessuna falsa conferma)', st['ok'] is False and st['dirty'] is True and st['error'] == 'quota', str(st))
    txt = p.evaluate("(()=>{const a=document.querySelector('[role=alert]'); return a?a.textContent:null})()")
    chk('2b avviso a schermo visibile con la causa e l\'invito a esportare un backup', txt and 'non sono stati salvati' in txt and 'spazio' in txt, str(txt))
    chk('2c il gioco non è toccato: la partita è comunque in v1; v2 su disco non contiene ancora la partita', r2['gid'] not in lj(p, 'tvaquiz-v2')['hist'] and lj(p, 'tvaquiz-lab-v1')['stats']['hist'][-1]['ts'] == r2['last']['ts'])
    p.evaluate("()=>{Storage.prototype.setItem=window.__realSet;}"); r3 = p.evaluate(PLAY); p.wait_for_timeout(800); h = lj(p, 'tvaquiz-v2')['hist']
    chk('2d spazio tornato: la partita in attesa E la nuova arrivano in v2 (nulla perso) e lo stato torna ok', r2['gid'] in h and r3['gid'] in h and p.evaluate("tvaQuiz2.status().ok") is True, str([r2['gid'] in h, r3['gid'] in h]))
    chk('2e nessun errore di pagina nel Quiz', not errs, str(errs)[:200]); c.close()
    # 3) corruzione al boot (shell): recupero dichiarato, originale conservato, chiave riparata
    c, p = ctx(b, {'tvaquiz-v2': '{"v":2,"hist":{"17963', 'tvaquiz-lab-v1': V1_RAW}); boot(p); p.wait_for_timeout(800)
    t = p.evaluate("(()=>{const a=[...document.querySelectorAll('.lv-toast-msg[role=alert]')].map(x=>x.textContent).join('|'); return a})()")
    chk('3a corruzione: avviso «ripartito da zero» e originale conservato a parte', 'ripartito da zero' in t and ls(p, 'tvaquiz-v2-corrupt') == '{"v":2,"hist":{"17963', t)
    chk('3b la chiave principale è di nuovo JSON valido con la migrazione dallo storico v1', lj(p, 'tvaquiz-v2') and len(lj(p, 'tvaquiz-v2')['hist']) == 30)
    # 4) azzeramento totale: nessuna traccia, nemmeno del file corrotto
    p.evaluate("document.getElementById('resetAllBtn').click()"); p.wait_for_timeout(400); p.evaluate("document.getElementById('resetAllConfirmContinue').click()"); p.wait_for_timeout(400)
    p.evaluate("()=>{const i=document.getElementById('resetAllConfirmInput'); i.value='CANCELLA'; i.dispatchEvent(new Event('input',{bubbles:true}));}"); p.wait_for_timeout(200)
    p.evaluate("document.getElementById('resetAllConfirmOk').click()"); p.wait_for_timeout(2500); p.wait_for_function("window.tvaQuiz2", timeout=15000); p.wait_for_timeout(1000)
    left = [k for k in ('tvaquiz-v2-bak', 'tvaquiz-v2-pre', 'tvaquiz-v2-corrupt') if ls(p, k)]; nv = lj(p, 'tvaquiz-v2')
    chk('4 dopo «Resetta tutto» non resta né -bak, né -pre, né il file corrotto, né dati v2', not left and not (nv and (nv['hist'] or nv['led'])), str(left)); c.close()
    # 5) esportazione e importazione dello stato Q1.1 (gid + agg + mem + registro) su un dispositivo nuovo
    g = 'gabc12345xy'; st = {'v': 2, 'mig': {'v': 1, 'at': T0, 'from': 'v1', 'n': 1}, 'hist': {g: [10, 8, 120, T0 + 5, 'misto']}, 'agg': {'202512:misto': [40, 400, 300, 5000]}, 'led': {'cn:ch-demo': 123454, 'tr:t01': {'ts': T0}}, 'mem': {'sr:ch-demo': [2, 20500, 20400]}}
    c, p = ctx(b, {'tvaquiz-lab-v1': V1_RAW, 'tvaquiz-v2': st}); boot(p)
    with p.expect_download() as dl: p.evaluate("document.getElementById('exportBtn').click()")
    path = os.path.join(tempfile.mkdtemp(), 'export.json'); dl.value.save_as(path); exp = json.load(open(path)); c.close()
    qv = exp.get('quizV2', {}); chk('5a l\'export contiene agg, mem, gid e registro', 'agg' in qv and 'mem' in qv and g in qv['hist'] and 'cn:ch-demo' in qv['led'], str(list(qv.keys())))
    c, p = ctx(b, {}); boot(p); p.set_input_files('#importFile', path); p.wait_for_timeout(2500); p.wait_for_load_state('load'); p.wait_for_function("window.tvaQuiz2", timeout=15000); p.wait_for_timeout(1200)
    n2 = lj(p, 'tvaquiz-v2'); chk('5b import su dispositivo nuovo: stato Q1.1 ripristinato per intero', n2 and g in n2['hist'] and n2['agg'].get('202512:misto') == [40, 400, 300, 5000] and n2['led'].get('cn:ch-demo') == 123454 and n2['mem'].get('sr:ch-demo') == [2, 20500, 20400], str(n2)[:300]); c.close()
    b.close()
print('TOTALE', ok, 'superati,', bad, 'falliti'); sys.exit(1 if bad else 0)
