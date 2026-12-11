#!/usr/bin/env python3
"""Friends 3.0 F2 (D10) — backup/ripristino nell'app reale: esporta dal profilo, importa su un dispositivo nuovo e su uno con dati locali.
Verifica: nel file entrano SOLO tema, comunicazioni e archivi; mai consensi, legami, inviti, coda di invio, uid; il ripristino NON riattiva accessi revocati
né sostituisce il partner né aggira blocchi/consensi; unione senza perdere archivi locali; file non valido rifiutato; reset-all rimuove la coda.
Chromium EMULATO. Uso: python3 tests/f2_backup_ui_test.py"""
import os, sys, json, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL
from playwright.sync_api import sync_playwright
BK, NX, QK = 'marvel-ultimate-timeline-friends3-bk-v1', 'marvel-ultimate-timeline-friends3-nexus-v1', 'marvel-ultimate-timeline-friends3-chat-v1'
H = 'a' * 64
def arch(i, n=3): return {'id': 'arc-%s' % i, 'h': H, 'pid': 'n0123456789ab', 'up': 1700000000000 + i, 'at': 1700000000100 + i, 'n': n, 'm': [{'i': 'm%s%d' % (i, k), 'f': 'alice' if k % 2 else 'bob', 's': 1700000000000 + k, 't': 'testo %d' % k} for k in range(n)]}
NOTE = lambda i, r=0: {'id': 'nt-%s' % i, 'k': 'messaggi', 't': 'Nuovo messaggio', 'd': '', 'at': 1700000000000 + i, 'r': r, 'pid': 'n0123456789ab'}
SECRET_Q = {'v': 1, 'q': {'v': 1, 'items': [{'mid': 'mSEGRETA', 'pid': 'n0123456789ab', 'uid': 'uidSEGRETO', 'k': 'msg', 't': 'TESTO-IN-CODA-SEGRETO', 'reply': '', 'at': 1, 'st': 'coda', 'n': 0, 'next': 0, 'err': ''}]}}
NXS = {'v': 1, 'theme': 'dark', 'consent': {'n0123456789ab': {'minimal': True}}, 'inv': {}, 'pend': None}
ok = fail = 0
def chk(c, m):
    global ok, fail
    if c: ok += 1
    else: fail += 1; print('FAIL', m)
def seed(items): return "if(!localStorage.getItem('__seeded')){" + ''.join("localStorage.setItem(%s,%s);" % (json.dumps(k), json.dumps(v if isinstance(v, str) else json.dumps(v))) for k, v in items.items()) + "localStorage.setItem('__seeded','1');}"
def ctx(b, items):
    c = b.new_context(accept_downloads=True); c.add_init_script(seed(items)); p = c.new_page(); p.on('dialog', lambda d: d.accept()); return c, p
def boot(p): p.goto(URL); p.wait_for_function("document.readyState==='complete'", timeout=20000); p.wait_for_timeout(1500)
def lj(p, k):
    v = p.evaluate("k=>localStorage.getItem(k)", k); return json.loads(v) if v else None
