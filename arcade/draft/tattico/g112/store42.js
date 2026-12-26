/* Scontro tattico 4.2 — archivio versionato (G1.13b). Chiavi PROPRIE `tva-draft-tattico-v42[-mp|-done|-corrupt|-future-bak]`:
 * NON legge, NON riscrive e NON sostituisce `tva-draft-tattico-v4` (Scontro tattico 4.1), `tva-draft-save-v1/v2`, `tva-draft-tactical-v1` né `tva-draft-career-v1`.
 * Contiene: statistiche, storico (50), Coppa in corso, ultima configurazione, partita in corso (ripresa), registro anti-doppia-registrazione.
 * Puro (nessun DOM), testabile in Node. Mai perdere dati: archivio corrotto → copia in `…-corrupt` e archivio nuovo; versione futura → sola lettura, mai toccata. */
(function (root) {
'use strict';
const KEY = 'tva-draft-tattico-v42', V = 1, RULES = '4.2', REV = '4.2.0-g113b2', SC = ['asgard', 'wakanda', 'quantum', 'battleworld'], LV = ['recluta', 'agente', 'stratega'], KINDS = ['match', 'draft', 'cup'], GM = ['libero', 'draft', 'coppa'];
const HMAX = 50, DMAX = 40, ID = /^[a-z0-9][a-z0-9-]{0,47}$/, STNAMES = ['stordito', 'esposto', 'rallentato', 'sigillato', 'furia', 'ardente', 'indebolito'];
const isInt = (n, a, b) => Number.isInteger(n) && n >= a && n <= (b == null ? 1e9 : b);
const fin = (x) => typeof x === 'number' && Number.isFinite(x);
const idList = (a, ns) => Array.isArray(a) && ns.includes(a.length) && a.every((x) => typeof x === 'string' && ID.test(x)) && new Set(a).size === a.length;
const day = (d) => (d || new Date()).toISOString().slice(0, 10);
const empty = () => ({ v: V, rules: RULES, stats: { played: 0, won: 0, lost: 0, draw: 0, duels: 0, ko: 0, streak: 0, best: 0, f: {}, s: {}, cups: 0, champ: 0 }, hist: [], cup: null, last: null, done: [] });
const pair = (p) => Array.isArray(p) && p.length === 2 && isInt(p[0], 0) && isInt(p[1], 0) && p[1] <= p[0];
const clone = (o) => JSON.parse(JSON.stringify(o));
function valid(o) {
  if (!o || typeof o !== 'object' || o.v !== V || o.rules !== RULES) return false;
  const s = o.stats; if (!s || typeof s !== 'object') return false;
  for (const k of ['played', 'won', 'lost', 'draw', 'duels', 'ko', 'streak', 'best', 'cups', 'champ']) if (!isInt(s[k], 0)) return false;
  if (s.won + s.lost + s.draw !== s.played) return false;
  if (!s.f || typeof s.f !== 'object' || Object.keys(s.f).length > 130 || !Object.keys(s.f).every((k) => ID.test(k) && pair(s.f[k]))) return false;
  if (!s.s || typeof s.s !== 'object' || !Object.keys(s.s).every((k) => SC.includes(k) && pair(s.s[k]))) return false;
  if (o.done !== undefined && !(Array.isArray(o.done) && o.done.length <= DMAX && o.done.every((x) => typeof x === 'string' && x.length > 0 && x.length <= 60))) return false;
  if (!Array.isArray(o.hist) || o.hist.length > HMAX) return false;
  if (!o.hist.every((h) => h && /^\d{4}-\d{2}-\d{2}$/.test(h.t) && [1, 0, -1].includes(h.w) && SC.includes(h.scn) && LV.includes(h.lvl) && idList(h.team, [1, 3]) && idList(h.cpu, [1, 3]) && h.team.length === h.cpu.length && KINDS.includes(h.kind))) return false;
  if (o.cup !== null) { const c = o.cup; if (!c || !isInt(c.n, 0, 2) || !Array.isArray(c.res) || c.res.length !== c.n || !c.res.every((x) => x === 1) || !idList(c.team, [3]) || !SC.includes(c.scn) || !LV.includes(c.lvl) || !isInt(c.seed, 0, 2147483647)) return false; }
  if (o.last !== null) { const l = o.last; if (!l || !Array.isArray(l.team) || l.team.length > 3 || !l.team.every((x) => typeof x === 'string' && ID.test(x)) || !SC.includes(l.scn) || !LV.includes(l.lvl) || ![1, 3].includes(l.n) || !GM.includes(l.gm)) return false; }
  return true;
}
const knows = (known) => (!known ? () => true : typeof known === 'function' ? known : Array.isArray(known) ? ((s) => (i) => s.has(i))(new Set(known)) : (i) => known.has(i));
/* una Coppa / ultima squadra con ID sconosciuti (roster cambiato, dati manomessi) si scarta SOLO quella parte: statistiche e storico restano */
function repair(o, known) {
  const k = knows(known), fixes = [];
  if (o.cup && !o.cup.team.every(k)) { o.cup = null; fixes.push('cup'); }
  if (o.last && o.last.team.some((i) => !k(i))) { o.last.team = o.last.team.filter(k); fixes.push('last'); }
  return fixes;
}
/* copia di sicurezza INTEGRALE (mai troncata) in uno dei 3 slot `base`, `base-2`, `base-3`: stesso contenuto = già conservato, slot occupato da altro = si passa al successivo.
 * Ritorna true SOLO se la copia esiste e coincide con l'originale: se è false, chi chiama NON deve cancellare né sovrascrivere l'originale. */
const SLOTS = ['', '-2', '-3'];
function preserve(st, base, raw) { try { for (const sl of SLOTS) { const k = base + sl, cur = st.getItem(k); if (cur === raw) return true; if (cur == null) { st.setItem(k, raw); return st.getItem(k) === raw; } } } catch (e) { /* quota: la copia non c'è */ } return false; }
function legacyDone(st) { try { const a = JSON.parse(st.getItem(DONEKEY) || '[]'); return Array.isArray(a) ? a.filter((x) => typeof x === 'string') : []; } catch (e) { return []; } }
function load(st, known) {
  let raw = null; try { raw = st.getItem(KEY); } catch (e) { return { data: empty(), state: 'nostorage', fixes: [] }; }
  if (raw == null) { const d = empty(); d.done = legacyDone(st).slice(-DMAX); return { data: d, state: 'new', fixes: [] }; }
  let o = null; try { o = JSON.parse(raw); } catch (e) { o = null; }
  if (o && o.v === V && o.rules === RULES && valid(o)) {
    const fixes = repair(o, known); o.done = Array.from(new Set((o.done || []).concat(legacyDone(st)))).slice(-DMAX);
    /* se la parte scartata non si riesce a conservare, l'archivio NON viene più riscritto (stato `protected`) */
    if (fixes.length && !preserve(st, KEY + '-corrupt', raw)) return { data: o, state: 'protected', fixes, why: 'repair' };
    return { data: o, state: 'ok', fixes };
  }
  if (o && typeof o === 'object' && (o.v > V || parseFloat(o.rules) > 4.2)) return { data: empty(), state: 'future', fixes: [] };
  if (!preserve(st, KEY + '-corrupt', raw)) return { data: empty(), state: 'protected', fixes: [], why: 'corrupt' };
  const d = empty(); d.done = legacyDone(st).slice(-DMAX); return { data: d, state: 'corrupt', fixes: [] };
}
function save(st, o, state) { if (state === 'future' || state === 'nostorage' || state === 'protected') return false; if (!valid(o)) return false; try { const j = JSON.stringify(o); st.setItem(KEY, j); return st.getItem(KEY) === j; } catch (e) { return false; } }
const bump = (m, k, w) => { const p = m[k] || [0, 0]; m[k] = [p[0] + 1, p[1] + (w ? 1 : 0)]; };
/* registra un esito (puro: ritorna un NUOVO oggetto) */
function record(o, r) {
  const n = clone(o), s = n.stats, w = r.w;
  s.played++; if (w === 1) { s.won++; s.streak++; s.best = Math.max(s.best, s.streak); } else { s.streak = 0; if (w === -1) s.lost++; else s.draw++; }
  s.duels += r.duels || 0; s.ko += r.ko || 0; r.team.forEach((i) => bump(s.f, i, w === 1)); bump(s.s, r.scn, w === 1);
  n.hist.unshift({ t: r.t || day(), w, scn: r.scn, lvl: r.lvl, team: r.team.slice(), cpu: r.cpu.slice(), kind: r.kind || 'match' }); if (n.hist.length > HMAX) n.hist.length = HMAX;
  return n;
}
/* Coppa Battleworld: 3 incontri consecutivi (scenari a rotazione), si prosegue solo vincendo; stato riprendibile */
function cupNew(team, scn, lvl, seed) { return { n: 0, res: [], team: team.slice(), scn, lvl, seed: (seed >>> 0) & 2147483647 }; }
function cupScn(c) { return SC[(SC.indexOf(c.scn) + c.n) % 4]; }
function cupStep(o, w) {
  const n = clone(o), c = n.cup; if (!c) return { o: n, done: false };
  if (w !== 1) { n.cup = null; n.stats.cups++; return { o: n, done: true, champion: false }; }
  if (c.n === 2) { n.cup = null; n.stats.cups++; n.stats.champ++; return { o: n, done: true, champion: true }; }
  c.res.push(1); c.n++; return { o: n, done: false, champion: false };
}

/* ===== partita in corso (chiave separata: un guasto qui non tocca statistiche, storico e Coppa) ===== */
const MPKEY = KEY + '-mp', MPV = 1, STAGES = ['recruit', 'order', 'duel'];
function validM(M, k) {
  if (!M || typeof M !== 'object' || typeof M.rules !== 'string' || !/^4\.2/.test(M.rules) || !SC.includes(M.scn) || !M.opt || ![4, 6].includes(M.opt.rounds)) return false;
  if (typeof M.over !== 'boolean' || ![-1, 0, 1].includes(M.winner) || !Array.isArray(M.teams) || M.teams.length !== 2 || !isInt(M.n, 0, 40)) return false;
  if (M.teams[0].ids.length !== M.teams[1].ids.length) return false;
  for (const T of M.teams) {
    if (!T || !idList(T.ids, [1, 3]) || !T.ids.every(k) || !Array.isArray(T.fs) || T.fs.length !== T.ids.length || !isInt(T.cur, 0, T.ids.length - 1)) return false;
    for (let i = 0; i < T.fs.length; i++) {
      const f = T.fs[i]; if (!f || f.id !== T.ids[i] || !fin(f.pv) || !fin(f.pvMax) || f.pvMax <= 0 || f.pvMax > 400 || f.pv > f.pvMax + 1 || f.pv < -400 || !fin(f.en) || f.en < 0 || f.en > 12 || !fin(f.shield) || f.shield < 0 || f.shield > 400 || !f.st || typeof f.st !== 'object') return false;
      if (f.out !== undefined && typeof f.out !== 'boolean') return false;
      for (const s of Object.keys(f.st)) if (!STNAMES.includes(s) || !isInt(f.st[s], 0, 9)) return false;
      if (f.stat && (typeof f.stat !== 'object' || Object.values(f.stat).some((x) => !fin(x) || x < 0))) return false;
    }
  }
  if (M.duel !== null && (typeof M.duel !== 'object' || !isInt(M.duel.round, 0, 9) || typeof M.duel.done !== 'boolean')) return false;
  const ALIVE = (T) => T.fs.filter((f) => f.pv > 0 && !f.out).length, a0 = ALIVE(M.teams[0]), a1 = ALIVE(M.teams[1]);
  if (M.over) { if (a0 > 0 && a1 > 0) return false; if (M.winner === 0 && !(a0 > 0 && a1 === 0)) return false; if (M.winner === 1 && !(a1 > 0 && a0 === 0)) return false; if (M.winner === -1 && !(a0 === 0 && a1 === 0)) return false; }
  else if (a0 === 0 || a1 === 0) return false;
  return true;
}
/* impronta di integrità (FNV-1a su stringa canonica) dell'INTERO contenuto: partita, registro dei round compreso. I salvataggi della G1.13b (solo lunghezza del registro) restano leggibili. */
const fnv = (j) => { let h = 2166136261; for (let i = 0; i < j.length; i++) { h ^= j.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16); };
const ckLegacy = (o) => fnv(JSON.stringify([o.gm, o.cfg, o.rng, o.stage, o.sel, o.foe, o.M || null, o.rec || null, (o.log || []).length]));
const ck = (o) => '2-' + fnv(JSON.stringify([o.gm, o.cfg, o.rng, o.stage, o.sel, o.foe, o.M || null, o.rec || null, o.log || []]));
/* forma e coerenza del registro dei round (non solo il numero): ogni voce è ben formata, l'ordine è crescente e non supera i duelli giocati */
const evOk = (e) => !!e && typeof e === 'object' && !Array.isArray(e) && typeof e.t === 'string' && e.t.length > 0 && e.t.length <= 20 && (e.s === undefined || e.s === -1 || e.s === 0 || e.s === 1);
function logOk(o) {
  const L = o.log; let pdn = -1, prn = -1;
  for (const l of L) {
    if (!l || typeof l !== 'object' || !isInt(l.dn, 0, 40) || !isInt(l.rn, 0, 9) || !Array.isArray(l.ev) || l.ev.length >= 400 || !l.ev.every(evOk)) return false;
    if (!Array.isArray(l.names) || l.names.length !== 2 || !l.names.every((x) => typeof x === 'string' && x.length <= 80)) return false;
    if (!Array.isArray(l.mm) || l.mm.length !== 2 || !l.mm.every((x) => typeof x === 'string' && x.length <= 60)) return false;
    if (l.scn !== undefined && !SC.includes(l.scn)) return false;
    if (l.dn < pdn || (l.dn === pdn && l.rn <= prn)) return false;
    pdn = l.dn; prn = l.rn;
  }
  if (o.stage === 'duel' && o.M && L.length && pdn > o.M.n) return false;
  return true;
}
function mpFuture(o) {
  if (!o || typeof o !== 'object') return false;
  if (typeof o.v === 'number' && o.v > MPV) return true;
  if (typeof o.rules === 'string' && parseFloat(o.rules) > 4.2) return true;
  if (typeof o.rev === 'string') { const m = /^(\d+)\.(\d+)\.(\d+)/.exec(o.rev), c = /^(\d+)\.(\d+)\.(\d+)/.exec(REV); if (m && c && (+m[1] > +c[1] || (+m[1] === +c[1] && +m[2] > +c[2]))) return true; }
  return false;
}
function validMp(o, known) {
  const k = knows(known);
  if (!o || typeof o !== 'object' || o.v !== MPV || o.rules !== RULES || !GM.includes(o.gm) || !STAGES.includes(o.stage) || typeof o.t !== 'string') return false;
  if (typeof o.ck !== 'string' || (o.ck !== ck(o) && o.ck !== ckLegacy(o))) return false;
  const c = o.cfg; if (!c || typeof c !== 'object' || !SC.includes(c.scn) || !LV.includes(c.lvl) || ![1, 3].includes(c.n) || typeof c.rid !== 'string' || c.rid.length > 40 || !isInt(c.cupN, 0, 2) || typeof c.fast !== 'boolean') return false;
  if (!o.rng || !isInt(o.rng.seed, 0, 4294967295) || !isInt(o.rng.n, 0, 5000000)) return false;
  const part = (a) => Array.isArray(a) && a.length <= 3 && a.every((x) => typeof x === 'string' && ID.test(x) && k(x)) && new Set(a).size === a.length;
  if (!part(o.sel) || !part(o.foe)) return false;
  if (!Array.isArray(o.log) || o.log.length > 120 || !logOk(o)) return false;
  if (o.stage === 'recruit') {
    if (o.gm !== 'draft') return false; const R = o.rec;
    return !!R && typeof R === 'object' && isInt(R.seed, 0, 4294967295) && isInt(R.rn, 0, 5000000) && LV.includes(R.lvl) && isInt(R.turn, 0, 6) && isInt(R.minc, 0, 20)
      && [R.market, R.pool, R.me, R.cpu, R.exp].every((a) => Array.isArray(a) && a.length <= 130 && a.every((x) => typeof x === 'string' && k(x))) && R.me.length <= 3 && R.cpu.length <= 3 && R.market.length <= 8
      && Array.isArray(R.b) && R.b.length === 2 && R.b.every((x) => isInt(x, 0, 13)) && Array.isArray(R.hist) && R.hist.length <= 6;
  }
  if (!idList(o.sel, [c.n]) || !idList(o.foe, [c.n])) return false;
  if (o.stage === 'order') return true;
  if (!validM(o.M, k)) return false;
  const sameSet = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
  return sameSet(o.M.teams[0].ids, o.sel) && sameSet(o.M.teams[1].ids, o.foe);
}
/* stati: none · ok · future (mai toccato) · corrupt (originale conservato in `…-mp-corrupt`) · nostorage */
function mpLoad(st, known) {
  let raw = null; try { raw = st.getItem(MPKEY); } catch (e) { return { mp: null, state: 'nostorage' }; }
  if (raw == null) return { mp: null, state: 'none' };
  let o = null; try { o = JSON.parse(raw); } catch (e) { o = null; }
  if (mpFuture(o)) return { mp: null, state: 'future', rev: o.rev || null };
  if (o && validMp(o, known)) return { mp: o, state: 'ok' };
  /* l'originale si cancella SOLO dopo che la copia integrale esiste davvero; se la copia fallisce resta dov'è e non viene più sovrascritto */
  let kept = preserve(st, MPKEY + '-corrupt', raw); if (kept) { try { st.removeItem(MPKEY); } catch (e) { /* resta: mpSave lo conserverà prima di scrivere */ } }
  return { mp: null, state: 'corrupt', kept };
}
let mpWhy = null; /* motivo dell'ultimo rifiuto: nostorage | future | invalid | size | quota — mai un fallimento silenzioso */
function existingFuture(st) { try { const r = st.getItem(MPKEY); return r != null && mpFuture(JSON.parse(r)); } catch (e) { return false; } }
function mpSave(st, o, known) {
  mpWhy = null; if (existingFuture(st)) { mpWhy = 'future'; return false; }
  /* un salvataggio esistente ma illeggibile/non valido non viene mai sovrascritto senza una copia integrale */
  let ex = null; try { ex = st.getItem(MPKEY); } catch (e) { ex = null; }
  if (ex != null) { let eo = null; try { eo = JSON.parse(ex); } catch (e) { eo = null; } if (!(eo && validMp(eo, known)) && !preserve(st, MPKEY + '-corrupt', ex)) { mpWhy = 'protected'; return false; } }
  o.v = MPV; o.rules = RULES; o.rev = REV; o.t = o.t || new Date().toISOString(); o.ck = ck(o);
  if (!validMp(o, known)) { mpWhy = 'invalid'; return false; }
  try { const j = JSON.stringify(o); if (j.length > 400000) { mpWhy = 'size'; return false; } st.setItem(MPKEY, j); if (st.getItem(MPKEY) !== j) { mpWhy = 'quota'; return false; } return true; } catch (e) { mpWhy = 'quota'; return false; }
}
/* rimozione del salvataggio di partita: un contenuto valido si rimuove (scelta dell'utente o esito registrato); un contenuto illeggibile/non valido/di roster ignoto
   si rimuove SOLO dopo una copia integrale verificata. Se la copia non riesce l'originale resta intatto e `why()` = 'protected'. */
function mpClear(st, known) {
  mpWhy = null; if (existingFuture(st)) { mpWhy = 'future'; return false; }
  try {
    const raw = st.getItem(MPKEY); if (raw == null) return true;
    let o = null; try { o = JSON.parse(raw); } catch (e) { o = null; }
    if (!(o && validMp(o, known)) && !preserve(st, MPKEY + '-corrupt', raw)) { mpWhy = 'protected'; return false; }
    st.removeItem(MPKEY); return st.getItem(MPKEY) == null;
  } catch (e) { mpWhy = 'protected'; return false; }
}
/* eliminazione ESPLICITA di un salvataggio di versione futura (scelta dell'utente): conserva prima una copia */
function mpForceClear(st) { try { const r = st.getItem(MPKEY); if (r != null && !preserve(st, MPKEY + '-future-bak', r)) return false; st.removeItem(MPKEY); return true; } catch (e) { return false; } }
/* registro degli esiti già registrati (anti-doppia registrazione): ultimi 40 identificativi, DENTRO l'archivio stesso (`done`), così esito, RID e avanzamento della Coppa
 * stanno in UN solo setItem e non possono divergere. La vecchia chiave `…-done` (G1.13b) è solo letta, mai più scritta. */
const DONEKEY = KEY + '-done';
function storedDone(st) { let a = []; try { const o = JSON.parse(st.getItem(KEY) || 'null'); if (o && Array.isArray(o.done)) a = o.done.filter((x) => typeof x === 'string'); } catch (e) { a = []; } return a.concat(legacyDone(st)); }
const doneHas = (st, rid) => storedDone(st).includes(rid);
/* Registra UNA sola volta l'esito della partita `rid`: se l'identificativo è già nel registro non fa nulla. Ritorna {o, applied}.
 * Un solo salvataggio contiene statistiche, storico, RID e avanzamento della Coppa: o c'è tutto o non c'è niente. */
function recordOnce(st, o, state, rid, r) {
  if (!rid) return { o, applied: false, why: 'doppia' };
  if ((o.done || []).includes(rid)) return { o, applied: false, why: 'doppia' };
  if (doneHas(st, rid)) { /* già registrata (anche da una scrittura riuscita ma non confermata): si riallinea la copia in memoria con ciò che è davvero salvato */ const L = load(st); return { o: L.state === 'ok' ? L.data : o, applied: false, why: 'doppia' }; }
  let n = record(o, r), cup = null;
  if (r.kind === 'cup' && n.cup) { const c = cupStep(n, r.w); n = c.o; cup = { done: c.done, champion: !!c.champion }; }
  n.done = Array.from(new Set((o.done || []).concat([rid]))).slice(-DMAX);
  if (!save(st, n, state)) return { o, applied: false, why: 'salvataggio' };
  return { o: n, applied: true, cup };
}
const api = { KEY, MPKEY, DONEKEY, V, RULES, REV, SC, LV, GM, STNAMES, empty, valid, load, save, record, recordOnce, cupNew, cupScn, cupStep, day, repair, mpLoad, mpSave, mpClear, mpForceClear, validMp, validM, mpFuture, ck, doneHas, preserve, why: () => mpWhy };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TvaTattico42Store = api;
})(typeof self !== 'undefined' ? self : this);
