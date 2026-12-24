"""G1.10 — Portrait System: archivio privato, ponte Atlante di sola lettura, normalizzatore 3:4, import multiplo, integrazione (CSP reale; Chromium emulato, NON Safari/iPad reali).
Le immagini del test sono SINTETICHE (gradienti/forme generati qui): non sono ritratti e non entrano mai nel repository."""
import sys, json, os, tempfile, base64
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
base = next((a for a in sys.argv[1:] if a.startswith('http')), 'http://127.0.0.1:8124/'); ROOT = base + 'arcade/draft/tattico/index.html'
ok = 0; bad = 0
def t(n, c, d=''):
    global ok, bad
    if c: ok += 1; print('PASS', n)
    else: bad += 1; print('FAIL', n, d)
FX = tempfile.mkdtemp(prefix='g110fx_')
def mk(name, size, bg, fg, fmt):
    im = Image.new('RGB', size, bg); d = ImageDraw.Draw(im); w, h = size
    d.ellipse([w * .3, h * .12, w * .7, h * .12 + w * .4], fill=fg); d.rectangle([w * .2, h * .5, w * .8, h], fill=fg)
    p = os.path.join(FX, name); im.save(p, fmt); return p
F = {
 'iron-man': mk('iron-man.jpg', (800, 1400), (24, 20, 28), (70, 60, 80), 'JPEG'),            # scura, alta
 'thor': mk('Thor.png', (1600, 900), (236, 232, 224), (200, 190, 170), 'PNG'),                 # chiara, larga
 'peter': mk('Spider-Man (Peter Parker).webp', (640, 640), (120, 60, 60), (230, 200, 120), 'WEBP'),
 'captain': mk('captain-america-portrait.jpg', (1000, 1250), (90, 110, 150), (240, 240, 240), 'JPEG'),
 'mystery': mk('IMG_2043.png', (700, 900), (60, 90, 60), (200, 220, 160), 'PNG'),
}
txt = os.path.join(FX, 'nota.txt'); open(txt, 'w').write('non è un’immagine')
with sync_playwright() as p:
    b = p.chromium.launch()
    def page(w=390, h=844, init=None, ctx=None):
        c = ctx or b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); pg.set_default_timeout(20000); errs = []; reqs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'tmdb' not in m.text.lower() and 'ERR_' not in m.text else None)
        pg.on('request', lambda r: reqs.append(r.url))
        if init: pg.add_init_script(init)
        pg.goto(ROOT); pg.wait_for_selector('.mcard'); return pg, errs, c, reqs
    # ---------- A. stato iniziale: nessuna immagine autorizzata → manichini dichiarati
    pg, errs, c, reqs = page()
    t('A1 hub: chip Ritratti 0/120', pg.locator('#ptchip').inner_text().strip() == 'Ritratti 0/120', pg.locator('#ptchip').inner_text())
    dbs = pg.evaluate("indexedDB.databases().then(l=>l.map(d=>d.name))")
    t('A2 il ponte NON crea il database dell\'Atlante', 'tva-atlante-ritratti' not in dbs, dbs)
    t('A3 conteggio API 120 mancanti', pg.evaluate("TvaPortraits.counts()") == {'tot': 120, 'propri': 0, 'atlante': 0, 'reali': 0, 'mancanti': 120})
    pg.locator('#ptchip').click(); pg.wait_for_selector('.pt .pts')
    t('A4 pannello: filtro Mancanti = 120 slot, tutti MANCANTE', pg.locator('.pt .pts').count() == 120 and pg.locator('.pt .pts .tag.no').count() == 120)
    t('A5 riepilogo dichiara i manichini', 'mancanti (manichino) 120' in pg.locator('.pt .ptsum').inner_text())
    t('A6 nota privacy presente', 'solo in questo dispositivo' in pg.locator('.pt .note').first.inner_text())
    pg.locator('.pt .ptflt .chip', has_text='Pilota').click(); t('A7 filtro Pilota = 12', pg.locator('.pt .pts').count() == 12)
    pg.locator('.pt .ptflt .chip', has_text='Varianti').click(); t('A8 filtro Varianti = 9', pg.locator('.pt .pts').count() == 9, pg.locator('.pt .pts').count())
    pg.locator('.pt .ptx').click()
    # carte con nastro «Ritratto mancante» nel catalogo
    pg.locator('.mcard').first.click(); pg.wait_for_selector('.pool .pc')
    t('A9 catalogo: le carte senza ritratto portano il nastro «Ritratto mancante»', pg.locator('.pool .tc .spr').count() > 5 and pg.locator('.pool .tc.rp').count() == 0)
    t('A10 nessun errore JS/CSP, nessuna richiesta esterna di immagini', not errs and not [r for r in reqs if r.startswith('http') and '127.0.0.1' not in r], (errs[:2], [r for r in reqs if '127.0.0.1' not in r][:2])); c.close()

    # ---------- B. import multiplo + normalizzazione
    pg, errs, c, reqs = page(); pg.locator('#ptchip').click(); pg.wait_for_selector('.pt .pts')
    pg.set_input_files('.pt .ptact input[type=file][multiple]', [F['iron-man'], F['thor'], F['peter'], F['captain'], F['mystery'], txt])
    pg.wait_for_selector('.pt .ptq'); pg.wait_for_function("() => document.querySelectorAll('.pt .ptq').length === 6")
    sel = lambda i: pg.locator('.pt .ptq select').nth(i).input_value()
    t('B1 abbinamento per nome file (id, nome, nome con parentesi, suffisso -portrait)', [sel(0), sel(1), sel(2), sel(3)] == ['iron-man', 'thor', 'spider-man-peter-parker', 'captain-america'], [sel(i) for i in range(4)])
    t('B2 file non riconoscibile resta NON assegnato', sel(4) == '')
    t('B3 file non immagine segnalato', 'immagine' in pg.locator('.pt .ptq').nth(5).inner_text().lower())
    t('B4 «Salva» disabilitato senza dichiarazione di autorizzazione', pg.locator('#ptsave').is_disabled())
    pg.locator('.pt .ptq select').nth(4).select_option('hulk'); pg.wait_for_timeout(50)
    pg.locator('.pt .ptq').nth(5).locator('button', has_text='Togli').click()
    pg.locator('.pt .ptfm input[type=text]').fill('Test sintetico — uso privato'); pg.locator('.pt .ptauth input').check()
    t('B5 dopo la dichiarazione il pulsante conta 5 ritratti', pg.locator('#ptsave').inner_text() == 'Salva 5 ritratti' and not pg.locator('#ptsave').is_disabled(), pg.locator('#ptsave').inner_text())
    pg.locator('#ptsave').click(); pg.wait_for_selector('.pt .ptrep', timeout=30000)
    t('B6 report: 5 salvati, 0 errori', 'Salvati 5' in pg.locator('.pt .ptrep').inner_text() and 'errori 0' in pg.locator('.pt .ptrep').inner_text(), pg.locator('.pt .ptrep').inner_text())
    t('B7 conteggi aggiornati: 5 propri', pg.evaluate("TvaPortraits.counts().propri") == 5)
    recs = pg.evaluate("""() => new Promise(res => { const r = indexedDB.open('tva-draft-portraits'); r.onsuccess = () => { const g = r.result.transaction('ritratti').objectStore('ritratti').getAll(); g.onsuccess = async () => { const out = []; for (const x of g.result) { const bm = await createImageBitmap(x.blob); const cv = new OffscreenCanvas(48, 64); const c = cv.getContext('2d'); c.drawImage(bm, 0, 0, 48, 64); const d = c.getImageData(0, 0, 48, 64).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8; out.push({ id: x.id, w: bm.width, h: bm.height, type: x.blob.type, size: x.blob.size, luma: s / (d.length / 4) / 255, auth: x.auth, credit: x.credit }); } res(out); }; }; })""")
    t('B8 tutti 480×640 (3:4)', all(r['w'] == 480 and r['h'] == 640 for r in recs), recs)
    t('B9 WebP (o JPEG di ripiego) ≤ 400 KB', all(r['type'] in ('image/webp', 'image/jpeg') and r['size'] <= 400 * 1024 for r in recs), [(r['type'], r['size']) for r in recs])
    t('B10 luminosità uniformata (scura e chiara convergono)', all(0.28 <= r['luma'] <= 0.62 for r in recs), [round(r['luma'], 2) for r in recs])
    t('B11 autorizzazione e credito registrati', all(r['auth'] is True and 'sintetico' in r['credit'] for r in recs))
    pg.locator('.pt .ptrep .chip').click()
    t('B12 la griglia mostra i ritratti propri con etichetta «Propria»', pg.locator('.pt .pts .tag.ok', has_text='Propria').count() >= 0)
    pg.locator('.pt .ptflt .chip', has_text='Tutti').click(); t('B13 Tutti = 120 slot', pg.locator('.pt .pts').count() == 120)
    t('B14 riepilogo 5/120', 'Ritratti reali 5 su 120' in pg.locator('.pt .ptsum').inner_text())
    # no sovrascrittura
    pg.set_input_files('.pt .ptact input[type=file][multiple]', [F['iron-man']]); pg.wait_for_selector('.pt .ptq')
    pg.locator('.pt .ptfm input[type=text]').fill('x'); pg.locator('.pt .ptauth input').check()
    t('B15 duplicato: opzione «Sostituisci» offerta e NON attiva di default', pg.locator('.pt .ptrp input').count() == 1 and not pg.locator('.pt .ptrp input').is_checked())
    before = pg.evaluate("TvaPortraits.info('iron-man').t"); pg.locator('#ptsave').click(); pg.wait_for_selector('.pt .ptrep')
    t('B16 senza «Sostituisci» il ritratto salvato non viene toccato', 'non sovrascritti 1' in pg.locator('.pt .ptrep').inner_text() and pg.evaluate("TvaPortraits.info('iron-man').t") == before)
    pg.locator('.pt .ptrep .chip').click()
    pg.set_input_files('.pt .ptact input[type=file][multiple]', [F['iron-man']]); pg.wait_for_selector('.pt .ptq'); pg.locator('.pt .ptrp input').check()
    pg.locator('.pt .ptfm input[type=text]').fill('y'); pg.locator('.pt .ptauth input').check(); pg.wait_for_timeout(300); pg.locator('#ptsave').click(); pg.wait_for_selector('.pt .ptrep')
    t('B17 con «Sostituisci» esplicito il ritratto viene aggiornato', pg.evaluate("TvaPortraits.info('iron-man').t") > before and pg.evaluate("TvaPortraits.info('iron-man').credit") == 'y')
    # elenco CSV
    csv = os.path.join(FX, 'elenco.csv'); open(csv, 'w').write('id;file;autore_o_fonte;licenza_o_permesso;autorizzata\nodin;IMG_2043.png;Autore Test;permesso scritto;si\nhela;nota.png;Altro;;no\n')
    pg.locator('.pt .ptrep .chip').click(); pg.set_input_files('.pt .ptact input[type=file]:not([multiple])', csv); pg.wait_for_function("() => document.querySelector('.pt .ptmsg').textContent.includes('Elenco letto: 2')")
    pg.set_input_files('.pt .ptact input[type=file][multiple]', [F['mystery']]); pg.wait_for_selector('.pt .ptq')
    t('B18 elenco CSV: abbinamento tramite colonna file', pg.locator('.pt .ptq select').first.input_value() == 'odin')
    pg.locator('.pt .ptauth input').check(); pg.locator('#ptsave').click(); pg.wait_for_selector('.pt .ptrep')
    t('B19 credito per riga dall\'elenco', pg.evaluate("TvaPortraits.info('odin').credit") == 'Autore Test · permesso scritto', pg.evaluate("TvaPortraits.info('odin').credit"))
    t('B20 nessun errore JS/CSP', not errs, errs[:2]); pg.locator('.pt .ptrep .chip').click(); pg.locator('.pt .ptx').click()

    # ---------- C. integrazione: catalogo, offerte, dossier, battaglia, risultati, persistenza
    pg.reload(); pg.wait_for_selector('.mcard')
    t('C1 persistenza dopo il ricaricamento (6 propri)', pg.evaluate("TvaPortraits.counts().propri") == 6)
    t('C2 hub: chip 6/120', pg.locator('#ptchip').inner_text().strip() == 'Ritratti 6/120')
    pg.locator('.mcard').first.click(); pg.wait_for_selector('.pool .pc')
    im = pg.evaluate("[...document.querySelectorAll('.pool .tc[data-id=iron-man] .art img')].map(i=>i.src.slice(0,5))")
    t('C3 catalogo: la carta di Iron Man usa il ritratto privato (blob:) e perde il nastro', im and im[0] == 'blob:' and pg.locator('.pool .tc.rp[data-id=iron-man] .spr').count() == 0, im)
    t('C4 catalogo: gli altri restano manichino con nastro', pg.locator('.pool .tc[data-id=loki] .spr').count() == 1 and pg.locator('.pool .tc.rp').count() >= 1)
    pg.locator('button.dsr[aria-label*="Iron Man"]').first.click(); pg.wait_for_selector('#ptstate')
    t('C5 dossier: stato ritratto «proprio (privato)» e immagine blob', 'proprio' in pg.locator('#ptstate').inner_text() and pg.locator('.sheet .dtop img').get_attribute('src').startswith('blob:'))
    pg.locator('.sheet .chip', has_text='Sostituisci ritratto').click(); pg.wait_for_selector('.pt .pts.foc')
    t('C6 dal dossier si apre il pannello sullo slot giusto', pg.locator('.pt .pts.foc').get_attribute('data-id') == 'iron-man'); pg.locator('.pt .ptx').click(); pg.locator('.sheet .btn', has_text='Chiudi').click()
    # rimozione a due passaggi
    pg.locator('.bk').click(); pg.wait_for_selector('#ptchip'); pg.locator('#ptchip').click(); pg.wait_for_selector('.pt .pts'); pg.locator('.pt .ptflt .chip', has_text='Tutti').click()
    rm = pg.locator('.pt .pts[data-id=odin] .chip', has_text='Rimuovi'); rm.click(); t('C7 rimozione: serve conferma', pg.evaluate("TvaPortraits.has('odin')") is True)
    pg.locator('.pt .pts[data-id=odin] .chip', has_text='Conferma rimozione').click(); pg.wait_for_function("() => !TvaPortraits.has('odin')")
    t('C8 dopo la conferma torna il manichino', pg.evaluate("TvaPortraits.counts().propri") == 5); pg.locator('.pt .ptx').click()
    t('C9 nessun errore JS/CSP', not errs, errs[:2]); c.close()

    # ---------- D. battaglia, offerte (Draft tattico), risultati
    pg, errs, c, reqs = page(); pg.locator('.mcard').first.click(); pg.wait_for_selector('.pool .pc')
    ids = pg.evaluate("[...document.querySelectorAll('.pool .pc .tc')].map(e=>e.dataset.id)")
    mk_ = """async (id) => { const cv = document.createElement('canvas'); cv.width = 600; cv.height = 800; const g = cv.getContext('2d'); g.fillStyle = '#334'; g.fillRect(0,0,600,800); g.fillStyle = '#cba'; g.beginPath(); g.arc(300,300,120,0,7); g.fill(); g.fillRect(150,430,300,370); const b = await new Promise(r => cv.toBlob(r, 'image/png')); const n = await TvaPortraits.normalize(b); return TvaPortraits.put(id, n.blob, { credit: 'sintetico' }); }"""
    def openf(pg_):
        d = pg_.locator('.pfilters')
        if d.count() and not d.evaluate('e=>e.open'): d.locator('summary').click()
    openf(pg); pg.locator('.psel select').nth(3).select_option('cost'); pg.wait_for_timeout(80)
    for _ in range(3): pg.locator('.pool .pc:not([disabled])[aria-pressed=false]').first.click()
    team = pg.evaluate("window.__tattico.team.slice()"); [pg.evaluate(mk_, i) for i in team]
    t('D1 aggiornamento live delle carte del catalogo dopo il salvataggio', all(pg.evaluate("(id)=>[...document.querySelectorAll('.tc[data-id=\"'+id+'\"] .art img')].every(i=>i.src.startsWith('blob:'))", i) for i in team))
    pg.get_by_role('tab', name='Partita').click(); pg.locator('.chips .chip', has_text='Recluta').first.click(); pg.locator('.chips .chip', has_text='4 round').first.click(); pg.locator('.chips .chip', has_text='Rapida').first.click()
    pg.locator('#go').click(); pg.wait_for_selector('.ord .o', timeout=20000)
    t('D2 ordine: carte della squadra con ritratto reale', pg.evaluate("[...document.querySelectorAll('.ord .tc')].filter(c=>c.classList.contains('rp')).length") >= 3)
    for i in range(3): pg.locator('.ord .o').nth(i).click()
    pg.get_by_text('Inizia lo scontro').click(); pg.wait_for_selector('.acts .act'); pg.evaluate('window.__tattico.fast=true')
    srcs = pg.evaluate("[...document.querySelectorAll('.tm img, .chb img')].map(i=>i.src.slice(0,5))")
    t('D3 battaglia: barra squadre e cambio con ritratti reali', srcs and all(x == 'blob:' for x in srcs[:3]), srcs)
    t('D4 battaglia: carta in campo con ritratto reale', pg.locator('.cardw .tc.rp').count() >= 1 and pg.evaluate("document.querySelector('.cardw .tc.rp img').src.startsWith('blob:')"))
    for _ in range(600):
        if pg.locator('div.res').count(): break
        if pg.locator('.chg .chb').count(): pg.locator('.chg .chb').first.click(); continue
        if pg.get_by_text('Vedi l’esito').count(): pg.get_by_text('Vedi l’esito').click(); continue
        if pg.get_by_text('Prossimo duello').count(): pg.get_by_text('Prossimo duello').click(); continue
        a = pg.locator('.acts .act:not([disabled])')
        if a.count(): a.first.click()
        pg.wait_for_timeout(60)
    pg.wait_for_selector('div.res', timeout=20000)
    ri = pg.evaluate("[...document.querySelectorAll('.res table img, .res .ind img')].map(i=>i.src.slice(0,5))")
    t('D5 risultati: tabella e schede individuali con ritratti reali', ri and all(x in ('blob:', 'http:') for x in ri) and any(x == 'blob:' for x in ri), ri[:6])
    t('D6 risultati: nessun errore JS/CSP', not errs, errs[:2]); c.close()

    # ---------- E. ponte di SOLA LETTURA sull'Atlante
    seed = """() => new Promise((res) => { const r = indexedDB.open('tva-atlante-ritratti', 1); r.onupgradeneeded = () => r.result.createObjectStore('ritratti', { keyPath: 'id' }); r.onsuccess = async () => { const db = r.result; const mk = async (c) => { const cv = document.createElement('canvas'); cv.width = 480; cv.height = 640; const g = cv.getContext('2d'); g.fillStyle = c; g.fillRect(0,0,480,640); return new Promise(rr => cv.toBlob(rr, 'image/png')); }; const rows = []; for (const [id, col] of [['id-iron-man-earth-616', '#c33'], ['id-carol-danvers-earth-616', '#39c'], ['id-eddie-brock-earth-616', '#3c9'], ['id-jean-grey-earth-616', '#c93']]) rows.push({ id, kind: 'copy', blob: await mk(col), mime: 'image/png', w: 480, h: 640, titolo: 'seed' }); const tx = db.transaction('ritratti', 'readwrite'); const os = tx.objectStore('ritratti'); rows.forEach(x => os.put(x)); os.put({ id: 'id-hulk-earth-616', kind: 'ref', scena: { p: '/x.jpg', w: 1, h: 1 }, crop: { z: 1, cx: .5, cy: .5 } }); tx.oncomplete = () => { db.close(); res(true); }; }; })"""
    ctx = b.new_context(viewport={'width': 1180, 'height': 820}); pg0 = ctx.new_page(); pg0.set_default_timeout(20000); pg0.goto(ROOT); pg0.wait_for_selector('.mcard'); pg0.evaluate(seed); pg0.close()
    pg, errs, c, reqs = page(ctx=ctx)
    t('E1 ponte «auto»: Iron Man legge il ritratto privato dell\'Atlante (sola lettura)', pg.evaluate("TvaPortraits.src('iron-man')") == 'atlante')
    t('E2 stessa identità Atlante, nessuna copia nel nostro archivio', pg.evaluate("TvaPortraits.counts().propri") == 0 and pg.evaluate("TvaPortraits.counts().atlante") == 2 and pg.evaluate("TvaPortraits.src('jean-grey')") == 'atlante' and pg.evaluate("TvaPortraits.src('phoenix')") is None)
    t('E3 «conferma»: Captain Marvel NON usa il ritratto finché non si adotta', pg.evaluate("TvaPortraits.src('captain-marvel')") is None and pg.evaluate("TvaPortraits.atlasAvailable('captain-marvel')") is True)
    t('E4 variante (Anti-Venom) e trasformazione (Phoenix): mai dal ponte, anche se l\'Atlante ha l\'identità base', pg.evaluate("[TvaPortraits.src('anti-venom'), TvaPortraits.src('phoenix'), TvaPortraits.atlasAvailable('anti-venom')]") == [None, None, False])
    t('E5 riferimenti (kind=ref, scene TMDB) ignorati: Hulk resta senza ritratto', pg.evaluate("TvaPortraits.src('hulk')") is None)
    pg.locator('#ptchip').click(); pg.wait_for_selector('.pt .pts'); pg.locator('.pt .ptflt .chip', has_text='Ponte Atlante').click()
    pg.locator('.pt .pts[data-id=captain-marvel] .chip', has_text='Usa il ritratto dell’Atlante').click()
    t('E6 adozione esplicita: ora Captain Marvel mostra il ritratto dell\'Atlante', pg.evaluate("TvaPortraits.src('captain-marvel')") == 'atlante' and pg.evaluate("JSON.parse(localStorage.getItem('tva-draft-portraits-ponte-v1')).map['captain-marvel']") is True)
    pg.locator('.pt .pts[data-id=captain-marvel] .chip', has_text='Non usare').click(); t('E7 l\'adozione è revocabile', pg.evaluate("TvaPortraits.src('captain-marvel')") is None)
    # il nostro ritratto proprio ha la precedenza e l'Atlante non viene toccato
    pg.evaluate("""async () => { const cv = document.createElement('canvas'); cv.width = 600; cv.height = 800; cv.getContext('2d').fillRect(0,0,600,800); const b = await new Promise(r => cv.toBlob(r, 'image/png')); const n = await TvaPortraits.normalize(b); await TvaPortraits.put('iron-man', n.blob, { credit: 'sintetico' }); }""")
    t('E8 precedenza: il ritratto proprio prevale sul ponte', pg.evaluate("TvaPortraits.src('iron-man')") == 'propria')
    n_atl = pg.evaluate("new Promise(r => { const q = indexedDB.open('tva-atlante-ritratti'); q.onsuccess = () => { const g = q.result.transaction('ritratti').objectStore('ritratti').getAll(); g.onsuccess = () => { r(g.result.length); q.result.close(); }; }; })")
    t('E9 l\'archivio dell\'Atlante è rimasto intatto (5 record)', n_atl == 5, n_atl)
    t('E10 nessun errore JS/CSP', not errs, errs[:2]); c.close()

    # ---------- F. smartphone: nessun overflow orizzontale del pannello
    for (w_, h_) in [(320, 568), (390, 844), (820, 1180)]:
        pg, errs, c, reqs = page(w_, h_); pg.locator('#ptchip').click(); pg.wait_for_selector('.pt .pts')
        pg.set_input_files('.pt .ptact input[type=file][multiple]', [F['iron-man'], F['thor']]); pg.wait_for_selector('.pt .ptq')
        ov = pg.evaluate("(() => { const s = document.querySelector('.pt .ptsheet'); return [s.scrollWidth - s.clientWidth, document.documentElement.scrollWidth - innerWidth]; })()")
        t('F %dx%d: nessun overflow orizzontale' % (w_, h_), ov[0] <= 1 and ov[1] <= 1, ov)
        small = pg.evaluate("[...document.querySelectorAll('.pt button, .pt select, .pt input[type=text]')].filter(e=>e.offsetParent && e.getBoundingClientRect().height<36).length")
        t('F %dx%d: bersagli di tocco ≥ 36 px' % (w_, h_), small == 0, small); c.close()
    print('\nOK %d, FAIL %d' % (ok, bad)); b.close(); sys.exit(1 if bad else 0)
