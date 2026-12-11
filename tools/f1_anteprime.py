#!/usr/bin/env python3
"""Anteprime F1 (Chromium EMULATO, rete SIMULATA, dati sintetici). Uso: python3 tools/f1_anteprime.py <cartella>"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tests'))
from t2_common import URL
from playwright.sync_api import sync_playwright
out = sys.argv[1]; os.makedirs(out, exist_ok=True); base = os.path.dirname(URL)
FAKE = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tests', 'f1_ui_test.py')).read().split('FAKE = r"""')[1].split('"""')[0]
# Nexus attivo sintetico: sostituisce watchPairs/watchNexus
FAKE += r"""
(function(W){var N=W.tvaF3Net.nexus;var mode=W.__f3mode={m:W.__f3pre||'none'};
N.watchPairs=function(u,cb){setTimeout(function(){cb(mode.m==='none'?[]:[{pid:'n0123456789ab',ts:1}]);},0);return function(){};};
N.watchNexus=function(pid,uid,cb){setTimeout(function(){var me=uid;var meta={createdBy:me,state:mode.m==='closed'?'closed':'active',rev:3,partner:mode.m==='solo'?'':'u2'};
 cb({uid:me,meta:meta,join:mode.m==='solo'?{u9:{h:'c'.repeat(64),ts:Date.now()-60000}}:{},block:{},reactivate:mode.m==='closed'?{u2:3}:{},
 cards:(mode.m==='active'||mode.m.indexOf('rev-')===0)?{u2:{n:'Mara Vance',av:'x3',rev:1,ti:'Custode del Tempo',tid:'VAR-204117',mo:'Il tempo è una scelta.',rk:'Agente',lv:12,xp:2840,se:'Stagioni concluse 2 · 21 sigilli · Cronista del Tempo 3/3',ve:'Critico · Emblema Ragno · Esploratore',bd:'6/14 · Critico, Esploratore, Archivista',pe:'Tema Cosmic · Cornice Oro · Sfondo Orologio spezzato'},u1:{n:'Franco',av:'x1',rev:1,xp:2840}}:{},errors:[]});},0);return function(){};};
N.publishCard=N.removeCard=function(){var m=mode.m;if(m==='rev-local')return new Promise(function(){});if(m==='rev-attesa')return Promise.reject(Object.assign(new Error('t'),{code:'f3/timeout'}));return Promise.resolve();};
})(window);
"""
def run(b, vp, theme, pre_mode, steps, consent=False):
    c = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, service_workers='block'); p = c.new_page()
    c.add_init_script("window.__f3pre='%s';localStorage.setItem('marvel-ultimate-timeline-tessera-v2',JSON.stringify({v:1,privacy:{carta:'a',identita:'a',rango:'a',titolo:'a',preferiti:'a',statistiche:'a',emblemi:'a',vetrina:'a'}}));localStorage.setItem('marvel-ultimate-timeline-user-name','Franco')" % pre_mode)
    p.route('**/friends3/net.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=FAKE))
    p.goto(base + '/index.html'); p.wait_for_timeout(2200)
    p.evaluate("()=>{journeyStarted.checked=true;homeHubExited.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}"); p.wait_for_timeout(600)
    p.evaluate("localStorage.setItem('marvel-ultimate-timeline-friends3-nexus-v1',JSON.stringify({v:1,theme:'%s'%s}))" % (theme, ",consent:{n0123456789ab:{minimal:true,fields:{xp:true},rev:1}}" if consent else ""))
    p.evaluate("window.tvaF3.open()"); p.wait_for_selector('#f3Root .app'); p.wait_for_timeout(500)
    steps(p); c.close()
HIDE = """()=>{Array.prototype.forEach.call(document.body.children,function(e){if(e.id!=='f3Root'&&e.tagName!=='SCRIPT'&&e.tagName!=='STYLE'){e.style.setProperty('display','none','important')}});window.scrollTo(0,0)}"""
def nonblank(f):
    from PIL import Image
    px = Image.open(f).convert('L').resize((40, 40)).tobytes(); return max(px) - min(px) > 12
def shot(p, n):
    # la pagina sotto è alta ~25.000 px: Chromium può restituire un frame vuoto; si nasconde il resto dell'app e si ripete se l'immagine è vuota
    p.evaluate(HIDE); p.wait_for_timeout(600); p.evaluate("()=>{window.scrollTo(0,0);document.querySelectorAll('#f3Root *').forEach(function(e){if(e.scrollTop)e.scrollTop=0})}"); p.wait_for_timeout(200)
    for i in range(4):
        p.screenshot(path=n)
        if nonblank(n): return
        p.wait_for_timeout(500)
    raise SystemExit('ANTEPRIMA VUOTA: ' + n)
def login(p):
    p.fill('#f3e', 'ok@b.it'); p.fill('#f3p', 'password1'); p.click('#f3Root .btn.p.w'); p.wait_for_timeout(1200)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for dev, vp in (('iphone', (390, 844)), ('ipad-verticale', (820, 1180)), ('ipad-orizzontale', (1180, 820))):
        for th in ('dark', 'light'):
            pre = os.path.join(out, '%s_%s_' % (dev, th))
            def s1(p):
                shot(p, pre + '1_accesso.png')
                p.click('#f3Root .tabs2 button:nth-child(2)'); p.wait_for_timeout(300); shot(p, pre + '2_registrazione.png')
                p.fill('#f3e', 'a@b.it'); p.fill('#f3p', 'password1'); p.fill('#f3p2', 'password1'); p.click('#f3Root .btn.p.w'); p.wait_for_timeout(700); shot(p, pre + '3_verifica.png')
                p.click('#f3Root .btn.p.w'); p.wait_for_timeout(800); shot(p, pre + '4_nessun_nexus.png')
                p.click('#f3Root .btn.w:has-text("Ho un invito")'); p.wait_for_timeout(400); shot(p, pre + '5_accetta_invito.png')
            run(b, vp, th, 'none', s1)
            run(b, vp, th, 'solo', lambda p: (login(p), shot(p, pre + '6_invito_richiesta.png')))
            def s7(p):
                login(p); shot(p, pre + '7_legame_attivo.png')
                p.click('#f3Root .nav a:has-text("Tessere")'); p.wait_for_timeout(2500)
                def tg(l): p.click('#f3Root .fld:has(b:text-is("%s")) .tg' % l); p.wait_for_timeout(250)
                tg('Nome agente e avatar')
                for l in ('XP totali', 'Vetrina (6 slot)', 'Badge e trofei', 'Personalizzazioni estetiche'):
                    try: tg(l)
                    except Exception: pass
                shot(p, pre + '8_tessere_condivisione.png')
            run(b, vp, th, 'active', s7)
            for md, nm in (('rev-local', '10_revoca_locale'), ('rev-attesa', '11_revoca_in_attesa'), ('rev-ok', '12_revoca_confermata')):
                def sr(p, nm=nm):
                    login(p); p.click('#f3Root .nav a:has-text("Tessere")'); p.wait_for_timeout(2200)
                    p.click('#f3Root .fld:has(b:text-is("XP totali")) .tg'); p.wait_for_timeout(900); shot(p, pre + nm + '.png')
                run(b, vp, th, md, sr, True)
            run(b, vp, th, 'closed', lambda p: (login(p), shot(p, pre + '9_chiuso_riattivazione.png')))
    b.close()
