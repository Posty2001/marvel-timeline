/* M5.1-C — Eredità continua: una stessa attività classica NON può contribuire due volte ai +500 (sigillo ereditato + Stagione classica maturata dopo l'unione di due dispositivi).
   Nucleo puro (Node, dati SINTETICI). Usa le funzioni REALI: stagioni.js (tick/eredita/legacyMatura) e core.js (mergeBank, mergeLedger). Simula il blocco classico di index.html con la stessa regola.
   Verifica anche: ordini di sincronizzazione diversi, registri classici divergenti, nessuna revoca, attività classiche dopo l'unificazione fuori dal trasferimento storico. */
const assert = require('assert'); const M = require('../missioni2/core.js'); const S = require('../missioni2/stagioni.js');
let ok = 0, bad = 0; function t(n, f) { try { f(); ok++; console.log('PASS', n); } catch (e) { bad++; console.log('FAIL', n, e.message); } }
const T0 = Date.UTC(2026, 11, 7, 10), DAY = 86400000;
const key = (w, i) => '2026-W' + String(w).padStart(2, '0') + '-tematica-c' + i;                 // settimana w, chiave i
const keys = (w, n, o) => Array.from({ length: n }, (_, i) => key(w, (o || 0) + i));
const startOf = st => Object.keys(st.cons).filter(k => k.indexOf('sgi:') === 0).map(k => k.slice(4)).sort()[0] || null;
/* dispositivo = { st (registro v2), bank: { ric:[], fest }, awarded: [chiavi del tratto classico assegnato], xpClassic } */
const dev = (ric, fest, st) => { const d = { st: st || M.empty(), bank: { ric: ric.slice(), fest: fest || 0 }, awarded: [], xpClassic: 0 }; return d; };
function classico(d) {   /* stessa regola del blocco di index.html: dopo sgu:1 solo la Stagione «matura» fatta di soli progressi precedenti all'attivazione */
  const unif = !!d.st.cons['sgu:1'], idx = Math.floor(S.canonico(d.bank).length / 10);
  if ((!unif || S.legacyMatura(d.bank, startOf(d.st), d.st)) && idx > d.bank.fest) { d.awarded = d.awarded.concat(S.canonico(d.bank).slice(d.bank.fest * 10, d.bank.fest * 10 + 10)); d.bank.fest++; d.xpClassic += 500; }
}
const tick = (d, i) => { S.tick(M, d.st, T0 + (i || 0) * DAY, { ric: d.bank.ric, fest: d.bank.fest }); classico(d); };
const inherited = d => Object.keys(d.st.cons).filter(k => k.indexOf('sge:') === 0).map(k => k.slice(4));
const bk = d => ({ totale: 0, ricompensate: d.bank.ric });
const sync = (a, b) => { const bank = M.mergeBank(bk(a), bk(b)); a.bank = { ric: bank.ricompensate, fest: Math.max(a.bank.fest, b.bank.fest) }; a.st = M.mergeLedger(a.st, b.st); a.awarded = Array.from(new Set(a.awarded.concat(b.awarded))); a.xpClassic = Math.max(a.xpClassic, b.xpClassic); return a; };
const disgiunti = d => { const I = inherited(d), A = new Set(d.awarded); return I.filter(k => A.has(k)); };
/* Dispositivo A già unificato in W44 con 6 chiavi classiche; dispositivo B (non unificato) con 7 chiavi diverse, tutte anteprime ≤ W44. */
function scenario(ordine) {
  const A = dev(keys(40, 6), 0), B = dev(keys(41, 7, 100), 0);
  S.tick(M, A.st, Date.UTC(2026, 10, 2), { ric: [], fest: 0 });   // attivazione in W44 (sgi:) con registro classico ancora vuoto
  A.st.cons = Object.assign({}, A.st.cons); const w = Object.keys(A.st.cons).find(k => k.indexOf('sgi:') === 0); A.st.cons['sgi:2026-W44'] = A.st.cons[w]; if (w !== 'sgi:2026-W44') delete A.st.cons[w];
  tick(A, 1);   // trasferimento una tantum: 6 chiavi → 6 sigilli ereditati
  assert.strictEqual(inherited(A).length, 6, 'premessa: 6 ereditati');
  let X = ordine === 'AB' ? sync(A, B) : sync(Object.assign(dev([], 0), { st: A.st, bank: A.bank, awarded: A.awarded, xpClassic: A.xpClassic }), B);
  if (ordine === 'BA') { const Y = dev(B.bank.ric, B.bank.fest, M.empty()); Y.st = M.mergeLedger(B.st, A.st); const mb = M.mergeBank(bk(B), bk(A)); Y.bank = { ric: mb.ricompensate, fest: 0 }; X = Y; }
  assert.strictEqual(X.bank.ric.length, 13, 'premessa: registro unito di 13 chiavi'); tick(X, 2); tick(X, 3); return X;
}
['AB', 'BA'].forEach(o => {
  t('due dispositivi (' + o + '): il tratto matura con chiavi già ereditate → nessuna chiave in sigillo ereditato E in Stagione classica', () => {
    const X = scenario(o); assert.ok(X.awarded.length === 10 || X.xpClassic === 0, 'premessa'); assert.deepStrictEqual(disgiunti(X), [], 'chiavi contate due volte: ' + disgiunti(X).join());
  });
  t('due dispositivi (' + o + '): nessuna revoca (sigilli ereditati e registro v2 restano), nessun XP perso', () => {
    const X = scenario(o); assert.strictEqual(inherited(X).length >= 6, true); assert.ok(X.st.cons['sgu:1']);
    Object.keys(X.st.cons).filter(k => k.indexOf('sge:') === 0).forEach(k => assert.ok(X.st.cons['sgs:' + k.slice(4)], 'sigillo ereditato mantenuto'));
  });
});
t('conteggio: un registro classico di 13 chiavi (6 già ereditate) non produce più di 1 Stagione complessiva da quelle attività', () => {
  const X = scenario('AB'); const usate = new Set(inherited(X).concat(X.awarded)); assert.ok(usate.size <= X.bank.ric.length, 'più attività contate che chiavi esistenti');
  const stag = Object.keys(X.st.ric).filter(k => /^stg-\d+$/.test(k)).length; assert.ok(X.xpClassic / 500 + stag <= 1, 'Stagioni da quelle 13 attività: classiche ' + X.xpClassic / 500 + ' + v2 ' + stag);
});
t('attività classiche DOPO l\'unificazione (settimane > attivazione) non entrano nel trasferimento storico', () => {
  const A = dev(keys(40, 3), 0); S.tick(M, A.st, Date.UTC(2026, 10, 2), { ric: [], fest: 0 }); const wk = startOf(A.st); tick(A, 1);
  A.bank.ric = A.bank.ric.concat(keys(60, 4, 200)); tick(A, 2); tick(A, 3);
  inherited(A).forEach(k => assert.ok(/^2026-W(\d\d)/.exec(k)[1] <= wk.slice(-2), 'ereditata una chiave successiva: ' + k)); assert.strictEqual(inherited(A).length, 3);
});
t('max 9 ereditati e nessuna Stagione v2 dalla sola eredità (serve almeno un sigillo nuovo)', () => {
  const A = dev(keys(30, 9), 0); S.tick(M, A.st, Date.UTC(2026, 10, 2), { ric: [], fest: 0 }); tick(A, 1); tick(A, 2); assert.ok(inherited(A).length <= 9); assert.ok(!Object.keys(A.st.ric).some(k => /^stg-/.test(k)));
});
t('sigilli contati dall\'eredità: al massimo 9 (nessuna Stagione v2 dalla sola migrazione), anche con registri classici di 13 chiavi', () => {
  ['AB', 'BA'].forEach(o => { const X = scenario(o); const v = S.vista(M, X.st, T0 + 9 * DAY); assert.ok(v.sigilli <= 9, o + ': sigilli ' + v.sigilli); assert.strictEqual(Object.keys(X.st.ric).filter(k => /^stg-/.test(k)).length, 0); });
});
t('idempotenza: tick ripetuti non cambiano nulla (ereditati, Stagioni, registro)', () => {
  const X = scenario('AB'); const a = JSON.stringify([X.st.cons, X.st.ric, X.bank, X.xpClassic]); tick(X, 4); tick(X, 5); assert.strictEqual(JSON.stringify([X.st.cons, X.st.ric, X.bank, X.xpClassic]), a);
});
t('Stagione classica assegnata PRIMA (fest=1) e unione con registro divergente dopo: nessuna chiave assegnata diventa sigillo ereditato', () => {
  const A = dev(keys(20, 10), 1); A.awarded = keys(20, 10); S.tick(M, A.st, Date.UTC(2026, 10, 2), { ric: [], fest: 0 }); const B = dev(keys(25, 5, 300), 0);
  [['AB', () => sync(A, B)], ['BA', () => { const Y = dev(B.bank.ric, 0, M.mergeLedger(B.st, A.st)); const mb = M.mergeBank(bk(B), bk(A)); Y.bank = { ric: mb.ricompensate, fest: 1 }; Y.awarded = A.awarded.slice(); return Y; }]].forEach(([n, f]) => {
    const X0 = f(); const X = Object.assign({}, X0); assert.strictEqual(X.bank.ric.length, 15, 'premessa: 15 chiavi'); assert.strictEqual(X.bank.fest, 1); tick(X, 1); tick(X, 2); assert.deepStrictEqual(disgiunti(X), [], n + ': chiavi contate due volte ' + disgiunti(X).join());
  });
});
if (process.env.DBG) { const X = scenario('AB'); console.log('ered', inherited(X).length, 'awarded', X.awarded.length, 'bank', X.bank.ric.length, 'fest', X.bank.fest, 'xpC', X.xpClassic, 'inter', disgiunti(X).length, 'stg', Object.keys(X.st.ric).filter(k=>/^stg-/.test(k)).length, 'sgs', Object.keys(X.st.cons).filter(k=>k.indexOf('sgs:')===0).length); }
console.log(ok + ' PASS, ' + bad + ' FAIL'); process.exit(bad ? 1 : 0);
