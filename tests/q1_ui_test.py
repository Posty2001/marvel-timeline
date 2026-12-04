#!/usr/bin/env python3
"""Q1 — test di integrazione nel browser (Chromium EMULATO, non Safari) su profili SINTETICI in contesti isolati: nessun dato reale, nessun ripristino su dati dell'utente.
Verifica: migrazione idempotente senza toccare v1; esportazione; import a dispositivo nuovo; protezione (registro non scende); backup vecchi; divergenza; file non valido; reset; pagina Quiz."""
import os, sys, json, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL, ROOT, ORDER, P
from playwright.sync_api import sync_playwright
ok = bad = 0
def chk(name, cond, extra=''):
    global ok, bad
    if cond: ok += 1; print('PASS', name)
    else: bad += 1; print('FAIL', name, extra)
T0 = 1796378400000
def hist(a, k, mode='misto'): return [{'ts': T0 + (a + i) * 60000, 'mode': mode, 'n': 10, 'ok': 8, 'pts': 100 + i} for i in range(k)]
V1 = {'v': 1, 'stats': {'games': 30, 'hist': hist(0, 30)}, 'campaign': {'levels': {'w01-l1': {'stars': 2, 'plays': 3}}, 'bosses': {}}, 'unlocked': {'t1': 5}, 'missions': {'wins': 2}, 'game': {'qs': [1]}}
V1_RAW = json.dumps(V1)
def v2of(a, k, led=None, at=T0):
    h = {'%d:misto' % (T0 + (a + i) * 60000): [10, 8, 100 + i] for i in range(k)}
    return {'v': 2, 'mig': {'v': 1, 'at': at, 'from': 'v1', 'n': k}, 'hist': h, 'led': led or {}}
def seed(items):
    return "if(!localStorage.getItem('__seeded')){" + ''.join("localStorage.setItem(%s,%s);" % (json.dumps(k), json.dumps(v if isinstance(v, str) else json.dumps(v))) for k, v in items.items()) + "localStorage.setItem('__seeded','1');}"
def ctx(b, items):
    c = b.new_context(accept_downloads=True); c.add_init_script(seed(items)); p = c.new_page(); p.on('dialog', lambda d: d.accept()); return c, p
def boot(p):
    p.goto(URL); p.wait_for_function("window.tvaM0 && window.tvaQuiz2 && document.readyState==='complete'", timeout=20000); p.wait_for_timeout(1200)
def ls(p, k): return p.evaluate("k=>localStorage.getItem(k)", k)
def lj(p, k):
    v = ls(p, k); return json.loads(v) if v else None
def after_import(p, path):
    p.set_input_files('#importFile', path); p.wait_for_timeout(2500); p.wait_for_load_state('load'); p.wait_for_function("window.tvaQuiz2", timeout=15000); p.wait_for_timeout(1200)
def export(b, items):
    c, p = ctx(b, items); boot(p)
    with p.expect_download() as dl: p.evaluate("document.getElementById('exportBtn').click()")
    path = os.path.join(tempfile.mkdtemp(), 'export.json'); dl.value.save_as(path); c.close(); return path, json.load(open(path))

