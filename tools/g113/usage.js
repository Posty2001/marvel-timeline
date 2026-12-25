/* G1.13b — varietà e uso delle mosse sul roster completo (analisi, deterministica). Uso: node tools/g113/usage.js [--json]. */
const C = require('../../arcade/draft/tattico/g112/combat12.js'), R = require('../../arcade/draft/tattico/roster120.json');
const recs = {}; R.forEach((r) => { recs[r.id] = r; }); const ids = R.map((r) => r.id), SC = Object.keys(C.SCN);
const mv = {}; ids.forEach((i) => { mv[i] = {}; C.allMoves({ id: i }).forEach((m) => { mv[i][m.id] = 0; }); });
function duel(a, b, scn, seed) { const M = C.newMatch([a], [b], recs, scn); C.startDuel(M, 0, 0); const rn = C.mkRng(seed);
  while (!M.duel.done) { const x = C.pick(M, 0, 'agente', rn), y = C.pick(M, 1, 'agente', rn); mv[a][x]++; mv[b][y]++; const r = C.resolve(M, x, y); if (r.rejected) throw new Error(r.error); } }
const opp = ids.filter((_, i) => i % 2 === 0); ids.forEach((a, ai) => opp.forEach((b, bi) => { if (a !== b) duel(a, b, SC[(ai + bi) % 4], 900000 + ai * 911 + bi * 17); }));
const slot = (m) => (m.ult ? 'U' : m.sty); const by = { A: [], C: [], D: [], S: [], U: [] }; let low = 0, never = 0; const lowList = [];
ids.forEach((i) => { const tot = Object.values(mv[i]).reduce((a, b) => a + b, 0) || 1; C.allMoves({ id: i }).forEach((m) => { const p = mv[i][m.id] / tot; by[slot(m)].push(p); if (p < 0.04) { low++; lowList.push(i + ':' + m.id + ':' + slot(m) + ' ' + (100 * p).toFixed(1) + '%'); } if (!mv[i][m.id]) never++; }); });
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length; const sig = (m) => JSON.stringify([m.cost, m.en || 0, m.sh || 0, m.heal || 0, m.self || null, m.foe || null, m.gem || 0, m.prep || 0]);
const chg = {}; ids.forEach((i) => { const m = C.KIT[i].m.find((x) => x.sty === 'S'); const s = sig(m); (chg[s] = chg[s] || []).push(i); });
const o = { quasiMaiScelte: low, maiScelte: never, uso: Object.fromEntries(Object.keys(by).map((k) => [k, +mean(by[k]).toFixed(3)])), bassoPerSlot: Object.fromEntries(Object.keys(by).map((k) => [k, by[k].filter((p) => p < 0.04).length])), caricheDistinte: Object.keys(chg).length, caricheTop: Object.values(chg).map((a) => a.length).sort((a, b) => b - a).slice(0, 8) };
if (process.argv.includes('--json')) console.log(JSON.stringify(Object.assign(o, { lowList }), null, 1)); else console.log(JSON.stringify(o));
