#!/usr/bin/env python3
"""C1c — scheda «Combinazioni» dell'Atelier (iPhone 390x844, iPad 820x1180, desktop 1280x800; Chromium emulato). Uso: python3 tests/c1_combo_ui_test.py"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import t2_common as H
from playwright.sync_api import sync_playwright
res = []
def ok(n, c, d=''): res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + ((' — ' + str(d)[:250]) if (d and not c) else ''), flush=True)
def ovf(pg): return pg.evaluate("()=>Math.max(document.documentElement.scrollWidth-window.innerWidth,0)")
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for (w, h, nome) in ((390, 844, 'iPhone'), (820, 1180, 'iPad'), (1280, 800, 'desktop')):
        c, pg = H.boot(b, dict(H.PERS), w, h); H.open_tessera(pg); pg.wait_for_timeout(1200)
        pg.evaluate("()=>tvaT2.go('atelier')"); pg.wait_for_timeout(800)
        W3 = (w >= 1180 and h >= 600)   # C3: in 3 colonne le combinazioni stanno nella colonna destra (#t2Aside), la scheda resta solo sotto ai 1180 px
        PN = '#t2Aside' if W3 else '#t2Panel'
        if not W3: pg.evaluate("()=>{[...document.querySelectorAll('#t2Cats .t2-cat')].find(x=>/Combinazioni/.test(x.textContent)).click()}")
        pg.wait_for_timeout(500)
        ok(nome + ': scheda Combinazioni presente', pg.locator('#t2Cats .t2-cat', has_text='Combinazioni').count() == 1)
        ok(nome + ': stato vuoto onesto', 'Nessuna combinazione salvata' in pg.locator(PN + '').inner_text())
        pg.locator(PN + ' input[aria-label="Nome della combinazione"]').fill('Prima'); pg.locator(PN + ' button', has_text='Salva composizione attuale').click(); pg.wait_for_timeout(400)
        ok(nome + ': combinazione salvata e mostrata (1/12)', '1/12' in pg.locator(PN + '').inner_text() and 'Prima' in pg.locator(PN + '').inner_text())
        # cambia stile, poi anteprima della salvata: nulla salvato
        pg.evaluate("()=>{const s=tvaIdentity.styleLoad();s.bg='tema';tvaIdentity.styleSave(s)}")
        keys0 = pg.evaluate("()=>JSON.stringify([localStorage.getItem('marvel-ultimate-timeline-rewards'),localStorage.getItem('marvel-ultimate-timeline-tessera-style-v1'),localStorage.getItem('marvel-ultimate-timeline-tessera-v2')])")
        pg.locator(PN + ' button', has_text='Anteprima').first.click(); pg.wait_for_timeout(500)
        keys1 = pg.evaluate("()=>JSON.stringify([localStorage.getItem('marvel-ultimate-timeline-rewards'),localStorage.getItem('marvel-ultimate-timeline-tessera-style-v1'),localStorage.getItem('marvel-ultimate-timeline-tessera-v2')])")
        ok(nome + ': l\'anteprima non salva nulla', keys0 == keys1)
        ok(nome + ': nessun overflow orizzontale', ovf(pg) == 0, ovf(pg))
        pg.locator(PN + ' button', has_text='Applica').first.click(); pg.wait_for_timeout(900)
        ok(nome + ': Applica riporta lo sfondo stile salvato nella combinazione', pg.evaluate("()=>tvaIdentity.styleLoad().bg==='mist'"))
        ok(nome + ': «Ripristina» disponibile dopo Applica', pg.locator(PN + ' button', has_text='Ripristina').count() == 1)
        pg.locator(PN + ' button', has_text='Ripristina').click(); pg.wait_for_timeout(900)
        ok(nome + ': Ripristina riporta lo stato precedente', pg.evaluate("()=>tvaIdentity.styleLoad().bg==='tema'"))
        ok(nome + ': target di tocco ≥ 36 px', pg.evaluate("()=>[...document.querySelectorAll('#t2Panel .t2-btn, #t2Aside .t2-btn')].every(b=>b.getBoundingClientRect().height>=36||b.getBoundingClientRect().height===0)"))
        pg.locator(PN + ' button', has_text='Elimina').first.click(); pg.wait_for_timeout(400)
        ok(nome + ': elimina', 'Nessuna combinazione salvata' in pg.locator(PN + '').inner_text())
        c.close()
    b.close()
print('\nC1c: %d PASS, %d FAIL' % (sum(res), len(res) - sum(res))); sys.exit(0 if all(res) else 1)
