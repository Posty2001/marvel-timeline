#!/usr/bin/env python3
"""M1 — A6: un solo credito per VOCE, anche se aggiunta a raccolte diverse (Chromium EMULATO, profilo sintetico)."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL, P
from playwright.sync_api import sync_playwright
ok = bad = 0
def chk(n, c, x=''):
    global ok, bad
    if c: ok += 1; print('PASS', n)
    else: bad += 1; print('FAIL', n, x)
def pronto(p): p.wait_for_function("window.tvaM2 && window.tvaM1Segnali && window.tvaM2.vista() && window.tvaM2.vista().pronto", timeout=60000)
def ls(p, k): v = p.evaluate("k=>localStorage.getItem(k)", k); return json.loads(v) if v else None
with sync_playwright() as pw:
    b = pw.chromium.launch(); c = b.new_context(viewport={'width': 390, 'height': 844}, bypass_csp=True); p = c.new_page(); p.goto(URL); pronto(p); p.wait_for_timeout(3500)
    ids = p.evaluate("window.tvaM1Segnali.dati().derivati.elig.slice(0,3).map(function(v){return v.i})")
    p.evaluate("""(m)=>{var M=window.tvaM0,st=M.load(),d=M.dayKey(M.effectiveNow(st,Date.now()).now,st.clock.tz);m.forEach(function(x,i){M.consume(st,'sel','r'+d+'~'+i+'~3~'+x,Date.now())});M.save(st);window.tvaM1Segnali.invalida()}""", ['A6', 'Q1', 'T1'])
    p.evaluate("window.tvaM2.tick(true)")
    xp = lambda: sum((e.get('xp') or 0) for e in (ls(p, P + 'missioni-v2') or {}).get('ric', {}).values() if e.get('src') == 'v2')
    def col(cols):
        p.evaluate("(cols)=>{var s=JSON.parse(localStorage.getItem('tva-atlante-v2')||'{}');s.col=cols;localStorage.setItem('tva-atlante-v2',JSON.stringify(s))}", cols); p.wait_for_timeout(2600)
    x0 = xp(); col({'A': {'ids': [ids[0]]}}); chk('1 prima aggiunta di una voce a una raccolta → A6 compiuto (+5 XP)', xp() - x0 == 5, xp() - x0)
    x1 = xp(); col({'A': {'ids': [ids[0]]}, 'B': {'ids': [ids[0]]}}); chk('2 la stessa voce in un\'altra raccolta: nessun secondo credito', xp() == x1, xp() - x1)
    col({'A': {'ids': [ids[0]]}, 'B': {'ids': [ids[0]]}, 'C': {'ids': [ids[0], ids[1]]}}); led = (ls(p, P + 'missioni-v2') or {}).get('cons', {})
    chk('3 chiave di consumo per voce (non per raccolta)', ('r-col:' + ids[0]) in led and not any(k.startswith('r-col:C|') for k in led), [k for k in led if k.startswith('r-col')])
    b.close()
print('\n%d superati, %d falliti' % (ok, bad)); sys.exit(1 if bad else 0)
