// M1 — parità di `relKey` (segnali M1) con atlante2/a5.js su TUTTE le relazioni reali di nexus/g.json. Uso: node tests/m1_relkey_test.js
const fs = require('fs'), vm = require('vm');
const A5 = require('../atlante2/a5.js'), G = JSON.parse(fs.readFileSync(__dirname + '/../atlante2/data/nexus/g.json', 'utf8'));
const W = { document: { addEventListener() {}, readyState: 'loading' }, addEventListener() {}, localStorage: { getItem() { return null; }, setItem() {} } }; W.window = W;
vm.runInNewContext(fs.readFileSync(__dirname + '/../missioni2/segnali.js', 'utf8'), W);
const S = W.tvaM1Segnali; let p = 0, f = 0;
G.r.forEach(r => { const a = A5.relKey([r[0], r[1], G.tipi[r[2]], r[3], r[4]]), b = S.relKey(r[0], r[1], G.tipi[r[2]], r[3], r[4]); if (a === b) p++; else { f++; if (f < 5) console.log('DIFF', r, a, b); } });
console.log('relKey parità: ' + p + ' ok, ' + f + ' diversi su ' + G.r.length + ' relazioni'); process.exit(f ? 1 : 0);
