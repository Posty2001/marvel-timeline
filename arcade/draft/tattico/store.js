/* Scontro tattico 4.x — archivio versionato (G1.7). Chiave PROPRIA `tva-draft-tattico-v4`: non legge, non riscrive e non sostituisce
 * `tva-draft-save-v1/v2`, `tva-draft-tactical-v1` né `tva-draft-career-v1` (progressi della modalità Classica e del Tattico G1.2 intatti). */
(function (root) {
'use strict';
const KEY = 'tva-draft-tattico-v4', V = 1, RULES = 4, SC = ['asgard', 'wakanda', 'quantum', 'battleworld'], LV = ['recluta', 'agente', 'stratega'], HMAX = 50, ID = /^[a-z0-9][a-z0-9-]{0,47}$/;
const isInt = (n, a, b) => Number.isInteger(n) && n >= a && n <= (b == null ? 1e9 : b);
const ids = (a, n) => Array.isArray(a) && a.length === n && a.every((x) => typeof x === 'string' && ID.test(x)) && new Set(a).size === n;
const day = (d) => (d || new Date()).toISOString().slice(0, 10);
const empty = () => ({ v: V, rules: RULES, stats: { played: 0, won: 0, lost: 0, draw: 0, duels: 0, ko: 0, streak: 0, best: 0, f: {}, s: {}, cups: 0, champ: 0 }, hist: [], cup: null, last: null });
const pair = (p) => Array.isArray(p) && p.length === 2 && isInt(p[0], 0) && isInt(p[1], 0) && p[1] <= p[0];
function valid(o) {
  if (!o || typeof o !== 'object' || o.v !== V || o.rules !== RULES) return false;
  const s = o.stats; if (!s || typeof s !== 'object') return false;
  for (const k of ['played', 'won', 'lost', 'draw', 'duels', 'ko', 'streak', 'best', 'cups', 'champ']) if (!isInt(s[k], 0)) return false;
  if (s.won + s.lost + s.draw !== s.played) return false;
  if (!s.f || typeof s.f !== 'object' || Object.keys(s.f).length > 130 || !Object.keys(s.f).every((k) => ID.test(k) && pair(s.f[k]))) return false;
  if (!s.s || typeof s.s !== 'object' || !Object.keys(s.s).every((k) => SC.includes(k) && pair(s.s[k]))) return false;
  if (!Array.isArray(o.hist) || o.hist.length > HMAX) return false;
  if (!o.hist.every((h) => h && /^\d{4}-\d{2}-\d{2}$/.test(h.t) && [1, 0, -1].includes(h.w) && SC.includes(h.scn) && LV.includes(h.lvl) && ids(h.team, 3) && ids(h.cpu, 3) && (h.kind === 'match' || h.kind === 'cup'))) return false;
  if (o.cup !== null) { const c = o.cup; if (!c || !isInt(c.n, 0, 2) || !Array.isArray(c.res) || c.res.length !== c.n || !c.res.every((x) => x === 1) || !ids(c.team, 3) || !SC.includes(c.scn) || !LV.includes(c.lvl) || !isInt(c.seed, 0, 2147483647)) return false; }
  if (o.last !== null) { const l = o.last; if (!l || !Array.isArray(l.team) || l.team.length > 3 || !l.team.every((x) => typeof x === 'string' && ID.test(x)) || !SC.includes(l.scn) || !LV.includes(l.lvl) || !['standard', 'assistita', 'rapida'].includes(l.mode) || !l.opt || typeof l.opt.free !== 'boolean' || !['persist', 'reset'].includes(l.opt.en) || ![4, 6].includes(l.opt.rounds)) return false; }
  return true;
}
/* G1.8: una Coppa / ultima squadra con ID sconosciuti (roster cambiato, dati manomessi) supera la forma ma romperebbe la squadra: si scarta SOLO quella parte,
 * statistiche e storico restano; l'originale è conservato una sola volta in `…-corrupt`. `known` = Set, array o funzione id→bool (opzionale). */
const knows = (known) => (!known ? () => true : typeof known === 'function' ? known : Array.isArray(known) ? ((s) => (i) => s.has(i))(new Set(known)) : (i) => known.has(i));
function repair(o, known) {
  const k = knows(known), fixes = [];
  if (o.cup && !o.cup.team.every(k)) { o.cup = null; fixes.push('cup'); }
  if (o.last && o.last.team.some((i) => !k(i))) { o.last.team = o.last.team.filter(k); fixes.push('last'); }
  return fixes;
}
/* lettura sicura: mai perdere dati. Corrotto → copia dell'originale in `…-corrupt` (una sola volta) e archivio vuoto; versione futura → sola lettura. */
function load(st, known) {
  let raw = null; try { raw = st.getItem(KEY); } catch (e) { return { data: empty(), state: 'nostorage', fixes: [] }; }
  if (raw == null) return { data: empty(), state: 'new', fixes: [] };
  let o = null; try { o = JSON.parse(raw); } catch (e) { o = null; }
  if (o && o.v === V && o.rules === RULES && valid(o)) {
    const fixes = repair(o, known);
    if (fixes.length) { try { if (st.getItem(KEY + '-corrupt') == null) st.setItem(KEY + '-corrupt', raw.slice(0, 200000)); } catch (e) { /* quota */ } }
    return { data: o, state: 'ok', fixes };
  }
  if (o && typeof o === 'object' && (o.rules > RULES || o.v > V)) return { data: empty(), state: 'future', fixes: [] };
  try { if (st.getItem(KEY + '-corrupt') == null) st.setItem(KEY + '-corrupt', raw.slice(0, 200000)); } catch (e) { /* quota */ }
  return { data: empty(), state: 'corrupt', fixes: [] };
}
function save(st, o, state) { if (state === 'future' || state === 'nostorage') return false; if (!valid(o)) return false; try { st.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }
const bump = (m, k, w) => { const p = m[k] || [0, 0]; m[k] = [p[0] + 1, p[1] + (w ? 1 : 0)]; };
/* registra un esito (puro: ritorna un nuovo oggetto) */
function record(o, r) {
  const n = JSON.parse(JSON.stringify(o)), s = n.stats; const w = r.w;
  s.played++; if (w === 1) { s.won++; s.streak++; s.best = Math.max(s.best, s.streak); } else { s.streak = 0; if (w === -1) s.lost++; else s.draw++; }
  s.duels += r.duels || 0; s.ko += r.ko || 0; r.team.forEach((i) => bump(s.f, i, w === 1)); bump(s.s, r.scn, w === 1);
  n.hist.unshift({ t: r.t || day(), w, scn: r.scn, lvl: r.lvl, team: r.team.slice(), cpu: r.cpu.slice(), kind: r.kind || 'match' }); if (n.hist.length > HMAX) n.hist.length = HMAX;
  return n;
}
/* Coppa tattica: 3 incontri consecutivi (scenari a rotazione), si prosegue solo vincendo; stato riprendibile */
function cupNew(team, scn, lvl, seed) { return { n: 0, res: [], team: team.slice(), scn, lvl, seed: seed >>> 0 & 2147483647 }; }
function cupScn(c) { return SC[(SC.indexOf(c.scn) + c.n) % 4]; }
function cupStep(o, w) { const n = JSON.parse(JSON.stringify(o)), c = n.cup; if (!c) return { o: n, done: false }; if (w !== 1) { n.cup = null; n.stats.cups++; return { o: n, done: true, champion: false }; } if (c.n === 2) { n.cup = null; n.stats.cups++; n.stats.champ++; return { o: n, done: true, champion: true }; } c.res.push(1); c.n++; return { o: n, done: false }; }

/* ===== G1.8 — partita in corso (chiave separata: un guasto qui non tocca statistiche, storico e Coppa) ===== */
const MPKEY = KEY + '-mp', MPV = 1, GM = ['libero', 'draft', 'coppa'], STAGES = ['recruit', 'order', 'duel', 'between'], MODES = ['standard', 'assistita', 'rapida'];
const fin = (x) => typeof x === 'number' && Number.isFinite(x);
function validM(M, k) {
  if (!M || typeof M !== 'object' || typeof M.rules !== 'string' || !/^4\./.test(M.rules) || !SC.includes(M.scn) || !M.opt || ![4, 6].includes(M.opt.rounds)) return false;
  if (typeof M.over !== 'boolean' || ![-1, 0, 1].includes(M.winner) || !Array.isArray(M.teams) || M.teams.length !== 2) return false;
  for (const T of M.teams) {
    if (!T || !ids(T.ids, 3) || !T.ids.every(k) || !Array.isArray(T.fs) || T.fs.length !== 3 || !isInt(T.cur, 0, 2)) return false;
    for (let i = 0; i < 3; i++) { const f = T.fs[i]; if (!f || f.id !== T.ids[i] || !fin(f.pv) || !fin(f.pvMax) || f.pvMax <= 0 || f.pv > f.pvMax + 1 || !fin(f.en) || !fin(f.uses) || !f.st || typeof f.st !== 'object' || !fin(f.shield)) return false; }
  }
  if (M.duel !== null && (typeof M.duel !== 'object' || !isInt(M.duel.round, 0, 8) || typeof M.duel.done !== 'boolean')) return false;
  /* G1.9: validazione profonda (valori numerici nei limiti, stati noti, coerenza di esito e squadre) */
  if (!isInt(M.n, 0, 40) || !Array.isArray(M.log) || M.log.length > 2000) return false;
  const ALIVE = (T) => T.fs.filter((f) => f.pv > 0 && !f.out).length;
  for (const T of M.teams) {
    for (const f of T.fs) {
      if (f.pv < -400 || f.pv > f.pvMax || f.pvMax > 400 || f.en < 0 || f.en > 12 || !isInt(f.uses, 0, 9) || f.shield < 0 || f.shield > 400) return false;
      if (f.out !== undefined && typeof f.out !== 'boolean') return false;
      for (const k of Object.keys(f.st)) if (!STNAMES.includes(k) || !isInt(f.st[k], 0, 9)) return false;
      if (f.stat && (typeof f.stat !== 'object' || Object.values(f.stat).some((x) => !fin(x) || x < 0))) return false;
    }
  }
  const a0 = ALIVE(M.teams[0]), a1 = ALIVE(M.teams[1]);
  if (M.over) { if (a0 > 0 && a1 > 0) return false; if (M.winner === 0 && !(a0 > 0 && a1 === 0)) return false; if (M.winner === 1 && !(a1 > 0 && a0 === 0)) return false; if (M.winner === -1 && !(a0 === 0 && a1 === 0)) return false; }
  else if (a0 === 0 || a1 === 0) return false;
  return true;
}
const STNAMES = ['stordito', 'esposto', 'rallentato', 'sigillato', 'furia', 'ardente', 'indebolito'];
/* impronta di integrità (FNV-1a su stringa canonica): scarta file troncati o modificati a mano */
function ck(o) { const j = JSON.stringify([o.cfg, o.rng, o.stage, o.M || null, o.rec || null, o.res || null]); let h = 2166136261; for (let i = 0; i < j.length; i++) { h ^= j.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16); }
/* revisioni future: un salvataggio di una versione più recente NON è corrotto e non va toccato */
const REVMAX = [4, 1];
function mpFuture(o) {
  if (!o || typeof o !== 'object') return false;
  if (typeof o.v === 'number' && o.v > MPV) return true;
  if (typeof o.rules === 'string' && parseInt(o.rules, 10) > 4) return true;
  if (typeof o.rev === 'string') { const m = /^(\d+)\.(\d+)/.exec(o.rev); if (m && (+m[1] > REVMAX[0] || (+m[1] === REVMAX[0] && +m[2] > REVMAX[1]))) return true; }
  return false;
}
function validMp(o, known) {
  const k = knows(known);
  if (o && typeof o === 'object' && o.ck !== undefined && o.ck !== ck(o)) return false;
  if (!o || typeof o !== 'object' || o.v !== MPV || o.rules !== RULES || !GM.includes(o.gm) || !STAGES.includes(o.stage) || typeof o.t !== 'string') return false;
  const c = o.cfg; if (!c || typeof c !== 'object' || !SC.includes(c.scn) || !LV.includes(c.lvl) || !MODES.includes(c.mode) || !c.opt || typeof c.opt.free !== 'boolean' || !['persist', 'reset'].includes(c.opt.en) || ![4, 6].includes(c.opt.rounds)) return false;
  const part = (a) => Array.isArray(a) && a.length <= 3 && a.every((x) => typeof x === 'string' && ID.test(x) && k(x)) && new Set(a).size === a.length;
  if (o.stage === 'recruit' ? !(part(c.team) && part(c.cpuIds)) : !(ids(c.team, 3) && c.team.every(k) && ids(c.cpuIds, 3) && c.cpuIds.every(k))) return false;
  if (typeof c.cup !== 'boolean' || !isInt(c.duels, 0, 9) || !Array.isArray(c.kinds) || c.kinds.length > 9 || !c.kinds.every((x) => x === 'ko' || x === 'punti')) return false;
  if (!o.rng || !isInt(o.rng.seed, 0, 4294967295) || !isInt(o.rng.n, 0, 5000000)) return false;
  if (!Array.isArray(o.log) || o.log.length > 120 || !o.log.every((l) => l && typeof l.text === 'string' && l.text.length < 400 && [0, 1, 2].includes(l.s))) return false;
  if (o.stage === 'recruit') { const R = o.rec; return !!R && typeof R === 'object' && isInt(R.seed, 0, 4294967295) && isInt(R.rn, 0, 5000000) && LV.includes(R.lvl) && isInt(R.turn, 0, 6) && isInt(R.minc, 0, 20)
    && [R.market, R.pool, R.me, R.cpu, R.exp].every((a) => Array.isArray(a) && a.length <= 130 && a.every((x) => typeof x === 'string' && k(x))) && R.me.length <= 3 && R.cpu.length <= 3 && R.market.length <= 8
    && Array.isArray(R.b) && R.b.length === 2 && R.b.every((x) => isInt(x, 0, 13)) && Array.isArray(R.hist) && R.hist.length <= 6; }
  if (o.stage === 'order') return true;
  if (!Array.isArray(c.cpuOrd) || !ids(c.cpuOrd, 3) || !c.cpuOrd.every(k) || !Array.isArray(c.order) || c.order.length !== 3) return false;
  if (!validM(o.M, k)) return false;
  const sameSet = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
  if (!sameSet(o.M.teams[0].ids, c.team) || !sameSet(o.M.teams[1].ids, c.cpuIds) || [...c.order].sort().join() !== '0,1,2' || !sameSet(c.cpuOrd, c.cpuIds)) return false;
  if (o.M.opt.rounds !== c.opt.rounds) return false;
  if (o.stage === 'duel' && (!o.M.duel || o.M.duel.round < 1 || o.M.duel.round > o.M.opt.rounds || o.M.teams.some((T) => !(T.fs[T.cur].pv > 0) || T.fs[T.cur].out))) return false;
  if (o.stage === 'between') return !!o.res && typeof o.res === 'object' && [-1, 0, 1].includes(o.res.winner) && typeof o.res.ko === 'boolean';
  return !!o.M.duel && !o.M.duel.done && !o.M.over;
}
/* stati: none · ok · corrupt (originale conservato in `…-mp-corrupt`, mai cancellato in silenzio) · nostorage */
function mpLoad(st, known) {
  let raw = null; try { raw = st.getItem(MPKEY); } catch (e) { return { mp: null, state: 'nostorage' }; }
  if (raw == null) return { mp: null, state: 'none' };
  let o = null; try { o = JSON.parse(raw); } catch (e) { o = null; }
  if (mpFuture(o)) return { mp: null, state: 'future', rev: o.rev || null }; /* mai spostato, mai cancellato */
  if (o && validMp(o, known)) return { mp: o, state: 'ok' };
  let kept = true; try { if (st.getItem(MPKEY + '-corrupt') == null) st.setItem(MPKEY + '-corrupt', raw.slice(0, 200000)); st.removeItem(MPKEY); } catch (e) { kept = false; }
  return { mp: null, state: 'corrupt', kept };
}
/* mpWhy: motivo dell'ultimo rifiuto (nostorage | future | invalid | size | quota) — mai un fallimento silenzioso */
let mpWhy = null;
function existingFuture(st) { try { const r = st.getItem(MPKEY); if (r == null) return false; return mpFuture(JSON.parse(r)); } catch (e) { return false; } }
function mpSave(st, o, known) {
  mpWhy = null;
  if (existingFuture(st)) { mpWhy = 'future'; return false; }
  o.ck = ck(o);
  if (!validMp(o, known)) { mpWhy = 'invalid'; return false; }
  try { const j = JSON.stringify(o); if (j.length > 400000) { mpWhy = 'size'; return false; } st.setItem(MPKEY, j); if (st.getItem(MPKEY) !== j) { mpWhy = 'quota'; return false; } return true; } catch (e) { mpWhy = 'quota'; return false; }
}
function mpClear(st) { if (existingFuture(st)) { mpWhy = 'future'; return false; } try { st.removeItem(MPKEY); return true; } catch (e) { return false; } }
/* eliminazione ESPLICITA di un salvataggio futuro (scelta dell'utente): conserva prima una copia */
function mpForceClear(st) { try { const r = st.getItem(MPKEY); if (r != null) st.setItem(MPKEY + '-future-bak', r.slice(0, 200000)); st.removeItem(MPKEY); return true; } catch (e) { return false; } }
/* registro degli esiti già registrati (anti-doppia registrazione): ultimi 40 identificativi di partita, chiave separata dall'archivio */
const DONEKEY = KEY + '-done';
function doneList(st) { try { const a = JSON.parse(st.getItem(DONEKEY) || '[]'); return Array.isArray(a) ? a.filter((x) => typeof x === 'string').slice(-40) : []; } catch (e) { return []; } }
function doneHas(st, rid) { return doneList(st).includes(rid); }
function doneAdd(st, rid) { try { const a = doneList(st); if (!a.includes(rid)) a.push(rid); st.setItem(DONEKEY, JSON.stringify(a.slice(-40))); return st.getItem(DONEKEY) != null; } catch (e) { return false; } }
const api = { DONEKEY, doneHas, doneAdd, KEY, MPKEY, V, RULES, SC, LV, empty, valid, load, save, record, cupNew, cupScn, cupStep, day, repair, mpLoad, mpSave, mpClear, mpForceClear, validMp, mpFuture, ck, why: () => mpWhy };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TvaTattico4Store = api;
})(typeof self !== 'undefined' ? self : this);
