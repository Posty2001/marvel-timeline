'use strict';
/* Audit di simmetria G1.6.2: per ogni coppia (A,B) × coppia di azioni (5×5) risolve UN round con i lati nell'ordine (A,B) e invertiti (B,A).
 * Lo stato di ciascun combattente dopo il round deve essere identico. Uso: node tools/g162_symmetry.js [scenario|all] [--stati] */
const C = require('../docs/arcade/g16/combat/combat.js');
const R = require('../docs/arcade/g16/data/roster_g15.json'); const recs = {}; R.forEach((r) => recs[r.id] = r);
const IDS = require('../arcade/draft/tattico/roster12.json').map((r) => r.id);
const ACT = ['assalto', 'guardia', 'schivata', 'recupero', 'speciale'];
const scns = process.argv[2] && process.argv[2] !== 'all' && !process.argv[2].startsWith('--') ? [process.argv[2]] : Object.keys(C.SCN);
const snap = (f) => JSON.stringify({ pv: f.pv, en: f.en, sh: Math.round(f.shield * 1e6), st: f.st, uses: f.uses, fl: Object.keys(f.fl).sort(), m: f.m, stat: f.stat });
const mk = (a, b, scn, ea, eb, mid) => { const M = C.newMatch([a], [b], recs, scn); C.advance(M); M.teams[0].fs[0].en = ea; M.teams[1].fs[0].en = eb; return M; };
let total = 0, bad = 0; const per = {}, ex = [];
for (const scn of scns) for (const a of IDS) for (const b of IDS) for (const x of ACT) for (const y of ACT) {
  const M1 = mk(a, b, scn, 5, 5), M2 = mk(b, a, scn, 5, 5);
  const l1 = C.legal(M1, 0).indexOf(x) >= 0 && C.legal(M1, 1).indexOf(y) >= 0; if (!l1) continue;
  const r1 = C.resolve(M1, x, y), r2 = C.resolve(M2, y, x); total++;
  const s1 = [snap(M1.teams[0].fs[0]), snap(M1.teams[1].fs[0])], s2 = [snap(M2.teams[1].fs[0]), snap(M2.teams[0].fs[0])];
  if (s1[0] !== s2[0] || s1[1] !== s2[1] || r1.done !== r2.done) { bad++; per[a + '/' + b] = (per[a + '/' + b] || 0) + 1; if (ex.length < 6) ex.push({ scn, a, b, x, y, A1: JSON.parse(s1[0]), A2: JSON.parse(s2[0]), B1: JSON.parse(s1[1]), B2: JSON.parse(s2[1]) }); }
}
console.log('combinazioni', total, 'asimmetriche', bad);
const top = Object.entries(per).sort((p, q) => q[1] - p[1]).slice(0, 12); top.forEach((t) => console.log(' ', t[0], t[1]));
if (process.argv.includes('--stati')) ex.slice(0, 3).forEach((e) => console.log(JSON.stringify(e)));
/* Profondità: sequenze di 4 round con azioni legali casuali (seme fisso), lati invertiti; confronto a ogni round. */
let seq = 0, seqBad = 0; const rnd = C.rng(162); const N = +(process.env.G162_SEQ || 6000);
for (let g = 0; g < N; g++) {
  const a = IDS[Math.floor(rnd() * IDS.length)], b = IDS[Math.floor(rnd() * IDS.length)], scn = scns[Math.floor(rnd() * scns.length)];
  const M1 = C.newMatch([a], [b], recs, scn), M2 = C.newMatch([b], [a], recs, scn); C.advance(M1); C.advance(M2); seq++;
  for (let r = 0; r < 6 && !M1.duel.done; r++) {
    const l0 = C.legal(M1, 0), l1 = C.legal(M1, 1), x = l0[Math.floor(rnd() * l0.length)], y = l1[Math.floor(rnd() * l1.length)];
    C.resolve(M1, x, y); C.resolve(M2, y, x);
    if (snap(M1.teams[0].fs[0]) !== snap(M2.teams[1].fs[0]) || snap(M1.teams[1].fs[0]) !== snap(M2.teams[0].fs[0])) { seqBad++; if (seqBad < 4) console.log('SEQ asimmetrica', scn, a, b, r, x, y); break; }
  }
}
console.log('sequenze', seq, 'asimmetriche', seqBad);
process.exit(bad || seqBad ? 1 : 0);
