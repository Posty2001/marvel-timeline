/* G1.13 — tabella di forza 1c1 dei 120 combattenti per i consigli del reclutamento (da docs/arcade/g16/G113_SIM_RESULTS.json, prodotto da tools/g113/simulate.js). */
const fs = require('fs'), path = require('path');
const J = require('../../docs/arcade/g16/G113_SIM_RESULTS.json'); const o = {}; Object.keys(J.fighters).forEach((i) => { o[i] = J.fighters[i].wr; });
const out = path.join(__dirname, '../../arcade/draft/tattico/g112/strength113.js');
fs.writeFileSync(out, '/* Generato da tools/g113/gen_strength.js: vittorie 1c1 dei 120 combattenti (livello Agente, 4 scenari). Non modificare a mano. */\n(function (root) { var S = ' + JSON.stringify(o) + ';\nif (typeof module !== "undefined" && module.exports) module.exports = S; else root.TvaStrength12 = S; })(typeof window !== "undefined" ? window : globalThis);\n');
console.log(Object.keys(o).length, 'combattenti');
