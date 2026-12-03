/* TVA Archives — Centrale Operazioni · M4 «Stagioni»: registro canonico (nessuna interfaccia). Fonte unica della progressione stagionale; sostituisce il contatore provvisorio di Evolution.
   Regole approvate: 10 sigilli = 1 Stagione · +500 XP per ogni Stagione completata (una sola volta per numero: chiave `stg-<n>`) · al massimo 3 sigilli dei Rapporti giornalieri per settimana ·
   nessuna penalità né azzeramento. Tutto vive nel registro permanente `missioni-v2` (solo-crescita, unione commutativa tra dispositivi): niente stato nuovo, niente chiavi nuove nel profilo.
   Cosa genera un sigillo (una sola volta, chiave `sgs:<origine>` in `cons`): sigillo del giorno (`sigillo-<giorno>`, 3 Rapporti), Ordine (`ord-…`), sostitutiva (`sost-…`), capitolo (`cap-…`),
   campagna conclusa (`camp-…`) — SOLO se la voce è un credito reale (`src:'v2'`) — e missione classica (`<settimana>-settimanale|tematica|saga|segreta`) completata in una settimana SUCCESSIVA
   a quella di attivazione (`sgi:<settimana>`; con più dispositivi vale la più recente: scelta prudente, mai conteggi in eccesso). NON generano sigilli: voci migrate dal registro classico,
   capitoli riconosciuti retroattivamente (`src:'derived'`), importazioni di progressi storici, Road to Doomsday. I sigilli autentici già registrati (`src:'v2'`) si conservano, anche con import/sync.
   M4.1 — SISTEMA UNICO: dalla build M4.1 solo queste Stagioni assegnano il +500 (la Stagione TVA classica non assegna più nulla di nuovo; XP, titoli e Stagioni classiche già ottenuti restano intatti).
   Trasferimento UNA tantum (`sgu:1`) del tratto classico in corso (le 0–9 missioni dopo l'ultima Stagione classica completata) come sigilli «ereditati» (`sgs:<chiave>` + marcatore `sge:<chiave>`):
   solo chiavi di settimane NON successive all'attivazione (quelle successive contano già per regola) e non già registrate → nessuna attività contata due volte; mai più di 9 ereditati (la sola migrazione non può coniare una Stagione).
   Attivazione = la settimana PIÙ ANTICA tra i dispositivi (nessuna attività autentica persa nella sincronizzazione). Autenticità: voce `v2` con giorno valido, istante > 0 e non futura.
   M5: eredità CONTINUA (v. `eredita`): le missioni classiche di un altro dispositivo non unificato si registrano comunque, una volta sola, anche dopo `sgu:1`.
   Coerenza dopo l'unione di registri divergenti: Stagioni concluse = max(⌊sigilli/10⌋, `stg-n` già assegnate); il percorso riparte da lì (mai negativo). */
