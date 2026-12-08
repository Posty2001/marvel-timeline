/* TVA Quiz 2.0 · Q3 — motore delle modalità 2.0 (puro + installazione sul motore del Quiz). UMD: window.tvaQuizEngine2 oppure module.exports.
   NON modifica quiz2/core.js né missioni2/core.js. Il motore del Quiz (quiz/index.html) resta la fonte di meccaniche, punteggi, Ruota e salvataggio `tvaquiz-lab-v1`;
   questo modulo gli fornisce: pool esteso (catalogo Q2 CONGELATO + formati derivati), filtro spoiler D8, capienza dinamica, ripetizione dilazionata e maestria.
   Nessun nuovo XP, nessuna ricompensa: solo dati di apprendimento in `tvaquiz-v2.mem` (stato modificabile, ultima scrittura vince). */
(function (root) {
  'use strict';
  var DAY = 864e5, SRS_GAP = [0, 1, 2, 4, 8, 16, 32];      /* giorni di attesa per scatola 1..6 */
  var LENGTHS = { rapida: [5, 10, 20, 30] }, TF_DAMP = 0.2;
  var MODES = {
    rapida: { id: 'rapida', label: 'Partita rapida', fixed: false, desc: 'Domande miste da tutto il catalogo, a scelta tra 5, 10, 20 o 30. Conta per la missione dalle 10 domande, con almeno l’80 %.' },
    ascesa: { id: 'ascesa', label: 'Ascesa', fixed: 20, desc: '20 domande a difficoltà crescente, dal livello Principiante a Leggenda (5 per livello).' },
    sopravvivenza: { id: 'sopravvivenza', label: 'Sopravvivenza', fixed: 0, desc: 'Hai 3 vite: ogni errore ne toglie una. La difficoltà sale ogni 5 domande; finisce con l’ultima vita o con l’esaurimento delle domande. Non conta per la missione.' }
  };
  function keyOf(prefix, id) { return prefix + ':' + String(id).replace(/[^A-Za-z0-9_.|\-]/g, '_').slice(0, 100); }
  function dayOf(ts) { return Math.floor(ts / DAY); }

  /* ---------- ripetizione dilazionata (Allenamento 2.0): voce mem = [scatola, giorno di scadenza, ts] ---------- */
  function srsAfter(entry, ok, now) {
    var box = entry && entry[0] >= 1 ? entry[0] : 0, nb = ok ? Math.min(6, box + 1) : 1;
    return [nb, dayOf(now) + SRS_GAP[nb], now];
  }
  function srsWeight(entry, now) {   /* moltiplicatore di scelta: scadute ×2,5 (+1 se scatola bassa), non scadute ×0,35, nuove ×1 */
    if (!entry) return 1; var due = entry[1] <= dayOf(now); return due ? 2.5 + (entry[0] <= 2 ? 1 : 0) : 0.35;
  }
  function srsDueCount(mem, tagsInPool, now) {
    var n = 0, d = dayOf(now), k; for (k in mem) if (Object.prototype.hasOwnProperty.call(mem, k) && k.indexOf('sr:') === 0 && mem[k][1] <= d && tagsInPool[k]) n++; return n;
  }
  function maestriaAfter(entry, ok, now) { var c = entry ? entry[0] : 0, a = entry ? entry[1] : 0; return [c + (ok ? 1 : 0), a + 1, now]; }

  /* ---------- capienza dinamica (nessuna soglia universale di 50) ---------- */
  /* req: {mode, n, cats, diff, fmt, tipo}; allow(q): filtro spoiler già composto; tipoOf(q): tipologie. Conta CONCETTI distinti (tag), non domande: le varianti dello stesso fatto non si ripetono nella partita. */
  function capacity(list, req, allow, tipoOf) {
    var need = req.mode === 'ascesa' ? 20 : req.mode === 'sopravvivenza' ? 4 : Math.max(1, req.n | 0), rec = req.mode === 'sopravvivenza' ? 30 : need * 2;
    var seen = {}, bands = { 1: {}, 2: {}, 3: {}, 4: {} }, avail = 0;
    list.forEach(function (q) {
      if (req.cats && req.cats.length ? req.cats.indexOf(q.cat) < 0 : q.cat === 'tva') return;
      if (req.diff && q.diff !== req.diff) return;
      if (req.fmt && req.fmt.length && req.fmt.indexOf(q.t) < 0) return;
      if (req.tipo && tipoOf(q).indexOf(req.tipo) < 0) return;
      if (allow && !allow(q)) return;
      var k = q.tag || q.id; if (!seen[k]) { seen[k] = 1; avail++; }
      if (!bands[q.diff][k]) bands[q.diff][k] = 1;
    });
    var bc = [1, 2, 3, 4].map(function (d) { return Object.keys(bands[d]).length; }), res = { mode: req.mode, available: avail, needed: need, recommended: rec, ok: avail >= need, varied: avail >= rec, bands: bc, bandNeed: null, message: '' };
    if (req.mode === 'ascesa') { res.bandNeed = [5, 5, 5, 5]; var low = []; bc.forEach(function (c, i) { if (c < 5) low.push('livello ' + (i + 1) + ': ' + c + '/5'); }); if (low.length) { res.ok = false; res.message = 'Fasce di difficoltà insufficienti (' + low.join(', ') + ').'; } }
    if (!res.ok && !res.message) res.message = req.mode === 'sopravvivenza' ? 'Servono almeno 4 domande per cominciare (ne hai ' + avail + ').' : 'Con questi filtri ci sono ' + avail + ' concetti distinti, ne servono almeno ' + need + ' per completare la partita senza ripetizioni.';
    if (res.ok && !res.varied) res.message = 'Domande sufficienti ma poche per una buona varietà (' + avail + '; consigliate ' + rec + ').';
    return res;
  }

  /* ---------- installazione sul motore del Quiz ---------- */
  function install(E, deps) {
    var sp = deps.spoiler, F = deps.formats, Q2 = deps.quiz2, catalog = deps.catalog, today = deps.today, now = deps.now || function () { return Date.now(); };
    var prefs = sp.load(deps.storage), watched = {}, eps = {}, epIndex = deps.epIndex || null, wAt = 0, state = { ready: false, loading: false, error: null, counts: null }, waiters = [];
    function refreshWatched(force) { var t = now(); if (force || t - wAt > 3000) { watched = sp.readWatched(deps.storage); eps = sp.readEpisodes ? sp.readEpisodes(deps.storage, epIndex) : {}; wAt = t; } return watched; }
    E.CFG.q3filter = function (q, ctx) {
      refreshWatched(false);
      if (!sp.allow(q, prefs, watched, eps)) return false;
      if (ctx && ctx.tipo && F.tipoOf(q).indexOf(ctx.tipo) < 0) return false;
      return true;
    };
    E.CFG.q3legacy = function (it) { return sp.allowLegacy(it, prefs); };   /* Prove Supreme / boss: stessa protezione D8, senza toccare le meccaniche */
    function memAll() { try { var s = Q2 && Q2.load ? Q2.load() : null; return s && s.mem ? s.mem : {}; } catch (e) { return {}; } }
    var memCache = null, memAt = 0;
    function mem() { var t = now(); if (!memCache || t - memAt > 4000) { memCache = memAll(); memAt = t; } return memCache; }
    E.CFG.q3weight = function (q, ctx) {
      var w = 1;
      if (q.q3 === 'tf' && !(ctx && ctx.fmt)) w *= TF_DAMP;   /* il vero/falso derivato non deve dominare il mix: ≈1/5 del suo peso naturale (con il filtro «Formato» esplicito nessuna riduzione) */
      if (ctx && ctx.mode === 'allenamento') w *= srsWeight(mem()[keyOf('sr', q.tag || q.id)], now());
      return w;
    };
    E.CFG.q3answer = function (g, q, ok) {
      if (!Q2 || !Q2.award) return; var t = now(), m = mem(), items = [];
      var ks = keyOf('sr', q.tag || q.id), km = keyOf('ma', q.cat);
      if (g.mode === 'allenamento' || g.review) { var e = srsAfter(m[ks], ok, t); items.push({ key: ks, mem: e }); m[ks] = e; }
      var ma = maestriaAfter(m[km], ok, t); items.push({ key: km, mem: ma }); m[km] = ma;
      /* Q6: Punti Carriera (concetto nuovo / padronanza / errore consolidato) e precisione per categoria, nella STESSA scrittura. Mai blocca il gioco; nessun XP TVA. */
      try { var C = deps.carriera || root.tvaCarriera; if (C && C.answerPlan && Q2.load) { var cs = Q2.load(), core = { led: cs && cs.led || {}, mem: cs && cs.mem || m };
        var qp = C.answerPlan({ tag: q.tag || q.id, cat: q.cat, diff: q.diff, ok: !!ok, now: t, eligible: !!(Q2.eligible && Q2.eligible(g.mode, g.n, { review: !!g.review })) }, core);
        qp.forEach(function (x) { items.push(x); if (x.mem) m[x.key] = x.mem; }); } } catch (e6) { }
      Q2.award(items, t);
      try { if (E.CFG.q6after) E.CFG.q6after(g, q, ok); } catch (e7) { }
    };
    /* Q5: profili Q2 a cinque indizi per Cerebro (Prove Supreme). Validazione STRUTTURALE e deterministica; la coerenza semantica dei distrattori non è verificabile in automatico e i profili
       restano «indicata». Nessun campo `spoil` nel catalogo Q2: il dato mancante NON equivale a «senza spoiler». Con «già visti» i profili Q2 sono ESCLUSI; con «moderato» sono ammessi come
       già avviene per le domande Q3 `who` derivate (limite documentato in docs/QUIZ_Q2_MANUTENZIONE_INCREMENTALE.md); con «libero» sono ammessi. */
    var q5list = [], q5diag = { totale: 0, validi: 0, forma: 0, distrattori: 0, indizi: 0, duplicato: 0 }, Q5CAT = { MCU: 'mcu', SER: 'mcu', SPI: 'spider', XMN: 'xmen', ANI: 'animazione', ALT: 'nonmcu', FUM: 'fumetti' };
    function q5build(list) {
      var out = [], seen = {}, d = { totale: 0, validi: 0, forma: 0, distrattori: 0, indizi: 0, duplicato: 0 };
      (list || []).forEach(function (p) {
        d.totale++;
        if (!p || typeof p.name !== 'string' || !Array.isArray(p.clues) || p.clues.length !== 5 || !Array.isArray(p.opts) || p.opts.length !== 4) { d.forma++; return; }
        var n = E.norm(p.name), no = p.opts.map(E.norm);
        if (!n || new Set(no).size !== 4 || no.filter(function (x) { return x === n; }).length !== 1) { d.distrattori++; return; }
        var amb = false; no.forEach(function (a, i) { no.forEach(function (b, j) { if (i < j && a && b && (((' ' + b + ' ').indexOf(' ' + a + ' ') >= 0) || ((' ' + a + ' ').indexOf(' ' + b + ' ') >= 0))) amb = true; }); });
        if (amb) { d.distrattori++; return; }
        var txt = ' ' + p.clues.map(E.norm).join(' ') + ' ';
        if (no.some(function (x) { return x && txt.indexOf(' ' + x + ' ') >= 0; })) { d.indizi++; return; }
        if (seen[n]) { d.duplicato++; return; } seen[n] = 1;
        out.push({ id: p.id, cat: Q5CAT[p.g] || 'multiverso', name: p.name, clues: p.clues.slice(), others: p.opts.filter(function (o) { return E.norm(o) !== n; }), vs: 'indicata', ex: 'Soluzione: ' + p.name + '. Indizi dal catalogo Q2 (verifica: indicata).', q2: 1 });
      });
      d.validi = out.length; return { list: out, diag: d };
    }
    E.CFG.q5profiles = function () { return prefs.spoil === 'visti' ? [] : q5list; };
    E.CFG.q5info = function () { refreshWatched(false); return { spoil: prefs.spoil, watched: Object.keys(watched || {}).length, profiles: !!state.ready, nprof: q5list.length }; };
    E.CFG.q3ready = function () { return !!(state.ready || state.error); };   /* Q4: i livelli con filtri di formato/tipologia attendono il catalogo esteso (o il suo errore dichiarato) */
    function ping() { waiters.splice(0).forEach(function (f) { try { f(state); } catch (e) { } }); }
    function load() {
      if (state.ready || state.loading) return Promise.resolve(state); state.loading = true;
      if (!epIndex && deps.epIndexUrl) deps.fetchJson(deps.epIndexUrl).then(function (ix) { epIndex = ix; refreshWatched(true); }).catch(function () { });   /* catalogo episodi: sola lettura, non bloccante; senza → prudenza (serie mai «completa» da episodi) */
      var names = ['MCU', 'SPI', 'XMN', 'SER', 'ALT', 'ANI', 'FUM'], base = deps.base;
      return Promise.all(names.map(function (n) { return deps.fetchJson(base + n + '.json'); }).concat([deps.fetchJson(base + 'profili.json')])).then(function (r) {
        var bank = [], c = { q2: 0, tf: 0, ord: 0, match: 0, odd: 0, who: 0 };
        r.slice(0, 7).forEach(function (d) { (d.q || []).forEach(function (b) { bank.push(b); }); });
        var a = E.extendPool(bank, 'bank'); c.q2 = a.added;
        var tf = []; bank.forEach(function (b) { var t = F.deriveTF(b); if (t) tf.push(t); }); c.tf = E.extendPool(tf, 'inst').added;
        c.ord = E.extendPool(F.buildOrd(catalog, 'timeline', 160, today).concat(F.buildOrd(catalog, 'uscita', 160, today)), 'inst').added;
        c.match = E.extendPool(F.buildMatch(catalog, 160, today), 'inst').added; c.odd = E.extendPool(F.buildOdd(catalog, 200, today), 'inst').added;
        var who = []; ((r[7] && r[7].profili) || []).forEach(function (p) { var w = F.deriveWho(p); if (w) who.push(w); }); c.who = E.extendPool(who, 'inst').added;
        var q5 = q5build((r[7] && r[7].profili) || []); q5list = q5.list; q5diag = q5.diag; c.cer = q5diag; c.invalid = a.invalid; state.counts = c; state.ready = true; state.loading = false; ping(); return state;
      }).catch(function (e) { state.loading = false; state.error = String(e && e.message || e); ping(); return state; });
    }
    return {
      state: state, load: load, whenReady: function (f) { if (state.ready || state.error) f(state); else { waiters.push(f); load(); } },
      prefs: function () { return prefs; }, setPrefs: function (p) { prefs = sp.sane(Object.assign({}, prefs, p)); sp.save(prefs, deps.storage); refreshWatched(true); return prefs; },
      watched: function () { return refreshWatched(true); },
      setEpIndex: function (ix) { epIndex = ix; refreshWatched(true); },
      capacity: function (req) { refreshWatched(true); return capacity(E.pool(), req, function (q) { return sp.allow(q, prefs, watched, eps); }, F.tipoOf); },
      status: function () { refreshWatched(true); return F.status(E.pool(), function (t) { return capacity(E.pool(), { mode: 'rapida', n: 5, tipo: t }, function (q) { return sp.allow(q, prefs, watched, eps); }, F.tipoOf); }); },
      dueCount: function () { var tags = {}; E.pool().forEach(function (q) { tags[keyOf('sr', q.tag || q.id)] = 1; }); return srsDueCount(memAll(), tags, now()); },
      mastery: function () { var m = memAll(), o = {}; Object.keys(m).forEach(function (k) { if (k.indexOf('ma:') === 0) o[k.slice(3)] = { ok: m[k][0], n: m[k][1] }; }); return o; }
    };
  }
  var api = { MODES: MODES, LENGTHS: LENGTHS, SRS_GAP: SRS_GAP, keyOf: keyOf, srsAfter: srsAfter, srsWeight: srsWeight, srsDueCount: srsDueCount, maestriaAfter: maestriaAfter, capacity: capacity, install: install, dayOf: dayOf };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.tvaQuizEngine2 = api;
})(typeof window !== 'undefined' ? window : this);
