/* M5.1 — Obiettivi personali: nucleo puro (Node, dati SINTETICI). Nessun XP, persistenza nel registro v2, unione tra dispositivi, eliminazione senza effetti sui progressi. */
const assert = require('assert'); const M = require('../missioni2/core.js'); const O = require('../missioni2/obiettivi.js');
let ok = 0, bad = 0; function t(n, f) { try { f(); ok++; console.log('PASS', n); } catch (e) { bad++; console.log('FAIL', n, e.message); } }
const T0 = Date.UTC(2026, 11, 7, 10), DAY = 86400000;
const snap = (o) => Object.assign({ pronto: true, tit: 10, ep: 20, dos: 5, uni: 3, sagas: { s1: { n: 'Infinity Saga', tot: 6, vis: 2 }, s2: { n: 'Fase Uno', tot: 4, vis: 4 } }, camp: { infinito: { n: 'Infinito', fatti: 2, tot: 5, conclusa: false }, 'spider-verse': { n: 'Spider-Verse', fatti: 5, tot: 5, conclusa: true } }, seal: { 'cronista:1': { n: 'Cronista del Tempo · Primo', got: false, fatti: 3, tot: 6 }, 'cronista:2': { n: 'Cronista · Secondo', got: true, fatti: 6, tot: 6 } } }, o || {});
const mk = () => M.empty();
const crea = (st, tp, p, s, now) => O.crea(M, st, { t: tp, p }, s || snap(), now || T0);
t('tipologie: sette, nessuna nuova sezione/XP nel modello', () => { assert.deepStrictEqual(O.TIPI.map(x => x.id), ['saga', 'titoli', 'episodi', 'dossier', 'universi', 'campagna', 'sigillo']); });
t('massimo 3 obiettivi ATTIVI: il quarto è rifiutato; uno completato libera il posto', () => {
  const st = mk(); assert.ok(crea(st, 'titoli', { n: 3 }).ok); assert.ok(crea(st, 'episodi', { n: 5 }).ok); assert.ok(crea(st, 'dossier', { n: 2 }).ok);
  const r = crea(st, 'universi', { n: 1 }); assert.ok(!r.ok && /3 obiettivi/.test(r.motivo));
  O.tick(M, st, snap({ tit: 13 }), T0 + DAY); assert.strictEqual(O.vista(M, st, snap({ tit: 13 })).attivi, 2); assert.ok(crea(st, 'universi', { n: 1 }, snap({ tit: 13 }), T0 + DAY).ok);
});
t('quantitativi: il conteggio parte dalla CREAZIONE (progressi già esistenti non contano)', () => {
  const st = mk(); const r = crea(st, 'titoli', { n: 5 }, snap({ tit: 10 })); const g = () => O.vista(M, st, snap({ tit: 12 })).lista[0];
  assert.strictEqual(st.ob[r.id].b, 10); assert.strictEqual(g().have, 2); assert.strictEqual(g().need, 5);
  O.tick(M, st, snap({ tit: 14 }), T0 + DAY); assert.ok(!st.ob[r.id].d); O.tick(M, st, snap({ tit: 15 }), T0 + DAY); assert.ok(st.ob[r.id].d);
});
t('completamento riconosciuto UNA volta e permanente (anche se il contatore poi scende)', () => {
  const st = mk(); const r = crea(st, 'dossier', { n: 2 }, snap({ dos: 5 })); let x = O.tick(M, st, snap({ dos: 7 }), T0 + DAY); assert.strictEqual(x.completati.length, 1);
  x = O.tick(M, st, snap({ dos: 7 }), T0 + 2 * DAY); assert.strictEqual(x.completati.length, 0); O.tick(M, st, snap({ dos: 0 }), T0 + 3 * DAY);
  const v = O.vista(M, st, snap({ dos: 0 })).lista[0]; assert.ok(v.ok && v.testo === 'Completato' && v.have === v.need); assert.strictEqual(st.ob[r.id].d, M.dayKey(T0 + DAY, st.clock.tz));
});
t('saga, campagna e sigillo usano il progresso REALE già registrato (incluso)', () => {
  const st = mk(); const a = crea(st, 'saga', { h: 's1' }), b = crea(st, 'campagna', { id: 'infinito' }), c = crea(st, 'sigillo', { s: 'cronista', i: 1 });
  const v = O.vista(M, st, snap()).lista; const by = id => v.find(x => x.id === id);
  assert.strictEqual(by(a.id).have, 2); assert.strictEqual(by(a.id).need, 6); assert.strictEqual(by(b.id).have, 2); assert.strictEqual(by(b.id).need, 5); assert.strictEqual(by(c.id).have, 3); assert.strictEqual(by(c.id).need, 6);
  const s2 = snap({ sagas: { s1: { n: 'Infinity Saga', tot: 6, vis: 6 } }, camp: { infinito: { n: 'Infinito', fatti: 5, tot: 5, conclusa: true } }, seal: { 'cronista:1': { n: 'x', got: true, fatti: 6, tot: 6 } } });
  const x = O.tick(M, st, s2, T0 + DAY); assert.strictEqual(x.completati.length, 3);
});
t('bersagli già completati non si possono creare (saga, campagna, sigillo)', () => {
  const st = mk(); assert.ok(!crea(st, 'saga', { h: 's2' }).ok); assert.ok(!crea(st, 'campagna', { id: 'spider-verse' }).ok); assert.ok(!crea(st, 'sigillo', { s: 'cronista', i: 2 }).ok); assert.ok(!crea(st, 'saga', { h: 'zz' }).ok);
});
t('dati non pronti: nessuna creazione e nessun completamento (la base sarebbe sbagliata)', () => {
  const st = mk(); assert.ok(!crea(st, 'titoli', { n: 3 }, { pronto: false }).ok); crea(st, 'titoli', { n: 1 }, snap({ tit: 1 })); const x = O.tick(M, st, { pronto: false, tit: 99 }, T0); assert.strictEqual(x.completati.length, 0);
});
t('modifica: nuova versione, il completamento non si trasferisce; un completato non si modifica; validazioni', () => {
  const st = mk(); const r = crea(st, 'titoli', { n: 5 }, snap({ tit: 10 })); const ts0 = st.ob[r.id].ts, b0 = st.ob[r.id].b;
  assert.ok(O.modifica(M, st, r.id, { n: 8 }, snap({ tit: 11 }), T0 + 5).ok); assert.strictEqual(st.ob[r.id].p.n, 8); assert.ok(st.ob[r.id].ts > ts0); assert.strictEqual(st.ob[r.id].b, b0, 'la base resta quella della creazione');
  assert.ok(!O.modifica(M, st, r.id, { n: 0 }, snap(), T0 + 6).ok); assert.ok(!O.modifica(M, st, r.id, { n: 9999 }, snap(), T0 + 6).ok);
  O.tick(M, st, snap({ tit: 30 }), T0 + DAY); assert.ok(st.ob[r.id].d); assert.ok(!O.modifica(M, st, r.id, { n: 3 }, snap({ tit: 30 }), T0 + DAY).ok);
});
t('eliminazione: tombstone, nessun progresso/ricompensa/XP dell\'app modificato', () => {
  const st = mk(); M.grant(st, 'sigillo-2026-12-01', 0, T0, {}); M.grant(st, 'rap-2026-12-01-R1', 5, T0, { pool: 'rap', dayCap: 15 }); st.cons['x:1'] = '2026-12-01';
  const snapDati = () => JSON.stringify({ ric: st.ric, days: st.days, weeks: st.weeks, cons: st.cons, tz: st.clock.tz, mig: st.mig }), before = snapDati(), last0 = st.clock.last, xp0 = M.totalXp(st);
  const a = crea(st, 'titoli', { n: 2 }, snap({ tit: 1 })); const b = crea(st, 'saga', { h: 's1' }); O.tick(M, st, snap({ tit: 9 }), T0 + DAY); O.elimina(st, a.id, T0 + 2 * DAY); O.elimina(st, b.id, T0 + 2 * DAY);
  assert.strictEqual(O.vista(M, st, snap()).lista.length, 0); assert.strictEqual(st.ob[a.id].x, 1);
  assert.strictEqual(snapDati(), before, 'nessun altro dato cambia'); assert.ok(st.clock.last >= last0, 'la guardia anti-rollback dell\'orologio può solo avanzare'); assert.strictEqual(M.totalXp(st), xp0, 'nessun XP');
});
t('nessun XP in nessuna fase del ciclo di vita (creazione, avanzamento, completamento)', () => {
  const st = mk(); const x0 = M.totalXp(st); crea(st, 'titoli', { n: 1 }, snap({ tit: 0 })); O.tick(M, st, snap({ tit: 5 }), T0 + DAY); assert.strictEqual(M.totalXp(st), x0); assert.strictEqual(Object.keys(st.ric).length, 0);
});
t('persistenza: sane/validate accettano `ob`; rifiutano tipi/parametri/ID non validi; validatore del profilo', () => {
  const st = mk(); crea(st, 'titoli', { n: 3 }); const s2 = M.sane(JSON.parse(JSON.stringify(st))); assert.deepStrictEqual(s2.ob, st.ob); assert.ok(M.validateMissioni(JSON.parse(JSON.stringify(st))).ok);
  assert.ok(!M.validateMissioni({ v: 1, ob: { abcd1: { t: 'xp-gratis', p: { n: 3 }, b: 0, c: 1, ts: 1 } } }).ok); assert.ok(!M.validateMissioni({ v: 1, ob: { 'A B': { t: 'titoli', p: { n: 3 }, b: 0, c: 1, ts: 1 } } }).ok);
  assert.ok(!M.validateMissioni({ v: 1, ob: { abcd1: { t: 'titoli', p: { n: -3 }, b: 0, c: 1, ts: 1 } } }).ok); assert.ok(!M.validateMissioni({ v: 1, ob: [] }).ok);
  assert.deepStrictEqual(M.sane({ v: 1, ob: { abcd1: { t: 'saga', p: { h: '<script>' }, c: 1, ts: 1 } } }).ob, undefined);
});
t('unione tra dispositivi: commutativa e idempotente; elimina vince su versione più vecchia; modifica più recente vince su elimina', () => {
  const A = mk(), B = mk(); const r = crea(A, 'titoli', { n: 5 }, snap({ tit: 10 }), T0); B.ob = JSON.parse(JSON.stringify(A.ob));
  O.elimina(A, r.id, T0 + 1000); const mAB = M.mergeLedger(A, B), mBA = M.mergeLedger(B, A); assert.deepStrictEqual(mAB.ob, mBA.ob); assert.strictEqual(mAB.ob[r.id].x, 1); assert.deepStrictEqual(M.mergeLedger(mAB, B).ob, mAB.ob);
  O.modifica(M, B, r.id, { n: 7 }, snap({ tit: 10 }), T0 + 5000); const m2 = M.mergeLedger(A, B); assert.ok(!m2.ob[r.id].x && m2.ob[r.id].p.n === 7); assert.deepStrictEqual(M.mergeLedger(B, A).ob, m2.ob);
});
t('unione: il completamento si conserva solo se appartiene alla versione vincente (stesso ts)', () => {
  const A = mk(), B = mk(); const r = crea(A, 'titoli', { n: 2 }, snap({ tit: 0 }), T0); B.ob = JSON.parse(JSON.stringify(A.ob)); O.tick(M, A, snap({ tit: 9 }), T0 + DAY); assert.ok(A.ob[r.id].d);
  assert.ok(M.mergeLedger(A, B).ob[r.id].d, 'stessa versione: il completamento si propaga'); O.modifica(M, B, r.id, { n: 20 }, snap({ tit: 0 }), T0 + 9000); const m = M.mergeLedger(A, B); assert.ok(!m.ob[r.id].d && m.ob[r.id].p.n === 20, 'versione nuova: non eredita il completamento');
});
t('importazione/ripristino (protect): il profilo in ingresso non risuscita un obiettivo eliminato dopo', () => {
  const L = mk(), I = mk(); const r = crea(I, 'saga', { h: 's1' }, snap(), T0); L.ob = JSON.parse(JSON.stringify(I.ob)); O.elimina(L, r.id, T0 + 5000);
  const p = M.protect('missioni', L, I); assert.strictEqual(p.ob[r.id].x, 1);
});
t('ricompense e progressi (ric/cons) dell\'unione non cambiano per gli obiettivi', () => {
  const A = mk(), B = mk(); M.grant(A, 'sigillo-2026-12-01', 0, T0, {}); crea(B, 'titoli', { n: 3 }); const m = M.mergeLedger(A, B); assert.deepStrictEqual(Object.keys(m.ric), ['sigillo-2026-12-01']); assert.ok(m.ob);
});
console.log(ok + ' PASS, ' + bad + ' FAIL'); process.exit(bad ? 1 : 0);
