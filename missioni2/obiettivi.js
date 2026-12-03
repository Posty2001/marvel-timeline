/* TVA Archives — Missioni ed Evolution 2.0 · M5.1 «I miei obiettivi» — NUCLEO PURO (nessun DOM, nessuna rete; testabile in Node).
   Fino a 3 obiettivi ATTIVI contemporaneamente (i completati non occupano posti). Sette tipologie:
     saga (completare una saga: tutti i titoli USCITI della saga), titoli / episodi / dossier / universi (N nuovi DA QUANDO crei l'obiettivo: il conteggio parte dalla creazione,
     i progressi già esistenti NON si contano), campagna (usa il progresso reale: capitoli già chiusi inclusi), sigillo (sigillo di specializzazione: requisiti reali già maturati inclusi).
   Nessun XP, nessuna scadenza, nessuna penalità, nessun obbligo. Il completamento si registra UNA volta (giorno) ed è permanente. Eliminare un obiettivo non tocca alcun progresso dell'app
   (lascia solo un «tombstone» per la sincronizzazione). Dati nel campo opzionale `ob` del registro `missioni-v2` (quindi: backup, importa/esporta e sincronizzazione già coperti). */
(function (root) {
  'use strict';
  var MAX_ATTIVI = 3, MAX_TOT = 12;
  var TIPI = [
    { id: 'saga', n: 'Completa una saga', q: false },
    { id: 'titoli', n: 'Guarda dei titoli', q: true, u: 'titoli', max: 100 },
    { id: 'episodi', n: 'Guarda degli episodi', q: true, u: 'episodi', max: 500 },
    { id: 'dossier', n: 'Esplora dei dossier', q: true, u: 'dossier', max: 100 },
    { id: 'universi', n: 'Visita degli universi', q: true, u: 'universi', max: 30 },
    { id: 'campagna', n: 'Concludi una campagna', q: false },
    { id: 'sigillo', n: 'Ottieni un sigillo di specializzazione', q: false }
  ];
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function tipo(id) { for (var i = 0; i < TIPI.length; i++) if (TIPI[i].id === id) return TIPI[i]; return null; }
  function giorno(M, st, now) { return M.dayKey(M.effectiveNow(st, now).now, st.clock.tz); }
  function nuovoId(st, now) { var id, k = 0; do { id = 'g' + (now + k).toString(36) + Math.floor(Math.random() * 1296).toString(36); k++; } while (st.ob && own(st.ob, id)); return id.slice(0, 20); }
  function vivi(st) { var o = st.ob || {}; return Object.keys(o).filter(function (i) { return !o[i].x; }); }
  function attivi(st) { var o = st.ob || {}; return vivi(st).filter(function (i) { return !o[i].d; }); }
  /* istantanea dei progressi reali (costruita dal chiamante dai dati dell'app): { pronto, tit, ep, dos, uni, sagas:{h:{n,tot,vis}}, camp:{id:{n,fatti,tot,conclusa}}, seal:{'s:i':{n,got,fatti,tot}} } */
  function corrente(tp, snap) { return tp === 'titoli' ? snap.tit : tp === 'episodi' ? snap.ep : tp === 'dossier' ? snap.dos : tp === 'universi' ? snap.uni : 0; }
  function progresso(g, snap) {
    snap = snap || {}; var r = { have: 0, need: 1, ok: false, pronto: !!snap.pronto, testo: '', nome: '' };
    if (g.t === 'saga') { var s = snap.sagas && snap.sagas[g.p.h]; if (!s) { r.nome = 'Saga'; r.testo = 'dati non disponibili'; r.pronto = false; return r; } r.nome = s.n; r.need = Math.max(1, s.tot); r.have = Math.min(s.vis, r.need); r.ok = s.tot > 0 && s.vis >= s.tot; r.testo = r.have + ' di ' + r.need + ' titoli usciti'; return r; }
    if (g.t === 'campagna') { var c = snap.camp && snap.camp[g.p.id]; if (!c) { r.nome = 'Campagna'; r.testo = 'dati non disponibili'; r.pronto = false; return r; } r.nome = c.n; r.need = Math.max(1, c.tot); r.have = c.conclusa ? r.need : Math.min(c.fatti, r.need); r.ok = !!c.conclusa; r.testo = r.have + ' di ' + r.need + ' capitoli'; return r; }
    if (g.t === 'sigillo') { var z = snap.seal && snap.seal[g.p.s + ':' + g.p.i]; if (!z) { r.nome = 'Sigillo'; r.testo = 'dati non disponibili'; r.pronto = false; return r; } r.nome = z.n; r.need = Math.max(1, z.tot); r.have = z.got ? r.need : Math.min(z.fatti, r.need); r.ok = !!z.got; r.testo = r.have + ' di ' + r.need + ' requisiti'; return r; }
    var T = tipo(g.t); r.need = g.p.n; r.nome = T ? T.u : g.t; if (!snap.pronto) { r.testo = 'dati non disponibili'; return r; }
    r.have = Math.max(0, Math.min(r.need, corrente(g.t, snap) - g.b)); r.ok = r.have >= r.need; r.testo = r.have + ' di ' + r.need + ' ' + T.u + ' nuovi'; return r;
  }
  function validaTarget(spec, snap) {
    if (spec.t === 'saga') { var s = snap.sagas && snap.sagas[spec.p.h]; return !s ? 'saga non trovata' : (s.tot > 0 && s.vis >= s.tot ? 'saga già completata' : ''); }
    if (spec.t === 'campagna') { var c = snap.camp && snap.camp[spec.p.id]; return !c ? 'campagna non trovata' : (c.conclusa ? 'campagna già conclusa' : ''); }
    if (spec.t === 'sigillo') { var z = snap.seal && snap.seal[spec.p.s + ':' + spec.p.i]; return !z ? 'sigillo non trovato' : (z.got ? 'sigillo già ottenuto' : ''); }
    var T = tipo(spec.t); if (!T) return 'tipo non valido'; if (!(spec.p && spec.p.n >= 1 && spec.p.n <= T.max && Math.floor(spec.p.n) === spec.p.n)) return 'quantità non valida'; return '';
  }
  /* crea: { t, p } + istantanea. Mai se i dati non sono pronti (la base dei conteggi sarebbe sbagliata). */
  function crea(M, st, spec, snap, now) {
    if (!spec || !tipo(spec.t)) return { ok: false, motivo: 'Tipo di obiettivo non valido.' };
    if (!snap || !snap.pronto) return { ok: false, motivo: 'I dati dell’app si stanno ancora caricando: riprova tra un momento.' };
    if (attivi(st).length >= MAX_ATTIVI) return { ok: false, motivo: 'Hai già 3 obiettivi attivi: concludine o eliminane uno.' };
    if (vivi(st).length >= MAX_TOT) return { ok: false, motivo: 'Troppi obiettivi salvati: rimuovi quelli completati.' };
    var e = validaTarget(spec, snap); if (e) return { ok: false, motivo: e.charAt(0).toUpperCase() + e.slice(1) + '.' };
    var g = { t: spec.t, p: spec.p, c: now, ts: now }; if (tipo(spec.t).q) g.b = Math.max(0, Math.floor(corrente(spec.t, snap)));
    var id = nuovoId(st, now), one = M.obSane((function () { var o = {}; o[id] = g; return o; })());
    if (!one[id]) return { ok: false, motivo: 'Obiettivo non valido.' };
    st.ob = st.ob || {}; st.ob[id] = one[id]; return { ok: true, id: id };
  }
  /* modifica: solo il bersaglio/la quantità (non il tipo). Una modifica è una nuova versione: il completamento della versione precedente non si trasferisce. */
  function modifica(M, st, id, p, snap, now) {
    var g = st.ob && st.ob[id]; if (!g || g.x) return { ok: false, motivo: 'Obiettivo non trovato.' };
    if (g.d) return { ok: false, motivo: 'Un obiettivo completato non si modifica: eliminalo o creane un altro.' };
    var spec = { t: g.t, p: p }; if (!snap || !snap.pronto) return { ok: false, motivo: 'I dati dell’app si stanno ancora caricando: riprova tra un momento.' };
    var e = validaTarget(spec, snap); if (e) return { ok: false, motivo: e.charAt(0).toUpperCase() + e.slice(1) + '.' };
    var t = M.obSane({ x1234: { t: g.t, p: p, b: g.b || 0, c: g.c, ts: now } }); if (!t.x1234) return { ok: false, motivo: 'Obiettivo non valido.' };
    var n = t.x1234; n.ts = Math.max(now, g.ts + 1); st.ob[id] = n; return { ok: true };
  }
  function elimina(st, id, now) {
    var g = st.ob && st.ob[id]; if (!g || g.x) return false;
    st.ob[id] = { t: g.t, p: g.p, b: g.b, c: g.c, ts: Math.max(now, g.ts + 1), x: 1 }; if (g.b === undefined) delete st.ob[id].b; return true;
  }
  /* tick: riconosce i completamenti (una volta, permanenti). Mai su dati non pronti. Non assegna nulla. */
  function tick(M, st, snap, now) {
    var out = { cambiato: false, completati: [] }; if (!st.ob || !snap || !snap.pronto) return out;
    attivi(st).forEach(function (id) { var g = st.ob[id], r = progresso(g, snap); if (r.pronto && r.ok) { g.d = giorno(M, st, now); out.cambiato = true; out.completati.push({ id: id, t: g.t, p: g.p, nome: r.nome }); } });
    return out;
  }
  function vista(M, st, snap) {
    var L = vivi(st).map(function (id) { var g = st.ob[id], r = progresso(g, snap); return { id: id, t: g.t, p: g.p, c: g.c, d: g.d || null, ok: !!g.d, have: g.d ? r.need : r.have, need: r.need, nome: r.nome, testo: g.d ? 'Completato' : r.testo, pronto: r.pronto }; });
    L.sort(function (a, b) { return (a.ok === b.ok ? 0 : a.ok ? 1 : -1) || a.c - b.c; });
    return { lista: L, attivi: L.filter(function (x) { return !x.ok; }).length, max: MAX_ATTIVI, pieno: L.filter(function (x) { return !x.ok; }).length >= MAX_ATTIVI };
  }
  /* istantanea dai dati reali già letti dall'app (lato browser): sola lettura */
  function snapshot(M, st, ctx, W, pref) {
    var e = ctx && ctx.evo; if (!e) return { pronto: false };
    var s = { pronto: !!e.pronto, tit: e.tit || 0, ep: e.ep || 0, dos: e.dos || 0, uni: e.uni || 0, sagas: (ctx.ob && ctx.ob.sagas) || {}, camp: {}, seal: {} };
    try { if (W.tvaCamp && ctx.camp) W.tvaCamp.vista(st, ctx.camp, pref || {}).forEach(function (c) { s.camp[c.id] = { n: c.nome, fatti: c.fatti, tot: c.tot, conclusa: !!c.conclusa }; }); } catch (x) {}
    try { if (W.tvaEvo) W.tvaEvo.vista(M, st, e).spec.forEach(function (sp) { sp.seals.forEach(function (se) { var tot = 0, f = 0; se.req.forEach(function (r) { tot += r.need; f += Math.min(r.have, r.need); }); s.seal[sp.id + ':' + se.n] = { n: sp.n + ' · ' + se.nome, got: !!se.got, fatti: f, tot: tot }; }); }); } catch (x2) {}
    return s;
  }
  var api = { snapshot: snapshot, MAX_ATTIVI: MAX_ATTIVI, MAX_TOT: MAX_TOT, TIPI: TIPI, tipo: tipo, progresso: progresso, validaTarget: validaTarget, crea: crea, modifica: modifica, elimina: elimina, tick: tick, vista: vista, attivi: attivi, vivi: vivi };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.tvaOb = api;
})(typeof window !== 'undefined' ? window : globalThis);
