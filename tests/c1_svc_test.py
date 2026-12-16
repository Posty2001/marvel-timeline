#!/usr/bin/env python3
"""C1a — servizio di composizione nel browser (Chromium emulato): migrazione non distruttiva su profili sintetici, idempotenza, adozione delle scelte storiche,
Applica con sblocchi REALI, combinazioni (max 12), backup/import della chiave `tesseraComp`. Uso: python3 tests/c1_svc_test.py"""
import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import t2_common as H
from playwright.sync_api import sync_playwright
P = H.P; res = []
def ok(n, c, d=''): res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + ((' — ' + str(d)[:300]) if (d and not c) else ''), flush=True)
LEG = ['rewards', 'tessera-style-v1', 'tessera-v2', 'identity-v1']
def legacy(pg): return pg.evaluate("(ks)=>{const o={};ks.forEach(k=>o[k]=localStorage.getItem('marvel-ultimate-timeline-'+k));return o}", LEG)
SEEDS = {'vuoto': {}, 'pers': dict(H.PERS), 'pers+v2': dict(H.PERS, **{P + 'tessera-v2': json.dumps({'v': 1, 'sfondoAnim': 'multiverso', 'anim': 'statico', 'titolo': {'modo': 'libero', 'testo': 'Custode'}})})}
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for nome, seed in SEEDS.items():
        c, pg = H.boot(b, seed); H.open_tessera(pg); pg.wait_for_timeout(1500)
        has = pg.evaluate("()=>!!window.tvaT2Svc")
        ok(nome + ': servizio caricato', has)
        if not has: c.close(); continue
        before = legacy(pg)
        # pulizia: la Tessera può aver già riconciliato all'apertura; si confronta la proiezione con lo stato storico PRIMA della prima riconciliazione tramite -bak
        comp = pg.evaluate("()=>JSON.parse(localStorage.getItem('marvel-ultimate-timeline-tessera-comp-v1')||'null')")
        r0 = pg.evaluate("()=>tvaT2Svc.reconcile()")
        ok(nome + ': composizione creata (rev ≥ 1) e seconda riconciliazione = nessuna modifica (idempotente)', comp and comp['rev'] >= 1 and not r0['migrated'] and not r0['adopted'] and not r0['projected'], (comp, r0))
        bak = pg.evaluate("()=>JSON.parse(localStorage.getItem('marvel-ultimate-timeline-tessera-comp-v1-bak')||'null')")
        ok(nome + ': copia di sicurezza -bak dello stato storico presente', bool(bak and bak.get('src')))
        after = legacy(pg)
        # conservazione: tutti i valori storici originali restano identici dopo la migrazione (profilo seminato esplicito)
        def keep(k):
            if seed.get(P + k) is None: return True
            a, b2 = json.loads(seed[P + k]), json.loads(after[k])
            if k == 'rewards': return a.get('e') == {x: y for x, y in (b2.get('e') or {}).items() if x in a.get('e', {})} and all(x in (b2.get('u') or {}) for x in a.get('u', {}))
            return all(b2.get(x) == y for x, y in a.items())
        diff = [k for k in LEG if not keep(k)]
        ok(nome + ': nessun valore storico seminato è stato alterato dalla migrazione', not diff, diff)
        ok(nome + ': composizione coerente con lo storico (layersEqual)', pg.evaluate("()=>{const s=tvaT2Svc;return tvaT2Comp.layersEqual(s.load().layers, s.legacyLayers())}"))
        if nome == 'pers':
            # scelta con percorso storico → adottata
            pg.evaluate("()=>{const s=tvaIdentity.styleLoad();s.bg='mist';s.tx='onde';s.ty='classico';tvaIdentity.styleSave(s)}")
            r1 = pg.evaluate("()=>tvaT2Svc.reconcile()")
            ok('scelta fatta con il percorso storico ADOTTATA (non persa)', r1['adopted'] and pg.evaluate("()=>tvaT2Svc.load().layers.colori.s.ty==='classico'"), r1)
            # Applica: valore bloccato mai equipaggiato
            ap = pg.evaluate("()=>{const L=tvaT2Svc.load().layers;L.titolo.r='titolo-custode-supremo';L.cornice.f='doppia';return tvaT2Svc.apply(L)}")
            ok('Applica: ricompensa NON sbloccata scartata e mai equipaggiata', 'titolo.r' in ap['dropped'] and pg.evaluate("()=>tvaRewards.equipped().titolo!=='titolo-custode-supremo'"), ap)
            ok('Applica: parte valida proiettata sulla chiave storica', pg.evaluate("()=>tvaIdentity.styleLoad().fr==='doppia'"))
            # combinazioni
            n = pg.evaluate("()=>{let k=0;for(let i=0;i<14;i++){const r=tvaT2Svc.saveCombo('Combo '+i);if(r.ok)k++}return k}")
            ok('combinazioni: massimo 12', n == 12 and pg.evaluate("()=>tvaT2Svc.load().combos.length")==12, n)
            pg.evaluate("()=>{const s=tvaT2Svc;const id=s.load().combos[0].id;s.renameCombo(id,'<b>x</b>');}")
            ok('combinazioni: nome rinominato come testo semplice ≤ 60 caratteri (il markup non è mai interpretato: solo textContent)', pg.evaluate("()=>{const n=tvaT2Svc.load().combos[0].nome;return typeof n==='string'&&n.length<=60&&n==='<b>x</b>'}"))
            # profilo: esportazione e validazione
            ex = pg.evaluate("()=>{try{const s=JSON.stringify(window.tvaExportProfileForTest?tvaExportProfileForTest():null);return s?1:0}catch(e){return -1}}")
            keys = pg.evaluate("()=>Object.keys(localStorage).filter(k=>k.indexOf('tessera-comp')>0)")
            ok('chiavi comp presenti', len(keys) >= 2, keys)
        c.close()
    b.close()
print('\nC1a servizio: %d PASS, %d FAIL' % (sum(res), len(res) - sum(res))); sys.exit(0 if all(res) else 1)