(function (W) {
  'use strict';
  if (W.tvaStag) return;
  var SEAL = 10, XP = 500, RAP_WEEK = 3, EREDI_MAX = SEAL - 1;
  var TITOLI = [{ n: 1, id: 'titolo-veterano-delle-incursioni', nome: 'Veterano delle Incursioni' }, { n: 3, id: 'titolo-custode-delle-stagioni', nome: 'Custode delle Stagioni' }, { n: 6, id: 'titolo-signore-delle-linee-temporali', nome: 'Signore delle Linee Temporali' }, { n: 10, id: 'titolo-eterno-del-multiverso', nome: 'Eterno del Multiverso' }];
  var NOMI = ['La Guerra delle Incursioni', 'Il Concilio dei Kang', 'La Linea Sacra Spezzata', 'L’Assedio Multiversale', 'Il Patto degli Osservatori', 'Oltre la Fine del Tempo'];   /* gli stessi 6 nomi narrativi della Stagione TVA classica (solo presentazione) */
  var RE_CLS = /^(\d{4}-W\d{2})-(settimanale|tematica-.+|saga-.+|segreta-.+)$/, RE_STG = /^stg-(\d{1,5})$/, RE_DAY = /^\d{4}-\d{2}-\d{2}$/;
  var TIPI = { rap: 'Sigillo del giorno', ord: 'Ordine di servizio', sost: 'Missione sostitutiva', cls: 'Missione classica', cap: 'Capitolo di campagna', camp: 'Campagna conclusa' };
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function tipoV2(k) { return k.indexOf('sigillo-') === 0 ? 'rap' : k.indexOf('ord-') === 0 ? 'ord' : k.indexOf('sost-') === 0 ? 'sost' : k.indexOf('cap-') === 0 ? 'cap' : k.indexOf('camp-') === 0 ? 'camp' : null; }
  function tipoDi(k) { return tipoV2(k) || (RE_CLS.test(k) ? 'cls' : null); }
  function startWeek(st) { var w = null; Object.keys(st.cons).forEach(function (k) { if (k.indexOf('sgi:') === 0) { var x = k.slice(4); if (/^\d{4}-W\d{2}$/.test(x) && (w === null || x < w)) w = x; } }); return w; }   /* la più ANTICA tra i dispositivi: nessuna attività autentica persa */
  function giornoRap(M, k) { var d = k.slice(8); return RE_DAY.test(d) ? d : null; }
  function autentico(e, k, oggi) {   /* voce di credito reale: giorno valido, istante > 0 (le copie migrate hanno ts 0), non futura; per i Rapporti anche il giorno della chiave */
    if (!e || e.src !== 'v2' || !RE_DAY.test(e.d || '') || !(typeof e.ts === 'number' && e.ts > 0)) return false;
    if (oggi && e.d > oggi) return false; if (k.indexOf('sigillo-') === 0) { var g = giornoRap(null, k); if (!g || (oggi && g > oggi)) return false; } return true;
  }
  function candidati(st, start, cur, oggi) {
    var o = [];
    Object.keys(st.ric).forEach(function (k) {
      var e = st.ric[k]; if (!e) return; var t = tipoV2(k);
      if (t) { if (autentico(e, k, oggi)) o.push(k); return; }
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
    var ered = 0; L = L.filter(function (s) { if (!own(st.cons, 'sge:' + s.k)) return true; ered++; return ered <= EREDI_MAX; });   /* al massimo 9 ereditati: la migrazione da sola non conia una Stagione */
    return L.filter(function (s) {
      if (s.t !== 'rap') return true; var g = giornoRap(M, s.k); if (!g) return false; var w = M.isoWeek(g); perSett[w] = (perSett[w] || 0) + 1; return perSett[w] <= RAP_WEEK;
    });
  }
  function fatte(st) { var n = 0; Object.keys(st.ric).forEach(function (k) { if (RE_STG.test(k) && st.ric[k] && st.ric[k].src === 'v2') n++; }); return n; }
  /* tick: registra i nuovi sigilli e assegna le Stagioni completate (una sola volta per numero). Mai su dati non pronti. */
  /* trasferimento una tantum del tratto classico in corso (v. intestazione). `cl` = { ric: [chiavi nell'ordine del registro classico], fest: Stagioni classiche già festeggiate } */
  /* M5 — EREDITÀ CONTINUA: il passaggio non è più «una tantum e basta». Dopo `sgu:1` ogni tick riesamina il registro classico (unione tra dispositivi) e registra, una sola volta per chiave,
     le missioni classiche del tratto in corso che un altro dispositivo aveva e che l'unificazione non conosceva (caso: due dispositivi con progressi classici diversi, uno già unificato).
     Tratto in corso = chiavi oltre le Stagioni classiche già assegnate (`fest × 10`); mai più di 9 ereditati in totale; mai chiavi già registrate (`sgs:`); mai chiavi di settimane successive
     all'attivazione (già contate dalla regola ordinaria). Una Stagione classica «matura» fatta SOLO di progressi precedenti all'attivazione (l'unione dei due dispositivi la completa) non si converte in
     sigilli: la assegna il blocco classico una volta sola (`legacyMatura`), poi il tratto riparte. Nessun XP nuovo dalla sola eredità. */
  /* M5.1 — ORDINE CANONICO: il registro classico è un elenco la cui posizione dipende dall'ordine di unione tra dispositivi (mergeBank accoda «locale + ricevuto»). Per identificare il tratto
     già assegnato (le prime fest × 10 chiavi) e quello in corso si usa l'ordine cronologico (settimana, poi tipo), identico su ogni dispositivo: stesso insieme, stesso risultato, in qualunque ordine di sincronizzazione. */
  function canonico(cl) { var seen = {}, out = []; (cl && Array.isArray(cl.ric) ? cl.ric : []).forEach(function (k) { if (typeof k === 'string' && !seen[k]) { seen[k] = 1; out.push(k); } }); return out.sort(); }
  /* Una Stagione classica «matura» dopo l'unione conta solo se NESSUNA delle sue chiavi è già un sigillo ereditato: la stessa attività non può dare un +500 classico E un sigillo v2 (doppio conteggio). */
  function legacyMatura(cl, start, st) {
    if (!cl || !Array.isArray(cl.ric) || !start) return false; var fest = typeof cl.fest === 'number' ? cl.fest : 0, t = canonico(cl).slice(fest * SEAL, fest * SEAL + SEAL);
    if (t.length < SEAL) return false;
    if (st && t.some(function (k) { return own(st.cons, 'sge:' + k); })) return false;
    return t.every(function (k) { var m = RE_CLS.exec(k); return !!m && m[1] <= start; });
  }
  function eredita(M, st, now, cl, start, out) {
    if (!cl || !Array.isArray(cl.ric) || !start) return;
    var len = canonico(cl).length, idx = Math.floor(len / SEAL), fest = typeof cl.fest === 'number' ? cl.fest : 0, unif = own(st.cons, 'sgu:1');
    if (idx > fest && (!unif || legacyMatura(cl, start, st))) return;   /* Stagione classica già maturata ma non assegnata (solo progressi precedenti all'attivazione e nessuna chiave già ereditata): si attende che il blocco classico la assegni (nulla va perso) */
    canonico(cl).slice(fest * SEAL).forEach(function (k) {
      var m = RE_CLS.exec(k); if (!m) { out.nonRapp++; return; }   /* chiavi non rappresentabili come sigillo (es. mandati speciali): documentate, mai inventate */
      if (m[1] > start) return;                     /* già conteggiata dalla regola ordinaria (settimana successiva all'attivazione) */
      if (own(st.cons, 'sgs:' + k) || ('sge:' + k).length > 200) return;   /* già registrata come sigillo: mai due volte */
      if (M.consume(st, 'sgs', k, now)) { M.consume(st, 'sge', k, now); out.eredi++; out.cambiato = true; }
    });
    if (M.consume(st, 'sgu', '1', now)) out.cambiato = true;
  }
  function tick(M, st, now, cl) {
    var out = { cambiato: false, crediti: [], nuovi: 0, eredi: 0, nonRapp: 0 }, t = M.effectiveNow(st, now), day = M.dayKey(t.now, st.clock.tz), wk = M.isoWeek(day), primo = !startWeek(st);
    if (primo) { M.consume(st, 'sgi', wk, now); out.cambiato = true; }
    var start = startWeek(st);
    candidati(st, start, wk, day).forEach(function (k) { if (M.consume(st, 'sgs', k, now)) { out.nuovi++; out.cambiato = true; } });
    eredita(M, st, now, cl, start, out);
    var n = Math.floor(sigilli(M, st).length / SEAL);
    for (var i = 1; i <= n; i++) {
      if (M.has(st, 'stg-' + i)) continue;
      var g = M.grant(st, 'stg-' + i, XP, now, { pool: null });
      if (g.granted) { out.cambiato = true; out.crediti.push({ tipo: 'stagione', n: i, nome: NOMI[(i - 1) % NOMI.length], xp: g.xp, retro: primo }); }
    }
    return out;
  }
  function titoli(st) { return TITOLI.map(function (t) { var e = st.ric['stg-' + t.n]; return { n: t.n, id: t.id, nome: t.nome, got: !!(e && e.src === 'v2') }; }); }
  function vista(M, st, now, cl) {
    if (cl === undefined && typeof window !== 'undefined') cl = classico();
    var t = M.effectiveNow(st, now), day = M.dayKey(t.now, st.clock.tz), wk = M.isoWeek(day), L = sigilli(M, st), n = Math.max(Math.floor(L.length / SEAL), fatte(st)), cur = Math.max(0, L.length - n * SEAL);
    var base = n * SEAL, path = []; for (var i = 0; i < SEAL; i++) { var s = L[base + i]; path.push({ i: i + 1, got: !!s, t: s ? s.t : null, tn: s ? TIPI[s.t] : null, d: s ? s.d : null }); }
    var rapSett = 0; L.forEach(function (s) { if (s.t === 'rap' && M.isoWeek(giornoRap(M, s.k)) === wk) rapSett++; });
    var storico = []; Object.keys(st.ric).forEach(function (k) { var m = RE_STG.exec(k); if (m && st.ric[k].src === 'v2') storico.push({ n: +m[1], nome: NOMI[(+m[1] - 1) % NOMI.length], d: st.ric[k].d, xp: st.ric[k].xp }); });
    storico.sort(function (a, b) { return b.n - a.n; });
    var ered = 0; L.forEach(function (s) { if (own(st.cons, 'sge:' + s.k)) ered++; });
    var arch = cl && typeof cl.fest === 'number' ? { n: cl.fest, titoli: (cl.tit || []).slice(0, 50) } : null;
    return { pronto: true, unificata: own(st.cons, 'sgu:1'), eredi: ered, archivio: arch, titoli: titoli(st), fatte: storico.length, sigilli: L.length, cur: cur, num: n + 1, nome: NOMI[n % NOMI.length], path: path, storico: storico, rapSett: Math.min(rapSett, RAP_WEEK), rapMax: RAP_WEEK, xp: XP, size: SEAL, avvio: startWeek(st) };
  }
  /* lettura SOLA-LETTURA dei dati classici (registro XP, Stagioni classiche festeggiate, titoli di Stagione): non scrive mai nulla */
  function classico() {
    try {
      var ls = W.localStorage, b = JSON.parse(ls.getItem('marvel-ultimate-timeline-missioni-xp-bonus') || 'null'), f = parseInt(ls.getItem('marvel-ultimate-timeline-stagione-festeggiata') || '0', 10), t = JSON.parse(ls.getItem('marvel-ultimate-timeline-titoli-stagione') || '[]');
      return { ric: b && Array.isArray(b.ricompensate) ? b.ricompensate.filter(function (k) { return typeof k === 'string'; }) : [], fest: isFinite(f) && f > 0 ? f : 0, tit: Array.isArray(t) ? t.filter(function (x) { return typeof x === 'string'; }) : [] };
    } catch (e) { return { ric: [], fest: 0, tit: [] }; }
  }
  W.tvaStag = { SEAL: SEAL, XP: XP, RAP_WEEK: RAP_WEEK, NOMI: NOMI, TIPI: TIPI, tick: tick, vista: vista, classico: classico, legacyMatura: legacyMatura, canonico: canonico, titoli: titoli, TITOLI: TITOLI, autentico: autentico, fatte: fatte, sigilli: sigilli, startWeek: startWeek };
  if (typeof module !== 'undefined' && module.exports) module.exports = W.tvaStag;
})(typeof window !== 'undefined' ? window : globalThis);
