/* G1.13 — test dell'analisi della schermata finale: nessun dato inventato, coerenza col motore, MVP deterministico. */
const C = require('../arcade/draft/tattico/g112/combat12.js'), F = require('../arcade/draft/tattico/g112/finale.js');
const R = require('../arcade/draft/tattico/roster120.json'); const recs = {}; R.forEach((r) => { recs[r.id] = r; });
let ok = 0, ko = 0; const t = (n, c) => { if (c) ok++; else { ko++; console.log('FAIL', n); } };
function play(A, B, scn, seed, la = 'agente', lb = 'recluta') {
  const M = C.newMatch(A, B, recs, scn), log = []; C.startDuel(M, 0, 0); const rn = C.mkRng(seed); let rnd = 0;
  while (!M.over) { while (!M.duel.done) { const mm = [C.pick(M, 0, la, rn), C.pick(M, 1, lb, rn)]; const f0 = M.teams[0].fs[M.teams[0].cur], f1 = M.teams[1].fs[M.teams[1].cur]; const r = C.resolve(M, mm[0], mm[1]); rnd++;
      const nm = (f) => recs[f.id].name; const mv = (f, id) => (C.allMoves(f).find((x) => x.id === id) || { n: id }).n; log.push({ rn: rnd, names: [nm(f0), nm(f1)], mm: [mv(f0, mm[0]), mv(f1, mm[1])], ev: r.events }); }
    if (M.over) break; const nx = [0, 1].map((s) => { const T = M.teams[s], al = T.fs.map((f, i) => (f.pv > 0 && !f.out ? i : -1)).filter((i) => i >= 0); return al.includes(T.cur) ? T.cur : al[0]; }); C.advance(M, nx[0], nx[1]); }
  return { M, log };
}
const nameOf = (id) => recs[id].name;
let seen = { win: 0, lose: 0, draw: 0 };
for (let g = 0; g < 60; g++) {
  const ids = R.map((r) => r.id), pick3 = (o) => [ids[(g * 7 + o) % 120], ids[(g * 13 + o + 40) % 120], ids[(g * 29 + o + 80) % 120]].filter((x, i, a) => a.indexOf(x) === i);
  const A = pick3(1), B = pick3(5); if (A.length < 3 || B.length < 3 || A.some((x) => B.includes(x))) continue;
  const { M, log } = play(A, B, ['asgard', 'wakanda', 'quantum', 'battleworld'][g % 4], 31000 + g);
  const a = F.analyze(M, log, nameOf); seen[a.result]++;
  t('sei schede', a.fighters.length === 6);
  t('risultato coerente col motore', (M.winner === 0) === (a.result === 'win') && (M.winner === 1) === (a.result === 'lose') && (M.winner < 0) === (a.result === 'draw'));
  const sumD = a.team[0].dealt + a.team[1].dealt, fromStat = a.fighters.reduce((x, f) => x + f.dealt, 0); t('danni = somma delle statistiche del motore', Math.abs(sumD - fromStat) <= 1);
  const maxS = Math.max(...a.fighters.map((f) => f.score)); t('MVP = punteggio massimo', a.mvp.score === maxS);
  t('punteggio = formula dichiarata', a.fighters.every((f) => Math.abs(f.score - Math.round((f.br.dealt.pts + f.br.heal.pts + f.br.kos.pts + f.br.counters.pts + f.br.passives.pts + f.br.ult.pts) * 10) / 10) < 0.11));
  const a2 = F.analyze(M, log, nameOf); t('deterministico', JSON.stringify(a2) === JSON.stringify(a));
  // momenti: ogni numero citato esiste nel registro reale
  const allDmg = []; log.forEach((L) => L.ev.forEach((e) => { if (e.t === 'dmg') allDmg.push(e.v); }));
  a.moments.filter((m) => m.k === 'hit').forEach((m) => { const n = +(m.text.match(/infligge (\d+(?:\.\d+)?)/) || [])[1]; t('colpo citato esiste', allDmg.includes(n)); t('colpo = massimo reale tra gli hit', n === Math.max(...log.flatMap((L) => L.ev.filter((e) => e.t === 'dmg' && (e.fx === 'hit' || e.fx === 'ult')).map((e) => e.v)))); });
  const ultReal = log.some((L) => L.ev.some((e) => e.t === 'move' && e.ult)); t('Suprema citata solo se usata', a.moments.some((m) => m.k === 'ult') === ultReal);
  const koReal = log.some((L) => L.ev.some((e) => e.t === 'end' && e.ko && e.s >= 0)); t('K.O. citato solo se avvenuto', a.moments.some((m) => m.k === 'ko') === koReal);
  t('superstiti coerenti', a.team[0].alive === M.teams[0].fs.filter((f) => f.pv > 0 && !f.out).length);
  t('analisi senza NaN/undefined', a.analysis.every((x) => !/NaN|undefined/.test(x)) && a.moments.every((x) => !/NaN|undefined/.test(x.text)));
}
t('copertura: almeno vittoria e sconfitta', seen.win > 0 && seen.lose > 0);
console.log('esiti', JSON.stringify(seen), 'OK', ok, 'FAIL', ko); process.exit(ko ? 1 : 0);
