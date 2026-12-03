#!/usr/bin/env python3
"""M4 «Stagioni» — integrazione nel browser (Chromium EMULATO, non Safari/iPad reali) su profili SINTETICI in contesti isolati:
scheda «Stagione» (anello, percorso dei dieci sigilli, contatore Rapporti, storico), riconoscimento di progressi autentici, celebrazione che non assegna nulla,
persistenza dopo ricarica, esportazione/importazione del profilo, iPad a due colonne, nessun overflow, bersagli >= 44 px, nessun errore di pagina.
Uso: python3 tests/m4_ui_test.py [--shots DIR]"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
g = {'__file__': os.path.join(os.path.dirname(os.path.abspath(__file__)), 'm3_ui_test.py'), '__name__': 'm3'}
exec(open(g['__file__']).read().split("with sync_playwright() as pw:")[0], g)
mk, led, xp2, chk, P, shot, overflow = [g[k] for k in ('mk', 'led', 'xp2', 'chk', 'P', 'shot', 'overflow')]
sync_playwright = g['sync_playwright']
def ledger(n_sost, extra=None):
    ric = {}
    for i in range(n_sost): ric['sost-2026-W%02d-s%d' % (30 + i % 20, i)] = {'xp': 0, 'd': '2026-10-%02d' % (1 + i % 28), 'ts': 1790000000000 + i, 'src': 'v2'}
    for k, v in (extra or {}).items(): ric[k] = v
    return {P + 'missioni-v2': json.dumps({'v': 1, 'ric': ric, 'days': {}, 'weeks': {}, 'cons': {}, 'clock': {'last': 0, 'tz': 0}})}
def apri(p):
    p.evaluate("window.tvaM2.apri('stag')"); p.wait_for_selector('.sg-root', timeout=15000); p.wait_for_timeout(900)
def piccoli(p): return p.evaluate("()=>[...document.querySelectorAll('.sg-root button, #cenPan-missioni .cen-stab')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&r.height<43.5}).length")
with sync_playwright() as pw:
    # 1. profilo vuoto
    b, c, p = mk(pw, {})
    tabs = p.evaluate("()=>{window.tvaM2.apri('oggi');return [...document.querySelectorAll('#cenPan-missioni .cen-stab')].map(e=>e.textContent.trim())}")
    chk('barra: Oggi, Campagne, Stagione, Evoluzione (ordine finale M5)', tabs == ['Oggi', 'Campagne', 'Stagione', 'Evoluzione'], tabs)
    apri(p)
    chk('vuoto: Stagione 01, 0/10, nessuna Stagione conclusa, nessun XP', p.evaluate("()=>document.querySelector('.sg-ringc b').textContent=='01'&&document.querySelector('.sg-ringc span').textContent=='0/10'&&document.body.innerText.includes('Nessuna Stagione ancora conclusa')") and xp2(p) == 0)
    chk('vuoto: dieci nodi nel percorso', p.locator('.sg-node').count() == 10)
    chk('vuoto: nessun overflow orizzontale (iPhone)', overflow(p) <= 0, overflow(p)); chk('vuoto: bersagli >= 44 px', piccoli(p) == 0, piccoli(p))
    shot(p, 'iphone_stagione_vuota'); chk('nessun errore di pagina (vuoto)', not p.errs, p.errs); b.close()
    # 2. a metà Stagione (4 sigilli autentici) — persistenza dopo ricarica
    b, c, p = mk(pw, ledger(4)); apri(p)
    chk('4 sigilli: anello 4/10 e quattro nodi ottenuti', p.evaluate("()=>document.querySelector('.sg-ringc span').textContent=='4/10'") and p.locator('.sg-node.got').count() == 4, p.locator('.sg-node.got').count())
    chk('percorso: un solo nodo «prossimo»', p.locator('.sg-node.next').count() == 1)
    x0 = xp2(p); shot(p, 'iphone_stagione_meta'); p.reload(); g['pronto'](p); p.evaluate(g['ENTER']); p.wait_for_timeout(2500); apri(p)
    chk('persistenza dopo ricarica: 4/10 e XP invariato', p.evaluate("()=>document.querySelector('.sg-ringc span').textContent=='4/10'") and xp2(p) == x0, (x0, xp2(p)))
    chk('nessun errore di pagina (metà)', not p.errs, p.errs); b.close()
    # 3. Stagione conclusa (12 autentici): +500 una sola volta, storico, riconoscimento al primo avvio
    b, c, p = mk(pw, ledger(12)); apri(p)
    ric = led(p)['ric']; st1 = [k for k in ric if k.startswith('stg-')]
    chk('12 sigilli autentici: una Stagione (+500 XP) e 2/10 nella successiva', st1 == ['stg-1'] and ric['stg-1']['xp'] == 500 and p.evaluate("()=>document.querySelector('.sg-ringc span').textContent=='2/10'"), (st1, ric.get('stg-1')))
    chk('storico: Stagione 01 elencata', p.evaluate("()=>document.querySelector('.sg-hist li b').textContent.startsWith('Stagione 01')"))
    p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(600); p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(600); p.reload(); g['pronto'](p); p.evaluate(g['ENTER']); p.wait_for_timeout(2500)
    ric = led(p)['ric']; chk('ricariche e tick ripetuti: nessun doppio +500', [k for k in ric if k.startswith('stg-')] == ['stg-1'] and sum((e.get('xp') or 0) for k, e in ric.items() if k.startswith('stg-')) == 500)
    shot(p, 'iphone_stagione_storico'); apri(p); shot(p, 'iphone_stagione_conclusa')
    # celebrazione: non assegna nulla
    r0 = json.dumps(led(p), sort_keys=True)
    p.evaluate("window.tvaStagUI.celebra({tipo:'stagione',n:7,nome:window.tvaStag.NOMI[(7-1)%6],xp:500,retro:false})"); p.wait_for_timeout(3500); shot(p, 'iphone_stagione_celebrazione')
    chk('celebrazione: bande, anello e XP presenti', p.evaluate("()=>!!document.querySelector('.sg-fin .sg-bar.t')&&!!document.querySelector('.sg-fin svg.sg-ring.got')&&document.querySelector('.sg-fxp b').textContent.startsWith('+')"))
    chk('celebrazione contenuta nello schermo', p.evaluate("()=>{const r=document.querySelector('.sg-fin-in').getBoundingClientRect();return r.width<=window.innerWidth+1}"))
    p.evaluate("document.querySelector('.sg-fin .sg-btn:last-child').click()"); p.wait_for_timeout(400)
    chk('celebrazione: nessuna ricompensa assegnata (registro invariato)', json.dumps(led(p), sort_keys=True) == r0)
    # esportazione / importazione del profilo: il registro v2 viaggia nel profilo
    exp = p.evaluate("()=>{try{const e=window.tvaProfile&&window.tvaProfile.export?window.tvaProfile.export():null;return e?JSON.stringify(e):null}catch(x){return null}}")
    if exp: chk('esportazione: il registro Stagioni è nel profilo (missioniV2)', 'stg-1' in exp, exp[:120])
    else: print('INFO esportazione programmatica non esposta: coperta da m0_ui_test (profilo esteso con missioniV2)')
    chk('nessun errore di pagina (conclusa)', not p.errs, p.errs); b.close()
    # 4. iPad a due colonne
    for nome, vw in (('ipad', (820, 1180)), ('ipad_orizz', (1180, 820))):
        b, c, p = mk(pw, ledger(14), vw, True); apri(p)
        chk(nome + ': due colonne', p.evaluate("()=>{const r=document.querySelector('.sg-root');return getComputedStyle(r).display==='grid'}"))
        chk(nome + ': nessun overflow orizzontale', overflow(p) <= 0, overflow(p)); chk(nome + ': bersagli >= 44 px', piccoli(p) == 0, piccoli(p)); shot(p, nome + '_stagione')
        chk(nome + ': nessun errore di pagina', not p.errs, p.errs); b.close()
    # 5. reduced-motion
    b = pw.chromium.launch(); cx = b.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce', bypass_csp=True); cx.add_init_script(g['seed'](ledger(3))); pg = cx.new_page(); pg.goto(URL := g['URL']); g['pronto'](pg); pg.evaluate(g['ENTER']); pg.wait_for_timeout(3000)
    pg.evaluate("window.tvaStagUI.celebra({tipo:'stagione',n:1,nome:'x',xp:500})"); pg.wait_for_timeout(500)
    chk('reduced-motion: celebrazione visibile e senza bande/animazioni infinite', pg.evaluate("()=>{const f=document.querySelector('.sg-fin');return getComputedStyle(f).animationName==='none'&&getComputedStyle(document.querySelector('.sg-rays')).animationName==='none'}")); b.close()
    # 6. M4.1 — sistema unico: trasferimento, nessun nuovo +500 classico, card Home, titoli in Tessera
    BK, FEST, TIT = 'marvel-ultimate-timeline-missioni-xp-bonus', 'marvel-ultimate-timeline-stagione-festeggiata', 'marvel-ultimate-timeline-titoli-stagione'
    def classico(n, fest, tratto_wk='2026-W44'):
        ric = ['2026-W%02d-tematica-c%d' % (10 + i % 30, i) for i in range(n - 3)] + ['%s-settimanale' % tratto_wk, '%s-tematica-x' % tratto_wk, '%s-saga-y' % tratto_wk]
        return {P + 'missioni-xp-bonus': json.dumps({'totale': 7000, 'ricompensate': ric}), P + 'stagione-festeggiata': str(fest), P + 'titoli-stagione': json.dumps(['Custode delle Incursioni', 'Cacciatore di Varianti Kang'])}
    it = classico(23, 2); b, c, p = mk(pw, it); p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(900)
    L = led(p); cons = L.get('cons', {}); eredi = [k for k in cons if k.startswith('sge:')]
    chk('M4.1 trasferimento: 3 sigilli ereditati, una sola unificazione', len(eredi) == 3 and 'sgu:1' in cons, (eredi, 'sgu:1' in cons))
    bank0 = json.loads(p.evaluate("k=>localStorage.getItem(k)", P + 'missioni-xp-bonus'))
    chk('M4.1 storico classico intatto: XP, elenco, Stagioni festeggiate e titoli invariati', bank0['totale'] == 7000 and len(bank0['ricompensate']) == 23 and p.evaluate("k=>localStorage.getItem(k)", P + 'stagione-festeggiata') == '2' and len(json.loads(p.evaluate("k=>localStorage.getItem(k)", P + 'titoli-stagione'))) == 2)
    chk('M4.1 la sola migrazione non crea XP né Stagioni v2', xp2(p) == 0 and not [k for k in L['ric'] if k.startswith('stg-')])
    apri(p); chk('M4.1 scheda: 3/10 e nota sui sigilli ereditati', p.evaluate("()=>document.querySelector('.sg-ringc span').textContent=='3/10'&&document.body.innerText.includes('sigilli ereditati')"))
    p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(500); cons2 = led(p)['cons']
    chk('M4.1 idempotente: nessun nuovo marcatore', sorted(k for k in cons2 if k.startswith(('sge:', 'sgs:'))) == sorted(k for k in cons if k.startswith(('sge:', 'sgs:'))))
    # la Stagione classica NON assegna più: 7 nuove missioni classiche in settimane successive portano il registro classico a 30 (classica idx 3 > festeggiate 2)
    bank0['ricompensate'] += ['2099-W01-tematica-n%d' % i for i in range(7)]; bank0['totale'] += 0
    p.evaluate("([k,v])=>localStorage.setItem(k,v)", [P + 'missioni-xp-bonus', json.dumps(bank0)]); p.reload(); g['pronto'](p); p.evaluate(g['ENTER']); p.wait_for_timeout(3500)
    chk('M4.1 nessun nuovo +500 classico: totale classico e festeggiate invariati', json.loads(p.evaluate("k=>localStorage.getItem(k)", P + 'missioni-xp-bonus'))['totale'] == 7000 and p.evaluate("k=>localStorage.getItem(k)", P + 'stagione-festeggiata') == '2')
    chk('M4.1 card Home = Stagione v2', p.evaluate("()=>document.getElementById('stagioneTvaNum').textContent.startsWith('STAGIONE 01')&&document.getElementById('stagioneTvaFrac').textContent=='3/10'"), p.evaluate("()=>document.getElementById('stagioneTvaFrac').textContent"))
    chk('M4.1 nessun errore di pagina (unificazione)', not p.errs, p.errs); b.close()
    # prima dell'unificazione (Stagione classica matura ma non assegnata) il blocco classico premia ancora una volta
    b, c, p = mk(pw, classico(23, 1)); p.wait_for_timeout(2500); p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(600)
    chk('M4.1 Stagione classica matura: la unificazione attende', 'sgu:1' not in led(p).get('cons', {}))
    p.evaluate("window.marvelUpdateMissioni()"); p.wait_for_timeout(800); p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(800)
    chk('M4.1 dopo l\'assegnazione classica avviene la unificazione (3 ereditati)', 'sgu:1' in led(p).get('cons', {}) and len([k for k in led(p)['cons'] if k.startswith('sge:')]) == 3)
    chk('M4.1 Stagione classica già maturata: assegnata dal blocco classico (nulla perso), poi unificazione', p.evaluate("k=>localStorage.getItem(k)", P + 'stagione-festeggiata') == '2' and json.loads(p.evaluate("k=>localStorage.getItem(k)", P + 'missioni-xp-bonus'))['totale'] == 7500, (p.evaluate("k=>localStorage.getItem(k)", P + 'stagione-festeggiata'), json.loads(p.evaluate("k=>localStorage.getItem(k)", P + 'missioni-xp-bonus'))['totale'])); b.close()
    # titoli di prestigio in Tessera
    b, c, p = mk(pw, ledger(10)); p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(800)
    chk('M4.1 titolo «Veterano delle Incursioni» sbloccato dalla prima Stagione; gli altri bloccati', p.evaluate("()=>window.tvaCampGuard.locked('titolo','titolo-veterano-delle-incursioni')===false&&['titolo-custode-delle-stagioni','titolo-signore-delle-linee-temporali','titolo-eterno-del-multiverso'].every(x=>window.tvaCampGuard.locked('titolo',x)===true)"))
    chk('M4.1 il titolo è nel catalogo ricompense e risulta sbloccato', p.evaluate("()=>{try{return window.tvaRewards.isUnlocked('titolo-veterano-delle-incursioni')===true&&window.tvaRewards.isUnlocked('titolo-eterno-del-multiverso')===false}catch(e){return null}}"))
    apri(p); chk('M4.1 scheda: quattro titoli, uno ottenuto, nessun XP promesso', p.locator('.sg-tit li').count() == 4 and p.locator('.sg-tit li.got').count() == 1 and p.evaluate("()=>document.body.innerText.includes('nessun XP aggiuntivo')"))
    san = p.evaluate("""()=>{const K={rewards:'r',identity:'i',tesseraStyle:'s',tesseraV2:'v'};const sc={r:JSON.stringify({v:1,u:{'titolo-eterno-del-multiverso':'2026-12-01','titolo-veterano-delle-incursioni':'2026-12-01'}}),i:'{}',s:'{}',v:'{}'};const t=window.tvaCampGuard.sanitizeProfile(sc,K);return {t,r:sc.r}}""")
    chk('M4.1 import/sync: titolo non guadagnato rimosso, quello guadagnato conservato', 'eterno' not in san['r'] and 'veterano' in san['r'], san)
    shot(p, 'iphone_stagione_titoli'); chk('M4.1 nessun errore di pagina (titoli)', not p.errs, p.errs); b.close()
print('%d superati, %d falliti' % (g['ok'], g['bad'])); sys.exit(1 if g['bad'] else 0)
