'use strict';
/* M0 — test del nucleo dati (Node, nessun browser, SOLO dati sintetici: nessun dato reale, nessun ripristino distruttivo). */
const assert = require('assert'); const fs = require('fs'); const path = require('path');
const M = require('../missioni2/core.js'); const A5 = require('../atlante2/a5.js'); const T = require('../tessera2/core.js');
let n = 0, fail = 0; const t = (name, f) => { try { f(); n++; console.log('PASS ' + name); } catch (e) { fail++; console.log('FAIL ' + name + ' :: ' + e.message); process.exitCode = 1; } };
const H = 3600e3, D = 24 * H, T0 = Date.UTC(2026, 10, 30, 10, 0, 0);   // lunedì 30/11/2026

t('grant idempotente: stessa chiave una sola volta, XP una sola volta', () => {
  const s = M.empty(); const a = M.grant(s, 'k1', 100, T0, { pool: 'ordine' }), b = M.grant(s, 'k1', 100, T0 + 1000, { pool: 'ordine' });
  assert.ok(a.granted && a.xp === 100); assert.ok(!b.granted && b.xp === 0 && b.reason === 'gia-registrata'); assert.strictEqual(M.totalXp(s), 100);
});
t('tetto 300 XP/settimana: oltre il tetto la voce resta COMPLETATA (0 XP, cap visibile), non inutile', () => {
  const s = M.empty(); const r = [1, 2, 3, 4].map(i => M.grant(s, 'o' + i, 100, T0 + i * H, { pool: 'ordine' }));
  assert.deepStrictEqual(r.map(x => x.xp), [100, 100, 100, 0]); assert.ok(r[3].granted && r[3].capped && M.has(s, 'o4') && s.ric.o4.cap === true);
  const w = M.weekStatus(s, T0 + 5 * H); assert.strictEqual(w.weekXp, 300); assert.strictEqual(w.weekLeft, 0);
  const next = M.grant(s, 'o5', 100, T0 + 8 * D, { pool: 'ordine' }); assert.strictEqual(next.xp, 100, 'la settimana dopo il tetto si rinnova');
});
t('tetto parziale: 250 residui su 300 → ultima voce 50 XP, marcata cap', () => {
  const s = M.empty(); M.grant(s, 'a', 250, T0, { pool: 'sost' }); const r = M.grant(s, 'b', 100, T0 + H, { pool: 'sost' }); assert.strictEqual(r.xp, 50); assert.ok(r.capped);
});
t('Rapporti: massimo 3 al giorno (15 XP); il 4º non dà XP ma si registra; il giorno dopo ricomincia', () => {
  const s = M.empty(); const r = [1, 2, 3, 4].map(i => M.grant(s, 'r' + i, 5, T0 + i * 60e3, { pool: 'rap' }));
  assert.deepStrictEqual(r.map(x => x.xp), [5, 5, 5, 0]); assert.ok(r[3].capped);
  assert.strictEqual(M.grant(s, 'r5', 5, T0 + D + 1000, { pool: 'rap' }).xp, 5);
});
t('segnali consumati una sola volta (nessun doppio credito da differenze di contatori)', () => {
  const s = M.empty(); assert.ok(M.consume(s, 'titolo', '047', T0)); assert.ok(!M.consume(s, 'titolo', '047', T0 + D)); assert.ok(M.consume(s, 'titolo', '048', T0));
});
t('orologio: avanti poi corretto (≤7 giorni) → usa `last`, nessun nuovo giorno, nessun blocco indefinito', () => {
  const s = M.empty(); M.grant(s, 'x1', 5, T0 + 3 * D, { pool: 'rap' });                       // orologio spostato avanti di 3 giorni
  const e = M.effectiveNow(s, T0 + 1000); assert.strictEqual(e.flag, 'regressione'); assert.strictEqual(e.now, T0 + 3 * D);
  const g = M.grant(s, 'x2', 100, T0 + 2000, { pool: 'ordine' }); assert.strictEqual(g.day, M.dayKey(T0 + 3 * D, s.clock.tz), 'nessun giorno di calendario riutilizzato');
  const later = M.effectiveNow(s, T0 + 3 * D + H); assert.strictEqual(later.flag, null, 'raggiunto `last`: tutto torna normale');
});
t('orologio: regressione > 7 giorni = correzione accettata (riancoraggio), mai blocco indefinito', () => {
  const s = M.empty(); s.clock.last = T0 + 20 * D; const e = M.effectiveNow(s, T0); assert.strictEqual(e.flag, 'riancorato'); assert.strictEqual(e.now, T0); assert.strictEqual(s.clock.last, T0);
});
t('orologio: deriva/cambio fuso (≤36 h) non altera nulla; `last` corrotto (>400 giorni) si riancora', () => {
  const s = M.empty(); s.clock.last = T0 + 10 * H; assert.strictEqual(M.effectiveNow(s, T0).flag, 'deriva'); assert.strictEqual(s.clock.last, T0 + 10 * H);
  const c = M.empty(); c.clock.last = T0 + 500 * D; assert.strictEqual(M.effectiveNow(c, T0).flag, 'riancorato-corrotto'); assert.strictEqual(c.clock.last, T0);
});
t('data di calendario per fuso: stesso istante UTC, giorni diversi a Roma e a New York', () => {
  const x = Date.UTC(2026, 10, 30, 23, 30); assert.strictEqual(M.dayKey(x, 60), '2026-12-01'); assert.strictEqual(M.dayKey(x, -300), '2026-11-30');
});
t('settimana ISO: lunedì 30/11/2026 = 2026-W49; fine anno corretta', () => { assert.strictEqual(M.isoWeek('2026-11-30'), '2026-W49'); assert.strictEqual(M.isoWeek('2026-12-28'), '2026-W53'); assert.strictEqual(M.isoWeek('2027-01-04'), '2027-W01'); });

