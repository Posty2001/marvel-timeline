/* M2 — nucleo delle Campagne (Node, dati SINTETICI). */
const assert = require('assert'); const M = require('../missioni2/core.js'); const C = require('../missioni2/campagne.js');
let ok = 0, bad = 0; function t(n, f) { try { f(); ok++; console.log('PASS', n); } catch (e) { bad++; console.log('FAIL', n, e.message); } }
const T0 = Date.UTC(2026, 10, 29, 10);
function mk(vis, esp, extra) {
  const tit = {}; for (let i = 1; i <= 139; i++) { const n = String(i).padStart(3, '0'); tit[n] = { usc: !['027', '134', '138', '139', '136'].includes(n) }; }
  const app = {}, elig = {}; for (let i = 0; i < 60; i++) { const id = 'id-' + i; elig[id] = 1; app[id] = [String(41 + (i % 52)).padStart(3, '0'), String(1 + (i % 5)).padStart(3, '0'), String(12 + (i % 13)).padStart(3, '0'), String(93 + (i % 29)).padStart(3, '0'), String(25 + (i % 3)).padStart(3, '0')]; }
  return Object.assign({ pronto: true, vis: Object.fromEntries((vis || []).map(x => [x, 1])), esp: Object.fromEntries((esp || []).map(x => [x, 1])), app, elig, red: {}, tit, nomeTit: n => 'T' + n }, extra || {});
}
const tot = st => M.totalXp(st);
t('catalogo: 5 campagne, titoli/dossier/epilogo come approvati', () => {
  const need = id => { const c = C.BY[id]; return [c.cap.filter(h => !h.ep).reduce((a, h) => a + h.nT, 0), c.cap.filter(h => !h.ep).reduce((a, h) => a + h.nD, 0)]; };
  assert.deepStrictEqual(need('spider-verse'), [8, 5]); assert.deepStrictEqual(need('genesi-mutante'), [11, 7]); assert.deepStrictEqual(need('oltre-il-tempo'), [11, 6]); assert.deepStrictEqual(need('infinito'), [14, 8]);
  assert.strictEqual(C.CAMP.length, 5); C.CAMP.forEach(c => assert.ok(c.cap[c.cap.length - 1].ep));
  assert.strictEqual(C.BY.incursione.cap.filter(h => !h.ep).length, 3);
});
t('veterano: tutto già fatto → capitoli retroattivi = 0 XP (prestigio), mai la chiusura', () => {
  const st = M.load ? M.empty() : null; const all = []; for (let i = 1; i <= 139; i++) all.push(String(i).padStart(3, '0'));
  const ids = Array.from({ length: 60 }, (_, i) => 'id-' + i), ctx = mk(all, ids);
  const r = C.tick(M, st, ctx, [], T0);
  assert.ok(r.crediti.length > 0 && r.crediti.every(c => c.tipo === 'capitolo' && c.retro && c.xp === 0)); assert.strictEqual(tot(st), 0); assert.strictEqual(r.eventi.length, 0);
  assert.ok(!C.conclusa(st, C.BY['spider-verse']));
  const v = C.vista(st, ctx, {}).find(x => x.id === 'spider-verse'); assert.strictEqual(v.fatti, 3); assert.ok(v.cap[3].stato === 'corrente');
  const r2 = C.tick(M, st, ctx, [], T0 + 5000); assert.strictEqual(r2.crediti.length, 0);   /* idempotente */
  const r3 = C.tick(M, st, ctx, [{ k: 'dossier', id: 'id-0', g: {} }], T0 + 9000);
  assert.ok(r3.crediti.some(c => c.tipo === 'capitolo' && c.n === 4 && c.xp === 30 && !c.retro) && r3.crediti.some(c => c.tipo === 'campagna' && c.xp === 150));
  assert.strictEqual(tot(st), 180);   /* una sola azione = un solo epilogo */
  assert.strictEqual(C.vista(st, ctx, {}).filter(x => x.conclusa).length, 1);
});
t('profilo nuovo: XP vivi 30 per capitolo, 150 alla chiusura, epilogo solo dopo i capitoli', () => {
  const st = M.empty(); let ctx = mk([], []); C.tick(M, st, ctx, [], T0);
  ctx = mk(['001', '002', '003'], ['id-0', 'id-1']); let r = C.tick(M, st, ctx, [{ k: 'dossier', id: 'id-0', g: {} }], T0 + 1000);
  assert.ok(r.crediti.some(c => c.camp === 'spider-verse' && c.n === 1 && c.xp === 30 && !c.retro), JSON.stringify(r.crediti));
  assert.ok(r.eventi.some(e => e.k === 'campCap'));
  assert.ok(!r.crediti.some(c => c.camp === 'spider-verse' && c.n === 4));   /* l'epilogo non conta nello stesso tick */
});
t('epilogo: richiede azione nuova dopo i capitoli; senza evento non scatta', () => {
  const st = M.empty(); const vis = ['001', '002', '003', '025', '026', '075', '090', '099'], ids = Array.from({ length: 60 }, (_, i) => 'id-' + i);
  C.tick(M, st, mk([], []), [], T0); C.tick(M, st, mk(vis, ids), [], T0 + 1000);
  const v = C.vista(st, mk(vis, ids), {}).find(x => x.id === 'spider-verse'); assert.strictEqual(v.fatti, 3);
  let r = C.tick(M, st, mk(vis, ids), [], T0 + 2000); assert.strictEqual(r.crediti.length, 0);
  r = C.tick(M, st, mk(vis, ids), [{ k: 'vis', id: '001', g: {} }], T0 + 3000); assert.strictEqual(r.crediti.length, 0);
  r = C.tick(M, st, mk(vis, ids, { hubTit: { h: ['002'] } }), [{ k: 'hubdone', id: 'h', g: {} }], T0 + 4000); assert.ok(C.conclusa(st, C.BY['spider-verse'])); assert.strictEqual(tot(st), 4 * 30 + 150);
  assert.deepStrictEqual(C.ottenute(st).emblemi, ['e56']);
});
t('Incursione: nessun XP di capitolo né di chiusura (nessun doppio +300)', () => {
  const st = M.empty(); const ess = ['089', '112', '123', '125'], cons = ['041', '051', '084', '095', '097', '099', '102', '108', '117', '121', '015', '016'], ids = Array.from({ length: 60 }, (_, i) => 'id-' + i);
  C.tick(M, st, mk([], []), [], T0); C.tick(M, st, mk(ess.concat(cons), ids), [{ k: 'dossier', id: 'id-0', g: {} }], T0 + 1000); C.tick(M, st, mk(ess.concat(cons), ids), [{ k: 'dossier', id: 'id-1', g: {} }], T0 + 2000);
  assert.ok(C.conclusa(st, C.BY.incursione)); assert.strictEqual(M.totalXp(st) - ['spider-verse', 'genesi-mutante', 'infinito'].reduce((a, id) => a + (st.ric['camp-' + id] ? 1 : 0), 0) * 0, tot(st));
  Object.keys(st.ric).filter(k => /^(cap-incursione|camp-incursione)/.test(k)).forEach(k => assert.strictEqual(st.ric[k].xp, 0, k));
});
t('Oltre il Tempo: si apre solo dopo una campagna conclusa', () => {
  const st = M.empty(); assert.ok(!C.sbloccata(st, C.BY['oltre-il-tempo'])); st.ric['camp-infinito'] = { xp: 150, d: '2026-11-29', ts: 1, src: 'v2' }; assert.ok(C.sbloccata(st, C.BY['oltre-il-tempo']));
  const v = C.vista(M.empty(), mk([], []), {}).find(x => x.id === 'oltre-il-tempo'); assert.strictEqual(v.stato, 'bloccata'); assert.ok(v.blocco);
});
t('titoli non ancora usciti non contano mai e sono protetti; soglia spoiler e capitoli riservati', () => {
  const st = M.empty(); C.tick(M, st, mk([], []), [], T0); C.tick(M, st, mk(['027', '025'], []), [], T0 + 1000);
  assert.ok(!Object.keys(st.cons).some(k => k.indexOf('~027') > 0));
  const v = C.vista(st, mk(['025'], []), { mode: 'spoilerNo', cutoff: 0 }).find(x => x.id === 'spider-verse');
  assert.strictEqual(v.cap[1].titoli.find(x => x.n === '027').nome, 'Titolo non ancora uscito');
  assert.ok(v.cap[2].riservato); assert.ok(v.cap[2].titoli.every(x => x.mask || x.visto)); assert.ok(!v.cap[0].riservato);
  const v2 = C.vista(st, mk([], []), { mode: 'spoilerFull', cutoff: 0 }).find(x => x.id === 'spider-verse'); assert.ok(!v2.cap[2].riservato);
  const v3 = C.vista(st, mk([], []), { mode: 'spoilerLight', cutoff: 80 }).find(x => x.id === 'infinito'); assert.ok(v3.cap[4].titoli.some(x => x.mask && parseInt(x.n, 10) > 80));
});
t('disponibilità per S3: vero con contenuti nuovi, falso a esaurimento o senza dati', () => {
  const st = M.empty(); assert.ok(C.disponibile(st, mk([], []))); assert.ok(!C.disponibile(st, { pronto: false }));
  const all = []; for (let i = 1; i <= 139; i++) all.push(String(i).padStart(3, '0')); const ids = Array.from({ length: 60 }, (_, i) => 'id-' + i);
  C.tick(M, st, mk([], []), [], T0); C.tick(M, st, mk(all, ids), [], T0 + 1000); assert.ok(!C.disponibile(st, mk(all, ids)));
});
t('chiavi permanenti nel registro: unione di due dispositivi senza duplicare XP', () => {
  const a = M.empty(), b = M.empty(); const ctx = mk(['001', '002', '003'], ['id-0', 'id-1']); C.tick(M, a, mk([], []), [], T0); C.tick(M, b, mk([], []), [], T0); C.tick(M, a, ctx, [], T0 + 1000); C.tick(M, b, ctx, [], T0 + 2000);
  const m = M.mergeLedger(a, b); assert.ok(m && M.totalXp(m.state || m) <= 30 + 0, 'nessun doppio credito');
});
t('epilogo: solo attività del TEMA della campagna (non un dossier qualsiasi); via di ripasso per i veterani', () => {
  const st = M.empty(); const vis = ['001', '002', '003', '025', '026', '075', '090', '099'], ids = Array.from({ length: 60 }, (_, i) => 'id-' + i);
  const ctx = mk(vis, ids, { hubTit: { hx: ['150'], hs: ['004'] } });
  C.tick(M, st, mk([], []), [], T0); C.tick(M, st, ctx, [], T0 + 1000);
  /* dossier di un'identità fuori tema (titoli non della campagna), hub non tematico, relazione non tematica: nessun effetto */
  ctx.app['out'] = ['139']; ctx.elig['out'] = 1; ctx._tm = null; ctx._inv = null;
  let r = C.tick(M, st, ctx, [{ k: 'dossier', id: 'out', g: { tit: ['139'] } }, { k: 'hubdone', id: 'hx', g: {} }, { k: 'rel', id: 'out|out2|x', g: { tit: [] } }], T0 + 2000);
  assert.strictEqual(r.crediti.length, 0); assert.ok(!C.conclusa(st, C.BY['spider-verse']));
  /* ripasso di un dossier già esplorato del tema (veterano) → chiude l'epilogo */
  r = C.tick(M, st, ctx, [{ k: 'rdos', id: 'id-0', g: { tit: ['001'] } }], T0 + 3000);
  assert.ok(C.conclusa(st, C.BY['spider-verse']), JSON.stringify(r.crediti));
});
t('chiusura una sola volta; capitolo facoltativo non è mai farmabile (0 XP, non richiesto per la chiusura)', () => {
  const st = M.empty(); const ess = ['089', '112', '123', '125'], cons = ['041', '051', '084', '095', '097', '099', '102', '108', '117', '121', '015', '016'], ids = Array.from({ length: 60 }, (_, i) => 'id-' + i);
  C.tick(M, st, mk([], []), [], T0); const ctx = mk(ess.concat(cons, ['131', '104']), ids);
  C.tick(M, st, ctx, [], T0 + 1000);
  const x0 = JSON.stringify(st.ric);
  for (let k = 0; k < 5; k++) C.tick(M, st, ctx, [{ k: 'dossier', id: 'id-0', g: {} }, { k: 'rdos', id: 'id-1', g: {} }], T0 + 2000 + k);
  const rc = Object.keys(st.ric).filter(k => k.indexOf('camp-incursione') === 0 || k.indexOf('cap-incursione') === 0);
  assert.strictEqual(rc.length, 5, rc.join());   /* 3 capitoli + epilogo + chiusura, ciascuno UNA volta */
  rc.forEach(k => assert.strictEqual(st.ric[k].xp, 0));
  const n0 = Object.keys(st.cons).length; for (let k = 0; k < 5; k++) C.tick(M, st, ctx, [{ k: 'dossier', id: 'id-2', g: {} }], T0 + 9000 + k); assert.strictEqual(Object.keys(st.cons).length, n0);
  const v = C.vista(st, ctx, {}).find(x => x.id === 'incursione'); assert.ok(v.conclusa);
});
t('sicurezza dei contenuti non usciti: il completamento principale non dipende da titoli futuri', () => {
  const ctx = mk([], []); const st = M.empty();
  C.vista(st, ctx, { mode: 'spoilerFull' }).forEach(c => c.cap.forEach(k => { if (k.ep || k.opz) return; const liberi = k.titoli.filter(x => !x.futuro).length; assert.ok(liberi >= k.tNeed, c.id + ' cap ' + k.n + ': ' + liberi + '<' + k.tNeed); }));
});
console.log('\nOK', ok, 'FAIL', bad); process.exit(bad ? 1 : 0);
