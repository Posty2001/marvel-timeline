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
/* lettura sicura: mai perdere dati. Corrotto → copia dell'originale in `…-corrupt` (una sola volta) e archivio vuoto; versione futura → sola lettura. */
function load(st) {
  let raw = null; try { raw = st.getItem(KEY); } catch (e) { return { data: empty(), state: 'nostorage' }; }
  if (raw == null) return { data: empty(), state: 'new' };
  let o = null; try { o = JSON.parse(raw); } catch (e) { o = null; }
  if (o && o.v === V && o.rules === RULES && valid(o)) return { data: o, state: 'ok' };
  if (o && typeof o === 'object' && (o.rules > RULES || o.v > V)) return { data: empty(), state: 'future' };
  try { if (st.getItem(KEY + '-corrupt') == null) st.setItem(KEY + '-corrupt', raw.slice(0, 200000)); } catch (e) { /* quota */ }
  return { data: empty(), state: 'corrupt' };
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
const api = { KEY, V, RULES, SC, LV, empty, valid, load, save, record, cupNew, cupScn, cupStep, day };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TvaTattico4Store = api;
})(typeof self !== 'undefined' ? self : this);
