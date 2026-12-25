process.env.TVA_PILOT_ONLY = '1';
/* G1.12.1 — genera arcade/draft/tattico/g112/strength12.js: forza 1c1 di ciascun pilota (vittorie % nei duelli round-robin, livello Agente, 4 scenari, entrambi i lati).
 * Uso: node tools/g112/gen_strength.js [--check]. --check confronta con il file esistente (guardia di coerenza se i kit cambiano). Deterministico. */
const fs = require('fs'), path = require('path');
const C = require('../../arcade/draft/tattico/g112/combat12.js'), R = require('../../arcade/draft/tattico/roster12.json');
const recs = {}; R.forEach((r) => { recs[r.id] = r; }); const ids = R.map((r) => r.id);
function compute() {
  const W = {}; ids.forEach((i) => { W[i] = { w: 0, n: 0 }; });
  for (const scn of Object.keys(C.SCN)) for (const a of ids) for (const b of ids) {
    if (a === b) continue; const M = C.newMatch([a], [b], recs, scn); C.startDuel(M, 0, 0); const rn = C.mkRng(7000 + ids.indexOf(a) * 31 + ids.indexOf(b));
    while (!M.duel.done) { const r = C.resolve(M, C.pick(M, 0, 'agente', rn), C.pick(M, 1, 'agente', rn)); if (r.rejected) throw new Error(r.error); }
    const res = M.duel.res; W[a].n++; W[b].n++; if (res.winner === 0) W[a].w += 1; else if (res.winner === 1) W[b].w += 1; else { W[a].w += 0.5; W[b].w += 0.5; }
  }
  const o = {}; ids.forEach((i) => { o[i] = +(W[i].w / W[i].n).toFixed(3); }); return o;
}
const out = path.join(__dirname, '../../arcade/draft/tattico/g112/strength12.js');
const body = (o) => '/* Generato da tools/g112/gen_strength.js (rev ' + C.REV + '): vittorie 1c1, livello Agente, 4 scenari. Non modificare a mano. */\n(function (root) { var S = ' + JSON.stringify(o) + ';\nif (typeof module !== "undefined" && module.exports) module.exports = S; else root.TvaStrength12 = S; })(typeof window !== "undefined" ? window : globalThis);\n';
const now = compute();
if (process.argv.includes('--check')) { const cur = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : ''; if (cur !== body(now)) { console.error('strength12.js NON coerente con i kit: rigenerare con node tools/g112/gen_strength.js'); process.exit(1); } console.log('strength12.js coerente'); }
else { fs.writeFileSync(out, body(now)); console.log(JSON.stringify(now)); }
