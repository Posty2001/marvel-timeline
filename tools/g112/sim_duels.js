/* G1.12 — simulazione dei duelli 1v1 (round-robin dei 12 pilota, 4 scenari, entrambi i lati). Uso: node tools/g112/sim_duels.js [livello=stratega] [ripetizioni=1] */
const C = require('../../arcade/draft/tattico/g112/combat12.js'), R = require('../../arcade/draft/tattico/roster12.json');
const recs = {}; R.forEach((r) => { recs[r.id] = r; }); const ids = R.map((r) => r.id);
const lvl = process.argv[2] || 'stratega', REP = +(process.argv[3] || 1);
const W = {}, G = {}, use = {}, L = [], SC = Object.keys(C.SCN); let ko = 0, n = 0, draws = 0, ult = 0;
ids.forEach((i) => { W[i] = { w: 0, n: 0 }; use[i] = {}; C.allMoves({ id: i }).forEach((m) => { use[i][m.id] = 0; }); });
for (const scn of SC) for (let rp = 0; rp < REP; rp++) for (const a of ids) for (const b of ids) {
  if (a === b) continue;
  const M = C.newMatch([a], [b], recs, scn); C.startDuel(M, 0, 0); const rn = C.mkRng(1000 + rp * 17 + ids.indexOf(a) * 31 + ids.indexOf(b));
  while (!M.duel.done) { const x = C.pick(M, 0, lvl, rn), y = C.pick(M, 1, lvl, rn); const r = C.resolve(M, x, y); if (r.rejected) throw new Error(r.error); use[a][x]++; use[b][y]++; }
  const res = M.duel.res; n++; L.push(res.round); if (res.ko) ko++; if (res.winner < 0) draws++; W[a].n++; W[b].n++; if (res.winner === 0) W[a].w++; else if (res.winner === 1) W[b].w++;
  const fa = C.cur(M, 0), fb = C.cur(M, 1); ult += fa.stat.ult + fb.stat.ult;
}
const out = { lvl, n, koRate: +(ko / n).toFixed(3), avgRounds: +(L.reduce((a, b) => a + b, 0) / n).toFixed(2), draws, ultPerDuel: +(ult / n / 2).toFixed(2), win: {}, usage: {} };
ids.forEach((i) => { out.win[i] = +(W[i].w / W[i].n).toFixed(3); const t = Object.values(use[i]).reduce((a, b) => a + b, 0); out.usage[i] = {}; for (const k in use[i]) out.usage[i][k] = +(use[i][k] / t).toFixed(3); });
console.log(JSON.stringify(out));
