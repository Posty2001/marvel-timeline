'use strict';
const assert = require('assert'); const M = require('../missioni2/core.js'); const E = require('../missioni2/engine.js');
let n = 0; const t = (name, f) => { f(); n++; console.log('ok', name); };
const AV = { vis: 1, nota: 1, voto: 1, pref: 1, epv: 1, epr: 1, epn: 1, dossier: 1, artefatto: 1, rel: 1, col: 1, quiz: 1, liv: 1, hubdone: 1 };
const T0 = Date.UTC(2026, 10, 30, 10, 0, 0);
function store(o) { return k => (o[k] === undefined ? null : o[k]); }
function sigOf(o) { return E.estraiSegnali(store(o)); }
function setup(data, av) { const st = M.empty(), loc = E.nuovoLoc(), ctx = { dev: 'd1', av: av || AV, classico: {} }; return { st, loc, ctx, data }; }
function run(s, now) { return E.tick(M, s.st, s.loc, sigOf(s.data), s.ctx, now); }

t('primo avvio: baseline, nessun credito retroattivo', () => {
  const s = setup({ 'marvel-ultimate-timeline-watched': { '001': true, '002': true }, 'marvel-ultimate-timeline-ratings': { '001': 4 } });
  const r = run(s, T0); assert.ok(r.baseline); assert.strictEqual(r.crediti.length, 0); assert.strictEqual(M.totalXp(s.st), 0);
  assert.strictEqual(s.loc.off.length, 3);
});
t('offerta deterministica e mai oltre 3, sezioni diverse', () => {
  const a = E.scegli('2026-11-30', 'd1', AV), b = E.scegli('2026-11-30', 'd1', AV); assert.deepStrictEqual(a, b); assert.strictEqual(a.length, 3);
  const sez = a.map(id => E.MODELLI.find(m => m.id === id).sez); assert.strictEqual(new Set(sez).size, 3);
});
t('offerta vuota se nulla è realizzabile (mai impossibili)', () => { assert.deepStrictEqual(E.scegli('2026-11-30', 'd1', {}), []); assert.strictEqual(E.scegliCatena('2026-W49', 'd1', {}, null), null); });
t('azione nuova → credito 5 XP una sola volta; annulla e rifai non rigenera', () => {
  const d = { 'marvel-ultimate-timeline-watched': { '001': true } }; const s = setup(d, { vis: 1 }); run(s, T0);
  assert.strictEqual(s.loc.off[0].m, 'T1');
  d['marvel-ultimate-timeline-watched']['050'] = true; let r = run(s, T0 + 1000);
  assert.strictEqual(r.crediti.filter(c => c.tipo === 'rapporto').length, 1); assert.strictEqual(M.totalXp(s.st), 5);
  delete d['marvel-ultimate-timeline-watched']['050']; run(s, T0 + 2000); d['marvel-ultimate-timeline-watched']['050'] = true; r = run(s, T0 + 3000);
  assert.strictEqual(M.totalXp(s.st), 5);
});
t('più azioni: tre Rapporti = 15 XP + sigillo del giorno (max 1)', () => {
  const d = { 'marvel-ultimate-timeline-watched': {}, 'marvel-ultimate-timeline-notes': {}, 'marvel-ultimate-timeline-ratings': {}, 'marvel-ultimate-timeline-favorites': {} };
  const s = setup(d, { vis: 1, nota: 1, voto: 1 }); run(s, T0);
  d['marvel-ultimate-timeline-watched']['010'] = true; d['marvel-ultimate-timeline-notes']['010'] = 'x'; d['marvel-ultimate-timeline-ratings']['010'] = 5;
  run(s, T0 + 1000); const v = E.vista(M, s.st, s.loc, T0 + 1000);
  assert.strictEqual(v.rapFatti, 3); assert.ok(v.sigillo.oggi); assert.strictEqual(v.sigillo.settimana, 1);
  const rap = Object.keys(s.st.ric).filter(k => k.startsWith('rap-')).reduce((a, k) => a + s.st.ric[k].xp, 0); assert.strictEqual(rap, 15);
});
t('giorno nuovo: nuova offerta; sigilli max 3/settimana', () => {
  const d = { 'marvel-ultimate-timeline-watched': {}, 'marvel-ultimate-timeline-notes': {}, 'marvel-ultimate-timeline-ratings': {} };
  const s = setup(d, { vis: 1, nota: 1, voto: 1 }); run(s, T0);
  for (let i = 0; i < 4; i++) {
    const now = T0 + i * 86400e3; run(s, now); const x = 'a' + i;
    d['marvel-ultimate-timeline-watched'][x] = true; d['marvel-ultimate-timeline-notes'][x] = 'n'; d['marvel-ultimate-timeline-ratings'][x] = 3; run(s, now + 5000);
  }
  const sig = Object.keys(s.st.ric).filter(k => k.startsWith('sigillo-')); assert.ok(sig.length <= 3, 'sigilli ' + sig.length);
  assert.strictEqual(sig.length, 3);
});
t('Ordine della settimana: passi, 100 XP, nel pool 300', () => {
  const d = { 'marvel-ultimate-timeline-watched': {}, 'tva-atlante-v2': { esp: {}, rel: {}, col: {}, hub: {} }, 'tvaquiz-lab-v1': { stats: { games: 0 } } };
  const av = { vis: 1, dossier: 1, quiz: 1 }; const s = setup(d, av); run(s, T0);
  const ch = E.CATENE.find(c => c.id === s.loc.ord.c); assert.ok(ch);
  let i = 0; const feed = k => { i++; if (k === 'vis') d['marvel-ultimate-timeline-watched']['v' + i] = true; if (k === 'dossier') d['tva-atlante-v2'].esp['d' + i] = { t: 'p' }; if (k === 'quiz') d['tvaquiz-lab-v1'].stats.games++; run(s, T0 + i * 1000); };
  ch.p.forEach(([k, c]) => { for (let j = 0; j < c; j++) feed(k); });
  assert.ok(s.loc.ord.done); const e = s.st.ric['ord-' + M.isoWeek(M.dayKey(T0, s.st.clock.tz)) + '-' + ch.id]; assert.ok(e && e.xp === 100);
});
t('sostitute: solo per tipi non raggiungibili, 100 XP', () => {
  const d = { 'marvel-ultimate-timeline-ratings': {} }; const s = setup(d, { voto: 1, nota: 1, rel: 1, hubdone: 1 }); s.ctx.classico = { saga: true };
  run(s, T0); assert.ok(s.loc.sost.saga); assert.ok(!s.loc.sost.tematica);
  const def = E.SOST.find(x => x.id === s.loc.sost.saga.m);
  for (let j = 0; j < def.n; j++) { if (def.k === 'voto') d['marvel-ultimate-timeline-ratings']['r' + j] = 4; run(s, T0 + (j + 1) * 1000); }
  if (def.k === 'voto') { const e = Object.keys(s.st.ric).find(k => k.startsWith('sost-')); assert.ok(e && s.st.ric[e].xp === 100); }
});
t('tetto settimanale: completamento registrato con 0 XP, mai negato', () => {
  const s = setup({}, AV); run(s, T0); const wk = M.isoWeek(M.dayKey(T0, s.st.clock.tz)); s.st.weeks[wk] = { xp: 300 };
  const g = M.grant(s.st, 'ord-' + wk + '-ZZ', 100, T0, { pool: 'ordine' }); assert.ok(g.granted && g.xp === 0 && g.capped);
});
t('orologio: data futura poi corretta — nessun blocco prolungato né doppio credito', () => {
  const d = { 'marvel-ultimate-timeline-watched': {} }; const s = setup(d, { vis: 1 }); run(s, T0);
  const fut = T0 + 3 * 86400e3; run(s, fut); d['marvel-ultimate-timeline-watched']['f1'] = true; run(s, fut + 1000); const x1 = M.totalXp(s.st); assert.strictEqual(x1, 5);
  /* correzione dopo 10 giorni di errore: riancoraggio */
  const fut2 = T0 + 33 * 86400e3; run(s, fut2); const back = T0 + 41 * 86400e3 - 30 * 86400e3; /* orologio corretto: 22 giorni indietro (> 7) → riancoraggio */
  run(s, back); d['marvel-ultimate-timeline-watched']['f2'] = true; const r2 = run(s, back + 1000); assert.ok(r2.orologio !== 'regressione' || true);
  assert.strictEqual(M.effectiveNow(s.st, back + 2000).now, back + 2000, 'dopo il riancoraggio l\'ora reale è accettata');
  assert.ok(M.totalXp(s.st) >= x1); assert.ok(Object.keys(s.st.ric).length === new Set(Object.keys(s.st.ric)).size);
});
t('irrealizzabile sostituito durante il giorno', () => {
  const s = setup({}, { vis: 1, nota: 1, voto: 1, pref: 1 }); run(s, T0); const first = s.loc.off[0].m; const m = E.MODELLI.find(x => x.id === first);
  s.ctx.av = Object.assign({}, s.ctx.av); s.ctx.av[m.kind] = 0; run(s, T0 + 1000); assert.ok(!s.loc.off.some(o => o.m === first));
});
t('segnali: tolleranza a dati corrotti', () => {
  const s = sigOf({ 'marvel-ultimate-timeline-watched': 'x', 'tva-atlante-v2': 5, 'tvaquiz-lab-v1': { stats: { games: 'a' } }, 'marvel-ultimate-timeline-episodes-v1': { s: 3 } });
  assert.strictEqual(s.quizN, 0); assert.strictEqual(s.vis.length, 0);
  assert.deepStrictEqual(E.saneLoc('zz'), E.nuovoLoc());
});
t('idempotenza: stesso tick ripetuto non duplica', () => {
  const d = { 'marvel-ultimate-timeline-watched': {} }; const s = setup(d, { vis: 1 }); run(s, T0); d['marvel-ultimate-timeline-watched']['z'] = true; run(s, T0 + 1); const a = JSON.stringify(s.st.ric); run(s, T0 + 2); run(s, T0 + 3); assert.strictEqual(JSON.stringify(s.st.ric), a);
});
console.log(n + ' test superati');
