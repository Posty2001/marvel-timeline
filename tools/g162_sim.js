'use strict';
/* G1.6.2 — simulazioni del motore tattico (regole 4.0.2). Uso: node tools/g162_sim.js [--seed N] [--blocco A,B,C,D,E] [--out file] [--n scala]
   Blocchi: A matrice politiche (round 4 vs 6) · B livelli CPU · C combattenti/composizione a parità di costo (round 4 vs 6) · D Squadra completa · E Stratega campione ampio. */
const C = require('../docs/arcade/g16/combat/combat.js');
const R = require('../docs/arcade/g16/data/roster_g15.json'); const recs = {}; R.forEach((r) => recs[r.id] = r);
const POOL = require('../arcade/draft/tattico/roster12.json').map((r) => r.id);
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SEED = +arg('--seed', 20261224), OUT = arg('--out', 'docs/arcade/g16/G162_SIM_RESULTS.json'), BL = (arg('--blocco', 'A,B,C,D,E')).split(','), SCALE = +arg('--n', 1);
const rnd = C.rng(SEED), SC = Object.keys(C.SCN), TEAMS = C.legalTeams(POOL, recs, C.BUDGET);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const cost = (t) => t.reduce((a, id) => a + C.costOf(recs[id]), 0);
const fixed = (act) => (M, s) => (C.legal(M, s).indexOf(act) >= 0 ? act : 'assalto');
const POL = { 'Sempre Assalto': fixed('assalto'), 'Sempre Guardia': fixed('guardia'), 'Sempre Schivata': fixed('schivata'), 'Sempre Recupero': fixed('recupero'),
  'Assalto+Speciale': (M, s) => (C.legal(M, s).indexOf('speciale') >= 0 ? 'speciale' : 'assalto'), 'Casuale': (M, s) => pick(C.legal(M, s)), 'Recluta': 'recluta', 'Agente': 'agente', 'Stratega': 'stratega' };
const T0 = () => ({ games: 0, draw: 0, duels: 0, rounds: 0, ko: 0, pts: 0, dDraw: 0, noDmg: 0, stallDuels: 0, seqs: 0, rep3: 0, dko: 0, act: {}, w: [0, 0], ms: 0 });
function game(pa, pb, ta, tb, scn, opt, T) {
  const M = C.newMatch(ta, tb, recs, scn, opt); let dh = [[], []], zero = 0, rds = 0; const t0 = Date.now();
  const w = C.playMatch(M, pa, pb, rnd, (M2, a, b, r) => {
    dh[0].push(a); dh[1].push(b); T.act[a] = (T.act[a] || 0) + 1; T.act[b] = (T.act[b] || 0) + 1; T.rounds++; rds++;
    if (!r.events.some((e) => e.t === 'dmg' && e.v > 0.0001)) { T.noDmg++; zero++; }
    if (r.done) { T.duels++; if (r.res.winner < 0) T.dDraw++; if (r.events.some((e) => e.t === 'end' && /Scambio fatale/.test(e.text))) T.dko++; if (r.res.ko) T.ko++; else T.pts++; if (zero * 2 >= rds) T.stallDuels++;
      for (const h of dh) for (let i = 2; i < h.length; i++) { T.seqs++; if (h[i] === h[i - 1] && h[i] === h[i - 2]) T.rep3++; } dh = [[], []]; zero = 0; rds = 0; }
  });
  T.games++; T.ms += Date.now() - t0; if (w < 0) T.draw++; else T.w[w]++; return { w, M };
}
const fin = (T) => { const pct = (x, y) => y ? +(100 * x / y).toFixed(1) : 0; const ta = Object.values(T.act).reduce((a, b) => a + b, 0) || 1;
  return { partite: T.games, pareggi: pct(T.draw, T.games), duelli: T.duels, roundPerDuello: +(T.rounds / Math.max(1, T.duels)).toFixed(2), koPct: pct(T.ko, T.duels), puntiPct: pct(T.pts, T.duels), pareggioDuelloPct: pct(T.dDraw, T.duels), doppioKOPct: pct(T.dko, T.duels), entropiaAzioniBit: +(-Object.values(T.act).reduce((e, v) => e + (v / ta) * Math.log2(v / ta), 0)).toFixed(3),
    roundSenzaDanniPct: pct(T.noDmg, T.rounds), stalliPct: pct(T.stallDuels, T.duels), terneIdenticheCpuPct: pct(T.rep3, T.seqs), azioniPct: Object.fromEntries(Object.keys(T.act).map((k) => [k, pct(T.act[k], ta)])), lato: [T.w[0], T.w[1]], msPartita: +(T.ms / Math.max(1, T.games)).toFixed(2) }; };
const OUTJ = { seed: SEED, regole: C.RULES, generato: '2026-12-24' }; const log = (...a) => console.log(...a);

