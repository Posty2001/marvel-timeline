/* TVA Archives — Centrale Operazioni · M4 «Stagioni»: registro canonico (nessuna interfaccia). Fonte unica della progressione stagionale; sostituisce il contatore provvisorio di Evolution.
   Regole approvate: 10 sigilli = 1 Stagione · +500 XP per ogni Stagione completata (una sola volta per numero: chiave `stg-<n>`) · al massimo 3 sigilli dei Rapporti giornalieri per settimana ·
   nessuna penalità né azzeramento. Tutto vive nel registro permanente `missioni-v2` (solo-crescita, unione commutativa tra dispositivi): niente stato nuovo, niente chiavi nuove nel profilo.
   Cosa genera un sigillo (una sola volta, chiave `sgs:<origine>` in `cons`): sigillo del giorno (`sigillo-<giorno>`, 3 Rapporti), Ordine (`ord-…`), sostitutiva (`sost-…`), capitolo (`cap-…`),
   campagna conclusa (`camp-…`) — SOLO se la voce è un credito reale (`src:'v2'`) — e missione classica (`<settimana>-settimanale|tematica|saga|segreta`) completata in una settimana SUCCESSIVA
   a quella di attivazione (`sgi:<settimana>`; con più dispositivi vale la più recente: scelta prudente, mai conteggi in eccesso). NON generano sigilli: voci migrate dal registro classico,
   capitoli riconosciuti retroattivamente (`src:'derived'`), importazioni di progressi storici, Road to Doomsday. I sigilli autentici già registrati (`src:'v2'`) si conservano, anche con import/sync. */