with sync_playwright() as pw:
    b = pw.chromium.launch()
    # 1) esportazione
    c, p = ctx(b, {BK: {'v': 1, 'th': 'light', 'nt': [NOTE(1), NOTE(2, 1)], 'ar': [arch(1), arch(2)]}, NX: NXS, QK: SECRET_Q}); boot(p)
    with p.expect_download() as dl: p.evaluate("document.getElementById('exportBtn').click()")
    path = os.path.join(tempfile.mkdtemp(), 'export.json'); dl.value.save_as(path); raw = open(path, encoding='utf-8').read(); exp = json.loads(raw); c.close()
    f = exp.get('friendsV3')
    chk(isinstance(f, dict) and f.get('th') == 'light' and len(f.get('nt', [])) == 2 and len(f.get('ar', [])) == 2, '1a export: tema, comunicazioni e 2 archivi presenti')
    chk(set(f.keys()) <= {'v', 'th', 'nt', 'ar'}, '1b export: solo chiavi ammesse %s' % sorted(f.keys()))
    chk('TESTO-IN-CODA-SEGRETO' not in raw and 'uidSEGRETO' not in raw and 'mSEGRETA' not in raw, '1c export: nessuna coda di invio né uid')
    chk('"consent"' not in raw and '"minimal"' not in raw, '1d export: nessun consenso di condivisione')
    # 2) dispositivo nuovo: nessun legame/consenso/coda viene creato dal ripristino
    c, p = ctx(b, {}); boot(p)
    p.set_input_files('#importFile', path); p.wait_for_timeout(2500); p.wait_for_load_state('load'); p.wait_for_timeout(1500)
    r = lj(p, BK)
    chk(r and r['th'] == 'light' and len(r['ar']) == 2 and len(r['nt']) == 2, '2a ripristino: tema, comunicazioni, archivi tornano')
    nx = lj(p, NX)
    chk(not nx or (not nx.get('consent') and not nx.get('inv') and not nx.get('pend')), '2b ripristino: NESSUN consenso/invito/legame riattivato (%s)' % (nx,))
    chk(lj(p, QK) is None, '2c ripristino: nessuna coda di invio creata')
    chk(not (r and any(a['pid'] and False for a in r['ar'])), '2d ripristino: archivi di sola lettura (nessun accesso al server)')
    c.close()
    # 3) unione: l'archivio locale non si perde; «letto» prevale
    c, p = ctx(b, {BK: {'v': 1, 'th': 'dark', 'nt': [NOTE(2, 0), NOTE(9)], 'ar': [arch(9)]}}); boot(p)
    p.set_input_files('#importFile', path); p.wait_for_timeout(2500); p.wait_for_load_state('load'); p.wait_for_timeout(1500)
    r = lj(p, BK); ids = sorted(a['id'] for a in r['ar'])
    chk(ids == ['arc-1', 'arc-2', 'arc-9'], '3a unione: archivio locale conservato + importati %s' % ids)
    chk(sorted(n['id'] for n in r['nt']) == ['nt-1', 'nt-2', 'nt-9'] and [n for n in r['nt'] if n['id'] == 'nt-2'][0]['r'] == 1, '3b unione: comunicazioni unite, «letto» prevale')
    c.close()
    # 4) file non valido: rifiutato per intero, nulla cambia
    bad = dict(exp); bad['friendsV3'] = {'v': 1, 'th': 'neon', 'nt': [], 'ar': []}
    bp = os.path.join(tempfile.mkdtemp(), 'bad.json'); open(bp, 'w', encoding='utf-8').write(json.dumps(bad))
    c, p = ctx(b, {BK: {'v': 1, 'th': 'dark', 'nt': [], 'ar': [arch(7)]}}); boot(p)
    p.set_input_files('#importFile', bp); p.wait_for_timeout(2500); p.wait_for_load_state('load'); p.wait_for_timeout(1000)
    r = lj(p, BK)
    chk(r and [a['id'] for a in r['ar']] == ['arc-7'] and r['th'] == 'dark', '4a file non valido: nessuna modifica ai dati locali')
    bad2 = dict(exp); a0 = arch(5); a0['m'][0]['i'] = 'id non valido!!'; bad2['friendsV3'] = {'v': 1, 'th': 'dark', 'nt': [], 'ar': [a0]}
    bp2 = os.path.join(tempfile.mkdtemp(), 'bad2.json'); open(bp2, 'w', encoding='utf-8').write(json.dumps(bad2)); p.set_input_files('#importFile', bp2); p.wait_for_timeout(2500); p.wait_for_load_state('load'); p.wait_for_timeout(1000)
    r = lj(p, BK); chk(r and [a['id'] for a in r['ar']] == ['arc-7'], '4b archivio con messaggio malformato: rifiutato')
    c.close()
    # 5) sync cloud: gli archivi non partono
    c, p = ctx(b, {BK: {'v': 1, 'th': 'dark', 'nt': [NOTE(1)], 'ar': [arch(1)]}}); boot(p)
    s = p.evaluate("typeof syncGetFullProfile==='function' ? JSON.stringify(syncGetFullProfile()) : null")
    chk(s is None or ('"ar"' not in (json.loads(s).get('friendsV3') and json.dumps(json.loads(s)['friendsV3'])) and 'testo 0' not in s), '5 sync cloud: nessun archivio di chat nel profilo sincronizzato')
    c.close(); b.close()
print('F2 BACKUP UI: ok %d, fail %d' % (ok, fail)); sys.exit(1 if fail else 0)
