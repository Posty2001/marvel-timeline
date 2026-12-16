#!/usr/bin/env python3
"""C1 — migrazione su 30 profili sintetici (6 basi × 5 combinazioni dei tre sistemi: ricompense RW, tessera-style-v1, tessera-v2, incl. bloccate, sfondo animato, dati corrotti).
Confronta l'app PRECEDENTE alla Consegna C (worktree 42eb96e, /tmp/oldapp) con l'app ATTUALE sullo stesso profilo.
A) CONSERVAZIONE: i valori delle chiavi storiche (rewards, tessera-style-v1, tessera-v2, identity-v1, tessera-look, tessera-photo, tessera-id, user-name) dopo l'apertura della Tessera sono IDENTICI tra vecchia e nuova app
   (stringa per stringa: nessuna riscrittura, nessuna perdita, i dati corrotti restano com'erano); copia -bak presente; riconciliazione idempotente; composizione coerente con lo storico.
B) CORREZIONE INTENZIONALE: differenza di pixel della carta (fronte) tra vecchia e nuova app; ammessa solo nel layout verticale con effetti attivi (difetto z-order misurato e corretto in C1b); ogni altra differenza blocca.
Chromium emulato; animazioni ferme (reduced-motion). Scrive docs/consolidamento/CONSEGNA_C_MIGRAZIONE_ATELIER_REPORT.json."""
import sys, json, io, os, http.server, threading, socket, functools, copy
sys.path.insert(0, 'tests')
import t2_common as H
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
OLD = '/tmp/oldapp'
if not os.path.isdir(OLD): print('worktree /tmp/oldapp mancante (git worktree add /tmp/oldapp 42eb96e)'); sys.exit(2)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def handle(self):
        try: super().handle()
        except Exception: pass
s_ = socket.socket(); s_.bind(('127.0.0.1', 0)); s_.close()
so = socket.socket(); so.bind(('127.0.0.1', 0)); po = so.getsockname()[1]; so.close()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', po), functools.partial(Q, directory=OLD)); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL_OLD = 'http://127.0.0.1:%d/index.html' % po
P = H.P
res = []
def ok(n, c, d=''): res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + (' — ' + str(d) if d else ''))
RWALL = {'u': {'titolo-recluta-tva': '2026-11-10', 'cornice-bronzo-temporale': '2026-11-11', 'titolo-colui-che-rimane': '2026-11-12', 'effetto-particelle-cosmiche': '2026-11-13'},
         'e': {'titolo': 'titolo-recluta-tva', 'cornice': 'cornice-bronzo-temporale', 'effetto': 'effetto-particelle-cosmiche'}, 't': {}}
RWLOCK = {'u': {'titolo-recluta-tva': '2026-11-10'}, 'e': {'titolo': 'titolo-recluta-tva', 'cornice': 'cornice-oro-del-multiverso', 'effetto': 'effetto-particelle-cosmiche'}, 't': {}}
def rw(x): return {P + 'rewards': json.dumps(dict(x, v=1))}
VARS = {
  'v0-nessuno': lambda: {},
  'v1-ricompense': lambda: rw(RWALL),
  'v2-stile-verticale': lambda: {P + 'tessera-style-v1': json.dumps({'v': 1, 'bg': 'mist', 'tx': 'onde', 'ty': 'cinema', 'fr': 'doppia', 'ly': 'vertical', 'ts': 1700000000000})},
  'v3-sfondo-animato': lambda: {P + 'tessera-v2': json.dumps({'v': 1, 'sfondoAnim': 'multiverso', 'anim': 'statico', 'titolo': {'modo': 'libero', 'testo': 'Custode'}})},
  'v4-tutti+bloccata': lambda: dict(rw(RWLOCK), **{P + 'tessera-style-v1': json.dumps({'v': 1, 'bg': 'mist', 'fr': 'sottile', 'ly': 'vertical', 'ts': 1700000000000}), P + 'tessera-v2': json.dumps({'v': 1, 'sfondoAnim': 'yggdrasil', 'anim': 'statico'})}),
}
BASES = {'vuoto': lambda: {}, 'medio': H.prof_medio, 'ricco': H.prof_ricco, 'pers': lambda: dict(H.PERS),
         'pers+id': lambda: dict(H.PERS, **{P + 'identity-v1': json.dumps(H.IDSEED)}),
         'corrotti': lambda: dict(H.PERS, **{P + 'tessera-v2': '{non json', P + 'tessera-style-v1': '[1,2', P + 'identity-v1': 'null'})}
