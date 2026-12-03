/* M4 — registro canonico delle Stagioni (Node, dati SINTETICI). */
const assert = require('assert'); const M = require('../missioni2/core.js'); const S = require('../missioni2/stagioni.js'); const V = require('../missioni2/evolution.js');
let ok = 0, bad = 0; function t(n, f) { try { f(); ok++; console.log('PASS', n); } catch (e) { bad++; console.log('FAIL', n, e.message); } }
const T0 = Date.UTC(2026, 11, 7, 10), DAY = 86400000;   /* lunedì 7/12/2026 (settimana 50) */
const day = i => new Date(T0 + i * DAY).toISOString().slice(0, 10);
const mk = () => M.empty();
function ord(st, i, k) { M.grant(st, 'ord-' + M.isoWeek(day(i)) + '-' + k, 0, T0 + i * DAY, { pool: null }); }
function sost(st, i, k) { M.grant(st, 'sost-' + M.isoWeek(day(i)) + '-' + k, 0, T0 + i * DAY, { pool: null }); }
function rapSigillo(st, i) { M.grant(st, 'sigillo-' + day(i), 0, T0 + i * DAY, {}); }
const xp = st => M.totalXp(st);
const stg = st => Object.keys(st.ric).filter(k => /^stg-/.test(k));
t('10 sigilli = 1 Stagione, +500 XP una volta sola; 9 non bastano', () => {
  const st = mk(); S.tick(M, st, T0);
  for (let i = 0; i < 9; i++) sost(st, i * 7, 's' + i);
  let r = S.tick(M, st, T0 + 70 * DAY); assert.strictEqual(r.crediti.length, 0); assert.strictEqual(xp(st), 0);
  sost(st, 70, 'x'); r = S.tick(M, st, T0 + 71 * DAY); assert.strictEqual(r.crediti.length, 1); assert.strictEqual(r.crediti[0].xp, 500); assert.strictEqual(xp(st), 500 + 0);
  r = S.tick(M, st, T0 + 72 * DAY); assert.strictEqual(r.crediti.length, 0, 'idempotente'); assert.strictEqual(stg(st).length, 1);
});
t('Rapporti: massimo 3 sigilli a settimana (il quarto non conta)', () => {
  const st = mk(); S.tick(M, st, T0); for (let i = 0; i < 5; i++) st.ric['sigillo-' + day(i)] = { xp: 0, d: day(i), ts: T0 + i * DAY, src: 'v2' };   /* 5 giorni nella stessa settimana: il motore ne concederebbe 3, qui si prova il tetto di lettura */
  S.tick(M, st, T0 + 6 * DAY); assert.strictEqual(S.vista(M, st, T0 + 6 * DAY).sigilli, 3);
  st.ric['sigillo-' + day(7)] = { xp: 0, d: day(7), ts: T0 + 7 * DAY, src: 'v2' }; S.tick(M, st, T0 + 8 * DAY); assert.strictEqual(S.vista(M, st, T0 + 8 * DAY).sigilli, 4, 'settimana successiva: di nuovo disponibili');
});
t('NON generano sigilli: voci migrate (classic), capitoli retroattivi (derived), settimana di attivazione e precedenti', () => {
  const st = mk();
  for (let i = 0; i < 12; i++) st.ric['2026-W40-saga-x' + i] = { xp: null, d: null, ts: 0, src: 'classic' };   /* storico migrato */
  for (let i = 0; i < 12; i++) st.ric['cap-camp-' + i] = { xp: 0, d: day(0), ts: T0, src: 'derived' };
  st.ric['road-to-doomsday-v1'] = { xp: null, d: null, ts: 0, src: 'derived' };
  S.tick(M, st, T0); st.ric['2026-W50-settimanale'] = { xp: null, d: null, ts: 0, src: 'classic' };   /* stessa settimana dell'attivazione: escluso (scelta prudente) */
  S.tick(M, st, T0 + DAY); assert.strictEqual(S.vista(M, st, T0 + DAY).sigilli, 0); assert.strictEqual(stg(st).length, 0); assert.strictEqual(xp(st), 0);
});
t('missione classica NUOVA (settimana successiva all\'attivazione) = sigillo; una sola volta', () => {
  const st = mk(); S.tick(M, st, T0); st.ric['2026-W51-settimanale'] = { xp: null, d: null, ts: 0, src: 'classic' };
  S.tick(M, st, T0 + 8 * DAY); assert.strictEqual(S.vista(M, st, T0 + 8 * DAY).sigilli, 1); S.tick(M, st, T0 + 9 * DAY); assert.strictEqual(S.vista(M, st, T0 + 9 * DAY).sigilli, 1);
});
t('progressi autentici già registrati (src v2) si conservano alla prima attivazione, senza duplicazioni', () => {
  const st = mk(); for (let i = 0; i < 10; i++) sost(st, i * 7, 'p' + i);
  const r = S.tick(M, st, T0 + 80 * DAY); assert.strictEqual(r.crediti.length, 1); assert.strictEqual(r.crediti[0].retro, true, 'riconoscimento al primo avvio, segnalato come tale');
  assert.strictEqual(xp(st), 500); S.tick(M, st, T0 + 81 * DAY); assert.strictEqual(xp(st), 500);
});
t('cambio settimana e persistenza: il percorso non si azzera, nessuna penalità', () => {
  const st = mk(); S.tick(M, st, T0); for (let i = 0; i < 4; i++) sost(st, i * 7, 'w' + i); S.tick(M, st, T0 + 30 * DAY);
  const v1 = S.vista(M, st, T0 + 30 * DAY); const v2 = S.vista(M, st, T0 + 200 * DAY); assert.strictEqual(v1.cur, 4); assert.strictEqual(v2.cur, 4, 'mesi senza attività: nessun azzeramento');
  const copia = M.sane ? M.sane(JSON.parse(JSON.stringify(st))) : JSON.parse(JSON.stringify(st)); assert.strictEqual(S.vista(M, copia, T0 + 30 * DAY).cur, 4, 'serializzazione/ricarica');
});
t('sync e import: unione di due dispositivi, nessun doppio +500, nessuna perdita', () => {
  const a = mk(), b = mk(); S.tick(M, a, T0); S.tick(M, b, T0);
  for (let i = 0; i < 6; i++) sost(a, i * 7, 'a' + i); for (let i = 0; i < 6; i++) sost(b, i * 7, 'b' + i);
  S.tick(M, a, T0 + 50 * DAY); S.tick(M, b, T0 + 50 * DAY); assert.strictEqual(stg(a).length, 0); assert.strictEqual(stg(b).length, 0);
  const m = M.mergeLedger(a, b); const r = S.tick(M, m, T0 + 51 * DAY); assert.strictEqual(r.crediti.length, 1, '12 sigilli uniti = 1 Stagione'); assert.strictEqual(xp(m), 500);
  const m2 = M.mergeLedger(m, a); S.tick(M, m2, T0 + 52 * DAY); assert.strictEqual(xp(m2), 500, 'ripetere l\'unione non duplica');
  const m3 = M.mergeLedger(b, m); S.tick(M, m3, T0 + 53 * DAY); assert.strictEqual(xp(m3), 500, 'unione commutativa');
  /* ciascun dispositivo ha già assegnato la propria Stagione 1: unione = una sola chiave stg-1 */
  const c = mk(), d = mk(); S.tick(M, c, T0); S.tick(M, d, T0); for (let i = 0; i < 10; i++) { sost(c, i * 7, 'c' + i); sost(d, i * 7, 'c' + i); }
  S.tick(M, c, T0 + 80 * DAY); S.tick(M, d, T0 + 81 * DAY); const u = M.mergeLedger(c, d); S.tick(M, u, T0 + 82 * DAY); assert.strictEqual(xp(u), 500, 'stessa Stagione su due dispositivi = un solo credito');
});
t('Variante Prima / Due Stagioni leggono il registro canonico; nessun mandato senza gli altri requisiti', () => {
  const st = mk(); S.tick(M, st, T0); for (let i = 0; i < 20; i++) sost(st, i * 7, 'e' + i); S.tick(M, st, T0 + 200 * DAY);
  assert.strictEqual(stg(st).length, 2); assert.strictEqual(V.stagFatte(st), 2);
  const c = V.conta(M, st, { tit: 0 }); assert.strictEqual(c.stag, 2);
  V.tick(M, st, { pronto: true, quiz: [], mondi: [], arcade: [], uniDone: [] }, [], T0 + 201 * DAY); assert.ok(!M.has(st, 'evo-leg-variante-prima')); 
});
t('non pronto / chiavi fuori standard: nessun errore', () => { const st = mk(); st.ric['sigillo-xx'] = { xp: 0, d: day(0), ts: 0, src: 'v2' }; S.tick(M, st, T0); S.tick(M, st, T0 + DAY); assert.strictEqual(S.vista(M, st, T0).sigilli, 0); });
console.log(ok + ' PASS, ' + bad + ' FAIL'); process.exit(bad ? 1 : 0);
