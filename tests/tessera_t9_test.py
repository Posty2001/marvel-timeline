#!/usr/bin/env python3
"""t9 — Passaporto (righe, ritratto, coerenza), contenimento sfondo, linguetta Miss Minutes. Dati sintetici, nessun dato personale."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import t2_common as H
from playwright.sync_api import sync_playwright
P = H.P; R = []
def ok(n, c, x=''): R.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n, '' if c else x)
PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
PUT = """async([b64,id])=>{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const blob=new Blob([u],{type:'image/png'});
 await new Promise((res,rej)=>{const rq=indexedDB.open('tva-atlante-ritratti');rq.onupgradeneeded=()=>{if(!rq.result.objectStoreNames.contains('ritratti'))rq.result.createObjectStore('ritratti',{keyPath:'id'})};
 rq.onsuccess=()=>{const db=rq.result;const t=db.transaction('ritratti','readwrite');t.objectStore('ritratti').put({id:id,kind:'copy',blob,mime:'image/png',w:1,h:1});t.oncomplete=()=>{db.close();res()};t.onerror=rej}})}"""
def seed(ch, pref_ch, orig=None, bg=None):
    s = dict(H.PERS)
    s[P + 'identity-v1'] = json.dumps({'v': 1, 'emblem': 0, 'emx': 5, 'motto': '', 'univ': 'Earth-96283 — Raimi-Verse', 'ch': ch, 'ts': 1})
    st = {'v': 1, 'pref': {'ch': pref_ch, 'univ': 'uni-earth-96283-raimi-verse'}, 'origine': orig or {'univ': 'Earth-96283 — Raimi-Verse', 'uid': 'uni-earth-96283-raimi-verse', 'luogo': 'Asgard', 'lid': ''}}
    if bg: st['sfondoAnim'] = bg
    s[P + 'tessera-v2'] = json.dumps(st); return s
def ident(pg):
    pg.evaluate("()=>{const b=[...document.querySelectorAll('button,[role=tab],[data-sec]')].find(x=>/Identit/i.test(x.textContent));b&&b.click()}"); pg.wait_for_timeout(2500)
ROWS = """()=>[...document.querySelectorAll('.t2-stamp')].map(r=>{const q=s=>r.querySelector(s),t=q('.t2-stamp-tx b'),lh=parseFloat(getComputedStyle(t).lineHeight)||16;return {h:Math.round(r.getBoundingClientRect().height),lines:Math.round(t.getBoundingClientRect().height/lh),ico:q('.t2-stamp-ic img,.t2-stamp-ic .a3-pt')?'ritratto':(q('.t2-mono')?q('.t2-mono').textContent:'emblema'),tapmin:Math.min(...[...r.querySelectorAll('.t2-x')].map(b=>b.getBoundingClientRect().height).concat([99])),eye:!!q('.t2-ol')}})"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for W, Hh in ((390, 844), (320, 568), (768, 1024)):
        c, pg = H.boot(b, seed('Charles Xavier', ''), W, Hh); H.open_tessera(pg)
        pg.evaluate(PUT, [PNG, 'id-charles-xavier-fox']); ident(pg); r = pg.evaluate(ROWS)
        ok('%d px: 4 righe uniformi (stessa altezza)' % W, len(r) == 4 and len({x['h'] for x in r}) == 1, r)
        ok('%d px: nessun valore oltre 2 righe' % W, all(x['lines'] <= 2 for x in r), r)
        ok('%d px: pulsanti laterali ≥ 36 px' % W, all(x['tapmin'] >= 36 for x in r), r)
        if W == 390:
            ok('Xavier: nome salvato senza id → ritratto dell\'identità corretta', r[3]['ico'] == 'ritratto', r[3])
            ok('Xavier: link Atlante disponibile (id risolto in modo univoco)', r[3]['eye'])
            sv = pg.evaluate("k=>localStorage.getItem(k)", P + 'tessera-v2'); ok('scelte salvate invariate (pref.ch resta vuoto, nessuna riscrittura)', json.loads(sv)['pref']['ch'] == '', sv)
            ok('nota coerenza universo/luogo mostrata (Asgard ≠ Raimi-Verse)', pg.locator('.t2-coh').count() == 1 and 'Earth-616' in pg.locator('.t2-coh').inner_text())
            ok('origine invariata dopo la nota', json.loads(sv)['origine']['luogo'] == 'Asgard' and json.loads(sv)['origine']['uid'] == 'uni-earth-96283-raimi-verse')
        c.close()
    # fallback: nessun ritratto → monogramma CX
    c, pg = H.boot(b, seed('Charles Xavier', ''), 390, 844); H.open_tessera(pg); ident(pg); r = pg.evaluate(ROWS)
    ok('fallback senza ritratto: iniziali CX', r[3]['ico'] == 'CX', r[3]); c.close()
    # id vecchio (char-…) → redirect
    c, pg = H.boot(b, seed('Charles Xavier', 'char-xavier'), 390, 844); H.open_tessera(pg); pg.evaluate(PUT, [PNG, 'id-charles-xavier-fox']); ident(pg); r = pg.evaluate(ROWS)
    ok('id storico char-xavier risolto tramite redirect', r[3]['ico'] == 'ritratto', r[3]); c.close()
    # nome ambiguo / inesistente → nessuna scelta arbitraria
    c, pg = H.boot(b, seed('Nome Inesistente XYZ', ''), 390, 844); H.open_tessera(pg); pg.evaluate(PUT, [PNG, 'id-charles-xavier-fox']); ident(pg); r = pg.evaluate(ROWS)
    ok('nome non risolvibile: monogramma, nessun ritratto altrui, nessun link', r[3]['ico'] != 'ritratto' and not r[3]['eye'], r[3]); c.close()
    # t9.1 — il ritratto non sceglie mai la variante: continuità/ID, altrimenti fallback
    def seedpu(ch, pu, ou):
        s_ = seed(ch, '', {'univ': 'x', 'uid': ou, 'luogo': '', 'lid': ''}); st = json.loads(s_[P + 'tessera-v2']); st['pref']['univ'] = pu; s_[P + 'tessera-v2'] = json.dumps(st); return s_
    c, pg = H.boot(b, seedpu('Peter Parker', 'uni-earth-96283-raimi-verse', ''), 390, 844); H.open_tessera(pg); pg.evaluate(PUT, [PNG, 'id-peter-parker-garfield']); ident(pg); r = pg.evaluate(ROWS)
    ok('omonimo: ritratto di un\'ALTRA variante non viene usato (continuità = Raimi)', r[3]['ico'] == 'PP', r[3]); ok('omonimo: continuità risolve su una sola identità (link Atlante)', r[3]['eye'], r[3]); c.close()
    c, pg = H.boot(b, seedpu('Peter Parker', 'uni-earth-96283-raimi-verse', ''), 390, 844); H.open_tessera(pg); pg.evaluate(PUT, [PNG, 'id-peter-parker-raimi']); ident(pg); r = pg.evaluate(ROWS)
    ok('omonimo: ritratto della variante della continuità mostrato', r[3]['ico'] == 'ritratto', r[3]); c.close()
    c, pg = H.boot(b, seedpu('Peter Parker', 'uni-earth-199999-mcu-x', ''), 390, 844); H.open_tessera(pg); pg.evaluate(PUT, [PNG, 'id-peter-parker-garfield']); ident(pg); r = pg.evaluate(ROWS)
    ok('omonimo senza continuità corrispondente: fallback, nessun ritratto, nessun link', r[3]['ico'] == 'PP' and not r[3]['eye'], r[3])
    sv = json.loads(pg.evaluate("k=>localStorage.getItem(k)", P + 'tessera-v2')); ok('omonimo: dati salvati non modificati (pref.ch vuoto)', sv['pref']['ch'] == '' and sv['pref']['univ'] == 'uni-earth-199999-mcu-x'); c.close()
    c, pg = H.boot(b, seed('Peter Parker', 'id-peter-parker-garfield'), 390, 844); H.open_tessera(pg); pg.evaluate(PUT, [PNG, 'id-peter-parker-garfield']); ident(pg); r = pg.evaluate(ROWS)
    ok('ID canonico salvato: variante esatta con ritratto', r[3]['ico'] == 'ritratto' and r[3]['eye'], r[3]); c.close()
    # coerenza: scelte coerenti → nessuna nota
    c, pg = H.boot(b, seed('Loki', '', {'univ': 'Earth-616', 'uid': 'uni-earth-616', 'luogo': 'Asgard', 'lid': ''}), 390, 844); H.open_tessera(pg); ident(pg)
    ok('universo e luogo coerenti: nessuna nota', pg.locator('.t2-coh').count() == 0); c.close()
    # sfondo contenuto nella carta
    for bg in ('multiverso', 'sacra-linea', 'archivio-dorato'):
        for W, Hh in ((390, 844), (320, 568), (768, 1024), (1024, 768)):
            c, pg = H.boot(b, seed('Loki', '', None, bg), W, Hh); H.open_tessera(pg); pg.wait_for_timeout(1200)
            g = pg.evaluate("()=>{const a=document.querySelector('.t2-scene'),k=document.querySelector('.t2-card');if(!a)return null;const x=a.getBoundingClientRect(),y=k.getBoundingClientRect();return [x.left-y.left,x.top-y.top,x.right-y.right,x.bottom-y.bottom].map(v=>Math.round(v*10)/10)}")
            ok('sfondo %s %dpx coincide con la carta' % (bg, W), g is not None and all(abs(v) <= 0.6 for v in g), g); c.close()
    # linguetta Miss Minutes vs barra
    for W, Hh, y in ((390, 844, '0.95'), (390, 844, '0.9'), (320, 568, '0.95'), (768, 1024, '0.95')):
        s = dict(H.PERS); s['tva-mm-fab-y'] = y; c, pg = H.boot(b, s, W, Hh); pg.wait_for_timeout(1200)
        pg.evaluate("()=>document.getElementById('appTabFriends').click()"); pg.wait_for_timeout(1500)
        o = pg.evaluate("()=>{const f=document.getElementById('mmFab').getBoundingClientRect();let t=1e9;document.querySelectorAll('.app-tabbar').forEach(e=>{const r=e.getBoundingClientRect();if(getComputedStyle(e).display!=='none'&&r.height>0)t=Math.min(t,r.top)});return [Math.round(f.bottom),Math.round(t)]}")
        ok('linguetta sopra la barra (%dx%d, y=%s)' % (W, Hh, y), o[0] <= o[1], o); c.close()
    b.close()
print('t9: %d/%d' % (sum(R), len(R))); sys.exit(0 if all(R) else 1)
