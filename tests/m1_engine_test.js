'use strict';
/* M1 (catalogo completo) — motore puro: 42 attività, legami degli Ordini, un Ordine a settimana, persistenza nel registro (rigenerazione dello stato
   transitorio, cambio di dispositivo, ripristino di backup), nessun doppio accredito, disponibilità reale. */
const assert = require('assert'); const M = require('../missioni2/core.js'); const E = require('../missioni2/engine.js');
let n = 0; const t = (name, f) => { f(); n++; console.log('ok', name); };
const T0 = Date.UTC(2026, 10, 30, 10, 0, 0);   /* lunedì 30/11/2026 */
const DAY = '2026-11-30', WK = M.isoWeek(DAY);
const ALL = () => { const r = {}; E.MODELLI.forEach(m => r[m.id] = true); const c = {}; E.CATENE.forEach(x => c[x.id] = true); const s = {}; E.SOST.forEach(x => s[x.id] = x.op === 'ora'); return { rap: r, chain: c, sost: s }; };
const W = { nomeTit: x => 'Titolo ' + x, nomeUni: u => 'Uni ' + u, nomeSaga: h => 'Saga ' + h };
const ctx = (o) => Object.assign({ pronto: true, av: ALL(), cls: {}, saghe: ['sg1'], W }, o || {});
const roundtrip = st => M.sane(JSON.parse(JSON.stringify(st)));
const ev = (k, id, g) => ({ k, id, g: g || {} });
const xp = st => M.totalXp(st);