with sync_playwright() as pw:
    b = pw.chromium.launch()
    # 1) migrazione: v2 creato, v1 byte-identico, copia pre-migrazione, idempotente al ricaricamento
    c, p = ctx(b, {'tvaquiz-lab-v1': V1_RAW}); boot(p); p.wait_for_timeout(500)
    v2 = lj(p, 'tvaquiz-v2'); raw2 = ls(p, 'tvaquiz-v2')
    chk('1a v2 creato con le 30 partite archiviate e marcatore from=v1', v2 and v2['v'] == 2 and len(v2['hist']) == 30 and v2['mig']['from'] == 'v1', str(v2)[:200])
    chk('1b v1 byte-identico (mai riscritto) e copia pre-migrazione uguale a v1', ls(p, 'tvaquiz-lab-v1') == V1_RAW and ls(p, 'tvaquiz-v2-pre') == V1_RAW)
    p.reload(); p.wait_for_function("window.tvaQuiz2"); p.wait_for_timeout(1000)
    chk('1c ricaricando: v2 e v1 invariati (idempotente)', ls(p, 'tvaquiz-v2') == raw2 and ls(p, 'tvaquiz-lab-v1') == V1_RAW)
    c.close()
    # 2) esportazione: contiene v1 (quiz) e v2 (quizV2)
    path, exp = export(b, {'tvaquiz-lab-v1': V1_RAW})
    chk('2a export contiene quiz (v1, senza partita in corso al reimport) e quizV2 con 30 partite', exp.get('quiz', {}).get('stats', {}).get('games') == 30 and exp.get('quizV2', {}).get('v') == 2 and len(exp['quizV2']['hist']) == 30, str(list(exp.keys()))[:300])
    # 3) dispositivo nuovo importa
    c, p = ctx(b, {}); boot(p); after_import(p, path)
    q2 = lj(p, 'tvaquiz-v2'); q1 = lj(p, 'tvaquiz-lab-v1')
    chk('3 dispositivo nuovo: v2 ripristinato (30 partite) e v1 ripristinato (stelle e sblocchi)', q2 and len(q2['hist']) == 30 and q1 and q1['campaign']['levels']['w01-l1']['stars'] == 2 and 't1' in q1['unlocked'] and 'game' not in q1, str((q2 and len(q2['hist']), q1)))
    c.close()
    # 4) divergenza: il dispositivo ha PIÙ storia e un registro; importa un file più vecchio → nulla scende; il registro del file si UNISCE
    adv = v2of(0, 60, {'pc:locale': 4}); adv_v1 = dict(V1, stats={'games': 90, 'hist': hist(30, 30)})
    c, p = ctx(b, {'tvaquiz-lab-v1': adv_v1, 'tvaquiz-v2': adv}); boot(p)
    old_exp = json.loads(json.dumps(exp)); old_exp['quizV2']['led'] = {'tr:file': {'ts': T0, 'n': 1}}; opath = os.path.join(tempfile.mkdtemp(), 'old.json'); json.dump(old_exp, open(opath, 'w'))
    after_import(p, opath); q2 = lj(p, 'tvaquiz-v2')
    chk('4a divergenza: 60 partite locali e registro locale non scendono; il registro del file si aggiunge', len(q2['hist']) == 60 and q2['led'].get('pc:locale') == 4 and 'tr:file' in q2['led'], str(q2)[:200])
    chk('4b v1: statistiche non scendono (games 90 ≥ 30)', lj(p, 'tvaquiz-lab-v1')['stats']['games'] >= 90)
    ab = lj(p, 'marvel-ultimate-timeline-auto-backup'); chk('4c copia di sicurezza automatica pre-import contiene il registro v2 locale', ab and ab.get('quizV2', {}).get('led', {}).get('pc:locale') == 4, str(list((ab or {}).keys()))[:200])
    c.close()
    # 5) backup di un'epoca senza quizV2: il registro locale resta intatto
    old = {k: v for k, v in exp.items() if k != 'quizV2'}; epath = os.path.join(tempfile.mkdtemp(), 'epoca.json'); json.dump(old, open(epath, 'w'))
    c, p = ctx(b, {'tvaquiz-lab-v1': V1_RAW, 'tvaquiz-v2': v2of(0, 40, {'pc:x': 1})}); boot(p); before = lj(p, 'tvaquiz-v2'); after_import(p, epath)
    chk('5 file senza quizV2: registro v2 locale invariato (40 partite, pc:x)', lj(p, 'tvaquiz-v2')['hist'] == before['hist'] and lj(p, 'tvaquiz-v2')['led'] == {'pc:x': 1})
    c.close()
    # 6) quizV2 non valido (campo estraneo; voce malformata): rifiutato, nessuna scrittura
    for nome, mod in (('campo estraneo', lambda e: e['quizV2'].update({'evil': 1})), ('partita con ok>n', lambda e: e['quizV2']['hist'].update({'%d:misto' % (T0 + 9e6): [10, 11, 1]})), ('chiave registro maiuscola', lambda e: e['quizV2'].update({'led': {'PC:x': 1}}))):
        e2 = json.loads(json.dumps(exp)); mod(e2); bp = os.path.join(tempfile.mkdtemp(), 'bad.json'); json.dump(e2, open(bp, 'w'))
        c, p = ctx(b, {'tvaquiz-lab-v1': V1_RAW, 'tvaquiz-v2': v2of(0, 40, {'pc:x': 1}), P + 'favorites': {ORDER[1]: True}}); boot(p); pre = (ls(p, 'tvaquiz-v2'), ls(p, 'tvaquiz-lab-v1'), ls(p, P + 'favorites'))
        p.set_input_files('#importFile', bp); p.wait_for_timeout(2200)
        chk('6 import rifiutato (%s): nessun dato locale modificato' % nome, (ls(p, 'tvaquiz-v2'), ls(p, 'tvaquiz-lab-v1'), ls(p, P + 'favorites')) == pre)
        c.close()
    # 7) azzeramento totale: nessuna traccia di v2 (né -bak né -pre)
    c, p = ctx(b, {'tvaquiz-lab-v1': V1_RAW}); boot(p); chk('7a prima del reset esistono v2 e copia pre', ls(p, 'tvaquiz-v2') and ls(p, 'tvaquiz-v2-pre'))
    p.evaluate("localStorage.setItem('tvaquiz-v2-bak', localStorage.getItem('tvaquiz-v2'))")
    p.evaluate("document.getElementById('resetAllBtn').click()"); p.wait_for_timeout(400)
    p.evaluate("document.getElementById('resetAllConfirmContinue').click()"); p.wait_for_timeout(400)
    p.evaluate("()=>{const i=document.getElementById('resetAllConfirmInput'); i.value='CANCELLA'; i.dispatchEvent(new Event('input',{bubbles:true}));}"); p.wait_for_timeout(200)
    p.evaluate("document.getElementById('resetAllConfirmOk').click()"); p.wait_for_timeout(2500)
    p.wait_for_function("window.tvaQuiz2", timeout=15000); p.wait_for_timeout(1000)
    nv = lj(p, 'tvaquiz-v2'); left = [k for k in ('tvaquiz-v2-bak', 'tvaquiz-v2-pre') if ls(p, k)] + (['v2-con-dati'] if nv and (nv['hist'] or nv['led']) else [])
    chk('7b dopo «Resetta tutto» non resta alcuna copia di v2 (né -bak né copia pre-migrazione)', not left, str(left))
    c.close()
    # 8) pagina Quiz: carica il core, archivia dopo un salvataggio, non tocca v1
    base = os.path.dirname(URL)
    c = b.new_context(bypass_csp=True); c.add_init_script(seed({'tvaquiz-lab-v1': V1_RAW})); p = c.new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
    p.goto(base + '/quiz/index.html'); p.wait_for_function("window.tvaQuiz2 && window.TVAQuiz", timeout=20000); p.wait_for_timeout(1500)
    p.evaluate("TVAQuiz.save()"); p.wait_for_timeout(2500)
    chk('8a pagina Quiz: dopo un salvataggio v2 contiene lo storico', lj(p, 'tvaquiz-v2') and len(lj(p, 'tvaquiz-v2')['hist']) == 30)
    chk('8b nessun errore di pagina nel Quiz', not errs, str(errs)[:200])
    c.close(); b.close()
print('TOTALE', ok, 'superati,', bad, 'falliti'); sys.exit(1 if bad else 0)
