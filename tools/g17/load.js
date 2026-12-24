'use strict';
/* G1.7 — carica motore + roster a 120 + kit (data/kits120.json). Restituisce { C, recs, IDS }. */
const path = require('path'), fs = require('fs');
const G = path.join(__dirname, '../../docs/arcade/g16');
const C = require(path.join(G, 'combat/combat.js'));
const R = JSON.parse(fs.readFileSync(path.join(G, 'data/roster_g15.json'), 'utf8')); const recs = {}; R.forEach((r) => { recs[r.id] = r; });
C.loadKits(JSON.parse(fs.readFileSync(path.join(G, 'data/kits120.json'), 'utf8')));
module.exports = { C, recs, IDS: R.map((r) => r.id), R };
