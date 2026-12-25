/* G1.12 — report di simulazione: livelli CPU, strategie pure (sfruttamenti), squadre 3v3 a budget. Uso: node tools/g112/sim_report.js > docs/arcade/g16/G112_SIM_RESULTS.json */
const C = require('../../arcade/draft/tattico/g112/combat12.js'), R = require('../../arcade/draft/tattico/roster12.json');
const recs = {}; R.forEach((r) => { recs[r.id] = r; }); const ids = R.map((r) => r.id), SC = Object.keys(C.SCN);
const out = { rules: C.RULES, rev: C.REV, ts: 'deterministico (seed fisse)' };
const fixed = (sty) => (M, s) => { const f = C.cur(M, s), lg = C.legal(M, s); const c = lg.filter((id) => { const m = C.moveOf(f, id); return m.sty === sty && !m.ult; }); return c.length ? c[c.length - 1] : lg[0]; };
function duel(a, b, scn, pa, pb, seed) { const M = C.newMatch([a], [b], recs, scn); C.startDuel(M, 0, 0); const rn = C.mkRng(seed); while (!M.duel.done) { const x = pa(M, 0, rn), y = pb(M, 1, rn); const r = C.resolve(M, x, y); if (r.rejected) throw new Error(r.error); } return M.duel.res; }
const lv = (l) => (M, s, rn) => C.pick(M, s, l, rn);
/* 1 livelli CPU: stratega vs agente vs recluta (12x12x4 scenari, due lati) */
function lvl(pa, pb, rep) { let n = 0, w = 0, d = 0, rounds = 0, ko = 0; ids.forEach((a, ia) => ids.forEach((b, ib) => { if (a === b) return; SC.forEach((scn, k) => { for (let r = 0; r < rep; r++) { const res = duel(a, b, scn, pa, pb, 500 + ia * 29 + ib * 7 + k * 3 + r); n++; if (res.winner === 0) w++; else if (res.winner < 0) d++; rounds += res.round; if (res.ko) ko++; } }); })); return { n, winA: +(w / n).toFixed(3), draws: +(d / n).toFixed(3), avgRounds: +(rounds / n).toFixed(2), ko: +(ko / n).toFixed(3) }; }
out.livelli = { 'stratega_vs_agente': lvl(lv('stratega'), lv('agente'), 1), 'stratega_vs_recluta': lvl(lv('stratega'), lv('recluta'), 1), 'agente_vs_recluta': lvl(lv('agente'), lv('recluta'), 1), 'stratega_vs_stratega': lvl(lv('stratega'), lv('stratega'), 1) };
/* 2 strategie pure contro lo stratega: nessuna deve superare il 55% */
out.pure = {}; for (const sty of ['A', 'D', 'C', 'S']) out.pure['sempre_' + sty] = lvl(fixed(sty), lv('stratega'), 1);
/* 3 uso delle mosse per stile (stratega vs stratega) */
const use = { A: 0, D: 0, C: 0, S: 0, U: 0 }; let tot = 0; const per = {};
ids.forEach((a, ia) => ids.forEach((b, ib) => { if (a === b) return; const M = C.newMatch([a], [b], recs, 'asgard'); C.startDuel(M, 0, 0); const rn = C.mkRng(900 + ia * 13 + ib); while (!M.duel.done) { const x = C.pick(M, 0, 'stratega', rn), y = C.pick(M, 1, 'stratega', rn); [[a, x], [b, y]].forEach(([i, id]) => { const m = C.moveOf({ id: i }, id); use[m.ult ? 'U' : m.sty]++; tot++; per[i + '/' + id] = (per[i + '/' + id] || 0) + 1; }); C.resolve(M, x, y); } }));
out.usoStili = {}; for (const k in use) out.usoStili[k] = +(use[k] / tot).toFixed(3);
const pm = {}; ids.forEach((i) => C.allMoves({ id: i }).forEach((m) => { pm[i + '/' + m.id] = +((per[i + '/' + m.id] || 0) / tot * 60).toFixed(3); }));  /* ×60 = quota relativa sul totale delle 60 mosse */
const q = Object.values(pm); out.mosseMin = +Math.min(...q).toFixed(3); out.mosseMax = +Math.max(...q).toFixed(3); out.mosseMaiUsate = Object.keys(pm).filter((k) => pm[k] < 0.05);
/* 4 squadre 3v3 a budget 13: tutti i trii legali, campione casuale */
const cost = (i) => C.costOf(recs[i]), teams = []; for (let a = 0; a < 12; a++) for (let b = a + 1; b < 12; b++) for (let c = b + 1; c < 12; c++) { const t = [ids[a], ids[b], ids[c]]; if (t.reduce((x, i) => x + cost(i), 0) <= C.BUDGET) teams.push(t); }
out.squadreLegali = teams.length; const wr = {}, nn = {}; ids.forEach((i) => { wr[i] = 0; nn[i] = 0; }); let nM = 0, dur = 0, ro = 0; const tw = teams.map(() => ({ w: 0, n: 0 }));
const rn = C.mkRng(77); const N = 1500;
for (let g = 0; g < N; g++) { const ia = Math.floor(rn() * teams.length), ib = Math.floor(rn() * teams.length); if (ia === ib) continue; const M = C.newMatch(teams[ia], teams[ib], recs, SC[g % 4]); C.advance(M); let rd = 0; while (!M.over && rd < 12) { C.startDuel(M); while (!M.duel.done) { const x = C.pick(M, 0, 'stratega', rn), y = C.pick(M, 1, 'stratega', rn); const r = C.resolve(M, x, y); if (r.rejected) throw new Error(r.error); ro++; } rd++; if (M.over) break; const na = (s) => M.teams[s].fs.findIndex((f) => f.pv > 0 && !f.out); C.advance(M, na(0), na(1)); }
  nM++; dur += rd; tw[ia].n++; tw[ib].n++; if (M.winner === 0) tw[ia].w++; else if (M.winner === 1) tw[ib].w++; teams[ia].forEach((i) => { nn[i]++; if (M.winner === 0) wr[i]++; }); teams[ib].forEach((i) => { nn[i]++; if (M.winner === 1) wr[i]++; }); }
out.squadre = { partite: nM, duelliPerPartita: +(dur / nM).toFixed(2), roundTotaliPerPartita: +(ro / nM).toFixed(2), vittoriePerCombattente: {} }; ids.forEach((i) => { out.squadre.vittoriePerCombattente[i] = +(wr[i] / Math.max(1, nn[i])).toFixed(3); });
const tr = tw.filter((x) => x.n >= 8).map((x) => x.w / x.n); out.squadre.squadreMax = +Math.max(...tr).toFixed(3); out.squadre.squadreMin = +Math.min(...tr).toFixed(3);
console.log(JSON.stringify(out));
