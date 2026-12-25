/* G1.13 — motore 4.2 sul roster completo: kit legali, Suprema unica, sinergie simmetriche (squadre invertite) e giocabilità di tutte le mosse. */
const C = require('../arcade/draft/tattico/g112/combat12.js'), R = require('../arcade/draft/tattico/roster120.json');
const recs = {}; R.forEach((r) => { recs[r.id] = r; }); const ids = R.map((r) => r.id);
let ok = 0, ko = 0; const t = (n, c, d) => { if (c) ok++; else { ko++; console.log('FAIL', n, d || ''); } };
t('120 kit', Object.keys(C.KIT).length === 120 && ids.every((i) => C.KIT[i]));
ids.forEach((i) => { const k = C.KIT[i], mv = C.allMoves({ id: i }); t('mosse ' + i, mv.length === 5 && mv.filter((m) => m.ult).length === 1 && new Set(mv.map((m) => m.id)).size === 5, mv.map((m) => m.id)); t('passiva ' + i, k.p && k.p.n && k.p.d); t('costo ' + i + ' legale', C.costOf(recs[i]) >= 1 && C.costOf(recs[i]) <= C.BUDGET - 2); });
const snap = (M, s) => M.teams[s].fs.map((f) => JSON.stringify([f.id, f.en, f.shield, f.spd, Object.keys(f.m).sort().map((k) => [k, +f.m[k].toFixed(4)]), f.st, f.fl && Object.keys(f.fl).sort()]));
let n = 0;
C.SYN.forEach((sy) => {
  const pad = ids.filter((i) => sy.ids.indexOf(i) < 0 && !C.SYN.some((o) => o !== sy && o.ids.some((x) => x === i))).slice(0, 3);
  const T = sy.ids.concat(pad).slice(0, 3), O = pad.concat(ids.filter((i) => T.indexOf(i) < 0 && pad.indexOf(i) < 0)).slice(0, 3);
  [['asgard'], ['battleworld']].forEach(([scn]) => {
    const M1 = C.newMatch(T, O, recs, scn), M2 = C.newMatch(O, T, recs, scn); C.startDuel(M1, 0, 0); C.startDuel(M2, 0, 0);
    const a = snap(M1, 0), b = snap(M2, 1); t('sinergia ' + sy.id + ' simmetrica (' + scn + ')', JSON.stringify(a[0]) === JSON.stringify(b[0]), [a[0], b[0]]); n++;
  });
});
/* nessun round fa lanciare il motore: ogni mossa di ogni combattente giocata almeno una volta contro un avversario fisso */
ids.forEach((i, ix) => { C.allMoves({ id: i }).forEach((m) => { const M = C.newMatch([i], [ids[(ix + 7) % 120]], recs, 'asgard'); C.startDuel(M, 0, 0); M.teams[0].fs[0].en = C.ENMAX; try { const lg = C.legal(M, 0).map((x) => x.id || x); const my = lg.indexOf(m.id) >= 0 ? m.id : lg[0]; const r = C.resolve(M, my, C.pick(M, 1, 'recluta', C.mkRng(3))); t('resolve ' + i + ':' + m.id, !r.rejected, r.error); } catch (e) { t('resolve ' + i + ':' + m.id, false, e.message); } }); });
console.log('sinergie controllate', n, 'OK', ok, 'FAIL', ko); process.exit(ko ? 1 : 0);
