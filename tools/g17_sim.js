'use strict';
/* G1.7 — simulazioni sull'INTERO roster (120). Blocchi: D = duelli 1v1 a tutte le coppie (calibrazione del costo) · T = squadre legali (budget 13) ·
 * Y = sinergie (effetto isolato) · P = prestazioni CPU con 120 reali. Uso: node tools/g17_sim.js [--blocco D,T,Y] [--seed N] [--n scala] [--out file] */
const { C, recs, IDS } = require('./g17/load.js');
const fs = require('fs');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SEED = +arg('--seed', 20261224), BL = arg('--blocco', 'D,T,Y').split(','), SC = +arg('--n', 1), OUT = arg('--out', 'docs/arcade/g16/G17_SIM_RESULTS.json');
const rnd = C.rng(SEED), SCN = Object.keys(C.SCN), OPT = { rounds: 6, free: true };
const OUTJ = { seed: SEED, rev: C.REV, costadj: Object.keys(C.COSTADJ).length };
const cost = (id) => C.costOf(recs[id]);
const score = (M, w) => (w === 0 ? 1 : w === 1 ? 0 : 0.5);
if (BL.includes('D')) { /* duelli 1v1 a tutte le coppie, 4 scenari, CPU Recluta (rumorosa ma neutrale), ripetizioni */
  const REP = Math.round(12 * SC), W = {}, G = {}, RD = {}, KO = {}; IDS.forEach((i) => { W[i] = 0; G[i] = 0; RD[i] = 0; KO[i] = 0; });
  let n = 0; const t0 = Date.now();
  for (const scn of SCN) for (const a of IDS) for (const b of IDS) { if (a >= b) continue;
    for (let r = 0; r < REP; r++) {
      const M = C.newMatch([a], [b], recs, scn, OPT); const w = C.playMatch(M, 'recluta', 'recluta', rnd); n++;
      W[a] += score(M, w); W[b] += 1 - score(M, w); G[a]++; G[b]++;
      const d = M.duel; RD[a] += d.round; RD[b] += d.round; if (d.res && d.res.ko) { KO[a]++; KO[b]++; }
    } }
  const rows = IDS.map((i) => ({ id: i, name: recs[i].name, cls: recs[i].cls, cost: cost(i), tier: recs[i].tier, win: +(100 * W[i] / G[i]).toFixed(1), ko: +(100 * KO[i] / G[i]).toFixed(0), rounds: +(RD[i] / G[i]).toFixed(2) }));
  OUTJ.D = { duelli: n, ms: Date.now() - t0, rows };
  const byCls = {}; rows.forEach((r) => { (byCls[r.cls] = byCls[r.cls] || []).push(r.win); });
  OUTJ.D.perClasse = Object.fromEntries(Object.entries(byCls).map(([k, v]) => [k, { n: v.length, media: +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1), min: Math.min(...v), max: Math.max(...v) }]));
  console.log('D: duelli', n, 'ms', Date.now() - t0); console.log(JSON.stringify(OUTJ.D.perClasse));
}
if (BL.includes('T')) { /* squadre legali uniformi (rifiuto) contro squadre legali uniformi: contributo di ogni combattente e di ogni composizione */
  const N = Math.round(30000 * SC), inc = {}, incG = {}, comp = {}, SC_ = {}; IDS.forEach((i) => { inc[i] = 0; incG[i] = 0; });
  const t0 = Date.now(); let n = 0;
  for (let g = 0; g < N; g++) {
    const ta = C.randomTeam(IDS, recs, C.BUDGET, rnd), tb = C.randomTeam(IDS, recs, C.BUDGET, rnd), scn = SCN[g % 4];
    const M = C.newMatch(ta, tb, recs, scn, OPT); const w = C.playMatch(M, 'recluta', 'recluta', rnd); n++;
    const sa = score(M, w);
    for (const i of ta) { inc[i] += sa; incG[i]++; } for (const i of tb) { inc[i] += 1 - sa; incG[i]++; }
    const key = (t) => t.map((i) => recs[i].cls).sort().join('+'); const ka = key(ta), kb = key(tb);
    (comp[ka] = comp[ka] || [0, 0]); (comp[kb] = comp[kb] || [0, 0]); comp[ka][0] += sa; comp[ka][1]++; comp[kb][0] += 1 - sa; comp[kb][1]++;
  }
  const rows = IDS.map((i) => ({ id: i, name: recs[i].name, cls: recs[i].cls, cost: cost(i), inTeams: incG[i], win: +(100 * inc[i] / Math.max(1, incG[i])).toFixed(1) }));
  OUTJ.T = { partite: n, ms: Date.now() - t0, rows, composizioni: Object.entries(comp).filter((e) => e[1][1] >= 150).map(([k, v]) => ({ k, n: v[1], win: +(100 * v[0] / v[1]).toFixed(1) })).sort((a, b) => b.win - a.win) };
  console.log('T: partite', n, 'ms', Date.now() - t0); console.log(JSON.stringify(OUTJ.T.composizioni.slice(0, 6)), JSON.stringify(OUTJ.T.composizioni.slice(-4)));
}
if (BL.includes('Y')) { /* squadre dominanti e eccesso di sinergie: 6000 squadre legali × 40 avversari casuali (stesso insieme per tutte) */
  const NT = Math.round(6000 * SC), NO = 40, opp = Array.from({ length: NO }, () => C.randomTeam(IDS, recs, C.BUDGET, rnd)), res = []; const t0 = Date.now();
  for (let g = 0; g < NT; g++) {
    const t = C.randomTeam(IDS, recs, C.BUDGET, rnd); let w = 0;
    for (let o = 0; o < NO; o++) { const M = C.newMatch(t, opp[o], recs, SCN[(g + o) % 4], OPT); w += score(M, C.playMatch(M, 'recluta', 'recluta', rnd)); }
    const info = C.teamInfo(t, recs); res.push({ t, win: +(100 * w / NO).toFixed(1), syn: info.syn.length, cost: info.cost });
  }
  res.sort((a, b) => b.win - a.win);
  const bySyn = {}; res.forEach((r) => { const k = r.syn; (bySyn[k] = bySyn[k] || []).push(r.win); });
  OUTJ.Y = { squadre: NT, avversari: NO, ms: Date.now() - t0,
    top: res.slice(0, 15).map((r) => ({ team: r.t.map((i) => recs[i].name), win: r.win, syn: r.syn, cost: r.cost })),
    perSinergie: Object.fromEntries(Object.entries(bySyn).map(([k, v]) => [k, { n: v.length, media: +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) }])),
    oltre90: res.filter((r) => r.win >= 90).length, sopra80: res.filter((r) => r.win >= 80).length };
  console.log('Y:', JSON.stringify({ ms: OUTJ.Y.ms, perSinergie: OUTJ.Y.perSinergie, oltre90: OUTJ.Y.oltre90, sopra80: OUTJ.Y.sopra80 })); console.log(JSON.stringify(OUTJ.Y.top.slice(0, 6)));
}
if (BL.includes('V')) { /* varianti dello stesso personaggio: confronto diretto e kit distinti */
  const pairs = [['thor', 'rune-king-thor'], ['jean-grey', 'phoenix'], ['ghost-rider', 'zarathos']]; OUTJ.V = [];
  for (const [a, b] of pairs) { if (!recs[a] || !recs[b]) continue; let wa = 0, n = 0;
    for (const scn of SCN) for (let r = 0; r < 200; r++) { const M = C.newMatch([a], [b], recs, scn, OPT); wa += score(M, C.playMatch(M, 'recluta', 'recluta', rnd)); n++; }
    const ka = C.kitOf ? C.kitOf(a) : null;
    OUTJ.V.push({ a, b, costA: cost(a), costB: cost(b), winA: +(100 * wa / n).toFixed(1), dup: C.teamInfo([a, b], recs).dup }); }
  console.log('V:', JSON.stringify(OUTJ.V));
}
if (BL.includes('P')) { /* prestazioni CPU con 120 reali */
  OUTJ.P = {}; for (const lv of ['recluta', 'agente', 'stratega']) { const t0 = Date.now(); let n = 0; for (let i = 0; i < 6; i++) { C.cpuPickTeam(IDS, recs, C.BUDGET, lv, rnd); n++; } OUTJ.P[lv] = +((Date.now() - t0) / n).toFixed(0); }
  console.log('P (ms per scelta squadra):', JSON.stringify(OUTJ.P));
}
fs.writeFileSync(OUT, JSON.stringify(OUTJ, null, 1)); console.log('scritto', OUT);