const bank = (n, extra) => { const l = []; for (let i = 0; i < n; i++) l.push('2026-W' + String(i % 52 + 1).padStart(2, '0') + (i % 3 === 0 ? '-settimanale' : i % 3 === 1 ? '-tematica-azione' : '-saga-1A') + '-' + i); return Object.assign({ totale: 12345, ricompensate: l }, extra); };
t('migrazione tecnica: copia tutte le chiavi, ZERO XP creati, totale classico invariato, verifica ok', () => {
  const b = bank(200), s = M.empty(), r = M.migrateFromClassic(s, b, { now: T0 }); assert.strictEqual(r.added, 200);
  assert.ok(M.verifyMigration(b, s).ok); assert.strictEqual(M.totalXp(s), 0); assert.strictEqual(s.mig.tot0, 12345); assert.ok(Object.values(s.ric).every(x => x.xp === null && x.src === 'classic'));
  assert.strictEqual(b.totale, 12345);
});
t('migrazione idempotente e incrementale (nuove chiavi classiche si aggiungono, nessuna duplicazione)', () => {
  const b = bank(50), s = M.empty(); M.migrateFromClassic(s, b, {}); const before = JSON.stringify(s); M.migrateFromClassic(s, b, {}); assert.strictEqual(JSON.stringify(s), before);
  b.ricompensate.push('2026-W49-settimanale'); const r = M.migrateFromClassic(s, b, {}); assert.strictEqual(r.added, 1);
});
t('anti-riaccredito: Road to Doomsday uscita dal registro classico (tetto 200) resta nota (derived)', () => {
  const b = bank(200); assert.ok(!b.ricompensate.includes('road-to-doomsday-v1')); const s = M.empty(); M.migrateFromClassic(s, b, { rtdCompleta: true });
  assert.ok(M.has(s, 'road-to-doomsday-v1') && s.ric['road-to-doomsday-v1'].src === 'derived'); assert.ok(M.verifyMigration(b, s, { rtdCompleta: true }).ok);
  const g = M.grant(s, 'road-to-doomsday-v1', 300, T0); assert.ok(!g.granted, 'nessun secondo credito');
});
t('verifica migrazione rileva perdite', () => { const b = bank(10), s = M.empty(); M.migrateFromClassic(s, b, {}); delete s.ric[b.ricompensate[3]]; const v = M.verifyMigration(b, s); assert.ok(!v.ok && v.missing.length === 1); });
t('registro senza limite: 1.000 voci, nessuna espulsa; Stagioni (voci/10) oltre la 20ª', () => {
  const s = M.empty(); for (let i = 0; i < 1000; i++) M.grant(s, 'k' + i, 0, T0 + i); assert.strictEqual(Object.keys(s.ric).length, 1000); assert.strictEqual(Math.floor(Object.keys(s.ric).length / 10), 100);
});
t('mergeBank: unione delle chiavi, totale mai inferiore (nessuna ricompensa revocata)', () => {
  const a = { totale: 400, ricompensate: ['2026-W40-settimanale', '2026-W40-tematica-x'] }, b = { totale: 250, ricompensate: ['2026-W40-settimanale'] };
  const m = M.mergeBank(a, b); assert.strictEqual(m.ricompensate.length, 2); assert.ok(m.totale >= 400);
  const c = M.mergeBank({ totale: 0, ricompensate: ['2026-W41-settimanale'] }, { totale: 0, ricompensate: ['2026-W42-saga-1A'] }); assert.strictEqual(c.totale, 550, 'totale ricostruito da chiavi note quando i due totali non lo riflettono');
});
const rnd = (seed) => () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const randLedger = (r) => { const s = M.empty(); for (let i = 0; i < 20; i++) if (r() < .6) s.ric['k' + Math.floor(r() * 15)] = { xp: Math.floor(r() * 5) * 10, d: '2026-11-0' + (1 + Math.floor(r() * 9)), ts: 1000 + Math.floor(r() * 50), src: r() < .5 ? 'v2' : 'classic' }; for (let i = 0; i < 5; i++) if (r() < .6) s.days['2026-11-0' + (1 + i)] = { rap: Math.floor(r() * 4), xp: Math.floor(r() * 4) * 5 }; s.clock.last = Math.floor(r() * 1e6); return M.sane(s); };
t('mergeLedger: commutativo, idempotente, nessun elemento perso (200 casi casuali)', () => {
  const r = rnd(7); for (let i = 0; i < 200; i++) { const a = randLedger(r), b = randLedger(r), ab = M.mergeLedger(a, b), ba = M.mergeLedger(b, a);
    assert.deepStrictEqual(ab, ba); assert.deepStrictEqual(M.mergeLedger(ab, ab), ab); Object.keys(a.ric).concat(Object.keys(b.ric)).forEach(k => assert.ok(M.has(ab, k)));
    Object.keys(a.days).forEach(d => assert.ok(ab.days[d].rap >= a.days[d].rap)); }
});
t('merge3: rimozione intenzionale rispettata; modifica vince sulla rimozione; senza base nessuna rimozione si propaga', () => {
  const B = { a: 1, b: 1, c: 1 }; const L = { a: 1, c: 1 }, R = { a: 1, b: 1, c: 1 };                  // locale ha tolto b
  assert.deepStrictEqual(M.merge3(B, L, R), { a: 1, c: 1 });
  assert.deepStrictEqual(M.merge3(B, R, L), { a: 1, c: 1 });                                          // simmetrico (la parte che toglie può essere il remoto)
  assert.deepStrictEqual(M.merge3(B, { a: 1, b: 2, c: 1 }, { a: 1, c: 1 }), { a: 1, b: 2, c: 1 });   // locale modifica b, remoto lo toglie → resta
  assert.deepStrictEqual(M.merge3(null, { a: 1 }, { b: 1 }), { a: 1, b: 1 });
  assert.deepStrictEqual(M.merge3(B, { a: 1, b: 1, c: 1, d: 1 }, { a: 1, b: 1, c: 1, e: 1 }), { a: 1, b: 1, c: 1, d: 1, e: 1 });
});
t('Atlas: preferito tolto di proposito resta tolto; registri e XP solo-crescita; collezione eliminata resta eliminata', () => {
  const base = { v: 1, fav: { x: 1, y: 1 }, col: { c1: { n: 'A', ids: ['x'], ts: 1 }, c2: { n: 'B', ids: [], ts: 1 } }, esp: { x: { ts: 1, t: 'p' } }, ric: { 'dossier:x': { xp: 2, ts: 1, d: '2026-11-01' } }, xp: { '2026-11-01': 2 }, badge: {}, hub: {}, uni: {}, rel: {} };
  const L = JSON.parse(JSON.stringify(base)); delete L.fav.y; delete L.col.c2; L.esp.z = { ts: 5, t: 'p' }; L.xp['2026-11-01'] = 2;
  const R = JSON.parse(JSON.stringify(base)); R.ric['dossier:q'] = { xp: 2, ts: 9, d: '2026-11-02' }; R.xp['2026-11-02'] = 2; R.badge.b1 = 7;
  const m = M.mergeAtlante(base, L, R); assert.ok(!m.fav.y && m.fav.x); assert.ok(!m.col.c2 && m.col.c1); assert.ok(m.esp.z && m.esp.x); assert.ok(m.ric['dossier:q'] && m.ric['dossier:x']); assert.strictEqual(m.xp['2026-11-02'], 2); assert.ok(m.badge.b1);
  const m2 = M.mergeAtlante(base, R, L); assert.deepStrictEqual(Object.keys(m2.fav), Object.keys(m.fav)); assert.ok(!m2.col.c2);
});
t('Tessera: svuotare la vetrina/titolo di proposito è rispettato; entrambi modificati → vince `ts` più recente; sblocchi solo-crescita', () => {
  const base = T.sane({ vetrina: [{ t: 'badge', id: 'a' }, null, null, null, null, null], titolo: { modo: 'personale', testo: 'Agente' }, sbloccati: { yggdrasil: '2026-11-01' }, ts: 10 });
  const L = Object.assign({}, base, { vetrina: null, ts: 20 }), R = Object.assign({}, base, { sbloccati: { yggdrasil: '2026-11-01', bifrost: '2026-11-05' }, ts: 15 });
  const m = M.mergeTessera(base, L, R); assert.strictEqual(m.vetrina, null, 'svuotamento locale rispettato'); assert.ok(m.sbloccati.bifrost && m.sbloccati.yggdrasil); assert.strictEqual(m.ts, 20);
  const L2 = Object.assign({}, base, { titolo: { modo: 'personale', testo: 'Alfa' }, ts: 30 }), R2 = Object.assign({}, base, { titolo: { modo: 'personale', testo: 'Beta' }, ts: 40 });
  assert.strictEqual(M.mergeTessera(base, L2, R2).titolo.testo, 'Beta', 'conflitto: il più recente');
  assert.strictEqual(M.mergeTessera(base, L2, base).titolo.testo, 'Alfa', 'modificato solo qui');
});
t('Quiz: progressi solo-crescita (stelle, statistiche, sbloccati); errori risolti restano risolti; partita in corso mai unita', () => {
  const base = { v: 1, wrong: { q1: { l: 1 }, q2: { l: 1 } }, unlocked: { t1: 5 }, stats: { games: 3 }, campaign: { levels: { L1: { stars: 2 } }, bosses: {} }, missions: { wins: 2 }, game: { qs: [] } };
  const L = JSON.parse(JSON.stringify(base)); delete L.wrong.q1; L.stats.games = 5; const R = JSON.parse(JSON.stringify(base)); R.campaign.levels.L1.stars = 3; R.unlocked.t2 = 9; R.missions.wins = 4;
  const m = M.mergeQuiz(base, L, R); assert.ok(!m.wrong.q1 && m.wrong.q2); assert.strictEqual(m.stats.games, 5); assert.strictEqual(m.campaign.levels.L1.stars, 3); assert.ok(m.unlocked.t1 && m.unlocked.t2); assert.strictEqual(m.missions.wins, 4); assert.ok(!('game' in m));
});

