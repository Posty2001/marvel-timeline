/* TVA Archives — Centrale Operazioni · M2 «Campagne» (nucleo puro: dati + motore; nessun DOM, nessuna rete, testabile in Node).
   Principi (Revisione 3, catalogo approvato 29/11/2026):
   · il progresso è DERIVATO dallo stato reale (titoli visti, dossier esplorati) e registrato una volta sola nel registro permanente `missioni-v2` (chiavi `ct:`/`cd:` in `cons`, `cap-`/`camp-` in `ric`);
   · riconoscimento retroattivo: ciò che era già fatto quando la campagna viene osservata per la prima volta conta come PRESTIGIO (src:'derived', 0 XP); l'XP (30 per capitolo, 150 alla chiusura)
     si assegna solo ai progressi nuovi; l'epilogo richiede sempre un'azione nuova su Atlante, quindi la chiusura (150 XP) è sempre «viva»;
   · Operazione Incursione: nessun XP di capitolo né di chiusura (resta il solo +300 della Road to Doomsday, mai duplicato);
   · nessuna attesa artificiale, nessun obbligo di rivedere titoli, nessuna penalità per inattività; capitoli completati mai revocati. */
(function (root) {
  'use strict';
  var XP_CAP = 30, XP_END = 150;
  /* Epilogo: attività conclusiva NARRATIVAMENTE COLLEGATA alla campagna (titoli, personaggi/dossier, hub, relazioni del suo tema). Vie alternative per i veterani, senza obbligo di esplorare contenuti mai consultati:
     NUOVE (dossier, hub completato, relazione Nexus: differenze di stato A5, mai ripetibili) oppure RIPASSO di un dossier/hub già esplorato del tema (≥10 s con sezioni, già verificato dal motore). */
  var ACT_NUOVE = { dossier: 1, hubdone: 1, rel: 1 }, ACT_RIPASSO = { rdos: 1, rhub: 1 };

  /* ====== DATI (blocchi di titoli reali della guida; nomi dei capitoli = titoli di lavoro editoriali da te approvabili) ====== */
  var CAMP = [
    { id: 'spider-verse', nome: 'Operazione Spider-Verse', sub: 'Tutti i ragni della guida', acc: '#ff5c5f', apre: 0,
      sin: 'Dalle linee storiche di Raimi e Webb ai ragni animati, fino al Multiverso: segui ogni filo della ragnatela.',
      cap: [
        { n: 1, nome: 'Linee storiche', trama: 'Due trilogie, due Peter Parker: dove tutto comincia.', tit: ['001', '002', '003', '004', '005'], nT: 3, nD: 2 },
        { n: 2, nome: 'Il ragno animato', trama: 'Il salto nel Spider-Verse: Miles e le altre Terre.', tit: ['025', '026', '027'], nT: 2, nD: 1 },
        { n: 3, nome: 'Nel Multiverso', trama: 'Il ragno del Multiverso incontra i suoi simili.', tit: ['075', '090', '099', '120', '134'], nT: 3, nD: 2 }
      ], ep: { nome: 'Epilogo', trama: 'Un ultimo filo della ragnatela: un dossier, una relazione o un hub dello Spider-Verse, nuovo oppure da rileggere.' }, temaIds: ['hub-peter-parker'],
      ric: [{ t: 'emblema', id: 'e56', nome: 'Emblema Rete di Ragnatele' }, { t: 'sfondo', id: 'rete-di-ragnatele', nome: 'Sfondo Rete di Ragnatele' }] },
    { id: 'genesi-mutante', nome: 'Operazione Genesi Mutante', sub: 'Il Fox-Verse e i suoi ritorni', acc: '#F59A23', apre: 0,
      sin: 'Dal primo gruppo di mutanti agli addii di Logan, fino al ritorno nel canone MCU.',
      cap: [
        { n: 1, nome: 'La prima squadra', trama: 'Da Xavier e Magneto alle nuove linee del tempo.', tit: ['012', '013', '014', '015', '016'], nT: 3, nD: 2 },
        { n: 2, nome: 'Il tempo dei mutanti', trama: 'Fratture, sacrifici e il peso del Gene X.', tit: ['017', '018', '019', '020', '021'], nT: 3, nD: 2 },
        { n: 3, nome: 'Il mercenario e il vecchio', trama: 'Due ritratti di sopravvissuti, con il sangue sulle mani.', tit: ['022', '023', '024'], nT: 2, nD: 1 },
        { n: 4, nome: 'Il ritorno', trama: 'I mutanti rientrano nel canone MCU.', tit: ['117', '130', '131', '138'], nT: 3, nD: 2 }
      ], ep: { nome: 'Epilogo', trama: 'Un ultimo tassello dell\'universo mutante: un dossier, una relazione o un hub dei mutanti, nuovo oppure da rileggere.' },
      ric: [{ t: 'emblema', id: 'e57', nome: 'Emblema Gene X' }, { t: 'titolo', id: 'titolo-custode-del-gene-x', nome: 'Titolo «Custode del Gene X»' }] },
    { id: 'infinito', nome: 'Operazione Infinito', sub: 'La Infinity Saga, scelta tua', acc: '#b48ae0', apre: 0,
      sin: 'Dieci anni di storie, sei pietre, un solo schiocco: scegli i titoli che vuoi e ricostruisci la Infinity Saga.',
      cap: [
        { n: 1, nome: 'Le origini', trama: 'Gli eroi muovono i primi passi.', tit: ['041', '042', '043', '044', '045', '046', '047', '048', '049', '050'], nT: 3, nD: 2 },
        { n: 2, nome: 'La squadra', trama: 'Nascono gli Avengers e il mondo cambia.', tit: ['051', '052', '053', '054', '055', '056', '057', '058', '059', '060', '061', '062'], nT: 3, nD: 2 },
        { n: 3, nome: 'La frattura', trama: 'Le alleanze si spezzano.', tit: ['063', '064', '065', '066', '067', '068', '069', '070', '071', '072', '073', '074', '075', '076', '077', '078'], nT: 3, nD: 2 },
        { n: 4, nome: 'Verso la fine', trama: 'Tutto converge su Thanos.', tit: ['079', '080', '081', '082', '083', '084', '085', '086', '087'], nT: 3, nD: 1 },
        { n: 5, nome: 'Il dopo', trama: 'Dopo lo schiocco: le conseguenze.', tit: ['088', '089', '090', '091', '092'], nT: 2, nD: 1 }
      ], ep: { nome: 'Epilogo', trama: 'L\'ultimo schiocco: un personaggio, un artefatto o una relazione della Infinity Saga, nuovo oppure da rileggere.' },
      ric: [{ t: 'emblema', id: 'e58', nome: 'Emblema Infinito' }, { t: 'titolo', id: 'titolo-archivista-dell-infinito', nome: 'Titolo «Archivista dell\'Infinito»' }] },
    { id: 'oltre-il-tempo', nome: 'Operazione Oltre il Tempo', sub: 'Loki, variazioni e Multiverso', acc: '#4fd0ff', apre: 1,
      sin: 'Dalla TVA ai mondi alternativi: i titoli che piegano il tempo e le sue varianti.',
      cap: [
        { n: 1, nome: 'La TVA', trama: 'Il tempo ha un custode e un nemico.', tit: ['093', '095', '112'], nT: 3, nD: 2 },
        { n: 2, nome: 'E se…?', trama: 'Cosa cambia quando una sola scelta cambia?', tit: ['096', '114', '119'], nT: 3, nD: 1 },
        { n: 3, nome: 'Le incursioni', trama: 'Mondi che si scontrano.', tit: ['099', '102', '109', '113'], nT: 3, nD: 2 },
        { n: 4, nome: 'Oltre la fine', trama: 'Il Multiverso cerca un nuovo equilibrio.', tit: ['117', '118', '120', '121'], nT: 2, nD: 1 }
      ], ep: { nome: 'Epilogo', trama: 'Un varco ancora aperto: un dossier, una relazione o un hub su multiverso, TVA e linee temporali, nuovo oppure da rileggere.' },
      ric: [{ t: 'emblema', id: 'e59', nome: 'Emblema Orologio Spezzato' }, { t: 'sfondo', id: 'orologio-spezzato', nome: 'Sfondo Orologio Spezzato' }] },
    { id: 'incursione', nome: 'Operazione Incursione', sub: 'Road to Doomsday', acc: '#E3C79B', apre: 0, noXp: true,
      sin: 'È la Road to Doomsday: tre livelli, gli stessi titoli, gli stessi progressi. Qui sono raccontati come campagna (nessun XP aggiuntivo).',
      cap: [
        { n: 1, nome: 'Essenziale', trama: 'I titoli indispensabili per arrivare a Doomsday.', tit: ['089', '112', '123', '125'], nT: 4, nD: 1 },
        { n: 2, nome: 'Consigliato', trama: 'Il resto del percorso consigliato.', tit: ['041', '051', '084', '095', '097', '099', '102', '108', '117', '121', '015', '016'], nT: 12, nD: 1 },
        { n: 3, nome: 'Facoltativo', trama: 'Approfondimenti non richiesti: solo prestigio.', tit: ['131', '104', '109', '094', '069', '085', '017'], nT: 0, nD: 1, opz: true }
      ], ep: { nome: 'Epilogo', trama: 'Doomsday è vicino: un dossier, una relazione o un hub tra quelli della campagna, nuovo oppure da rileggere.' },
      ric: [{ t: 'titolo', id: 'titolo-sorvegliante-incursioni', nome: 'Titolo «Sorvegliante delle Incursioni» (invariato)', esist: true }] }
  ];
  CAMP.forEach(function (c) { c.cap.push({ n: c.cap.length + 1, nome: c.ep.nome, trama: c.ep.trama, tit: [], nT: 0, nD: 0, ep: true }); });
  /* introduzioni narrative originali, senza spoiler (testo del capitolo; gli epiloghi rimandano al tema della campagna) */
  var INTRO = {
    'spider-verse:1': 'Due Peter Parker, due epoche di cinema: il ragno che ha insegnato a un\'intera generazione che cosa significa avere un grande potere.',
    'spider-verse:2': 'La ragnatela si allarga oltre un solo mondo: un nuovo ragno, nuovi colori e altre Terre da conoscere.',
    'spider-verse:3': 'I fili si intrecciano nel Multiverso. Chi porta una maschera come la tua potrebbe essere più vicino di quanto pensi.',
    'spider-verse:4': 'Resta un ultimo filo da seguire: scegli tu dove la ragnatela deve arrivare.',
    'genesi-mutante:1': 'Il primo gruppo di mutanti e la prima grande scelta: proteggere un mondo che li teme.',
    'genesi-mutante:2': 'Il tempo si piega e i sacrifici pesano. Ogni mutante porta con sé il segno del Gene X.',
    'genesi-mutante:3': 'Due sopravvissuti, due ritratti diversi della stessa ferocia. Che cosa resta dopo tanti anni di battaglie?',
    'genesi-mutante:4': 'I mutanti tornano dove li aspettano regole nuove: il canone cambia, e con lui il loro posto nel mondo.',
    'genesi-mutante:5': 'Il filo genetico non si ferma qui: manca un ultimo tassello del loro universo.',
    'infinito:1': 'Ogni grande saga ha un inizio. Qui gli eroi muovono i primi passi, ciascuno a modo suo.',
    'infinito:2': 'Per la prima volta non sono soli: nasce qualcosa di più grande dei singoli.',
    'infinito:3': 'Le alleanze reggono finché non vengono messe alla prova. Qualcosa comincia a incrinarsi.',
    'infinito:4': 'Le strade convergono: sei pietre e un\'unica minaccia che si avvicina.',
    'infinito:5': 'Quando il rumore finisce resta il silenzio, e le domande su ciò che verrà.',
    'infinito:6': 'Sei pietre, un\'ultima traccia da seguire nel loro universo.',
    'oltre-il-tempo:1': 'Il tempo ha dei custodi e dei nemici. Scopri chi decide che cosa può accadere e che cosa no.',
    'oltre-il-tempo:2': 'E se una sola scelta fosse andata in modo diverso? Ogni variante racconta una verità.',
    'oltre-il-tempo:3': 'Quando i mondi si avvicinano troppo, qualcosa deve cedere.',
    'oltre-il-tempo:4': 'Dopo le rotture il Multiverso cerca un nuovo equilibrio, e chi lo attraversa non resta lo stesso.',
    'oltre-il-tempo:5': 'Un varco è rimasto aperto: attraversalo per chiudere il cerchio.',
    'incursione:1': 'Il minimo indispensabile per arrivare preparati: pochi titoli, ma ognuno conta.',
    'incursione:2': 'Il resto del percorso consigliato: storie che danno senso a ciò che sta per accadere.',
    'incursione:3': 'Approfondimenti per chi vuole di più. Nessun obbligo, solo curiosità.',
    'incursione:4': 'Due mondi si sfiorano. Un ultimo sguardo prima del contatto.'
  };
  var BY = {}; CAMP.forEach(function (c) { BY[c.id] = c; });

  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function ck(c, n) { return 'cap-' + c.id + '-' + n; }
  function sk(kind, c, n, x) { return kind + ':' + c.id + '~' + n + '~' + x; }
  function unitsOf(st, kind, c, n) { var p = kind + ':' + c.id + '~' + n + '~', o = [], k; for (k in st.cons) if (own(st.cons, k) && k.indexOf(p) === 0) o.push(k.slice(p.length)); return o; }
  function usedDos(st, c) { var p = 'cd:' + c.id + '~', o = {}, k; for (k in st.cons) if (own(st.cons, k) && k.indexOf(p) === 0) { var q = k.slice(p.length).split('~'); o[q.slice(1).join('~')] = +q[0]; } return o; }

  /* ====== contesto: identità/dossier collegati ai titoli di un capitolo ====== */
  function inv(ctx) {
    if (ctx._inv) return ctx._inv; var o = {}, app = ctx.app || {};
    Object.keys(app).forEach(function (id) { (app[id] || []).forEach(function (n) { (o[n] = o[n] || []).push(id); }); });
    return (ctx._inv = o);
  }
  function canon(ctx, id) { var r = ctx.red || {}; return r[id] || id; }
  function poolIds(ctx, ch) { var I = inv(ctx), s = {}, el = ctx.elig || {}; ch.tit.forEach(function (n) { (I[n] || []).forEach(function (id) { if (el[id]) s[id] = 1; }); }); return s; }
  function exploredElig(ctx) { var o = {}, el = ctx.elig || {}; Object.keys(ctx.esp || {}).forEach(function (id) { var k = canon(ctx, id); if (el[k]) o[k] = 1; }); return Object.keys(o).sort(); }
  /* tema della campagna: tutti i titoli dei suoi blocchi (anche facoltativi) e le identità/hub collegati */
  function tema(c, ctx) {
    ctx._tm = ctx._tm || {}; if (ctx._tm[c.id]) return ctx._tm[c.id];
    var tit = {}, ids = {}; c.cap.forEach(function (h) { if (!h.ep) { h.tit.forEach(function (n) { tit[n] = 1; }); var p = poolIds(ctx, h); Object.keys(p).forEach(function (i) { ids[i] = 1; }); } });
    (c.temaIds || []).forEach(function (i) { ids[i] = 1; });
    return (ctx._tm[c.id] = { tit: tit, ids: ids });
  }
  function toccaTit(arr, T) { return (arr || []).some(function (n) { return T.tit[n]; }); }
  function epOk(c, ctx, e) {
    if (!e || !e.k) return false; var T = tema(c, ctx), g = e.g || {}, id = e.id;
    if (e.k === 'dossier' || e.k === 'rdos') return !!(T.ids[canon(ctx, id)] || T.ids[id] || toccaTit(g.tit, T));
    if (e.k === 'hubdone' || e.k === 'rhub') return !!(T.ids[id] || toccaTit(ctx.hubTit && ctx.hubTit[id], T));
    if (e.k === 'rel') { var pt = String(id).split('|'), A, B; if (pt[0].indexOf('>') >= 0) { var q = pt[0].split('>'); A = q[0]; B = q[1]; } else { A = pt[0]; B = pt[1]; } return !!(T.ids[A] || T.ids[B] || toccaTit(g.tit, T)); }
    return false;
  }
  function usc(ctx, n) { var t = ctx.tit && ctx.tit[n]; return !!t && !!t.usc; }

  /* ====== sblocco ====== */
  function conclusa(st, c) { return own(st.ric, 'camp-' + c.id); }
  function sbloccata(st, c) { if (!c.apre) return true; return CAMP.some(function (o) { return o.id !== c.id && conclusa(st, o); }); }
  function motivoBlocco(c) { return c.apre ? 'Si apre dopo la conclusione di una prima campagna' : ''; }

  /* ====== progresso dei capitoli (sola lettura) ====== */
  function chiuso(st, c, n) { return own(st.ric, ck(c, n)); }
  function stato(st, c) {
    var core = c.cap.filter(function (h) { return !h.ep && !h.opz; }), tuttiCore = core.every(function (h) { return chiuso(st, c, h.n); });
    var ep = c.cap[c.cap.length - 1];
    return { tuttiCore: tuttiCore, ep: chiuso(st, c, ep.n), fine: conclusa(st, c) };
  }

  /* ====== TICK (muta st; ritorna crediti ed eventi). M = tvaM0; ctx = { vis, esp, app, elig, red, tit, pronto } ====== */
  function tick(M, st, ctx, evs, nowMs) {
    var out = { crediti: [], eventi: [], cambiato: false };
    if (!ctx || !ctx.pronto) return out;
    var azioni = (evs || []).filter(function (e) { return e && (ACT_NUOVE[e.k] || ACT_RIPASSO[e.k]); });   /* ogni azione chiude l'epilogo di UNA sola campagna (mai più campagne con un solo gesto) */
    CAMP.forEach(function (c) {
      if (!sbloccata(st, c) || conclusa(st, c)) return;
      var base = M.consume(st, 'cb', c.id, nowMs); if (base) { out.cambiato = true; }   /* prima osservazione: tutto ciò che è già soddisfatto è prestigio retroattivo */
      var st0 = stato(st, c);                                                            /* stato PRIMA del tick (per l'epilogo) */
      var used = usedDos(st, c), spesi = {}; Object.keys(used).forEach(function (k) { spesi[k] = 1; });
      var expl = exploredElig(ctx), I = inv(ctx);
      c.cap.forEach(function (h) {
        if (h.ep || chiuso(st, c, h.n)) return;
        /* titoli: ogni titolo del blocco visto e uscito vale una volta, fino al numero richiesto */
        var tu = unitsOf(st, 'ct', c, h.n);
        h.tit.forEach(function (n) { if (tu.length < h.nT && ctx.vis && ctx.vis[n] && usc(ctx, n) && tu.indexOf(n) < 0) { if (M.consume(st, 'ct', c.id + '~' + h.n + '~' + n, nowMs)) { tu.push(n); out.cambiato = true; } } });
        /* dossier: assegnati al primo capitolo che ne ha bisogno, dando la precedenza ai più specifici */
        var du = unitsOf(st, 'cd', c, h.n), pool = poolIds(ctx, h);
        if (du.length < h.nD) {
          var cand = expl.filter(function (id) { return pool[id] && !spesi[id]; });
          cand.sort(function (a, b) { return nCap(c, ctx, a) - nCap(c, ctx, b) || (a < b ? -1 : 1); });
          cand.forEach(function (id) { if (du.length < h.nD && M.consume(st, 'cd', c.id + '~' + h.n + '~' + id, nowMs)) { du.push(id); spesi[id] = 1; out.cambiato = true; } });
        }
        if (tu.length >= h.nT && du.length >= h.nD) completa(c, h, base);
      });
      var ep = c.cap[c.cap.length - 1];
      if (!chiuso(st, c, ep.n) && st0.tuttiCore && !base) { for (var q = 0; q < azioni.length; q++) { if (epOk(c, ctx, azioni[q])) { azioni.splice(q, 1); completa(c, ep, false); break; } } }
      /* chiusura: capitoli richiesti + epilogo (sempre «viva»: l'epilogo è un'azione nuova) */
      var s1 = stato(st, c);
      if (s1.tuttiCore && s1.ep && !s1.fine) {
        var r = M.grant(st, 'camp-' + c.id, c.noXp ? 0 : XP_END, nowMs, { pool: null });
        if (r.granted) { out.cambiato = true; out.crediti.push({ tipo: 'campagna', camp: c.id, nome: c.nome, xp: r.xp, retro: false }); }
      }
      function completa(c, h, retro) {
        var r = M.grant(st, ck(c, h.n), c.noXp || retro ? 0 : XP_CAP, nowMs, retro ? { pool: null, src: 'derived' } : { pool: null });
        if (!r.granted) return; out.cambiato = true;
        out.crediti.push({ tipo: 'capitolo', camp: c.id, n: h.n, nome: h.nome, xp: r.xp, retro: !!retro });
        if (!retro) out.eventi.push({ k: 'campCap', id: c.id + '-' + h.n, g: {} });   /* segnale per la sostitutiva S3 (solo progressi nuovi) */
      }
    });
    return out;
    function nCap(c, ctx, id) { var k = 0; c.cap.forEach(function (h) { if (!h.ep && !chiuso(st, c, h.n) && poolIds(ctx, h)[id]) k++; }); return k; }
  }

  /* ====== disponibilità (per S3 e per i Rapporti): esiste un capitolo ancora realizzabile con azioni NUOVE? ====== */
  function disponibile(st, ctx) {
    if (!ctx || !ctx.pronto) return false; var ok = false;
    CAMP.forEach(function (c) {
      if (ok || !sbloccata(st, c) || conclusa(st, c)) return;
      c.cap.forEach(function (h) {
        if (ok || h.ep || h.opz || chiuso(st, c, h.n)) return;
        var tu = unitsOf(st, 'ct', c, h.n), liberi = h.tit.filter(function (n) { return tu.indexOf(n) < 0 && usc(ctx, n) && !(ctx.vis && ctx.vis[n]); }).length;
        if (tu.length + liberi >= h.nT) ok = true;   /* i dossier non sono un limite: l'Atlante ne offre ben più di quelli richiesti */
      });
    });
    return ok;
  }

  /* ====== VISTA per l'interfaccia (con protezione dagli spoiler) ====== */
  function vista(st, ctx, pref) {
    pref = pref || {}; var mode = pref.mode || 'spoilerLight', cut = pref.cutoff || 0;
    return CAMP.map(function (c) {
      var sb = sbloccata(st, c), s = stato(st, c), corrente = -1;
      var cap = c.cap.map(function (h, i) {
        var done = chiuso(st, c, h.n), tu = unitsOf(st, 'ct', c, h.n), du = unitsOf(st, 'cd', c, h.n), rec = st.ric[ck(c, h.n)];
        if (!done && corrente < 0 && !h.opz && (!h.ep || s.tuttiCore)) corrente = i;
        return { n: h.n, nome: h.nome, trama: h.trama, intro: INTRO[c.id + ':' + h.n] || '', ep: !!h.ep, opz: !!h.opz, done: done, retro: !!(rec && rec.src === 'derived'), xp: rec && rec.xp || 0, tHave: tu.length, tNeed: h.nT, dHave: du.length, dNeed: h.nD, bloccato: h.ep && !s.tuttiCore, tit: h.tit.slice(), tUnits: tu };
      });
      var core = cap.filter(function (h) { return !h.opz; });
      cap.forEach(function (h, i) {
        h.stato = h.done ? 'chiuso' : (i === corrente ? 'corrente' : (h.bloccato ? 'sigillato' : 'aperto'));
        /* spoiler: capitoli successivi al corrente riservati in modalità «senza spoiler» (nome, trama e titoli); titoli non visti mascherati se non ancora usciti, oltre la soglia scelta o in un capitolo riservato */
        h.riservato = !h.done && corrente >= 0 && i > corrente && mode === 'spoilerNo';
        h.titoli = h.tit.map(function (n) {
          var v = !!(ctx && ctx.vis && ctx.vis[n]), u = usc(ctx || {}, n), nome = ctx && ctx.nomeTit ? ctx.nomeTit(n) : n, num = parseInt(n, 10);
          var mask = !v && (!u || h.riservato || (cut > 0 && num > cut));
          return { n: n, nome: !u ? 'Titolo non ancora uscito' : (mask ? 'Titolo riservato · N°' + n : nome), visto: v, futuro: !u, mask: mask, contato: h.tUnits.indexOf(n) >= 0 };
        });
        delete h.tit; delete h.tUnits;
      });
      return { id: c.id, nome: c.nome, sub: c.sub, acc: c.acc, sin: c.sin, noXp: !!c.noXp, sbloccata: sb, blocco: sb ? '' : motivoBlocco(c), conclusa: s.fine,
        stato: s.fine ? 'conclusa' : (sb ? 'attiva' : 'bloccata'), cap: cap, fatti: core.filter(function (h) { return h.done; }).length, tot: core.length,
        /* conteggio uniforme: essenziali (né facoltativi né epilogo), facoltativi, epilogo; `tot`/`fatti` restano il totale che chiude la campagna (essenziali + epilogo) */
        nEss: cap.filter(function (h) { return !h.opz && !h.ep; }).length, fEss: cap.filter(function (h) { return !h.opz && !h.ep && h.done; }).length,
        nOpz: cap.filter(function (h) { return h.opz; }).length, fOpz: cap.filter(function (h) { return h.opz && h.done; }).length,
        hasEp: cap.some(function (h) { return h.ep; }), epDone: cap.some(function (h) { return h.ep && h.done; }), nCap: cap.filter(function (h) { return !h.ep; }).length,
        corrente: corrente >= 0 ? cap[corrente].n : 0, xpCap: c.noXp ? 0 : XP_CAP, xpEnd: c.noXp ? 0 : XP_END,
        xpGuadagnati: cap.reduce(function (a, h) { return a + h.xp; }, 0) + (st.ric['camp-' + c.id] && st.ric['camp-' + c.id].xp || 0),
        ric: c.ric.map(function (r) { return { t: r.t, id: r.id, nome: r.nome, esist: !!r.esist, ottenuta: s.fine }; }) };
    });
  }

  /* ====== ricompense ottenute (lette da Tessera/Collezione) ====== */
  function ottenute(st) {
    var o = { emblemi: [], sfondi: [], titoli: [], campagne: [] };
    CAMP.forEach(function (c) { if (conclusa(st, c)) { o.campagne.push(c.id); c.ric.forEach(function (r) { if (r.t === 'emblema') o.emblemi.push(r.id); else if (r.t === 'sfondo') o.sfondi.push(r.id); else if (r.t === 'titolo') o.titoli.push(r.id); }); } });
    return o;
  }
  function matrice() {
    var rows = []; CAMP.forEach(function (c) { c.cap.forEach(function (h) { rows.push({ camp: c.nome, cap: h.n, nome: h.nome, titoli: h.tit.length, nT: h.nT, nD: h.nD, ep: !!h.ep, opz: !!h.opz, xp: c.noXp ? 0 : XP_CAP }); }); });
    return rows;
  }

  var API = { XP_CAP: XP_CAP, XP_END: XP_END, CAMP: CAMP, BY: BY, tick: tick, vista: vista, disponibile: disponibile, ottenute: ottenute, matrice: matrice, sbloccata: sbloccata, conclusa: conclusa };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.tvaCamp = API;
})(typeof window !== 'undefined' ? window : this);
