#!/usr/bin/env python3
"""Consegna C / C3 — Atelier a tre colonne + matrice di compatibilità + Friends rev.3 (testata e schede orizzontali, carte affiancate).
Chromium EMULATO (non Safari/iPad reali). Atelier: profilo di prova di t2_common. Friends: SDK finto di f3_ui_test (dati sintetici)."""
import os, sys, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'tests'))
import t2_common as H
from playwright.sync_api import sync_playwright
res = []
def ok(n, c, d=''): res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + ((' — ' + str(d)[:250]) if (d and not c) else ''), flush=True)
FM = {'iphone': (390, 844), 'ipad-v': (820, 1180), 'ipad-o': (1180, 820), 'desktop': (1440, 900)}
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for nome, (w, h) in FM.items():
        for th in ('dark', 'light', 'auto'):
            c, pg = H.boot(b, dict(H.PERS), w, h); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.evaluate("t=>{try{localStorage.setItem('tva-ds-theme',t)}catch(e){} if(window.tvaDS&&tvaDS.theme)tvaDS.theme.set(t)}", th)
            H.open_tessera(pg); pg.wait_for_timeout(900); pg.evaluate("()=>tvaT2.go('atelier')"); pg.wait_for_timeout(700)
            wide = w >= 1180 and h >= 600; tag = '%s/%s' % (nome, th)
            if th == 'dark':
                pg.evaluate("()=>{var S=tvaT2Svc;S.saveCombo('Prova A',JSON.parse(JSON.stringify(S.load().layers)));}"); pg.evaluate("()=>tvaT2.go('atelier')"); pg.wait_for_timeout(600)
                if not wide: pg.evaluate("()=>{[...document.querySelectorAll('#t2Cats .t2-cat')].find(x=>/Combinazioni/.test(x.textContent)).click()}"); pg.wait_for_timeout(500)
                g = pg.evaluate("""()=>{var bd=document.getElementById('t2Body'),cs=getComputedStyle(bd).gridTemplateColumns.split(' ').length;
                  return {cols:cs,aside:!!document.getElementById('t2Aside'),lay:!!document.getElementById('t2Lay'),mx:!!document.querySelector('.t2-mx'),legend:document.querySelectorAll('.t2-mx-leg li').length,
                  thumbs:document.querySelectorAll('.t2-cthumb').length,chip:document.querySelectorAll('.t2-combo .t2-st').length,combos:document.querySelectorAll('.t2-combo').length,
                  tabHidden:(function(){var t=[].slice.call(document.querySelectorAll('.t2-cat')).filter(function(x){return x.textContent==='Combinazioni'})[0];return !t||getComputedStyle(t).display==='none'})(),
                  ovf:document.documentElement.scrollWidth>innerWidth+1,
                  states:Array.prototype.map.call(document.querySelectorAll('.t2-mx tbody tr'),function(r){return r.textContent}),
                  compat:tvaT2Combo.compat(tvaT2Svc.load().layers)}}""")
                ok(tag + ': Atelier ' + ('3 colonne' if wide else 'invariato (senza colonna destra)'), (g['cols'] == 3 and g['aside'] and g['lay'] and g['tabHidden']) if wide else (g['cols'] <= 2 and not g['aside'] and not g['lay']), g)
                ok(tag + ': miniatura e stato su ogni combinazione, matrice con legenda ✓/◐/✕/–', g['combos'] == 1 and g['thumbs'] == 1 and g['chip'] == 1 and g['mx'] and g['legend'] == 4, g)
                ok(tag + ': la combinazione attuale è «Completa» (tutto usabile) e nessun glifo inventato', g['compat']['st'] == 'ok' and all(x in ('ok', 'no', 'na') for x in g['compat']['cells']), g['compat'])
                ok(tag + ': nessuno scorrimento orizzontale', not g['ovf'])
            if wide:   # tornare sotto i 1180 px riporta la scheda Combinazioni (nessuna perdita di funzione)
                pg.set_viewport_size({'width': 900, 'height': 900}); pg.wait_for_timeout(700)
                ok(tag + ': ridimensionando sotto 1180 px la colonna destra sparisce e resta la scheda Combinazioni', pg.evaluate("()=>!document.getElementById('t2Aside')&&[...document.querySelectorAll('.t2-cat')].some(x=>x.textContent==='Combinazioni'&&getComputedStyle(x).display!=='none')"))
            ok(tag + ': nessun errore di pagina', not errs, errs[:2]); c.close()
    # ---- Friends rev.3 ----
    sys.argv = ['x']; fp = os.path.join(ROOT, 'tests', 'f3_ui_test.py'); src = open(fp, encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0]; g = {'__file__': fp, '__name__': 'x'}; exec(src, g)
    user, seed, DB, PID = g['user'], g['seed'], g['DB'], g['PID']
    for nome, (w, h) in FM.items():
        for th in ('dark', 'light'):
            errs = []; seed(20); DB['pairs'][PID]['meta']['ep'] = 'EPOCHAAA1'; DB['pairs'][PID]['eps'] = {'EPOCHAAA1': True}
            DB['pairs'][PID]['c'] = {'EPOCHAAA1': {'chat': DB['pairs'][PID].pop('chat'), 'cnt': DB['pairs'][PID].pop('cnt')}}
            ca, A = user(b, 'alice', (w, h), errs, th); A.evaluate("t=>{try{localStorage.setItem('tva-ds-theme',t)}catch(e){} if(window.tvaDS&&tvaDS.theme)tvaDS.theme.set(t); window.tvaF3.open();}", th); A.wait_for_timeout(1300)
            r = A.evaluate("""()=>{var q=function(s){return document.querySelector(s)},rc=function(e){return e&&e.getBoundingClientRect()},top=rc(q('#f3Root .top')),n=rc(q('#f3Root .nav')),m=rc(q('#f3Root main')),as=[].slice.call(document.querySelectorAll('#f3Root .nav a')).map(rc);
              var pm=[].slice.call(document.querySelectorAll('#f3Root .hero2 .pm')).map(rc),pb=rc(q('#f3Root .hero2 .pbond')),btns=[].slice.call(document.querySelectorAll('#f3Root .hero2 .pm .btn')).map(function(b){return {t:b.textContent,r:rc(b),s:b.scrollWidth<=b.clientWidth+1}});
              return {top:top&&[top.top,top.bottom],n:n&&[n.top,n.bottom,n.left,n.right],m:m&&[m.top],as:as.map(function(a){return [a.top,a.height,a.left,a.right]}),iw:innerWidth,sw:document.documentElement.scrollWidth,pm:pm.map(function(p){return [p.left,p.right,p.top,p.bottom]}),pb:pb&&[pb.left,pb.right],btns:btns}}""")
            tag = 'friends %s/%s' % (nome, th)
            ok(tag + ': schede orizzontali sotto la testata (nessuna rail laterale), nessuna sovrapposizione', r['n'] and r['top'] and r['n'][0] >= r['top'][1] - 1 and r['m'][0] >= r['n'][1] - 1 and len(r['as']) == 5 and all(abs(a[0] - r['as'][0][0]) < 2 for a in r['as']), r)
            ok(tag + ': 5 schede, tutte visibili e ≥44 px', all(a[1] >= 44 and a[2] >= 0 and a[3] <= r['iw'] + 1 for a in r['as']), r['as'])
            ok(tag + ': due carte affiancate con il simbolo del Nexus in mezzo', len(r['pm']) == 2 and r['pm'][0][1] <= r['pb'][0] + 2 and r['pb'][1] <= r['pm'][1][0] + 2 and abs(r['pm'][0][2] - r['pm'][1][2]) < 2, r)
            ok(tag + ': azioni «Apri la tua/sua Tessera» dentro le carte, senza testo tagliato', len(r['btns']) == 2 and all(b['s'] for b in r['btns']), r['btns'])
            ok(tag + ': nessuno scorrimento orizzontale', r['sw'] <= r['iw'] + 1, r)
            for sc in ('chat', 'attivita', 'rankings', 'archivio'):
                A.evaluate("s=>{var e=document.querySelector('#f3Root [data-sc=\"'+s+'\"]'); if(e) e.click();}", sc); A.wait_for_timeout(700)
                ok(tag + ' ' + sc + ': scheda attiva e nessun overflow', A.evaluate("s=>{var a=document.querySelector('#f3Root .nav a[data-sc=\"'+s+'\"]');return !!a&&a.getAttribute('aria-current')==='page'&&document.documentElement.scrollWidth<=innerWidth+1}", sc))
            ok(tag + ': nessun errore di pagina', not errs, errs[:2]); ca.close()
    b.close()
n = len(res); print('C3 UI: ok %d, fail %d' % (sum(res), n - sum(res))); sys.exit(0 if all(res) else 1)