if (BL.includes('A')) { /* matrice politiche: durata/KO/stalli/varietà per 4 e 6 round */
  OUTJ.A = {}; const names = Object.keys(POL).filter((k) => !['Agente', 'Stratega'].includes(k)), N = Math.round(40 * SCALE);
  for (const R_ of [4, 6]) {
    const T = T0(), M = {}; for (const a of names) { M[a] = {}; for (const b of names) { let w = 0, d = 0, g = 0;
      for (let k = 0; k < N; k++) { const ta = pick(TEAMS), tb = pick(TEAMS), scn = pick(SC), sw = k % 2; const r = sw ? game(POL[b], POL[a], tb, ta, scn, { rounds: R_, free: true }, T) : game(POL[a], POL[b], ta, tb, scn, { rounds: R_, free: true }, T);
        g++; if (r.w < 0) d++; else if (r.w === sw) w++; }
      M[a][b] = +(100 * (w + d / 2) / g).toFixed(0); } }
    /* varietà: quante politiche NON sono dominate (nessun'altra le batte contro tutti) e quanti cicli sasso-carta-forbice */
    const wins = (a, b) => M[a][b] > 52; let dominated = 0; for (const a of names) if (names.some((b) => b !== a && names.every((c) => c === b || M[b][c] >= M[a][c]) && names.some((c) => M[b][c] > M[a][c] + 8))) dominated++;
    const spread = names.map((a) => names.reduce((s, b) => s + M[a][b], 0) / names.length); OUTJ.A[R_ + ' round'] = { ...fin(T), matrice: M, politicheDominate: dominated, mediaPerPolitica: Object.fromEntries(names.map((n, i) => [n, +spread[i].toFixed(1)])), scartoMax: +(Math.max(...spread) - Math.min(...spread)).toFixed(1) };
    log('A', R_, 'round/duello', OUTJ.A[R_ + ' round'].roundPerDuello, 'KO%', OUTJ.A[R_ + ' round'].koPct, 'stalli%', OUTJ.A[R_ + ' round'].stalliPct, 'dominate', dominated);
  }
}
if (BL.includes('B')) { /* livelli CPU contro politiche fisse e tra loro */
  OUTJ.B = {}; const N = Math.round(100 * SCALE);
  const duel = (la, lb, label, opt) => { const T = T0(); let a = 0, b = 0, d = 0; for (let k = 0; k < N; k++) { const ta = pick(TEAMS), tb = pick(TEAMS), scn = pick(SC), sw = k % 2; const r = sw ? game(POL[lb], POL[la], tb, ta, scn, opt, T) : game(POL[la], POL[lb], ta, tb, scn, opt, T);
      if (r.w < 0) d++; else if (r.w === sw) a++; else b++; } OUTJ.B[label] = { partite: N, vittorieA: a, vittorieB: b, pareggi: d, winA: +(100 * (a + d / 2) / N).toFixed(1), msPartita: +(T.ms / N).toFixed(1) }; log('B', label, OUTJ.B[label].winA); };
  const o = { rounds: 4, free: true };
  for (const f of ['Sempre Assalto', 'Sempre Guardia', 'Sempre Schivata', 'Sempre Recupero', 'Assalto+Speciale', 'Casuale']) duel('Recluta', f, 'Recluta vs ' + f, o);
  for (const f of ['Sempre Assalto', 'Sempre Guardia', 'Sempre Schivata', 'Sempre Recupero', 'Assalto+Speciale', 'Casuale']) duel('Agente', f, 'Agente vs ' + f, o);
  duel('Recluta', 'Agente', 'Recluta vs Agente', o);
}
if (BL.includes('E')) { /* Stratega campione ampio, squadre di pari costo massimo, lati alternati */
  OUTJ.E = {}; const N = Math.round(400 * SCALE), full = TEAMS.filter((t) => cost(t) >= 12);
  const duel = (la, lb, label) => { const T = T0(); let a = 0, b = 0, d = 0; for (let k = 0; k < N; k++) { const ta = pick(full), tb = pick(full), scn = pick(SC), sw = k % 2; const o = { rounds: 4, free: true };
      const r = sw ? game(POL[lb], POL[la], tb, ta, scn, o, T) : game(POL[la], POL[lb], ta, tb, scn, o, T); if (r.w < 0) d++; else if (r.w === sw) a++; else b++; }
    const p = (a + d / 2) / N, se = Math.sqrt(p * (1 - p) / N); OUTJ.E[label] = { partite: N, vittorieA: a, vittorieB: b, pareggi: d, winA: +(100 * p).toFixed(1), errStd95: +(196 * se).toFixed(1), msPartita: +(T.ms / N).toFixed(1) }; log('E', label, OUTJ.E[label].winA, '±', OUTJ.E[label].errStd95); };
  duel('Stratega', 'Agente', 'Stratega vs Agente'); duel('Agente', 'Recluta', 'Agente vs Recluta'); duel('Stratega', 'Recluta', 'Stratega vs Recluta');
}
if (BL.includes('C') || BL.includes('D')) { /* Recluta vs Recluta, squadre di pari costo, 4 vs 6 round */
  OUTJ.C = {}; const N = Math.round(3000 * SCALE);
  for (const R_ of [4, 6]) {
    const T = T0(), F = {}, SY = {}, COMP = { con: [0, 0], senza: [0, 0] }, SCNW = {}; const eq = TEAMS.filter((t) => cost(t) === 13 || cost(t) === 12);
    for (let k = 0; k < N; k++) { const ta = pick(eq), tb = pick(eq); if (cost(ta) !== cost(tb)) { k--; continue; } const scn = pick(SC), r = game('recluta', 'recluta', ta, tb, scn, { rounds: R_, free: true }, T), w = r.w;
      [[ta, 0, r.M.teams[0].info], [tb, 1, r.M.teams[1].info]].forEach(([t, s, info]) => { const won = w === s ? 1 : w < 0 ? 0.5 : 0;
        t.forEach((id) => { const e = F[id] = F[id] || [0, 0]; e[0] += won; e[1]++; }); info.syn.forEach((sy) => { const e = SY[sy.n] = SY[sy.n] || [0, 0]; e[0] += won; e[1]++; });
        const c = info.comp ? COMP.con : COMP.senza; c[0] += won; c[1]++; });
      const e = SCNW[scn] = SCNW[scn] || [0, 0]; if (w >= 0) e[w]++; }
    const pc = (e) => +(100 * e[0] / Math.max(1, e[1])).toFixed(1);
    OUTJ.C[R_ + ' round'] = { ...fin(T), combattenti: Object.fromEntries(Object.entries(F).map(([k, e]) => [k, pc(e)]).sort((a, b) => b[1] - a[1])), sinergie: Object.fromEntries(Object.entries(SY).map(([k, e]) => [k, pc(e) + ' (n=' + e[1] + ')'])), squadraCompleta: { con: pc(COMP.con) + ' (n=' + COMP.con[1] + ')', senza: pc(COMP.senza) + ' (n=' + COMP.senza[1] + ')' }, scenariLatoAvsB: SCNW };
    log('C', R_, JSON.stringify(OUTJ.C[R_ + ' round'].combattenti), 'comp', JSON.stringify(OUTJ.C[R_ + ' round'].squadraCompleta));
  }
}
if (BL.includes('D')) { /* Squadra completa — EFFETTO CAUSALE: stessa coppia di squadre, stesso scenario, con e senza il bonus alla squadra completa (3 ruoli diversi) */
  OUTJ.D = {}; const N = Math.round(1500 * SCALE), comps = TEAMS.filter((t) => C.teamInfo(t, recs).comp && cost(t) >= 12), others = TEAMS.filter((t) => !C.teamInfo(t, recs).comp && cost(t) >= 12);
  for (const R_ of [4, 6]) { let on = 0, off = 0, n = 0; for (let k = 0; k < N; k++) { const ta = pick(comps), tb = pick(others), scn = pick(SC), seed = 1000 + k;
      for (const flag of [1, 0]) { const M = C.newMatch(ta, tb, recs, scn, { rounds: R_, free: true }); if (!flag) M.teams[0].info.comp = false; const w = C.playMatch(M, 'recluta', 'recluta', C.rng(seed)); const v = w === 0 ? 1 : w < 0 ? 0.5 : 0; if (flag) on += v; else off += v; } n++; }
    OUTJ.D[R_ + ' round'] = { coppie: n, squadraCompletaConBonus: +(100 * on / n).toFixed(1), senzaBonus: +(100 * off / n).toFixed(1), effetto: +(100 * (on - off) / n).toFixed(1), bonus: '+1 Energia iniziale e Scudo iniziale 8' }; log('D', R_, JSON.stringify(OUTJ.D[R_ + ' round'])); }
}
if (BL.includes('F')) { /* durata/KO/stalli con CPU (Agente vs Agente, Stratega vs Agente), squadre di costo pieno, 4 vs 6 round */
  OUTJ.F = {}; const N = Math.round(300 * SCALE), full = TEAMS.filter((t) => cost(t) >= 12);
  for (const [la, lb] of [['agente', 'agente'], ['stratega', 'agente']]) for (const R_ of [4, 6]) { const T = T0(); for (let k = 0; k < N; k++) game(la, lb, pick(full), pick(full), pick(SC), { rounds: R_, free: true }, T); OUTJ.F[la + ' vs ' + lb + ' · ' + R_ + ' round'] = fin(T); const f = fin(T); log('F', la, lb, R_, 'r/d', f.roundPerDuello, 'KO', f.koPct, 'punti', f.puntiPct, 'stalli', f.stalliPct, 'ter3', f.terneIdenticheCpuPct, 'ms', f.msPartita); }
}
require('fs').writeFileSync(OUT, JSON.stringify(OUTJ, null, 1)); log('scritto', OUT);
