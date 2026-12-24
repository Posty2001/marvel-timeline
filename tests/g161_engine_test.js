'use strict';
const C = require('../docs/arcade/g16/combat/combat.js');
const R = require('../docs/arcade/g16/data/roster_g15.json'); const recs = {}; R.forEach((r) => recs[r.id] = r);
let n = 0, f = 0; const T = (nm, c) => { n++; let ok = false, e = ''; try { ok = c() !== false; } catch (x) { e = x.message; } if (!ok) { f++; console.log('FAIL', nm, e); } else console.log('ok  ', nm); };
const ids = ['hulk', 'thor', 'iron-man'], POOL = ['spider-man-peter-parker', 'hulk', 'iron-man', 'thor', 'captain-america', 'doctor-doom', 'magneto', 'doctor-strange', 'thanos', 'knull', 'galactus', 'deadpool'];
T('simmetria: Hulk vs Hulk con azioni identiche = pareggio, nessun lato favorito', () => {
  for (const scn of Object.keys(C.SCN)) { const M = C.newMatch(['hulk'], ['hulk'], recs, scn); C.advance(M); let r; for (let i = 0; i < C.maxR(M); i++) r = C.resolve(M, 'guardia', 'guardia'); if (!(r.done && r.res.winner === -1)) return false; }
});
T('simmetria: squadre speculari, politiche uguali → esito speculare scambiando i lati', () => {
  const a = ['thor', 'hulk', 'iron-man'], b = ['iron-man', 'thor', 'hulk'], pol = (M, s) => (C.legal(M, s).indexOf('speciale') >= 0 ? 'speciale' : 'assalto');
  const m1 = C.newMatch(a, b, recs, 'asgard'), m2 = C.newMatch(b, a, recs, 'asgard'); const w1 = C.playMatch(m1, pol, pol, C.rng(1)), w2 = C.playMatch(m2, pol, pol, C.rng(1));
  return (w1 === -1 && w2 === -1) || w1 === 1 - w2;
});
T('azione illegale (Speciale con Energia 0) rifiutata senza toccare lo stato', () => {
  const M = C.newMatch(ids, ids, recs, 'asgard'); C.advance(M); M.teams[0].fs[0].en = 0; const before = JSON.stringify(M);
  const r = C.resolve(M, 'speciale', 'assalto'); return r.rejected === true && JSON.stringify(M) === before;
});
T('azione illegale: usi esauriti e azione sconosciuta rifiutate', () => {
  const M = C.newMatch(ids, ids, recs, 'asgard'); C.advance(M); M.teams[1].fs[0].uses = 0; let b = JSON.stringify(M);
  if (!C.resolve(M, 'assalto', 'speciale').rejected || JSON.stringify(M) !== b) return false; return C.resolve(M, 'assalto', 'xx').rejected === true && JSON.stringify(M) === b;
});
T('risorse mai negative né sopra il massimo (200 partite casuali)', () => {
  for (let g = 0; g < 200; g++) { const rnd = C.rng(g + 1), tm = C.legalTeams(POOL, recs, 13); const M = C.newMatch(tm[Math.floor(rnd() * tm.length)], tm[Math.floor(rnd() * tm.length)], recs, Object.keys(C.SCN)[g % 4]);
    C.playMatch(M, 'recluta', 'recluta', rnd, () => { M.teams.forEach((t) => t.fs.forEach((x) => { if (x.en < 0 || x.en > C.ENMAX || x.uses < 0 || x.shield < -1e-9 || x.pv > x.pvMax + 1e-6) throw new Error('risorsa fuori limite ' + x.id + ' en=' + x.en + ' uses=' + x.uses); })); }); } });
