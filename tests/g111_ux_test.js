/* G1.11 — logica UX (ux.js): vincoli di completamento, auto-squadra, suggerimenti, riepilogo round. Il motore combat.js non è toccato. */
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert');
const D = path.join(__dirname, '..', 'arcade', 'draft', 'tattico') + path.sep;
const C = require(D + 'combat.js'); C.loadKits(JSON.parse(fs.readFileSync(D + 'kits120.json')));
const J = JSON.parse(fs.readFileSync(D + 'roster120.json')), recs = {}; J.forEach((r) => { recs[r.id] = r; }); const ids = J.map((r) => r.id);
const U = require(D + 'ux.js').create(C);
let ok = 0, ko = 0; const t = (n, c, d) => { if (c) ok++; else { ko++; console.log('FAIL', n, d || ''); } };
const comp = (team) => { const left = 3 - team.length, cand = ids.filter((i) => team.indexOf(i) < 0);
  if (!left) return C.teamInfo(team, recs).cost <= C.BUDGET;
  const rec = (st, pk) => { if (pk.length === left) { const f = team.concat(pk), i = C.teamInfo(f, recs); return !i.dup && i.cost <= C.BUDGET; } for (let k = st; k < cand.length; k++) { pk.push(cand[k]); if (rec(k + 1, pk)) return true; pk.pop(); } return false; }; return rec(0, []); };
let bad = 0, locks = 0;
for (let s = 0; s < 30; s++) { const team = [], rnd = C.rng(s + 1);
  for (let k = 0; k < 2; k++) { const b = U.buyable(ids, recs, team); if (!b.length) break; team.push(b[Math.floor(rnd() * b.length)]); if (!comp(team)) bad++;
    ids.filter((i) => team.indexOf(i) < 0).slice(0, 50).forEach((i) => { const w = U.why(ids, recs, team, i); if (w && w.k === 'lock') { locks++; if (comp(team.concat([i]))) bad++; } if (!w && !comp(team.concat([i]))) bad++; }); } }
t('ogni scelta ammessa è completabile; ogni blocco «lock» è reale', bad === 0, bad); const lk = ids.filter((i) => { const w = U.why(ids, recs, ['galactus'], i); return w && w.k === 'lock'; }); t('con Galactus (7) i costi che lascerebbero 0 crediti per 2 posti sono bloccati e spiegati', lk.length > 0 && lk.every((i) => C.costOf(recs[i]) >= 6 && !comp(['galactus', i])), lk.length);
const w = U.why(ids, recs, ['galactus', 'phoenix'], 'thanos'); t('motivo leggibile per scelta non ammessa', w && w.short && w.long.length > 10, JSON.stringify(w));
const a = U.auto(ids, recs, [], C.BUDGET); t('auto: squadra di 3 entro budget, senza duplicati', a && a.ids.length === 3 && !C.teamInfo(a.ids, recs).dup && C.teamInfo(a.ids, recs).cost <= C.BUDGET && a.text.length > 5);
const a2 = U.auto(ids, recs, ['hulk'], C.BUDGET); t('auto: mantiene i combattenti già scelti', a2 && a2.ids.indexOf('hulk') >= 0 && a2.ids.length === 3);
const sg = U.suggest(ids, recs, ['thor'], 4); t('suggerimenti: solo acquistabili, con motivo', sg.length > 0 && sg.every((x) => !U.why(ids, recs, ['thor'], x.id) && x.text));
const bu = U.budget(ids, recs, ['hulk']); t('budget: residuo, posti liberi e massimo per il prossimo coerenti', bu.rem === C.BUDGET - bu.spent && bu.left === 2 && bu.maxNext <= bu.rem && bu.maxNext > 0, JSON.stringify(bu));
const r = U.round([{ k: 'dmg', s: 1, v: 30 }], { 0: 'A', 1: 'B' }); t('riepilogo round: due lati', Array.isArray(r) && r.length === 2);
/* il motore non è stato modificato dalla G1.11: impronta di riferimento della versione */
t('motore 4.1.0 invariato', C.REV === '4.1.0' && C.RULES === '4.0-tattico' && C.BUDGET === 13);
console.log('TOTALE', ok + ko, 'test,', ok, 'PASS,', ko, 'FAIL'); process.exit(ko ? 1 : 0);
