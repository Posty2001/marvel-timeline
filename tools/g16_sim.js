'use strict';
/* G1.6.1 — simulazioni del motore tattico. Uso: node tools/g16_sim.js [--seed N] [--quick] [--out file.json] */
const C = require('../docs/arcade/g16/combat/combat.js');
const R = require('../docs/arcade/g16/data/roster_g15.json'); const recs = {}; R.forEach((r) => recs[r.id] = r);
const POOL = ['spider-man-peter-parker', 'hulk', 'iron-man', 'thor', 'captain-america', 'doctor-doom', 'magneto', 'doctor-strange', 'thanos', 'knull', 'galactus', 'deadpool'];
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SEED = +arg('--seed', 20261224), QUICK = args.indexOf('--quick') >= 0, OUT = arg('--out', 'docs/arcade/g16/G161_SIM_RESULTS.json');
const rnd = C.rng(SEED), SC = Object.keys(C.SCN), TEAMS = C.legalTeams(POOL, recs, C.BUDGET);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const fixed = (act) => (M, s) => (C.legal(M, s).indexOf(act) >= 0 ? act : (C.legal(M, s).indexOf('assalto') >= 0 ? 'assalto' : 'guardia'));
const POL = {
  'Sempre Assalto': fixed('assalto'), 'Sempre Guardia': fixed('guardia'), 'Sempre Schivata': fixed('schivata'), 'Sempre Recupero': fixed('recupero'),
  'Assalto+Speciale': (M, s) => { const l = C.legal(M, s); return l.indexOf('speciale') >= 0 ? 'speciale' : 'assalto'; },
  'Casuale': (M, s) => pick(C.legal(M, s)),
  'Recluta': 'recluta', 'Agente': 'agente', 'Stratega': 'stratega'
};
const mkB = () => ({ act: {}, rounds: 0, duels: 0, koEnd: 0, timeEnd: 0, drawDuels: 0, noDmgRounds: 0, totRounds: 0, repeat3: 0, seqs: 0, games: 0, draw: 0 });
const BK = { fisse: mkB(), cpu: mkB() }; let K = BK.fisse; const stat = { games: 0, byPair: {}, act: {}, rounds: 0, duels: 0, koEnd: 0, timeEnd: 0, drawDuels: 0, noDmgRounds: 0, totRounds: 0, repeat3: 0, seqs: 0, fighter: {}, cost: {}, scn: {}, syn: {}, comp: { con: [0, 0], senza: [0, 0] }, side: [0, 0, 0], matchDraw: 0, lens: [] };
const bump = (o, k, i, v) => { (o[k] = o[k] || [0, 0, 0])[i] += v || 1; };
function game(pa, pb, ta, tb, scn, opt) {
  const M = C.newMatch(ta, tb, recs, scn, opt); const hist = [[], []]; let dm = 0;
  let dh = [[], []];
  const hook = (M2, a, b, r) => {
    dh[0].push(a); dh[1].push(b); K.act[a] = (K.act[a] || 0) + 1; K.act[b] = (K.act[b] || 0) + 1; K.totRounds++;
    const dmg = r.events.some((e) => e.t === 'dmg' && e.v > 0.0001); if (!dmg) K.noDmgRounds++;
    if (r.done) { for (const h of dh) for (let i = 2; i < h.length; i++) { K.seqs++; if (h[i] === h[i - 1] && h[i] === h[i - 2]) K.repeat3++; } dh = [[], []]; K.duels++; if (r.res.winner < 0) K.drawDuels++; if (r.res.ko) K.koEnd++; else K.timeEnd++; K.rounds += r.res.round; }
  };
  const w = C.playMatch(M, pa, pb, rnd, hook);
  K.games++; if (w < 0) K.draw++;
  return { w, M };
}
let COLLECT = false, CC = false;
function record(res, ta, tb, scn, tag) {
  const { w, M } = res; stat.games++; if (w < 0) stat.matchDraw++;
  stat.side[w < 0 ? 2 : w]++;
  if (tag) { const e = stat.byPair[tag] = stat.byPair[tag] || [0, 0, 0]; e[w < 0 ? 2 : w]++; }
  const sc = stat.scn[scn] = stat.scn[scn] || [0, 0, 0]; if (w < 0) sc[2]++; else sc[w]++;
  if (CC) [[ta, 0], [tb, 1]].forEach(([t, s]) => { const won = w === s ? 1 : 0, cost = t.reduce((a, id) => a + C.costOf(recs[id]), 0), cc = stat.cost[cost] = stat.cost[cost] || { g: 0, w: 0, d: 0 }; cc.g++; cc.w += won; });
  if (COLLECT) [[ta, 0], [tb, 1]].forEach(([t, s]) => {
    const info = M.teams[s].info, won = w === s ? 1 : 0, draw = w < 0 ? 1 : 0;
    t.forEach((id) => { const e = stat.fighter[id] = stat.fighter[id] || { g: 0, w: 0, d: 0 }; e.g++; e.w += won; e.d += draw; });
    (info.syn || []).forEach((sy) => { const k = sy.id || sy.n || JSON.stringify(sy); const e = stat.syn[k] = stat.syn[k] || { g: 0, w: 0 }; e.g++; e.w += won; });
    const e2 = stat.comp[info.comp ? 'con' : 'senza']; e2[0]++; e2[1] += won;
  });
}
const t0 = Date.now();
K = BK.fisse;
/* A) matrice delle politiche fisse e CPU leggere: squadre e scenari casuali, lati alternati */
const FIXN = QUICK ? 20 : 120, names = ['Sempre Assalto', 'Sempre Guardia', 'Sempre Schivata', 'Sempre Recupero', 'Assalto+Speciale', 'Casuale', 'Recluta'];
for (const A of names) for (const B of names) for (let i = 0; i < FIXN; i++) {
  const ta = pick(TEAMS), tb = pick(TEAMS), scn = pick(SC), sw = i % 2; const pa = POL[sw ? B : A], pb = POL[sw ? A : B];
  const res = game(pa, pb, ta, tb, scn); record(res, ta, tb, scn, null);
  const w = res.w; const wA = w < 0 ? -1 : (sw ? 1 - w : w); const e = stat.byPair[A + ' › ' + B] = stat.byPair[A + ' › ' + B] || [0, 0, 0]; e[wA < 0 ? 2 : wA]++;
}
K = BK.cpu;
/* B) livelli CPU (Agente e Stratega costosi: meno partite) */
const LV = [['Agente', 'Sempre Assalto', QUICK ? 6 : 60], ['Agente', 'Sempre Schivata', QUICK ? 6 : 60], ['Agente', 'Sempre Guardia', QUICK ? 6 : 60], ['Agente', 'Assalto+Speciale', QUICK ? 6 : 60], ['Stratega', 'Sempre Assalto', QUICK ? 3 : 30], ['Stratega', 'Assalto+Speciale', QUICK ? 3 : 30], ['Recluta', 'Agente', QUICK ? 10 : 150], ['Agente', 'Stratega', QUICK ? 4 : 40], ['Recluta', 'Stratega', QUICK ? 4 : 40], ['Agente', 'Agente', QUICK ? 6 : 80]];
for (const [A, B, N] of LV) for (let i = 0; i < N; i++) {
  const ta = pick(TEAMS), tb = pick(TEAMS), scn = pick(SC), sw = i % 2; const a = sw ? B : A, b = sw ? A : B;
  const res = game(POL[a], POL[b], ta, tb, scn); record(res, ta, tb, scn, null);
  const w = res.w; const wA = w < 0 ? -1 : (sw ? 1 - w : w); const e = stat.byPair[A + ' › ' + B] = stat.byPair[A + ' › ' + B] || [0, 0, 0]; e[wA < 0 ? 2 : wA]++;
}
/* C) bilanciamento: Recluta vs Recluta su squadre casuali, tutti gli scenari */
const BALN = QUICK ? 200 : 3000, tc = (t) => t.reduce((a, id) => a + C.costOf(recs[id]), 0);
COLLECT = true;
for (let i = 0; i < BALN; i++) { const ta = pick(TEAMS), same = TEAMS.filter((t) => tc(t) === tc(ta)), tb = pick(same), scn = SC[i % SC.length]; record(game('recluta', 'recluta', ta, tb, scn), ta, tb, scn, null); }
/* C2) curva dei costi: squadre di costo diverso */
COLLECT = false; CC = true; stat.cost = {}; for (let i = 0; i < (QUICK ? 150 : 1500); i++) { const ta = pick(TEAMS), tb = pick(TEAMS), scn = pick(SC); record(game('recluta', 'recluta', ta, tb, scn), ta, tb, scn, null); }
const COSTCURVE = stat.cost; CC = false;
/* D) opzioni: persistenza energia vs reset, sostituzione libera, 1500 partite ciascuna con Recluta */
const OPTN = QUICK ? 30 : 300, optRes = {};
for (const [k, opt] of [['persist', { en: 'persist' }], ['reset', { en: 'reset' }], ['persist+sostituzione libera', { en: 'persist', free: true }]]) {
  const sd = [0, 0, 0]; let g = 0, dl = 0, dn = 0, sp = 0, spn = 0; for (let i = 0; i < OPTN; i++) { const ta = pick(TEAMS), tb = pick(TEAMS), scn = pick(SC); const K0 = { d: K.duels, r: K.rounds, sp: K.act.speciale || 0, tr: K.totRounds }; const r = game('agente', 'agente', ta, tb, scn, opt); g++; sd[r.w < 0 ? 2 : r.w]++; dn += K.duels - K0.d; dl += K.rounds - K0.r; sp += (K.act.speciale || 0) - K0.sp; spn += K.totRounds - K0.tr; }
  optRes[k] = { partite_agente_vs_agente: g, vittorie_A: sd[0], vittorie_B: sd[1], pareggi: sd[2], duelli_per_partita: Math.round(100 * dn / g) / 100, round_per_duello: Math.round(100 * dl / dn) / 100, 'Speciale_%': Math.round(1000 * sp / (2 * spn)) / 10 };
}
const pc = (a, b) => b ? Math.round(1000 * a / b) / 10 : null;
const bo = (b) => ({ partite: b.games, azioni_frequenza_pct: Object.fromEntries(Object.entries(b.act).map(([k, v]) => [k, pc(v, 2 * b.totRounds)])), round_per_duello: Math.round(100 * b.rounds / b.duels) / 100, duelli_chiusi_KO_pct: pc(b.koEnd, b.duels), duelli_a_tempo_pct: pc(b.timeEnd, b.duels), duelli_pareggio_pct: pc(b.drawDuels, b.duels), round_senza_danno_pct: pc(b.noDmgRounds, b.totRounds), terne_azione_uguale_nel_duello_pct: pc(b.repeat3, b.seqs), partite_pareggio_pct: pc(b.draw, b.games) });
const out = {
  meta: { seed: SEED, partite_totali: stat.games, partite_opzioni_extra: Object.values(optRes).reduce((a, o) => a + o.partite_agente_vs_agente, 0), durata_s: Math.round((Date.now() - t0) / 1000), regole: C.RULES, squadre_legali: TEAMS.length, quick: QUICK, nota: 'partite_totali = blocchi A+B+C+C2; le partite del blocco D (opzioni) sono extra' },
  metriche_politiche_fisse_e_casuali: bo(BK.fisse), metriche_CPU_vs_CPU: bo(BK.cpu),
  vittorie_lato: { A: stat.side[0], B: stat.side[1], pareggi: stat.side[2] },
  scontri_politiche: Object.fromEntries(Object.entries(stat.byPair).map(([k, v]) => [k, { A: v[0], B: v[1], pareggi: v[2], 'A_%': pc(v[0], v[0] + v[1] + v[2]) }])),
  combattenti: Object.fromEntries(Object.entries(stat.fighter).map(([k, v]) => [k, { costo: C.costOf(recs[k]), partite: v.g, 'vittorie_%': pc(v.w, v.g), 'pareggi_%': pc(v.d, v.g) }])),
  curva_costo_squadra: Object.fromEntries(Object.entries(COSTCURVE).map(([k, v]) => [k, { squadre_giocate: v.g, 'vittorie_%': pc(v.w, v.g) }])),
  scenari: Object.fromEntries(Object.entries(stat.scn).map(([k, v]) => [k, { A: v[0], B: v[1], pareggi: v[2] }])),
  sinergie: Object.fromEntries(Object.entries(stat.syn).map(([k, v]) => [k, { squadre: v.g, 'vittorie_%': pc(v.w, v.g) }])),
  squadra_completa: { con: { partite: stat.comp.con[0], 'vittorie_%': pc(stat.comp.con[1], stat.comp.con[0]) }, senza: { partite: stat.comp.senza[0], 'vittorie_%': pc(stat.comp.senza[1], stat.comp.senza[0]) } },
  opzioni: optRes
};
require('fs').writeFileSync(OUT, JSON.stringify(out, null, 1)); console.log(JSON.stringify(out.meta));
