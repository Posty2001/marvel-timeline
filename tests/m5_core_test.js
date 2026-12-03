/* M5 — Archivio sigillato: nucleo puro (Node, dati SINTETICI). 8 voci, 10 XP, una sola apertura, retroattivo marcato, nessun sigillo di Stagione, merge convergente. */
const assert = require('assert'); const M = require('../missioni2/core.js'); const A = require('../missioni2/archivio.js'); const V = require('../missioni2/evolution.js'); const S = require('../missioni2/stagioni.js');
let ok = 0, bad = 0; function t(n, f) { try { f(); ok++; console.log('PASS', n); } catch (e) { bad++; console.log('FAIL', n, e.message); } }
const T0 = Date.UTC(2026, 11, 7, 10), DAY = 86400000, day = i => new Date(T0 + i * DAY).toISOString().slice(0, 10);
const CTX = { pronto: true, evo: {} };
const put = (st, k, xp, i) => { st.ric[k] = { xp: xp || 0, d: day(i || 0), ts: T0 + (i || 0) * DAY, src: 'v2' }; };
const arcXp = st => Object.keys(st.ric).filter(k => k.indexOf('arc-') === 0).reduce((a, k) => a + (st.ric[k].xp || 0), 0);
t('8 voci, 10 XP ciascuna, id unici e area sempre dichiarata', () => {
  assert.strictEqual(A.VOCI.length, 8); assert.strictEqual(A.XP, 10); assert.strictEqual(new Set(A.VOCI.map(v => v.id)).size, 8);
  A.VOCI.forEach(v => { assert.ok(v.area && v.n && v.d); });
});
t('profilo vuoto: nessuna voce aperta, nessun XP, nessuna penalità', () => {
  const st = M.empty(); const r = A.tick(M, st, CTX, T0); assert.strictEqual(r.crediti.length, 0); assert.strictEqual(arcXp(st), 0);
  const v = A.vista(M, st); assert.strictEqual(v.aperte, 0); v.voci.forEach(x => { assert.strictEqual(x.n, null); assert.strictEqual(x.desc, null); assert.ok(x.area); });
});
t('dati non pronti: tick inerte (mai crediti su stato incompleto)', () => {
  const st = M.empty(); put(st, 'camp-spider-verse', 150); const r = A.tick(M, st, { pronto: false, evo: {} }, T0); assert.strictEqual(r.crediti.length, 0); assert.ok(!st.ric['arc-ultimo-capitolo']);
});
t('Ultimo capitolo: una campagna conclusa → +10 una sola volta (idempotente)', () => {
  const st = M.empty(); put(st, 'camp-spider-verse', 150);
  let r = A.tick(M, st, CTX, T0); assert.strictEqual(r.crediti.length, 1); assert.strictEqual(r.crediti[0].xp, 10); assert.strictEqual(arcXp(st), 10);
  r = A.tick(M, st, CTX, T0 + DAY); assert.strictEqual(r.crediti.length, 0); assert.strictEqual(arcXp(st), 10);
});
t('Tre campagne: soglia 3 (due non bastano)', () => {
  const st = M.empty(); put(st, 'camp-spider-verse', 150); put(st, 'camp-infinito', 150); A.tick(M, st, CTX, T0); assert.ok(!st.ric['arc-tre-campagne']);
  put(st, 'camp-incursione', 0); A.tick(M, st, CTX, T0 + DAY); assert.ok(st.ric['arc-tre-campagne']); assert.ok(st.ric['arc-ultimo-capitolo']);
});
t('Tre su tre / Giornate piene: 1 sigillo del giorno e 10 sigilli del giorno', () => {
  const st = M.empty(); put(st, 'sigillo-' + day(0), 0, 0); A.tick(M, st, CTX, T0); assert.ok(st.ric['arc-tre-su-tre']); assert.ok(!st.ric['arc-giornate-piene']);
  for (let i = 1; i < 10; i++) put(st, 'sigillo-' + day(i), 0, i); A.tick(M, st, CTX, T0 + 11 * DAY); assert.ok(st.ric['arc-giornate-piene']);
});
t('Nastro completo: 4 settimane distinte con Ordine (anche non consecutive); due Ordini nella stessa settimana contano una volta', () => {
  const st = M.empty(); [0, 0, 14, 35].forEach((d, n) => put(st, 'ord-' + M.isoWeek(day(d)) + '-k' + n, 0, d)); A.tick(M, st, CTX, T0); assert.ok(!st.ric['arc-nastro-completo']);
  put(st, 'ord-' + M.isoWeek(day(70)) + '-z', 0, 70); A.tick(M, st, CTX, T0 + 71 * DAY); assert.ok(st.ric['arc-nastro-completo']);
});
t('Prima stagione: legge solo le Stagioni v2 (stg-<n> con credito reale); una classica/ereditata non conta', () => {
  const st = M.empty(); st.ric['stg-1'] = { xp: null, d: null, ts: 0, src: 'classic' }; A.tick(M, st, CTX, T0); assert.ok(!st.ric['arc-prima-stagione']);
  put(st, 'stg-1', 500); A.tick(M, st, CTX, T0 + DAY); assert.ok(st.ric['arc-prima-stagione']);
});
t('Doppio sguardo: confronto tra universi (evg:cp:*) o primo confronto', () => {
  const st = M.empty(); A.tick(M, st, CTX, T0); assert.ok(!st.ric['arc-doppio-sguardo']); M.consume(st, 'evg', 'cp:a|b', T0); A.tick(M, st, CTX, T0 + DAY); assert.ok(st.ric['arc-doppio-sguardo']);
});
t('Cinque sigilli = sigilli di specializzazione (cinque chiavi evo-sig-*)', () => {
  const st = M.empty(); [V.kSig('cronista', 1), V.kSig('cronista', 2), V.kSig('cartografo', 1), V.kSig('cartografo', 2)].forEach(k => put(st, k, 25)); A.tick(M, st, CTX, T0); assert.ok(!st.ric['arc-cinque-sigilli']);
  put(st, V.kSig('cartografo', 3), 25); A.tick(M, st, CTX, T0 + DAY); assert.ok(st.ric['arc-cinque-sigilli']);
});
t('retroattivo: primo avvio apre le voci già soddisfatte UNA volta (retro=true, marcatore arc:init); poi nessuna ripetizione', () => {
  const st = M.empty(); put(st, 'camp-spider-verse', 150); put(st, 'sigillo-' + day(0), 0, 0);
  const r = A.tick(M, st, CTX, T0); assert.ok(r.crediti.every(c => c.retro === true)); assert.ok(st.cons['arc:init']);
  const x = arcXp(st); const r2 = A.tick(M, st, CTX, T0 + DAY); assert.strictEqual(r2.crediti.length, 0); assert.strictEqual(arcXp(st), x);
  put(st, 'camp-infinito', 150); put(st, 'camp-genesi-mutante', 150); const r3 = A.tick(M, st, CTX, T0 + 2 * DAY); assert.ok(r3.crediti.length === 1 && r3.crediti[0].retro === false);
});
t('l\'Archivio NON genera sigilli di Stagione e non entra nel conteggio Stagioni/Evolution', () => {
  const st = M.empty(); put(st, 'camp-spider-verse', 150); A.tick(M, st, CTX, T0); const before = V.conta(M, st, {});
  assert.strictEqual(before.stag, 0); S.tick(M, st, T0 + DAY); assert.ok(!Object.keys(st.cons).some(k => /^(sgs|sge):arc-/.test(k)), 'nessun sigillo nasce da una voce d\'Archivio'); assert.strictEqual(S.vista(M, st, T0 + DAY).sigilli, 1, 'solo la campagna conclusa (regola M4), non l\'Archivio');
});
t('merge tra dispositivi: unione commutativa e idempotente, XP Archivio mai doppio', () => {
  const a = M.empty(), b = M.empty(); put(a, 'camp-spider-verse', 150); put(b, 'camp-spider-verse', 150); put(b, 'sigillo-' + day(0), 0, 0);
  A.tick(M, a, CTX, T0); A.tick(M, b, CTX, T0 + 5000);
  const ab = M.mergeLedger(a, b), ba = M.mergeLedger(b, a); assert.deepStrictEqual(Object.keys(ab.ric).sort(), Object.keys(ba.ric).sort());
  assert.strictEqual(arcXp(ab), arcXp(ba)); assert.strictEqual(arcXp(ab), 20, 'ultimo-capitolo 10 + tre-su-tre 10, ciascuna una sola volta');
  const abb = M.mergeLedger(ab, b); assert.strictEqual(arcXp(abb), 20); A.tick(M, ab, CTX, T0 + DAY); assert.strictEqual(arcXp(ab), 20);
});
t('vista: voce aperta rivela titolo/descrizione e data; chiusa resta sigillata', () => {
  const st = M.empty(); put(st, 'camp-spider-verse', 150); A.tick(M, st, CTX, T0); const v = A.vista(M, st); const u = v.voci.find(x => x.id === 'ultimo-capitolo'); assert.ok(u.got && u.n && u.desc);
  const c = v.voci.find(x => x.id === 'prima-stagione'); assert.ok(!c.got && c.n === null && c.desc === null && c.area === 'Stagione'); assert.strictEqual(v.aperte, 1);
});
console.log(ok + ' PASS, ' + bad + ' FAIL'); process.exit(bad ? 1 : 0);
