/* TVA Secret Wars Draft — G1.13 «Schermata finale cinematografica»: analisi PURA della partita (testabile in Node) + rendering DOM (browser).
 * Nessuna statistica o evento inventato: tutto deriva da M.teams[s].fs[i].stat (motore 4.2) e dal registro dei round (S.log: eventi reali).
 * MVP = punteggio con formula dichiarata (MVPW). Node + browser (window.TvaFinale). */
(function (root) {
'use strict';
const MVPW = { dealt: 1, heal: 0.5, kos: 30, counters: 12, passives: 8, ult: 10 };
const MVPL = { dealt: 'danni inflitti', heal: 'PV curati', kos: 'K.O.', counters: 'contromosse', passives: 'passive attivate', ult: 'Suprema' };
const rnd = Math.round;
function analyze(M, log, nameOf) {
  const winner = M.winner, result = winner < 0 ? 'draw' : winner === 0 ? 'win' : 'lose';
  const fighters = [];
  [0, 1].forEach((s) => M.teams[s].fs.forEach((f, pos) => {
    const st = f.stat, br = {}; let score = 0;
    Object.keys(MVPW).forEach((k) => { const v = st[k] || 0; br[k] = { n: v, pts: v * MVPW[k] }; score += v * MVPW[k]; });
    fighters.push({ s, pos, id: f.id, name: nameOf(f.id), cls: f.cls, dealt: rnd(st.dealt), taken: rnd(st.taken), heal: rnd(st.heal), kos: st.kos, ult: st.ult, passives: st.passives, counters: st.counters, duels: st.duels, out: !!f.out || f.pv <= 0, pvPct: Math.max(0, Math.round(100 * f.pv / f.pvMax)), score: rnd(score * 10) / 10, br });
  }));
  /* MVP: massimo punteggio; a parità il lato vincitore, poi l'ordine di lista (deterministico) */
  const order = fighters.slice().sort((a, b) => b.score - a.score || (b.s === winner ? 1 : 0) - (a.s === winner ? 1 : 0) || a.pos - b.pos || a.s - b.s);
  const mvp = order[0] ? Object.assign({}, order[0]) : null;
  if (mvp) mvp.why = Object.keys(MVPW).map((k) => ({ k, label: MVPL[k], n: mvp.br[k].n, pts: mvp.br[k].pts })).filter((x) => x.n > 0).sort((a, b) => b.pts - a.pts).slice(0, 3);
  const team = [0, 1].map((s) => { const L = fighters.filter((x) => x.s === s), sum = (k) => L.reduce((a, x) => a + x[k], 0); return { s, dealt: sum('dealt'), taken: sum('taken'), heal: sum('heal'), kos: sum('kos'), ult: sum('ult'), passives: sum('passives'), counters: sum('counters'), alive: L.filter((x) => !x.out).length, size: L.length }; });
  /* momenti decisivi: SOLO eventi presenti nel registro. G1.13b: ogni danno è attribuito alla sua fonte reale tramite `by` (lato dell'attaccante) e ogni momento porta
   * il numero del DUELLO (dn) oltre al round, così l'ordine cronologico è (duello, round) e non il solo round. */
  const mom = []; let big = null, lastKo = null, firstKo = null; const ults = [];
  (log || []).forEach((L) => {
    const rn = L.rn, dn = L.dn || 0;
    L.ev.forEach((e, ix) => {
      if (e.t === 'dmg' && (e.fx === 'hit' || e.fx === 'ult') && e.by != null) { if (!big || e.v > big.v) big = { v: e.v, by: e.by, a: L.names[e.by], b: L.names[1 - e.by], mv: L.mm[e.by], rn, dn, ult: e.fx === 'ult' }; }
      if (e.t === 'move' && e.ult) { const d = L.ev.slice(ix).find((x) => x.t === 'dmg' && x.fx === 'ult' && x.by === e.s); ults.push({ s: e.s, a: L.names[e.s], n: e.n, rn, dn, v: d ? d.v : null }); }
      if (e.t === 'end' && e.ko && e.s >= 0) { const k = { w: e.s, a: L.names[e.s], b: L.names[1 - e.s], rn, dn }; if (!firstKo) firstKo = k; lastKo = k; }
    });
  });
  const firstUlt = ults[0] || null;
  if (firstUlt) mom.push({ k: 'ult', dn: firstUlt.dn, rn: firstUlt.rn, s: firstUlt.s, text: firstUlt.a + ' scatena la Suprema «' + firstUlt.n + '»' + (firstUlt.v != null ? ': ' + firstUlt.v + ' danni' : ' (non va a segno)') + '.' });
  if (big && !(firstUlt && big.ult && big.dn === firstUlt.dn && big.rn === firstUlt.rn && big.by === firstUlt.s)) mom.push({ k: 'hit', dn: big.dn, rn: big.rn, s: big.by, text: 'Colpo più pesante: ' + big.a + ' con «' + big.mv + '» infligge ' + big.v + ' danni a ' + big.b + '.' });
  if (firstKo) mom.push({ k: 'ko', dn: firstKo.dn, rn: firstKo.rn, s: firstKo.w, text: 'Primo K.O.: ' + firstKo.a + ' abbatte ' + firstKo.b + '.' });
  if (lastKo && lastKo !== firstKo) mom.push({ k: 'last', dn: lastKo.dn, rn: lastKo.rn, s: lastKo.w, text: 'K.O. decisivo: ' + lastKo.a + ' abbatte ' + lastKo.b + '.' });
  const seen = {}, moments = mom.filter((m) => { const key = m.k + m.text + m.dn + '.' + m.rn; if (seen[key]) return false; seen[key] = 1; return true; }).slice(0, 4).sort((a, b) => a.dn - b.dn || a.rn - b.rn);
  /* analisi sintetica: solo numeri reali */
  const duelsWon = [0, 0]; (log || []).forEach((L) => L.ev.forEach((e) => { if (e.t === 'end' && e.s >= 0) duelsWon[e.s]++; }));
  const A = [], t0 = team[0], t1 = team[1];
  A.push('Danni inflitti: tu ' + t0.dealt + ', CPU ' + t1.dealt + (t0.dealt === t1.dealt ? ' (pari)' : t0.dealt > t1.dealt ? ' (+' + (t0.dealt - t1.dealt) + ' per te)' : ' (+' + (t1.dealt - t0.dealt) + ' per la CPU)') + '.');
  A.push('Duelli vinti: tu ' + duelsWon[0] + ', CPU ' + duelsWon[1] + '. Superstiti: tu ' + t0.alive + '/' + t0.size + ', CPU ' + t1.alive + '/' + t1.size + '.');
  A.push('Suprema usata: tu ' + t0.ult + ', CPU ' + t1.ult + '. Passive attivate: tu ' + t0.passives + ', CPU ' + t1.passives + '. Contromosse: tu ' + t0.counters + ', CPU ' + t1.counters + '.');
  if (t0.heal + t1.heal > 0) A.push('Cure: tu ' + t0.heal + ' PV, CPU ' + t1.heal + ' PV.');
  return { result, winner, scn: M.scn, fighters, mvp, team, moments, duelsWon, analysis: A, formula: Object.keys(MVPW).map((k) => ({ k, label: MVPL[k], w: MVPW[k] })) };
}
const api = { analyze, MVPW, MVPL };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TvaFinale = api;
})(typeof window !== 'undefined' ? window : globalThis);