t('catalogo: 28 Rapporti (24 + 4 rinnovabili), 14 Ordini (10 + 4 rinnovabili), 8 sostitute = 50 righe di matrice', () => {
  assert.strictEqual(E.MODELLI.length, 28); assert.strictEqual(E.CATENE.length, 14); assert.strictEqual(E.SOST.length, 8); assert.strictEqual(E.matrice().length, 50);
  const sez = {}; E.MODELLI.forEach(m => sez[m.sez] = (sez[m.sez] || 0) + 1); assert.deepStrictEqual(sez, { Timeline: 7, Episodi: 3, Atlante: 12, Quiz: 4, Tessera: 2 });
  assert.strictEqual(new Set(E.MODELLI.map(m => m.id)).size, 28); E.CATENE.filter(c => !c.rinn).forEach(c => assert.strictEqual(c.p.length, 3));
  assert.deepStrictEqual(E.CATENE.filter(c => c.rinn).map(c => c.n), ['Protocollo conoscenza', 'Indagine multiversale', 'Revisione degli archivi', 'Analisi temporale']);
  const nonOra = E.matrice().filter(r => !/^Operativa ora/.test(r.stato)); assert.deepStrictEqual(nonOra.map(r => r.id), []);   /* M2: anche S3 (campagne) è operativa: 50 righe su 50 */
});
t('offerta: deterministica, 3 sezioni diverse, mai impossibili, stabile nel registro (stato transitorio rigenerato = stessa offerta)', () => {
  const a = E.scegli(DAY, ALL().rap), b = E.scegli(DAY, ALL().rap); assert.deepStrictEqual(a, b); assert.strictEqual(a.length, 3);
  assert.strictEqual(new Set(a.map(id => E.modello(id).sez)).size, 3);
  const st = M.empty(); E.tick(M, st, ctx(), [], T0); const v1 = E.vista(M, st, ctx(), T0);
  const st2 = roundtrip(st); const v2 = E.vista(M, st2, ctx({ av: { rap: {}, chain: {}, sost: {} } }), T0);   /* anche con disponibilità cambiata, l'assegnato resta */
  assert.deepStrictEqual(v1.rapporti.map(r => r.id), v2.rapporti.map(r => r.id)); assert.strictEqual(v1.rapporti.length, 3);
  assert.deepStrictEqual(E.scegli(DAY, {}), []);
});
t('meno di 3 Rapporti se i contenuti non bastano (mai un Rapporto impossibile)', () => {
  const av = ALL(); Object.keys(av.rap).forEach(k => { av.rap[k] = (k === 'Q1' || k === 'X1'); });
  const st = M.empty(); E.tick(M, st, ctx({ av }), [], T0); const v = E.vista(M, st, ctx({ av }), T0); assert.deepStrictEqual(v.rapporti.map(r => r.id).sort(), ['Q1', 'X1']);
});
t('non pronto (dati reali non caricati): nessuna offerta creata', () => { const st = M.empty(); E.tick(M, st, ctx({ pronto: false }), [], T0); assert.strictEqual(E.vista(M, st, ctx({ pronto: false }), T0).rapporti.length, 0); });
t('Rapporto: 5 XP una volta; annulla e rifai non rigenera; stessa azione non vale due Rapporti', () => {
  const st = M.empty(); E.tick(M, st, ctx(), [], T0); const off = E.vista(M, st, ctx(), T0).rapporti.map(r => r.id); const m0 = E.modello(off[0]);
  const e = ev(m0.k, 'X1', { art: true, uniNuovo: true, recente: true, sagaIniz: true, n: 3, num: '047', tit: [], cats: [] });
  let r = E.tick(M, st, ctx(), [e], T0 + 1000); assert.strictEqual(r.crediti.filter(c => c.tipo === 'rapporto').length >= 1, true); const x1 = xp(st);
  E.tick(M, st, ctx(), [e], T0 + 2000); assert.strictEqual(xp(st), x1);
});
t('modello specifico prevale sul generico (T5 su T1) e un\'azione crea al massimo un Rapporto', () => {
  const av = ALL(); Object.keys(av.rap).forEach(k => av.rap[k] = (k === 'T1' || k === 'T5')); const st = M.empty(); E.tick(M, st, ctx({ av }), [], T0);
  E.tick(M, st, ctx({ av }), [ev('vis', '047', { sagaIniz: true })], T0 + 1000); const v = E.vista(M, st, ctx({ av }), T0 + 1000);
  assert.strictEqual(v.rapporti.find(r => r.id === 'T5').done, true); assert.strictEqual(v.rapporti.find(r => r.id === 'T1').done, false); assert.strictEqual(xp(st), 5);
});
t('tre Rapporti nel giorno = 15 XP + 1 sigillo (max 1/giorno)', () => {
  const st = M.empty(); E.tick(M, st, ctx(), [], T0); const off = E.vista(M, st, ctx(), T0).rapporti.map(r => r.id);
  off.forEach((id, i) => E.tick(M, st, ctx(), [ev(E.modello(id).k, 'a' + i, { art: true, uniNuovo: true, recente: true, sagaIniz: true, n: 3 })], T0 + 1000 * (i + 1)));
  assert.strictEqual(xp(st), 15); assert.ok(M.has(st, 'sigillo-' + DAY));
});
/* ---------- Ordine ---------- */
function conOrdine(cid, par) { const st = M.empty(); E.tick(M, st, ctx({ av: Object.assign(ALL(), { chain: Object.fromEntries(E.CATENE.map(c => [c.id, c.id === cid])) }), saghe: [par || 'sg1'] }), [], T0); return st; }
const cc = cid => ctx({ av: Object.assign(ALL(), { chain: Object.fromEntries(E.CATENE.map(c => [c.id, c.id === cid])) }), saghe: ['sg1'] });
t('Ordine O1: il passo «personaggio che compare nel titolo» richiede il titolo del passo 1 (legame) e l\'ordine conta', () => {
  const st = conOrdine('O1'); const c = cc('O1'); let v = E.vista(M, st, c, T0); assert.strictEqual(v.ordine.id, 'O1'); assert.strictEqual(v.ordine.passi[1].bloccato, true);
  E.tick(M, st, c, [ev('dossier', 'id-a', { tit: ['047'] })], T0 + 1000); v = E.vista(M, st, c, T0 + 1000); assert.strictEqual(v.ordine.passi[1].have, 0, 'dossier prima del titolo: non conta');
  E.tick(M, st, c, [ev('vis', '047', { sagaIniz: false, num: '047' })], T0 + 2000); assert.strictEqual(E.vista(M, st, c, T0 + 2000).ordine.passi[0].have, 0, 'serve un titolo di saga già iniziata');
  E.tick(M, st, c, [ev('vis', '050', { sagaIniz: true, num: '050' })], T0 + 3000);
  E.tick(M, st, c, [ev('dossier', 'id-b', { tit: ['099'] })], T0 + 4000); assert.strictEqual(E.vista(M, st, c, T0 + 4000).ordine.passi[1].have, 0, 'personaggio non presente nel titolo: non conta');
  E.tick(M, st, c, [ev('dossier', 'id-c', { tit: ['050'] })], T0 + 5000); v = E.vista(M, st, c, T0 + 5000); assert.strictEqual(v.ordine.passi[1].have, 1);
  assert.strictEqual(v.ordine.passi[2].bloccato, false, 'la partita Quiz è libera');
  const r = E.tick(M, st, c, [ev('quiz', 'g1')], T0 + 6000); assert.ok(r.crediti.some(x => x.tipo === 'ordine' && x.xp === 100)); assert.ok(M.has(st, 'ord-' + WK));
});
t('Ordine O2/O4/O8: legami con il titolo/serie (nota allo stesso titolo, relazione tra identità dello stesso titolo)', () => {
  let st = conOrdine('O2'), c = cc('O2');
  E.tick(M, st, c, [ev('nota', '010', { visto: false, num: '010' })], T0 + 1000); assert.strictEqual(E.vista(M, st, c, T0 + 1000).ordine.passi[0].have, 0, 'nota a un titolo non visto non conta');
  E.tick(M, st, c, [ev('nota', '011', { visto: true, num: '011' })], T0 + 2000); E.tick(M, st, c, [ev('rel', 'a|b|x', { tit: ['999'] })], T0 + 3000);
  assert.strictEqual(E.vista(M, st, c, T0 + 3000).ordine.passi[1].have, 0); E.tick(M, st, c, [ev('rel', 'c|d|x', { tit: ['011'] })], T0 + 4000); assert.strictEqual(E.vista(M, st, c, T0 + 4000).ordine.passi[1].have, 1);
  st = conOrdine('O4'); c = cc('O4'); E.tick(M, st, c, [ev('epv', '060/S01E01', { num: '060' })], T0 + 1000); E.tick(M, st, c, [ev('nota', '061', { num: '061', visto: true })], T0 + 2000);
  assert.strictEqual(E.vista(M, st, c, T0 + 2000).ordine.passi[2].have, 0, 'la nota deve essere alla stessa serie'); E.tick(M, st, c, [ev('nota', '060', { num: '060', visto: true })], T0 + 3000); assert.strictEqual(E.vista(M, st, c, T0 + 3000).ordine.passi[2].have, 1);
  st = conOrdine('O8'); c = cc('O8'); E.tick(M, st, c, [ev('vis', '120', { ric: false, num: '120' })], T0 + 1000); assert.strictEqual(E.vista(M, st, c, T0 + 1000).ordine.passi[0].have, 0);
  E.tick(M, st, c, [ev('vis', '132', { ric: true, num: '132' })], T0 + 2000); assert.strictEqual(E.vista(M, st, c, T0 + 2000).ordine.passi[0].have, 1);
});
t('Ordine O3/O5/O7/O9/O10: stessa categoria, hub collegato, universo già visitato, universi distinti, saga assegnata, passi liberi', () => {
  let st = conOrdine('O3'), c = cc('O3'); E.tick(M, st, c, [ev('vis', '001', { num: '001', cats: ['mcu', 'x'] })], T0 + 1000); E.tick(M, st, c, [ev('vis', '002', { num: '002', cats: ['legacy'] })], T0 + 2000);
  assert.strictEqual(E.vista(M, st, c, T0 + 2000).ordine.passi[0].have, 1, 'categoria diversa: non conta'); E.tick(M, st, c, [ev('vis', '003', { num: '003', cats: ['x'] })], T0 + 3000); assert.strictEqual(E.vista(M, st, c, T0 + 3000).ordine.passi[0].have, 2);
  E.tick(M, st, c, [ev('hub', 'hub-z', { tit: ['777'] })], T0 + 4000); assert.strictEqual(E.vista(M, st, c, T0 + 4000).ordine.passi[1].have, 0); E.tick(M, st, c, [ev('hub', 'hub-y', { tit: ['003'] })], T0 + 5000); assert.strictEqual(E.vista(M, st, c, T0 + 5000).ordine.passi[1].have, 1);
  E.tick(M, st, c, [ev('col', 'c|i', { n: 2 })], T0 + 6000); assert.strictEqual(E.vista(M, st, c, T0 + 6000).ordine.passi[2].have, 0); E.tick(M, st, c, [ev('col', 'c|j', { n: 3 })], T0 + 7000); assert.ok(M.has(st, 'ord-' + WK));
  st = conOrdine('O5'); c = cc('O5'); E.tick(M, st, c, [ev('dossier', 'i1', { uni: 'uA', uniNuovo: true, tit: [] })], T0 + 1000);
  E.tick(M, st, c, [ev('cp', 'uB|uC', { ua: 'uB', ub: 'uC', vA: true, vB: true })], T0 + 2000); assert.strictEqual(E.vista(M, st, c, T0 + 2000).ordine.passi[1].have, 0, 'il confronto deve coinvolgere l’universo nuovo');
  E.tick(M, st, c, [ev('cp', 'uA|uB', { ua: 'uA', ub: 'uB', vA: true, vB: false })], T0 + 3000); assert.strictEqual(E.vista(M, st, c, T0 + 3000).ordine.passi[1].have, 0, 'l’altro universo deve essere già visitato');
  E.tick(M, st, c, [ev('cp', 'uA|uD', { ua: 'uA', ub: 'uD', vA: true, vB: true })], T0 + 4000); assert.strictEqual(E.vista(M, st, c, T0 + 4000).ordine.passi[1].have, 1);
  st = conOrdine('O7'); c = cc('O7'); ['u1', 'u1', 'u2', 'u3'].forEach((u, i) => E.tick(M, st, c, [ev('dossier', 'd' + i, { uni: u, tit: [] })], T0 + 1000 * (i + 1))); assert.strictEqual(E.vista(M, st, c, T0 + 5000).ordine.passi[0].have, 3, 'tre universi DIVERSI');
  st = conOrdine('O9', 'sgX'); c = Object.assign(cc('O9'), { saghe: ['sgX'] }); let v = E.vista(M, st, c, T0); assert.strictEqual(v.ordine.passi[0].have, 1, 'saga in corso assegnata'); assert.ok(/sgX/.test(v.ordine.passi[0].t));
  E.tick(M, st, c, [ev('vis', '300', { sagaH: 'altra', num: '300' })], T0 + 1000); assert.strictEqual(E.vista(M, st, c, T0 + 1000).ordine.passi[1].have, 0); E.tick(M, st, c, [ev('vis', '301', { sagaH: 'sgX', num: '301' })], T0 + 2000); assert.strictEqual(E.vista(M, st, c, T0 + 2000).ordine.passi[1].have, 1);
  st = conOrdine('O10'); c = cc('O10'); E.tick(M, st, c, [ev('cp', 'a|b', {}), ev('rel', 'r1', {}), ev('hub', 'h1', {})], T0 + 1000); assert.ok(M.has(st, 'ord-' + WK), 'ordine libero: qualunque sequenza');
});
t('un solo Ordine per settimana: nessuna rigenerazione per accumulare XP', () => {
  const st = conOrdine('O10'), c = cc('O10'); E.tick(M, st, c, [ev('hub', 'h1'), ev('rel', 'r1'), ev('cp', 'a|b')], T0 + 1000); assert.strictEqual(Object.keys(st.ric).filter(k => k.indexOf('ord-') === 0).length, 1);
  const x = xp(st); E.tick(M, st, ctx(), [ev('hub', 'h2'), ev('rel', 'r2'), ev('cp', 'c|d'), ev('quiz', 'g9'), ev('voto', '5')], T0 + 2000); assert.strictEqual(xp(st) - x <= 15, true); assert.strictEqual(Object.keys(st.ric).filter(k => k.indexOf('ord-') === 0).length, 1);
  const v = E.vista(M, st, ctx(), T0 + 3000); assert.strictEqual(v.ordine.done, true);
  const st2 = M.empty(); st2.ric['ord-' + WK + '-O1'] = { xp: 100, d: DAY, src: 'v2' };   /* credito della prima versione di M1 nella stessa settimana */
  E.tick(M, st2, ctx(), [], T0); assert.strictEqual(E.vista(M, st2, ctx(), T0).ordine.done, true); E.tick(M, st2, ctx(), [ev('hub', 'h9'), ev('rel', 'r9'), ev('cp', 'z|y')], T0 + 1000); assert.strictEqual(Object.keys(st2.ric).filter(k => k.indexOf('ord-' + WK) === 0).length, 1);
});
t('Ordine non fattibile: non viene assegnato (mai impossibile); catena diversa dalla precedente non forzata ma deterministica', () => {
  const av = ALL(); Object.keys(av.chain).forEach(k => av.chain[k] = false); const st = M.empty(); E.tick(M, st, ctx({ av }), [], T0); assert.strictEqual(E.vista(M, st, ctx({ av }), T0).ordine, null);
  const a = E.scegliCatena(WK, ALL(), null), b = E.scegliCatena(WK, ALL(), null); assert.strictEqual(a.id, b.id);
});
/* ---------- persistenza: rigenerazione, cambio di dispositivo, ripristino di backup ---------- */
t('progressi parziali dell\'Ordine sopravvivono alla rigenerazione dello stato transitorio e al cambio di dispositivo', () => {
  const c = cc('O1'); const A = conOrdine('O1'); E.tick(M, A, c, [ev('vis', '050', { sagaIniz: true, num: '050' })], T0 + 1000);
  const B = roundtrip(A);   /* altro dispositivo / stato locale azzerato: il registro è tutto ciò che serve */
  let v = E.vista(M, B, c, T0 + 2000); assert.strictEqual(v.ordine.id, 'O1'); assert.strictEqual(v.ordine.passi[0].have, 1);
  E.tick(M, B, c, [ev('dossier', 'id-c', { tit: ['050'] })], T0 + 3000); E.tick(M, B, c, [ev('quiz', 'g1')], T0 + 4000); assert.ok(M.has(B, 'ord-' + WK));
  const C = M.mergeLedger(A, B); assert.strictEqual(Object.keys(C.ric).filter(k => k.indexOf('ord-') === 0).length, 1); assert.strictEqual(xp(C), xp(B));
});
t('due dispositivi che scelgono offerte/ordini diversi convergono sulla stessa scelta (fusione commutativa) e non raddoppiano gli XP', () => {
  const A = M.empty(), B = M.empty(); E.tick(M, A, ctx(), [], T0); const avB = ALL(); avB.rap.Q1 = false; avB.rap.X1 = false; E.tick(M, B, ctx({ av: avB }), [], T0 + 5);
  const AB = M.mergeLedger(A, B), BA = M.mergeLedger(B, A); assert.deepStrictEqual(AB.cons, BA.cons);
  const va = E.vista(M, AB, ctx(), T0).rapporti.map(r => r.id), vb = E.vista(M, BA, ctx(), T0).rapporti.map(r => r.id); assert.deepStrictEqual(va, vb);
  const m0 = E.modello(va[0]); const e = ev(m0.k, 'Z', { art: true, uniNuovo: true, recente: true, sagaIniz: true, n: 3 });
  E.tick(M, A, ctx(), [e], T0 + 10); E.tick(M, B, ctx({ av: avB }), [e], T0 + 20); const m = M.mergeLedger(A, B); assert.ok(xp(m) <= 10 && xp(m) >= 5);
});
t('ripristino di un backup precedente: nessun doppio accredito (segnali consumati e crediti nel registro)', () => {
  const st = M.empty(); E.tick(M, st, ctx(), [], T0); const m0 = E.modello(E.vista(M, st, ctx(), T0).rapporti[0].id); const e = ev(m0.k, 'Q', { art: true, uniNuovo: true, recente: true, sagaIniz: true, n: 3 });
  const prima = roundtrip(st); E.tick(M, st, ctx(), [e], T0 + 1000); const dopo = xp(st);
  const unito = M.mergeLedger(prima, st); E.tick(M, unito, ctx(), [e], T0 + 2000); assert.strictEqual(xp(unito), dopo);
});
t('tetto 300 XP/settimana: i completamenti oltre il tetto sono registrati con 0 XP (mai negati) e non si blocca nulla', () => {
  const st = M.empty(), c = ctx({ cls: { settimanale: true, tematica: true, saga: true, segreta: true }, av: Object.assign(ALL(), { chain: Object.fromEntries(E.CATENE.map(x => [x.id, x.id === 'O10'])) }) });
  E.tick(M, st, c, [], T0); const v = E.vista(M, st, c, T0); assert.strictEqual(v.sostitute.length, 4);
  let i = 0; v.sostitute.forEach(s => { const d = E.sostDef(s.id); for (let j = 0; j < d.n; j++) E.tick(M, st, c, [ev(d.k, 'q' + (i++), { art: true, uniNuovo: true, uni: 'u' + i })], T0 + 1000 * (i + 1)); });
  E.tick(M, st, c, [ev('hub', 'h1'), ev('rel', 'r1'), ev('cp', 'a|b')], T0 + 100000);
  const w = M.weekStatus(st, T0 + 100000); assert.ok(w.weekXp <= 300, 'tetto rispettato: ' + w.weekXp);
  ['segreta', 'saga', 'tematica', 'settimanale'].forEach(tp => assert.ok(M.has(st, 'sost-' + WK + '-' + tp)));
  assert.ok(M.has(st, 'ord-' + WK)); assert.ok(Object.keys(st.ric).some(k => st.ric[k].cap === true), 'almeno un completamento registrato a 0 XP per il tetto');
});
/* ---------- sostitute ---------- */
t('sostitute: assegnate solo se la classica non è raggiungibile, una per tipo, S3 solo con campagne realizzabili, salvate nel registro, progresso derivato dal registro', () => {
  const st = M.empty(); const c = ctx({ cls: { segreta: true, saga: true } }); c.av.sost.S3 = false; E.tick(M, st, c, [], T0); const v = E.vista(M, st, c, T0);
  assert.deepStrictEqual(v.sostitute.map(s => s.tipo).sort(), ['saga', 'segreta']); assert.ok(v.sostitute.every(s => s.id !== 'S3'));   /* S3 non realizzabile (nessuna campagna aperta) → mai assegnata */ assert.notStrictEqual(v.sostitute[0].id, v.sostitute[1].id);
  const B = roundtrip(st), v2 = E.vista(M, B, ctx({ cls: {} }), T0); assert.deepStrictEqual(v2.sostitute.map(s => s.id), v.sostitute.map(s => s.id));
  const sg = v.sostitute.find(s => s.tipo === 'segreta'), d = E.sostDef(sg.id);
  for (let i = 0; i < d.n; i++) E.tick(M, B, c, [ev(d.k, 'e' + i, { art: true, uniNuovo: true, uni: 'u' + i })], T0 + 1000 * (i + 1));
  assert.ok(M.has(B, 'sost-' + WK + '-segreta')); const x = xp(B); E.tick(M, B, c, [ev(d.k, 'e99', { art: true, uniNuovo: true, uni: 'u99' })], T0 + 9000); assert.strictEqual(xp(B), x, 'nessun doppio credito');
});
t('sostitute: S1 conta un solo dossier per universo; S6 coppie distinte; senza candidati realizzabili non si assegna nulla', () => {
  const av = ALL(); Object.keys(av.sost).forEach(k => av.sost[k] = k === 'S1'); const c = ctx({ av, cls: { tematica: true } }); const st = M.empty(); E.tick(M, st, c, [], T0);
  assert.strictEqual(E.vista(M, st, c, T0).sostitute[0].id, 'S1'); ['uA', 'uA', 'uB'].forEach((u, i) => E.tick(M, st, c, [ev('dossier', 'x' + i, { uni: u, uniNuovo: true })], T0 + 1000 * (i + 1)));
  assert.strictEqual(E.vista(M, st, c, T0 + 5000).sostitute[0].have, 2);
  const av2 = ALL(); Object.keys(av2.sost).forEach(k => av2.sost[k] = false); const st2 = M.empty(); E.tick(M, st2, ctx({ av: av2, cls: { saga: true } }), [], T0); assert.strictEqual(E.vista(M, st2, ctx({ av: av2 }), T0).sostitute.length, 0);
});
t('Tessera X1: al massimo un credito a settimana (titoli liberi non sfruttabili)', () => {
  const av = ALL(); Object.keys(av.rap).forEach(k => av.rap[k] = k === 'X1' || k === 'X2'); const c = ctx({ av }); const st = M.empty(); E.tick(M, st, c, [], T0);
  E.tick(M, st, c, [ev('tit', 'pa')], T0 + 1000); const x = xp(st); E.tick(M, st, c, [ev('tit', 'pb')], T0 + 2000); assert.strictEqual(xp(st), x, 'secondo titolo libero nella stessa settimana: nessun credito');
});