/* ---- validatori su forme REALI generate dal codice dell'app (non inventate) ---- */
t('validateAtlante accetta lo stato reale prodotto da a5.js (dossier, collezioni, preferiti, XP differito)', () => {
  const st = JSON.parse(JSON.stringify({ v: 1, fav: {}, col: {}, esp: {}, ric: {}, xp: {}, badge: {}, hub: {}, uni: {}, rel: {} })); const now = T0;
  A5.award(st, 'dossier:id-x', 2, now); st.esp['id-x'] = { ts: now, t: 'p' }; st.fav['id-x'] = now; st.col.cabc = { n: 'Le mie', ids: ['id-x'], ts: now }; st.rel['a|b|alleato'] = { ts: now, d: '2026-11-30', xp: 1 }; st.badge.b = now;
  const r = M.validateAtlante(st); assert.ok(r.ok, r.motivo); assert.deepStrictEqual(JSON.parse(r.value), st);
});
t('validateTessera: stato reale (tessera2/core.js sane) accettato e stabile al round-trip', () => {
  const s = T.sane({ vetrina: [{ t: 'badge', id: 'a-b' }, { t: 'emblema', id: 'e3' }], sfondoAnim: 'bifrost', anim: 'statico', titolo: { modo: 'personale', testo: 'Agente TVA' }, origine: { univ: 'Terra-616', uid: 'u-616', luogo: 'New York', lid: '' }, sbloccati: { yggdrasil: '2026-11-01' }, ts: 99 });
  const r = M.validateTessera(s); assert.ok(r.ok, r.motivo); assert.deepStrictEqual(T.sane(JSON.parse(r.value)), s);
});
t('validatori RIFIUTANO: campi ignoti, date/tipi errati, chiavi pericolose, eccessi di dimensione, versioni non supportate', () => {
  assert.ok(!M.validateAtlante({ v: 1, evil: {} }).ok); assert.ok(!M.validateAtlante({ v: 2 }).ok); assert.ok(!M.validateAtlante({ v: 1, xp: { 'ieri': 5 } }).ok);
  assert.ok(!M.validateAtlante(JSON.parse('{"v":1,"fav":{"__proto__":{"x":1}}}')).ok);
  const big = {}; for (let i = 0; i < 61000; i++) big['k' + i] = 1; assert.ok(!M.validateAtlante({ v: 1, esp: big }).ok);
  assert.ok(!M.validateTessera({ v: 1, titolo: { modo: 'personale', testo: 'x‮y' } }).ok); assert.ok(!M.validateTessera({ v: 1, vetrina: new Array(7).fill(null) }).ok); assert.ok(!M.validateTessera({ v: 1, sbloccati: { 'A B': '2026-11-01' } }).ok);
  assert.ok(!M.validateMissioni({ v: 1, ric: { k: { xp: -1 } } }).ok); assert.ok(!M.validateMissioni({ v: 1, extra: 1 }).ok); assert.ok(!M.validateMissioni({ v: 1, weeks: { x: { xp: 1 } } }).ok);
  assert.ok(!M.validateQuiz({ v: 1, stranger: 1 }).ok); assert.ok(!M.validateQuiz({ v: 1, seen: [] }).ok);
});
t('validateQuiz: la partita in corso (`game`) non entra nel backup; il resto è conservato', () => {
  const r = M.validateQuiz({ v: 1, seen: { q1: { l: 5 } }, stats: { games: 2 }, game: { qs: [1, 2, 3] }, created: 1 }); assert.ok(r.ok); const o = JSON.parse(r.value); assert.ok(!('game' in o)); assert.strictEqual(o.seen.q1.l, 5);
});
t('validateMissioni: round-trip del registro prodotto da grant/migrate', () => {
  const s = M.empty(); M.migrateFromClassic(s, bank(30), { now: T0 }); M.grant(s, 'a', 100, T0, { pool: 'ordine' }); M.consume(s, 'titolo', '1', T0); const r = M.validateMissioni(s); assert.ok(r.ok, r.motivo); assert.deepStrictEqual(M.sane(JSON.parse(r.value)), M.sane(s));
});

