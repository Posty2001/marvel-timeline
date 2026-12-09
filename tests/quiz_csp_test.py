#!/usr/bin/env python3
"""Guardia permanente (Q7 Final Polish, 09/12/2026): il Quiz si apre con la sua Content Security Policy REALE (senza bypass_csp)
e carica tutti i moduli quiz2/ (Q1–Q7). Causa radice trovata: la CSP di quiz/index.html non ammetteva 'self' per script/stili/fetch,
quindi nei browser reali nessun modulo quiz2/ veniva caricato; i test lo nascondevano perché usano bypass_csp=True."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL
from playwright.sync_api import sync_playwright
ok = fail = 0
def chk(c, m):
    global ok, fail
    if c: ok += 1; print('PASS', m)
    else: fail += 1; print('FAIL', m)
base = os.path.dirname(URL)
with sync_playwright() as pw:
    b = pw.chromium.launch(); c = b.new_context(bypass_csp=False); p = c.new_page(); errs = []
    p.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None); p.on('pageerror', lambda e: errs.append(str(e)[:200]))
    p.goto(base + '/quiz/index.html')
    try: p.wait_for_function("window.TVAQuizQ3 && window.TVAQuizQ3.state.ready && window.TVACarr", timeout=40000)
    except Exception: pass
    m = p.evaluate("({core:!!window.tvaQuiz2,spoiler:!!window.tvaQuizSpoiler,formats:!!window.tvaQuizFormats,engine2:!!window.tvaQuizEngine2,q3:!!(window.TVAQuizQ3&&TVAQuizQ3.state.ready),carriera:!!window.TVACarr,ui:!!window.tvaQuizUI,icons:!!window.tvaQuizIcons,trofei:!!window.tvaQuizTrophies,css:getComputedStyle(document.documentElement).getPropertyValue('--qv-bg').trim()!==''})")
    for k, v in m.items(): chk(v, 'con la CSP reale il modulo %s è attivo' % k)
    p.evaluate("TVAQuizLab.go('carriera',{sec:'trofei'})"); p.wait_for_timeout(3000)
    chk(p.evaluate("document.querySelectorAll('#carTrofei .car-tr').length") == 60, 'Carriera (caricamento differito) si apre con la CSP reale')
    csp = [e for e in errs if 'Content Security Policy' in e]
    chk(not csp, 'nessuna violazione della CSP: %s' % csp[:3]); chk(not errs, 'nessun errore in console: %s' % errs[:3])
    pol = p.evaluate("document.querySelector('meta[http-equiv=Content-Security-Policy]').content")
    chk("default-src 'none'" in pol and "base-uri 'none'" in pol and "form-action 'none'" in pol and 'unsafe-eval' not in pol, 'la CSP resta restrittiva (solo same-origin aggiunto): ' + pol)
    b.close()
print('quiz_csp_test: %d ok, %d fail' % (ok, fail)); sys.exit(1 if fail else 0)
