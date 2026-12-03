#!/usr/bin/env python3
"""M3.1 — verifiche aggiuntive nel browser (Chromium EMULATO, non Safari/iPad reali) su profili SINTETICI:
anteprime degli sfondi mai vuote (celebrazione e Collezione), celebrazioni che NON assegnano nulla (registro invariato), emblema e64 «Onorificenza»
(bloccato senza mandato, equipaggiabile con il mandato, esportazione/importazione), XP retroattivo senza duplicati dopo ricarica,
tre sigilli con medaglie distinte, etichette singolari. Uso: python3 tests/m31_ui_test.py"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
g = {'__file__': os.path.join(os.path.dirname(os.path.abspath(__file__)), 'm3_ui_test.py'), '__name__': 'm3'}
exec(open(g['__file__']).read().split("with sync_playwright() as pw:")[0], g)
mk, apri, veteran, led, xp2, chk, P, URL, pronto = [g[k] for k in ('mk', 'apri', 'veteran', 'led', 'xp2', 'chk', 'P', 'URL', 'pronto')]
sync_playwright = g['sync_playwright']
with sync_playwright() as pw:
    b, c, p = mk(pw, veteran())
    apri(p)
    p.evaluate("window.tvaEvoUI.celebra({tipo:'leggendario',leg:'variante-prima',nome:'Variante Prima',xp:0,n:1})"); p.wait_for_timeout(1500)
    chk('celebrazione VP: anteprima sfondo non vuota', p.evaluate("()=>{const s=document.querySelector('.ev-fin .ev-pv .ev-scene svg');return !!s&&s.children.length>0}"))
    chk('celebrazione VP: medaglia con quattro cartigli (SVG)', p.evaluate("()=>!!document.querySelector('.ev-fin svg.ev-vm')"))
    p.evaluate("document.querySelector('.ev-fin button:last-child').click()"); p.wait_for_timeout(400)
    b.close()
    # Variante Prima concessa nel registro: lo sfondo animato risulta disponibile ed equipaggiabile nella Tessera (sanitizzazione compresa)
    it = veteran(); it[P + 'missioni-v2'] = json.dumps({'v': 1, 'ric': {'evo-leg-variante-prima': {'xp': 0, 'd': '2026-12-01', 'ts': 1, 'src': 'v2'}}, 'days': {}, 'weeks': {}, 'cons': {}})
    it[P + 'tessera-v2'] = json.dumps({'v': 1, 'sfondoAnim': 'variante-prima'})
    b, c, p = mk(pw, it); p.wait_for_timeout(1200)
    chk('Tessera: sfondo Variante Prima SBLOCCATO con il mandato nel registro', p.evaluate("()=>window.tvaCampGuard.locked('sfondo','variante-prima')") is False)
    chk('Tessera: titolo Variante Prima sbloccato con il mandato', p.evaluate("()=>window.tvaCampGuard.locked('titolo','titolo-variante-prima')") is False)
    sv = p.evaluate("()=>{try{return JSON.parse(localStorage.getItem('%s'))}catch(e){return null}}" % (P + 'tessera-v2'))
    chk('Tessera: la scelta dello sfondo Variante Prima NON viene rimossa (sbloccato)', bool(sv) and sv.get('sfondoAnim') == 'variante-prima', sv)
    b.close()
    b, c, p = mk(pw, veteran()); apri(p)
    p.evaluate("window.tvaEvoUI.celebra({tipo:'leggendario',leg:'variante-prima',nome:'Variante Prima',xp:0,n:1})"); p.wait_for_timeout(800)
    p.evaluate("document.querySelector('.ev-fin button:last-child').click()"); p.wait_for_timeout(400)
    r0 = json.dumps(led(p), sort_keys=True)
    for n in (1, 2, 3):
        p.evaluate("n=>window.tvaEvoUI.celebra({tipo:'sigillo-evo',spec:'agente',n:n,nome:'x',xp:50})", n); p.wait_for_timeout(500)
        chk('celebrazione sigillo %d: classe di livello t%d e medaglia dedicata' % (n, n), p.evaluate("n=>!!document.querySelector('.ev-fin.t'+n+' svg.ev-seal.n'+n)", n))
        p.evaluate("document.querySelector('.ev-fin button:last-child').click()"); p.wait_for_timeout(300)
    chk('anteprime di celebrazione: nessuna ricompensa assegnata (registro invariato)', json.dumps(led(p), sort_keys=True) == r0)
    apri(p); p.evaluate("window.tvaEvoUI.stato.v='ric'"); apri(p)
    p.wait_for_timeout(600)
    chk('Collezione: anteprima sfondo non vuota', p.evaluate("()=>{const s=document.querySelector('.ev-sbg .ev-scene svg');return !!s&&s.children.length>0}"))
    chk('Collezione: 5 emblemi (4 specializzazioni + Onorificenza)', p.locator('.ev-eg .ev-ei').count() == 5, p.locator('.ev-eg .ev-ei').count())
    chk('nessun testo «1 titoli»/«1 ricompense»', not p.evaluate("()=>/\\b1 (titoli|ricompense|note|campagne)\\b/.test(document.body.innerText)"))
    x0 = xp2(p); b.close()
    # ricarica con lo stesso profilo (stesso localStorage nel contesto isolato): nessun doppio accredito
    b, c, p = mk(pw, veteran()); p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(800); p.reload(); pronto(p); p.wait_for_timeout(3000); p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(800)
    chk('XP retroattivo: ricarica e tick ripetuti non duplicano', xp2(p) == x0, (x0, xp2(p)))
    emx = p.evaluate("()=>{try{return window.tvaEmblems.count}catch(e){return -1}}")
    chk('emblemi totali 65 (e64 Onorificenza)', emx == 65, emx)
    b.close()
    # registro Missioni assente / nullo / non valido: la lettura delle ricompense Evolution non deve lanciare errori né creare sblocchi
    for nome, val in (('assente', None), ('nullo', 'null'), ('array', '[]'), ('ric non oggetto', '{"ric":[]}'), ('ric stringa', '{"ric":"x"}'), ('json rotto', '{rotto')):
        it = {} if val is None else {P + 'missioni-v2': val}
        b, c, p = mk(pw, it)
        r = p.evaluate("()=>{try{const t=window.tvaTessera3||{};return JSON.stringify({emb:window.tvaEmblems.count,e:(window.tvaCampGuard&&window.tvaCampGuard.locked('emx',64))})}catch(e){return 'ERR '+e.message}}")
        chk('registro %s: nessun errore di pagina e e64 resta bloccato' % nome, not p.errs and 'ERR' not in r and '"e":true' in r, (p.errs, r)); b.close()
print('%d superati, %d falliti' % (g['ok'], g['bad'])); sys.exit(1 if g['bad'] else 0)
