/* TVA Archives — Missioni ed Evolution 2.0 · M1 — SEGNALI REALI (adattatori in sola lettura) e DISPONIBILITÀ REALE.
   Nessuna modifica a Timeline, Episodi, Atlante, Quiz, Tessera: si osservano i dati già salvati (differenze rispetto a una base presa a pagina caricata),
   le viste dell'Atlante (stato `ST.a3`, solo lettura) e l'apertura reale delle schede (pagina `td-page`, con `toggle` come ripiego). Il Quiz gira in un'altra pagina: la sua istantanea è
   l'unico stato locale transitorio (se si perde, nessun credito retroattivo e nessun doppio accredito).
   Contratto per i moduli futuri: `window.tvaM1Segnali.emit({ k, id, g })` (es. `campCap` di M2). Nessuna rete oltre ai JSON dell'app, caricati in ritardo. */
(function (W) {
  'use strict';
  if (W.tvaM1Segnali) return;
  var D = W.document, E = W.tvaM1, LK = (E && E.LOC_KEY) || 'marvel-ultimate-timeline-missioni-v2-oggi';
  var P = 'marvel-ultimate-timeline-', NOREL = { copia: 1, segnaposto: 1, stessa_scheda: 1, correlato: 1 };
  var MESI12 = 365, RECENTE_G = 7, QUIZ_TOL = 60000, QUIZ_REFRESH = 30000;   /* Quiz: conta ciò che è stato giocato DOPO l'ultima istantanea osservata (nessun limite di ore) */
  var raw = {}, prev = null, mondo = { idx: null, g: null, quiz: null, ep: null, t0: 0, fine: false }, coda = [], osserv = { atl: null }, t0 = Date.now();

  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function rd(k) { try { var r = W.localStorage.getItem(k); if (r == null) return null; var c = raw[k]; if (c && c.r === r) return c.v; var v = JSON.parse(r); raw[k] = { r: r, v: v }; return v; } catch (e) { return null; } }
  function keys(o) { return isObj(o) ? Object.keys(o) : []; }
  function truthy(o) { return isObj(o) ? Object.keys(o).filter(function (k) { return o[k]; }) : []; }
  function set(a) { var o = {}; (a || []).forEach(function (x) { o[x] = 1; }); return o; }
  function has(a, x) { return Array.isArray(a) && a.indexOf(x) >= 0; }
  function hash8(s) { return E.hash(s).toString(16); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function giorniFa(n) { var d = new Date(Date.now() - n * 86400000); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function relKey(a, b, tipo, cl, ver) {   /* stessa regola di atlante2/a5.js (verificata dal test di parità) */
    if (cl !== 'n' || !(ver >= 1) || !a || !b || a === b || NOREL[tipo]) return null;
    if (tipo === 'famiglia_discendente') { tipo = 'famiglia_genitore'; var x = a; a = b; b = x; }
    if (tipo === 'famiglia_genitore') return a + '>' + b + '|' + tipo;
    return (a < b ? a + '|' + b : b + '|' + a) + '|' + tipo;
  }

  /* ---------- dati statici dell'app (caricamento in ritardo, same-origin, mai bloccante) ---------- */
  function get(u) { return W.fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); }); }
  function carica() {
    if (mondo.t0) return; mondo.t0 = Date.now();
    var fin = function () { mondo.fine = true; };
    var p1 = get('atlante2/data/index.json').then(function (d) { mondo.idx = d; }, function () {});
    var p2 = get('atlante2/data/nexus/g.json').then(function (d) { mondo.g = d; }, function () {});
    var p3 = get('missioni2/data/quiz.json').then(function (d) { mondo.quiz = d; }, function () {});
    var p4 = get('assets/episodes/index.json').then(function (ix) {
      var voci = ix && ix.voci || {}, byT = {}; Object.keys(voci).forEach(function (n) { var t = voci[n].tmdb; (byT[t] = byT[t] || []).push(n); });
      return Promise.all(Object.keys(byT).map(function (t) { return get('assets/episodes/' + t + '.json').then(function (f) { return { t: t, f: f }; }, function () { return null; }); })).then(function (fs) {
        var ep = {}, td = today(); fs.forEach(function (x) { if (!x) return; byT[x.t].forEach(function (n) { var s = voci[n].s, L = []; (x.f.stagioni || []).forEach(function (st) { if (s && +st.n !== +s) return; (st.episodi || []).forEach(function (e) { if (e.d && e.d <= td) L.push('S' + ('0' + st.n).slice(-2) + 'E' + ('0' + e.n).slice(-2)); }); }); if (L.length) ep[n] = L; }); });
        mondo.ep = ep;
      });
    }, function () {});
    Promise.all([p1, p2, p3, p4].map(function (p) { return p.catch(function () {}); })).then(fin, fin);
  }
  /* mondo derivato: titoli (guida), identità/universi/hub (indice), apparizioni e relazioni (Nexus) */
  var M2 = null;
  function derivati() {
    var sig = (mondo.idx ? 1 : 0) + (mondo.g ? 2 : 0) + (mondo.fine ? 4 : 0);
    if (M2 && M2.sig === sig) return M2;
    if (typeof W.marvelGetAltTimelineData !== 'function') return null;
    var td = today(), lim = giorniFa(MESI12), tit = {}, sagaT = {}, cats = {}, nomeSaga = {};
    D.querySelectorAll('li.card-wrap').forEach(function (li) { var c = li.querySelector('.watch-check[data-item]'); if (!c || li.classList.contains('card-variant')) return; cats[c.getAttribute('data-item')] = (li.getAttribute('data-cats') || '').split(/\s+/).filter(Boolean); });
    W.marvelGetAltTimelineData().forEach(function (d) {
      var n = ('000' + d.num).slice(-3); if (!cats[n] && !d.title) return; var h = hash8(d.saga);
      tit[n] = { n: n, nome: d.title, saga: d.saga, sagaH: h, rel: d.release || '', usc: !!d.release && d.release <= td, ric: !!d.release && d.release <= td && d.release >= lim, cats: cats[n] || [] };
      (sagaT[h] = sagaT[h] || []).push(n); nomeSaga[h] = String(d.saga).replace(/^\d[A-Z]? · /, '');
    });
    var atl = !!(mondo.idx && mondo.g), voci = {}, elig = [], hubs = [], uniDi = {}, red = atl ? mondo.idx.redirect || {} : {};
    (atl ? mondo.idx.voci : []).forEach(function (v) { voci[v.i] = v; if (v.t === 'h') hubs.push(v); else if (v.k !== 'c' && v.t !== 'm' && !v.s && !v.sv) elig.push(v); });
    var app = atl ? mondo.g.app || {} : {}, hubTit = {};
    hubs.forEach(function (h) { var o = {}; (h.pg || []).forEach(function (pg) { var id = red[pg] || pg; (app[id] || []).forEach(function (n) { o[n] = 1; }); }); hubTit[h.i] = Object.keys(o); });
    var rels = []; (atl ? mondo.g.r || [] : []).forEach(function (r) { var k = relKey(r[0], r[1], mondo.g.tipi[r[2]], r[3], r[4]); if (k) rels.push({ k: k, a: r[0], b: r[1] }); });
    var unis = {}; if (atl) Object.keys(mondo.idx.meta && mondo.idx.meta.universi || {}).forEach(function (u) { unis[u] = mondo.idx.meta.universi[u].n; });
    elig.forEach(function (v) { if (v.u) uniDi[v.u] = 1; });
    var eligSet = {}; elig.forEach(function (v) { eligSet[v.i] = 1; });
    M2 = { ok: true, atl: atl, sig: sig, red: red, eligSet: eligSet, tit: tit, sagaT: sagaT, nomeSaga: nomeSaga, voci: voci, elig: elig, hubs: hubs, hubTit: hubTit, app: app, rels: rels, unis: unis, uniList: Object.keys(unis) };
    return M2;
  }

  /* ---------- lettura dello stato (sola lettura) ---------- */
  function leggi() {
    var c = { vis: set(truthy(rd(P + 'watched'))), nota: {}, voto: {}, pref: set(truthy(rd(P + 'favorites'))), epv: {}, epr: {}, epn: {}, esp: {}, rel: set(keys((rd('tva-atlante-v2') || {}).rel)), col: {}, hubdone: set(keys((rd('tva-atlante-v2') || {}).hub)), tit: '', vet: {}, hist: [], lv: {}, pl: {}, dd: {} };
    var nn = rd(P + 'notes'); keys(nn).forEach(function (k) { var v = nn[k]; if (typeof v === 'string' ? v.trim() : v) c.nota[k] = 1; });
    var rr = rd(P + 'ratings'); keys(rr).forEach(function (k) { if (Number(rr[k]) > 0) c.voto[k] = 1; });
    var ep = rd(P + 'episodes-v1'); keys(ep).forEach(function (n) { var o = ep[n]; keys(o).forEach(function (e) { var v = o[e]; if (!isObj(v)) return; if (v.w) c.epv[n + '/' + e] = 1; if (Number(v.r) > 0) c.epr[n + '/' + e] = 1; if (typeof v.n === 'string' && v.n.trim()) c.epn[n + '/' + e] = 1; }); });
    var at = rd('tva-atlante-v2'); if (isObj(at)) {
      keys(at.esp).forEach(function (id) { c.esp[id] = at.esp[id] && at.esp[id].t || ''; });
      keys(at.col).forEach(function (cid) { var ids = at.col[cid] && Array.isArray(at.col[cid].ids) ? at.col[cid].ids : []; ids.forEach(function (i) { c.col[cid + '|' + i] = ids.length; }); });
    }
    var t2 = rd(P + 'tessera-v2'); if (isObj(t2)) {
      var ti = isObj(t2.titolo) ? t2.titolo : {}; c.tit = ti.modo === 'personale' && ti.testo ? 'p' + hash8(String(ti.testo).toLowerCase().trim()) : 'u';
      (Array.isArray(t2.vetrina) ? t2.vetrina : []).forEach(function (it) { if (isObj(it) && it.t && it.id) c.vet[it.t + ':' + it.id] = 1; });
    }
    var q = rd('tvaquiz-lab-v1'); if (isObj(q)) {
      var h = isObj(q.stats) && Array.isArray(q.stats.hist) ? q.stats.hist : []; c.hist = h.filter(function (g) { return isObj(g) && typeof g.ts === 'number'; }).map(function (g) { return { ts: g.ts, mode: g.mode, n: g.n, ok: g.ok }; });
      var lv = isObj(q.campaign) && isObj(q.campaign.levels) ? q.campaign.levels : {}; keys(lv).forEach(function (k) { c.lv[k] = Number(lv[k] && lv[k].stars) || 0; c.pl[k] = Number(lv[k] && lv[k].plays) || 0; });
      keys(q.daily).forEach(function (d) { if (q.daily[d] && q.daily[d].done) c.dd[d] = 1; });
    }
    return c;
  }
  function visitedUnis(esp, M) { var o = {}; Object.keys(esp).forEach(function (id) { var v = M.voci[id]; if (v && v.u) o[v.u] = 1; }); return o; }
  /* Q1 (D4, 04/12): elenco ESPLICITO delle modalità valide (stesso insieme di quiz2/core.js ELIGIBLE_MODES; allineamento verificato da tests/q1_core_test.js). Per i dati esistenti il risultato è identico a prima (tutte le modalità attuali tranne giornaliera/boss); le modalità nuove (Sopravvivenza, ripasso mirato…) non contano mai per errore. */
  var QUIZ_MODI = { sfida: 1, categoria: 1, misto: 1, allenamento: 1, ruota: 1, duello: 1, cpu: 1, campagna: 1, rapida: 1, ascesa: 1 };
  function validaQuiz(g) { return !!g && Object.prototype.hasOwnProperty.call(QUIZ_MODI, g.mode) && g.n >= 10 && g.ok / g.n >= 0.8; }

  /* ---------- eventi: differenze tra due letture (solo-crescita) ---------- */
  function eventi(a, c, st) {
    var ev = [], M = derivati(), vw = recenti(st);
    function nuovi(k) { return Object.keys(c[k]).filter(function (x) { return !a[k][x]; }); }
    nuovi('vis').forEach(function (n) { var t = M && M.tit[n]; var iniz = !!t && (M.sagaT[t.sagaH] || []).some(function (m) { return m !== n && a.vis[m]; }); ev.push({ k: 'vis', id: n, g: { num: n, sagaIniz: iniz, sagaH: t && t.sagaH || '', cats: t ? t.cats : [], ric: !!(t && t.ric) } }); });
    ['nota', 'voto', 'pref'].forEach(function (k) { nuovi(k).forEach(function (n) { ev.push({ k: k, id: n, g: { num: n, visto: !!c.vis[n] } }); }); });
    ['epv', 'epr', 'epn'].forEach(function (k) { nuovi(k).forEach(function (x) { ev.push({ k: k, id: x, g: { num: x.split('/')[0] } }); }); });
    var vu = M ? visitedUnis(a.esp, M) : {};
    nuovi('esp').forEach(function (id) {
      var v = M && M.voci[id], t = c.esp[id] || (v && v.t) || '', tit = M && M.app[id] || [], uni = v && v.u || '';
      var uniNuovo = !!uni && !vu[uni]; if (uni) vu[uni] = 1;
      ev.push({ k: 'dossier', id: id, g: { art: t === 'a' || t === 'e', uni: uni, tit: tit, uniNuovo: uniNuovo, recente: tit.some(function (n) { return vw[n]; }) } });
    });
    nuovi('rel').forEach(function (k) { var pt = k.split('|'), A, B; if (pt[0].indexOf('>') >= 0) { var q = pt[0].split('>'); A = q[0]; B = q[1]; } else { A = pt[0]; B = pt[1]; }
      var ta = M && M.app[A] || [], tb = M && M.app[B] || []; ev.push({ k: 'rel', id: k, g: { tit: ta.filter(function (n) { return has(tb, n); }) } }); });
    var colV = {}; nuovi('col').forEach(function (k) {   /* A6: UN solo credito per VOCE (mai per coppia raccolta/voce): la stessa voce in raccolte diverse non rigenera nulla */
      var v = k.split('|').slice(1).join('|'); if (!v || colV[v] || vociColCons(st)[v]) return; colV[v] = 1; ev.push({ k: 'col', id: v, g: { n: c.col[k] } }); });
    nuovi('hubdone').forEach(function (h) { ev.push({ k: 'hubdone', id: h, g: {} }); });
    if (c.tit && c.tit !== a.tit) ev.push({ k: 'tit', id: c.tit, g: {} });
    Object.keys(c.vet).forEach(function (x) { if (!a.vet[x]) ev.push({ k: 'vet', id: x, g: {} }); });
    return ev;
  }
  function vociColCons(st) {   /* voci già accreditate dal Rapporto «raccolta»: chiavi nuove (r-col:<voce>) e storiche (r-col:<raccolta>|<voce>) */
    var o = {}; if (st && st.cons) Object.keys(st.cons).forEach(function (k) { if (k.indexOf('r-col:') !== 0) return; var r = k.slice(6), i = r.indexOf('|'); o[i >= 0 ? r.slice(i + 1) : r] = 1; }); return o; }
  function recenti(st) { var o = {}, lim = giorniFa(RECENTE_G); if (st && st.cons) Object.keys(st.cons).forEach(function (k) { if (k.indexOf('vw:') === 0 && st.cons[k] >= lim) o[k.slice(3)] = 1; }); return o; }

  /* ---------- Quiz (istantanea persistente locale: la pagina del Quiz è un altro documento) ---------- */
  function leggiLoc() { try { var v = JSON.parse(W.localStorage.getItem(LK) || 'null'); return isObj(v) && isObj(v.q) ? v : { v: 2, q: null }; } catch (e) { return { v: 2, q: null }; } }
  function scriviLoc(l) { try { W.localStorage.setItem(LK, JSON.stringify(l)); } catch (e) {} }
  function quizEventi(l, c, nowMs) {
    var ev = [], snap = { h: c.hist.map(function (g) { return g.ts; }).slice(-40), lv: c.lv, pl: c.pl, dd: Object.keys(c.dd).slice(-60), t: nowMs }, q = l.q;
    if (!q) { l.q = snap; return { ev: ev, cambiato: true }; }
    /* una partita è «nuova» solo se non era nell'istantanea E conclusa dopo l'ultimo momento osservato: ripristini di backup, cambi di dispositivo e storie importate
       (partite più vecchie dell'istantanea) non generano crediti, mentre una partita giocata ore dopo l'uscita dall'app conta regolarmente */
    var t0q = typeof q.t === 'number' ? q.t : nowMs, nuova = function (g) { return g.ts >= t0q - QUIZ_TOL && g.ts <= nowMs + 3600000; };
    var recent = c.hist.some(nuova);
    var visti = set(q.h); c.hist.forEach(function (g) { if (!visti[g.ts] && nuova(g) && validaQuiz(g)) ev.push({ k: 'quiz', id: 'g' + g.ts, g: {} }); });
    if (recent) {
      Object.keys(c.lv).forEach(function (id) { if (c.lv[id] > 0 && !((q.lv || {})[id] > 0)) ev.push({ k: 'liv', id: id, g: {} }); });
      var man = mondo.quiz; if (man) man.worlds.forEach(function (w) { var np = 0, op = 0; w.levels.forEach(function (l2) { np += c.pl[l2.id] || 0; op += (q.pl || {})[l2.id] || 0; }); if (np > 0 && op === 0) ev.push({ k: 'mondo', id: w.id, g: {} }); });
      var ds = set(q.dd); Object.keys(c.dd).forEach(function (d) { if (!ds[d] && d === today()) ev.push({ k: 'sigq', id: d, g: {} }); });
    }
    if (!ev.length && !recent && nowMs - t0q < QUIZ_REFRESH) { snap = q; return { ev: ev, cambiato: false }; }
    l.q = snap; return { ev: ev, cambiato: ev.length > 0 || JSON.stringify(q) !== JSON.stringify(snap) };
  }

  /* ---------- osservatori (Atlante e schede della Timeline) ---------- */
  function a3() { try { var C = W.tvaA3Ctx && W.tvaA3Ctx(); return C && C.api && C.api.ST && C.api.ST.a3 || null; } catch (e) { return null; } }
  var vistaAtl = { key: '', since: 0, done: {}, base: false }, vistaTit = { key: '', since: 0, done: {} };
  function idCanon(id) { var r = mondo.idx && mondo.idx.redirect || {}; return r[id] || id; }
  function osservaAtlante(nowMs, c, st) {
    var s = a3(), key = '', ev = [], cons = st && st.cons || {};
    if (s && s.v === 'hub' && s.id) key = 'hub|' + s.id;
    else if (s && s.v === 'dos' && s.id) key = 'dos|' + s.id;
    else if (s && s.v === 'cp' && s.ua && s.ub && s.ua !== s.ub) key = 'cp|' + [s.ua, s.ub].sort().join('|');
    else if (s && s.v === 'pc' && s.a && s.b && s.a !== s.b) { var out = D.querySelector('.a4-out'); if (out && out.children.length && !out.querySelector('.empty')) key = 'pc|' + [s.a, s.b].sort().join('|'); }
    if (key !== vistaAtl.key || D.hidden) {   /* cambio di vista o schermata non visibile: la permanenza riparte da zero */
      vistaAtl.key = D.hidden ? '' : key; vistaAtl.since = nowMs; vistaAtl.base = !!(key.indexOf('dos|') === 0 && (c.esp[s.id] || c.esp[idCanon(s.id)]));   /* «già esplorato» = lo era PRIMA di aprire la vista */
      return ev;
    }
    if (!key || vistaAtl.done[key]) return ev;
    var tipo = key.split('|')[0], need = tipo === 'hub' || tipo === 'dos' ? 10000 : 2000; if (nowMs - vistaAtl.since < need) return ev;
    vistaAtl.done[key] = 1; var M = derivati();
    if (tipo === 'hub') {
      ev.push({ k: 'hub', id: s.id, g: { tit: M && M.hubTit[s.id] || [] } });
      if (cons['r-hub:' + s.id] || c.hubdone[s.id]) ev.push({ k: 'rhub', id: s.id, g: {} });   /* rinnovabile: solo per un hub già esplorato (mai doppio credito con la prima visita) */
    }
    else if (tipo === 'cp') { var vu = M ? visitedUnis(c.esp, M) : {}; ev.push({ k: 'cp', id: key.slice(3), g: { ua: s.ua, ub: s.ub, vA: !!vu[s.ua], vB: !!vu[s.ub] } });
      if (cons['r-cp:' + key.slice(3)]) ev.push({ k: 'rcp', id: key.slice(3), g: {} }); }
    else if (tipo === 'dos') { if (vistaAtl.base) { var vv = M && (M.voci[s.id] || M.voci[idCanon(s.id)]); ev.push({ k: 'rdos', id: idCanon(s.id), g: { uni: vv && vv.u || '', tit: M && (M.app[idCanon(s.id)] || M.app[s.id]) || [] } }); } }
    else ev.push({ k: 'pc', id: key.slice(3), g: {} });
    return ev;
  }
  /* Scheda di un titolo (pagina `td-page`) consultata ≥ 10 s con la schermata visibile: nessuna visione richiesta; solo saghe già iniziate (le altre sono il Rapporto «apri la scheda» a scorta) */
  function osservaScheda(nowMs, c) {
    var li = D.querySelector('li.card-wrap.td-page'), ck = li && !li.classList.contains('card-variant') && li.querySelector('.watch-check[data-item]'), n = ck ? ck.getAttribute('data-item') : '', ev = [];
    if (n !== vistaTit.key || D.hidden) { vistaTit.key = D.hidden ? '' : n; vistaTit.since = nowMs; return ev; }
    if (!n || vistaTit.done[n] || nowMs - vistaTit.since < 10000) return ev;
    vistaTit.done[n] = 1; var M = derivati(), t = M && M.tit[n]; if (!t) return ev;
    if ((M.sagaT[t.sagaH] || []).some(function (m) { return c.vis[m]; })) ev.push({ k: 'rtit', id: n, g: { num: n, anno: t.rel ? String(t.rel).slice(0, 4) : '' } });
    return ev;
  }
  /* L'app apre la scheda di un titolo come PAGINA (`li.card-wrap.td-page`): il <details> viene richiuso subito, quindi `toggle` non è il segnale reale.
     Si osserva la comparsa della classe `td-page` (apertura reale) e, come ripiego, `toggle` con details aperto. */
  function aperturaScheda(li) {
    try {
      if (!li || !li.classList || li.classList.contains('card-variant')) return;
      var ck = li.querySelector('.watch-check[data-item]'); if (!ck) return;
      var n = ck.getAttribute('data-item'), M = derivati(); if (!M || !M.tit[n]) return;
      var c = leggi(); if ((M.sagaT[M.tit[n].sagaH] || []).some(function (m) { return c.vis[m]; })) return;   /* la saga è già iniziata */
      coda.push({ k: 'apriSaga', id: n, g: { num: n, saga: M.tit[n].sagaH } });
    } catch (x) { /* mai bloccare l'app */ }
  }
  function onToggle(e) { try { var d = e.target; if (!d || d.tagName !== 'DETAILS' || !d.open || !d.classList.contains('card')) return; aperturaScheda(d.closest('li.card-wrap')); } catch (x) {} }
  try {
    new MutationObserver(function (list) {
      list.forEach(function (m) { var li = m.target; if (li && li.classList && li.classList.contains('card-wrap') && li.classList.contains('td-page') && (m.oldValue || '').split(/\s+/).indexOf('td-page') < 0) aperturaScheda(li); });
    }).observe(D, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  } catch (x) {}

  /* ---------- disponibilità REALE: ogni modello è offerto solo se esiste un'azione nuova realizzabile oggi ---------- */
  function disponibilita(c, st) {
    var M = derivati(), av = { rap: {}, chain: {}, sost: {} }, cls = {}, saghe = [];
    var okT = !!M, okM = !!M && M.atl, T = okT ? M.tit : {}, cons = st && st.cons || {};
    var usc = Object.keys(T).filter(function (n) { return T[n].usc; });
    var nonVisti = usc.filter(function (n) { return !c.vis[n]; });
    var iniz = function (h) { return (M.sagaT[h] || []).some(function (m) { return c.vis[m]; }); };
    var visSagaIniz = okT ? nonVisti.filter(function (n) { return iniz(T[n].sagaH); }) : [];
    var apriSaga = okT ? nonVisti.filter(function (n) { return !iniz(T[n].sagaH) && !cons['r-apriSaga:' + n]; }) : [];
    var senzaNota = usc.filter(function (n) { return !c.nota[n]; }), senzaVoto = usc.filter(function (n) { return !c.voto[n]; }), senzaPref = usc.filter(function (n) { return !c.pref[n]; });
    var unexp = okM ? M.elig.filter(function (v) { return !c.esp[v.i]; }) : [];
    var vu = okM ? visitedUnis(c.esp, M) : {}, vw = recenti(st), tituloRec = Object.keys(vw);
    var unexpArt = unexp.filter(function (v) { return v.t === 'a' || v.t === 'e'; }), unexpUniNuovo = unexp.filter(function (v) { return v.u && !vu[v.u]; });
    var unexpRec = unexp.filter(function (v) { return (M.app[v.i] || []).some(function (n) { return vw[n]; }); });
    var hubLib = okM ? M.hubs.filter(function (h) { return !cons['r-hub:' + h.i]; }) : [];
    var relNuove = okM ? M.rels.filter(function (r) { return !c.rel[r.k]; }) : [];
    var visUnis = Object.keys(vu), tutte = okM ? M.uniList : [];
    var cpLib = []; (function () { for (var i = 0; i < tutte.length && cpLib.length < 3; i++) for (var j = i + 1; j < tutte.length && cpLib.length < 3; j++) { var k = [tutte[i], tutte[j]].sort().join('|'); if (!cons['r-cp:' + k]) cpLib.push([tutte[i], tutte[j]]); } })();
    var epDisp = function (campo) { var n = 0; if (mondo.ep) Object.keys(mondo.ep).forEach(function (s) { mondo.ep[s].forEach(function (e) { if (!c[campo][s + '/' + e]) n++; }); }); return n; };
    var q = quizDisp(c), tessV = vetDisp(c, cons);
    var M0 = W.tvaM0, X1 = !M0 || !st || !st.clock || !E.usatoSett(M0, st, 'r-tit:', M0.isoWeek(M0.dayKey(Date.now(), st.clock.tz)));
    var r = av.rap;
    r.T1 = nonVisti.length > 0; r.T2 = senzaNota.length > 0; r.T3 = senzaVoto.length > 0; r.T4 = senzaPref.length > 0; r.T5 = visSagaIniz.length > 0; r.T6 = apriSaga.length > 0;
    r.E1 = epDisp('epv') > 0; r.E2 = epDisp('epr') > 0; r.E3 = epDisp('epn') > 0;
    r.A1 = unexp.length > 0; r.A2 = hubLib.length > 0; r.A3 = unexpArt.length > 0; r.A4 = relNuove.length > 0; r.A5 = cpLib.length > 0; var colCons = vociColCons(st); r.A6 = okM && M.elig.some(function (v) { return !colCons[v.i]; });
    r.A7 = okM && M.elig.length >= 2; r.A8 = unexpUniNuovo.length > 0; r.A9 = unexpRec.length > 0;
    r.Q1 = q.q1; r.Q2 = q.mondo; r.Q3 = q.liv; r.Q4 = q.sig; r.X1 = !!X1; r.X2 = tessV;
    /* RINNOVABILI (riserva): disponibilità indipendente dalle scorte di contenuti unici (conta solo ciò che è già stato esplorato/visitato, mai ciò che resta da scoprire) */
    var esplId = okM ? Object.keys(c.esp) : [], esplUni = {}; esplId.forEach(function (id) { var v = M.voci[id] || M.voci[idCanon(id)]; if (v && v.u) esplUni[v.u] = 1; });
    var hubGia = okM && M.hubs.some(function (h) { return cons['r-hub:' + h.i] || c.hubdone[h.i]; }), cpGia = Object.keys(cons).some(function (k) { return k.indexOf('r-cp:') === 0; });
    var anni = {}, titIniz = okT ? usc.filter(function (n) { return iniz(T[n].sagaH); }) : []; titIniz.forEach(function (n) { if (T[n].rel) anni[String(T[n].rel).slice(0, 4)] = 1; });
    r.R1 = okM && esplId.length > 0; r.R2 = !!hubGia; r.R3 = okM && cpGia; r.R4 = titIniz.length > 0;
    if (!okM) ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9'].forEach(function (k) { r[k] = false; });
    if (!okT) ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'].forEach(function (k) { r[k] = false; });
    /* saghe in corso (≥1 titolo visto e ≥1 non visto) per l'Ordine «Saga in corso» */
    if (okT) Object.keys(M.sagaT).forEach(function (h) { var L = M.sagaT[h].filter(function (n) { return T[n] && T[n].usc; }); if (L.some(function (n) { return c.vis[n]; }) && L.some(function (n) { return !c.vis[n]; })) saghe.push(h); });
    /* fattibilità delle catene con i LEGAMI (stessa saga/serie/universo/personaggio) */
    var identDi = function (n) { return unexp.filter(function (v) { return has(M.app[v.i] || [], n); }).length > 0; };
    var feas = {};
    if (okM && okT) {
      feas.O1 = visSagaIniz.some(identDi) && q.q1;
      feas.O2 = usc.some(function (n) { return c.vis[n] && !c.nota[n] && relNuove.some(function (rr) { return has(M.app[rr.a] || [], n) && has(M.app[rr.b] || [], n); }); }) && senzaVoto.length > 0;
      var coppie = false; (function () { var byC = {}; nonVisti.forEach(function (n) { T[n].cats.forEach(function (ct) { (byC[ct] = byC[ct] || []).push(n); }); });
        Object.keys(byC).forEach(function (ct) { var L = byC[ct]; if (L.length >= 2 && hubLib.some(function (h) { return L.some(function (n) { return has(M.hubTit[h.i] || [], n); }); })) coppie = true; }); })();
      feas.O3 = coppie && unexp.length >= 3;
      feas.O4 = !!mondo.ep && Object.keys(mondo.ep).some(function (s) { return mondo.ep[s].some(function (e) { return !c.epv[s + '/' + e]; }) && !c.nota[s] && identDi(s); });
      feas.O5 = unexpUniNuovo.length > 0 && cpLib.length > 0 && visUnis.length > 0 && M.elig.length >= 2;
      feas.O6 = nonVisti.some(identDi) && senzaPref.length > 0;
      var du = {}; unexp.forEach(function (v) { if (v.u) du[v.u] = 1; }); feas.O7 = Object.keys(du).length >= 3 && q.q1 && senzaVoto.length > 0;
      feas.O8 = nonVisti.some(function (n) { return T[n].ric && !c.nota[n] && identDi(n); });
      feas.O9 = saghe.length > 0 && unexp.length > 0;
      feas.O10 = hubLib.length > 0 && relNuove.length > 0 && cpLib.length > 0;
    }
    feas.O11 = !!q.q1;
    feas.O12 = okM && M.hubs.length > 0 && tutte.length >= 2 && M.elig.length >= 2;
    feas.O13 = okM && M.hubs.length > 0 && Object.keys(esplUni).length >= 3;
    feas.O14 = okM && okT && Object.keys(anni).length >= 3 && esplId.some(function (id) { return (M.app[idCanon(id)] || M.app[id] || []).length > 0; });
    E.CATENE.forEach(function (ch) { av.chain[ch.id] = !!feas[ch.id]; });
    var du2 = {}; unexpUniNuovo.forEach(function (v) { du2[v.u] = 1; });
    var s = av.sost; s.S1 = Object.keys(du2).length >= 3; s.S2 = okM && M.hubs.some(function (h) { return !c.hubdone[h.i]; }); s.S3 = !!(W.tvaCamp && W.tvaCamp.disponibile(st, campCtx(c, M))); s.S4 = senzaVoto.length >= 3; s.S5 = senzaNota.length >= 2; s.S6 = r.A7; s.S7 = relNuove.length >= 5; s.S8 = unexpArt.length >= 5;
    /* classiche non più raggiungibili (snapshot di inizio settimana della classica, in sola lettura) */
    var info = W.marvelMissioniInfo && W.marvelMissioniInfo.stato, snap = rd(P + 'missione-snapshot'), wkSnap = snap && Array.isArray(snap.visti) ? set(snap.visti) : null;
    if (info && wkSnap && okT) {
      var nonVistiInizio = usc.filter(function (n) { return !wkSnap[n]; }).length, mi = W.marvelMissioniInfo, sg = mi.saga;
      cls.settimanale = nonVistiInizio < 3;                                                   /* meno di 3 titoli nuovi possibili: la guida non è più raggiungibile */
      cls.tematica = !info.tematica.cat || !(mi.tematica && mi.tematica.ids && mi.tematica.ids.length);   /* categoria esaurita a inizio settimana */
      cls.saga = !sg || !sg.nome || (sg.ids || []).every(function (n) { return wkSnap[n]; });             /* nessuna saga, o saga già tutta vista a inizio settimana */
      var cand = []; D.querySelectorAll('li.card-wrap[data-tag="rosso"]').forEach(function (li) { var ck = li.querySelector('.watch-check[data-item]'); if (ck && (li.getAttribute('data-cats') || '').split(' ').indexOf('legacy') >= 0 && !li.classList.contains('card-variant')) cand.push(ck.getAttribute('data-item')); });
      cls.segreta = cand.length === 0 || cand.every(function (n) { return wkSnap[n]; });    /* nessun titolo nascosto da scoprire (nessuna rivelazione di spoiler: non si indica quale) */
    }
    return { av: av, cls: cls, saghe: saghe };
  }
  function quizDisp(c) {
    var man = mondo.quiz, o = { q1: !!man, mondo: false, liv: false, sig: false };
    if (!man) return o;
    var tot = 0; man.worlds.forEach(function (w) { w.levels.forEach(function (l) { tot += c.lv[l.id] || 0; }); });
    man.worlds.forEach(function (w) {
      if (tot < w.stars) return; var req = w.levels.filter(function (l) { return !l.opt; }), np = 0;
      w.levels.forEach(function (l, i) { np += c.pl[l.id] || 0; });
      var sbl = w.levels.filter(function (l) { if (l.opt) return (c.lv[l.after] || 0) >= 1; var ix = req.indexOf(l); return ix === 0 || (c.lv[req[ix - 1].id] || 0) >= 1; });
      if (np === 0 && sbl.length) o.mondo = true; if (sbl.some(function (l) { return !(c.lv[l.id] > 0); })) o.liv = true;
    });
    o.sig = !c.dd[today()]; return o;
  }
  function vetDisp(c, cons) { for (var n = 0; n < 56; n++) { var k = 'emblema:e' + n; if (!c.vet[k] && !cons['r-vet:' + k]) return true; } return false; }

  /* ---------- API ---------- */
  function rileva(st, nowMs) {
    carica(); var c = leggi(), l = leggiLoc(), ev = coda.splice(0);
    if (!prev) { if (nowMs - t0 < 2500) return { ev: [], ctx: contesto(c, st), base: false }; prev = c; }
    else { var a = prev; ev = ev.concat(eventi(a, c, st)); prev = c; }
    ev = ev.concat(osservaAtlante(nowMs, c, st), osservaScheda(nowMs, c));
    var qe = quizEventi(l, c, nowMs); ev = ev.concat(qe.ev); if (qe.cambiato) scriviLoc(l);
    return { ev: ev, ctx: contesto(c, st) };
  }
  /* dati reali per le Campagne (M2): sola lettura dello stato già letto; nessuna rete */
  /* ---------- M3 · Evolution: contatori reali in SOLA LETTURA (nessuna scrittura; le registrazioni monotone le fa tvaEvo nel registro permanente) ---------- */
  function arcadeCompletati() {   /* Arcade non ha un registro cumulativo: si leggono i salvataggi esistenti. Definizione operativa di «completato» (da approvare): Who Am I = sfida vinta; Time Crisis = sfida con punteggio; Escape = episodio con 4 enigmi risolti; Draft = partita conclusa. Solo prestigio, mai XP. */
    var out = [], L = 0, i, k, v;
    try { L = W.localStorage.length; } catch (e) { return out; }
    for (i = 0; i < L && i < 4000; i++) {
      try { k = W.localStorage.key(i) || ''; } catch (e) { continue; }
      var m = null;
      if (k.indexOf('tva-who-daily-v1-') === 0) { v = rd(k); m = isObj(v) && v.won === true ? { g: 'who-am-i', id: k.slice(17, 40) } : null; }
      else if (k.indexOf('tva-crisis-daily-v1:') === 0) { v = rd(k); m = isObj(v) && Number.isInteger(v.score) && v.score > 0 ? { g: 'time-crisis', id: k.slice(20, 43) } : null; }
      else if (k.indexOf('tva-escape-v2:') === 0) { v = rd(k); var sv = isObj(v) && isObj(v.solved) ? v.solved : v; m = isObj(sv) && Object.keys(sv).filter(function (x) { return sv[x] === true; }).length >= 4 ? { g: 'escape', id: k.slice(14, 40).replace(/[^a-z0-9-]/gi, '').toLowerCase() || 'ep' } : null; }
      if (m && /^[A-Za-z0-9._-]{1,30}$/.test(m.id)) out.push(m);
    }
    var d = rd('tva-draft-save-v2'); if (isObj(d) && d.phase === 'done' && typeof d.seed === 'string' && d.seed) out.push({ g: 'draft', id: hash8(d.seed) });
    return out;
  }
  function evoCtx(c, M, pronto) {
    var T = M ? M.tit : {}, vis = Object.keys(c.vis).filter(function (n) { return T[n]; }), sag = {}; vis.forEach(function (n) { sag[T[n].sagaH] = 1; });
    var elig = M ? M.eligSet : {}, esp = {}; Object.keys(c.esp).forEach(function (id) { var k = M && M.red[id] || id; if (elig[k]) esp[k] = 1; });
    var un = M ? visitedUnis(c.esp, M) : {}, rel = Object.keys(c.rel);
    var q = []; c.hist.forEach(function (g) { if (validaQuiz(g)) q.push(g.ts); });
    var mondi = []; if (mondo.quiz && mondo.quiz.worlds) mondo.quiz.worlds.forEach(function (w) { if (w.levels.some(function (l) { return (c.pl[l.id] || 0) > 0; })) mondi.push(w.id); });
    var at = rd('tva-atlante-v2'), uniDone = isObj(at) ? keys(at.uni).slice(0, 400) : [];
    return { pronto: !!pronto, tit: vis.length, sag: Object.keys(sag).length, nota: Object.keys(c.nota).filter(function (n) { return T[n]; }).length, voto: Object.keys(c.voto).filter(function (n) { return T[n]; }).length,
      ep: Object.keys(c.epv).length, dos: Object.keys(esp).length, uni: Object.keys(un).length, rel: rel.length, quiz: q, mondi: mondi, arcade: arcadeCompletati(), uniDone: uniDone,
      confrontoPrima: !!(isObj(at) && isObj(at.ric) && at.ric['primo-confronto']) };
  }
  function campCtx(c, M, pronto) {
    var T = M ? M.tit : {};
    return { pronto: pronto !== undefined ? pronto : (!!M && mondo.fine), vis: c.vis, esp: c.esp, app: M ? M.app : {}, elig: M ? M.eligSet : {}, red: M ? M.red : {}, hubTit: M ? M.hubTit : {}, tit: T, nomeTit: function (n) { return T[n] ? T[n].nome : n; } };
  }
  function obCtx(c, M) {   /* M5.1: avanzamento reale per saga (solo titoli USCITI della saga), sola lettura */
    var sg = {}; if (M) Object.keys(M.sagaT).forEach(function (h) { var L = M.sagaT[h].filter(function (n) { return M.tit[n] && M.tit[n].usc; }); if (L.length) sg[h] = { n: M.nomeSaga[h] || 'Saga', tot: L.length, vis: L.filter(function (n) { return c.vis[n]; }).length }; });
    return { sagas: sg };
  }
  var cacheCtx = null, cacheT = 0, cacheDay = '', cachePronto = false;
  function contesto(c, st) {
    var M = derivati(), now = Date.now(), pronto = !!M && mondo.fine;
    if (!cacheCtx || now - cacheT > 15000 || cacheDay !== today() || cachePronto !== !!pronto) { var d = disponibilita(c, st); cacheCtx = d; cacheT = now; cacheDay = today(); cachePronto = !!pronto; }   /* mai una disponibilità calcolata prima che i dati reali fossero caricati */
    var T = M ? M.tit : {};
    var Wn = { nomeTit: function (n) { return T[n] ? T[n].nome : n; }, nomeUni: function (u) { return M && M.unis[u] ? M.unis[u] : u; }, nomeSaga: function (h) { return M && M.nomeSaga[h] || 'saga'; } };
    return { pronto: !!pronto, av: cacheCtx.av, cls: cacheCtx.cls, saghe: cacheCtx.saghe, W: Wn, camp: campCtx(c, M, !!pronto), evo: evoCtx(c, M, !!pronto && !!(M && M.atl)), ob: obCtx(c, M) };
  }
  function emit(e) { if (e && typeof e.k === 'string' && typeof e.id === 'string') coda.push({ k: e.k, id: String(e.id).slice(0, 120), g: isObj(e.g) ? e.g : {} }); }
  function invalida() { cacheCtx = null; }
  D.addEventListener('toggle', onToggle, true);
  W.tvaM1Segnali = { rileva: rileva, emit: emit, invalida: invalida, relKey: relKey, quizValida: validaQuiz, dati: function () { return { mondo: mondo, derivati: derivati() }; } };
})(window);
