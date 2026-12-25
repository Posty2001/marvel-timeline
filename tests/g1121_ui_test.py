"""G1.12.1 — Reclutamento intuitivo: UI con CSP reale (Chromium emulato, NON Safari/iPad reali). Server: python3 -m http.server 8124 dalla radice del repository. Uso: python3 tests/g1121_ui_test.py [cartella_catture]"""
import sys
from playwright.sync_api import sync_playwright
URL = 'http://127.0.0.1:8124/arcade/draft/tattico/g112.html'
res = []; SHOTS = sys.argv[1] if len(sys.argv) > 1 else None
def t(n, c, d=''):
    res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n, '' if c else d)
INIT = "localStorage.setItem('tva-g112-v1','{\"tut\":1,\"fast\":true,\"lvl\":\"agente\",\"scn\":\"asgard\",\"n\":%d}')"
def page(b, w, h, n=3):
    c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 700 else 1, has_touch=w < 1000); pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    pg.add_init_script(INIT % n); pg.goto(URL); pg.wait_for_selector('.opt'); pg.get_by_text('Scegli i combattenti').click(); pg.wait_for_selector('#sqp'); return pg, errs, c
def shot(pg, name):
    if SHOTS: pg.screenshot(path=f'{SHOTS}/{name}.png')
OVER = "document.documentElement.scrollWidth<=innerWidth+1"
OVERLAP = """([sel, kids]) => { const out = []; document.querySelectorAll(sel).forEach((root) => { const r = kids.map((k) => { const e = root.querySelector(k); return e ? [k, e.getBoundingClientRect()] : null; }).filter(Boolean);
  for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const a = r[i][1], b = r[j][1]; if (a.width && b.width && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) out.push(r[i][0] + '×' + r[j][0]); } }); return out; }"""
BUD = "(()=>{const m=document.querySelector('.sqs').textContent.match(/Budget (\\d+)\\/(\\d+)/);return m?[+m[1],+m[2]]:null})()"
def opencat(pg):
    if pg.locator('#catT[aria-expanded=false]').count(): pg.locator('#catT').click()
def inview(pg, sel):
    return pg.evaluate("(s)=>{const r=document.querySelector(s).getBoundingClientRect();return r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1}", sel)
