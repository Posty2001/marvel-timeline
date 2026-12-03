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

/* ============ M4.1 — unificazione, revisione tecnica, titoli ============ */
const fs = require('fs');
const wkOf = i => M.isoWeek(day(i));
const cls = (w, n) => w + '-' + n;   /* chiave classica */
const classicList = (n, wk) => Array.from({ length: n }, (_, i) => wk + '-tematica-c' + i);   /* n chiavi classiche (settimana wk) */
t('M4.1 nomi: la rotazione delle Stagioni v2 coincide con le 6 Stagioni classiche (codice reale, non solo anteprima)', () => {
  const html = fs.readFileSync(__dirname + '/../index.html', 'utf8'), blk = html.slice(html.indexOf('var STAGIONI_TVA = ['), html.indexOf('var CAT_MISSIONE_NOMI'));
  const nomi = [...blk.matchAll(/nome: (?:'([^']*)'|"([^"]*)")/g)].map(m => (m[1] || m[2]).replace(/'/g, '’'));
  assert.deepStrictEqual(nomi, S.NOMI.map(x => x.replace(/'/g, '’')));
  const st = mk(); S.tick(M, st, T0); for (let i = 0; i < 70; i++) sost(st, i, 'n' + i);
  const r = S.tick(M, st, T0 + 71 * DAY); assert.strictEqual(r.crediti.length, 7);
  r.crediti.forEach(c => assert.strictEqual(c.nome, S.NOMI[(c.n - 1) % 6])); assert.strictEqual(r.crediti[6].nome, 'La Guerra delle Incursioni', 'Stagione 07 = prima del ciclo');
});
t('M4.1 sync con settimane di attivazione diverse: vale la più antica, nessuna attività autentica persa, commutativo', () => {
  const A = mk(), B = mk(); A.cons['sgi:2026-W46'] = '2026-11-10'; B.cons['sgi:2026-W50'] = '2026-12-07';
  const k = '2026-W47-settimanale'; A.ric[k] = { xp: null, d: null, ts: 0, src: 'classic' }; B.ric[k] = { xp: null, d: null, ts: 0, src: 'classic' };
  const ab = M.mergeLedger(A, B), ba = M.mergeLedger(B, A); assert.deepStrictEqual(ab, ba);
  assert.strictEqual(S.startWeek(ab), '2026-W46'); S.tick(M, ab, T0); assert.ok(M.has(ab, k) && ab.cons['sgs:' + k], 'la missione del W47 (dopo l\'attivazione del dispositivo A) conta');
  const st = M.mergeLedger(ab, A); S.tick(M, st, T0 + DAY); assert.strictEqual(S.vista(M, st, T0 + DAY).sigilli, 1, 'nessun doppio');
});
t('M4.1 autenticità: giorno non valido, istante 0 o data futura non generano sigilli', () => {
  const st = mk(); S.tick(M, st, T0);
  st.ric['ord-2026-W50-a'] = { xp: 0, d: day(0), ts: 0, src: 'v2' };            /* ts 0 (copia/import) */
  st.ric['ord-2026-W50-b'] = { xp: 0, d: null, ts: T0, src: 'v2' };             /* senza giorno */
  st.ric['ord-2026-W50-c'] = { xp: 0, d: day(40), ts: T0, src: 'v2' };          /* futura */
  st.ric['sigillo-' + day(50)] = { xp: 0, d: day(0), ts: T0, src: 'v2' };       /* giorno della chiave futuro */
  st.ric['ord-2026-W50-ok'] = { xp: 0, d: day(0), ts: T0, src: 'v2' };
  S.tick(M, st, T0 + DAY); assert.strictEqual(S.vista(M, st, T0 + DAY).sigilli, 1);
});
t('M4.1 classiche della settimana di attivazione: NON riconosciute (nessuna evidenza affidabile: le copie migrate hanno ts 0)', () => {
  const st = mk(); S.tick(M, st, T0); const k = wkOf(0) + '-settimanale'; st.ric[k] = { xp: null, d: null, ts: 0, src: 'classic' };
  S.tick(M, st, T0 + 2 * DAY); assert.strictEqual(S.vista(M, st, T0 + 2 * DAY).sigilli, 0);
  const k2 = wkOf(7) + '-settimanale'; st.ric[k2] = { xp: null, d: null, ts: 0, src: 'classic' }; S.tick(M, st, T0 + 9 * DAY); assert.strictEqual(S.vista(M, st, T0 + 9 * DAY).sigilli, 1);
});
t('M4.1 coerenza dopo unione di registri divergenti: Stagioni concluse, sigilli e percorso mai incoerenti', () => {
  const A = mk(); S.tick(M, A, T0); for (let i = 0; i < 20; i++) sost(A, i, 'a' + i); S.tick(M, A, T0 + 21 * DAY); assert.strictEqual(S.fatte(A), 2);
  /* B ha Rapporti in giorni più antichi nella stessa settimana: il tetto di 3/settimana può sostituire quelli di A */
  const B = mk(); B.cons['sgi:2026-W50'] = '2026-12-07'; for (let i = 0; i < 3; i++) { B.ric['sigillo-' + day(i)] = { xp: 0, d: day(i), ts: T0 + i * DAY, src: 'v2' }; }
  for (let i = 0; i < 3; i++) { A.ric['sigillo-' + day(3 + i)] = { xp: 0, d: day(3 + i), ts: T0 + (3 + i) * DAY, src: 'v2' }; }
  S.tick(M, A, T0 + 22 * DAY); const unione = M.mergeLedger(A, B); S.tick(M, unione, T0 + 23 * DAY);
  const v = S.vista(M, unione, T0 + 23 * DAY); assert.ok(v.fatte >= 2); assert.ok(v.cur >= 0 && v.cur <= 9); assert.ok(v.sigilli >= 0);
  assert.strictEqual(v.fatte, S.fatte(unione)); assert.strictEqual(v.storico.length, v.fatte); assert.strictEqual(v.num, Math.max(Math.floor(v.sigilli / 10), v.fatte) + 1, 'numero Stagione coerente');
  assert.strictEqual(v.path.filter(x => x.got).length, v.cur === 0 ? v.path.filter(x => x.got).length : v.cur);
  assert.strictEqual(M.totalXp(unione) , M.totalXp(M.mergeLedger(B, A)), 'commutativo sugli XP');
});
t('M4.1 trasferimento: tratto classico in corso → sigilli ereditati, una volta, mai doppi con quelli già contati', () => {
  const st = mk(); S.tick(M, st, T0);                                     /* attivazione W50 */
  const vecchie = classicList(20, '2026-W40'), tratto = ['2026-W44-settimanale', '2026-W45-tematica-x', '2026-W46-saga-y'];
  const nuove = ['2026-W51-settimanale'];                                  /* settimana successiva: conta già per regola */
  const cl = { ric: vecchie.concat(tratto, nuove), fest: 2 };             /* 24 chiavi: 2 Stagioni classiche, tratto = ultime 4 */
  st.ric[nuove[0]] = { xp: null, d: null, ts: 0, src: 'classic' };
  let r = S.tick(M, st, T0 + 8 * DAY, cl);                                 /* settimana 51: la nuova conta per regola */
  assert.strictEqual(r.eredi, 3, 'solo le 3 di settimane ≤ attivazione; la quarta è già contata per regola'); assert.ok(st.cons['sgu:1']);
  tratto.forEach(k => assert.ok(st.cons['sgs:' + k] && st.cons['sge:' + k])); assert.ok(st.cons['sgs:' + nuove[0]] && !st.cons['sge:' + nuove[0]], 'mai ereditata e contata due volte');
  assert.strictEqual(S.vista(M, st, T0 + 8 * DAY).sigilli, 4); assert.strictEqual(M.totalXp(st), 0, 'nessun XP dalla sola migrazione');
  const j = JSON.stringify([st.ric, st.cons]); r = S.tick(M, st, T0 + 9 * DAY, cl); assert.strictEqual(JSON.stringify([st.ric, st.cons]), j, 'idempotente'); assert.strictEqual(r.eredi, 0);
});
t('M4.1 trasferimento: mai più di 9 ereditati, la sola migrazione non assegna +500; un sigillo nuovo chiude la Stagione una sola volta', () => {
  const st = mk(); S.tick(M, st, T0); const tratto = classicList(9, '2026-W45'); const cl = { ric: classicList(30, '2026-W30').concat(tratto), fest: 3 };
  let r = S.tick(M, st, T0 + DAY, cl); assert.strictEqual(r.eredi, 9); assert.strictEqual(r.crediti.length, 0); assert.strictEqual(M.totalXp(st), 0);
  sost(st, 1, 'nuova'); r = S.tick(M, st, T0 + 2 * DAY, cl); assert.strictEqual(r.crediti.length, 1); assert.strictEqual(M.totalXp(st), 500);
  /* limite di sicurezza in lettura: anche con 14 marcatori il reader ne usa al più 9 */
  const st2 = mk(); S.tick(M, st2, T0); for (let i = 0; i < 14; i++) { M.consume(st2, 'sgs', '2026-W40-tematica-z' + i, T0); M.consume(st2, 'sge', '2026-W40-tematica-z' + i, T0); } assert.strictEqual(S.vista(M, st2, T0).sigilli, 9);
});
t('M4.1 trasferimento: attesa se una Stagione classica è matura ma non ancora assegnata; chiavi non rappresentabili documentate, mai inventate', () => {
  const st = mk(); S.tick(M, st, T0); const cl = { ric: classicList(23, '2026-W40'), fest: 1 };   /* idx 2 > fest 1: il blocco classico deve prima assegnare */
  let r = S.tick(M, st, T0 + DAY, cl); assert.ok(!st.cons['sgu:1'] && r.eredi === 0); cl.fest = 2; r = S.tick(M, st, T0 + 2 * DAY, cl); assert.ok(st.cons['sgu:1']); assert.strictEqual(r.eredi, 3);
  const st3 = mk(); S.tick(M, st3, T0); r = S.tick(M, st3, T0 + DAY, { ric: ['road-to-doomsday-v1', 'xyz'], fest: 0 }); assert.strictEqual(r.nonRapp, 2); assert.strictEqual(S.vista(M, st3, T0 + DAY).sigilli, 0);
});
t('M4.1 trasferimento tra dispositivi: due dispositivi che migrano in modo indipendente convergono senza duplicazioni', () => {
  const base = mk(); S.tick(M, base, T0); const cl = { ric: classicList(10, '2026-W30').concat(['2026-W44-settimanale', '2026-W45-settimanale']), fest: 1 };
  const A = JSON.parse(JSON.stringify(base)), B = JSON.parse(JSON.stringify(base)); S.tick(M, A, T0 + DAY, cl); S.tick(M, B, T0 + 2 * DAY, cl);
  const u = M.mergeLedger(A, B); assert.deepStrictEqual(u, M.mergeLedger(B, A)); S.tick(M, u, T0 + 3 * DAY, cl);
  assert.strictEqual(S.vista(M, u, T0 + 3 * DAY).sigilli, 2); assert.strictEqual(M.totalXp(u), 0);
});
t('M4.1 titoli di prestigio: 1/3/6/10 Stagioni, nessun XP aggiuntivo, derivati dal registro canonico', () => {
  const st = mk(); S.tick(M, st, T0); let v = S.vista(M, st, T0); assert.deepStrictEqual(v.titoli.map(x => x.got), [false, false, false, false]);
  assert.deepStrictEqual(S.TITOLI.map(x => x.nome), ['Veterano delle Incursioni', 'Custode delle Stagioni', 'Signore delle Linee Temporali', 'Eterno del Multiverso']);
  for (let i = 0; i < 100; i++) sost(st, i, 'q' + i); S.tick(M, st, T0 + 101 * DAY); assert.strictEqual(S.fatte(st), 10);
  v = S.vista(M, st, T0 + 101 * DAY); assert.deepStrictEqual(v.titoli.map(x => x.got), [true, true, true, true]); assert.strictEqual(M.totalXp(st), 5000, 'solo i +500 delle Stagioni');
  const st3 = mk(); S.tick(M, st3, T0); for (let i = 0; i < 30; i++) sost(st3, i, 'w' + i); S.tick(M, st3, T0 + 40 * DAY); assert.deepStrictEqual(S.vista(M, st3, T0 + 40 * DAY).titoli.map(x => x.got), [true, true, false, false]);
});

/* ---- M5: caso della revisione indipendente — due dispositivi con progressi classici DIFFERENTI, uno già unificato (`sgu:1`) ---- */
const bankUnion = (a, b) => { const o = [], seen = {}; a.concat(b).forEach(k => { if (!seen[k]) { seen[k] = 1; o.push(k); } }); return o; };
t('M5 due dispositivi: A unificato (3 ereditate), B con altre 5 missioni classiche: dopo l\'unione nessun progresso legittimo perso, nessun XP duplicato, convergenza in ogni ordine', () => {
  const comuni = classicList(10, '2026-W30'), trA = ['2026-W44-settimanale', '2026-W45-tematica-x', '2026-W46-saga-y'], trB = ['2026-W43-tematica-b0', '2026-W44-tematica-b1', '2026-W46-tematica-b2', '2026-W47-tematica-b3', '2026-W48-saga-b4'];
  const base = mk(); S.tick(M, base, T0);
  const A = JSON.parse(JSON.stringify(base)), B = JSON.parse(JSON.stringify(base));
  const clA = { ric: comuni.concat(trA), fest: 1 }, clB = { ric: comuni.concat(trB), fest: 1 };
  S.tick(M, A, T0 + DAY, clA);                                            /* A unifica: 3 ereditate */
  assert.ok(A.cons['sgu:1']); assert.strictEqual(S.vista(M, A, T0 + DAY, clA).sigilli, 3);
  const U = M.mergeLedger(A, B); assert.deepStrictEqual(U, M.mergeLedger(B, A), 'unione commutativa');
  const clU1 = { ric: bankUnion(clA.ric, clB.ric), fest: 1 }, clU2 = { ric: bankUnion(clB.ric, clA.ric), fest: 1 };   /* ordine del registro classico unito: dipende da chi riceve */
  const U1 = JSON.parse(JSON.stringify(U)), U2 = JSON.parse(JSON.stringify(U));
  let r = S.tick(M, U1, T0 + 2 * DAY, clU1); S.tick(M, U2, T0 + 2 * DAY, clU2);
  assert.strictEqual(r.eredi, 5, 'le 5 missioni dell\'altro dispositivo vengono ereditate');
  trB.forEach(k => assert.ok(U1.cons['sgs:' + k] && U1.cons['sge:' + k], 'registrata: ' + k)); trA.forEach(k => assert.ok(U1.cons['sgs:' + k]));
  assert.strictEqual(S.vista(M, U1, T0 + 2 * DAY, clU1).sigilli, 8); assert.strictEqual(M.totalXp(U1), 0, 'nessun XP dalla sola eredità'); assert.strictEqual(stg(U1).length, 0, 'nessuna Stagione coniata');
  assert.deepStrictEqual(Object.keys(U1.cons).filter(k => /^sg[se]:/.test(k)).sort(), Object.keys(U2.cons).filter(k => /^sg[se]:/.test(k)).sort(), 'stesso risultato con l\'ordine inverso del registro classico');
  const j = JSON.stringify([U1.ric, U1.cons]); r = S.tick(M, U1, T0 + 3 * DAY, clU1); assert.strictEqual(r.eredi, 0); assert.strictEqual(JSON.stringify([U1.ric, U1.cons]), j, 'idempotente');
  /* la seconda unione con B (che ripassa dal proprio tick) non duplica nulla */
  const B2 = JSON.parse(JSON.stringify(B)); S.tick(M, B2, T0 + 2 * DAY, clB); const U3 = M.mergeLedger(U1, B2); S.tick(M, U3, T0 + 4 * DAY, clU1);
  assert.strictEqual(S.vista(M, U3, T0 + 4 * DAY, clU1).sigilli, 8); assert.strictEqual(M.totalXp(U3), 0);
});
t('M5.1 due dispositivi: un tratto con chiavi GIÀ ereditate non diventa mai anche Stagione classica (+500); le eredite non superano 9 e un solo sigillo nuovo chiude la Stagione v2 una volta sola', () => {
  const comuni = classicList(10, '2026-W30'), trA = classicList(6, '2026-W44'), trB = classicList(6, '2026-W46').map(k => k.replace('-c', '-d'));
  const base = mk(); S.tick(M, base, T0); const A = JSON.parse(JSON.stringify(base)); const clA = { ric: comuni.concat(trA), fest: 1 }; S.tick(M, A, T0 + DAY, clA);
  const clU = { ric: bankUnion(clA.ric, comuni.concat(trB)), fest: 1 };   /* tratto in corso (ordine canonico) = 12 chiavi, 6 già ereditate da A: la Stagione classica NON si assegna (doppio conteggio), le altre 6 sono progressi legittimi */
  assert.ok(!S.legacyMatura(clU, S.startWeek(A), A), 'con chiavi già ereditate la Stagione classica matura non vale: niente +500 classico per le stesse attività');
  assert.ok(S.legacyMatura(clU, S.startWeek(A)), 'senza il registro v2 (nessuna chiave ereditata nota) la regola di maturazione resta quella ordinaria');
  let r = S.tick(M, A, T0 + 2 * DAY, clU); assert.strictEqual(r.eredi, 6, 'le 6 chiavi dell\'altro dispositivo vengono ereditate (nulla di legittimo si perde)'); const v = S.vista(M, A, T0 + 2 * DAY, clU); assert.strictEqual(v.sigilli, 9, 'al massimo 9 sigilli contati'); assert.strictEqual(stg(A).length, 0, 'la sola eredità non conia una Stagione');
  r = S.tick(M, A, T0 + 3 * DAY, clU); assert.strictEqual(r.eredi, 0, 'idempotente');
  sost(A, 3, 'nuova'); S.tick(M, A, T0 + 4 * DAY, clU); S.tick(M, A, T0 + 5 * DAY, clU); assert.strictEqual(stg(A).length, 1, 'un solo sigillo nuovo chiude la Stagione, una volta sola');
});
t('M5 un tratto non toccato dall\'altro dispositivo: l\'eredità continua non registra mai chiavi di settimane successive all\'attivazione né altre non-classiche', () => {
  const st = mk(); S.tick(M, st, T0); const cl = { ric: classicList(2, '2026-W30').concat(['2026-W52-settimanale', 'road-to-doomsday-v1']), fest: 0 };
  const r = S.tick(M, st, T0 + DAY, cl); assert.strictEqual(r.eredi, 2); assert.ok(!st.cons['sgs:2026-W52-settimanale'] && r.nonRapp === 1);
});
console.log(ok + ' PASS, ' + bad + ' FAIL'); process.exit(bad ? 1 : 0);
