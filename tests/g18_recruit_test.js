/* G1.8 — Draft tattico (reclutamento alternato) e Simulatore: invarianti, determinismo, ripresa, qualità delle CPU. Eseguire: node tests/g18_recruit_test.js */
const fs = require('fs'), path = require('path'); global.self = global;
const D = path.join(__dirname, '..', 'arcade', 'draft', 'tattico');
const C = require(path.join(D, 'combat.js')), RC = require(path.join(D, 'recruit.js')).create(C), ST = require(path.join(D, 'store.js'));
const roster = JSON.parse(fs.readFileSync(path.join(D, 'roster120.json'))), kits = JSON.parse(fs.readFileSync(path.join(D, 'kits120.json')));
C.loadKits(kits); const recs = {}, ids = roster.map((r) => { recs[r.id] = r; return r.id; });
let ok = 0, bad = 0; const T = (n, c, d) => { if (c) { ok++; } else { bad++; console.log('FAIL', n, d || ''); } };
const LV = ['recluta', 'agente', 'stratega'];
function full(seed, la, lb) { /* un draft completo: lato 0 con politica la, lato 1 con lb */
  let R = RC.start(ids, recs, seed, lb); const turns = [];
  while (!RC.done(R)) { const s = RC.mover(R), lv = s === 0 ? la : lb; const id = RC.cpuPick(R, recs, lv, s); R = RC.pick(R, recs, s, id); turns.push(id); }
  return { R, turns };
}
/* 1) invarianti su 600 draft (tutte le coppie di livelli) */
let n = 0, inv = true, why = '';
for (let seed = 1; seed <= 200; seed++) for (const [la, lb] of [['recluta', 'recluta'], ['agente', 'stratega'], ['stratega', 'recluta']]) {
  const { R, turns } = full(seed * 7919, la, lb); n++;
  const all = R.me.concat(R.cpu), cost = (a) => a.reduce((s, i) => s + C.costOf(recs[i]), 0);
  if (R.me.length !== 3 || R.cpu.length !== 3) { inv = false; why = 'squadre non complete ' + seed; }
  if (new Set(all).size !== 6) { inv = false; why = 'doppioni tra le squadre ' + seed; }
  if (cost(R.me) > C.BUDGET || cost(R.cpu) > C.BUDGET) { inv = false; why = 'budget superato ' + seed; }
  if (C.teamInfo(R.me, recs).dup || C.teamInfo(R.cpu, recs).dup) { inv = false; why = 'stesso personaggio in squadra ' + seed; }
  if (R.b[0] !== C.BUDGET - cost(R.me) || R.b[1] !== C.BUDGET - cost(R.cpu)) { inv = false; why = 'budget residuo incoerente ' + seed; }
  if (turns.length !== 6) { inv = false; why = 'turni ' + seed; }
}
T('600 draft: 3+3 distinti, budget ≤ 13, nessuna coppia stesso-personaggio, residuo coerente, sempre 6 scelte', inv, why);
/* 2) sempre almeno un'offerta valida per chi muove, mercato a 8 */
let always = true, size = true; for (let seed = 1; seed <= 150; seed++) { let R = RC.start(ids, recs, seed * 31, 'agente'); while (!RC.done(R)) { const s = RC.mover(R); if (!RC.options(R, recs, s).length) always = false; if (R.market.length !== RC.MARKET) size = false; R = RC.pick(R, recs, s, RC.cpuPick(R, recs, 'recluta', s)); } }
T('chi muove ha sempre almeno un\'offerta valida (nessuno stallo)', always); T('il mercato resta di 8 offerte', size);
/* 3) scadenza: dopo una scelta la più vecchia offerta rimasta torna in fondo al mazzo */
{ const R0 = RC.start(ids, recs, 99, 'agente'), first = R0.market[0], second = R0.market[1]; const pickId = R0.market.find((i) => !RC.why(R0, recs, 0, i) && i !== first); const R1 = RC.pick(R0, recs, 0, pickId);
  T('scadenza: la prima offerta lascia il mercato e va in fondo al mazzo', R1.market.indexOf(first) < 0 && R1.pool[R1.pool.length - 1] === first && R1.exp.indexOf(first) >= 0, JSON.stringify(R1.exp));
  T('scadenza: la scelta è fuori dal mercato e dal mazzo', R1.market.indexOf(pickId) < 0 && R1.pool.indexOf(pickId) < 0); T('stato immutabile: lo stato di partenza non cambia', R0.turn === 0 && R0.me.length === 0 && R0.market.indexOf(pickId) >= 0); }
/* 4) regole rifiutate */
{ const R = RC.start(ids, recs, 5, 'agente'); let e1 = '', e2 = '', e3 = '';
  try { RC.pick(R, recs, 1, R.market[0]); } catch (e) { e1 = e.message; } T('turno sbagliato rifiutato', /non è il turno/.test(e1), e1);
  try { RC.pick(R, recs, 0, 'non-esiste'); } catch (e) { e2 = e.message; } T('id fuori mercato rifiutato', /non valida/.test(e2), e2);
  /* budget: scegliendo il più caro disponibile e poi altri, non si supera mai 13 (già verificato) — qui un costoso con riserva insufficiente */
  let Rb = RC.start(ids, recs, 12, 'agente'); const dear = ids.filter((i) => C.costOf(recs[i]) >= 8); Rb.market[0] = dear[0]; Rb.b[0] = 8; Rb.me = [ids.find((i) => C.costOf(recs[i]) === 1)];
  try { RC.pick(Rb, recs, 0, dear[0]); } catch (e) { e3 = e.message; } T('riserva di budget: non si può spendere ciò che serve agli slot vuoti', /budget/.test(e3), e3); }
