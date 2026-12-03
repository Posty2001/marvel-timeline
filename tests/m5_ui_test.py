#!/usr/bin/env python3
"""M5 «Integrazione definitiva» — navigazione integrata nella Centrale TVA (Chromium EMULATO, non Safari/iPad reali), profili SINTETICI in contesti isolati.
Verifica: quattro schede Oggi/Campagne/Stagione/Evoluzione dentro Missioni, nessun passaggio «Centrale Operazioni»/overlay, contenuto classico ridistribuito e presente,
alias/hash/openMission, Archivio sigillato (4 viste, sola lettura), eredità continua (caso a due dispositivi), notifiche, nessun overflow a 320/390/iPad, bersagli >= 44 px.
Uso: python3 tests/m5_ui_test.py [--shots DIR]"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
g = {'__file__': os.path.join(os.path.dirname(os.path.abspath(__file__)), 'm3_ui_test.py'), '__name__': 'm3'}
exec(open(g['__file__']).read().split("with sync_playwright() as pw:")[0], g)
mk, led, xp2, chk, P, shot = [g[k] for k in ('mk', 'led', 'xp2', 'chk', 'P', 'shot')]
sync_playwright = g['sync_playwright']
BK, FEST = P + 'missioni-xp-bonus', P + 'stagione-festeggiata'
def ric(**kw): return {'v': 1, 'ric': kw, 'days': {}, 'weeks': {}, 'cons': {}, 'clock': {'last': 0, 'tz': 0}}
def entra(p):   # Missioni della Centrale TVA
    p.evaluate("()=>{document.getElementById('appTabMissioni').click()}"); p.wait_for_timeout(500)
    p.evaluate("()=>document.getElementById('cenTab-missioni').click()"); p.wait_for_timeout(500)
def sub(p, s): p.evaluate("(s)=>document.getElementById('cenSub-'+s).click()", s); p.wait_for_timeout(900)
def vis(p, sel): return p.evaluate("(s)=>{const e=document.querySelector(s);return !!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'}", sel)
def ov(p): return p.evaluate("()=>{let m=document.documentElement.scrollWidth-innerWidth;document.querySelectorAll('.cen-panel:not([hidden]) .cen-subpanel:not([hidden]) *').forEach(e=>{if(e.closest('.cm-art,.cm-rlist,[hidden],svg'))return;const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+1)m=Math.max(m,r.right-innerWidth)});return Math.round(m)}")
def piccoli(p): return p.evaluate("()=>[...document.querySelectorAll('.cen-panel:not([hidden]) .cen-subpanel:not([hidden]) :is(button,a,summary)')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('[hidden],details:not([open]) > :not(summary),svg')&&r.height<43.5}).map(e=>(e.className+'|'+e.textContent.trim().slice(0,18)+'|'+Math.round(e.getBoundingClientRect().height))).slice(0,6)")
with sync_playwright() as pw:
    # 1. navigazione integrata (profilo vuoto, iPhone 390)
    b, c, p = mk(pw, {}); entra(p)
    tabs = p.evaluate("()=>[...document.querySelectorAll('#cenPan-missioni .cen-stab')].map(e=>e.textContent.trim())")
    chk('N1 quattro schede dirette: Oggi, Campagne, Stagione, Evoluzione', tabs == ['Oggi', 'Campagne', 'Stagione', 'Evoluzione'], tabs)
    chk('N2 nessun overlay Missioni e nessun passaggio «Centrale Operazioni» dentro Missioni', p.evaluate("()=>![...document.querySelectorAll('.m2-ov')].some(e=>!e.classList.contains('m2-emb')||getComputedStyle(e).position==='fixed')&&!document.querySelector('.m2-card-entry')&&!/Centrale Operazioni/.test(document.getElementById('cenPan-missioni').innerText)"))
    chk('N3 Oggi: Rapporti/Ordine (v2) e missioni classiche nella stessa scheda', vis(p, '#cenHost-oggi .m2-in') and vis(p, '#dashMissioni') and p.evaluate("()=>document.querySelectorAll('#cenSubPan-oggi .cen-dbtn, #cenSubPan-oggi [data-mission]').length>=4"), p.evaluate("()=>document.querySelectorAll('#cenSubPan-oggi [data-mission]').length"))
    sub(p, 'camp'); chk('N4 Campagne: elenco v2 + Road to Doomsday nella stessa scheda', vis(p, '#cenHost-camp .cm-root') and p.evaluate("()=>!!document.querySelector('#cenSubPan-camp #rtdDetails')"))
    sub(p, 'stag'); chk('N5 Stagione: Stagione v2 + Archivio sigillato (con storico classico)', vis(p, '#cenHost-stag .sg-root') and vis(p, '.ar-root') and p.evaluate("()=>!!document.querySelector('#cenSubPan-stag #cenArchive')"))
    sub(p, 'evo'); chk('N6 Evoluzione: schermata Evolution nella scheda', vis(p, '#cenHost-evo .ev-root'))
    chk('N7 nessun errore di pagina (navigazione)', not p.errs, p.errs[:2])
    # alias e apertura diretta
    p.evaluate("()=>window.tvaCentrale.openMission('rtd')"); p.wait_for_timeout(900)
    chk('N8 openMission(rtd) → Campagne con Road to Doomsday aperto', p.evaluate("()=>document.getElementById('cenSub-camp').getAttribute('aria-selected')==='true'&&document.getElementById('rtdDetails').open"))
    p.evaluate("()=>window.tvaCentrale.openMission('saga')"); p.wait_for_timeout(900)
    chk('N9 openMission(saga) → Oggi con dossier aperto', p.evaluate("()=>document.getElementById('cenSub-oggi').getAttribute('aria-selected')==='true'&&!document.getElementById('cenDos-saga').hidden"))
    p.evaluate("()=>window.tvaCentrale.open('missioni','archivio')"); p.wait_for_timeout(900)
    chk('N10 alias legacy «archivio» → Stagione', p.evaluate("()=>document.getElementById('cenSub-stag').getAttribute('aria-selected')==='true'"))
    p.evaluate("()=>window.tvaCentrale.open('missioni','stagioni')"); p.wait_for_timeout(600)
    chk('N11 alias legacy «stagioni» → Stagione; «speciali» → Campagne; «attive» → Oggi', p.evaluate("()=>{const r=[];['stagioni','speciali','attive'].forEach(s=>{window.tvaCentrale.open('missioni',s);r.push(document.querySelector('#cenPan-missioni .cen-stab[aria-selected=true]').id)});return r.join()}")=='cenSub-stag,cenSub-camp,cenSub-oggi')
    chk('N12 stato conservato: getState/setState tra sezioni (Evoluzione resta dopo Operazioni)', p.evaluate("()=>{window.tvaCentrale.open('missioni','evo');document.getElementById('cenTab-operazioni').click();document.getElementById('cenTab-missioni').click();return document.getElementById('cenSub-evo').getAttribute('aria-selected')==='true'}"))
    p.evaluate("()=>document.getElementById('cenSub-evo').focus()"); p.keyboard.press('ArrowRight'); p.wait_for_timeout(400)
    chk('N13 tastiera: freccia destra nella barra delle schede (Evoluzione → Oggi, ciclica)', p.evaluate("()=>document.getElementById('cenSub-oggi').getAttribute('aria-selected')==='true'"))
    chk('N14 nessun errore di pagina (alias)', not p.errs, p.errs[:2]); b.close()
    # 2. Archivio sigillato: 4 viste, sola lettura, voci reali
    b, c, p = mk(pw, {P + 'missioni-v2': json.dumps(ric(**{'camp-spider-verse': {'xp': 150, 'd': '2026-12-02', 'ts': 1796200000000, 'src': 'v2'}}))}); entra(p); sub(p, 'stag')
    p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(900); x0 = xp2(p)
    chk('A1 campagna già conclusa → «Ultimo capitolo» aperto una volta (+10), nessun altro credito d\'Archivio', led(p)['ric'].get('arc-ultimo-capitolo', {}).get('xp') == 10 and len([k for k in led(p)['ric'] if k.startswith('arc-')]) == 1, [k for k in led(p)['ric'] if k.startswith('arc-')])
    p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(500); chk('A2 idempotente: nessun nuovo credito dopo altri tick', xp2(p) == x0, (x0, xp2(p)))
    chk('A3 quattro viste: Traguardi, Operazioni, Riconoscimenti, Storico', p.evaluate("()=>[...document.querySelectorAll('.ar-tab')].map(e=>e.textContent.trim()).join()")=='Traguardi,Operazioni,Riconoscimenti,Storico')
    chk('A4 Traguardi: 8 voci, una aperta (titolo rivelato), 7 sigillate (titolo nascosto, area dichiarata)', p.evaluate("()=>document.querySelectorAll('.ar-r').length===8&&document.querySelectorAll('.ar-r.ok').length===1&&document.querySelectorAll('.ar-r.lk').length===7&&/1 di 8 aperti/.test(document.querySelector('.ar-chip').textContent)"), p.evaluate("()=>document.querySelector('.ar-pan').innerText.slice(0,300)"))
    for i, nome in enumerate(['Operazioni', 'Riconoscimenti', 'Storico']):
        p.evaluate("(n)=>[...document.querySelectorAll('.ar-tab')].find(e=>e.textContent.trim()===n).click()", nome); p.wait_for_timeout(500)
        chk('A%d vista %s: contenuto presente e nessun XP assegnato aprendola' % (5 + i, nome), len(p.evaluate("()=>document.getElementById('arPan').innerText.trim()")) > 20 and xp2(p) == x0)
    chk('A8 Storico: contiene lo storico classico (#cenArchive) nello stesso punto', p.evaluate("()=>!!document.querySelector('#arPan #cenArchive')||!!document.querySelector('#cenSubPan-stag #cenArchive')"))
    chk('A9 nessun errore di pagina (Archivio)', not p.errs, p.errs[:2]); b.close()
    # 3. caso a due dispositivi: Stagione già unificata (sgu:1) + nuove missioni classiche arrivate dopo con la sincronizzazione
    cl = ['2026-W%02d-tematica-c%d' % (10 + i % 30, i) for i in range(20)] + ['2026-W44-settimanale', '2026-W44-tematica-x', '2026-W44-saga-y']
    led0 = ric(); led0['cons'] = {'sgi:2026-W44': 1796000000000, 'sgu:1': 1796000000000, 'sge:2026-W44-settimanale': 1, 'sgs:2026-W44-settimanale': 1}
    b, c, p = mk(pw, {P + 'missioni-xp-bonus': json.dumps({'totale': 7000, 'ricompensate': cl}), FEST: '2', P + 'missioni-v2': json.dumps(led0)}); p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(900)
    n1 = len([k for k in led(p)['cons'] if k.startswith('sge:')]); t1 = json.loads(p.evaluate("k=>localStorage.getItem(k)", BK))['totale']
    bank = json.loads(p.evaluate("k=>localStorage.getItem(k)", BK)); bank['ricompensate'] += ['2026-W43-tematica-z', '2026-W42-tematica-w']
    p.evaluate("([k,v])=>localStorage.setItem(k,v)", [BK, json.dumps(bank)]); p.evaluate("window.marvelUpdateMissioni()"); p.wait_for_timeout(700); p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(900)
    n2 = len([k for k in led(p)['cons'] if k.startswith('sge:')]); p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(500); n3 = len([k for k in led(p)['cons'] if k.startswith('sge:')])
    chk('E1 due dispositivi: le missioni classiche arrivate dopo l\'unificazione diventano sigilli ereditati (nessun progresso legittimo perso)', n2 > n1, (n1, n2))
    chk('E2 idempotente: nessun ulteriore sigillo al tick successivo; max 9 ereditati', n3 == n2 and n2 <= 9, (n2, n3))
    chk('E3 storico classico intatto: totale XP classico e Stagioni festeggiate invariati, nessun nuovo +500', json.loads(p.evaluate("k=>localStorage.getItem(k)", BK))['totale'] == t1 == 7000 and p.evaluate("k=>localStorage.getItem(k)", FEST) == '2')
    chk('E4 nessun errore di pagina (due dispositivi)', not p.errs, p.errs[:2]); b.close()
    # 4. layout e bersagli: 320, 390, iPad verticale/orizzontale
    for W, H, mob in ((320, 568, True), (390, 844, True), (820, 1180, False), (1180, 820, False)):
        b, c, p = mk(pw, {}, (W, H), mob); entra(p)
        for s in ('oggi', 'camp', 'stag', 'evo'):
            sub(p, s); o = ov(p); pic = piccoli(p)
            chk('L%d %s: nessun overflow orizzontale (%d) e bersagli >= 44 px' % (W, s, o), o <= 1 and not pic, pic)
        chk('L%d iPad/iPhone: schede Missioni intere e senza ellissi' % W, p.evaluate("()=>[...document.querySelectorAll('#cenPan-missioni .cen-stab')].every(e=>e.scrollWidth<=e.clientWidth+1)"))
        if W == 1180: sub(p, 'camp'); chk('L1180 Campagne: layout a due pannelli preservato nella Centrale', p.evaluate("()=>{var t=document.querySelector('.cm-two');return !!t&&getComputedStyle(t).gridTemplateColumns.split(' ').length==2&&t.getBoundingClientRect().width>600}"))
        chk('L%d nessun errore di pagina' % W, not p.errs, p.errs[:2]); b.close()
print('\nOK %d FAIL %d' % (g['ok'], g['bad']) if 'ok' in g else '')
sys.exit(1 if g.get('bad') else 0)