T('sinergia di velocità non si accumula tra duelli (Deadpool)', () => {
  const tm = ['deadpool', 'spider-man-peter-parker', 'captain-america']; const M = C.newMatch(tm, ['hulk', 'thor', 'iron-man'], recs, 'asgard'); C.advance(M, 0, 0); const s1 = M.teams[0].fs[0].spd;
  C.startDuel(M, 0, 0); const s2 = M.teams[0].fs[0].spd; C.startDuel(M, 0, 0); return s1 === s2 && s2 === C.cur(M, 0).spd;
});
T('bonus iniziali di Energia dati una sola volta per combattente (persist)', () => {
  const M = C.newMatch(['deadpool', 'spider-man-peter-parker', 'captain-america'], ['hulk', 'thor', 'iron-man'], recs, 'asgard'); C.advance(M, 0, 0); const e1 = M.teams[0].fs[0].en; C.startDuel(M, 0, 0); C.startDuel(M, 0, 0);
  return M.teams[0].fs[0].en === e1;
});
T('modalità reset: Energia riportata alla base ad ogni duello', () => {
  const M = C.newMatch(ids, ids, recs, 'asgard', { en: 'reset' }); C.advance(M, 0, 0); const f0 = M.teams[0].fs[0]; const e1 = f0.en; f0.en = 5; C.startDuel(M, 0, 0); return M.teams[0].fs[0].en === e1;
});
T('Armatura adattiva: −20% applicato UNA sola volta (non 0,64) dal 2° colpo dello stesso tipo', () => {
  const M = C.newMatch(['iron-man'], ['captain-america'], recs, 'quantum'); C.advance(M); const hits = [];
  for (let i = 0; i < 3; i++) { const r = C.resolve(M, 'assalto', 'assalto'); const e = r.events.find((x) => x.t === 'dmg' && x.s === 0 && x.why && x.why.src === 'Assalto'); if (e) hits.push(e.why); if (r.done) break; }
  if (hits.length < 2) throw new Error('colpi insufficienti ' + hits.length);
  const rr = hits.map((w) => w.final / w.base); const res2 = hits[1].steps.filter((x) => x.k === 'res' || x.lab.indexOf('adatt') >= 0);
  return Math.abs(rr[0] - 1) < 0.35 && rr[1] > rr[0] * 0.75 && rr[1] < rr[0] * 0.86 && hits[1].steps.filter((x) => x.x === 0.8).length <= 1;
});
T('pareggio perfetto: nessuno dei due lati passa ' + 'per default', () => {
  const M = C.newMatch(['thor'], ['thor'], recs, 'asgard'); C.advance(M); let r; for (let i = 0; i < C.maxR(M); i++) r = C.resolve(M, 'recupero', 'recupero'); return r.done && r.res.winner === -1 && M.winner === -1;
});
T('eventi di danno con spiegazione (why: sorgente, base, moltiplicatori, finale)', () => {
  const M = C.newMatch(['hulk'], ['thor'], recs, 'asgard'); C.advance(M); const r = C.resolve(M, 'assalto', 'assalto'); const e = r.events.find((x) => x.t === 'dmg' && x.why);
  return e && e.why.src && typeof e.why.base === 'number' && Array.isArray(e.why.steps) && typeof e.why.final === 'number';
});
T('forecast: non modifica lo stato e non rivela la scelta CPU', () => {
  const M = C.newMatch(ids, ids, recs, 'asgard'); C.advance(M); const b = JSON.stringify(M); const fc = C.forecast(M, 0, 'assalto'); return JSON.stringify(M) === b && fc.rows.length === C.legal(M, 1).length && fc.rows.every((r) => typeof r.dealt === 'number');
});
T('CPU Recluta/Agente/Stratega producono azioni legali', () => {
  const M = C.newMatch(ids, ids, recs, 'asgard'); C.advance(M); for (const lv of ['recluta', 'agente', 'stratega']) { const a = C.cpuAction(M, 1, lv, C.rng(3)); if (C.legal(M, 1).indexOf(a) < 0) return false; }
});
T('sostituzione libera: needsPick e advance con scelta rispettano chi è vivo', () => {
  const M = C.newMatch(ids, ids, recs, 'asgard', { free: true }); C.advance(M); const D = M.duel; let g = 0; while (!D.done && g++ < 6) C.resolve(M, 'assalto', 'guardia');
  if (M.over) return true; const s = D.res.winner === 0 ? 1 : 0; if (D.res.winner < 0) return true; if (!C.needsPick(M, s)) return false; const pick = C.cpuReplace(M, s, 'agente', C.rng(2)); C.advance(M, s === 0 ? pick : null, s === 1 ? pick : null); return M.teams[s].cur === pick;
});
console.log('TOTALE ' + n + ' test, ' + (n - f) + ' PASS, ' + f + ' FAIL'); process.exit(f ? 1 : 0);