(function (W) {
  'use strict';
  if (W.tvaStag) return;
  var SEAL = 10, XP = 500, RAP_WEEK = 3;
  var NOMI = ['La Guerra delle Incursioni', 'Il Concilio dei Kang', 'La Linea Sacra Spezzata', 'L’Assedio Multiversale', 'Il Patto degli Osservatori', 'Oltre la Fine del Tempo'];   /* gli stessi 6 nomi narrativi della Stagione TVA classica (solo presentazione) */
  var RE_CLS = /^(\d{4}-W\d{2})-(settimanale|tematica-.+|saga-.+|segreta-.+)$/, RE_STG = /^stg-(\d{1,5})$/, RE_DAY = /^\d{4}-\d{2}-\d{2}$/;
  var TIPI = { rap: 'Sigillo del giorno', ord: 'Ordine di servizio', sost: 'Missione sostitutiva', cls: 'Missione classica', cap: 'Capitolo di campagna', camp: 'Campagna conclusa' };
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function tipoV2(k) { return k.indexOf('sigillo-') === 0 ? 'rap' : k.indexOf('ord-') === 0 ? 'ord' : k.indexOf('sost-') === 0 ? 'sost' : k.indexOf('cap-') === 0 ? 'cap' : k.indexOf('camp-') === 0 ? 'camp' : null; }
  function tipoDi(k) { return tipoV2(k) || (RE_CLS.test(k) ? 'cls' : null); }
  function startWeek(st) { var w = null; Object.keys(st.cons).forEach(function (k) { if (k.indexOf('sgi:') === 0) { var x = k.slice(4); if (/^\d{4}-W\d{2}$/.test(x) && (w === null || x > w)) w = x; } }); return w; }   /* la più recente: prudente */
  function giornoRap(M, k) { var d = k.slice(8); return RE_DAY.test(d) ? d : null; }
  function candidati(st, start, cur) {
    var o = [];
    Object.keys(st.ric).forEach(function (k) {
      var e = st.ric[k]; if (!e) return; var t = tipoV2(k);
      if (t) { if (e.src === 'v2') o.push(k); return; }
      var m = RE_CLS.exec(k); if (m && e.src === 'classic' && start && m[1] > start && (!cur || m[1] <= cur)) o.push(k);   /* mai settimane future */
    });
    return o.filter(function (k) { return ('sgs:' + k).length <= 200; });
  }
  /* sigilli registrati, in ordine, con il tetto dei Rapporti applicato in lettura (ai 3 più antichi di ogni settimana): deterministico e commutativo */
  function sigilli(M, st) {
    var L = [], perSett = {};
    Object.keys(st.cons).forEach(function (c) {
      if (c.indexOf('sgs:') !== 0) return; var k = c.slice(4), t = tipoDi(k); if (!t) return;
      var e = st.ric[k], d = (e && RE_DAY.test(e.d || '') && e.d) || st.cons[c]; L.push({ k: k, t: t, d: d });
    });
    L.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : a.k < b.k ? -1 : a.k > b.k ? 1 : 0; });
    return L.filter(function (s) {
      if (s.t !== 'rap') return true; var g = giornoRap(M, s.k); if (!g) return false; var w = M.isoWeek(g); perSett[w] = (perSett[w] || 0) + 1; return perSett[w] <= RAP_WEEK;
    });
  }
  function fatte(st) { var n = 0; Object.keys(st.ric).forEach(function (k) { if (RE_STG.test(k) && st.ric[k] && st.ric[k].src === 'v2') n++; }); return n; }
  /* tick: registra i nuovi sigilli e assegna le Stagioni completate (una sola volta per numero). Mai su dati non pronti. */
  function tick(M, st, now) {
    var out = { cambiato: false, crediti: [], nuovi: 0 }, t = M.effectiveNow(st, now), day = M.dayKey(t.now, st.clock.tz), wk = M.isoWeek(day), primo = !startWeek(st);
    if (primo) { M.consume(st, 'sgi', wk, now); out.cambiato = true; }
    var start = startWeek(st);
    candidati(st, start, wk).forEach(function (k) { if (M.consume(st, 'sgs', k, now)) { out.nuovi++; out.cambiato = true; } });
    var n = Math.floor(sigilli(M, st).length / SEAL);
    for (var i = 1; i <= n; i++) {
      if (M.has(st, 'stg-' + i)) continue;
      var g = M.grant(st, 'stg-' + i, XP, now, { pool: null });
      if (g.granted) { out.cambiato = true; out.crediti.push({ tipo: 'stagione', n: i, nome: NOMI[(i - 1) % NOMI.length], xp: g.xp, retro: primo }); }
    }
    return out;
  }
  function vista(M, st, now) {
    var t = M.effectiveNow(st, now), day = M.dayKey(t.now, st.clock.tz), wk = M.isoWeek(day), L = sigilli(M, st), n = Math.floor(L.length / SEAL), cur = L.length % SEAL;
    var base = n * SEAL, path = []; for (var i = 0; i < SEAL; i++) { var s = L[base + i]; path.push({ i: i + 1, got: !!s, t: s ? s.t : null, tn: s ? TIPI[s.t] : null, d: s ? s.d : null }); }
    var rapSett = 0; L.forEach(function (s) { if (s.t === 'rap' && M.isoWeek(giornoRap(M, s.k)) === wk) rapSett++; });
    var storico = []; Object.keys(st.ric).forEach(function (k) { var m = RE_STG.exec(k); if (m && st.ric[k].src === 'v2') storico.push({ n: +m[1], nome: NOMI[(+m[1] - 1) % NOMI.length], d: st.ric[k].d, xp: st.ric[k].xp }); });
    storico.sort(function (a, b) { return b.n - a.n; });
    return { pronto: true, fatte: storico.length, sigilli: L.length, cur: cur, num: n + 1, nome: NOMI[n % NOMI.length], path: path, storico: storico, rapSett: Math.min(rapSett, RAP_WEEK), rapMax: RAP_WEEK, xp: XP, size: SEAL, avvio: startWeek(st) };
  }
  W.tvaStag = { SEAL: SEAL, XP: XP, RAP_WEEK: RAP_WEEK, NOMI: NOMI, TIPI: TIPI, tick: tick, vista: vista, fatte: fatte, sigilli: sigilli, startWeek: startWeek };
  if (typeof module !== 'undefined' && module.exports) module.exports = W.tvaStag;
})(typeof window !== 'undefined' ? window : globalThis);
