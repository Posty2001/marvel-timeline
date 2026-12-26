#!/usr/bin/env python3
"""FE.3 — catture dei principali stati di Arcade (hub, Draft 4.2, Quiz). Chromium emulato, NON Safari/iPad reali.
Uso: python3 tools/fe3_shots.py --out DIR [--formati iphone,ipad-o,desktop] [--parti hub,draft,quiz]
Il server è http.server sulla radice (porta 8124) avviato dallo script se non raggiungibile."""
import argparse, os, sys, json, time, threading, http.server, socket, functools
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FMT = {'iphone': (390, 844, True), 'ipad-o': (1180, 820, True), 'desktop': (1440, 900, False), 'ipad-v': (820, 1180, True)}
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def server():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Q, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start(); return 'http://127.0.0.1:%d' % port
ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--formati', default='iphone,ipad-o,desktop'); ap.add_argument('--parti', default='hub,draft,quiz')
ap.add_argument('--audio', action='store_true'); a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
BASE = server(); rep = {}
PREF = "localStorage.setItem('tva-g112-v1','{\"tut\":1,\"fast\":false,\"lvl\":\"recluta\",\"scn\":\"%s\",\"n\":3}')"
def shot(pg, name, f):
    pg.screenshot(path=os.path.join(a.out, '%s_%s.png' % (name, f)), animations='allow'); rep.setdefault(f, []).append(name)
def newpg(b, f, url, init=''):
    w, h, touch = FMT[f]; c = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, device_scale_factor=1); pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.add_init_script(init); pg.goto(BASE + url); return pg, c, errs
def draft(b, f):
    pg, c, errs = newpg(b, f, '/arcade/draft/tattico/g113.html', PREF % 'asgard'); pg.wait_for_selector('.gm'); pg.wait_for_timeout(500); shot(pg, 'draft-01-menu', f)
    pg.locator('.gm[data-gm=draft]').click(); pg.wait_for_selector('#market .dro'); pg.wait_for_timeout(500); shot(pg, 'draft-02-reclutamento', f)
    for i in range(30):
        if pg.locator('#ordr').count(): break
        en = pg.locator('#market .dro:not([disabled])')
        if en.count(): en.first.click()
        pg.wait_for_timeout(700)
        if i == 1: shot(pg, 'draft-03-reclutamento-in-corso', f)
    pg.wait_for_timeout(400); shot(pg, 'draft-04-schieramento', f)
    pg.locator('#go').click(); pg.wait_for_selector('.cvs, .dock .mv', timeout=8000)
    seen = set(); t0 = time.time(); n = 0
    def poll():
        for sel, nm in (('.cvs', 'draft-05-vs'), ('.cult', 'draft-07-suprema'), ('.cko', 'draft-08-ko')):
            if nm not in seen and pg.locator(sel).count():
                pg.wait_for_timeout(450); shot(pg, nm, f); seen.add(nm)
    poll(); pg.wait_for_selector('.dock .mv', timeout=9000); pg.wait_for_timeout(300); shot(pg, 'draft-06-battaglia', f)
    pick_shot = False
    while time.time() - t0 < 160 and not pg.locator('.fin').count():
        en = pg.locator('.dock:not(.busy) .mv:not([disabled])')
        if en.count():
            u = pg.locator('.dock:not(.busy) .mv.sU:not([disabled])')
            tgt = u.first if u.count() else en.nth(n % en.count()); n += 1; tgt.click(timeout=4000); pg.wait_for_timeout(250)
            if not pick_shot: shot(pg, 'draft-06b-anteprima-mossa', f); pick_shot = True
            if pg.get_by_text('Conferma').count(): pg.get_by_text('Conferma').first.click()
            for _ in range(70):
                poll(); pg.wait_for_timeout(60)
                if pg.locator('.dock:not(.busy) .mv').count() or pg.locator('.fin').count(): break
        else:
            bt = pg.locator('.btn.pri:visible')
            if bt.count() and not pg.locator('.fin').count(): bt.first.click()
            pg.wait_for_timeout(120); poll()
    pg.wait_for_selector('.fin', timeout=20000); pg.wait_for_timeout(1800); shot(pg, 'draft-09-finale', f)
    pg.evaluate("document.querySelector('.fin').scrollTo?.(0, 900); window.scrollTo(0, 900)"); pg.wait_for_timeout(300); shot(pg, 'draft-10-finale-dettagli', f)
    rep.setdefault('errors', {})['draft-' + f] = errs[:3]; c.close()
