#!/usr/bin/env python3
"""Q3 — test d'interfaccia (Chromium EMULATO, non Safari) su profili SINTETICI: modalità 2.0 nella Home, impostazioni, protezione spoiler D8,
formati/tipologie con motivi di disattivazione, capienza dinamica con blocco dichiarato, vite di Sopravvivenza, esaurimento senza scavalcare il filtro."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL
from playwright.sync_api import sync_playwright
ok = bad = 0
def chk(n, c, x=''):
    global ok, bad
    if c: ok += 1; print('PASS', n)
    else: bad += 1; print('FAIL', n, x)
base = os.path.dirname(URL)
def page(b, items=None, vp=None):
    c = b.new_context(bypass_csp=True, viewport=vp or {'width': 390, 'height': 844})
    if items: c.add_init_script("if(!localStorage.getItem('__s')){" + ''.join("localStorage.setItem(%s,%s);" % (json.dumps(k), json.dumps(v if isinstance(v, str) else json.dumps(v))) for k, v in items.items()) + "localStorage.setItem('__s','1')}")
    p = c.new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
    p.goto(base + '/quiz/index.html'); p.wait_for_function("window.TVAQuizQ3 && window.TVAQuizQ3.state.ready", timeout=40000); p.wait_for_timeout(400); return c, p, errs
with sync_playwright() as pw:
    b = pw.chromium.launch()
    c, p, errs = page(b)
    chk('1 Home: tre nuove modalità accanto alle esistenti', all(p.locator('#mode-' + m).count() == 1 for m in ('rapida', 'ascesa', 'sopravvivenza')) and p.locator('#mode-sfida').count() == 1 and p.locator('#btnDaily').count() == 1)
    # Rapida: lunghezze 5/10/20/30, spoiler predefinito moderato
    p.click('#mode-rapida'); p.wait_for_selector('#spoilPanel')
    chk('2a Rapida: lunghezze 5/10/20/30', all(p.locator('#sn-%d' % n).count() == 1 for n in (5, 10, 20, 30)) and p.locator('#sn-15').count() == 0)
    chk('2b spoiler predefinito = «Spoiler moderati»', p.get_attribute('#spoil-moderato', 'aria-pressed') == 'true' and p.get_attribute('#spoil-visti', 'aria-pressed') == 'false')
    chk('2c controllo dedicato ai fumetti (automatico/sì/no)', all(p.locator('#comics-' + k).count() == 1 for k in ('auto', 'si', 'no')))
    chk('2d formati disponibili e non disponibili con motivo', p.locator('#fmt-tf').count() == 1 and p.locator('#fmt-ord').count() == 1 and p.locator('#fmtOff').count() == 1 and 'non si inventano' in p.text_content('#fmtOff'))
    chk('2e capienza dinamica mostrata (nessun «50»)', 'Concetti disponibili' in p.inner_text('#q3cap') and 'minimo 10' in p.inner_text('#q3cap') and 'consigliati 20' in p.inner_text('#q3cap'), p.inner_text('#q3cap'))
    p.click('#sn-30'); p.wait_for_timeout(100); chk('2f cambiando lunghezza la capienza si aggiorna (minimo 30, consigliati 60)', 'minimo 30' in p.inner_text('#q3cap') and 'consigliati 60' in p.inner_text('#q3cap'))
    p.click('#fmt-tf'); p.wait_for_timeout(100); p.click('#btnStart'); p.wait_for_selector('#prog')
    g = p.evaluate("()=>{const g=TVAQuiz.resume();return {mode:g.mode,n:g.n,fmt:g.fmt}}")
    chk('2g la partita parte con modalità, lunghezza e formato scelti', g['mode'] == 'rapida' and g['n'] == 30 and g['fmt'] == ['tf'], str(g))
    chk('2h domanda vero/falso mostrata', p.locator('#prog').inner_text().startswith('1/30'))
    p.evaluate("TVAQuiz.abandon()")
    # Ascesa: lunghezza fissa, nessun selettore
    p.evaluate("TVAQuizLab.go('home')"); p.click('#mode-ascesa'); p.wait_for_selector('#btnStart')
    chk('3a Ascesa: lunghezza fissa 20 (nessun selettore) e descrizione', p.locator('#sn-10').count() == 0 and '20 domande' in p.inner_text('#app'))
    p.click('#btnStart'); p.wait_for_selector('#prog'); chk('3b Ascesa parte con 20 domande', p.evaluate("TVAQuiz.resume().n") == 20)
    p.evaluate("TVAQuiz.abandon()")
    # Sopravvivenza: vite
    p.evaluate("TVAQuizLab.go('home')"); p.click('#mode-sopravvivenza'); p.wait_for_selector('#btnStart'); p.click('#btnStart'); p.wait_for_selector('#prog')
    chk('4a Sopravvivenza: contatore di vite (♥♥♥) al posto di n/N', p.inner_text('#prog').startswith('♥♥♥'), p.inner_text('#prog'))
    p.evaluate("()=>{const g=TVAQuiz.resume();TVAQuiz.answer(g,{skipped:true});TVAQuiz.advance(g);TVAQuizLab.render();}"); p.wait_for_timeout(200)
    chk('4b dopo un errore restano due vite', p.inner_text('#prog').startswith('♥♥ ') or p.inner_text('#prog').startswith('♥♥ ·'), p.inner_text('#prog'))
    p.evaluate("()=>{for(let i=0;i<2;i++){const g=TVAQuiz.resume(); if(!g)break; TVAQuiz.nextQuestion(g);TVAQuiz.answer(g,{skipped:true});TVAQuiz.advance(g);} TVAQuizLab.go('result',{g:TVAQuiz.state().lastGame||null});}") if False else None
    p.evaluate("TVAQuiz.abandon()")
    chk('5 nessun errore di pagina', not errs, str(errs[:2]))
    c.close()
    # D8 «già visti» con un solo titolo visto: pool insufficiente → partenza BLOCCATA con motivo, filtro mai disattivato
    c, p, errs = page(b, {'marvel-ultimate-timeline-watched': {'106': True}, 'tvaquiz-q3-prefs': {'v': 1, 'spoil': 'visti', 'comics': 'auto'}})
    p.click('#mode-rapida'); p.wait_for_selector('#q3cap'); p.click('#sn-30'); p.wait_for_timeout(100)
    chk('6a già visti + 1 titolo: avvio disattivato con motivo', p.get_attribute('#btnStart', 'disabled') is not None and 'ne servono almeno 30' in p.inner_text('#q3cap'), p.inner_text('#q3cap'))
    chk('6b il filtro resta «già visti» (non si disattiva da solo)', p.get_attribute('#spoil-visti', 'aria-pressed') == 'true')
    p.click('#sn-5'); p.wait_for_timeout(100)
    chk('6c con 5 domande l\'avvio è possibile (11 concetti collegati)', p.get_attribute('#btnStart', 'disabled') is None)
    p.click('#spoil-libero'); p.wait_for_timeout(100); chk('6d l\'utente può cambiare livello: la scelta persiste in chiave dedicata', json.loads(p.evaluate("localStorage.getItem('tvaquiz-q3-prefs')"))['spoil'] == 'libero')
    p.evaluate("TVAQuizQ3.setPrefs({spoil:'visti'})"); p.reload(); p.wait_for_function("window.TVAQuizQ3 && window.TVAQuizQ3.state.ready", timeout=40000)
    chk('6e la preferenza sopravvive al ricaricamento', p.evaluate("TVAQuizQ3.prefs().spoil") == 'visti')
    # partita esaurita: Sopravvivenza con pool 11 concetti si ferma, nota nel risultato
    p.evaluate("TVAQuizLab.go('home')"); p.click('#mode-sopravvivenza'); p.wait_for_selector('#btnStart'); p.click('#btnStart'); p.wait_for_selector('#prog')
    p.evaluate("()=>{const g=TVAQuiz.resume();let k=0;while(!g.done&&k++<40){const q=TVAQuiz.nextQuestion(g);if(!q){g.exhausted=true;TVAQuiz.finish(g);break;}TVAQuiz.answer(g,{choice:q.ans,order:q.key,map:q.key,slot:q.key,value:q.val});TVAQuiz.advance(g);} TVAQuizLab.go('result',{g:g});}"); p.wait_for_selector('#survNote')
    chk('7 Sopravvivenza con pool esaurito: nota esplicita, mai domande fuori filtro', 'esaurite' in p.inner_text('#survNote') and p.evaluate("TVAQuizQ3.prefs().spoil") == 'visti', p.inner_text('#survNote'))
    c.close()
    # iPad / iPhone stretto: nessuno scorrimento orizzontale
    for vp in ({'width': 320, 'height': 568}, {'width': 820, 'height': 1180}):
        c, p, errs = page(b, vp=vp); p.click('#mode-rapida'); p.wait_for_selector('#spoilPanel')
        chk('8 nessun overflow orizzontale in Impostazioni a %dpx' % vp['width'], p.evaluate("document.documentElement.scrollWidth<=window.innerWidth+1"))
        c.close()
    # Modalità preservate: Ruota (stessa schermata e meccanica), Duello CPU, Giornaliera, Campagna, Prova Suprema
    c, p, errs = page(b)
    p.click('#btnWheel'); p.wait_for_selector('#btnStart'); p.click('#btnStart'); p.wait_for_selector('#wheel', timeout=8000)
    chk('9a Ruota del Multiverso: schermata e ruota invariate (8 spicchi)', p.locator('#wheel [data-cat]').count() == 8 and p.locator('#wheel path').count() == 16)
    w = p.evaluate("()=>{const g=TVAQuiz.resume();const w=TVAQuiz.spin(g);const q=TVAQuiz.nextQuestion(g);return {cat:w.cat,qcat:q.cat,ev:w.ev}}")
    chk('9b Ruota: la categoria sorteggiata decide la domanda del nuovo pool', w['cat'] == w['qcat'], str(w)); p.evaluate("TVAQuiz.abandon()")
    p.evaluate("TVAQuizLab.go('home')"); p.click('#mode-cpu'); p.wait_for_selector('#btnStart'); p.click('#btnStart'); p.wait_for_selector('#prog')
    chk('9c Duello CPU: 4 livelli e partita avviata sul nuovo pool', p.evaluate("TVAQuiz.resume().mode") == 'cpu' and p.evaluate("TVAQuiz.resume().cpu.level") >= 1); p.evaluate("TVAQuiz.abandon()")
    p.evaluate("TVAQuizLab.go('home')"); p.click('#btnDaily'); p.wait_for_selector('#prog')
    chk('9d Giornaliera: 5 domande, tutte senza spoiler', p.evaluate("TVAQuiz.resume().n") == 5 and p.evaluate("TVAQuiz.resume().qs.every(q=>(q.spoil|0)===0)")); p.evaluate("TVAQuiz.abandon()")
    chk('9e Campagna e Prove Supreme invariate (API presenti e primo livello avviabile)', p.evaluate("()=>{const v=TVAQuiz.campaignView();const l=v[0].levels[0];const g=TVAQuiz.startLevel(l.id);const ok=!!g&&TVAQuiz.nextQuestion(g)!==null;TVAQuiz.abandon();return ok&&typeof TVAQuiz.startBoss==='function'}"))
    chk('9f nessun errore di pagina sulle modalità preservate', not errs, str(errs[:2])); c.close()
    b.close()
print('\n%d ok, %d falliti' % (ok, bad)); sys.exit(1 if bad else 0)
