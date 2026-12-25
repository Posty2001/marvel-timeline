/* G1.13 — simulazioni di bilanciamento sul roster completo (120). Deterministico (seed fissi). Uso: node tools/g113/simulate.js [--rapido] > out
 * Scrive docs/arcade/g16/G113_SIM_RESULTS.json */
const fs = require('fs'), path = require('path');
const C = require('../../arcade/draft/tattico/g112/combat12.js'), R = require('../../arcade/draft/tattico/roster120.json');
const rapido = process.argv.includes('--rapido');
const recs = {}; R.forEach((r) => { recs[r.id] = r; }); const ids = R.map((r) => r.id), SC = Object.keys(C.SCN);
const pilots = require('../../arcade/draft/tattico/roster12.json').map((r) => r.id);
const mv = {}; ids.forEach((i) => { mv[i] = {}; C.allMoves({ id: i }).forEach((m) => { mv[i][m.id] = 0; }); });
function duel(a, b, scn, la, lb, seed, track) {
  const M = C.newMatch([a], [b], recs, scn); C.startDuel(M, 0, 0); const rn = C.mkRng(seed);
  while (!M.duel.done) { const x = C.pick(M, 0, la, rn), y = C.pick(M, 1, lb, rn); if (track) { mv[a][x]++; mv[b][y]++; } const r = C.resolve(M, x, y); if (r.rejected) throw new Error(r.error); }
  return { w: M.duel.res.winner, rounds: M.duel.res.round, M };
}
function team(A, B, scn, la, lb, seed) {
  const M = C.newMatch(A, B, recs, scn); C.startDuel(M, 0, 0); const rn = C.mkRng(seed); let n = 0;
  while (!M.over) { while (!M.duel.done) { const r = C.resolve(M, C.pick(M, 0, la, rn), C.pick(M, 1, lb, rn)); if (r.rejected) throw new Error(r.error); n++; }
    if (M.over) break; const nx = [0, 1].map((s) => { const T = M.teams[s], al = T.fs.map((f, i) => (f.pv > 0 && !f.out ? i : -1)).filter((i) => i >= 0); return al.includes(T.cur) ? T.cur : al[0]; }); C.advance(M, nx[0], nx[1]); }
  return { w: M.winner, rounds: n, M };
}
const out = { rules: C.RULES, rev: C.REV, fighters: {}, classi: {}, scenari: {}, squadre: {}, cpu: {}, tempi: {} };
/* 1) 1c1: vittorie di ciascun combattente contro tutto il roster (campione trasversale ogni 2°), 4 scenari */
const opp = ids.filter((_, i) => i % 2 === 0); const W = {}; ids.forEach((i) => { W[i] = { w: 0, n: 0 }; }); const scW = {}; SC.forEach((s) => { scW[s] = { w: 0, n: 0 }; });
const t0 = Date.now(); let nd = 0, rsum = 0;
ids.forEach((a, ai) => opp.forEach((b, bi) => { if (a === b) return; const scn = SC[(ai + bi) % 4], r = duel(a, b, scn, 'agente', 'agente', 500000 + ai * 977 + bi * 13, true); nd++; rsum += r.rounds; W[a].n++; W[b].n++; if (r.w === 0) W[a].w++; else if (r.w === 1) W[b].w++; else { W[a].w += .5; W[b].w += .5; } }));
out.tempi.duelli1c1 = nd; out.tempi.msPerDuello = +((Date.now() - t0) / nd).toFixed(2); out.tempi.roundMedi = +(rsum / nd).toFixed(2);
ids.forEach((i) => { out.fighters[i] = { cls: recs[i].cls, wr: +(W[i].w / W[i].n).toFixed(3), pilota: pilots.indexOf(i) >= 0 }; });
['D', 'C', 'B', 'A', 'S', 'S+'].forEach((c) => { const L = ids.filter((i) => recs[i].cls === c).map((i) => out.fighters[i].wr); const m = L.reduce((a, b) => a + b, 0) / L.length; out.classi[c] = { n: L.length, media: +m.toFixed(3), min: Math.min(...L), max: Math.max(...L) }; });
out.outlier = ids.filter((i) => out.fighters[i].wr < 0.25 || out.fighters[i].wr > 0.75).map((i) => i + ' ' + out.fighters[i].wr);
out.attenzione = ['spider-man-peter-parker', 'captain-america', 'deadpool', 'galactus', 'silver-surfer', 'odin', 'phoenix', 'dormammu', 'mephisto', 'sentry', 'legion', 'surtur'].map((i) => i + ' ' + out.fighters[i].wr);
/* mosse mai scelte / scelte molto poco */
const unused = []; ids.forEach((i) => { const tot = Object.values(mv[i]).reduce((a, b) => a + b, 0) || 1; Object.keys(mv[i]).forEach((m) => { if (mv[i][m] / tot < 0.04) unused.push(i + ':' + m + ' ' + (100 * mv[i][m] / tot).toFixed(1) + '%'); }); });
out.mosseQuasiMaiScelte = unused.length; out.mosseQuasiMaiScelteEsempi = unused.slice(0, 30);
const usage = { a: 0, c: 0, d: 0, s: 0, u: 0 }; let tu = 0; ids.forEach((i) => { C.allMoves({ id: i }).forEach((m) => { const k = m.ult ? 'u' : m.sty === 'A' ? 'a' : m.sty === 'C' ? 'c' : m.sty === 'D' ? 'd' : 's'; usage[k] += mv[i][m.id]; tu += mv[i][m.id]; }); });
out.usoMosse = Object.fromEntries(Object.keys(usage).map((k) => [k, +(usage[k] / tu).toFixed(3)]));
/* 2) squadre casuali legali (budget 13, 3 combattenti): vantaggio del lato, costo, sinergie */
const rng = C.mkRng(424242); const N = rapido ? 600 : 3000; const cost = (i) => C.costOf(recs[i]);
function rteam() { for (let k = 0; k < 500; k++) { const t = []; while (t.length < 3) { const i = ids[Math.floor(rng() * ids.length)]; if (t.indexOf(i) < 0) t.push(i); } if (t.reduce((a, i) => a + cost(i), 0) <= C.BUDGET) return t; } return null; }
let sideW = [0, 0], dr = 0, rsum2 = 0, syn = { con: { w: 0, n: 0 }, senza: { w: 0, n: 0 } }, byC = {}; const tw = {}; ids.forEach((i) => { tw[i] = { w: 0, n: 0 }; });
for (let g = 0; g < N; g++) { const A = rteam(), B = rteam(); if (!A || !B) continue; const r = team(A, B, SC[g % 4], 'agente', 'agente', 700000 + g); rsum2 += r.rounds;
  if (r.w === 0) sideW[0]++; else if (r.w === 1) sideW[1]++; else dr++;
  [[A, B, 0], [B, A, 1]].forEach(([T, O, s]) => { const has = C.SYN.some((y) => y.ids.every((i) => T.indexOf(i) >= 0)), won = r.w === s ? 1 : r.w < 0 ? 0.5 : 0; (has ? syn.con : syn.senza).w += won; (has ? syn.con : syn.senza).n++; T.forEach((i) => { tw[i].n++; tw[i].w += won; }); }); }
