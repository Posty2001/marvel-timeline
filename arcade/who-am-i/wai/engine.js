/* Who Am I? · G2.0 — motore puro (nessun DOM, nessuna rete). UMD: window.TvaWai / module.exports.
   Regole dalla specifica G2.0: punteggio, modalità, risposte parziali, ripresa, statistiche.
   Nessuna fonte di XP/PC: il motore produce solo risultati di gioco. */
(function (root) {
  'use strict';

  var RULES = {
    version: 2, MAX: 1000, FLOOR: 100, CLUE_COST: 100, IK_COST: 100, RECENT_MAX: 60, FAM_WINDOW: 6, WRONG_COST: 80, PARTIAL_COST: 40, CLUES_MAX: 6,
    DIFF: {
      recluta: { label: 'Recluta', tries: 7, pool: [1, 2] },
      agente: { label: 'Agente', tries: 6, pool: [1, 2, 3] },
      archivista: { label: 'Archivista', tries: 5, pool: [2, 3, 4] },
      custode: { label: 'Custode', tries: 4, pool: [3, 4] }
    },
    TIMED: { total: 120000, cap: 180000, startClues: 2, extra: 5000, ok: 8000, wrong: 4000, fail: 10000, tries: 3 },
    SURV: { lives: 3, tries: 3, step: 4 },
    MODES: ['libera', 'giornaliera', 'tempo', 'sopravvivenza', 'multiverso', 'tematiche'],
    THEMES: {
      spiderverse: 'Spider-Verse', mutanti: 'Mutanti', simbionti: 'Simbionti', cosmiche: 'Entità cosmiche',
      avengers: 'Avengers', villain: 'Villain', guardiani: 'Guardiani della Galassia'
    }
  };

  /* ------------------------------------------------------------------ utilità */
  function norm(s) {
    s = String(s == null ? '' : s);
    try { s = s.normalize('NFKD'); } catch (e) { /* ambienti senza normalize */ }
    return s.replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/^ +| +$/g, '');
  }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed, n) { /* mulberry32 su (seed, contatore): ripetibile alla ripresa */
    var a = (seed ^ Math.imul(n + 1, 0x9e3779b9)) >>> 0;
    a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function int(x, lo, hi) { return typeof x === 'number' && isFinite(x) && Math.floor(x) === x && x >= lo && x <= hi; }

  /* ------------------------------------------------------------------ indice dati */
  function makeIndex(data) {
    var ix = { data: data, by: {}, names: {}, fam: {}, man: {}, manOf: {}, labels: {}, uni: data.uni || {}, nomi: {} };
    (data.casi || []).forEach(function (c) { ix.by[c.i] = c; });
    (data.nomi || []).forEach(function (n) { ix.nomi[n[0]] = n; });
    Object.keys(data.fam || {}).forEach(function (f) { data.fam[f].m.forEach(function (m) { ix.fam[m] = f; }); });
    Object.keys(data.man || {}).forEach(function (mid) { ix.man[mid] = data.man[mid]; data.man[mid].m.forEach(function (m) { (ix.manOf[m] = ix.manOf[m] || []).push(mid); }); });
    /* etichette: nome semplice se unico, altrimenti «Nome (continuità)» */
    var groups = {};
    Object.keys(ix.nomi).forEach(function (id) { var k = norm(ix.nomi[id][1]); (groups[k] = groups[k] || []).push(id); });
    function uniLabel(id) { var u = ix.nomi[id] ? ix.nomi[id][2] : ''; var n = ix.uni[u] || u || ''; return n.replace(/^Earth-/, 'Terra-'); }
    Object.keys(groups).forEach(function (k) {
      var ids = groups[k].sort();
      ids.forEach(function (id) {
        var base = ix.nomi[id][1];
        ix.labels[id] = ids.length === 1 ? base : base + ' (' + (uniLabel(id) || 'continuità non indicata') + ')';
      });
    });
    /* disambigua i duplicati residui (stessa continuità): aggiunge un indice stabile */
    var seen = {};
    Object.keys(ix.labels).sort().forEach(function (id) { var l = ix.labels[id]; if (seen[l]) { ix.labels[id] = l + ' · ' + (seen[l] + 1); seen[l]++; } else seen[l] = 1; });
    /* mappa testo normalizzato -> id */
    function add(key, id) { key = norm(key); if (!key) return; var a = ix.names[key] = ix.names[key] || []; if (a.indexOf(id) < 0) a.push(id); }
    Object.keys(ix.nomi).forEach(function (id) { var n = ix.nomi[id]; add(n[1], id); (n[3] || []).forEach(function (a) { add(a, id); }); add(ix.labels[id], id); });
    (data.casi || []).forEach(function (c) { add(c.n, c.i); (c.al || []).forEach(function (a) { add(a, c.i); }); });
    ix.mnames = {};
    Object.keys(ix.man).forEach(function (mid) { var k = norm(ix.man[mid].n); (ix.mnames[k] = ix.mnames[k] || []).push(mid); });
    return ix;
  }

  function canon(ix, id) {
    var d = ix.data, x = id, g = 0;
    while (d.rd && d.rd[x] && g++ < 4) x = d.rd[x];
    if (d.ll && d.ll[x]) x = d.ll[x];
    return x;
  }
  function sameIdentity(ix, a, b) { return a === b || canon(ix, a) === canon(ix, b); }
  function famOf(ix, id) { return ix.fam[id] || ix.fam[canon(ix, id)] || null; }
  function sameFamily(ix, a, b) { var fa = famOf(ix, a), fb = famOf(ix, b); return !!fa && fa === fb && !sameIdentity(ix, a, b); }
  function sharedMantle(ix, a, b) {
    var ma = ix.manOf[a] || ix.manOf[canon(ix, a)] || [], mb = ix.manOf[b] || ix.manOf[canon(ix, b)] || [];
    for (var i = 0; i < ma.length; i++) if (mb.indexOf(ma[i]) >= 0) return ma[i];
    return null;
  }

  /* ------------------------------------------------------------------ risoluzione della risposta */
  function resolve(ix, text) {
    var k = norm(text);
    if (!k) return { kind: 'vuoto', ids: [] };
    var ids = (ix.names[k] || []).slice();
    if (ids.length === 1) return { kind: 'id', ids: ids };
    if (ids.length > 1) {
      /* alias che puntano allo stesso canonico non sono ambigui */
      var cs = {}; ids.forEach(function (i) { (cs[canon(ix, i)] = cs[canon(ix, i)] || []).push(i); });
      var keys = Object.keys(cs);
      if (keys.length === 1) return { kind: 'id', ids: [cs[keys[0]][0]] };
      return { kind: 'ambiguo', ids: ids.sort(function (a, b) { return (ix.labels[a] || a) < (ix.labels[b] || b) ? -1 : 1; }) };
    }
    var ms = ix.mnames[k];
    if (ms && ms.length) return { kind: 'mantello', ids: ms.slice(), titolari: ix.man[ms[0]].m.slice() };
    return { kind: 'nessuno', ids: [] };
  }

  /* ------------------------------------------------------------------ confronto con l'identità cercata */
  function comparable(ix, id) {
    var c = ix.by[id]; if (c) return c.at ? { u: c.u, at: c.at } : null;
    var n = ix.nomi[id]; return n ? { u: n[2], at: null } : null;
  }
  function overlap(a, b) {
    if (!a || !b || !a.length || !b.length) return null;
    function toks(l) { var o = {}; l.forEach(function (x) { String(x).split(' ').forEach(function (t) { if (t.length >= 5) o[t] = 1; }); }); return o; }
    var ta = toks(a), tb = toks(b), any = false, n = 0;
    Object.keys(ta).forEach(function (t) { n++; if (tb[t]) any = true; });
    return n ? any : null;
  }
  function compare(ix, guessId, answerId) {
    var g = comparable(ix, guessId), a = comparable(ix, answerId), out = [];
    if (!g || !a) return out;
    if (g.u && a.u) out.push({ k: 'continuita', l: 'Continuità', ok: g.u === a.u });
    if (g.at && a.at) {
      if (g.at.g && a.at.g) out.push({ k: 'genere', l: 'Genere', ok: g.at.g === a.at.g });
      var s = overlap(g.at.sp, a.at.sp); if (s !== null) out.push({ k: 'specie', l: 'Specie/origine', ok: s });
      var gr = overlap(g.at.gr, a.at.gr); if (gr !== null) out.push({ k: 'gruppi', l: 'Gruppi', ok: gr });
      var po = overlap(g.at.po, a.at.po); if (po !== null) out.push({ k: 'poteri', l: 'Poteri', ok: po });
    }
    return out;
  }

  /* ------------------------------------------------------------------ casi e indizi */
  function cluesOf(ix, mode, id) {
    if (mode === 'multiverso') return (ix.data.mvc && ix.data.mvc[id]) || [];
    var c = ix.by[id]; return c ? c.cl : [];
  }
  function poolFor(ix, f) {
    f = f || {};
    var lv = f.levels || [1, 2, 3, 4], out = [];
    if (f.mode === 'multiverso') {
      Object.keys(ix.data.mvf || {}).forEach(function (fid) { ix.data.mvf[fid].m.forEach(function (m) { out.push(m); }); });
      return out.sort();
    }
    (ix.data.casi || []).forEach(function (c) {
      if (lv.indexOf(c.d) < 0) return;
      if (f.theme && (c.t || []).indexOf(f.theme) < 0) return;
      out.push(c.i);
    });
    return out.sort();
  }
  function pickCase(ix, run) {
    var f = { mode: run.mode, levels: levelsFor(run), theme: run.mode === 'tematiche' ? run.theme : null };
    var pool = poolFor(ix, f);
    var left = freshPool(ix, run, pool);
    if (!left.length) return null;
    return left[Math.floor(rng(run.seed, run.n) * left.length)];
  }
  /* G2.1: nessun personaggio ripetuto nella stessa sessione né ravvicinato tra sessioni.
     Tre gradini di rilassamento: (1) identità canonica e famiglia recente nuove, (2) solo identità nuova, (3) intero insieme. */
  function keyOf(ix, id) { return canon(ix, id); }
  function freshPool(ix, run, pool) {
    if (run.mode === 'multiverso') {
      var l0 = pool.filter(function (id) { return run.played.indexOf(id) < 0; });
      return l0.length ? l0 : pool;
    }
    var seen = {}, fams = {};
    run.played.forEach(function (id) { seen[keyOf(ix, id)] = 1; });
    (run.rc || []).forEach(function (k) { seen[k] = 1; });
    run.played.slice(-RULES.FAM_WINDOW).forEach(function (id) { var f = famOf(ix, id); if (f) fams[f] = 1; });
    var t1 = pool.filter(function (id) { var f = famOf(ix, id); return !seen[keyOf(ix, id)] && !(f && fams[f]); });
    if (t1.length) return t1;
    var t2 = pool.filter(function (id) { return !seen[keyOf(ix, id)]; });
    if (t2.length) return t2;
    var played = {}; run.played.forEach(function (id) { played[keyOf(ix, id)] = 1; });
    var t3 = pool.filter(function (id) { return !played[keyOf(ix, id)]; });
    return t3.length ? t3 : pool;
  }
  function levelsFor(run) {
    if (run.mode === 'sopravvivenza') {
      var st = Math.floor(run.n / RULES.SURV.step);
      return st <= 0 ? [1, 2] : st === 1 ? [1, 2, 3] : st === 2 ? [2, 3, 4] : [3, 4];
    }
    if (run.mode === 'tempo') return RULES.DIFF.agente.pool;
    return (RULES.DIFF[run.diff] || RULES.DIFF.agente).pool;
  }
  function dailyCase(ix, date) {
    var pool = poolFor(ix, { levels: [1, 2, 3] });
    return pool.length ? pool[hash('tva-who-v2-' + date) % pool.length] : null;
  }

  /* ------------------------------------------------------------------ stato della partita */
  function startCase(ix, run, forcedId) {
    var id = forcedId || pickCase(ix, run);
    if (!id) return false;
    var n0 = run.mode === 'tempo' ? RULES.TIMED.startClues : 1;
    var tries = run.mode === 'tempo' ? RULES.TIMED.tries : run.mode === 'sopravvivenza' ? RULES.SURV.tries : (RULES.DIFF[run.diff] || RULES.DIFF.agente).tries;
    var cl = cluesOf(ix, run.mode, id);
    run.cur = { id: id, k: Math.min(n0, cl.length), tries: tries, hist: [], wrong: 0, partial: 0, clar: 0, ik: 0, done: null };
    run.played.push(id);
    if (run.mode !== 'multiverso') { run.rc = (run.rc || []).concat([keyOf(ix, id)]).slice(-RULES.RECENT_MAX); }
    return true;
  }
  function newRun(ix, o) {
    o = o || {};
    if (RULES.MODES.indexOf(o.mode) < 0) return null;
    var run = {
      v: 2, mode: o.mode, diff: RULES.DIFF[o.diff] ? o.diff : 'agente', theme: o.theme || null, seed: (o.seed >>> 0) || (hash(String(o.mode) + ':' + (o.date || '') + ':' + (Date.now() % 1e9))),
      n: 0, date: o.date || null, score: 0, solved: 0, failed: 0, streak: 0, bestStreak: 0, lives: o.mode === 'sopravvivenza' ? RULES.SURV.lives : 0,
      tleft: o.mode === 'tempo' ? RULES.TIMED.total : 0, played: [], log: [], over: false, cur: null
    };
    if (Array.isArray(o.recent)) run.rc = o.recent.filter(function (x) { return typeof x === 'string'; }).slice(-RULES.RECENT_MAX);
    if (o.mode === 'tematiche' && !RULES.THEMES[run.theme]) return null;
    var forced = o.mode === 'giornaliera' ? ((o.forced && ix.by[o.forced]) ? o.forced : dailyCase(ix, o.date)) : null;
    if (o.mode === 'giornaliera' && !forced) return null;
    return startCase(ix, run, forced) ? run : null;
  }
  function caseView(ix, run) {
    var c = run.cur; if (!c) return null;
    var cl = cluesOf(ix, run.mode, c.id);
    return { id: c.id, ik: ikOf(ix, run), ikUsed: !!c.ik, shown: cl.slice(0, c.k), total: cl.length, canReveal: !c.done && c.k < cl.length && !run.over, tries: c.tries, hist: c.hist, done: c.done };
  }
  function revealClue(ix, run) {
    var c = run.cur; if (!c || c.done || run.over) return { ok: false };
    var cl = cluesOf(ix, run.mode, c.id);
    if (c.k >= cl.length) return { ok: false };
    c.k++;
    if (run.mode === 'tempo') run.tleft = Math.max(0, run.tleft - RULES.TIMED.extra);
    return { ok: true, clue: cl[c.k - 1], timeOver: run.mode === 'tempo' && run.tleft <= 0 && (endRun(run, 'tempo'), true) };
  }
  /* Identikit facoltativo: disponibile solo se il caso ha un'immagine utilizzabile (campo `ik`, mai nel multiverso). */
  function ikOf(ix, run) {
    var c = run.cur; if (!c || run.mode === 'multiverso') return null;
    var cs = ix.by[c.id]; return cs && cs.ik ? cs.ik : null;
  }
  function revealIdentikit(ix, run) {
    var c = run.cur; if (!c || c.done || run.over || !ikOf(ix, run)) return { ok: false };
    if (c.ik) return { ok: true, already: true, ik: ikOf(ix, run) };
    c.ik = 1;
    if (run.mode === 'tempo') run.tleft = Math.max(0, run.tleft - RULES.TIMED.extra);
    return { ok: true, ik: ikOf(ix, run), timeOver: run.mode === 'tempo' && run.tleft <= 0 && (endRun(run, 'tempo'), true) };
  }
  function casePoints(c, won) {
    if (!won) return 0;
    var p = RULES.MAX - RULES.CLUE_COST * Math.max(0, c.k - 1) - RULES.WRONG_COST * c.wrong - RULES.PARTIAL_COST * c.partial - (c.ik ? RULES.IK_COST : 0);
    return Math.max(RULES.FLOOR, p);
  }
  function endRun(run, why) { run.over = true; run.why = why; if (run.cur && !run.cur.done) run.cur.done = { won: false, points: 0, why: why }; }
  function closeCase(run, won, why) {
    var c = run.cur, pts = casePoints(c, won);
    c.done = { won: won, points: pts, why: why || (won ? 'ok' : 'tentativi') };
    run.score += pts;
    run.log.push({ id: c.id, won: won, points: pts, clues: c.k, wrong: c.wrong, partial: c.partial, ik: c.ik ? 1 : 0 });
    if (won) { run.solved++; run.streak++; if (run.streak > run.bestStreak) run.bestStreak = run.streak; }
    else { run.failed++; run.streak = 0; }
    if (run.mode === 'tempo') {
      run.tleft = Math.min(RULES.TIMED.cap, Math.max(0, run.tleft + (won ? RULES.TIMED.ok : -RULES.TIMED.fail)));
      if (run.tleft <= 0) endRun(run, 'tempo');
    }
    if (run.mode === 'sopravvivenza' && !won) { run.lives--; if (run.lives <= 0) endRun(run, 'vite'); }
    if (run.mode === 'giornaliera' || run.mode === 'libera' || run.mode === 'multiverso' || run.mode === 'tematiche') { /* caso singolo: la sessione prosegue solo su richiesta */ }
    return c.done;
  }
  /* Esito di una risposta (id già risolto). Ritorna {kind, ...}. */
  function guess(ix, run, gid, opt) {
    opt = opt || {};
    var c = run.cur; if (!c || c.done || run.over) return { kind: 'inattivo' };
    if (c.hist.some(function (h) { return h.g === gid; })) return { kind: 'ripetuta' };
    var ans = c.id, mv = run.mode === 'multiverso';
    var kind, extra = {};
    if (opt.mantello) {
      /* l'utente ha indicato un mantello (es. «Capitan America»): chiarimento gratuito una volta per caso */
      var m = opt.mantello;
      if (ix.manOf[ans] && ix.manOf[ans].indexOf(m) >= 0 && !c.clar) { c.clar = 1; return { kind: 'chiarimento', mantello: m }; }
      kind = ix.manOf[ans] && ix.manOf[ans].indexOf(m) >= 0 ? 'parziale-mantello' : 'errata';
      c.hist.push({ g: m, k: kind === 'errata' ? 'wrong' : 'partial' });
    } else if (sameIdentity(ix, gid, ans) || (!mv && sameFamily(ix, gid, ans))) {
      kind = 'corretta';
      c.hist.push({ g: gid, k: 'win' });
      if (!sameIdentity(ix, gid, ans)) extra.incarnazione = true;
    } else if (sameFamily(ix, gid, ans)) {
      kind = 'parziale-incarnazione'; c.hist.push({ g: gid, k: 'partial' });
    } else if (sharedMantle(ix, gid, ans)) {
      kind = 'parziale-mantello'; c.hist.push({ g: gid, k: 'partial' });
    } else {
      kind = 'errata'; c.hist.push({ g: gid, k: 'wrong' });
    }
    if (kind === 'corretta') { var d = closeCase(run, true); return { kind: kind, done: d, incarnazione: !!extra.incarnazione }; }
    if (kind === 'errata') { c.wrong++; } else { c.partial++; }
    c.tries--;
    if (run.mode === 'tempo') { run.tleft = Math.max(0, run.tleft - RULES.TIMED.wrong); if (run.tleft <= 0) { c.hist.length; closeCase(run, false, 'tempo'); endRun(run, 'tempo'); return { kind: kind, fine: 'tempo', done: c.done }; } }
    var cmp = compare(ix, gid, ans);
    if (c.tries <= 0) { var dd = closeCase(run, false, 'tentativi'); return { kind: kind, cmp: cmp, fine: 'tentativi', done: dd }; }
    return { kind: kind, cmp: cmp };
  }
  /* il tempo scorre solo mentre la partita è attiva e la pagina visibile (il chiamante passa dt) */
  function tick(ix, run, dt) {
    if (!run || run.mode !== 'tempo' || run.over || !run.cur || run.cur.done) return false;
    if (!(dt > 0) || dt > 5000) dt = Math.min(Math.max(dt || 0, 0), 5000);
    run.tleft = Math.max(0, run.tleft - dt);
    if (run.tleft <= 0) { closeCase(run, false, 'tempo'); endRun(run, 'tempo'); return true; }
    return false;
  }
  function next(ix, run) {
    if (run.over || !run.cur || !run.cur.done) return false;
    if (run.mode === 'giornaliera') return false;
    run.n++;
    if (!startCase(ix, run)) { endRun(run, 'esaurito'); return false; }
    return true;
  }
  function summary(run) {
    return { mode: run.mode, diff: run.diff, theme: run.theme, solved: run.solved, failed: run.failed, score: run.score, bestStreak: run.bestStreak, cases: run.log.length, clues: run.log.reduce(function (a, l) { return a + l.clues; }, 0), why: run.why || null };
  }

  /* ------------------------------------------------------------------ validazione della ripresa */
  function validateRun(ix, run) {
    try {
      if (!run || run.v !== 2 || RULES.MODES.indexOf(run.mode) < 0 || !RULES.DIFF[run.diff]) return false;
      if (!int(run.seed, 0, 4294967295) || !int(run.n, 0, 100000) || !int(run.score, 0, 10000000) || !int(run.solved, 0, 100000) || !int(run.failed, 0, 100000)) return false;
      if (!int(run.streak, 0, 100000) || !int(run.bestStreak, 0, 100000) || !int(run.lives, 0, 3) || !int(run.tleft, 0, RULES.TIMED.cap)) return false;
      if (run.mode === 'tematiche' && !RULES.THEMES[run.theme]) return false;
      if (run.mode === 'giornaliera' && !/^\d{4}-\d{2}-\d{2}$/.test(run.date || '')) return false;
      if (!Array.isArray(run.played) || run.played.length > 5000 || run.played.some(function (x) { return typeof x !== 'string'; })) return false;
      if (!Array.isArray(run.log) || run.log.length > 5000) return false;
      if (run.log.some(function (l) { return !l || typeof l.id !== 'string' || typeof l.won !== 'boolean' || !int(l.points, 0, 1000) || !int(l.clues, 1, 6) || !int(l.wrong, 0, 10) || !int(l.partial, 0, 10); })) return false;
      if (run.log.length !== run.solved + run.failed - (run.cur && run.cur.done && false ? 0 : 0)) { /* il caso corrente chiuso è già nel log */ }
      var c = run.cur;
      if (!c) return !!run.over;
      var cl = cluesOf(ix, run.mode, c.id);
      if (!cl.length) return false;
      if (!int(c.k, 1, cl.length) || !int(c.tries, 0, 7) || !Array.isArray(c.hist) || c.hist.length > 7) return false;
      if (!int(c.wrong, 0, 7) || !int(c.partial, 0, 7) || !int(c.clar, 0, 1) || (c.ik !== undefined && !int(c.ik, 0, 1))) return false;
      if (run.rc !== undefined && (!Array.isArray(run.rc) || run.rc.length > RULES.RECENT_MAX || run.rc.some(function (x) { return typeof x !== 'string'; }))) return false;
      if (c.hist.some(function (h) { return !h || typeof h.g !== 'string' || ['wrong', 'partial', 'win'].indexOf(h.k) < 0; })) return false;
      if (run.mode !== 'multiverso' && !ix.by[c.id]) return false;
      if (run.mode === 'multiverso' && !(ix.data.mvc && ix.data.mvc[c.id])) return false;
      var base = run.mode === 'tempo' ? RULES.TIMED.tries : run.mode === 'sopravvivenza' ? RULES.SURV.tries : RULES.DIFF[run.diff].tries;
      var spent = c.hist.filter(function (h) { return h.k !== 'win'; }).length;
      if (!c.done && c.tries !== base - spent) return false;
      if (c.done && !(typeof c.done.won === 'boolean' && int(c.done.points, 0, 1000))) return false;
      return true;
    } catch (e) { return false; }
  }

  /* ------------------------------------------------------------------ statistiche personali */
  function emptyMode() { return { p: 0, w: 0, pts: 0, best: 0, cl: 0, bs: 0 }; }
  function emptyStats() {
    var m = {}; RULES.MODES.forEach(function (k) { m[k] = emptyMode(); });
    m.giornaliera.ds = 0; m.giornaliera.dbs = 0; m.giornaliera.last = '';
    m.tempo.bsolved = 0; m.sopravvivenza.bsolved = 0;
    return { v: 2, m: m, th: {}, st: { cur: 0, best: 0 } };
  }
  function applyResult(st, s) {
    var m = st.m[s.mode]; if (!m) return st;
    var cases = s.cases || 0;
    if (s.mode === 'tempo' || s.mode === 'sopravvivenza') {
      m.p += 1; m.w += s.solved > 0 ? 1 : 0; m.pts += s.score; m.cl += s.clues;
      if (s.score > m.best) m.best = s.score;
      if (s.solved > m.bsolved) m.bsolved = s.solved;
    } else {
      m.p += cases; m.w += s.solved; m.pts += s.score; m.cl += s.clues;
      if (s.cases && s.score > m.best) m.best = s.score;
    }
    if (s.bestStreak > m.bs) m.bs = s.bestStreak;
    if (s.bestStreak > st.st.best) st.st.best = s.bestStreak;
    if (s.theme) { var t = st.th[s.theme] = st.th[s.theme] || { p: 0, w: 0 }; t.p += cases; t.w += s.solved; }
    return st;
  }
  function dayDiff(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000); }
  function applyDaily(st, date, won) {
    var m = st.m.giornaliera;
    if (won) {
      m.ds = (m.last && dayDiff(m.last, date) === 1) ? m.ds + 1 : 1;
      if (m.ds > m.dbs) m.dbs = m.ds;
    } else m.ds = 0;
    m.last = date;
    return st;
  }
  function validateStats(st) {
    try {
      if (!st || st.v !== 2 || !st.m || !st.st) return false;
      for (var i = 0; i < RULES.MODES.length; i++) {
        var m = st.m[RULES.MODES[i]]; if (!m) return false;
        if (!['p', 'w', 'pts', 'best', 'cl', 'bs'].every(function (k) { return int(m[k], 0, 1e9); })) return false;
        if (m.w > m.p) return false;
      }
      if (!int(st.st.cur, 0, 1e6) || !int(st.st.best, 0, 1e6)) return false;
      if (st.m.giornaliera.last && !/^\d{4}-\d{2}-\d{2}$/.test(st.m.giornaliera.last)) return false;
      return typeof st.th === 'object';
    } catch (e) { return false; }
  }

  var api = {
    RULES: RULES, norm: norm, hash: hash, rng: rng, makeIndex: makeIndex, canon: canon, sameIdentity: sameIdentity, sameFamily: sameFamily,
    resolve: resolve, compare: compare, poolFor: poolFor, dailyCase: dailyCase, newRun: newRun, caseView: caseView, revealClue: revealClue, revealIdentikit: revealIdentikit, ikOf: ikOf,
    guess: guess, tick: tick, next: next, summary: summary, validateRun: validateRun, casePoints: casePoints, cluesOf: cluesOf,
    emptyStats: emptyStats, applyResult: applyResult, applyDaily: applyDaily, validateStats: validateStats, levelsFor: levelsFor
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TvaWai = api;
})(typeof self !== 'undefined' ? self : this);
