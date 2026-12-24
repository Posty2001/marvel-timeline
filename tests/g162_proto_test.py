"""G1.6.2 — UI del prototipo tattico: barra delle cinque azioni compatta e sempre accessibile, dettagli alla selezione, modalità Standard/Assistita/Rapida, durata 4/6 round, esiti ai punti distinti dai KO. CSP reale (Chromium emulato, NON Safari/iPad reali).
Uso: python3 tests/g162_proto_test.py [http://127.0.0.1:8124/] [--shots DIR]"""
import sys, random
from playwright.sync_api import sync_playwright
base = next((a for a in sys.argv[1:] if a.startswith('http')), 'http://127.0.0.1:8124/'); URL = base + 'arcade/draft/tattico/index.html?m=libero&pilota=1'
shots = sys.argv[sys.argv.index('--shots') + 1] if '--shots' in sys.argv else None
ok = ko = 0
def t(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('PASS', n)
    else: ko += 1; print('FAIL', n, d)
VP = ((320, 568, 'mini'), (390, 844, 'phone'), (820, 1180, 'padV'), (1180, 820, 'padH'), (1440, 900, 'desk'), (2560, 1440, 'wide'))
def start(pg, mode=None, rounds=None):
    pg.goto(URL); pg.wait_for_selector('.pool .pc', timeout=8000)
    if rounds: pg.get_by_text('Duelli brevi · 4 round' if rounds == 4 else 'Duelli lunghi · 6 round').click()
    if mode: pg.locator('.chips .chip', has_text=mode).first.click()
    for name in ('Hulk', 'Doctor Doom', 'Spider-Man'): pg.locator('.pool .pc[aria-label^="%s"]' % name).first.click()
    pg.get_by_text('Conferma squadra').click(); pg.wait_for_selector('.ord .o', timeout=20000)
    for i in range(3): pg.locator('.ord .o').nth(i).click()
    pg.get_by_text('Inizia lo scontro').click(); pg.wait_for_selector('.acts .act', timeout=8000); pg.wait_for_timeout(250)
def play_out(pg, seed=3):
    pg.evaluate('window.__tattico.fast=true'); rnd = random.Random(seed); guard = 0
    while guard < 240:
        guard += 1; pg.wait_for_timeout(50)
        if pg.locator('text=Vedi l’esito').count(): pg.get_by_text('Vedi l’esito').click(); return True
        if pg.locator('text=Prossimo duello').count(): pg.get_by_text('Prossimo duello').click(); continue
        if pg.locator('.chb').count(): pg.locator('.chb').nth(rnd.randrange(pg.locator('.chb').count())).click(); continue
        en = pg.locator('.acts .act:not([disabled])')
        if en.count() and not pg.evaluate('window.__tattico.busy'):
            en.nth(rnd.randrange(en.count())).click()
            if pg.locator('.prev:not([hidden]) .pb .btn').count(): pg.locator('.prev .pb .btn').first.click()
    return False
with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, h, nm) in VP:
        c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'tmdb' not in m.text.lower() else None)
        pg.goto(URL); pg.wait_for_selector('.pool .pc', timeout=8000)
        ov = lambda: pg.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')
        chips = [x.strip() for x in pg.locator('.chips .chip').all_inner_texts()]
        t(nm + ' setup: durata 4/6 round e tre modalità di anteprima', all(x in chips for x in ('Duelli brevi · 4 round', 'Duelli lunghi · 6 round', 'Standard', 'Assistita', 'Rapida')), chips)
        t(nm + ' setup: predefiniti = 6 round, Standard', pg.locator('.chip[aria-pressed=true]', has_text='6 round').count() == 1 and pg.locator('.chip[aria-pressed=true]', has_text='Standard').count() == 1)
        start(pg)
        t(nm + ' round tracker a 6 passi', pg.locator('.cb i').count() == 6, pg.locator('.cb i').count())
        bar = pg.evaluate("(()=>{const a=document.querySelector('.acts').getBoundingClientRect();return {t:a.top,b:a.bottom,h:innerHeight,n:document.querySelectorAll('.acts .act').length}})()")
        t(nm + ' cinque azioni nella barra, interamente visibili senza scorrere', bar['n'] == 5 and bar['b'] <= bar['h'] + 1 and bar['t'] >= 0, bar)
        hh = pg.evaluate("[...document.querySelectorAll('.act')].map(e=>e.getBoundingClientRect().height)"); t(nm + ' azioni ≥44px di altezza', min(hh) >= 44, min(hh))
        ww = pg.evaluate("[...document.querySelectorAll('.act')].map(e=>e.getBoundingClientRect().width)"); t(nm + ' azioni ≥44px di larghezza', min(ww) >= 44, min(ww))
        t(nm + ' barra compatta: nessuna descrizione lunga nei pulsanti', all(len(x) < 40 for x in pg.evaluate("[...document.querySelectorAll('.act')].map(e=>e.textContent)")), pg.evaluate("[...document.querySelectorAll('.act')].map(e=>e.textContent)"))
        txt = pg.evaluate("[...document.querySelectorAll('.act')].map(e=>[e.scrollWidth>e.clientWidth+1,e.scrollHeight>e.clientHeight+1])"); t(nm + ' etichette non tagliate', not any(a or b2 for a, b2 in txt), txt)
        pg.evaluate('window.scrollTo(0, document.body.scrollHeight)'); pg.wait_for_timeout(120)
        bb = pg.evaluate("(()=>{const a=document.querySelector('.acts').getBoundingClientRect();return [a.top,a.bottom,innerHeight]})()"); t(nm + ' barra sempre raggiungibile dopo lo scorrimento della pagina', bb[1] <= bb[2] + 1 and bb[0] >= 0, bb)
        pg.evaluate('window.scrollTo(0,0)'); t(nm + ' nessun overflow orizzontale', ov() <= 1, ov())
        if shots: pg.screenshot(path='%s/g162_barra_%s.png' % (shots, nm))
        st0 = pg.evaluate('JSON.stringify(window.__tattico.M)')
        pg.locator('.act[data-a=assalto]').click(); pg.wait_for_selector('.prev:not([hidden]) .pb .btn', timeout=3000)
        t(nm + ' Standard: dettagli alla selezione (descrizione e costi), senza tabella', len(pg.locator('.prev .pd').inner_text()) > 20 and pg.locator('.prev .ptb').count() == 0)
        pb = pg.evaluate("(()=>{const p=document.querySelector('.prev').getBoundingClientRect(),a=document.querySelector('.acts').getBoundingClientRect();return [p.bottom,a.top,p.top,innerHeight]})()")
        t(nm + ' il pannello non copre la barra delle azioni', pb[0] <= pb[1] + 3 and pb[2] >= 0, pb)
        t(nm + ' stato invariato prima della conferma', pg.evaluate('JSON.stringify(window.__tattico.M)') == st0)
        pg.locator('.act[data-a=guardia]').click(); pg.wait_for_timeout(100)
        t(nm + ' cambiare azione sostituisce il pannello (nessuna conferma da annullare)', pg.locator('.prev:not([hidden]) .ph').inner_text().startswith('Guardia') and pg.locator('.act[aria-pressed=true]').count() == 1)
        if shots: pg.screenshot(path='%s/g162_dettaglio_%s.png' % (shots, nm))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100); t(nm + ' Esc annulla', pg.locator('.prev:not([hidden])').count() == 0)
        t(nm + ' nessun errore JS / violazione CSP', not errs, errs[:3]); c.close()
    # modalità Assistita
    for (w, h, nm) in ((390, 844, 'phone'), (1440, 900, 'desk')):
        c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        start(pg, 'Assistita')
        t(nm + ' Assistita: indicatore di valutazione su ogni azione disponibile', pg.locator('.act .rt').count() >= 4 and pg.locator('.act .rt.r-consigliata').count() == 1, pg.locator('.act .rt').count())
        t(nm + ' Assistita: aria-label con valutazione', 'valutazione' in (pg.locator('.act[data-a=assalto]').get_attribute('aria-label') or ''))
        pg.locator('.act[data-a=assalto]').click(); pg.wait_for_selector('.prev:not([hidden]) .ptb', timeout=3000)
        hd = pg.locator('.prev .ptb .ph0').inner_text().replace('\n', ' ').lower()
        t(nm + ' Assistita: tabella con Infliggi / Subisci / Cure e Note (riga propria su telefono)', all(x in hd for x in (('infliggi', 'subisci', 'cure') if w < 480 else ('infliggi', 'subisci', 'cure', 'note'))) and pg.locator('.prev .ptb .pr .nt').count() >= 1, hd)
        t(nm + ' Assistita: valutazione indicativa e righe di esito', 'Valutazione indicativa' in pg.locator('.prev .asst').inner_text() and pg.locator('.prev .ptb .pr').count() >= 4)
        pb = pg.evaluate("(()=>{const p=document.querySelector('.prev').getBoundingClientRect(),a=document.querySelector('.acts').getBoundingClientRect();return [p.bottom,a.top,p.top]})()"); t(nm + ' Assistita: pannello sopra la barra e dentro lo schermo', pb[0] <= pb[1] + 3 and pb[2] >= 0, pb)
        if shots: pg.screenshot(path='%s/g162_assistita_%s.png' % (shots, nm))
        t(nm + ' Assistita: partita completa fino all’esito', play_out(pg) and pg.locator('.res .big').count() == 1)
        t(nm + ' esito: duelli per KO distinti da quelli ai punti', 'chiusi ai punti' in pg.locator('.res .panel.sm .note').last.inner_text() and 'non KO' in pg.locator('.res .panel.sm .note').last.inner_text())
        if shots: pg.screenshot(path='%s/g162_esito_%s.png' % (shots, nm), full_page=True)
        t(nm + ' Assistita: nessun errore JS', not errs, errs[:3]); c.close()
    # modalità Rapida + 4 round
    c = b.new_context(viewport={'width': 390, 'height': 844}); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    start(pg, 'Rapida', 4)
    t('Rapida: round tracker a 4 passi', pg.locator('.cb i').count() == 4)
    r0 = pg.evaluate('window.__tattico.M.duel.round'); pg.locator('.act[data-a=assalto]').click(); pg.wait_for_timeout(2600)
    t('Rapida: un tocco gioca l’azione, nessuna anteprima', pg.locator('.prev:not([hidden])').count() == 0 and pg.evaluate('window.__tattico.M.duel.round') == r0 + 1 or pg.evaluate('window.__tattico.M.duel.done'))
    t('Rapida: partita completa a 4 round', play_out(pg, 11) and pg.locator('.res .big').count() == 1)
    t('Rapida: nessun errore JS', not errs, errs[:3]); c.close()
    c = b.new_context(viewport={'width': 390, 'height': 844}); pg = c.new_page(); pg.goto(URL); pg.wait_for_selector('.pool .pc')
    t('prototipo non scrive in localStorage', pg.evaluate('localStorage.length') == 0, pg.evaluate('JSON.stringify(Object.keys(localStorage))')); c.close(); b.close()
print('TOTALE', ok + ko, 'test,', ok, 'PASS,', ko, 'FAIL'); sys.exit(1 if ko else 0)
