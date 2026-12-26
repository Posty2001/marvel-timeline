#!/usr/bin/env python3
"""FE.4 — catture di Tessera (5 sezioni, fronte/retro, galleria dei ranghi) e Centrale Missioni (Oggi/Campagne/Stagione/Evoluzione).
Chromium EMULATO, profilo SINTETICO, NON Safari/iPad reali. Friends: usare tests/f4_shots.py (SDK Firebase finto).
Uso: python3 tools/fe4_shots.py --out DIR [--formati iphone,ipad-o,desktop,ipad-v] [--parti tessera,missioni] [--tema dark|light]"""
import argparse, os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, 'tests'))
ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--formati', default='iphone,ipad-o,desktop')
ap.add_argument('--parti', default='tessera,missioni'); ap.add_argument('--tema', default='dark'); ap.add_argument('--reduced', action='store_true')
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
import t2_common as H
from playwright.sync_api import sync_playwright
FMT = {'iphone': (390, 844), 'ipad-o': (1180, 820), 'desktop': (1440, 900), 'ipad-v': (820, 1180), 'wide': (2560, 1440)}
P = H.P
SEED = dict(H.PERS); SEED.update(H.prof_ricco()); SEED[P + 'user-name'] = 'Franco'
RANKS = ['Recluta', 'Analista Junior', 'Analista TVA', 'Agente Junior', 'Agente Specializzato', 'Cacciatore di Varianti', 'Veterano del Multiverso', 'Quasi Leggendario']


def ctx(b, f):
    w, h = FMT[f]
    c = b.new_context(viewport={'width': w, 'height': h}, has_touch=f != 'desktop', device_scale_factor=1, service_workers='block',
                      color_scheme=a.tema, reduced_motion='reduce' if a.reduced else 'no-preference')
    c.add_init_script("(" + H.SEED_JS + ")(" + json.dumps(SEED) + ")")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(H.URL); pg.wait_for_timeout(2500)
    pg.evaluate("()=>{try{journeyStarted.checked=true;homeHubExited.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"); pg.wait_for_timeout(700)
    return c, pg, errs


def shot(pg, name, f): pg.screenshot(path=os.path.join(a.out, '%s_%s.png' % (name, f)), animations='allow')


def tessera(b, f):
    c, pg, errs = ctx(b, f); H.open_tessera(pg); pg.wait_for_timeout(1500)
    for sec in ('tessera', 'carriera', 'atelier', 'collezione', 'identita'):
        pg.evaluate("s=>window.tvaT2&&tvaT2.go(s)", sec); pg.wait_for_timeout(900); shot(pg, 'tessera-%s' % sec, f)
        if sec == 'tessera':
            pg.evaluate("()=>{const b=document.getElementById('t2Flip');b&&b.click()}"); pg.wait_for_timeout(1200); shot(pg, 'tessera-retro', f)
            pg.evaluate("()=>{const b=document.getElementById('t2Flip');b&&b.click()}"); pg.wait_for_timeout(900)
    # galleria dei ranghi: se il livello premium (fe4) è presente forza l'attributo di rango sulla carta (solo anteprima)
    pg.evaluate("s=>window.tvaT2&&tvaT2.go('tessera')", 0); pg.wait_for_timeout(500)
    for i, nm in enumerate(RANKS):
        ok = pg.evaluate("(i)=>{const c=document.getElementById('t2Card');if(!c)return 0;const r=document.getElementById('t2Root');r.setAttribute('data-t4-force',String(i));if(window.TvaFe4&&TvaFe4.force)TvaFe4.force(i);return 1}", i)
        pg.wait_for_timeout(500)
        st = pg.locator('#t2Stage')
        if st.count(): st.first.screenshot(path=os.path.join(a.out, 'rango-%d_%s.png' % (i, f)), animations='allow')
    c.close(); return errs


def missioni(b, f):
    c, pg, errs = ctx(b, f)
    pg.evaluate("()=>document.getElementById('appTabMissioni').click()"); pg.wait_for_timeout(1500); shot(pg, 'missioni-00-ingresso', f)
    for sub in ('oggi', 'camp', 'stag', 'evo'):
        pg.evaluate("s=>{window.tvaCentrale&&tvaCentrale.open('missioni',s)}", sub); pg.wait_for_timeout(1200); shot(pg, 'missioni-%s' % sub, f)
        try: pg.evaluate("()=>{const e=document.querySelector('#cenPan-missioni');e&&e.scrollTo&&e.scrollTo(0,9999);window.scrollTo(0,9999)}"); pg.wait_for_timeout(400); shot(pg, 'missioni-%s-fondo' % sub, f)
        except Exception: pass
    c.close(); return errs


with sync_playwright() as pw:
    b = pw.chromium.launch(); rep = {}
    for f in a.formati.split(','):
        for part in a.parti.split(','):
            try: e = {'tessera': tessera, 'missioni': missioni}[part](b, f)
            except Exception as ex: e = ['ECCEZIONE ' + str(ex)[:160]]
            rep.setdefault(f, {})[part] = e[:2]
    b.close()
json.dump(rep, open(os.path.join(a.out, '_report.json'), 'w'), indent=1); print(json.dumps(rep))
