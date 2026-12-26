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
  assert.deepStrictEqual(th('analista'), ['quiz1,mon1', 'quiz5,mon3', 'quiz12,mon5']); assert.deepStrictEqual(th('agente'), ['arc1,gio1', 'arc3,gio2', 'arc5,gio2']);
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
  assert.strictEqual(V.conta(M, st, {}).gest, 3, 'cp + pc + 1 universo: il confronto retroattivo NON si somma a un confronto reale osservato nello stesso avvio (M3.1)'); V.tick(M, st, ctx({ confrontoPrima: true, uniDone: ['u1'] }), [{ k: 'cp', id: 'a|b' }], T0 + 1000); assert.strictEqual(V.conta(M, st, {}).gest, 3);
});
t('Variante Prima: 12 sigilli + 2 campagne + 1 Stagione + 15 note; l\'Assiduità NON la blocca', () => {
  const st = mkst(); const qs = Array.from({ length: 16 }, (_, i) => 1000 + i), mw = ['w01', 'w02', 'w03', 'w04', 'w05'];
  const arc = [['who-am-i', 'd1'], ['time-crisis', 'd1'], ['escape', 'a'], ['draft', 'b'], ['who-am-i', 'd2']].map(x => ({ g: x[0], id: x[1] }));
  const c = ctx(Object.assign({}, FULL, { quiz: qs, mondi: mw, arcade: arc, uniDone: ['u1', 'u2', 'u3'] }));
  V.tick(M, st, c, [], T0); const v0 = V.vista(M, st, c); assert.strictEqual(v0.sigilli, 12); assert.ok(!v0.variante.got); assert.ok(v0.c.att < 5);   /* un solo giorno attivo */
  M.grant(st, 'camp-infinito', 150, T0, {}); M.grant(st, 'camp-spider-verse', 150, T0, {});
  M.grant(st, 'stg-1', 500, T0, { pool: null });   /* M4: Stagione completata nel registro canonico (prima: 10 sigilli derivati) */
  const r = V.tick(M, st, c, [], T0 + DAY); assert.ok(r.crediti.some(x => x.tipo === 'leggendario' && x.leg === 'variante-prima' && x.xp === 0));
  assert.ok(!M.has(st, 'evo-leg-custode-linea')); { const lg = V.vista(M, st, c).leg.filter(x => x.id === 'certificazione-totale')[0]; assert.strictEqual(M.has(st, 'evo-leg-certificazione-totale'), lg.got); assert.strictEqual(lg.got, lg.req.every(r => r.have >= r.need), 'la Certificazione totale scatta se e solo se tutti i suoi requisiti sono soddisfatti'); }
});
t('Certificazione totale: 12 sigilli + 10 mandati di volume ≥ passo 2 (Assiduità esclusa)', () => {
  const st = mkst(); const qs = Array.from({ length: 16 }, (_, i) => 1000 + i), arc = Array.from({ length: 8 }, (_, i) => ({ g: ['who-am-i', 'time-crisis', 'escape', 'draft'][i % 4], id: 'x' + i }));
  const c = ctx(Object.assign({}, FULL, { quiz: qs, mondi: ['w01', 'w02', 'w03', 'w04', 'w05'], arcade: arc, uniDone: ['u1', 'u2', 'u3'] })); V.tick(M, st, c, [], T0);
  assert.ok(M.has(st, 'evo-leg-certificazione-totale')); assert.ok(!M.has(st, 'evo-man-assiduita-1'), 'Assiduità esclusa dalla Certificazione e non raggiunta in un solo giorno'); assert.strictEqual(V.vista(M, st, c).leg[3].got, true);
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
t('registro Quiz permanente: finestra di 30 partite scorrevole, nessuna perdita, deduplica, unione tra dispositivi', () => {
  const st = mkst(), a = Array.from({ length: 30 }, (_, i) => 1000 + i), b = Array.from({ length: 30 }, (_, i) => 2000 + i);
  V.tick(M, st, ctx({ quiz: a }), [], T0); assert.strictEqual(V.conta(M, st, ctx({ quiz: a })).quiz, 30);
  V.tick(M, st, ctx({ quiz: b }), [], T0 + 1000); assert.strictEqual(V.conta(M, st, ctx({})).quiz, 60);          /* la finestra del Quiz e' scesa a 30, il registro no */
  V.tick(M, st, ctx({ quiz: [] }), [], T0 + 2000); assert.strictEqual(V.conta(M, st, ctx({})).quiz, 60);          /* storico svuotato: nessun calo */
  V.tick(M, st, ctx({ quiz: a.concat(b) }), [], T0 + 3000); assert.strictEqual(V.conta(M, st, ctx({})).quiz, 60);   /* stesse partite = stessa chiave */
  const x = mkst(), y = mkst(); V.tick(M, x, ctx({ quiz: a }), [], T0); V.tick(M, y, ctx({ quiz: b }), [], T0 + 5);
  const m1 = M.mergeLedger(JSON.parse(JSON.stringify(x)), y), m2 = M.mergeLedger(JSON.parse(JSON.stringify(y)), x);
  assert.strictEqual(V.conta(M, m1, ctx({})).quiz, 60); assert.deepStrictEqual(Object.keys(m1.cons).sort(), Object.keys(m2.cons).sort());
});
t('etichette al singolare/plurale (nessun «1 giochi», «1 titoli»)', () => {
  assert.strictEqual(V.etichetta('arc', 1), 'Gioco Arcade completato'); assert.strictEqual(V.etichetta('arc', 3), 'Giochi Arcade completati');
  assert.strictEqual(V.etichetta('tit', 1), 'Titolo visto'); assert.strictEqual(V.etichetta('tit', 30), 'Titoli visti'); assert.strictEqual(V.etichetta('gio', 1), 'Gioco Arcade diverso');
  Object.keys(V.COUNTERS).forEach(c => { assert.ok(V.etichetta(c, 1) && V.etichetta(c, 2)); });
});
t('nessun XP duplicato: due dispositivi con lo stesso riconoscimento retroattivo, import/sync ripetuti, riapertura', () => {
  const a = mkst(), b = mkst(); V.tick(M, a, ctx(FULL), [], T0); V.tick(M, b, ctx(FULL), [], T0 + 777);
  assert.strictEqual(M.totalXp(a), 360); assert.strictEqual(M.totalXp(b), 360);
  const m = M.mergeLedger(JSON.parse(JSON.stringify(a)), b); assert.strictEqual(M.totalXp(m), 360);                 /* sync tra dispositivi: stesse chiavi, nessuna somma */
  const m2 = M.mergeLedger(JSON.parse(JSON.stringify(m)), JSON.parse(JSON.stringify(a))); assert.strictEqual(M.totalXp(m2), 360);   /* import ripetuto */
  assert.strictEqual(V.tick(M, m2, ctx(FULL), [], T0 + 9999).crediti.length, 0); assert.strictEqual(M.totalXp(m2), 360);              /* riapertura dopo l'unione */
  const old = mkst(); V.tick(M, old, ctx({ tit: 3, sag: 2, nota: 1 }), [], T0 - 5 * DAY);                              /* import di un file piu' vecchio */
  const m3 = M.mergeLedger(JSON.parse(JSON.stringify(m2)), old); assert.strictEqual(M.totalXp(m3), 360); assert.ok(Object.keys(m3.ric).length >= Object.keys(m2.ric).length);
});
t('vista: prossimo sigillo e requisiti sempre visibili con avanzamento reale', () => {
  const st = mkst(), cx = ctx({ tit: 24, sag: 8, nota: 8, voto: 8, ep: 2 }); V.tick(M, st, cx, [], T0); const v = V.vista(M, st, cx); const cr = v.spec[0];
  assert.strictEqual(cr.next.nome, 'Certificato'); assert.strictEqual(cr.next.req.length, 5); assert.strictEqual(cr.next.req[0].have, 24);
});

t('Confronto retroattivo: «cf:prima» una sola volta, solo al primo avvio, mai in aggiunta a confronti reali', () => {
  const g = (st) => Object.keys(st.cons).filter(k => k.startsWith('evg:') && !k.startsWith('evg:uni:')).length;
  let st = mkst(); V.tick(M, st, ctx(Object.assign({}, FULL, { confrontoPrima: true })), [], T0); assert.strictEqual(g(st), 1);
  V.tick(M, st, ctx(Object.assign({}, FULL, { confrontoPrima: true })), [{ k: 'cp', id: 'a' }], T0 + DAY); assert.strictEqual(g(st), 2, 'un confronto vecchio + uno nuovo');
  V.tick(M, st, ctx(Object.assign({}, FULL, { confrontoPrima: true })), [{ k: 'cp', id: 'a' }], T0 + 2 * DAY); assert.strictEqual(g(st), 2, 'stesso confronto ripetuto: nessun doppio conteggio');
  st = mkst(); V.tick(M, st, ctx(Object.assign({}, FULL, { confrontoPrima: true })), [{ k: 'cp', id: 'x' }], T0); assert.strictEqual(g(st), 1, 'primo avvio con confronto reale nello stesso tick: uno solo');
  st = mkst(); V.tick(M, st, ctx(FULL), [], T0); V.tick(M, st, ctx(Object.assign({}, FULL, { confrontoPrima: true })), [], T0 + DAY); assert.strictEqual(g(st), 0, 'dopo il primo avvio il flag retroattivo non aggiunge nulla');
});
t('Stagioni (M4, fonte canonica): Variante Prima e Due Stagioni leggono il registro `stg-<n>`; soglie 1/2; nessuna duplicazione', () => {
  const st = mkst();
  for (let i = 0; i < 40; i++) M.grant(st, 'cap-t-a-' + i, 0, T0, { pool: null, src: 'derived' });   /* capitoli retroattivi: NON creano Stagioni */
  assert.strictEqual(V.conta(M, st, ctx(FULL)).stag, 0, 'sigilli derivati/migrati non sono Stagioni');
  M.grant(st, 'stg-1', 500, T0, { pool: null }); assert.strictEqual(V.conta(M, st, ctx(FULL)).stag, 1);
  M.grant(st, 'stg-1', 500, T0 + 5, { pool: null }); assert.strictEqual(V.conta(M, st, ctx(FULL)).stag, 1, 'la stessa Stagione non si conta due volte');
  M.grant(st, 'stg-2', 500, T0, { pool: null }); assert.strictEqual(V.conta(M, st, ctx(FULL)).stag, 2);
  const w = V.vista(M, st, ctx(FULL)); const rq = id => w.leg.filter(x => x.id === id)[0].req.filter(r => r.c === 'stag')[0];
  assert.strictEqual(rq('due-stagioni').have, 2); assert.ok(rq('variante-prima').have >= 1, 'stessa fonte canonica');
  assert.ok(!M.has(st, 'evo-leg-due-stagioni') && !M.has(st, 'evo-leg-variante-prima'), 'la sola Stagione non assegna alcun mandato senza gli altri requisiti');
  const tot = st.ric['stg-1'].xp; assert.strictEqual(tot, 500);
});
t('B4 Agente sul Campo: Quiz incluso come gioco diverso, giochi storici preservati', () => {
  const c = V.conta(M, { cons: { 'evq:1': 1, 'eva:who:a': 1, 'eva:draft:b': 1 }, ric: {} }, {});
  assert.strictEqual(c.gio, 3, 'Quiz + Who Am I? + Draft = 3 giochi diversi');
  const c0 = V.conta(M, { cons: { 'eva:time-crisis:x': 1, 'eva:escape:y': 1 }, ric: {} }, {});
  assert.strictEqual(c0.gio, 2, 'i giochi storici già registrati restano contati');
});
t('FE.2 sigillo 3 Agente: 5 completamenti e 2 giochi diversi — utenti nuovi ed esistenti, ricompense storiche preservate', () => {
  const sig = (st, n) => M.has(st, 'evo-sig-agente-' + n);
  const dr = n => Array.from({ length: n }, (_, i) => ({ g: 'draft', id: 's' + (i + 1) }));
  const nu = mkst(); nu.cons['evq:1'] = 1; for (let i = 1; i <= 5; i++) nu.cons['eva:draft:s' + i] = 1;
  const c = V.conta(M, nu, {}); assert.strictEqual(c.gio, 2); assert.strictEqual(c.arc, 5);
  V.tick(M, nu, ctx({ quiz: [1], arcade: dr(5) }), [], T0);
  assert.ok(sig(nu, 1) && sig(nu, 2) && sig(nu, 3), 'utente nuovo: Quiz + Draft con 5 completamenti = sigillo 3'); assert.strictEqual(M.totalXp(nu), 0);
  const a = mkst(); a.cons['evq:1'] = 1; for (let i = 1; i <= 4; i++) a.cons['eva:draft:s' + i] = 1; V.tick(M, a, ctx({ quiz: [1], arcade: dr(4) }), [], T0); assert.ok(!sig(a, 3) && sig(a, 2), '4 completamenti non bastano');
  const b = mkst(); for (let i = 1; i <= 5; i++) b.cons['eva:draft:s' + i] = 1; V.tick(M, b, ctx({ arcade: dr(5) }), [], T0); assert.ok(!sig(b, 3), '5 completamenti con un solo gioco: nessun sigillo 3');
  const ex = mkst(); ex.cons['evq:1'] = 1; ['who', 'draft', 'time-crisis'].forEach(g => { for (let i = 1; i <= 2; i++) ex.cons['eva:' + g + ':' + i] = 1; });
  const ar = ['who-am-i', 'draft', 'time-crisis'].flatMap(g => [1, 2].map(i => ({ g: g, id: String(i) })));
  V.tick(M, ex, ctx({ quiz: [1], arcade: ar }), [], T0); assert.ok(sig(ex, 3)); const k0 = Object.keys(ex.ric).sort().join(), x0 = M.totalXp(ex);
  const r2 = V.tick(M, ex, ctx({ quiz: [1], arcade: ar }), [], T0 + 9000); assert.strictEqual(r2.crediti.length, 0, 'idempotente'); assert.strictEqual(Object.keys(ex.ric).sort().join(), k0); assert.strictEqual(M.totalXp(ex), x0);
  const hs = mkst(); ['who', 'time-crisis'].forEach(g => { for (let i = 1; i <= 3; i++) hs.cons['eva:' + g + ':' + i] = 1; }); const h = V.conta(M, hs, {}); assert.strictEqual(h.gio, 2); assert.strictEqual(h.arc, 6);
  V.tick(M, hs, ctx({ arcade: ['who', 'time-crisis'].flatMap(g => [1, 2, 3].map(i => ({ g: g, id: String(i) }))) }), [], T0); assert.ok(sig(hs, 3), 'giochi storici preservati e contati');
  const keep = mkst(); M.grant(keep, 'evo-sig-agente-3', 0, T0, { pool: null }); V.tick(M, keep, ctx({}), [], T0 + 1000); assert.ok(sig(keep, 3), 'sigillo già ottenuto mai revocato');
});
console.log(ok + ' PASS, ' + bad + ' FAIL'); process.exit(bad ? 1 : 0);