with sync_playwright() as p:
    b = p.chromium.launch()
    for nm, w, h in (('SE320', 320, 568), ('iPhone390', 390, 844), ('Max430', 430, 932), ('iPadV', 820, 1180), ('iPadO', 1180, 820), ('desktop', 1440, 900), ('wide', 2560, 1440)):
        pg, errs, c = page(b, w, h); shot(pg, f'{nm}_1')
        t(f'{nm}: nessun overflow orizzontale', pg.evaluate(OVER))
        t(f'{nm}: i tre slot numerati e il budget sono visibili subito', pg.locator('.sl').count() == 3 and all(inview(pg, f'.sl[data-i="{i}"]') for i in range(3)) and pg.locator('.sqs').inner_text().startswith('Budget 0/13') and '3 posti liberi' in pg.locator('.sqs').inner_text(), pg.locator('.sqs').inner_text())
        t(f'{nm}: «Ordina e combatti» disattivo finché la squadra non è completa; barra nello schermo', pg.locator('#vi').is_disabled() and inview(pg, '.sq'))
        rc = pg.locator('.rcd'); t(f'{nm}: massimo tre consigli, ognuno con un motivo', 1 <= rc.count() <= 3 and all(len(x.strip()) > 12 for x in pg.locator('.rcd .why').all_inner_texts()), rc.count())
        t(f'{nm}: consigli leggibili (testo non tagliato, ≥ 44 px)', pg.evaluate("[...document.querySelectorAll('.rcd .why,.rcd b')].every(e=>e.scrollHeight<=e.clientHeight+1)") and pg.evaluate("[...document.querySelectorAll('.rcd .rcm,.rcd .inf,.au')].every(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.width>=44})"))
        t(f'{nm}: nessuna sovrapposizione in consigli e slot', pg.evaluate(OVERLAP, ['.rcd', ['.th', '.hd2', '.why', '.inf']]) == [] and pg.evaluate(OVERLAP, ['.sl', ['.n', '.x', '.th', '.nm', '.cc']]) == [])
        first = pg.locator('.rcd').first.get_attribute('data-id'); before = pg.locator('.rcd').evaluate_all("e=>e.map(x=>x.dataset.id).join()")
        pg.locator('.rcd .rcm').first.click(); pg.wait_for_selector('.sl.full')
        after = pg.locator('.rcd').evaluate_all("e=>e.map(x=>x.dataset.id).join()")
        t(f'{nm}: un solo tocco sceglie il combattente, i consigli si aggiornano', pg.locator('.sl.full').count() == 1 and first not in after and before != after, (before, after))
        t(f'{nm}: i consigli dopo la scelta citano il compagno scelto o il budget', any(('Sinergia' in x or 'Resiste' in x or 'Porta' in x or 'Valore' in x) for x in pg.locator('.rcd .why').all_inner_texts()))
        shot(pg, f'{nm}_2')
        # pannello squadra resta visibile scorrendo
        pg.evaluate("(()=>{const s=document.querySelector('.lft')&&getComputedStyle(document.querySelector('.lft')).display!=='contents'?document.querySelector('.lft'):document.querySelector('#rcs');s.scrollTo(0,9999)})()"); pg.wait_for_timeout(120)
        t(f'{nm}: scorrendo la pagina la squadra resta in vista', all(inview(pg, f'.sl[data-i="{i}"]') for i in range(3)) and inview(pg, '.sq'))
        pg.evaluate("(()=>{const s=document.querySelector('.lft')&&getComputedStyle(document.querySelector('.lft')).display!=='contents'?document.querySelector('.lft'):document.querySelector('#rcs');s.scrollTo(0,0)})()")
        # non selezionabile con motivo: Thor poi Knull
        opencat(pg); pg.wait_for_selector('.tl'); pg.locator('.tl[data-id=thor]').scroll_into_view_if_needed()
        if first != 'thor': pg.locator('.tl[data-id=thor]').click(); pg.wait_for_selector('.sl.full >> nth=1')
        kn = pg.locator('.tl[data-id=knull]'); kn.scroll_into_view_if_needed()
        t(f'{nm}: Knull non selezionabile mostra il motivo breve e quello completo', 'off' in kn.get_attribute('class') and kn.locator('.no').count() == 1 and 'non selezionabile' in kn.get_attribute('aria-label'), kn.get_attribute('aria-label'))
        n0 = pg.locator('.sl.full').count(); kn.click(); pg.wait_for_timeout(100)
        t(f'{nm}: toccando il non selezionabile non cambia nulla e spiega perché', pg.locator('.sl.full').count() == n0 and ('Costa' in pg.locator('#sr').inner_text() or 'riusciresti' in pg.locator('#sr').inner_text() or 'completa' in pg.locator('#sr').inner_text()), pg.locator('#sr').inner_text())
        t(f'{nm}: schede del catalogo senza sovrapposizioni', pg.evaluate(OVERLAP, ['.tl', ['.cs', '.nb', '.no', '.mn', '.ri', '.nm']]) == [], pg.evaluate(OVERLAP, ['.tl', ['.cs', '.nb', '.no', '.mn', '.ri', '.nm']]))
        shot(pg, f'{nm}_3catalogo')
        # filtri richiudibili
        pg.locator('#fltT').scroll_into_view_if_needed(); t(f'{nm}: filtri chiusi di default', pg.locator('#flt').count() == 0)
        pg.locator('#fltT').click(); pg.wait_for_selector('#flt'); ntot = pg.locator('.tl').count()
        pg.locator('.chip', has_text='Solo acquistabili').click(); n_on = pg.locator('.tl').count(); t(f'{nm}: «Solo acquistabili» nasconde i non selezionabili', n_on < ntot and pg.locator('.tl.off').count() == 0, (n_on, ntot))
        pg.locator('.chip', has_text='Solo acquistabili').click(); pg.locator('.chip', has_text='Dati avanzati').click(); t(f'{nm}: dati avanzati mostrati solo su richiesta', pg.locator('.tlx').count() == pg.locator('.tl').count() > 0)
        pg.locator('.chip', has_text='Dati avanzati').click(); pg.locator('.chip', has_text='Controllo').click(); nc = pg.locator('.tl').count(); t(f'{nm}: filtro per ruolo', 0 < nc < ntot, nc); pg.locator('.chip', has_text='Tutti').first.click()
        pg.locator('.chip', has_text='Forza').click(); names = pg.locator('.tl').evaluate_all("e=>e.map(x=>x.dataset.id)"); t(f'{nm}: ordinamento per forza (decrescente)', names[0] in ('doctor-strange', 'hulk', 'thanos'), names[:3])
        t(f'{nm}: i chip di filtro sono ≥ 44 px', pg.evaluate("[...document.querySelectorAll('.chip')].every(e=>e.getBoundingClientRect().height>=44)"))
        # scheda dettagli con azione
        pg.locator('.tl[data-id=deadpool] .ri').first.scroll_into_view_if_needed(); pg.locator('.tl[data-id=deadpool] .ri').first.click(); pg.wait_for_selector('.shx')
        txt = pg.locator('.shx').inner_text().lower(); t(f'{nm}: scheda dettagli: abilità, interazioni con la squadra e azione', 'mosse' in txt and 'con la tua squadra' in txt and pg.locator('.shx .btn.pri').count() == 1 and pg.locator('.shx .kv .m').count() == 5)
        pg.locator('.shx .btn.pri').click(); pg.wait_for_timeout(100); t(f'{nm}: «Aggiungi alla squadra» dalla scheda aggiunge e chiude', pg.locator('.shx').count() == 0 and pg.locator('.sl.full').count() == n0 + 1)
        t(f'{nm}: nessun errore JS/CSP', not errs, errs[:3]); c.close()
    # ---- flussi (iPhone 390)
    pg, errs, c = page(b, 390, 844)
    for k, lab in (('potenza', 'Potenza'), ('equilibrio', 'Equilibrio'), ('sinergie', 'Sinergie')):
        pg.locator('#rst').click() if pg.locator('#rst').is_enabled() else None
        pg.locator(f'.au[data-s={k}]').click(); pg.wait_for_selector('.sl.full >> nth=2'); bd = pg.evaluate(BUD)
        t(f'strategia {lab}: tre combattenti, budget ≤ 13', pg.locator('.sl.full').count() == 3 and bd[0] <= 13, bd)
        t(f'strategia {lab}: poi libero di modificare (togli uno → due slot pieni, auto di nuovo attivo)', (pg.locator('.sl.full .slb').first.click() or True) and pg.locator('.sl.full').count() == 2 and pg.locator(f'.au[data-s={k}]').is_enabled())
    pg.locator('#rst').click(); pg.locator('.rcd[data-id=hulk] .rcm').count() and pg.locator('.rcd[data-id=hulk] .rcm').click()
    if pg.locator('.sl.full').count() == 0: opencat(pg); pg.locator('.tl[data-id=hulk]').click()
    pg.locator('.au[data-s=sinergie]').click(); pg.wait_for_selector('.sl.full >> nth=2'); t('«Sinergie» conserva il combattente già scelto (Hulk resta 1°)', pg.locator('.sl[data-i="0"] .nm').inner_text() == 'Hulk' and 'Ragnarok' in pg.locator('.syn').inner_text(), pg.locator('.syn').inner_text())
    pg.locator('#rst').click(); pg.locator('.au[data-s=equilibrio]').click(); pg.wait_for_selector('.sl.full >> nth=2')
    ids0 = pg.evaluate("[...document.querySelectorAll('.sl.full .slb .nm')].map(e=>e.textContent)")
    pg.locator('#vi').click(); pg.wait_for_selector('#go'); shot(pg, 'iPhone390_ordine')
    ocs = pg.locator('.oc'); t('ordine: tre carte con numero, ruolo/costo e frecce', ocs.count() == 3 and pg.locator('.mvb').count() == 6 and all(x for x in pg.locator('.oc .sub').all_inner_texts()))
    t('ordine: la prima non sale e l’ultima non scende', pg.locator('.oc').nth(0).locator('.mvb[data-d=up]').is_disabled() and pg.locator('.oc').nth(2).locator('.mvb[data-d=down]').is_disabled())
    t('ordine: nessun overflow, nessuna sovrapposizione, bersagli ≥ 44 px, barra nello schermo', pg.evaluate(OVER) and pg.evaluate(OVERLAP, ['.oc', ['.n', '.th', '.tx', '.arr']]) == [] and pg.evaluate("[...document.querySelectorAll('.mvb,#go,#sgo')].every(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.width>=44})") and inview(pg, '.sq'))
    adv = pg.locator('#adv').inner_text(); first = pg.locator('.oc .tx b').first.inner_text(); t('ordine: la spiegazione dice chi apre e cosa succede quando uno cade', f'Apre {first}' in adv and 'entra il primo ancora in piedi' in adv and '20%' in adv, adv[:160])
    pg.locator('.oc').nth(0).locator('.mvb[data-d=down]').click(); pg.wait_for_selector('#adv'); now = pg.evaluate("[...document.querySelectorAll('.oc .tx b')].map(e=>e.textContent)")
    t('ordine: la freccia scambia le posizioni e la spiegazione si aggiorna', now[0] == ids0[1] and now[1] == ids0[0] and f'Apre {now[0]}' in pg.locator('#adv').inner_text(), (ids0, now))
    pg.locator('#sgo').click(); sug = pg.evaluate("[...document.querySelectorAll('.oc .tx b')].map(e=>e.textContent)"); t('ordine consigliato: applicato (permutazione degli stessi tre)', sorted(sug) == sorted(ids0), sug)
    want = pg.evaluate("[...document.querySelectorAll('.oc')].map(e=>e.dataset.id)")
    pg.locator('#go').click(); pg.wait_for_selector('.dock .mv'); real = pg.evaluate("window.TvaG112.S.M.teams[0].ids")
    t('battaglia: l’ordine di ingresso è quello deciso nella schermata ordine', real == want, (real, want)); t('battaglia: 5 mosse, nessun errore JS/CSP', pg.locator('.dock .mv').count() == 5 and not errs, errs[:3]); c.close()
    # ---- torna indietro dall'ordine conserva la squadra
    pg, errs, c = page(b, 390, 844); pg.locator('.au[data-s=potenza]').click(); pg.wait_for_selector('.sl.full >> nth=2'); a = pg.evaluate("[...document.querySelectorAll('.sl.full .nm')].map(e=>e.textContent)")
    pg.locator('#vi').click(); pg.wait_for_selector('#go'); pg.get_by_role('button', name='Indietro').click(); pg.wait_for_selector('#sqp'); t('indietro dall’ordine: la squadra è conservata', pg.evaluate("[...document.querySelectorAll('.sl.full .nm')].map(e=>e.textContent)") == a); c.close()
    # ---- duello 1c1
    pg, errs, c = page(b, 390, 844, 1); t('duello: un solo slot, nessuna composizione automatica, consigli per iniziare', pg.locator('.sl').count() == 1 and pg.locator('.au').count() == 0 and pg.locator('.rcd').count() == 3 and 'per iniziare' in pg.locator('#rec').inner_text().lower())
    pg.locator('.rcd .rcm').first.click(); pg.wait_for_selector('.sl.full'); t('duello: scelto → nessun consiglio, «Via» attivo', pg.locator('.rcd').count() == 0 and pg.locator('#vi').is_enabled() and pg.locator('#vi').inner_text() == 'Via')
    pg.locator('#vi').click(); pg.wait_for_selector('.dock .mv'); t('duello: parte direttamente (nessuna schermata d’ordine)', pg.locator('#go').count() == 0 and not errs, errs[:3]); c.close()
    b.close()
print('OK' if all(res) else 'FALLITI', sum(res), '/', len(res)); sys.exit(0 if all(res) else 1)
