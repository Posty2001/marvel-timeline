'use strict';
/* G1.6.2 — scalabilità della scelta CPU: 12 → 120 combattenti (roster sintetico: i 12 kit replicati con statistiche variate in modo deterministico).
   Misura: terne legali, tempo di enumerazione, costo del metodo precedente (tutte le coppie + tutte le terne) e del nuovo `cpuPickTeam` (costo limitato dal budget). */
const C = require('../docs/arcade/g16/combat/combat.js');
const R = require('../docs/arcade/g16/data/roster_g15.json'); const base = {}; R.forEach((r) => base[r.id] = r);
const B12 = require('../arcade/draft/tattico/roster12.json').map((r) => r.id);
function synth(n) {
  const recs = {}, pool = []; let k = 0; const rnd = C.rng(1620);
  for (let i = 0; i < n; i++) { const b = base[B12[i % B12.length]], v = Math.floor(i / B12.length), id = v ? b.id + '~' + v : b.id;
    if (v) { const j = () => Math.round((rnd() - 0.5) * 14); const st = {}; for (const q in b.stats) st[q] = Math.max(40, Math.min(99, b.stats[q] + j()));
      recs[id] = Object.assign({}, b, { id, name: b.name + ' v' + v, stats: st }); C.KIT[id] = C.KIT[b.id]; if (C.COSTADJ[b.id] != null) C.COSTADJ[id] = C.COSTADJ[b.id]; } else recs[id] = b;
    pool.push(id); }
  return { recs, pool };
}
const out = { generato: '2026-12-24', righe: [] };
for (const n of [12, 36, 120]) {
  const { recs, pool } = synth(n), rnd = C.rng(7), row = { combattenti: n };
  let t = Date.now(); row.terneLegali = C.countLegalTeams(pool, recs, 13); row.msConteggio = Date.now() - t;
  t = Date.now(); const all = n <= 36 ? C.legalTeams(pool, recs, 13) : null; row.msEnumerazioneCompleta = all ? Date.now() - t : 'non eseguita (>' + row.terneLegali + ' terne in memoria)';
  /* metodo precedente: n·(n−1) duelli 1v1 'agente' + punteggio di ogni terna. Misuro il costo per duello e lo estrapolo. */
  t = Date.now(); const ds = 30; for (let i = 0; i < ds; i++) C.duelValue(pool[i % n], pool[(i * 7 + 3) % n === i % n ? (i + 1) % n : (i * 7 + 3) % n], recs, 'asgard', rnd); row.msPerDuello = +((Date.now() - t) / ds).toFixed(2);
  row.vecchioDuelli = n * (n - 1); row.vecchioStimaMs = Math.round(row.vecchioDuelli * row.msPerDuello); row.vecchioTerneValutate = row.terneLegali;
  for (const lvl of ['agente', 'stratega']) { const T = []; let last; for (let s = 0; s < 5; s++) { t = Date.now(); last = C.cpuPickTeam(pool, recs, 'asgard', lvl, C.rng(100 + s), lvl === 'stratega' ? { refs: pool.slice(0, 3) } : {}); T.push(Date.now() - t); }
    row['nuovo_' + lvl] = { msMediana: T.sort((a, b) => a - b)[2], msMax: T[4], duelli: last.stats.duelli || last.stats.duels, terneValutate: last.stats.teams, rosaRistretta: last.stats.shortlist, squadra: last.ids }; }
  { const T = []; for (let s = 0; s < 20; s++) { t = Date.now(); C.randomTeam(pool, recs, 13, C.rng(s + 1)); T.push(Date.now() - t); } row.recluta_msMax = Math.max(...T); }
  /* ordine di schieramento: indipendente da n (6×6 partite) */
  const tm = C.cpuPickTeam(pool, recs, 'asgard', 'recluta', C.rng(3)).ids, tm2 = C.cpuPickTeam(pool, recs, 'asgard', 'recluta', C.rng(4)).ids;
  t = Date.now(); C.cpuOrder(tm, tm2, recs, 'asgard', 'agente', C.rng(5)); row.cpuOrder_ms = Date.now() - t;
  out.righe.push(row); console.log(JSON.stringify(row));
}
require('fs').writeFileSync(process.argv[2] || 'docs/arcade/g16/G162_SCALA_RESULTS.json', JSON.stringify(out, null, 1));
