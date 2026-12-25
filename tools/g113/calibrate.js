/* G1.13 — calibrazione della potenza (pw) dei 108 kit non pilota: porta la vittoria media 1c1 (livello Agente) verso un obiettivo per classe,
 * contro un campione fisso e trasversale di 30 avversari del roster completo (pilota inclusi, che NON vengono modificati).
 * Mantiene la gerarchia tra le classi (D < C < B < A < S < S+) senza rendere inutili le inferiori. Uso: node tools/g113/calibrate.js [iterazioni] */
const fs = require('fs'), path = require('path');
const C = require('../../arcade/draft/tattico/g112/combat12.js'), R = require('../../arcade/draft/tattico/roster120.json');
const recs = {}; R.forEach((r) => { recs[r.id] = r; });
const ids = R.map((r) => r.id), pilots = Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, '../../arcade/draft/tattico/roster12.json'), 'utf8')).reduce((o, r) => (o[r.id] = 1, o), {}));
const TARGET = { D: 0.38, C: 0.42, B: 0.46, A: 0.52, S: 0.6, 'S+': 0.66 };
const sample = ids.filter((_, i) => i % 4 === 1).slice(0, 30), SC = Object.keys(C.SCN);
function wr(id, seed) {
  let w = 0, n = 0;
  sample.forEach((o, oi) => { if (o === id) return; for (const side of [0, 1]) {
    const scn = SC[(oi + side) % 4], M = side === 0 ? C.newMatch([id], [o], recs, scn) : C.newMatch([o], [id], recs, scn); C.startDuel(M, 0, 0);
    const rn = C.mkRng(seed + oi * 17 + side * 5 + ids.indexOf(id) * 131);
    while (!M.duel.done) { const r = C.resolve(M, C.pick(M, 0, 'agente', rn), C.pick(M, 1, 'agente', rn)); if (r.rejected) throw new Error(r.error); }
    const win = M.duel.res.winner; n++; if (win === side) w += 1; else if (win === -1) w += 0.5; } });
  return w / n;
}
const iters = +process.argv[2] || 5, out = path.join(__dirname, '../../data/g113/pw.json'), who = ids.filter((i) => pilots.indexOf(i) < 0);
const pw = {}; who.forEach((i) => { pw[i] = C.KIT[i].pw || 1; });
for (let it = 0; it < iters; it++) {
  let err = 0; const t0 = Date.now();
  for (const id of who) {
    const x = wr(id, 9000 + it), tg = TARGET[recs[id].cls]; err += Math.abs(x - tg);
    pw[id] = Math.max(0.5, Math.min(1.9, +(pw[id] * (1 + 1.1 * (tg - x))).toFixed(3))); C.KIT[id].pw = pw[id];
  }
  console.log('iter', it + 1, 'errore medio', (err / who.length).toFixed(4), ((Date.now() - t0) / 1000).toFixed(0) + 's'); fs.writeFileSync(out, JSON.stringify(pw));
}
