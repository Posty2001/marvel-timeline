#!/usr/bin/env node
/* Q6 — prerequisiti obbligatori delle riserve A e B di Q5 (T-A e T-B). Solo dati sintetici, registro REALE del nucleo (quiz2/core.js) in memoria. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '..');
let ok = 0, bad = 0; const chk = (n, c, x) => { if (c) { ok++; console.log('PASS', n); } else { bad++; console.log('FAIL', n, x === undefined ? '' : x); } };
const html = fs.readFileSync(path.join(ROOT, 'quiz/index.html'), 'utf8');
const json = id => JSON.parse(html.match(new RegExp('id="' + id + '"[^>]*>(.*?)</script>', 's'))[1]);
fs.writeFileSync('/tmp/q6p_eng.js', html.match(/<script>\/\* TVA Quiz LAB — motore[\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g, ''));
const SP = require('../quiz2/spoiler.js'), F = require('../quiz2/formats.js'), X = require('../quiz2/engine2.js');
const bank = json('quizBankData'), cat = json('quizCatalogData'), facts = json('quizFactsData'), camp = json('quizCampaignData');
const TODAY = '2026-12-08', DAY = Date.UTC(2026, 11, 8, 12);
const mkStorage = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; }, _m: m }; };
const rnd = seed => { let a = seed >>> 0 || 1; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };
function fresh(o) { o = o || {}; delete require.cache['/tmp/q6p_eng.js']; const E = require('/tmp/q6p_eng.js'), store = o.store || mkStorage(); let t = DAY;
  E.CFG.storage = store; E.CFG.now = () => t; E.CFG.today = () => TODAY; E.CFG.random = rnd(o.seed || 777);
  ['q3filter', 'q3weight', 'q3answer', 'q3legacy', 'q3ready', 'q4award', 'q5verify', 'q5profiles', 'q5info', 'q6fail', 'q6capseed', 'q6retro'].forEach(k => { E.CFG[k] = null; });
  E.load(bank, cat, { facts, today: TODAY }); E.loadCampaign(camp); E.init(); return { E, store, setT: v => { t = v; } }; }
async function withQ3(E, store, spoil) { const fj = u => Promise.resolve(JSON.parse(fs.readFileSync(path.join(ROOT, 'quiz2/data/q2/' + path.basename(u)), 'utf8')));
  store.setItem('marvel-ultimate-timeline-watched', '{}');
  const M = X.install(E, { catalog: cat, spoiler: SP, formats: F, quiz2: { load: () => ({ mem: {} }), award: () => ({ ok: true }) }, today: TODAY, storage: store, base: 'q2/', fetchJson: fj, now: () => DAY }); await M.load(); M.setPrefs({ spoil: spoil || 'moderato' }); return M; }
function mkRegistry(st) { const src = fs.readFileSync(path.join(ROOT, 'quiz2/core.js'), 'utf8'), ctx = { window: { localStorage: st }, Date, JSON, Object, Array, Math, isFinite, Infinity }; ctx.window.window = ctx.window; vm.createContext(ctx); vm.runInContext(src, ctx); return ctx.window.tvaQuiz2; }
const levelsOf = c => c.worlds.reduce((a, w) => a.concat(w.levels), []);
function seedAll(E) { const ST = E.state(); levelsOf(camp).forEach(l => { ST.campaign.levels[l.id] = { stars: 3, best: 300, plays: 1, first: DAY - 5000 }; }); camp.worlds.forEach(w => { ST.campaign.bosses[w.boss.id] = { tries: 1, defeated: true, bestLost: null, first: DAY - 4000, bests: { nt: 90 }, medal: 'argento', legendDefeated: false }; }); E.save(); }
const worlds = camp.worlds.map(w => ({ id: w.id, bossId: w.boss.id, kind: w.boss.kind }));
const snap = x => JSON.stringify(x.E.state()) + '|' + JSON.stringify(x.store._m);

(async () => {
  // ===== T-A: trialPrepare =====
  const x = fresh({ seed: 5 }); seedAll(x.E); const M = await withQ3(x.E, x.store, 'moderato');
  { // (a) partenze reali con semi casuali: ogni gioco avviato ha i 3 atti costruiti e giocabili; ogni rifiuto non ha effetti
    let starts = 0, refused = 0, sideFx = 0, incompl = 0, played = 0;
    for (const sp of [['moderato', {}], ['libero', {}], ['visti', {}], ['visti', Object.fromEntries(cat.titles.map(t => [t.id, true]))]]) {
      x.store.setItem('marvel-ultimate-timeline-watched', JSON.stringify(sp[1])); M.watched(); M.setPrefs({ spoil: sp[0] });
      for (const w of worlds) for (const mo of [{}, { legend: true }, { untimed: true }]) for (let r = 0; r < 3; r++) {
        x.E.CFG.random = rnd(1000 + starts + refused * 7 + r);
        const before = snap(x), tries0 = x.E.state().campaign.bosses[w.bossId].tries; let g = null; try { x.E.state().game = null; } catch (e) { }
        const b0 = snap(x); g = x.E.startBoss(w.id, Object.assign({ variant: r }, mo));
        if (g) { starts++; if (!g.trial.acts.every(a => a && a.ch)) incompl++; let okp = true; for (let a = 0; a < 3; a++) { g.trial.act = a; if (!x.E.trialCur(g)) okp = false; } if (okp) played++; x.E.state().game = null; x.E.save(); }
        else { refused++; if (snap(x) !== b0 || x.E.state().campaign.bosses[w.bossId].tries !== tries0) sideFx++; }
      } }
    console.log('INFO partenze ' + starts + ', rifiuti ' + refused);
    chk('T-A a) ogni partenza reale ha i 3 atti già costruiti e tutti giocabili (' + starts + ' partenze)', starts > 0 && incompl === 0 && played === starts, incompl);
    chk('T-A a) ogni rifiuto lascia ST, storage e tentativi IDENTICI (' + refused + ' rifiuti)', sideFx === 0, sideFx);
  }
  M.setPrefs({ spoil: 'moderato' }); x.store.setItem('marvel-ultimate-timeline-watched', '{}'); M.watched(); const W = worlds[0];
  { // (b) caso avverso: sonde tutte non costruibili, semi reali buoni → la stima dice no, l'avvio riesce
    x.E.CFG.q6fail = (seed, act) => typeof seed === 'string'; x.E.CFG.random = rnd(31);
    const cap = x.E.trialCapacity(W.id, { legend: false, untimed: false, _x: Math.random() }); const g = x.E.startBoss(W.id, {});
    chk('T-A b) sonde fallite (stima: non ok) ma seme reale costruibile → la Prova PARTE (la stima non blocca impropriamente)', cap.ok === false && !!g && g.trial.acts.every(a => a.ch), cap.ok);
    x.E.state().game = null; x.E.save();
  }
  { // (c) i primi 5 semi reali falliscono: riprova con il successivo e parte con il seme verificato
    const seen = []; let base = null; x.E.CFG.random = rnd(77);
    x.E.CFG.q6fail = (seed, act) => { if (typeof seed !== 'number') return false; if (base === null) base = seed; return seed - base < 5 && ((seed - base + 4294967296) % 4294967296) < 5; };
    const g = x.E.startBoss(W.id, {}); const pi = x.E.prepareInfo();
    chk('T-A c) 5 semi non costruibili → ritenta e parte (tried = 6), il seme del gioco è quello realmente verificato', !!g && pi.ok && pi.tried === 6 && g.trial.seed === ((base + 5) >>> 0), pi && pi.tried);
    x.E.state().game = null; x.E.save();
  }
  { // (d) nessun seme valido: rifiuto senza effetti
    x.E.CFG.q6fail = () => true; const b0 = snap(x), t0 = x.E.state().campaign.bosses[W.bossId].tries; x.E.CFG.random = rnd(8); const g = x.E.startBoss(W.id, {}); const pi = x.E.prepareInfo();
    chk('T-A d) nessun seme valido (24 tentativi): rifiuto, messaggio in italiano e 0 effetti su ST/storage/tentativi', g === null && pi && pi.ok === false && pi.tried === 24 && /essun tentativo/i.test(pi.message) && snap(x) === b0 && x.E.state().campaign.bosses[W.bossId].tries === t0, pi);
    x.E.CFG.q6fail = null;
  }
  { // (e) riavvio a metà Prova: stessi atti
    x.E.CFG.random = rnd(4242); const g = x.E.startBoss(W.id, {}); const c0 = JSON.stringify(g.trial.acts.map(a => a.ch)); x.E.save();
    const y = fresh({ store: x.store, seed: 4242 }); const g2 = y.E.resume();
    chk('T-A e) riavvio a metà Prova: la partita riprende con gli STESSI tre atti già costruiti', !!g2 && JSON.stringify(g2.trial.acts.map(a => a.ch)) === c0);
    x.E.state().game = null; x.E.save();
  }
  { // (f) nessuna scrittura nel registro v2 durante la preparazione
    const st = mkStorage(), R = mkRegistry(st); const z = fresh({ store: st, seed: 9 }); seedAll(z.E); z.E.CFG.q4award = it => R.award(it); const M2 = await withQ3(z.E, z.store, 'moderato');
    const before = st.getItem('tvaquiz-v2'); z.E.CFG.random = rnd(5); const pr = z.E.trialPrepare(camp.worlds[0], {}); 
    chk('T-A f) trialPrepare non scrive nel registro v2 né in ST (gioco distaccato)', pr.ok && st.getItem('tvaquiz-v2') === before && !z.E.state().game);
  }
  // ===== T-B: reconcileMarkers =====
  function mkB(o) { o = o || {}; const st = o.store || mkStorage(), R = mkRegistry(st), z = fresh({ store: st, seed: 3 }); seedAll(z.E); z.E.CFG.q4award = o.award || (it => R.award(it)); if (o.verify !== 'none') z.E.CFG.q5verify = o.verify || (k => R.has(R.load(), k)); return { z, st, R }; }
  const nExp = levelsOf(camp).length + camp.worlds.length * 2 + 0;  // cp + pv(pass+gold) attesi dal profilo sintetico
  { const b = mkB(); const r = b.z.E.reconcileMarkers(true); const w1 = b.st.getItem('tvaquiz-v2'); const r2 = b.z.E.reconcileMarkers(true);
    chk('T-B B1 successo: stato ok, 0 mancanti', r.state === 'ok' && r.missing === 0 && r.expected >= levelsOf(camp).length, JSON.stringify(r));
    chk('T-B B1 seconda esecuzione: 0 scritture (registro identico)', r2.state === 'ok' && b.st.getItem('tvaquiz-v2') === w1); }
  { const b = mkB({ award: () => ({ ok: false, error: 'quota' }) }); const r = b.z.E.reconcileMarkers(true); chk('T-B B2 errore di scrittura → errore (mai ok), si riprova', r.state === 'errore' && r.error === 'quota' && b.z.E.markersStatus().state === 'errore'); }
  { const b = mkB({ award: () => ({ ok: true, saved: false }) }); const r = b.z.E.reconcileMarkers(true); chk('T-B B3 scrittura non salvata → errore', r.state === 'errore'); }
  { const b = mkB({ verify: 'none' }); b.z.E.CFG.q5verify = null; const g = global.window; delete global.window; const r = b.z.E.reconcileMarkers(true);
    chk('T-B B4 verifica NON disponibile → `non-verificabile`, mai ok, completamento non assegnato', r.state === 'non-verificabile' && r.error === 'verifica-non-disponibile' && r.missing > 0);
    const r2 = b.z.E.reconcileMarkers(); chk('T-B B4 il completamento non è marcato: la riconciliazione riprova alla chiamata successiva', r2.state === 'non-verificabile' && b.z.E.reconcileMarkers().state !== 'ok');
    const bb = mkB({ verify: () => { throw new Error('boom'); } }); chk('T-B B4 eccezione nella verifica → `non-verificabile` (mai «presenti»)', bb.z.E.reconcileMarkers(true).state === 'non-verificabile'); if (g) global.window = g; }
  { const b = mkB({ verify: k => !/^cp:/.test(k) || !/1$/.test(k) }); const r = b.z.E.reconcileMarkers(true); chk('T-B B5 verifica parziale → incompleto con conteggio delle mancanti', r.state === 'incompleto' && r.missing > 0 && r.error === 'chiavi-mancanti', JSON.stringify(r)); }
  { // B6 ripristino: backup più vecchio e più nuovo → registro mai ridotto, stato ok, nessun doppio accredito
    const b = mkB(); b.z.E.reconcileMarkers(true); const full = JSON.parse(b.st.getItem('tvaquiz-v2')); const nFull = Object.keys(full.led).length;
    const old = { v: 2, mig: null, hist: {}, agg: {}, led: { 'cp:q-vecchio': { ts: 5 } }, mem: {} }; const merged = b.R.protect(b.R.load(), old);
    b.R.save(merged); const after = JSON.parse(b.st.getItem('tvaquiz-v2')); const r = b.z.E.reconcileMarkers(true);
    chk('T-B B6 ripristino/merge: il registro non perde NESSUNA voce (unione) e lo stato torna ok', Object.keys(after.led).length >= nFull && Object.keys(full.led).every(k => k in after.led) && r.state === 'ok');
    const x2 = b.R.protect(b.R.load(), full), j1 = JSON.stringify(x2), x3 = b.R.protect(x2, full); chk('T-B B7 import/merge ripetuto: idempotente (stesso risultato)', JSON.stringify(x3) === j1); }
  { const b = mkB(); b.z.E.reconcileMarkers(true); const w1 = b.st.getItem('tvaquiz-v2'); let n = 0; const orig = b.R.award; const y = fresh({ store: b.st, seed: 3 }); y.E.CFG.q4award = it => { n++; return b.R.award(it); }; y.E.CFG.q5verify = k => b.R.has(b.R.load(), k);
    const r = y.E.reconcileMarkers(true); chk('T-B B8 riavvio (nuova istanza): ok solo dopo verifica; il registro non cambia (0 nuovi accrediti)', r.state === 'ok' && b.st.getItem('tvaquiz-v2') === w1); }
  { const st = mkStorage(); st.setItem('tvaquiz-v2', '{corrotto'); const b = mkB({ store: st }); let r, thrown = false; try { r = b.z.E.reconcileMarkers(true); } catch (e) { thrown = true; }
    chk('T-B B9 registro corrotto: nessuna eccezione; ok solo se i marcatori risultano davvero presenti; originale conservato', !thrown && (r.state !== 'ok' || b.R.has(b.R.load(), 'cp:' + levelsOf(camp)[0].id)) && Object.keys(st._m).some(k => /corrupt/.test(k))); }
  { const b = mkB(); b.z.E.reconcileMarkers(true); const w = b.st.getItem('tvaquiz-v2'); const r = b.z.E.reconcileMarkers(true); chk('T-B B10 offline: nessun accesso alla rete (tutto locale), stesso esito', r.state === 'ok' && b.st.getItem('tvaquiz-v2') === w && !/fetch|XMLHttpRequest/.test(String(b.z.E.reconcileMarkers))); }
  console.log('\n=== Q6 prerequisiti: ' + ok + ' PASS, ' + bad + ' FAIL ===');
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ERRORE', e); process.exit(2); });