KEYS = ['rewards', 'tessera-style-v1', 'tessera-v2', 'identity-v1', 'tessera-look', 'tessera-photo', 'tessera-id', 'user-name']
def boot(b, url, seed, w=820, h=1100):
    c = b.new_context(viewport={'width': w, 'height': h}, service_workers='block', reduced_motion='reduce')
    c.add_init_script("(" + H.SEED_JS + ")(" + json.dumps(seed) + ")"); pg = c.new_page(); pg.goto(url); pg.wait_for_timeout(2200)
    pg.evaluate("()=>{try{journeyStarted.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"); pg.wait_for_timeout(500)
    pg.evaluate("()=>document.getElementById('appTabTessera').click()"); pg.wait_for_timeout(2500)
    return c, pg
import re
def norm(k, v): return re.sub(r'"ts":\d{13}', '"ts":0', v) if (v and k == 'identity-v1' and v.startswith('{"v":1,"emblem":0,"emx":-1,"motto":""')) else v   # dato corrotto: la vecchia app stessa lo normalizza con un nuovo timestamp (comportamento preesistente)
def snap(pg): return pg.evaluate("(ks)=>{const o={};ks.forEach(k=>o[k]=localStorage.getItem('marvel-ultimate-timeline-'+k));return o}", KEYS)
def shot(pg):
    bx = pg.evaluate("()=>{const e=document.querySelector('#t2Card .t2-front');if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}")
    if not bx: return None
    return Image.open(io.BytesIO(pg.screenshot(clip={'x': bx['x'], 'y': bx['y'], 'width': bx['w'], 'height': bx['h']}))).convert('RGB')
rows = []; n = 0
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for bn, bf in BASES.items():
        for vn, vf in VARS.items():
            seed = dict(bf()); seed.update(vf()); n += 1; nome = '%02d %s × %s' % (n, bn, vn)
            co, po_ = boot(b, URL_OLD, seed); so_, io_ = snap(po_), shot(po_); co.close()
            cn, pn = boot(b, H.URL, seed); sn, in_ = snap(pn), shot(pn)
            bak = pn.evaluate("()=>!!localStorage.getItem('marvel-ultimate-timeline-tessera-comp-v1-bak')"); comp = pn.evaluate("()=>JSON.parse(localStorage.getItem('marvel-ultimate-timeline-tessera-comp-v1')||'null')")
            r2 = pn.evaluate("()=>window.tvaT2Svc?tvaT2Svc.reconcile():null"); coer = pn.evaluate("()=>{try{const s=tvaT2Svc;return tvaT2Comp.layersEqual(s.load().layers,s.legacyLayers())}catch(e){return null}}")
            # A) conservazione: stesse stringhe di vecchia e nuova app per ogni chiave storica
            diffA = [k for k in KEYS if norm(k, so_[k]) != norm(k, sn[k]) and not (k == 'tessera-id' and (P + k) not in seed)]   # il VAR-ID non seminato è generato a caso a ogni avvio (anche dalla vecchia app): non è effetto della migrazione
            # B) pixel
            dm = None
            if io_ is not None and in_ is not None and io_.size == in_.size:
                d = ImageChops.difference(io_, in_).convert('L'); hh = d.histogram(); dm = sum(i * v for i, v in enumerate(hh)) / max(1, sum(hh))
            fxlayer = '"effetto"' in (seed.get(P + 'rewards') or '') and ('vertical' in (seed.get(P + 'tessera-style-v1') or ''))
            okA = not diffA and bak and bool(comp) and comp['rev'] >= 1 and r2 and not r2['migrated'] and not r2['adopted'] and not r2['projected'] and coer is not False
            okB = dm is not None and (dm < 1.5 or fxlayer)
            rows.append({'profilo': nome, 'A_conservazione': bool(okA), 'chiavi_diverse': diffA, 'bak': bak, 'idempotente': bool(r2 and not (r2['migrated'] or r2['adopted'] or r2['projected'])), 'coerente': coer, 'B_diff_pixel_media': None if dm is None else round(dm, 3), 'difetto_zorder_atteso': fxlayer, 'B_ok': bool(okB)})
            ok(nome + ' — A conservazione (chiavi storiche identiche, -bak, idempotente)', okA, diffA or (r2 if not okA else ''))
            ok(nome + ' — B pixel (diff media %s%s)' % ('n/d' if dm is None else '%.2f' % dm, ', zona z-order corretta' if fxlayer else ''), okB)
            cn.close()
    b.close()
json.dump({'n': n, 'righe': rows}, open('docs/consolidamento/CONSEGNA_C_MIGRAZIONE_ATELIER_REPORT.json', 'w'), ensure_ascii=False, indent=1)
print('C1 migrazione 30 profili: %d PASS, %d FAIL' % (sum(res), len(res) - sum(res))); sys.exit(0 if all(res) else 1)
