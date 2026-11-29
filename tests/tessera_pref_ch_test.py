#!/usr/bin/env python3
"""Regressione: il personaggio preferito scelto nel Passaporto deve sempre prevalere sullo specchio classico `fav-char` (causa radice: get() dava
priorita' a fav-char, che la scelta della Tessera non riscriveva). Vale per QUALSIASI personaggio (nessun caso speciale). Profili SINTETICI.
Copre: salvataggio, nome non presente nell'elenco classico, svuotamento, persistenza dopo ricarica, scelta dal selettore classico,
dati legacy gia' divergenti (identita' = X, specchio = Y), esportazione/importazione del profilo (chiave identity-v1 con chx)."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import *
from playwright.sync_api import sync_playwright
ok = bad = 0
def chk(n, c, x=''):
    global ok, bad
    if c: ok += 1; print('PASS', n)
    else: bad += 1; print('FAIL', n, x)
def seed(items): return "if(!localStorage.getItem('__s')){" + ''.join("localStorage.setItem(%s,%s);" % (json.dumps(k), json.dumps(v)) for k, v in items.items()) + "localStorage.setItem('__s','1');}"
FAV, IDK = P + 'fav-char', P + 'identity-v1'
def ls(p, k): return p.evaluate("k=>localStorage.getItem(k)", k)
def opts(p): return p.evaluate("()=>[].map.call(document.getElementById('tesseraFavSelect').options,o=>o.value).filter(Boolean)")
def mk(pw, items):
    b = pw.chromium.launch(); c = b.new_context(accept_downloads=True); c.add_init_script(seed(items)); p = c.new_page(); p.errs = []; p.on('pageerror', lambda e: p.errs.append(str(e)))
    p.goto(URL); p.wait_for_function("window.tvaIdentity"); p.wait_for_timeout(1500); return b, c, p
def sel(p): return p.evaluate("()=>document.getElementById('tesseraFavSelect').value")
def getch(p): return p.evaluate("window.tvaIdentity.get().ch")

with sync_playwright() as pw:
    b, c, p = mk(pw, {FAV: 'Charles Xavier'})
    O = opts(p); A, B = 'Spider-Man', next(o for o in O if o not in ('Spider-Man', 'Charles Xavier') and 'Xavier' not in o)
    chk('0 punto di partenza: lo specchio classico vale se l\'identita\' non ha scelte', getch(p) == 'Charles Xavier', getch(p))
    # 1) scelta dal Passaporto (stessa chiamata dell'interfaccia) di un personaggio PRESENTE nell'elenco classico
    p.evaluate("n=>window.tvaIdentity.set({ch:n},{fromTessera:true})", A)
    chk('1 nuova scelta visibile subito (get)', getch(p) == A, getch(p))
    chk('1b specchio classico allineato (nome presente nell\'elenco)', ls(p, FAV) == A, ls(p, FAV))
    # 2) personaggio NON presente nell'elenco classico (nome d'Atlante): identita' canonica, specchio intatto, nessun dato cancellato
    N = 'Nome d\'Atlante fuori elenco (Test)'
    p.evaluate("n=>window.tvaIdentity.set({ch:n},{fromTessera:true})", N)
    chk('2 nome fuori dall\'elenco classico: la scelta prevale comunque', getch(p) == N, getch(p))
    chk('2b lo specchio classico non viene cancellato né corrotto', ls(p, FAV) == A, ls(p, FAV))
    chk('2c vista classica: mostra la stessa scelta anche fuori elenco (nessun valore obsoleto)', sel(p) == N, sel(p))
    # 3) persistenza dopo chiusura e riapertura
    p.reload(); p.wait_for_function("window.tvaIdentity"); p.wait_for_timeout(1200)
    chk('3 persistenza dopo ricarica', getch(p) == N, getch(p))
    chk('3b vista classica dopo ricarica: stessa scelta (fuori elenco), specchio non scritto con nomi non presenti', sel(p) == N and ls(p, FAV) == A, (sel(p), ls(p, FAV)))
    # 4) cambio successivo con un secondo personaggio qualsiasi
    p.evaluate("n=>window.tvaIdentity.set({ch:n},{fromTessera:true})", B)
    chk('4 secondo cambio (altro personaggio qualsiasi)', getch(p) == B and ls(p, FAV) == B, (getch(p), ls(p, FAV)))
    # 5) scelta dal selettore classico
    p.evaluate("n=>{var s=document.getElementById('tesseraFavSelect');s.value=n;s.dispatchEvent(new Event('change',{bubbles:true}))}", A); p.wait_for_timeout(300)
    chk('5 scelta dal selettore classico → stessa fonte', getch(p) == A and ls(p, FAV) == A, (getch(p), ls(p, FAV)))
    # 6) svuotamento esplicito
    p.evaluate("window.tvaIdentity.set({ch:''},{fromTessera:true})"); p.wait_for_timeout(200)
    chk('6 svuotamento esplicito: nessun valore residuo', getch(p) == '' and ls(p, FAV) in ('', None), (getch(p), ls(p, FAV)))
    chk('6b vista classica: svuotamento rispettato', sel(p) == '', sel(p))
    # 7) esportazione: il profilo contiene identity con la scelta (anche fuori elenco)
    p.evaluate("n=>window.tvaIdentity.set({ch:n},{fromTessera:true})", N)
    with p.expect_download() as dl: p.evaluate("document.getElementById('exportBtn').click()")
    path = '/tmp/tva_prof_ch_test.json'; dl.value.save_as(path); prof = json.load(open(path))
    idj = prof.get('identity') or {}
    chk('7 profilo esportato: identity.ch = scelta e chx = 1', idj.get('ch') == N and idj.get('chx') == 1, idj)
    errs0 = list(p.errs); b.close()
    # 8) legacy: dati gia' divergenti (identita' = X scelta dal Passaporto con la vecchia versione, specchio = Y) → vince l'identita'
    leg = {IDK: json.dumps({'v': 1, 'emblem': 0, 'emx': -1, 'motto': '', 'univ': '', 'ch': A, 'ts': 5}), FAV: 'Charles Xavier'}
    b, c, p = mk(pw, leg)
    chk('8 dati legacy divergenti: vince la scelta della Tessera, nessun dato riscritto', getch(p) == A and ls(p, FAV) == 'Charles Xavier', (getch(p), ls(p, FAV)))
    chk('8b dati legacy: anche la vista classica mostra la scelta canonica, non il valore obsoleto', p.evaluate("document.getElementById('tesseraFavSelect').value") == A)
    chk('8c la selezione classica non scrive un nome non presente nell\'elenco in fav-char', ls(p, FAV) == 'Charles Xavier')
    # 9) importazione del profilo esportato (backup/ripristino) in un dispositivo con specchio diverso
    b.close()
    b, c, p = mk(pw, {FAV: 'Charles Xavier'})
    p.on('dialog', lambda d: d.accept())
    p.set_input_files('#importFile', path); p.wait_for_timeout(1500)
    for sel in ('#importConfirmBtn', '.import-confirm', 'button:has-text("Conferma")', 'button:has-text("Importa")', 'button:has-text("Sostituisci")'):
        try:
            if p.locator(sel).first.is_visible(): p.locator(sel).first.click(); p.wait_for_timeout(800)
        except Exception: pass
    p.reload(); p.wait_for_function("window.tvaIdentity"); p.wait_for_timeout(1200)
    chk('9 ripristino da backup: la scelta del Passaporto è conservata', getch(p) == N, (getch(p), ls(p, IDK)))
    chk('9b ripristino: vista classica allineata alla scelta ripristinata', p.evaluate("document.getElementById('tesseraFavSelect').value") == N)
    chk('10 nessun errore di pagina', not (p.errs or errs0), (p.errs, errs0)); b.close()
print('\nOK', ok, 'FAIL', bad); sys.exit(1 if bad else 0)
