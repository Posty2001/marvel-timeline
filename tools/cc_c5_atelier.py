#!/usr/bin/env python3
"""Matrice di compatibilità dell'Atelier con QUATTRO combinazioni salvate e stati di disponibilità diversi (dry-run reale su ciò che il profilo di prova ha sbloccato; nessuna regola inventata).
Combinazioni: «Archivio completo» (tutto usabile), «Variante in arrivo» (parziale), «Leggenda» (nulla sbloccato), «Solo cornice» (elementi non impostati). Chromium EMULATO.
Uso: python3 tools/cc_c5_atelier.py --out /tmp/c5at [--vp iphone,ipadv,ipadh,desk,wide] [--themes dark,light,auto]"""
import os, sys, json, argparse
ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--vp', default='iphone,ipadv,ipadh,desk,wide'); ap.add_argument('--themes', default='dark,light,auto'); a = ap.parse_args()
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'tests')); sys.argv = ['x']
import t2_common as H
from playwright.sync_api import sync_playwright
VPS = {'iphone': (390, 844), 'ipadv': (820, 1180), 'ipadh': (1180, 820), 'desk': (1440, 900), 'wide': (2560, 1440)}
COMBOS = [('Archivio completo', {'sfondo': {'a': 'terminale-tva', 't': 'tema-cronologia-dorata'}, 'cornice': {'r': 'cornice-argento-cronologico'}, 'titolo': {'r': 'titolo-esploratore-multiverso'}}),
          ('Variante in arrivo', {'sfondo': {'a': 'variante-prima', 't': 'tema-cronologia-dorata'}, 'cornice': {'r': 'cornice-bronzo-temporale'}, 'titolo': {'r': 'titolo-esploratore-multiverso'}}),
          ('Leggenda', {'sfondo': {'a': 'il-vuoto', 't': 'tema-multiverso-cremisi'}, 'cornice': {'r': 'cornice-oro-archivista'}, 'titolo': {'r': 'titolo-agente-del-tempo'}, 'effetti': {'r': 'effetto-aura-leggendaria'}}),
          ('Solo cornice', {'cornice': {'r': 'cornice-argento-cronologico'}})]
os.makedirs(a.out, exist_ok=True); rows = {}; n = 0
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for th in a.themes.split(','):
        for vk in a.vp.split(','):
            w, h = VPS[vk]; c, pg = H.boot(b, dict(H.PERS), w, h, ) if False else H.boot(b, dict(H.PERS), w, h); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.evaluate("t=>{try{localStorage.setItem('tva-ds-theme',t)}catch(e){} if(window.tvaDS&&tvaDS.theme)tvaDS.theme.set(t)}", th)
            H.open_tessera(pg); pg.wait_for_timeout(900); pg.evaluate("()=>tvaT2.go('atelier')"); pg.wait_for_timeout(700)
            pg.evaluate("""(cs)=>{var S=tvaT2Svc;cs.forEach(function(c){var L=JSON.parse(JSON.stringify(S.load().layers));
                Object.keys(L).forEach(function(k){}); var o={};
                ['sfondo','cornice','titolo','effetti'].forEach(function(k){o[k]=Object.assign({},L[k]);if(c[1][k]===undefined){ if(k!=='cornice'||c[0]!=='Solo cornice'){} }});
                if(c[0]==='Solo cornice'){o.sfondo={a:null,t:null,b:null};o.titolo={r:null,modo:'ufficiale',testo:''};o.effetti={r:null,x:null,i:null};}
                Object.keys(c[1]).forEach(function(k){Object.assign(o[k],c[1][k])});
                var full=Object.assign({},L,o);S.saveCombo(c[0],full)})}""", COMBOS)
            pg.evaluate("()=>tvaT2.go('atelier')"); pg.wait_for_timeout(700)
            if not (w >= 1180 and h >= 600): pg.evaluate("()=>{[...document.querySelectorAll('#t2Cats .t2-cat')].find(x=>/Combinazioni/.test(x.textContent)).click()}"); pg.wait_for_timeout(600)
            mx = pg.evaluate("""()=>Array.prototype.map.call(document.querySelectorAll('.t2-mx tbody tr'),function(r){return {n:r.querySelector('th').textContent,c:Array.prototype.map.call(r.querySelectorAll('td'),function(t){return t.textContent.trim()})}})""")
            ch = pg.evaluate("()=>Array.prototype.map.call(document.querySelectorAll('.t2-combo'),function(l){var t=l.querySelector('.t2-st');return [l.textContent.slice(0,24).trim(),t?t.textContent:'']})")
            rows['%s/%s' % (vk, th)] = {'matrice': mx, 'chip': ch, 'errori': errs}
            pg.evaluate("()=>{var m=document.querySelector('.t2-mx')||document.querySelector('.t2-combo');if(m)m.scrollIntoView({block:'start'})}"); pg.wait_for_timeout(400)
            pg.screenshot(path=os.path.join(a.out, 'atelier-matrice__%s__%s.png' % (vk, th))); n += 1; c.close()
    b.close()
json.dump(rows, open(os.path.join(a.out, 'matrice.json'), 'w'), ensure_ascii=False, indent=1); print('catture', n)