out.squadre = { partite: N, latoA: +(sideW[0] / N).toFixed(3), latoB: +(sideW[1] / N).toFixed(3), pareggi: +(dr / N).toFixed(3), roundMediPerPartita: +(rsum2 / N).toFixed(1), conSinergia: +(syn.con.w / Math.max(1, syn.con.n)).toFixed(3), senzaSinergia: +(syn.senza.w / Math.max(1, syn.senza.n)).toFixed(3), nConSinergia: syn.con.n };
const twr = ids.filter((i) => tw[i].n >= 20).map((i) => [i, tw[i].w / tw[i].n, tw[i].n]).sort((a, b) => b[1] - a[1]); out.squadre.top = twr.slice(0, 8).map((x) => x[0] + ' ' + x[1].toFixed(3)); out.squadre.bottom = twr.slice(-8).map((x) => x[0] + ' ' + x[1].toFixed(3));
/* 3) CPU: livelli a confronto (1c1 con coppie casuali) */
const M2 = rapido ? 200 : 600; const lv = (A, B) => { let w = 0, n = 0; for (let g = 0; g < M2; g++) { const a = ids[Math.floor(rng() * 120)], b = ids[Math.floor(rng() * 120)]; if (a === b) continue; const sc = SC[g % 4]; const r1 = duel(a, b, sc, A, B, 900000 + g); n++; w += r1.w === 0 ? 1 : r1.w < 0 ? 0.5 : 0; const r2 = duel(b, a, sc, B, A, 910000 + g); n++; w += r2.w === 1 ? 1 : r2.w < 0 ? 0.5 : 0; } return +(w / n).toFixed(3); };
out.cpu = { agente_vs_recluta: lv('agente', 'recluta'), stratega_vs_agente: rapido ? null : lv('stratega', 'agente') };
/* 4) tempi decisionali */
['recluta', 'agente', 'stratega'].forEach((L) => { const M = C.newMatch(['hulk'], ['thor'], recs, 'asgard'); C.startDuel(M, 0, 0); const r = C.mkRng(5); const t = Date.now(); let k = 0; for (let i = 0; i < 20; i++) { C.pick(M, 0, L, r); k++; } out.tempi['pick_' + L + '_ms'] = +((Date.now() - t) / k).toFixed(2); });
const RC = require('../../arcade/draft/tattico/g112/recruit12.js'); const tt = Date.now(); const ac = RC.autoComplete([], 3, recs, 'equilibrio'); out.tempi.autoCompleteEquilibrio_ms = Date.now() - tt; out.tempi.autoComplete = ac.ids;
fs.writeFileSync(path.join(__dirname, '../../docs/arcade/g16/G113_SIM_RESULTS.json'), JSON.stringify(out, null, 1)); console.log(JSON.stringify({ classi: out.classi, squadre: { latoA: out.squadre.latoA, latoB: out.squadre.latoB, pareggi: out.squadre.pareggi, con: out.squadre.conSinergia, senza: out.squadre.senzaSinergia }, cpu: out.cpu, tempi: out.tempi, outlier: out.outlier, attenzione: out.attenzione, usoMosse: out.usoMosse, nonUsate: out.mosseQuasiMaiScelte }, null, 1));
