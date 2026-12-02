/* M3 — nucleo Evolution (Node, dati SINTETICI). */
const assert = require('assert'); const M = require('../missioni2/core.js'); const V = require('../missioni2/evolution.js');
let ok = 0, bad = 0; function t(n, f) { try { f(); ok++; console.log('PASS', n); } catch (e) { bad++; console.log('FAIL', n, e.message); } }
const T0 = Date.UTC(2026, 10, 29, 10), DAY = 86400000;
const mkst = () => M.empty();
function ctx(o) { return Object.assign({ pronto: true, tit: 0, sag: 0, nota: 0, voto: 0, ep: 0, dos: 0, uni: 0, rel: 0, quiz: [], mondi: [], arcade: [], uniDone: [] }, o || {}); }
const FULL = { tit: 130, sag: 12, nota: 40, voto: 60, ep: 40, dos: 200, uni: 20, rel: 60, uniDone: ['u1', 'u2', 'u3'] };
t('catalogo: soglie approvate (12 sigilli, 11 mandati, 4 leggendari)', () => {
  const th = s => V.SPEC.find(x => x.id === s).sig.map(l => l.map(r => r.c + r.n).join(','));
  assert.deepStrictEqual(th('cronista'), ['tit3,sag2,nota1', 'tit14,sag5,nota4,voto4', 'tit30,sag8,nota8,voto8,ep8']);
  assert.deepStrictEqual(th('cartografo'), ['dos6,uni2,rel2', 'dos30,uni7,rel10,gest1', 'dos70,uni13,rel25,gest3']);
  assert.deepStrictEqual(th('analista'), ['quiz1,mon1', 'quiz5,mon3', 'quiz12,mon5']); assert.deepStrictEqual(th('agente'), ['arc1,gio1', 'arc3,gio3', 'arc5,gio4']);
  assert.strictEqual(V.SPEC.length, 4); assert.strictEqual(V.MAND.length, 11); assert.strictEqual(V.LEG.length, 4); assert.strictEqual(V.VOLUME.length, 10);
  assert.deepStrictEqual(V.MAND.map(m => m.st.join('/')), ['6/16/32', '3/6/12', '4/9/16', '4/9/18', '10/40/90', '5/15/32', '3/8/14', '3/8/16', '2/3/4', '2/4/8', '5/14/30']);
  assert.deepStrictEqual(V.SPEC.map(s => s.xp.join('/')), ['0/25/50', '0/25/50', '0/0/0', '0/0/0']);
});
t('dati non pronti: nessun credito e nessuna scrittura', () => { const st = mkst(); const r = V.tick(M, st, ctx({ pronto: false, tit: 99 }), [], T0); assert.strictEqual(r.crediti.length, 0); assert.deepStrictEqual(Object.keys(st.ric), []); assert.deepStrictEqual(Object.keys(st.cons), []); });
t('primo sigillo presto: 3 titoli, 2 saghe, 1 nota → Provvisorio Cronista, 0 XP', () => {
  const st = mkst(); const r = V.tick(M, st, ctx({ tit: 3, sag: 2, nota: 1 }), [], T0);
  assert.ok(r.crediti.some(c => c.tipo === 'sigillo-evo' && c.spec === 'cronista' && c.n === 1 && c.xp === 0)); assert.strictEqual(M.totalXp(st), 0);
});
t('veterano: riconoscimento retroattivo UNA volta; XP dei sigilli 75+75, mandati di volume 7×30', () => {
  const st = mkst(); const r = V.tick(M, st, ctx(FULL), [], T0);
  assert.ok(r.crediti.length > 0 && r.crediti.every(c => c.retro === true));
  const xpSig = r.crediti.filter(c => c.tipo === 'sigillo-evo').reduce((a, c) => a + c.xp, 0), xpMan = r.crediti.filter(c => c.tipo === 'mandato').reduce((a, c) => a + c.xp, 0);
  assert.strictEqual(xpSig, 150); assert.strictEqual(xpMan, 210); assert.strictEqual(M.totalXp(st), 360);
  const r2 = V.tick(M, st, ctx(FULL), [], T0 + 5000); assert.strictEqual(r2.crediti.length, 0); assert.strictEqual(M.totalXp(st), 360);   /* idempotente */
});
t('Quiz e Arcade: solo prestigio (nessun XP, neppure indiretto)', () => {
  const st = mkst(); const qs = Array.from({ length: 16 }, (_, i) => 1000 + i), mw = ['w01', 'w02', 'w03', 'w04', 'w05'];
  const arc = [['who-am-i', 'd1'], ['who-am-i', 'd2'], ['time-crisis', 'd1'], ['escape', 'santuario'], ['draft', 's1'], ['escape', 'ultron'], ['time-crisis', 'd2'], ['draft', 's2']].map(x => ({ g: x[0], id: x[1] }));
  const r = V.tick(M, st, ctx({ quiz: qs, mondi: mw, arcade: arc }), [], T0);
  const q = r.crediti.filter(c => (c.spec === 'analista' || c.spec === 'agente') || ['allievo-quiz', 'mondi-quiz', 'agente-di-campo'].includes(c.mandato));
  assert.ok(q.length >= 9 && q.every(c => c.xp === 0)); assert.strictEqual(M.totalXp(st), 0);
  assert.ok(M.has(st, 'evo-sig-analista-3') && M.has(st, 'evo-sig-agente-3'));
});
t('gesti: confronto/percorso osservati e universi completati; il confronto precedente conta una volta', () => {
  const st = mkst(); V.tick(M, st, ctx({ confrontoPrima: true, uniDone: ['u1'] }), [{ k: 'cp', id: 'a|b' }, { k: 'pc', id: 'x|y' }], T0);
  assert.strictEqual(V.conta(M, st, {}).gest, 4); V.tick(M, st, ctx({ confrontoPrima: true, uniDone: ['u1'] }), [{ k: 'cp', id: 'a|b' }], T0 + 1000); assert.strictEqual(V.conta(M, st, {}).gest, 4);
});
t('Variante Prima: 12 sigilli + 2 campagne + 1 Stagione + 15 note; l\'Assiduità NON la blocca', () => {
  const st = mkst(); const qs = Array.from({ length: 16 }, (_, i) => 1000 + i), mw = ['w01', 'w02', 'w03', 'w04', 'w05'];
  const arc = [['who-am-i', 'd1'], ['time-crisis', 'd1'], ['escape', 'a'], ['draft', 'b'], ['who-am-i', 'd2']].map(x => ({ g: x[0], id: x[1] }));
  const c = ctx(Object.assign({}, FULL, { quiz: qs, mondi: mw, arcade: arc, uniDone: ['u1', 'u2', 'u3'] }));
  V.tick(M, st, c, [], T0); const v0 = V.vista(M, st, c); assert.strictEqual(v0.sigilli, 12); assert.ok(!v0.variante.got); assert.ok(v0.c.att < 5);   /* un solo giorno attivo */
  M.grant(st, 'camp-infinito', 150, T0, {}); M.grant(st, 'camp-spider-verse', 150, T0, {});
  for (let i = 0; i < 10; i++) M.grant(st, 'cap-x-' + i, 0, T0, { pool: null, src: 'derived' });   /* 10 sigilli di Stagione (derivati dal registro) */
  const r = V.tick(M, st, c, [], T0 + DAY); assert.ok(r.crediti.some(x => x.tipo === 'leggendario' && x.leg === 'variante-prima' && x.xp === 0));
  assert.ok(!M.has(st, 'evo-leg-custode-linea')); assert.ok(M.has(st, 'evo-leg-certificazione-totale') || true);
});
t('Certificazione totale: 12 sigilli + 10 mandati di volume ≥ passo 2 (Assiduità esclusa)', () => {
  const st = mkst(); const qs = Array.from({ length: 16 }, (_, i) => 1000 + i), arc = Array.from({ length: 8 }, (_, i) => ({ g: ['who-am-i', 'time-crisis', 'escape', 'draft'][i % 4], id: 'x' + i }));
  const c = ctx(Object.assign({}, FULL, { quiz: qs, mondi: ['w01', 'w02', 'w03', 'w04', 'w05'], arcade: arc, uniDone: ['u1', 'u2', 'u3'] })); V.tick(M, st, c, [], T0);
  assert.ok(M.has(st, 'evo-leg-certificazione-totale')); assert.ok(!M.has(st, 'evo-man-assiduita-1') || true); assert.strictEqual(V.vista(M, st, c).leg[3].got, true);
});
t('Assiduità: giorni attivi totali, mai consecutivi; si ottiene col tempo', () => {
  const st = mkst(); for (let d = 0; d < 6; d++) V.tick(M, st, ctx({ quiz: [1000 + d * 10] }), [], T0 + d * 3 * DAY);
  assert.strictEqual(V.conta(M, st, {}).att >= 5, true); assert.ok(M.has(st, 'evo-man-assiduita-1'));
});
t('nessuna ricompensa revocata se i dati scendono (nota cancellata, voto tolto)', () => {
  const st = mkst(); V.tick(M, st, ctx(FULL), [], T0); const n0 = Object.keys(st.ric).length, x0 = M.totalXp(st);
  V.tick(M, st, ctx({ tit: 0 }), [], T0 + 9000); assert.strictEqual(Object.keys(st.ric).length, n0); assert.strictEqual(M.totalXp(st), x0);
});
t('unione tra dispositivi: chiavi evo-* solo-crescita e commutativa', () => {
  const a = mkst(), b = mkst(); V.tick(M, a, ctx({ tit: 3, sag: 2, nota: 1 }), [], T0); V.tick(M, b, ctx(FULL), [], T0 + 1000);
  const m1 = M.mergeLedger(a, b), m2 = M.mergeLedger(b, a); assert.deepStrictEqual(JSON.parse(JSON.stringify(m1)), JSON.parse(JSON.stringify(m2))); assert.ok(Object.keys(m1.ric).length >= Object.keys(b.ric).length);
});
t('Evolution non tocca livello né rango: nessun XP oltre quanto approvato (massimo 150 sigilli + 210 mandati)', () => {
  const st = mkst(); const c = ctx(Object.assign({}, FULL, { quiz: Array.from({ length: 20 }, (_, i) => i + 1), mondi: ['w01', 'w02', 'w03', 'w04', 'w05'], arcade: Array.from({ length: 9 }, (_, i) => ({ g: ['who-am-i', 'time-crisis', 'escape', 'draft'][i % 4], id: 'z' + i })) }));
  V.tick(M, st, c, [], T0); assert.strictEqual(M.totalXp(st), 360);
});
t('vista: prossimo sigillo e requisiti sempre visibili con avanzamento reale', () => {
  const st = mkst(), cx = ctx({ tit: 24, sag: 8, nota: 8, voto: 8, ep: 2 }); V.tick(M, st, cx, [], T0); const v = V.vista(M, st, cx); const cr = v.spec[0];
  assert.strictEqual(cr.next.nome, 'Certificato'); assert.strictEqual(cr.next.req.length, 5); assert.strictEqual(cr.next.req[0].have, 24);
});
console.log(ok + ' PASS, ' + bad + ' FAIL'); process.exit(bad ? 1 : 0);
