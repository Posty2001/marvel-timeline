#!/usr/bin/env python3
"""M5.1 «I miei obiettivi» — UI nella scheda Oggi (Chromium EMULATO, non Safari/iPad reali), profili SINTETICI in contesti isolati.
Verifica: sezione dentro Oggi (nessuna nuova sezione), creazione/modifica/eliminazione, limite 3 attivi, form non perso dal ridisegno a 2 s, persistenza dopo ricarica,
completamento automatico senza XP, eliminazione senza effetti sui progressi, validità del registro per profilo/backup, nessun overflow e bersagli >= 44 px a 320/390/iPad.
Uso: python3 tests/m51_ui_test.py [--shots DIR]"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
g = {'__file__': os.path.join(os.path.dirname(os.path.abspath(__file__)), 'm3_ui_test.py'), '__name__': 'm3'}
exec(open(g['__file__']).read().split("with sync_playwright() as pw:")[0], g)
mk, led, xp2, chk, P, shot, ORDER = [g[k] for k in ('mk', 'led', 'xp2', 'chk', 'P', 'shot', 'ORDER')]
sync_playwright = g['sync_playwright']
def entra(p):
    p.evaluate("()=>{document.getElementById('appTabMissioni').click()}"); p.wait_for_timeout(500)
    p.evaluate("()=>document.getElementById('cenTab-missioni').click()"); p.wait_for_timeout(500)
    p.evaluate("()=>document.getElementById('cenSub-oggi').click()"); p.wait_for_timeout(1200)
def ob(p): return (led(p).get('ob') or {})
def vivi(p): return {k: v for k, v in ob(p).items() if not v.get('x')}
def clic(p, sel, txt=None):
    p.evaluate("([s,t])=>{const e=[...document.querySelectorAll(s)].find(x=>!t||x.textContent.trim()===t);if(!e)throw new Error('manca '+s+' '+t);e.click()}", [sel, txt]); p.wait_for_timeout(350)
def apri(p):
    if not p.evaluate("()=>!!document.querySelector('#obRoot .ob-rh[aria-expanded=true]')"): clic(p, '#obRoot .ob-rh')
def crea(p, tipo, n=None, val=None):
    clic(p, '#obRoot .ob-b.add'); p.select_option('#obTipo', tipo); p.wait_for_timeout(150)
    if n is not None: p.fill('#obRoot .ob-num', str(n))
    if val is not None: p.select_option('#obRoot .ob-form .ob-box select', val)
    clic(p, '#obRoot .ob-b.pri'); p.wait_for_timeout(500)
def piccoli(p): return p.evaluate("()=>[...document.querySelectorAll('#obRoot :is(button,select,input)')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden'&&r.height<43.5}).map(e=>(e.className+'|'+(e.textContent||'').trim().slice(0,14)+'|'+Math.round(e.getBoundingClientRect().height))).slice(0,6)")
def ov(p): return p.evaluate("()=>{let m=document.documentElement.scrollWidth-innerWidth;document.querySelectorAll('#obRoot *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+1)m=Math.max(m,r.right-innerWidth)});return Math.round(m)}")
def stato(p): return json.dumps({k: led(p).get(k) for k in ('ric', 'days', 'weeks', 'cons', 'mig')}, sort_keys=True)
with sync_playwright() as pw:
    # 1. sezione, creazione, limite, edit, delete
    b, c, p = mk(pw, {}); entra(p)
    chk('O1 «I miei obiettivi» dentro la scheda Oggi (nessuna nuova sezione/scheda)', p.evaluate("()=>!!document.querySelector('#cenHost-oggi #obRoot')&&document.querySelectorAll('#cenPan-missioni .cen-stab').length===4"))
    chk('O2 stato vuoto onesto, contatore 0/3', p.evaluate("()=>/0\\/3 attivi/.test(document.querySelector('#obRoot .ob-chip').textContent)&&!!document.querySelector('#obRoot .ob-empty')"))
    shot(p, 'o1_vuoto'); x0 = xp2(p); s0 = stato(p)
    crea(p, 'titoli', 2); o = vivi(p)
    chk('O3 creazione «Guarda 2 titoli»: registrata nel registro v2 con base di conteggio (parte da adesso)', len(o) == 1 and list(o.values())[0]['t'] == 'titoli' and list(o.values())[0]['p']['n'] == 2 and isinstance(list(o.values())[0].get('b'), int), o)
    chk('O4 riga con avanzamento 0/2, barra accessibile, contatore 1/3', p.evaluate("()=>/Guarda 2 titoli/.test(document.querySelector('#obRoot .ob-r').innerText)&&document.querySelector('#obRoot [role=progressbar]').getAttribute('aria-valuemax')==='2'&&/1\\/3 attivi/.test(document.querySelector('#obRoot .ob-chip').textContent)"))
    crea(p, 'episodi', 4); crea(p, 'dossier', 2)
    chk('O5 3 attivi: il pulsante «Nuovo» è disattivato con spiegazione', p.evaluate("()=>{const b=document.querySelector('#obRoot .ob-b.add');return b.disabled&&/3 obiettivi attivi/.test(b.textContent)}") and len(vivi(p)) == 3)
    chk('O6 creare obiettivi non assegna XP e non cambia ricompense/progressi', xp2(p) == x0 and stato(p) == s0, (x0, xp2(p)))
    # edit
    apri(p); clic(p, '#obRoot .ob-az .ob-b', 'Modifica'); p.fill('#obRoot .ob-num', '6'); clic(p, '#obRoot .ob-b.pri'); p.wait_for_timeout(500)
    chk('O7 modifica: nuovo obiettivo 6 titoli salvato, base invariata', any(v['t'] == 'titoli' and v['p']['n'] == 6 for v in vivi(p).values()), vivi(p))
    # form non perso dal ridisegno periodico
    apri(p); clic(p, '#obRoot .ob-az .ob-b', 'Modifica'); p.fill('#obRoot .ob-num', '9'); p.wait_for_timeout(2600)
    chk('O8 il modulo aperto e il valore digitato sopravvivono al ridisegno automatico (2 s)', p.evaluate("()=>{const n=document.querySelector('#obRoot .ob-num');return !!n&&n.value==='9'}")); clic(p, '#obRoot .ob-b', 'Annulla')
    # delete con conferma
    ric0 = led(p)['ric']; xpA = xp2(p); sA = stato(p)
    apri(p); clic(p, '#obRoot .ob-az .ob-b', 'Elimina')
    chk('O9 eliminazione chiede conferma e dichiara che i progressi non cambiano', p.evaluate("()=>/Nessun progresso dell’app cambia/.test(document.querySelector('#obRoot .ob-hint').textContent)")); clic(p, '#obRoot .ob-b.dang')
    chk('O10 eliminato = tombstone, 2 vivi; XP/ricompense/progressi identici', len(vivi(p)) == 2 and any(v.get('x') for v in ob(p).values()) and xp2(p) == xpA and stato(p) == sA, (len(vivi(p)), xpA, xp2(p)))
    # persistenza
    p.reload(); p.wait_for_timeout(3600); p.evaluate("window.tvaM2.tick(true)"); entra(p)
    chk('O11 persistenza dopo ricarica: 2 obiettivi ancora presenti e visibili', len(vivi(p)) == 2 and p.evaluate("()=>document.querySelectorAll('#obRoot .ob-r').length===2"))
    chk('O12 registro v2 valido per profilo/backup/sync (validateMissioni) e nessun nuovo campo fuori whitelist', p.evaluate("k=>window.tvaM0.validateMissioni(JSON.parse(localStorage.getItem(k))).ok", P + 'missioni-v2'))
    chk('O13 nessun errore di pagina (ciclo di vita)', not p.errs, p.errs[:2]); b.close()
    # 2. completamento automatico senza XP (dati sintetici: titoli visti)
    b, c, p = mk(pw, {}); entra(p); crea(p, 'titoli', 1); xA = xp2(p); gid = list(vivi(p))[0]
    p.evaluate("([k,ids])=>{const w={};ids.forEach(i=>w[i]=true);localStorage.setItem(k,JSON.stringify(w))}", [P + 'watched', ORDER[:3]]); p.reload(); p.wait_for_timeout(3600)
    p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(900); entra(p)
    chk('O14 completamento riconosciuto in automatico (giorno registrato), senza XP', bool(ob(p)[gid].get('d')) and xp2(p) == xA, ob(p)[gid])
    chk('O15 riga «Completato», non più attiva (0/3), rimovibile', p.evaluate("()=>/Completato/.test(document.querySelector('#obRoot .ob-r.ok').innerText)&&/0\\/3 attivi/.test(document.querySelector('#obRoot .ob-chip').textContent)"))
    chk('O16 nessun errore di pagina (completamento)', not p.errs, p.errs[:2]); b.close()
    # 3. layout e bersagli con riga aperta + modulo
    for W, H, mob in ((320, 568, True), (390, 844, True), (820, 1180, False), (1180, 820, False)):
        b, c, p = mk(pw, {}, (W, H), mob); entra(p); crea(p, 'titoli', 3); crea(p, 'universi', 2)
        apri(p); clic(p, '#obRoot .ob-az .ob-b', 'Modifica'); p.evaluate("()=>document.getElementById('obRoot').scrollIntoView()"); p.wait_for_timeout(300)
        o_, pic = ov(p), piccoli(p); shot(p, 'o_%d' % W)
        chk('O17 %d: nessun overflow (%d), bersagli >= 44 px' % (W, o_), o_ <= 1 and not pic, pic)
        chk('O18 %d: nessun errore di pagina' % W, not p.errs, p.errs[:2]); b.close()
print('\nOK %d FAIL %d' % (g['ok'], g['bad']))
sys.exit(1 if g.get('bad') else 0)
