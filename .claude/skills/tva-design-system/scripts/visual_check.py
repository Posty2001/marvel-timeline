#!/usr/bin/env python3
"""Controllo visivo automatico TVA: screenshot a iPhone / iPad verticale / iPad orizzontale delle sezioni della Tessera
+ audit in pagina (scroll orizzontale, bersagli tocco <36px, elementi fuori schermo, contrasto testo stimato).
Uso:  python3 .claude/skills/tva-design-system/scripts/visual_check.py --out /tmp/shots_dopo [--sezioni tessera,carriera] [--viewport iphone]
Emulazione Chromium: NON equivale a Safari iOS reale (dichiararlo sempre nei report). Non modifica dati: usa un profilo di prova."""
import os, sys, json, argparse
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))))
sys.path.insert(0, os.path.join(ROOT, 'tests'))
import t2_common as H
from playwright.sync_api import sync_playwright
VP = {'iphone': (390, 844), 'ipad-verticale': (820, 1180), 'ipad-orizzontale': (1180, 820)}
AUDIT = r"""() => {
  const out = {overflowX: document.documentElement.scrollWidth > innerWidth + 1, tap: [], fuori: [], contrasto: []};
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && r.bottom > 0 && r.top < innerHeight; };
  document.querySelectorAll('.t2 button, .t2 a, .t2 [role=button], .t2 input, .t2 summary').forEach(e => { if (!vis(e)) return; const r = e.getBoundingClientRect(); if (Math.min(r.width, r.height) < 36) out.tap.push((e.className || e.tagName) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); });
  document.querySelectorAll('.t2 *').forEach(e => { if (!vis(e)) return; const r = e.getBoundingClientRect(); if (r.right > innerWidth + 2 || r.left < -2) { if (!e.closest('.t2-ladder, .t2-cats, .t2-fchips, svg, .t2-scene')) out.fuori.push((e.className && e.className.baseVal === undefined ? e.className : e.tagName).toString().slice(0, 40)); } });
  const lum = c => { const a = c.match(/[\d.]+/g).map(Number), f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(a[0]) + .7152 * f(a[1]) + .0722 * f(a[2]); };
  const bgOf = e => { while (e) { if (getComputedStyle(e).backgroundImage !== 'none') return null; const c = getComputedStyle(e).backgroundColor; const m = c.match(/[\d.]+/g); if (m && (m.length < 4 || +m[3] > .6)) return c; e = e.parentElement; } return 'rgb(15,13,10)'; };
  const seen = new Set();
  document.querySelectorAll('.t2 p, .t2 span, .t2 small, .t2 b, .t2 li, .t2 button').forEach(e => { if (!vis(e) || !e.childNodes.length || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return; const cs = getComputedStyle(e), fg = cs.color, bg = bgOf(e); if (!bg) return; const k = fg + bg; if (seen.has(k)) return; seen.add(k); const L1 = lum(fg), L2 = lum(bg), cr = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05); if (cr < 4.5) out.contrasto.push(e.textContent.trim().slice(0, 24) + ' ' + cr.toFixed(1)); });
  return out;
}"""
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--sezioni', default='tessera,carriera,atelier,collezione,identita'); ap.add_argument('--viewport', default='iphone,ipad-verticale,ipad-orizzontale'); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True); rep = {}
    with sync_playwright() as p:
        for vp in a.viewport.split(','):
            w, h = VP[vp]; b = p.chromium.launch(); c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1.5, has_touch=True, is_mobile=True, service_workers='block')
            c.add_init_script('(' + H.SEED_JS + ')(' + json.dumps(H.PERS) + ')'); pg = c.new_page(); pg.goto(H.URL); pg.wait_for_timeout(2500)
            pg.evaluate("()=>{try{journeyStarted.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"); pg.wait_for_timeout(400)
            pg.evaluate("()=>document.getElementById('appTabTessera').click()"); pg.wait_for_timeout(2200); pg.evaluate("()=>tvaT2.loadAtlas(()=>tvaT2.refresh())"); pg.wait_for_timeout(1500)
            for s in a.sezioni.split(','):
                pg.evaluate("s=>tvaT2.go(s)", s); pg.wait_for_timeout(700); pg.screenshot(path=os.path.join(a.out, '%s_%s.png' % (vp, s)))
                rep['%s/%s' % (vp, s)] = pg.evaluate(AUDIT)
            b.close()
    json.dump(rep, open(os.path.join(a.out, 'audit.json'), 'w'), ensure_ascii=False, indent=1)
    bad = {k: v for k, v in rep.items() if v['overflowX'] or v['tap'] or v['fuori']}
    for k, v in rep.items(): print(k, 'overflowX' if v['overflowX'] else 'ok', 'tap<36:%d' % len(v['tap']), 'fuori:%d' % len(v['fuori']), 'contrasto<4.5:%d' % len(v['contrasto']))
    print('PROBLEMI BLOCCANTI:' if bad else 'Nessun problema bloccante (overflow/tap/fuori).', ', '.join(bad) if bad else '')
    sys.exit(1 if bad else 0)
if __name__ == '__main__': main()
