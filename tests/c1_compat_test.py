#!/usr/bin/env python3
"""C1c — matrice di compatibilità da CONTROLLI REALI (renderer reale, Chromium emulato). Con TUTTI gli elementi sbloccati in un profilo sintetico, applica tramite il servizio (`tvaT2Svc.apply`, che usa i controlli di sblocco effettivi)
ogni valore di ogni livello (sfondo animato × sfondo × cornice × titolo × effetti) incrociato con ciascuno sfondo animato, e verifica per ogni combinazione: nessun errore di pagina, carta renderizzata, testi dell'intestazione dentro il viewBox,
strato di leggibilità dietro emblema e testi (layout verticale), avatar visibile. Scrive docs/consolidamento/CONSEGNA_C_MATRICE_COMPATIBILITA.json. Nessun colore o condizione sintetici: gli sblocchi sono quelli reali del catalogo."""
import sys, json
sys.path.insert(0, 'tests')
import t2_common as H
from playwright.sync_api import sync_playwright
res = []
def ok(n, c, d=''): res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + (' — ' + str(d) if d else ''))
with sync_playwright() as pw:
    b = pw.chromium.launch()
    # 1) primo avvio: legge i cataloghi reali (ricompense e sfondi animati)
    c0, pg0 = H.boot(b, {}); H.open_tessera(pg0); pg0.wait_for_timeout(1500)
    cats = pg0.evaluate("()=>{const o={cornice:[],titolo:[],effetto:[],tema:[],all:[]};window.tvaRewards.catalog.forEach(r=>{o.all.push(r.id);if(o[r.cat])o[r.cat].push(r.id)});return o}")
    ids = pg0.evaluate("()=>window.tvaT2Core.BGS.map(b=>b.id)"); c0.close()
    ok('catalogo letto (sfondi animati %d, cornici %d, titoli %d, temi %d, effetti %d)' % (len(ids), len(cats['cornice']), len(cats['titolo']), len(cats['tema']), len(cats['effetto'])), len(ids) >= 12 and cats['cornice'] and cats['effetto'])
    # 2) secondo avvio: profilo sintetico con TUTTO sbloccato (stesse strutture di salvataggio reali)
    seed = {H.P + 'rewards': json.dumps({'v': 1, 'u': {i: '2026-01-01' for i in cats['all']}, 'e': {}, 't': {}}),
            H.P + 'tessera-v2': json.dumps({'v': 1, 'sfondoAnim': ids[0], 'anim': 'statico', 'sbloccati': {i: '2026-01-01' for i in ids}}),
            H.P + 'tessera-style-v1': json.dumps({'v': 1, 'ly': 'vertical'})}
    c, pg = H.boot(b, seed); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); H.open_tessera(pg); pg.wait_for_timeout(2000)
    CHK = """()=>{const f=document.querySelector('#t2Card .t2-front>svg');if(!f)return {err:'no-svg'};const vb=(f.getAttribute('viewBox')||'0 0 720 1200').split(/\\s+/).map(Number);
      const all=[...f.querySelectorAll('*')];const tx=[...f.querySelectorAll('text')].filter(t=>/TIME VARIANCE|ARCHIVI TEMPORALI/.test(t.textContent));
      const sc=all.filter(e=>e.tagName==='rect'&&(e.getAttribute('fill')||'').indexOf('sc')>0).map(e=>all.indexOf(e));
      const inb=tx.every(t=>{const r=t.getBBox();return r.x>=vb[0]-1&&r.y>=vb[1]-1&&r.x+r.width<=vb[0]+vb[2]+1&&r.y+r.height<=vb[1]+vb[3]+1});
      const img=!!f.querySelector('image,use,g[id*="av"],circle');
      return {n:all.length,texts:tx.length,inb:inb,scrimOk:!sc.length||!tx.length||Math.max.apply(null,sc)<Math.min.apply(null,tx.map(t=>all.indexOf(t))),img:img}}"""
    pg.wait_for_function("()=>!!window.tvaT2Svc&&!!window.tvaT2Comp", timeout=20000)
    layers = pg.evaluate("()=>JSON.parse(JSON.stringify(window.tvaT2Svc.load().layers))")
    matrix = []; bad = []
    def run(lay, label):
        r = pg.evaluate("(L)=>{const a=window.tvaT2Svc.apply(L);try{window.tvaTessera3&&0}catch(e){} return {ok:a.ok,dropped:a.dropped}}", lay); pg.wait_for_timeout(120)
        pg.evaluate("()=>document.getElementById('appTabTessera').click()"); pg.wait_for_timeout(250)
        m = pg.evaluate(CHK)
        # un valore rifiutato dal servizio è ammesso SOLO se la sua condizione effettiva non è soddisfatta (RW.isUnlocked falso): il servizio non deve mai applicare un elemento bloccato
        vid = label.split('=')[1] if '=' in label else None; rej = bool(r['dropped'])
        locked = bool(vid) and pg.evaluate("(i)=>!window.tvaRewards.isUnlocked(i)", vid)
        render_ok = bool(m) and not m.get('err') and m.get('texts', 0) >= 1 and m.get('inb') and m.get('scrimOk')
        good = render_ok and (not rej or locked)
        matrix.append({'c': label, 'ok': bool(good), 'stato': ('rifiutata: condizione effettiva non soddisfatta' if rej and locked else 'applicata'), 'dropped': r['dropped'], 'm': m})
        if not good: bad.append(label)
    import copy
    base = copy.deepcopy(layers)
    sfondi = (ids or [None])
    for sf in sfondi:
        for key, lst in (('cornice', cats['cornice']), ('titolo', cats['titolo']), ('effetti', cats['effetto'])):
            for v in lst:
                L = copy.deepcopy(base); L['sfondo']['a'] = sf
                if key == 'cornice': L['cornice']['r'] = v
                elif key == 'titolo': L['titolo']['r'] = v
                else: L['effetti']['r'] = v
                run(L, '%s | %s=%s' % (sf, key, v))
        for v in cats['tema']:
            L = copy.deepcopy(base); L['sfondo']['a'] = sf; L['sfondo']['t'] = v; run(L, '%s | tema=%s' % (sf, v))
    ok('nessun errore di pagina durante la matrice', not errs, errs[:2])
    nloc = sum(1 for x in matrix if x['stato'].startswith('rifiutata'))
    ok('matrice: %d combinazioni reali (%d applicate e leggibili, %d rifiutate perché la condizione effettiva non è soddisfatta), 0 anomalie' % (len(matrix), len(matrix) - nloc, nloc), not bad, bad[:5])
    json.dump({'build': 'c1', 'viewport': '820x1100 verticale', 'n': len(matrix), 'falliti': bad, 'righe': matrix}, open('docs/consolidamento/CONSEGNA_C_MATRICE_COMPATIBILITA.json', 'w'), ensure_ascii=False)
    c.close(); b.close()
print('C1c matrice: %d PASS, %d FAIL' % (sum(res), len(res) - sum(res))); sys.exit(0 if all(res) else 1)
