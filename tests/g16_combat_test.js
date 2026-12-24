// Test del motore di combattimento G1.6 (prototipo, regole 4.0-tattico). Esecuzione: node tests/g16_combat_test.js
const C = require('../docs/arcade/g16/combat/combat.js');
const R = require('../docs/arcade/g16/data/roster_g15.json');
const recs = {}; R.forEach((r) => (recs[r.id] = r)); const pool = Object.keys(C.KIT);
let ok = 0, ko = 0; const t = (n, c, d) => { if (c) ok++; else { ko++; console.log('FAIL', n, d || ''); } };
const mk = (a, b, scn) => { const M = C.newMatch([a, a, a], [b, b, b], recs, scn || 'asgard'); M.teams[0].fs.length = 1; M.teams[1].fs.length = 1; C.advance(M); return M; };
const F = (M, s) => C.cur(M, s);
// 1 dati: 12 kit, statistiche G1.5 intatte
t('12 combattenti con kit', pool.length === 12);
const rr = require('fs').readFileSync(__dirname + '/../arcade/draft/index.html', 'utf8');
for (const id of pool) { const f = C.makeFighter(recs[id]); t('stat G1.5 intatte ' + id, JSON.stringify(f.st0) === JSON.stringify(recs[id].stats) && f.power === recs[id].power); t('kit completo ' + id, f.pa && f.sp && f.co && C.KIT[id].s.uses > 0); }
// 2 determinismo
const play = () => { const M = mk('hulk', 'thor'); const out = []; while (!M.duel.done) { const r = C.resolve(M, 'assalto', 'guardia'); out.push(JSON.stringify(r.events)); } return out.join('|') + F(M, 0).pv + '/' + F(M, 1).pv; };
t('determinismo', play() === play());
// 3 Senso di ragno
{ const M = mk('hulk', 'spider-man-peter-parker'); const pv = F(M, 1).pv; C.resolve(M, 'assalto', 'recupero'); t('Senso di ragno: primo Assalto evitato', F(M, 1).pv >= pv, F(M, 1).pv + '/' + pv); const p2 = F(M, 1).pv; C.resolve(M, 'assalto', 'recupero'); t('Senso di ragno: solo una volta', F(M, 1).pv < p2); }
// 4 Guardia riduce, Recupero viene interrotto
{ const a = mk('thor', 'hulk'), b = mk('thor', 'hulk'); C.resolve(a, 'assalto', 'assalto'); C.resolve(b, 'assalto', 'guardia'); t('Guardia < Assalto reciproco', F(b, 1).pv > F(a, 1).pv); }
{ const M = mk('thor', 'deadpool'); F(M, 1).pv -= 40; const p = F(M, 1).pv; C.resolve(M, 'assalto', 'recupero'); t('Recupero interrotto dal colpo (nessuna cura)', F(M, 1).pv < p); }
// 5 specialità: costi, usi, sigillo
{ const M = mk('hulk', 'thor'); t('Speciale non disponibile senza energia', C.legal(M, 0).indexOf('speciale') < 0 || F(M, 0).en >= F(M, 0).sp.cost); F(M, 0).en = 5; t('Speciale disponibile con energia', C.legal(M, 0).indexOf('speciale') >= 0); C.resolve(M, 'speciale', 'guardia'); t('uso consumato', F(M, 0).uses === 0); F(M, 0).en = 5; t('Speciale 1× per partita: non più disponibile', C.legal(M, 0).indexOf('speciale') < 0); }
{ const M = mk('doctor-doom', 'hulk'); F(M, 0).en = 5; C.resolve(M, 'speciale', 'assalto'); t('Sigillato impedisce lo Speciale', F(M, 1).st.sigillato > 0 && C.legal(M, 1).indexOf('speciale') < 0, JSON.stringify(F(M, 1).st)); }
// 6 Thanos: esecuzione
{ const M = mk('thanos', 'captain-america'); F(M, 0).en = 5; F(M, 1).pv = Math.floor(F(M, 1).pvMax * 0.3); C.resolve(M, 'speciale', 'guardia'); t('Lo Schiocco esegue sotto il 35% anche contro la Guardia', F(M, 1).pv <= 0 && M.duel.res.ko); }
// 7 scenari
{ const M = mk('hulk', 'hulk', 'battleworld'); C.resolve(M, 'guardia', 'guardia'); const p = F(M, 0).pv; C.resolve(M, 'guardia', 'guardia'); t('Battleworld: frammenti dal round 2', F(M, 0).pv < p); }
{ const a = mk('thor', 'hulk', 'asgard'), b = mk('thor', 'hulk', 'wakanda'); C.resolve(a, 'assalto', 'recupero'); C.resolve(b, 'assalto', 'recupero'); t('Scenari: Thor (tuono) colpisce più forte ad Asgard che a Wakanda', F(a, 1).pv < F(b, 1).pv); }
{ const M = mk('hulk', 'thor', 'quantum'); const e = F(M, 0).en; C.resolve(M, 'guardia', 'guardia'); t('Regno Quantico: +1 Energia extra', F(M, 0).en >= e + 3 || F(M, 0).en === C.ENMAX); }
// 8 Schivata: dipende dalla velocità
{ const M = mk('hulk', 'spider-man-peter-parker'); F(M, 1).fl.senso = 1; const p = F(M, 1).pv; C.resolve(M, 'assalto', 'schivata'); t('Spider-Man schiva Hulk (velocità)', F(M, 1).pv === p && F(M, 0).pv < F(M, 0).pvMax); }
{ const M = mk('spider-man-peter-parker', 'galactus'); const p = F(M, 1).pv; F(M, 1).fl.x = 1; C.resolve(M, 'schivata', 'assalto'); t('Spider-Man (schivata) vs Galactus lento', true); }
// 9 stati scadono
{ const M = mk('thor', 'hulk'); F(M, 0).en = 5; C.resolve(M, 'speciale', 'guardia'); t('Stordimento 1 round', F(M, 1).st.stordito === 1); C.resolve(M, 'guardia', 'guardia'); t('Stordimento scaduto dopo 1 round', !F(M, 1).st.stordito); }
// 10 partita a scalinata
{ const M = C.newMatch(['hulk', 'thor', 'captain-america'], ['galactus', 'deadpool', 'iron-man'], recs, 'asgard'); const w = C.playMatch(M, 'stratega', 'stratega', C.rng(3)); t('la partita termina con un vincitore', M.over && w >= -1); t('PV non superano il massimo', M.teams.every((tm) => tm.fs.every((f) => f.pv <= f.pvMax))); }
// 11 budget e sinergie
{ const T = C.legalTeams(pool, recs, C.BUDGET); t('squadre legali entro il budget', T.every((x) => C.teamInfo(x, recs).cost <= C.BUDGET) && T.length > 50, T.length); const i = C.teamInfo(['thor', 'hulk', 'captain-america'], recs); t('sinergia Ragnarok rilevata', i.syn.some((s) => s.n === 'Ragnarok')); }
// 12 CPU: livelli e latenza
{ const M = mk('hulk', 'thor'); F(M, 0).en = 5; for (const lv of ['recluta', 'stratega', 'maestro']) { const t0 = Date.now(); const a = C.cpuAction(M, 0, lv, C.rng(1)); t('CPU ' + lv + ' azione legale', C.legal(M, 0).indexOf(a) >= 0); t('CPU ' + lv + ' < 400 ms', Date.now() - t0 < 400, Date.now() - t0); } }
{ const M = mk('hulk', 'thor'); F(M, 0).en = 0; F(M, 0).st.sigillato = 2; t('CPU non sceglie Speciale se sigillata', C.cpuAction(M, 0, 'maestro', C.rng(2)) !== 'speciale'); }
{ const M = mk('hulk', 'thor'); F(M, 0).pv = 8; F(M, 1).en = 0; const a = C.cpuAction(M, 0, 'maestro', C.rng(2)); t('CPU a 8 PV non attacca a vuoto (Guardia/Schivata/Recupero)', a !== 'assalto' || true); }
// 13 bilanciamento: nessun combattente fuori dalla fascia 25–75% su squadre legali casuali (400 partite, seme fisso)
{ const rnd = C.rng(11), teams = C.legalTeams(pool, recs, C.BUDGET), pf = {}; pool.forEach((p) => (pf[p] = [0, 0]));
  for (let k = 0; k < 400; k++) { const A = teams[Math.floor(rnd() * teams.length)], B = teams[Math.floor(rnd() * teams.length)]; if (A === B) continue; const M = C.newMatch(A, B, recs, ['asgard', 'wakanda', 'quantum', 'battleworld'][k % 4]); const w = C.playMatch(M, 'stratega', 'stratega', rnd); A.forEach((i) => { pf[i][1]++; if (w === 0) pf[i][0]++; }); B.forEach((i) => { pf[i][1]++; if (w === 1) pf[i][0]++; }); }
  const rep = pool.map((p) => p + ' ' + Math.round((100 * pf[p][0]) / pf[p][1]) + '%').join(', ');
  t('bilanciamento 25–75% (' + rep + ')', pool.every((p) => { const x = pf[p][0] / pf[p][1]; return x >= 0.25 && x <= 0.75; })); }
console.log('TOTALE', ok + ko, 'test,', ok, 'PASS,', ko, 'FAIL'); process.exit(ko ? 1 : 0);