/* ================= RINNOVABILITÀ PER I VETERANI (build m1d) ================= */
const SOLO = (ids, tipo) => { const a = ALL(); Object.keys(a[tipo]).forEach(k => a[tipo][k] = ids.indexOf(k) >= 0); return a; };
const RINN_ID = () => E.MODELLI.filter(m => m.rinn).map(m => m.id);
t('esaurimento totale: restano solo i modelli non legati a scorte (R1–R4, A7, Q1, Q4) e le tre offerte giornaliere sono comunque composte', () => {
  const av = SOLO(['R1', 'R2', 'R3', 'R4', 'A7', 'Q1', 'Q4'], 'rap'); const sc = E.scegli(DAY, av.rap); assert.strictEqual(sc.length, 3);
  for (let d = 0; d < 60; d++) { const day = new Date(Date.UTC(2026, 10, 30 + d)).toISOString().slice(0, 10); assert.strictEqual(E.scegli(day, av.rap).length, 3, 'giorno ' + day); }
  const st = M.empty(); E.tick(M, st, ctx({ av }), [], T0); assert.strictEqual(E.vista(M, st, ctx({ av }), T0).rapporti.length, 3);
});
t('priorità: finché esistono modelli a scorta, i rinnovabili non vengono offerti (nessuna diluizione dell’esplorazione)', () => {
  for (let d = 0; d < 40; d++) { const day = new Date(Date.UTC(2026, 10, 30 + d)).toISOString().slice(0, 10); E.scegli(day, ALL().rap).forEach(id => assert.ok(!E.modello(id).rinn, id + ' offerto con scorte disponibili')); }
  const av = ALL(); Object.keys(av.rap).forEach(k => av.rap[k] = (k === 'Q1' || k === 'R1' || k === 'R2' || k === 'R3'));   /* una sola «a scorta» + riserve */
  const sc = E.scegli(DAY, av.rap); assert.strictEqual(sc.length, 3); assert.ok(sc.indexOf('Q1') >= 0);
});
t('Rapporti rinnovabili: un credito per modello e giorno, si rinnovano il giorno dopo, mai doppi per lo stesso elemento nello stesso giorno', () => {
  const av = SOLO(['R1', 'R2', 'R3'], 'rap'), c = ctx({ av }), st = M.empty(); E.tick(M, st, c, [], T0);
  const crediti = (r) => r.crediti.filter(x => x.tipo === 'rapporto').length;
  assert.strictEqual(crediti(E.tick(M, st, c, [ev('rdos', 'id-a', { uni: 'u1' })], T0 + 1000)), 1);
  assert.strictEqual(crediti(E.tick(M, st, c, [ev('rdos', 'id-a', { uni: 'u1' })], T0 + 2000)), 0, 'stesso dossier, stesso giorno');
  assert.strictEqual(crediti(E.tick(M, st, c, [ev('rdos', 'id-b', { uni: 'u2' })], T0 + 3000)), 0, 'secondo credito dello stesso modello nello stesso giorno');
  const T1 = T0 + 86400000; E.tick(M, st, c, [], T1);
  assert.strictEqual(E.vista(M, st, c, T1).rapporti.length, 3, 'nuova offerta il giorno dopo');
  assert.strictEqual(crediti(E.tick(M, st, c, [ev('rdos', 'id-a', { uni: 'u1' })], T1 + 1000)), 1, 'lo stesso dossier si rinnova il giorno dopo');
  assert.strictEqual(crediti(E.tick(M, st, c, [ev('rhub', 'hub-x')], T1 + 2000)), 1); assert.strictEqual(crediti(E.tick(M, st, c, [ev('rhub', 'hub-y')], T1 + 3000)), 0);
});
t('Rapporti rinnovabili: dopo l’intera giornata 3 completamenti = sigillo, e il giorno successivo si ripete', () => {
  const av = SOLO(['R1', 'R2', 'R3', 'R4'], 'rap'), c = ctx({ av }), st = M.empty(); let T = T0;
  for (let d = 0; d < 3; d++) {
    E.tick(M, st, c, [], T); const v = E.vista(M, st, c, T); assert.strictEqual(v.rapporti.length, 3);
    const evs = v.rapporti.map(r => ev({ R1: 'rdos', R2: 'rhub', R3: 'rcp', R4: 'rtit' }[r.id], 'e' + r.id, { uni: 'u', tit: ['001'], anno: '2020' }));
    E.tick(M, st, c, evs, T + 1000); const v2 = E.vista(M, st, c, T + 1000); assert.strictEqual(v2.rapFatti, 3, 'giorno ' + d); assert.strictEqual(v2.sigillo.oggi, true);
    T += 86400000;
  }
});
const CATENA_EV = {
  O11: [ev('quiz', 'g1'), ev('quiz', 'g2'), ev('quiz', 'g3'), ev('sigq', '2026-11-30')],
  O12: [ev('cp', 'a|b'), ev('cp', 'c|d'), ev('hub', 'h1'), ev('pc', 'x|y')],
  O13: [ev('rdos', 'i1', { uni: 'u1' }), ev('rdos', 'i2', { uni: 'u2' }), ev('rdos', 'i3', { uni: 'u3' }), ev('hub', 'h1')],
  O14: [ev('rtit', '001', { anno: '2008' }), ev('rtit', '002', { anno: '2012' }), ev('rtit', '003', { anno: '2019' }), ev('rdos', 'i1', { tit: ['001'] })]
};
['O11', 'O12', 'O13', 'O14'].forEach(id => t('Ordine rinnovabile ' + id + ': scelto solo come riserva, completabile con sole consultazioni reali, 100 XP una volta, UNO a settimana', () => {
  const av = ALL(); Object.keys(av.chain).forEach(k => av.chain[k] = k === id); Object.keys(av.rap).forEach(k => av.rap[k] = false); const c = ctx({ av }), st = M.empty();
  E.tick(M, st, c, [], T0); const v = E.vista(M, st, c, T0); assert.strictEqual(v.ordine.id, id);
  const r = E.tick(M, st, c, CATENA_EV[id], T0 + 1000); assert.strictEqual(r.crediti.filter(x => x.tipo === 'ordine').length, 1); assert.strictEqual(xp(st), 100);
  E.tick(M, st, c, CATENA_EV[id].map(e => Object.assign({}, e, { id: e.id + 'bis' })), T0 + 2000); assert.strictEqual(xp(st), 100, 'nessun secondo credito nella stessa settimana');
  assert.strictEqual(Object.keys(st.ric).filter(k => k.indexOf('ord-') === 0).length, 1);
  const T1 = T0 + 7 * 86400000; E.tick(M, st, c, [], T1); assert.strictEqual(E.vista(M, st, c, T1).ordine.done, false, 'si rinnova la settimana dopo');
}));
t('Ordini rinnovabili: mai preferiti ai «a scorta»; con più rinnovabili fattibili ne è scelto UNO', () => {
  for (let w = 0; w < 30; w++) { const wk = M.isoWeek(new Date(Date.UTC(2026, 10, 30 + 7 * w)).toISOString().slice(0, 10)); const c = E.scegliCatena(wk, ALL()); assert.ok(c && !c.rinn, 'settimana ' + wk); }
  const av = ALL(); Object.keys(av.chain).forEach(k => av.chain[k] = E.catena(k).rinn); const c = E.scegliCatena(WK, av); assert.ok(c && c.rinn);
  const none = ALL(); Object.keys(none.chain).forEach(k => none.chain[k] = false); assert.strictEqual(E.scegliCatena(WK, none), null);
});
t('Ordini rinnovabili: nessun passo usa voti, note, preferiti, visioni, collezioni, vetrina o segnali di gioco diversi dal Quiz', () => {
  const vietati = ['vis', 'nota', 'voto', 'pref', 'col', 'tit', 'vet', 'epv', 'epr', 'epn', 'apriSaga', 'mondo', 'liv', 'campCap'];
  E.CATENE.filter(c => c.rinn).forEach(c => c.p.forEach(p => assert.ok(vietati.indexOf(p.k) < 0, c.id + ' usa ' + p.k)));
  E.MODELLI.filter(m => m.rinn).forEach(m => assert.ok(vietati.indexOf(m.k) < 0, m.id + ' usa ' + m.k));
});
t('nessun credito da Arcade: i segnali leggono solo chiavi note e nessuna chiave Arcade', () => {
  const fs = require('fs'), src = fs.readFileSync(__dirname + '/../missioni2/segnali.js', 'utf8') + fs.readFileSync(__dirname + '/../missioni2/engine.js', 'utf8');
  const chiavi = (src.match(/rd\((?:P \+ )?'[^']+'\)/g) || []); assert.ok(chiavi.length > 5); chiavi.forEach(k => assert.ok(!/arcade/i.test(k), k));
  assert.ok(!/localStorage\.getItem\([^)]*arcade/i.test(src)); assert.ok(!/arcade\//i.test(src.replace(/\/\*[\s\S]*?\*\//g, '')));
  assert.ok(!/fetch\(['"][^'"]*arcade/i.test(src));
});

t('M2: S3 «chiudi un capitolo di campagna» è operativa — assegnata se disponibile, credita 100 XP con il segnale campCap', () => {
  const st = M.empty(), c = ctx({ cls: { segreta: true } }); Object.keys(c.av.sost).forEach(k => { c.av.sost[k] = k === 'S3'; }); E.tick(M, st, c, [], T0);
  let v = E.vista(M, st, c, T0); assert.deepStrictEqual(v.sostitute.map(x => x.id), ['S3']);
  E.tick(M, st, c, [ev('campCap', 'spider-verse-1')], T0 + 1000); v = E.vista(M, st, c, T0 + 1000); assert.ok(v.sostitute[0].done); assert.strictEqual(xp(st), 100);
  E.tick(M, st, c, [ev('campCap', 'spider-verse-2')], T0 + 2000); assert.strictEqual(xp(st), 100);   /* una sola volta */
});
console.log('\n' + n + ' prove superate');
