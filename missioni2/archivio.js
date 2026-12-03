/* TVA Archives — Missioni ed Evolution 2.0 · M5 «Archivio sigillato» — NUCLEO PURO (nessun DOM, nessuna rete; testabile in Node).
   Otto voci (catalogo APPROVATO, CATALOGO_INIZIALE.md §7): titolo sigillato e descrizione nascosta finché non si apre la voce, ma condizione ONESTA (l'area interessata è sempre dichiarata).
   Ogni voce si apre una sola volta (chiave permanente `arc-<id>` nel registro `missioni-v2`, solo-crescita) e vale 10 XP (approvati: nessuna voce riguarda Quiz o Arcade, quindi nessuna
   eccezione «solo prestigio»). I contatori sono LETTI dal registro già esistente (mai ricalcolati da zero): sigilli del giorno, Ordini, campagne, Stagioni (`stg-<n>` v2) e sigilli di
   specializzazione (Evolution). «Cinque sigilli» = sigilli di specializzazione (come nella simulazione approvata `tools/missioni2_sim.py`). Riconoscimento retroattivo: al primo avvio le voci già
   soddisfatte si aprono UNA volta (marcatore `arc:init`), con gli stessi 10 XP e mai doppi; nessuna penalità, nessuna voce richiusa, nessuna ricompensa revocata.
   Le voci NON generano sigilli di Stagione né contano per altri mandati (nessun conteggio doppio). */
(function (root) {
  'use strict';
  var XP = 10;
  var VOCI = [
    { id: 'doppio-sguardo', n: 'Doppio sguardo', area: 'Atlante', d: 'Hai messo a confronto due universi nell’Atlante.' },
    { id: 'ultimo-capitolo', n: 'Ultimo capitolo', area: 'Campagne', d: 'Hai concluso una campagna.' },
    { id: 'tre-su-tre', n: 'Tre su tre', area: 'Oggi', d: 'Tre Rapporti compiuti nello stesso giorno.' },
    { id: 'giornate-piene', n: 'Giornate piene', area: 'Oggi', d: 'Dieci giorni con tre Rapporti su tre.' },
    { id: 'nastro-completo', n: 'Nastro completo', area: 'Oggi', d: 'Quattro Ordini della settimana compiuti, anche non consecutivi.' },
    { id: 'prima-stagione', n: 'Prima stagione', area: 'Stagione', d: 'Hai concluso una Stagione.' },
    { id: 'cinque-sigilli', n: 'Cinque sigilli', area: 'Evoluzione', d: 'Hai ottenuto cinque sigilli di specializzazione.' },
    { id: 'tre-campagne', n: 'Tre campagne', area: 'Campagne', d: 'Hai concluso tre campagne.' }
  ];
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function kArc(id) { return 'arc-' + id; }
  function countPrefix(o, p) { var n = 0; Object.keys(o).forEach(function (k) { if (k.indexOf(p) === 0) n++; }); return n; }
  function evo() { return root.tvaEvo || (typeof require === 'function' ? require('./evolution.js') : null); }
  /* contatori: tutti derivati dal registro permanente (monotoni) */
  function contatori(M, st) {
    var V = evo(), c = V ? V.conta(M, st, {}) : { camp: 0, sigilli: 0, stag: 0 };
    var settOrd = {}; Object.keys(st.ric).forEach(function (k) { var m = /^ord-(\d{4}-W\d{2})/.exec(k); if (m) settOrd[m[1]] = 1; });
    return {
      confronto: countPrefix(st.cons, 'evg:cp:') > 0 || own(st.cons, 'evg:cf:prima') ? 1 : 0,
      camp: c.camp || 0, sigDay: countPrefix(st.ric, 'sigillo-'), ordini: Object.keys(settOrd).length, stag: c.stag || 0, sigSpec: c.sigilli || 0
    };
  }
  function soddisfatta(c, id) {
    switch (id) {
      case 'doppio-sguardo': return c.confronto >= 1;
      case 'ultimo-capitolo': return c.camp >= 1;
      case 'tre-su-tre': return c.sigDay >= 1;
      case 'giornate-piene': return c.sigDay >= 10;
      case 'nastro-completo': return c.ordini >= 4;
      case 'prima-stagione': return c.stag >= 1;
      case 'cinque-sigilli': return c.sigSpec >= 5;
      case 'tre-campagne': return c.camp >= 3;
    } return false;
  }
  /* tick: apre le voci soddisfatte (una volta). Mai su dati non pronti. */
  function tick(M, st, ctx, now) {
    var out = { cambiato: false, crediti: [] };
    if (!ctx || !ctx.pronto) return out;
    var primo = !own(st.cons, 'arc:init'), c = contatori(M, st);
    VOCI.forEach(function (v) {
      var k = kArc(v.id); if (M.has(st, k) || !soddisfatta(c, v.id)) return;
      var g = M.grant(st, k, XP, now, { pool: null });
      if (g.granted) { out.cambiato = true; out.crediti.push({ tipo: 'archivio', voce: v.id, nome: v.n, xp: g.xp, retro: primo }); }
    });
    if (primo && M.consume(st, 'arc', 'init', now)) out.cambiato = true;
    return out;
  }
  /* vista (derivata, mai scritta): titolo e descrizione si rivelano solo a voce aperta; l'area resta sempre dichiarata */
  function vista(M, st) {
    var voci = VOCI.map(function (v) {
      var e = st.ric[kArc(v.id)], got = !!e;
      return { id: v.id, got: got, d: got ? e.d : null, xp: got ? e.xp : XP, area: v.area, n: got ? v.n : null, desc: got ? v.d : null };
    });
    return { voci: voci, aperte: voci.filter(function (v) { return v.got; }).length, tot: VOCI.length, xp: XP };
  }
  var api = { XP: XP, VOCI: VOCI, kArc: kArc, contatori: contatori, soddisfatta: soddisfatta, tick: tick, vista: vista };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.tvaArc = api;
})(typeof window !== 'undefined' ? window : globalThis);
