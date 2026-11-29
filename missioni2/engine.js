/* TVA Archives — Missioni ed Evolution 2.0 · M1 «Oggi e missioni ricorrenti» — MOTORE PURO (nessun DOM, testabile in Node).
   Usa il nucleo M0 (`tvaM0`: registro permanente idempotente, tetti, orologio, segnali consumati). Qui: segnali per differenza di
   istantanee, offerta deterministica dei Rapporti, Ordine della settimana, missioni sostitutive, sigillo del giorno.
   Principi: nessun credito retroattivo al primo avvio; un segnale conta UNA volta (consumato nel registro); mai richieste impossibili;
   nessun blocco prolungato (i tetti registrano il completamento con 0 XP, mai lo negano). Nessuna Stagione/Campagna/Evoluzione (M2–M5). */
(function (root) {
  'use strict';
  var LOC_KEY = 'marvel-ultimate-timeline-missioni-v2-oggi';   /* stato locale TRANSITORIO (offerta del giorno, progressi Ordine/sostitute, istantanea): NON entra nel profilo; i risultati vivono nel registro permanente */
  var RAP_XP = 5, ORD_XP = 100, SOST_XP = 100, RAP_N = 3, SEAL_WEEK_MAX = 3;

  /* Modelli di Rapporto RICONOSCIBILI in modo passivo (13 di 24 del catalogo; gli altri 11 attendono segnali affidabili — dichiarato nel report) */
  var MODELLI = [
    { id: 'T1', sez: 'Timeline', kind: 'vis', t: 'Segna come visto un titolo non ancora visto' },
    { id: 'T2', sez: 'Timeline', kind: 'nota', t: 'Scrivi una nota a un titolo che non ne ha' },
    { id: 'T3', sez: 'Timeline', kind: 'voto', t: 'Vota un titolo mai votato' },
    { id: 'T4', sez: 'Timeline', kind: 'pref', t: 'Aggiungi un titolo ai preferiti' },
    { id: 'E1', sez: 'Episodi', kind: 'epv', t: 'Segna come visto un episodio di una serie' },
    { id: 'E2', sez: 'Episodi', kind: 'epr', t: 'Vota un episodio' },
    { id: 'E3', sez: 'Episodi', kind: 'epn', t: 'Scrivi la recensione di un episodio' },
    { id: 'A1', sez: 'Atlante', kind: 'dossier', t: 'Esplora un dossier mai esplorato' },
    { id: 'A3', sez: 'Atlante', kind: 'artefatto', t: 'Esplora il dossier di un artefatto o di un evento' },
    { id: 'A4', sez: 'Atlante', kind: 'rel', t: 'Segui una relazione del Nexus mai seguita' },
    { id: 'A6', sez: 'Atlante', kind: 'col', t: 'Aggiungi una voce a una raccolta' },
    { id: 'Q1', sez: 'Quiz', kind: 'quiz', t: 'Completa una partita di Quiz valida' },
    { id: 'Q3', sez: 'Quiz', kind: 'liv', t: 'Supera un livello nuovo del Quiz' }
  ];
  /* Ordini della settimana: 7 catene su 10 (le altre 3 richiedono confronto universi / percorsi / hub non ancora riconoscibili). Vincoli di legame tra passi
     (stessa saga, stessa serie, stesso universo) NON applicati: dichiarato. */
  var CATENE = [
    { id: 'O1', n: 'La saga e il suo mondo', p: [['vis', 1], ['dossier', 1], ['quiz', 1]] },
    { id: 'O2', n: 'Nota, rete, voto', p: [['nota', 1], ['rel', 1], ['voto', 1]] },
    { id: 'O4', n: 'Dal set alla scheda', p: [['epv', 1], ['dossier', 1], ['nota', 1]] },
    { id: 'O6', n: 'Il prossimo titolo', p: [['vis', 1], ['dossier', 1], ['pref', 1]] },
    { id: 'O7', n: 'Tre dossier e una prova', p: [['dossier', 3], ['quiz', 1], ['voto', 1]] },
    { id: 'O8', n: 'Visione e commento', p: [['vis', 1], ['dossier', 1], ['nota', 1]] },
    { id: 'O9', n: 'Doppia visione', p: [['vis', 2], ['dossier', 1]] }
  ];
  var KTXT = { vis: 'un titolo visto', nota: 'una nota', voto: 'un voto', pref: 'un preferito', epv: 'un episodio visto', epr: 'un voto a un episodio', epn: 'una recensione di episodio',
    dossier: 'un dossier esplorato', artefatto: 'un dossier di artefatto o evento', rel: 'una relazione seguita', col: 'una voce in raccolta', quiz: 'una partita di Quiz', liv: 'un livello Quiz', hubdone: 'un hub completato' };
  var SOST = [   /* sostitute (100 XP) realmente riconoscibili; le altre del pool attendono segnali (campagne M2, percorsi, universi) */
    { id: 'S1', k: 'voto', n: 3, t: 'Vota tre titoli mai votati' },
    { id: 'S2', k: 'nota', n: 2, t: 'Scrivi due note a titoli senza nota' },
    { id: 'S3', k: 'rel', n: 5, t: 'Segui cinque relazioni nuove nel Nexus' },
    { id: 'S4', k: 'hubdone', n: 1, t: 'Completa un hub dell’Atlante' }
  ];
  var TIPI = ['settimanale', 'tematica', 'saga', 'segreta'];
  var TIPO_NOME = { settimanale: 'Guida settimanale', tematica: 'Missione tematica', saga: 'Missione di saga', segreta: 'Archivio segreto' };

  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
  function keysOf(o) { return isObj(o) ? Object.keys(o) : Array.isArray(o) ? o.filter(function (x) { return typeof x === 'string'; }) : []; }
  function truthyKeys(o) { return isObj(o) ? Object.keys(o).filter(function (k) { return o[k]; }) : keysOf(o); }

  /* ---------- segnali (sola lettura; `rd(key)` restituisce l'oggetto JSON già analizzato o null) ---------- */
  function estraiSegnali(rd) {
    var s = { vis: [], nota: [], voto: [], pref: [], epv: [], epr: [], epn: [], dossier: [], artefatto: [], rel: [], col: [], hubdone: [], quizN: 0, liv: [] };
    s.vis = truthyKeys(rd('marvel-ultimate-timeline-watched'));
    s.nota = Object.keys(isObj(rd('marvel-ultimate-timeline-notes')) ? rd('marvel-ultimate-timeline-notes') : {}).filter(function (k) { var v = rd('marvel-ultimate-timeline-notes')[k]; return typeof v === 'string' ? v.trim() !== '' : !!v; });
    s.voto = Object.keys(isObj(rd('marvel-ultimate-timeline-ratings')) ? rd('marvel-ultimate-timeline-ratings') : {}).filter(function (k) { return Number(rd('marvel-ultimate-timeline-ratings')[k]) > 0; });
    s.pref = truthyKeys(rd('marvel-ultimate-timeline-favorites'));
    var ep = rd('marvel-ultimate-timeline-episodes-v1');
    if (isObj(ep)) Object.keys(ep).forEach(function (ser) { var o = ep[ser]; if (!isObj(o)) return; Object.keys(o).forEach(function (e) { var v = o[e]; if (!isObj(v)) return;
      if (v.w) s.epv.push(ser + '/' + e); if (Number(v.r) > 0) s.epr.push(ser + '/' + e); if (typeof v.n === 'string' && v.n.trim()) s.epn.push(ser + '/' + e); }); });
    var at = rd('tva-atlante-v2');
    if (isObj(at)) {
      Object.keys(isObj(at.esp) ? at.esp : {}).forEach(function (id) { var v = at.esp[id]; (v && (v.t === 'a' || v.t === 'e') ? s.artefatto : s.dossier).push(id); });
      s.rel = Object.keys(isObj(at.rel) ? at.rel : {});
      s.hubdone = Object.keys(isObj(at.hub) ? at.hub : {});
      Object.keys(isObj(at.col) ? at.col : {}).forEach(function (c) { var ids = at.col[c] && Array.isArray(at.col[c].ids) ? at.col[c].ids : []; ids.forEach(function (i) { s.col.push(c + '|' + i); }); });
    }
    var q = rd('tvaquiz-lab-v1');
    if (isObj(q)) {
      s.quizN = isObj(q.stats) && typeof q.stats.games === 'number' && isFinite(q.stats.games) ? Math.max(0, Math.floor(q.stats.games)) : 0;
      var lv = isObj(q.campaign) && isObj(q.campaign.levels) ? q.campaign.levels : {};
      s.liv = Object.keys(lv).filter(function (k) { var v = lv[k]; return isObj(v) && Number(v.stars) > 0; });
    }
    return s;
  }
  var SETK = ['vis', 'nota', 'voto', 'pref', 'epv', 'epr', 'epn', 'dossier', 'artefatto', 'rel', 'col', 'hubdone', 'liv'];
  function istantanea(sig) { var o = { quizN: sig.quizN }; SETK.forEach(function (k) { o[k] = sig[k].slice().sort(); }); return o; }
  /* Confronto: elementi NUOVI rispetto all'istantanea (solo-crescita: ciò che è stato visto una volta non torna «nuovo» se tolto e rimesso). */
  function diff(prev, sig) {
    var ev = [];
    SETK.forEach(function (k) { var have = {}; (prev && prev[k] || []).forEach(function (x) { have[x] = 1; }); sig[k].forEach(function (id) { if (!own(have, id)) ev.push({ kind: k, id: id }); }); });
    var pn = prev && typeof prev.quizN === 'number' ? prev.quizN : 0; for (var n = pn + 1; n <= sig.quizN && n - pn <= 20; n++) ev.push({ kind: 'quiz', id: 'g' + n });
    return ev;
  }
  function unisci(prev, sig) {
    var o = { quizN: Math.max(sig.quizN, prev && prev.quizN || 0) };
    SETK.forEach(function (k) { var m = {}; (prev && prev[k] || []).forEach(function (x) { m[x] = 1; }); sig[k].forEach(function (x) { m[x] = 1; }); o[k] = Object.keys(m).sort().slice(0, 20000); }); return o;
  }

  /* ---------- stato locale ---------- */
  function nuovoLoc() { return { v: 1, snap: null, day: null, off: [], wk: null, ord: null, sost: null, lastC: null }; }
  function saneLoc(o) {
    var s = nuovoLoc(); if (!isObj(o)) return s;
    if (isObj(o.snap)) s.snap = o.snap;
    if (typeof o.day === 'string') s.day = o.day;
    if (Array.isArray(o.off)) s.off = o.off.filter(function (x) { return isObj(x) && typeof x.m === 'string'; }).slice(0, RAP_N).map(function (x) { return { m: x.m, done: !!x.done }; });
    if (typeof o.wk === 'string') s.wk = o.wk;
    if (isObj(o.ord) && typeof o.ord.c === 'string' && Array.isArray(o.ord.h)) s.ord = { c: o.ord.c, h: o.ord.h.map(function (n) { return Math.max(0, Math.floor(Number(n) || 0)); }).slice(0, 6), done: !!o.ord.done };
    if (isObj(o.sost)) { s.sost = {}; Object.keys(o.sost).forEach(function (t) { var v = o.sost[t]; if (TIPI.indexOf(t) >= 0 && isObj(v) && typeof v.m === 'string') s.sost[t] = { m: v.m, have: Math.max(0, Math.floor(Number(v.have) || 0)), done: !!v.done }; }); }
    if (typeof o.lastC === 'string') s.lastC = o.lastC;
    return s;
  }

  /* ---------- offerta (deterministica, mai irrealizzabile) ---------- */
  /* av: { vis:bool, nota:bool, … } = esiste almeno un'azione nuova eseguibile ADESSO per quel segnale (calcolato dall'app dai dati reali). */
  function modello(id) { for (var i = 0; i < MODELLI.length; i++) if (MODELLI[i].id === id) return MODELLI[i]; return null; }
  function scegli(day, dev, av, escludi) {
    var cand = MODELLI.filter(function (m) { return av[m.kind] && (!escludi || escludi.indexOf(m.id) < 0); });
    cand.sort(function (a, b) { return hash(day + '|' + dev + '|' + a.id) - hash(day + '|' + dev + '|' + b.id); });
    var out = [], sez = {};
    cand.forEach(function (m) { if (out.length < RAP_N && !sez[m.sez]) { out.push(m.id); sez[m.sez] = 1; } });
    cand.forEach(function (m) { if (out.length < RAP_N && out.indexOf(m.id) < 0) out.push(m.id); });
    return out;
  }
  function scegliCatena(wk, dev, av, ultima) {
    var cand = CATENE.filter(function (c) { return c.p.every(function (p) { return av[p[0]]; }); });
    if (!cand.length) return null;
    cand.sort(function (a, b) { return hash(wk + '|' + dev + '|' + a.id) - hash(wk + '|' + dev + '|' + b.id); });
    for (var i = 0; i < cand.length; i++) if (cand[i].id !== ultima) return cand[i];
    return cand[0];
  }
  function catena(id) { for (var i = 0; i < CATENE.length; i++) if (CATENE[i].id === id) return CATENE[i]; return null; }
  function sostId(id) { for (var i = 0; i < SOST.length; i++) if (SOST[i].id === id) return SOST[i]; return null; }

  /* ---------- tick: riconosce le azioni, assegna i crediti, aggiorna offerta e progressi ----------
     M = nucleo M0; st = registro permanente (modificato); loc = stato locale (modificato); sig = segnali correnti;
     ctx = { dev:'id dispositivo', av:{kind:bool}, classico:{tipo:true se NON più raggiungibile} }.  Restituisce { crediti:[...], cambiato:bool } */
  function tick(M, st, loc, sig, ctx, nowMs) {
    ctx = ctx || {}; var av = ctx.av || {}, dev = ctx.dev || 'x', out = { crediti: [], cambiato: false, baseline: false };
    var t = M.effectiveNow(st, nowMs), day = M.dayKey(t.now, st.clock.tz), wk = M.isoWeek(day);
    out.orologio = t.flag;
    /* nuovo giorno / nuova settimana */
    if (loc.day !== day) { loc.day = day; loc.off = scegli(day, dev, av).map(function (m) { return { m: m, done: false }; }); out.cambiato = true; }
    if (loc.wk !== wk) {
      if (loc.ord && loc.ord.done) loc.lastC = loc.ord.c;
      loc.wk = wk; loc.ord = null; loc.sost = null; out.cambiato = true;
    }
    /* completamenti già presenti nel registro (altro dispositivo, ripresa dopo ripristino) */
    loc.off.forEach(function (o) { if (!o.done && M.has(st, 'rap-' + day + '-' + o.m)) { o.done = true; out.cambiato = true; } });
    /* sostituzione di un Rapporto non completato diventato irrealizzabile */
    loc.off.forEach(function (o, i) { var m = modello(o.m); if (!o.done && m && !av[m.kind]) {
      var alt = scegli(day, dev, av, loc.off.map(function (x) { return x.m; })); if (alt.length) { loc.off[i] = { m: alt[0], done: false }; out.cambiato = true; } else { loc.off.splice(i, 1); out.cambiato = true; } } });
    /* se prima non c'erano abbastanza modelli, completa l'offerta (mai oltre 3) */
    if (loc.off.length < RAP_N) { var extra = scegli(day, dev, av, loc.off.map(function (x) { return x.m; })); extra.forEach(function (m) { if (loc.off.length < RAP_N) { loc.off.push({ m: m, done: false }); out.cambiato = true; } }); }
    /* Ordine della settimana */
    if (!loc.ord) { var c = scegliCatena(wk, dev, av, loc.lastC); if (c) { loc.ord = { c: c.id, h: c.p.map(function () { return 0; }), done: false }; out.cambiato = true; } }
    if (loc.ord && !loc.ord.done && M.has(st, 'ord-' + wk + '-' + loc.ord.c)) { loc.ord.done = true; out.cambiato = true; }
    /* missioni sostitutive (una per tipo di classica non più raggiungibile) */
    var cl = ctx.classico || {};
    if (!loc.sost) loc.sost = {};
    TIPI.forEach(function (tp) {
      if (cl[tp] && !loc.sost[tp]) {
        var used = Object.keys(loc.sost).map(function (k) { return loc.sost[k].m; });
        var cand = SOST.filter(function (s) { return used.indexOf(s.id) < 0 && (s.k === 'hubdone' ? av.hubdone !== false : av[s.k]); });
        cand.sort(function (a, b) { return hash(wk + '|' + dev + '|' + tp + a.id) - hash(wk + '|' + dev + '|' + tp + b.id); });
        if (cand.length) { loc.sost[tp] = { m: cand[0].id, have: 0, done: M.has(st, 'sost-' + wk + '-' + tp) }; out.cambiato = true; }
      }
    });
    /* baseline: prima esecuzione = nessun credito retroattivo */
    if (!loc.snap) { loc.snap = istantanea(sig); out.baseline = true; out.cambiato = true; return out; }
    var ev = diff(loc.snap, sig);
    ev.forEach(function (e) {
      var kinds = e.kind === 'artefatto' ? ['artefatto', 'dossier'] : [e.kind];
      /* 1) Rapporto del giorno (al massimo uno per azione) */
      for (var ki = 0; ki < kinds.length; ki++) {
        var done = false;
        for (var i = 0; i < loc.off.length; i++) {
          var o = loc.off[i], m = modello(o.m);
          if (o.done || !m || m.kind !== kinds[ki]) continue;
          if (!M.consume(st, 'r-' + kinds[ki], e.id, nowMs)) { done = true; break; }
          var g = M.grant(st, 'rap-' + day + '-' + o.m, RAP_XP, nowMs, { pool: 'rap' });
          o.done = true; out.cambiato = true; done = true;
          if (g.granted) out.crediti.push({ tipo: 'rapporto', id: o.m, xp: g.xp, cap: !!g.capped });
          sigillo(M, st, day, wk, nowMs, out);
          break;
        }
        if (done) break;
      }
      /* 2) Ordine della settimana (una stessa azione può servire anche un passo dell'Ordine) */
      if (loc.ord && !loc.ord.done) {
        var ch = catena(loc.ord.c);
        if (ch) for (var ki2 = 0; ki2 < kinds.length; ki2++) {
          var pi = -1; for (var p = 0; p < ch.p.length; p++) if (ch.p[p][0] === kinds[ki2] && loc.ord.h[p] < ch.p[p][1]) { pi = p; break; }
          if (pi < 0) continue;
          if (!M.consume(st, 'o-' + kinds[ki2], e.id, nowMs)) break;
          loc.ord.h[pi]++; out.cambiato = true;
          if (ch.p.every(function (q, j) { return loc.ord.h[j] >= q[1]; })) {
            var g2 = M.grant(st, 'ord-' + wk + '-' + ch.id, ORD_XP, nowMs, { pool: 'ordine' }); loc.ord.done = true;
            if (g2.granted) out.crediti.push({ tipo: 'ordine', id: ch.id, xp: g2.xp, cap: !!g2.capped });
          }
          break;
        }
      }
      /* 3) Sostitutive */
      TIPI.forEach(function (tp) {
        var s = loc.sost[tp]; if (!s || s.done) return; var def = sostId(s.m); if (!def || def.k !== e.kind) return;
        if (!M.consume(st, 's-' + e.kind, e.id, nowMs)) return;
        s.have++; out.cambiato = true;
        if (s.have >= def.n) { var g3 = M.grant(st, 'sost-' + wk + '-' + tp, SOST_XP, nowMs, { pool: 'sost' }); s.done = true; if (g3.granted) out.crediti.push({ tipo: 'sostituta', id: tp, xp: g3.xp, cap: !!g3.capped }); }
      });
    });
    var nuova = unisci(loc.snap, sig); if (JSON.stringify(nuova) !== JSON.stringify(loc.snap)) { loc.snap = nuova; out.cambiato = true; }
    return out;
  }
  /* Sigillo del giorno: 3 Rapporti nello stesso giorno → 1 sigillo (massimo 1/giorno, 3/settimana). Solo registrazione (le Stagioni sono M5). */
  function sigillo(M, st, day, wk, nowMs, out) {
    var D = st.days[day]; if (!D || D.rap < RAP_N || M.has(st, 'sigillo-' + day)) return;
    var n = 0; Object.keys(st.ric).forEach(function (k) { if (k.indexOf('sigillo-') === 0 && st.ric[k].d && M.isoWeek(st.ric[k].d) === wk) n++; });
    if (n >= SEAL_WEEK_MAX) return;
    var g = M.grant(st, 'sigillo-' + day, 0, nowMs, {}); if (g.granted) out.crediti.push({ tipo: 'sigillo', id: day, xp: 0 });
  }

  /* ---------- vista per l'interfaccia (sola lettura) ---------- */
  function vista(M, st, loc, nowMs) {
    var t = M.effectiveNow(st, nowMs), day = M.dayKey(t.now, st.clock.tz), wk = M.isoWeek(day), ws = M.weekStatus(st, nowMs);
    var rap = loc.off.map(function (o) { var m = modello(o.m) || { t: '', sez: '' }; var e = st.ric['rap-' + day + '-' + o.m]; return { id: o.m, sez: m.sez, t: m.t, done: !!(o.done || e), xp: e ? e.xp : RAP_XP, cap: !!(e && e.cap) }; });
    var ord = null, ch = loc.ord && catena(loc.ord.c);
    if (ch) { var oe = st.ric['ord-' + wk + '-' + ch.id]; ord = { id: ch.id, nome: ch.n, done: !!(loc.ord.done || oe), xp: oe ? oe.xp : ORD_XP, cap: !!(oe && oe.cap), passi: ch.p.map(function (p, i) { return { kind: p[0], t: KTXT[p[0]], n: p[1], have: Math.min(p[1], loc.ord.h[i] || 0) }; }) }; }
    var sost = []; TIPI.forEach(function (tp) { var s = loc.sost && loc.sost[tp]; if (!s) return; var d = sostId(s.m); if (!d) return; var e = st.ric['sost-' + wk + '-' + tp]; sost.push({ tipo: tp, nome: TIPO_NOME[tp], t: d.t, n: d.n, have: Math.min(d.n, s.have), done: !!(s.done || e), xp: e ? e.xp : SOST_XP, cap: !!(e && e.cap) }); });
    var sw = 0; Object.keys(st.ric).forEach(function (k) { if (k.indexOf('sigillo-') === 0 && st.ric[k].d && M.isoWeek(st.ric[k].d) === wk) sw++; });
    var D = st.days[day] || { rap: 0, xp: 0 };
    return { day: day, week: wk, rapporti: rap, rapFatti: D.rap, rapMax: RAP_N, ordine: ord, sostitute: sost,
      sigillo: { oggi: M.has(st, 'sigillo-' + day), settimana: sw, max: SEAL_WEEK_MAX },
      tetto: { usati: ws.weekXp, max: ws.weekCap, restanti: ws.weekLeft }, xpOggi: D.xp, orologio: t.flag };
  }

  var api = { LOC_KEY: LOC_KEY, MODELLI: MODELLI, CATENE: CATENE, SOST: SOST, TIPI: TIPI, TIPO_NOME: TIPO_NOME, RAP_XP: RAP_XP, ORD_XP: ORD_XP, SOST_XP: SOST_XP,
    estraiSegnali: estraiSegnali, istantanea: istantanea, diff: diff, unisci: unisci, nuovoLoc: nuovoLoc, saneLoc: saneLoc, scegli: scegli, scegliCatena: scegliCatena,
    tick: tick, vista: vista, hash: hash };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.tvaM1 = api;
})(typeof window !== 'undefined' ? window : globalThis);