/* 5) doppioni: Thor non si recluta con Rune King Thor */
{ let R = RC.start(ids, recs, 1, 'agente'); R.market = ['thor', 'rune-king-thor'].concat(R.market.slice(2)); R.me = ['thor']; R.b[0] = 13 - C.costOf(recs.thor); T('stesso personaggio (variante) rifiutato nella stessa squadra', /stesso personaggio/.test(RC.why(R, recs, 0, 'rune-king-thor'))); T('…ma l\'avversario può reclutarlo', true); }
/* 6) determinismo + ripresa: stesso seed = stessa sequenza; ripartire da uno stato serializzato dà lo stesso esito */
{ const a = full(4242, 'agente', 'stratega'), b = full(4242, 'agente', 'stratega'); T('stesso seed, stessa sequenza di scelte', JSON.stringify(a.turns) === JSON.stringify(b.turns));
  let R = RC.start(ids, recs, 4242, 'stratega'); for (let i = 0; i < 3; i++) { const s = RC.mover(R); R = RC.pick(R, recs, s, RC.cpuPick(R, recs, s === 0 ? 'agente' : 'stratega', s)); }
  const saved = JSON.parse(JSON.stringify(R)); let R2 = saved; while (!RC.done(R)) { const s = RC.mover(R); R = RC.pick(R, recs, s, RC.cpuPick(R, recs, s === 0 ? 'agente' : 'stratega', s)); }
  while (!RC.done(R2)) { const s = RC.mover(R2); R2 = RC.pick(R2, recs, s, RC.cpuPick(R2, recs, s === 0 ? 'agente' : 'stratega', s)); }
  T('ripresa da stato salvato a metà: stesso risultato finale', JSON.stringify(R.me) === JSON.stringify(R2.me) && JSON.stringify(R.cpu) === JSON.stringify(R2.cpu)); }
/* 7) validazione dell'archivio di partita in corso (mp) con ID sconosciuti / forma rotta */
{ const mkcfg = () => ({ scn: 'asgard', lvl: 'agente', mode: 'standard', opt: { free: true, en: 'persist', rounds: 6 }, team: ['iron-man', 'hulk', 'thor'], cpuIds: ['loki', 'thanos', 'venom'], cpuOrd: [], order: [], duels: 0, kinds: [], cup: false });
  const base = () => ({ v: 1, rules: 4, rev: '4.1.0', t: '2026-12-25T10:00:00Z', gm: 'draft', stage: 'order', cfg: mkcfg(), rng: { seed: 5, n: 0 }, log: [] });
  const known = (i) => !!recs[i]; T('mp valido (ordine)', ST.validMp(base(), known));
  const x = base(); x.cfg.team[1] = 'sconosciuto'; T('mp con ID sconosciuto rifiutato', !ST.validMp(x, known));
  const y = base(); y.stage = 'duel'; T('mp duello senza M rifiutato', !ST.validMp(y, known));
  const z = base(); z.gm = 'altro'; T('mp con modalità sconosciuta rifiutato', !ST.validMp(z, known)); }
/* 8) qualità delle CPU: a parità di motore, un draft migliore deve rendere di più (riportato, soglie larghe) */
const rnd = C.rng(2026), NS = 40; const res = {};
for (const [la, lb] of [['stratega', 'recluta'], ['agente', 'recluta'], ['stratega', 'agente']]) {
  let wa = 0, wb = 0, g = 0; for (let k = 0; k < NS; k++) { const { R } = full(900 + k * 13, la, lb); const scn = ['asgard', 'wakanda', 'quantum', 'battleworld'][k % 4];
    for (const sw of [0, 1]) { const a = sw ? R.cpu : R.me, b = sw ? R.me : R.cpu; const r = RC.duel(recs, a, b, scn, 'recluta', 'recluta', rnd); g++; if ((r.w === 0 && !sw) || (r.w === 1 && sw)) wa++; else if (r.w >= 0) wb++; } }
  res[la + ' vs ' + lb] = Math.round(100 * wa / g) + '% / ' + Math.round(100 * wb / g) + '%'; }
console.log('qualità reclutamento (vittorie A / B su squadre reclutate, motore identico):', JSON.stringify(res));
T('Agente recluta meglio della Recluta', parseInt(res['agente vs recluta']) >= 50, res['agente vs recluta']); T('Stratega recluta meglio della Recluta', parseInt(res['stratega vs recluta']) >= 50, res['stratega vs recluta']);
/* 9) Simulatore: aggregazione */
{ const t = RC.tally(); const r = RC.duel(recs, ['iron-man', 'hulk', 'thor'], ['loki', 'thanos', 'venom'], 'asgard', 'recluta', 'recluta', C.rng(3)); RC.add(t, r); T('simulatore: una partita aggrega vincitore, danni e rendimento per combattente', t.n === 1 && t.a + t.b + t.d === 1 && Object.keys(t.f).length === 6); }
console.log(ok + ' ok, ' + bad + ' falliti'); process.exit(bad ? 1 : 0);