def hub(b, f):
    pg, c, errs = newpg(b, f, '/arcade/index.html'); pg.wait_for_timeout(1200); shot(pg, 'hub-01', f); c.close()
QSEED = "if(!localStorage.getItem('tvaquiz-lab-v1'))localStorage.setItem('tvaquiz-lab-v1'," + json.dumps(json.dumps({'v': 1, 'settings': {'timer': True}})) + ")"
def quiz(b, f):
    pg, c, errs = newpg(b, f, '/quiz/index.html', QSEED); pg.wait_for_timeout(1500); shot(pg, 'quiz-01-hub', f)
    def tap(sel, ms=700):
        l = pg.locator(sel)
        if l.count(): l.first.click(); pg.wait_for_timeout(ms); return True
        return False
    try:
        tap('#tab-camp'); shot(pg, 'quiz-02-campagna', f)
        # mondo con boss: primo mondo disponibile
        w = pg.locator('[data-world], .world, .wcard, .card button')
        if tap('.wcard, [data-world]'): shot(pg, 'quiz-03-mondo', f)
        if tap('#node-boss, .node.boss'): shot(pg, 'quiz-04-boss', f)
    except Exception as e: rep.setdefault('errors', {})['quiz-camp-' + f] = [str(e)[:120]]
    got = False
    for attempt in range(4):
        try:
            pg.goto(BASE + '/quiz/index.html'); pg.wait_for_timeout(1200)
            tap('#mode-sfida', 900)
            if pg.locator('#btnStart').count(): tap('#btnStart', 900)
            try: pg.wait_for_selector('.qv-timer', timeout=5000)
            except Exception: pass
            if attempt == 0 and pg.locator('.qv-timer').count():
                shot(pg, 'quiz-05-domanda', f); pg.wait_for_timeout(21500); shot(pg, 'quiz-06-tensione-timer', f)
            for i in range(60):
                if pg.locator('.qv-res-hero').count(): got = True; break
                ch = pg.locator('#qcard .opt, .qcard .opt, .opts button, button.opt')
                if ch.count(): ch.first.click(timeout=2000); pg.wait_for_timeout(250)
                nx = pg.locator('#btnNext, #btnNxt, button:has-text("Avanti"), button:has-text("Prossima"), button:has-text("Risultati"), button:has-text("Cambia domanda")')
                if nx.count() and nx.first.is_visible(): nx.first.click(); pg.wait_for_timeout(250)
            if got: break
        except Exception as e: rep.setdefault('errors', {})['quiz-play-' + f] = [str(e)[:160]]
    if got:
        pg.wait_for_timeout(900); shot(pg, 'quiz-07-risultati', f)
        # simulazione DOM (non una partita vinta): applica a un risultato la presentazione di vittoria/record per mostrarla
        pg.evaluate("(()=>{const h=document.querySelector('.qv-res-hero');if(!h)return;delete h.dataset.f3;const m=h.querySelector('.medalbox');if(m){m.className='medalbox win'}const r=h.querySelector('#records');if(r)r.textContent='Nuovo record personale';const q=document.querySelector('.f3q-rec');if(q)q.remove();window.tvaQuizUI.after('result',document.getElementById('app')||document.body)})()")
        pg.wait_for_timeout(500); shot(pg, 'quiz-08-celebrazione-simulata', f); pg.wait_for_timeout(1300); shot(pg, 'quiz-09-celebrazione-simulata-dopo', f)
    rep.setdefault('errors', {})['quiz-' + f] = errs[:3]; c.close()
with sync_playwright() as p:
    b = p.chromium.launch()
    for f in a.formati.split(','):
        for part in a.parti.split(','):
            try: {'hub': hub, 'draft': draft, 'quiz': quiz}[part](b, f)
            except Exception as e: rep.setdefault('fail', {})[part + '-' + f] = str(e)[:200]
    b.close()
json.dump(rep, open(os.path.join(a.out, 'report.json'), 'w'), indent=1); print(json.dumps(rep)[:1500])
