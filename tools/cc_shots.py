#!/usr/bin/env python3
"""Consegna C — anteprime REALI dell'app implementata (Chromium EMULATO, non Safari/iPad reali) in 4 formati × 3 temi + audit overflow/tap.
Atelier: profilo di prova di t2_common. Friends: SDK finto del test F2/F3 con dati sintetici (Nexus a epoca attiva).
Uso: python3 tools/cc_shots.py --out docs/consolidamento/consegna-c-impl [--solo atelier|friends]"""
import os, sys, json, argparse, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'tests'))
FORMATI = {'iphone': (390, 844), 'ipad-v': (820, 1180), 'ipad-o': (1180, 820), 'desktop': (1440, 900)}
TEMI = ['dark', 'light', 'auto']
AUD = """() => { const o = {overflowX: document.documentElement.scrollWidth > innerWidth + 1, tap: 0, fuori: 0};
  const scr = e => { for (let a = e.parentElement; a; a = a.parentElement) { const x = getComputedStyle(a).overflowX; if ((x === 'auto' || x === 'scroll') && a.scrollWidth > a.clientWidth) return true; } return false; };
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  document.querySelectorAll('#f3Root button, #f3Root a, .t2 button, .t2 a').forEach(e => { if (!vis(e)) return; const r = e.getBoundingClientRect(); if (r.height < 30 || r.width < 30) o.tap++; if ((r.right > innerWidth + 2 || r.left < -2) && !scr(e)) o.fuori++; }); return o; }"""
def atelier(out):
    import t2_common as H; from playwright.sync_api import sync_playwright
    rep = {}
    with sync_playwright() as p:
        for fm, (w, h) in FORMATI.items():
            for th in TEMI:
                b = p.chromium.launch(); c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, color_scheme='dark' if th != 'light' else 'light', service_workers='block')
                c.add_init_script('(' + H.SEED_JS + ')(' + json.dumps(H.PERS) + ')'); c.add_init_script("try{localStorage.setItem('tva-ds-theme','%s')}catch(e){}" % th)
                pg = c.new_page(); pg.goto(H.URL); pg.wait_for_timeout(2200)
                pg.evaluate("()=>{try{journeyStarted.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"); pg.wait_for_timeout(400)
                pg.evaluate("()=>document.getElementById('appTabTessera').click()"); pg.wait_for_timeout(2000); pg.evaluate("()=>tvaT2.loadAtlas(()=>tvaT2.refresh())"); pg.wait_for_timeout(1200)
                pg.evaluate("()=>tvaT2.go('atelier')"); pg.wait_for_timeout(700)
                for tab in ['Combinazioni', 'Sfondi']:
                    pg.evaluate("t=>{var b=[].slice.call(document.querySelectorAll('.t2-cat')).filter(x=>x.textContent===t)[0]; if(b) b.click();}", tab); pg.wait_for_timeout(700)
                    pg.screenshot(path=os.path.join(out, 'atelier_%s_%s_%s.png' % (tab.lower(), fm, th))); rep['atelier/%s/%s/%s' % (tab, fm, th)] = pg.evaluate(AUD)
                b.close()
    return rep
def friends(out):
    sys.argv = ['x']; __file__ = os.path.join(ROOT, 'tests', 'f3_ui_test.py')
    src = open(__file__, encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0]; g = {'__file__': __file__, '__name__': 'x'}; exec(src, g)
    rep = {}; user, seed, DB, PID = g['user'], g['seed'], g['DB'], g['PID']
    with g['sync_playwright']() as pw:
        for fm, (w, h) in FORMATI.items():
            for th in TEMI:
                b = pw.chromium.launch(); errs = []
                seed(20); DB['pairs'][PID]['meta']['ep'] = 'EPOCHAAA1'; DB['pairs'][PID]['eps'] = {'EPOCHAAA1': True}
                DB['pairs'][PID]['c'] = {'EPOCHAAA1': {'chat': DB['pairs'][PID].pop('chat'), 'cnt': DB['pairs'][PID].pop('cnt')}}
                ca, A = user(b, 'alice', (w, h), errs, 'light' if th == 'light' else 'dark')
                A.evaluate("t=>{try{localStorage.setItem('tva-ds-theme',t)}catch(e){} if(window.tvaDS&&tvaDS.theme)tvaDS.theme.set(t); window.tvaF3.open();}", th); A.wait_for_timeout(1200)
                A.evaluate('t=>({a:document.getElementById("f3Root").getAttribute("data-t")})', th)
                for sc in ['insieme', 'chat', 'attivita', 'rankings', 'archivio', 'notes']:
                    A.evaluate("s=>{var e=document.querySelector('#f3Root [data-sc=\"'+s+'\"]'); if(e) e.click();}", sc); A.wait_for_timeout(1300)
                    A.screenshot(path=os.path.join(out, 'friends_%s_%s_%s.png' % (sc, fm, th))); rep['friends/%s/%s/%s' % (sc, fm, th)] = dict(A.evaluate(AUD), dataT=A.evaluate('document.getElementById("f3Root").getAttribute("data-t")'))
                if errs: rep['errori/%s/%s' % (fm, th)] = errs[:3]
                b.close()
    return rep
if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--solo', default=''); a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); rep = {}
    if a.solo in ('', 'atelier'): rep.update(atelier(a.out))
    if a.solo in ('', 'friends'): rep.update(friends(a.out))
    json.dump(rep, open(os.path.join(a.out, 'audit.json'), 'w'), indent=1, ensure_ascii=False)
    bad = {k: v for k, v in rep.items() if isinstance(v, dict) and (v.get('overflowX') or v.get('fuori'))}
    print('schermate:', len([k for k in rep if not k.startswith('errori')]), '| con overflow/fuori schermo:', len(bad)); [print(' ', k, v) for k, v in list(bad.items())[:12]]
    print('errori pagina:', {k: v for k, v in rep.items() if k.startswith('errori')} or 'nessuno')
