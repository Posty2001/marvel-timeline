/* Draft tattico (G1.8) — reclutamento strategico ALTERNATO con offerte, budget e scadenza + Simulatore.
 * Modulo PURO (nessun DOM, nessun accesso al salvataggio): stato = JSON clonabile, casualità derivata da (seed, contatore) così che la ripresa dopo
 * la chiusura dell'app dia le stesse scelte. Il motore di combattimento (combat.js 4.1.0) resta invariato: qui lo si usa soltanto.
 * Regole: 6 scelte a serpente (tu · CPU · CPU · tu · tu · CPU), budget 13 a testa, un combattente reclutato esce dal mercato per tutti.
 * Mercato di 8 offerte visibili a entrambi: dopo ogni scelta la più vecchia offerta rimasta SCADE (torna in fondo al mazzo) e il mercato si riempie.
 * Vincoli: dopo ogni scelta deve restare almeno il costo minimo per gli slot ancora vuoti; niente due versioni dello stesso personaggio nella stessa squadra. */
(function (root) {
'use strict';
const SEQ = [0, 1, 1, 0, 0, 1], MARKET = 8, SLOTS = 3;
const clone = (o) => JSON.parse(JSON.stringify(o));
/* casualità senza stato nascosto: mulberry32 su (seed, indice) */
function rr(R) { let t = ((R.seed >>> 0) + Math.imul(++R.rn, 0x9e3779b1)) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function create(C) {
  const costOf = (recs, id) => C.costOf(recs[id]);
  const minCost = (ids, recs) => ids.reduce((m, i) => Math.min(m, costOf(recs, i)), 99);
  const picksOf = (R, side) => (side === 0 ? R.me : R.cpu);
  /* motivo per cui `id` NON si può reclutare adesso per `side` ('' = si può) */
  function why(R, recs, side, id) {
    if (R.market.indexOf(id) < 0) return 'non è più in offerta';
    const mine = picksOf(R, side); if (mine.length >= SLOTS) return 'squadra completa';
    if (mine.some((p) => C.sameChar(recs[p], recs[id]))) return 'stesso personaggio di un tuo reclutato';
    const left = SLOTS - mine.length - 1, c = costOf(recs, id);
    if (c > R.b[side] - R.minc * left) return left > 0 ? 'budget: devi lasciare almeno ' + (R.minc * left) + ' per gli slot restanti' : 'costo ' + c + ' oltre il budget residuo ' + R.b[side];
    return '';
  }
  const options = (R, recs, side) => R.market.filter((id) => !why(R, recs, side, id));
  /* garantisce che chi muove abbia almeno una scelta valida (altrimenti il draft si bloccherebbe) */
  function ensure(R, recs) {
    if (R.turn >= SEQ.length) return;
    const side = SEQ[R.turn];
    if (options(R, recs, side).length) return;
    const k = R.pool.findIndex((id) => { const keep = R.market; R.market = keep.concat([id]); const ok = !why(R, recs, side, id); R.market = keep; return ok; });
    if (k < 0) throw new Error('nessuna offerta valida per il lato ' + side);
    const add = R.pool.splice(k, 1)[0]; const out = R.market.pop(); R.pool.push(out); R.market.push(add);
  }
  function fill(R) { while (R.market.length < MARKET && R.pool.length) R.market.push(R.pool.shift()); }
  /* nuovo draft: mazzo mescolato dal seed; il mercato iniziale ha sempre ≥1 offerta economica */
  function start(ids, recs, seed, lvl) {
    const R = { v: 1, seed: seed >>> 0, rn: 0, lvl, turn: 0, b: [C.BUDGET, C.BUDGET], me: [], cpu: [], pool: ids.slice(), market: [], minc: minCost(ids, recs), exp: [], hist: [] };
    for (let i = R.pool.length - 1; i > 0; i--) { const j = Math.floor(rr(R) * (i + 1)); [R.pool[i], R.pool[j]] = [R.pool[j], R.pool[i]]; }
    fill(R); ensure(R, recs); return R;
  }
  /* applica una scelta (puro: ritorna un nuovo stato) */
  function pick(R0, recs, side, id) {
    const R = clone(R0);
    if (R.turn >= SEQ.length) throw new Error('draft concluso');
    if (SEQ[R.turn] !== side) throw new Error('non è il turno del lato ' + side);
    const w = why(R, recs, side, id); if (w) throw new Error('scelta non valida: ' + w);
    const c = costOf(recs, id); picksOf(R, side).push(id); R.b[side] -= c; R.market.splice(R.market.indexOf(id), 1); R.hist.push({ s: side, id, c, n: R.turn + 1 }); R.turn++;
    if (R.turn < SEQ.length) { const out = R.market.shift(); if (out) { R.pool.push(out); R.exp.push(out); } fill(R); ensure(R, recs); }
    return R;
  }
  const done = (R) => R.turn >= SEQ.length;
  const mover = (R) => (done(R) ? -1 : SEQ[R.turn]);
  /* ---------- CPU ---------- */
  const syn = (own, id) => C.SYN.some((s) => s.ids.indexOf(id) >= 0 && own.some((o) => s.ids.indexOf(o) >= 0 && o !== id));
  function rate(R, recs, side, id, lvl) {
    const r = recs[id], own = picksOf(R, side), foe = picksOf(R, 1 - side), c = costOf(recs, id), left = SLOTS - own.length;
    let s = r.power + (syn(own, id) ? 9 : 0) + (own.some((o) => recs[o].ideal === r.ideal) ? 0 : 5);
    const per = R.b[side] / left; if (left > 1 && c > per * 1.6) s -= 6 * (c - per * 1.6);
    if (left === 1) s += 0.3 * c; /* ultimo slot: usa il budget */
    if (lvl !== 'stratega') return s;
    /* Stratega: guarda le scelte PUBBLICHE dell'avversario (resistenze ai suoi tipi di danno) e toglie dal mercato ciò che gli servirebbe */
    const k = C.KIT[id]; foe.forEach((f) => { const fk = C.KIT[f]; if (fk && k && k.res && k.res[fk.atk || 'fisico'] && k.res[fk.atk || 'fisico'] < 1) s += 3; });
    if (!why(R, recs, 1 - side, id)) s += 0.3 * (r.power + (syn(foe, id) ? 9 : 0)) - 0.3 * 55;
    return s;
  }
  function cpuPick(R, recs, lvl, side) {
    const sd = side == null ? mover(R) : side, op = options(R, recs, sd); if (!op.length) throw new Error('nessuna opzione');
    if (lvl === 'recluta') { /* d'istinto: pesa la potenza ma sbaglia spesso, ignora ruoli e sinergie */
      const w = op.map((id) => Math.pow(Math.max(1, recs[id].power), 2)); const tot = w.reduce((a, b) => a + b, 0); let x = rr(R) * tot; for (let i = 0; i < op.length; i++) { x -= w[i]; if (x <= 0) return op[i]; } return op[op.length - 1];
    }
    let best = op[0], bv = -1e9; op.forEach((id) => { const v = rate(R, recs, sd, id, lvl) + (lvl === 'agente' ? rr(R) * 3 : 0); if (v > bv) { bv = v; best = id; } }); return best;
  }
  /* ---------- Simulatore (CPU contro CPU: nessun salvataggio, nessun XP) ---------- */
  function duel(recs, a, b, scn, la, lb, rnd, opt) {
    const oa = C.cpuOrder(a, b, recs, scn, la, rnd).map((i) => a[i]), ob = C.cpuOrder(b, a, recs, scn, lb, rnd).map((i) => b[i]);
    const M = C.newMatch(oa, ob, recs, scn, Object.assign({ free: false, en: 'persist', rounds: 6 }, opt || {})); C.playMatch(M, la, lb, rnd);
    const sm = C.summary(M); return { w: M.winner, dealt: sm.map((T) => T.reduce((q, x) => q + x.dealt, 0)), fl: sm.map((T) => T.map((x) => ({ id: x.id, dealt: x.dealt, kos: x.kos }))) };
  }
  function tally() { return { n: 0, a: 0, b: 0, d: 0, dmgA: 0, dmgB: 0, f: {} }; }
  function add(t, r) { t.n++; if (r.w === 0) t.a++; else if (r.w === 1) t.b++; else t.d++; t.dmgA += r.dealt[0]; t.dmgB += r.dealt[1]; r.fl.forEach((T, s) => T.forEach((x) => { const f = t.f[x.id] || (t.f[x.id] = { s, dealt: 0, kos: 0, g: 0 }); f.dealt += x.dealt; f.kos += x.kos; f.g++; })); }
  return { SEQ, MARKET, SLOTS, start, pick, why, options, done, mover, cpuPick, rate, duel, tally, add, minCost, ensure };
}
const api = { create, SEQ, MARKET, SLOTS, rr };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TvaRecruit = api;
})(typeof self !== 'undefined' ? self : this);
