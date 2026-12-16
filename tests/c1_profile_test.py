#!/usr/bin/env python3
"""C1a — `tesseraComp` nel profilo (esporta / importa / rifiuta). Chromium emulato, dati sintetici. Uso: python3 tests/c1_profile_test.py"""
import os, sys, json, tempfile
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import t2_common as H
P = H.P; K = P + 'tessera-comp-v1'; ok_n = fail_n = 0
def chk(c, m):
    global ok_n, fail_n
    if c: ok_n += 1; print('PASS', m)
    else: fail_n += 1; print('FAIL', m)
def ctx(b, items):
    c = b.new_context(accept_downloads=True); c.add_init_script(H.SEED_JS and "(" + H.SEED_JS + ")(" + json.dumps(items) + ")"); p = c.new_page(); p.on('dialog', lambda d: d.accept()); return c, p
def boot(p): p.goto(H.URL); p.wait_for_function("document.readyState==='complete'", timeout=20000); p.wait_for_timeout(2500)
def lj(p, k):
    v = p.evaluate("k=>localStorage.getItem(k)", k); return json.loads(v) if v else None
with sync_playwright() as pw:
    b = pw.chromium.launch()
    c, p = ctx(b, dict(H.PERS)); boot(p)
    p.evaluate("()=>window.tvaT2Svc||0"); p.evaluate("()=>{ if(window.tvaT2Ensure) tvaT2Ensure(); }"); p.wait_for_timeout(2500)
    p.evaluate("()=>{ if(window.tvaT2Svc){ tvaT2Svc.apply(Object.assign({},tvaT2Svc.load().layers,{cornice:{r:null,f:'doppia'}})); tvaT2Svc.saveCombo('Mia'); } }")
    with p.expect_download() as dl: p.evaluate("document.getElementById('exportBtn').click()")
    path = os.path.join(tempfile.mkdtemp(), 'e.json'); dl.value.save_as(path); exp = json.load(open(path, encoding='utf-8')); c.close()
    tc = exp.get('tesseraComp')
    chk(isinstance(tc, dict) and tc.get('v') == 1 and tc.get('rev', 0) >= 1, '1 esportazione: tesseraComp presente nel profilo')
    chk(isinstance(tc, dict) and [x['nome'] for x in tc.get('combos', [])] == ['Mia'], '2 esportazione: combinazione salvata presente')
    # 3) dispositivo nuovo: importazione ripristina composizione e combinazioni
    c, p = ctx(b, {}); boot(p); p.set_input_files('#importFile', path); p.wait_for_timeout(2500); p.wait_for_load_state('load'); p.wait_for_timeout(2500)
    r = lj(p, K); chk(r and [x['nome'] for x in r['combos']] == ['Mia'] and r['rev'] >= 1, '3 importazione su dispositivo nuovo: composizione e combinazioni tornano')
    c.close()
    # 4) file con tesseraComp non valido -> rifiutato, nessun dato modificato
    bad = dict(exp); bad['tesseraComp'] = {'v': 7, 'layers': 'x'}; bad['favorites'] = {'999': True}   # modifica valida accanto a una non valida: nulla deve passare
    bp = os.path.join(tempfile.mkdtemp(), 'b.json'); json.dump(bad, open(bp, 'w'))
    c, p = ctx(b, dict(H.PERS)); boot(p); pre = p.evaluate("()=>JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]).filter(x=>x[0].indexOf('tessera-comp')<0&&x[0].indexOf('auto-backup')<0&&x[0].indexOf('missioni-v2')<0&&x[0].indexOf('live-state')<0))")
    p.set_input_files('#importFile', bp); p.wait_for_timeout(2500)
    post = p.evaluate("()=>JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]).filter(x=>x[0].indexOf('tessera-comp')<0&&x[0].indexOf('auto-backup')<0&&x[0].indexOf('missioni-v2')<0&&x[0].indexOf('live-state')<0))")
    chk(pre == post, '4 file con tesseraComp non valido: importazione rifiutata, nessun dato locale modificato')
    c.close()
    # 5) file di un backup precedente (senza tesseraComp): la composizione locale resta
    old = dict(exp); old.pop('tesseraComp', None); op = os.path.join(tempfile.mkdtemp(), 'o.json'); json.dump(old, open(op, 'w'))
    c, p = ctx(b, dict(H.PERS)); boot(p); p.evaluate("()=>{ if(window.tvaT2Ensure) tvaT2Ensure(); }"); p.wait_for_timeout(2500)
    p.evaluate("()=>{ tvaT2Svc.saveCombo('Locale'); }"); p.set_input_files('#importFile', op); p.wait_for_timeout(2500); p.wait_for_load_state('load'); p.wait_for_timeout(2000)
    r = lj(p, K); chk(r and 'Locale' in [x['nome'] for x in r['combos']], '5 profilo precedente senza tesseraComp: la composizione locale non si perde')
    c.close(); b.close()
print('\nC1 profilo: %d PASS, %d FAIL' % (ok_n, fail_n)); sys.exit(0 if not fail_n else 1)
