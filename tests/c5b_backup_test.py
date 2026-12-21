#!/usr/bin/env python3
"""C5.1 — backup personale delle preferenze Match nell'app reale (esporta con #exportBtn, importa con #importFile). Chromium EMULATO.
Verifica: formato `pid~uid` accettato dai validatori (e quello storico `pid` conservato); l'esportazione contiene SOLO l'account corrente e mai quelli degli altri
né le chiavi storiche di proprietario incerto né il marcatore `cu`; senza account riconosciuto nessuna preferenza; l'importazione unisce senza perdere le chiavi locali di altri account
e ignora un `cu` del file. Uso: python3 tests/c5b_backup_test.py"""
import os, sys, json, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL
from playwright.sync_api import sync_playwright
BK = 'marvel-ultimate-timeline-friends3-bk-v1'; PID = 'Nexus123'
ok = fail = 0
def chk(c, m):
    global ok, fail
    if c: ok += 1
    else: fail += 1; print('FAIL', m)
def seed(items): return "if(!localStorage.getItem('__seeded')){" + ''.join("localStorage.setItem(%s,%s);" % (json.dumps(k), json.dumps(v if isinstance(v, str) else json.dumps(v))) for k, v in items.items()) + "localStorage.setItem('__seeded','1');}"
def ctx(b, items, uid=None):
    c = b.new_context(accept_downloads=True); c.add_init_script(seed(items))
    if uid: c.add_init_script("Object.defineProperty(window,'tvaF3UI',{value:{state:function(){return {user:{uid:'%s',verified:true}}}},configurable:true})" % uid)   # sessione Friends viva e verificata (R-047)
    p = c.new_page(); p.on('dialog', lambda d: d.accept()); return c, p
def boot(p): p.goto(URL); p.wait_for_function("document.readyState==='complete'", timeout=20000); p.wait_for_timeout(1500)
def lj(p, k):
    v = p.evaluate("k=>localStorage.getItem(k)", k); return json.loads(v) if v else None
def export(p):
    with p.expect_download() as dl: p.evaluate("document.getElementById('exportBtn').click()")
    path = os.path.join(tempfile.mkdtemp(), 'e.json'); dl.value.save_as(path); return path, open(path, encoding='utf-8').read()
E = lambda v, ts=5: {'101': {'v': v, 'ts': ts}}
BASE = {'v': 1, 'th': 'dark', 'nt': [], 'ar': [], 'mp': {PID + '~Alice123': dict(E('f'), **{'102': {'v': 's', 'ts': 6}}), PID + '~Bob456': E('n', 7), PID: E('s', 8)}}
with sync_playwright() as pw:
    b = pw.chromium.launch()
    c, p = ctx(b, {BK: dict(BASE, cu='Alice123')}, 'Alice123'); boot(p); path, raw = export(p); c.close()
    f = json.loads(raw).get('friendsV3') or {}
    chk(set((f.get('mp') or {}).keys()) == {PID + '~Alice123'}, '1 export: SOLO le preferenze dell\'account corrente %s' % sorted((f.get('mp') or {}).keys()))
    chk('Bob456' not in raw and '"cu"' not in raw, '1b export: nessuna traccia di altri account né del marcatore locale')
    chk(set(f.get('mp', {}).get(PID + '~Alice123', {})) == {'101', '102'}, '1c export: le scelte dell\'account corrente ci sono tutte (anche private)')
    # R-047: marcatore `cu` OBSOLETO (dice Alice) ma la sessione verificata è di Bob → solo Bob; marcatore senza sessione → nulla
    c, p = ctx(b, {BK: dict(BASE, cu='Alice123')}, 'Bob456'); boot(p); _, rs = export(p); c.close(); fs = json.loads(rs).get('friendsV3') or {}
    chk(set((fs.get('mp') or {}).keys()) == {PID + '~Bob456'} and 'Alice123' not in rs, '1d R-047: con marcatore obsoleto si esporta SOLO l\'account della sessione verificata (Bob) %s' % sorted((fs.get('mp') or {}).keys()))
    c, p = ctx(b, {BK: dict(BASE, cu='Alice123')}); boot(p); _, rn = export(p); c.close()
    chk('mp' not in (json.loads(rn).get('friendsV3') or {}) and 'Alice123' not in rn and 'Bob456' not in rn, '1e R-047: marcatore presente ma nessuna identità verificabile → nessuna preferenza Match esportata')
    c, p = ctx(b, {BK: BASE}); boot(p); path0, raw0 = export(p); c.close()
    chk('mp' not in (json.loads(raw0).get('friendsV3') or {}) and 'Bob456' not in raw0 and 'Alice123' not in raw0, '2 export senza account riconosciuto: nessuna preferenza Match esportata')
    # importazione: il file di Alice su un dispositivo con dati di Bob e marcatore locale di Bob
    c, p = ctx(b, {BK: {'v': 1, 'th': 'dark', 'nt': [], 'ar': [], 'cu': 'Bob456', 'mp': {PID + '~Bob456': E('n', 7), PID: E('s', 8)}}}, 'Bob456'); boot(p)
    imp = json.loads(raw); imp['friendsV3']['cu'] = 'Mallory9'; ip = os.path.join(tempfile.mkdtemp(), 'i.json'); open(ip, 'w', encoding='utf-8').write(json.dumps(imp))
    p.set_input_files('#importFile', ip); p.wait_for_timeout(2500); p.wait_for_load_state('load'); p.wait_for_timeout(1500)
    r = lj(p, BK) or {}; mp = r.get('mp') or {}
    chk(set(mp) == {PID + '~Alice123', PID + '~Bob456', PID}, '3 import: nuovo formato accettato, chiavi locali (anche storiche) conservate %s' % sorted(mp))
    chk(r.get('cu') == 'Bob456', '3b import: il marcatore dell\'account corrente resta quello locale (il `cu` del file è ignorato)')
    path2, raw2 = export(p); f2 = json.loads(raw2).get('friendsV3') or {}
    chk(set((f2.get('mp') or {}).keys()) == {PID + '~Bob456'} and 'Alice123' not in raw2, '3c nuova esportazione dopo l\'import: solo le scelte dell\'account corrente (Bob), non quelle importate di Alice')
    c.close()
    # chiavi invalide scartate
    bad = json.loads(raw); bad['friendsV3']['mp']['__proto__'] = E('s'); bad['friendsV3']['mp']['x~y'] = E('s'); bad['friendsV3']['mp'][PID + '~Alice123']['abc'] = {'v': 's', 'ts': 1}
    bp = os.path.join(tempfile.mkdtemp(), 'b.json'); open(bp, 'w', encoding='utf-8').write(json.dumps(bad))
    c, p = ctx(b, {}); boot(p); p.set_input_files('#importFile', bp); p.wait_for_timeout(2500); p.wait_for_load_state('load'); p.wait_for_timeout(1500)
    mpb = (lj(p, BK) or {}).get('mp') or {}
    chk(set(mpb) == {PID + '~Alice123'} and set(mpb[PID + '~Alice123']) == {'101', '102'}, '4 import: chiavi/ID non validi scartati %s' % sorted(mpb)); c.close()
    b.close()
print('C5b backup: ok %d, fail %d' % (ok, fail)); sys.exit(1 if fail else 0)