t('protect (import/ripristino/sync): registri mai in calo, dati modificabili seguono l\'ingresso', () => {
  const loc = { v: 1, fav: { a: 1, b: 1 }, col: { c1: { n: 'X', ids: [], ts: 1 } }, esp: { p: { ts: 1, t: 'p' }, q: { ts: 2, t: 'p' } }, ric: { 'dossier:p': { xp: 2, ts: 1, d: '2026-11-01' } }, xp: { '2026-11-01': 2 }, badge: { b1: 1 }, hub: {}, uni: {}, rel: {} };
  const inc = { v: 1, fav: { z: 1 }, col: {}, esp: { p: { ts: 1, t: 'p' } }, ric: {}, xp: {}, badge: {}, hub: {}, uni: {}, rel: {} };   // backup VECCHIO
  const o = M.protect('atlante', loc, inc); assert.ok(o.esp.q && o.esp.p && o.ric['dossier:p'] && o.badge.b1 && o.xp['2026-11-01'] === 2, 'progressi non scendono');
  assert.deepStrictEqual(Object.keys(o.fav), ['z'], 'preferiti seguono il file importato'); assert.deepStrictEqual(o.col, {});
  assert.ok(M.validateAtlante(o).ok);
  const b = M.protect('atlante', loc, null); assert.ok(b.esp.q && Object.keys(b.fav).length === 0, 'file vuoto: nessun progresso perso, preferiti azzerati come per ogni altro campo');
  assert.strictEqual(M.protect('atlante', null, null), null);
});
t('protect Tessera: personalizzazione segue il file, sblocchi permanenti mai revocati; file vuoto non cancella gli sblocchi', () => {
  const loc = T.sane({ vetrina: [{ t: 'badge', id: 'a' }], sbloccati: { bifrost: '2026-11-05' }, ts: 5 }), inc = T.sane({ titolo: { modo: 'personale', testo: 'Nuovo' }, sbloccati: { yggdrasil: '2026-11-01' }, ts: 9 });
  const o = M.protect('tessera', loc, inc); assert.strictEqual(o.titolo.testo, 'Nuovo'); assert.ok(o.sbloccati.bifrost && o.sbloccati.yggdrasil); assert.strictEqual(o.vetrina, null);
  const e = M.protect('tessera', loc, null); assert.ok(e && e.sbloccati.bifrost); assert.strictEqual(M.protect('tessera', null, null), null);
  assert.ok(M.validateTessera(o).ok);
});
t('protect Quiz: stelle/sbloccati/statistiche non scendono; errori da rivedere seguono il file; `game` mai importato', () => {
  const loc = { v: 1, wrong: { q1: { l: 1 } }, unlocked: { t1: 5 }, stats: { games: 9 }, campaign: { levels: { L1: { stars: 3 } }, bosses: {} }, missions: { wins: 4 } }, inc = { v: 1, wrong: {}, unlocked: {}, stats: { games: 2 }, campaign: { levels: { L1: { stars: 1 } }, bosses: {} }, missions: { wins: 1 }, game: { qs: [1] } };
  const o = M.protect('quiz', loc, inc); assert.strictEqual(o.stats.games, 9); assert.strictEqual(o.campaign.levels.L1.stars, 3); assert.ok(o.unlocked.t1); assert.deepStrictEqual(o.wrong, {}); assert.strictEqual(o.missions.wins, 4); assert.ok(!('game' in o));
  assert.ok(M.validateQuiz(o).ok); const f = M.protect('quiz', null, inc); assert.ok(!('game' in f));
});
t('protect missioni: registro mai in calo (device nuovo che importa un file vecchio)', () => {
  const a = M.empty(); M.grant(a, 'a', 100, T0, { pool: 'ordine' }); const b = M.empty(); const o = M.protect('missioni', a, b); assert.ok(M.has(o, 'a') && M.totalXp(o) === 100);
});
t('nessun XP/DOM/rete nel nucleo; nessuna chiave esistente rinominata', () => {
  const src = fs.readFileSync(path.join(__dirname, '../missioni2/core.js'), 'utf8'); assert.ok(!/\b(document|fetch|XMLHttpRequest|WebSocket|innerHTML|eval)\b/.test(src.replace(/\/\*[\s\S]*?\*\//g, '')));
  assert.strictEqual(M.KEYS.atlante, 'tva-atlante-v2'); assert.strictEqual(M.KEYS.tessera, 'marvel-ultimate-timeline-tessera-v2'); assert.strictEqual(M.KEYS.quiz, 'tvaquiz-lab-v1'); assert.strictEqual(M.KEYS.bank, 'marvel-ultimate-timeline-missioni-xp-bonus');
});
t('persistenza: registro corrotto NON sovrascrive la copia buona (-bak); load ripiega sulla copia', () => {
  const mem = {}; globalThis.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
  try {
    const a = M.empty(); M.grant(a, 'k1', 100, T0, { pool: 'ordine' }); assert.ok(M.save(a)); M.grant(a, 'k2', 50, T0, { pool: 'ordine' }); assert.ok(M.save(a));
    const good = mem[M.KEY + '-bak'] || mem[M.BAK]; assert.ok(good, 'copia presente');
    mem[M.KEY] = '{corrotto'; const st = M.load(); assert.ok(M.has(st, 'k1'), 'ripiego sulla copia');
    assert.ok(M.save(st)); assert.ok(JSON.parse(mem[M.BAK]).ric.k1, 'la copia buona non e\' stata sostituita dal dato corrotto');
    mem[M.KEY] = '{corrotto'; mem[M.BAK] = '{anche corrotto'; assert.deepStrictEqual(Object.keys(M.load().ric), [], 'tutto corrotto: registro vuoto, nessuna eccezione');
  } finally { delete globalThis.localStorage; }
});
console.log((fail ? 'FALLITI ' + fail + ' su ' : 'TUTTI SUPERATI: ') + (n + fail)); process.exit(fail ? 1 : 0);
