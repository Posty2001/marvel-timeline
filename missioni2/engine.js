/* TVA Archives — Missioni ed Evolution 2.0 · M1 «Oggi e missioni ricorrenti» — MOTORE PURO (nessun DOM, testabile in Node). v2 (catalogo completo).
   Catalogo approvato: 24 Rapporti, 10 Ordini della settimana, 8 sostitute. Il motore NON legge l'app: riceve eventi già riconosciuti (`segnali.js`) e la
   disponibilità reale (`ctx.av`). Tutto ciò che deve sopravvivere (offerta del giorno, Ordine della settimana, sostitute, progressi parziali, segnali
   consumati) vive nel REGISTRO PERMANENTE (`st.cons` di M0, solo-crescita, fuso senza perdite tra dispositivi): lo stato locale transitorio può essere
   rigenerato senza perdere progressi, senza cambiare le missioni assegnate e senza doppi accrediti.
   Chiavi (tutte in `st.cons`, valore = giorno): sel:r<giorno>~<slot>~<ver>~<modello> (offerta) · sel:o<sett>~<ver>~<catena>~<param> · sel:s<sett>~<tipo>~<ver>~<sostituta>
   · op:<sett>~<catena>~<passo>~<tipo>~<id>~<param> (progresso Ordine) · sp:<sett>~<tipo>~<sost>~<tipo>~<id>~<param> (progresso sostitute) · r-<tipo>:<id> (segnale
   consumato da un Rapporto) · vw:<N°> (titolo visto osservato, giorno). Crediti: rap-<giorno>-<modello> · ord-<sett> (UNO per settimana) · sost-<sett>-<tipo> · sigillo-<giorno>. */
(function (root) {
  'use strict';
  var LOC_KEY = 'marvel-ultimate-timeline-missioni-v2-oggi';   /* stato locale TRANSITORIO (solo istantanea del Quiz, che gira in un'altra pagina): NON nel profilo */
  var RAP_XP = 5, ORD_XP = 100, SOST_XP = 100, RAP_N = 3, SEAL_WEEK_MAX = 3, VER_MAX = 6;

  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
  function has(a, x) { return Array.isArray(a) && a.indexOf(x) >= 0; }
  function inter(a, b) { return (a || []).some(function (x) { return has(b, x); }); }

  /* ================= 24 RAPPORTI ================= (sp = priorità del modello più specifico quando un'azione ne soddisfa più d'uno)
     fonte = da dove nasce il segnale · alt = alternativa rinnovabile quando i contenuti sono esauriti · farm = protezione anti-farming */
  var MODELLI = [
    { id: 'T1', sez: 'Timeline', k: 'vis', sp: 0, t: 'Segna come visto un titolo non ancora visto', fonte: 'Timeline: elenco «visti» (differenza osservata)', alt: 'nuovi titoli in uscita', farm: 'una volta per titolo (r-vis)' },
    { id: 'T2', sez: 'Timeline', k: 'nota', sp: 0, t: 'Scrivi una nota a un titolo che non ne ha', fonte: 'Timeline: note (differenza osservata)', alt: 'nuovi titoli', farm: 'una volta per titolo; cancellare e riscrivere non rigenera' },
    { id: 'T3', sez: 'Timeline', k: 'voto', sp: 0, t: 'Vota un titolo mai votato', fonte: 'Timeline: voti (differenza osservata)', alt: 'nuovi titoli', farm: 'una volta per titolo' },
    { id: 'T4', sez: 'Timeline', k: 'pref', sp: 0, t: 'Aggiungi un titolo ai preferiti', fonte: 'Timeline: preferiti (differenza osservata)', alt: 'nuovi titoli', farm: 'una volta per titolo; togli/rimetti non rigenera' },
    { id: 'T5', sez: 'Timeline', k: 'vis', sp: 2, f: function (g) { return !!g.sagaIniz; }, t: 'Segna come visto un titolo di una saga già iniziata', fonte: 'Timeline: «visti» + saga del titolo (dati della guida)', alt: 'altre saghe iniziate', farm: 'una volta per titolo (r-vis)' },
    { id: 'T6', sez: 'Timeline', k: 'apriSaga', sp: 0, t: 'Apri la scheda di un titolo di una saga mai iniziata', fonte: 'Timeline: apertura della scheda (osservatore della carta)', alt: 'altre saghe non iniziate', farm: 'una volta per titolo; richiudere e riaprire non rigenera' },
    { id: 'E1', sez: 'Episodi', k: 'epv', sp: 0, t: 'Guarda un episodio di una serie', fonte: 'Episodi: «visto» per episodio (episodes-v1)', alt: 'nuovi episodi in uscita', farm: 'una volta per episodio' },
    { id: 'E2', sez: 'Episodi', k: 'epr', sp: 0, t: 'Vota un episodio', fonte: 'Episodi: voto per episodio', alt: 'nuovi episodi in uscita', farm: 'una volta per episodio' },
    { id: 'E3', sez: 'Episodi', k: 'epn', sp: 0, t: 'Scrivi la recensione di un episodio', fonte: 'Episodi: recensione per episodio', alt: 'nuovi episodi in uscita', farm: 'una volta per episodio' },
    { id: 'A1', sez: 'Atlante', k: 'dossier', sp: 0, t: 'Esplora un dossier mai esplorato', fonte: 'Atlante: registro dei dossier esplorati (tva-atlante-v2)', alt: 'rilettura dopo aggiornamento dati / altre alternative', farm: 'una volta per dossier' },
    { id: 'A2', sez: 'Atlante', k: 'hub', sp: 0, t: 'Esplora un hub', fonte: 'Atlante: vista hub osservata (permanenza ≥ 10 s) — definizione provvisoria', alt: 'altri hub', farm: 'una volta per hub' },
    { id: 'A3', sez: 'Atlante', k: 'dossier', sp: 3, f: function (g) { return !!g.art; }, t: 'Esplora il dossier di un artefatto o di un evento', fonte: 'Atlante: dossier esplorato di tipo artefatto/evento', alt: 'altri artefatti/eventi', farm: 'una volta per dossier' },
    { id: 'A4', sez: 'Atlante', k: 'rel', sp: 0, t: 'Segui una relazione del Nexus mai seguita', fonte: 'Atlante: registro delle relazioni seguite', alt: 'sempre disponibile finché esistono relazioni nuove', farm: 'una volta per relazione' },
    { id: 'A5', sez: 'Atlante', k: 'cp', sp: 0, t: 'Confronta due universi mai confrontati', fonte: 'Atlante: vista Confronto osservata (coppia di universi, permanenza ≥ 2 s)', alt: 'coppie di universi già visitati mai confrontate', farm: 'una volta per coppia' },
    { id: 'A6', sez: 'Atlante', k: 'col', sp: 0, t: 'Aggiungi una voce a una raccolta', fonte: 'Atlante: raccolte (differenza osservata)', alt: 'altre voci', farm: 'UNA volta per voce (anche se aggiunta a raccolte diverse); togli/rimetti non rigenera' },
    { id: 'A7', sez: 'Atlante', k: 'pc', sp: 0, t: 'Apri un percorso tra due identità', fonte: 'Atlante: vista Percorso osservata (due identità, permanenza ≥ 2 s)', alt: 'coppie nuove', farm: 'una volta per coppia' },
    { id: 'A8', sez: 'Atlante', k: 'dossier', sp: 3, f: function (g) { return !!g.uniNuovo; }, t: 'Esplora un dossier di un universo non ancora visitato', fonte: 'Atlante: dossier esplorato + universo dell’identità (indice dati)', alt: 'altri universi', farm: 'una volta per dossier' },
    { id: 'A9', sez: 'Atlante', k: 'dossier', sp: 3, f: function (g) { return !!g.recente; }, t: 'Esplora un dossier collegato a un titolo visto di recente', fonte: 'Atlante + Timeline: identità presente in un titolo visto negli ultimi 7 giorni (osservato)', alt: 'dopo nuove visioni', farm: 'una volta per dossier' },
    { id: 'Q1', sez: 'Quiz', k: 'quiz', sp: 0, t: 'Completa una partita di Quiz valida', fonte: 'Quiz: cronologia partite (regola di validità del Quiz: ≥ 10 domande, ≥ 80%)', alt: 'sempre disponibile', farm: 'una volta per partita' },
    { id: 'Q2', sez: 'Quiz', k: 'mondo', sp: 0, t: 'Gioca un mondo mai giocato', fonte: 'Quiz: livelli della campagna giocati (istantanea)', alt: 'mondi sbloccati con livelli non superati', farm: 'una volta per mondo' },
    { id: 'Q3', sez: 'Quiz', k: 'liv', sp: 0, t: 'Supera un livello nuovo del Quiz', fonte: 'Quiz: stelle per livello (istantanea)', alt: 'livelli non superati', farm: 'una volta per livello' },
    { id: 'Q4', sez: 'Quiz', k: 'sigq', sp: 0, t: 'Apri il Sigillo giornaliero del Quiz', fonte: 'Quiz: sfida giornaliera completata (istantanea)', alt: 'solo se la sfida di oggi è disponibile', farm: 'una volta per giorno' },
    { id: 'X1', sez: 'Tessera', k: 'tit', sp: 0, sett: true, t: 'Scegli o cambia il titolo in vetrina', fonte: 'Tessera: titolo (tessera-v2)', alt: 'titoli mai usati', farm: 'una volta per titolo mai usato; max una volta per settimana' },
    { id: 'X2', sez: 'Tessera', k: 'vet', sp: 0, t: 'Aggiungi un elemento alla vetrina', fonte: 'Tessera: vetrina (tessera-v2)', alt: 'solo se hai elementi sbloccati mai usati', farm: 'una volta per elemento mai usato; togli/rimetti non rigenera' },
    /* ---- RINNOVABILI (riserva): non dipendono da scorte di contenuti unici. Offerti solo quando i modelli «a scorta» non bastano a comporre tre Rapporti.
       Chiave di consumo legata al GIORNO (r-<tipo>:<giorno>~<id>): si rinnovano ogni giorno, un solo credito per modello e per giorno. Nessun segnale da Arcade, nessuna modifica di voti/note/preferiti. ---- */
    { id: 'R1', sez: 'Atlante', k: 'rdos', sp: 0, rinn: true, t: 'Rileggi un dossier già esplorato', fonte: 'Atlante: dossier già esplorato prima dell’apertura, consultato ≥ 10 s (stato della vista, sola lettura)', alt: 'sempre disponibile finché esiste un dossier esplorato', farm: 'un credito per (giorno, dossier); max un Rapporto per modello e per giorno' },
    { id: 'R2', sez: 'Atlante', k: 'rhub', sp: 0, rinn: true, t: 'Rivisita un hub già esplorato', fonte: 'Atlante: vista hub osservata (≥ 10 s) di un hub già esplorato', alt: 'sempre disponibile finché esiste un hub già esplorato', farm: 'un credito per (giorno, hub)' },
    { id: 'R3', sez: 'Atlante', k: 'rcp', sp: 0, rinn: true, t: 'Ripeti un confronto tra universi già confrontati', fonte: 'Atlante: vista Confronto osservata (≥ 2 s) di una coppia già confrontata', alt: 'sempre disponibile finché esiste una coppia già confrontata', farm: 'un credito per (giorno, coppia)' },
    { id: 'R4', sez: 'Timeline', k: 'rtit', sp: 0, rinn: true, t: 'Consulta la scheda di un titolo di una saga già iniziata', fonte: 'Timeline: scheda aperta (pagina del titolo) e consultata ≥ 10 s, schermata visibile; nessuna visione richiesta', alt: 'sempre disponibile (basta consultare, non rivedere)', farm: 'un credito per (giorno, titolo)' }
  ];
  var KTXT = { vis: 'un titolo visto', nota: 'una nota', voto: 'un voto', pref: 'un preferito', epv: 'un episodio visto', epr: 'un voto a un episodio', epn: 'una recensione di episodio',
    dossier: 'un dossier esplorato', hub: 'un hub esplorato', hubdone: 'un hub completato', rel: 'una relazione seguita', col: 'una voce in una raccolta', cp: 'un confronto tra universi', pc: 'un percorso tra identità',
    quiz: 'una partita di Quiz', liv: 'un livello Quiz', campCap: 'un capitolo di campagna chiuso', rdos: 'un dossier riletto', rhub: 'un hub rivisitato', rcp: 'un confronto ripetuto', rtit: 'una scheda di titolo consultata' };

  /* ================= 10 ORDINI ================= passo: { k, n, f(g,P,W), par(g), dep:[passi], distinct, t(P,W), pre }.
     `dep` = ordine significativo (il passo si apre solo dopo i passi da cui dipende, perché ne usa il risultato); i passi senza `dep` sono liberi. */
  function nomeT(W, n) { return W && W.nomeTit ? W.nomeTit(n) : n; }
  function numP(p) { return String(p).split(';')[0]; }
  var CATENE = [
    { id: 'O1', n: 'La saga e il suo mondo', note: 'un titolo di una saga in corso → un personaggio che vi compare → una partita Quiz', p: [
      { k: 'vis', f: function (g) { return !!g.sagaIniz; }, par: function (g) { return g.num; }, t: function () { return 'Segna visto un titolo di una saga già iniziata'; } },
      { k: 'dossier', dep: [0], f: function (g, P) { return has(g.tit, numP(P[0][0])); }, t: function (P, W) { return P[0].length ? 'Esplora il dossier di un personaggio che compare in «' + nomeT(W, numP(P[0][0])) + '»' : 'Esplora il dossier di un personaggio che compare in quel titolo'; } },
      { k: 'quiz', t: function () { return 'Completa una partita di Quiz valida'; } } ] },
    { id: 'O2', n: 'Nota, rete, voto', note: 'una nota a un titolo visto → una relazione tra due identità dello stesso titolo → un voto', p: [
      { k: 'nota', f: function (g) { return !!g.visto; }, par: function (g) { return g.num; }, t: function () { return 'Scrivi una nota a un titolo che hai già visto'; } },
      { k: 'rel', dep: [0], f: function (g, P) { return has(g.tit, numP(P[0][0])); }, t: function (P, W) { return P[0].length ? 'Segui una relazione tra due identità presenti in «' + nomeT(W, numP(P[0][0])) + '»' : 'Segui una relazione tra due identità dello stesso titolo'; } },
      { k: 'voto', t: function () { return 'Vota un titolo'; } } ] },
    { id: 'O3', n: 'Due titoli, un hub, una raccolta', note: 'due titoli della stessa categoria → un hub collegato → una raccolta con almeno tre voci', p: [
      { k: 'vis', n: 2, f: function (g, P) { if (!P[0].length) return true; var q = String(P[0][0]).split(';'); return g.num !== q[0] && inter(g.cats, (q[1] || '').split(',')); }, par: function (g) { return g.num + ';' + (g.cats || []).join(','); }, t: function () { return 'Segna visti due titoli della stessa categoria'; } },
      { k: 'hub', dep: [0], f: function (g, P) { return P[0].some(function (p) { return has(g.tit, numP(p)); }); }, t: function () { return 'Esplora un hub collegato a quei titoli'; } },
      { k: 'col', f: function (g) { return (g.n | 0) >= 3; }, t: function () { return 'Porta una raccolta ad almeno tre voci'; } } ] },
    { id: 'O4', n: 'Dal set alla scheda', note: 'un episodio → il dossier di un’identità della serie → una nota', p: [
      { k: 'epv', par: function (g) { return g.num; }, t: function () { return 'Guarda un episodio di una serie'; } },
      { k: 'dossier', dep: [0], f: function (g, P) { return has(g.tit, P[0][0]); }, t: function (P, W) { return P[0].length ? 'Esplora il dossier di un’identità di «' + nomeT(W, P[0][0]) + '»' : 'Esplora il dossier di un’identità di quella serie'; } },
      { k: 'nota', dep: [0], f: function (g, P) { return g.num === P[0][0]; }, t: function (P, W) { return P[0].length ? 'Scrivi una nota a «' + nomeT(W, P[0][0]) + '»' : 'Scrivi una nota alla serie'; } } ] },
    { id: 'O5', n: 'Un mondo nuovo', note: 'un universo nuovo → un confronto con un universo già visitato → un percorso tra due identità', p: [
      { k: 'dossier', f: function (g) { return !!g.uniNuovo; }, par: function (g) { return g.uni; }, t: function () { return 'Esplora un dossier di un universo non ancora visitato'; } },
      { k: 'cp', dep: [0], f: function (g, P) { var u = P[0][0]; return (g.ua === u && !!g.vB) || (g.ub === u && !!g.vA); }, t: function (P, W) { return P[0].length ? 'Confronta ' + (W && W.nomeUni ? W.nomeUni(P[0][0]) : 'quell’universo') + ' con un universo già visitato' : 'Confronta quell’universo con uno già visitato'; } },
      { k: 'pc', t: function () { return 'Apri un percorso tra due identità'; } } ] },
    { id: 'O6', n: 'Il prossimo titolo', note: 'un titolo non ancora visto → la sua voce nell’Atlante → un preferito', p: [
      { k: 'vis', par: function (g) { return g.num; }, t: function () { return 'Segna come visto un titolo nuovo'; } },
      { k: 'dossier', dep: [0], f: function (g, P) { return has(g.tit, P[0][0]); }, t: function (P, W) { return P[0].length ? 'Apri la sua voce nell’Atlante: un personaggio di «' + nomeT(W, P[0][0]) + '»' : 'Apri la sua voce nell’Atlante'; } },
      { k: 'pref', t: function () { return 'Aggiungi un titolo ai preferiti'; } } ] },
    { id: 'O7', n: 'Tre mondi e una prova', note: 'tre dossier di tre universi diversi → una partita Quiz → un voto', p: [
      { k: 'dossier', n: 3, distinct: true, par: function (g) { return g.uni || ''; }, f: function (g) { return !!g.uni; }, t: function () { return 'Esplora tre dossier di tre universi diversi'; } },
      { k: 'quiz', t: function () { return 'Completa una partita di Quiz valida'; } },
      { k: 'voto', t: function () { return 'Vota un titolo'; } } ] },
    { id: 'O8', n: 'Uscita recente', note: 'un titolo di uscita recente → un dossier collegato → una nota', p: [
      { k: 'vis', f: function (g) { return !!g.ric; }, par: function (g) { return g.num; }, t: function () { return 'Segna visto un titolo uscito negli ultimi 12 mesi'; } },
      { k: 'dossier', dep: [0], f: function (g, P) { return has(g.tit, P[0][0]); }, t: function (P, W) { return P[0].length ? 'Esplora un dossier collegato a «' + nomeT(W, P[0][0]) + '»' : 'Esplora un dossier collegato a quel titolo'; } },
      { k: 'nota', dep: [0], f: function (g, P) { return g.num === P[0][0]; }, t: function (P, W) { return P[0].length ? 'Scrivi una nota a «' + nomeT(W, P[0][0]) + '»' : 'Scrivi una nota a quel titolo'; } } ] },
    { id: 'O9', n: 'Saga in corso', note: 'una saga con almeno un titolo visto → completare un altro titolo della stessa → un dossier', param: 'saga', p: [
      { k: 'pre', t: function (P, W, par) { return 'Saga in corso: ' + (W && W.nomeSaga ? W.nomeSaga(par) : 'già avviata'); } },
      { k: 'vis', f: function (g, P, W, par) { return g.sagaH === par; }, par: function (g) { return g.num; }, t: function (P, W, par) { return 'Completa un altro titolo di ' + (W && W.nomeSaga ? W.nomeSaga(par) : 'quella saga'); } },
      { k: 'dossier', t: function () { return 'Esplora un dossier'; } } ] },
    { id: 'O10', n: 'Rete e confronto', note: 'un hub → una relazione → un confronto', p: [
      { k: 'hub', t: function () { return 'Esplora un hub'; } },
      { k: 'rel', t: function () { return 'Segui una relazione del Nexus'; } },
      { k: 'cp', t: function () { return 'Confronta due universi mai confrontati'; } } ] },

    /* ---- 4 ORDINI RINNOVABILI (veterani): requisiti costruiti solo su segnali di consultazione reali (Quiz, vista Atlante ≥ soglia, scheda aperta ≥ 10 s);
       nessuna scorta di contenuti unici, nessuna modifica di voti/note/preferiti, nessuna visione obbligatoria, nessun segnale da Arcade.
       Scelti solo quando nessun Ordine «a scorta» è realizzabile; un solo Ordine a settimana, 100 XP, tetto 300 XP invariati. ---- */
    { id: 'O11', rinn: true, n: 'Protocollo conoscenza', note: 'tre partite Quiz valide → il Sigillo giornaliero del Quiz', p: [
      { k: 'quiz', n: 3, t: function () { return 'Completa tre partite di Quiz valide'; } },
      { k: 'sigq', t: function () { return 'Apri il Sigillo giornaliero del Quiz'; } } ] },
    { id: 'O12', rinn: true, n: 'Indagine multiversale', note: 'due confronti tra universi → un hub → un percorso tra due identità', p: [
      { k: 'cp', n: 2, t: function () { return 'Confronta due coppie di universi'; } },
      { k: 'hub', t: function () { return 'Consulta un hub per almeno 10 secondi'; } },
      { k: 'pc', t: function () { return 'Apri un percorso tra due identità'; } } ] },
    { id: 'O13', rinn: true, n: 'Revisione degli archivi', note: 'tre dossier già esplorati di tre universi diversi → un hub', p: [
      { k: 'rdos', n: 3, distinct: true, par: function (g) { return g.uni || ''; }, f: function (g) { return !!g.uni; }, t: function () { return 'Rileggi tre dossier già esplorati di tre universi diversi'; } },
      { k: 'hub', t: function () { return 'Consulta un hub per almeno 10 secondi'; } } ] },
    { id: 'O14', rinn: true, n: 'Analisi temporale', note: 'tre schede di titoli usciti in anni diversi → un dossier collegato ai titoli', p: [
      { k: 'rtit', n: 3, distinct: true, par: function (g) { return g.anno || ''; }, f: function (g) { return !!g.anno; }, t: function () { return 'Consulta le schede di tre titoli usciti in anni diversi'; } },
      { k: 'rdos', f: function (g) { return (g.tit || []).length > 0; }, t: function () { return 'Rileggi il dossier di un’identità che compare nei titoli'; } } ] }
  ];
  function stepN(s) { return s.n || 1; }

  /* ================= 8 SOSTITUTE ================= op: 'ora' (operativa; S3 attivata con le Campagne di M2) */
  var SOST = [
    { id: 'S1', k: 'dossier', n: 3, distinct: 'uni', f: function (g) { return !!g.uniNuovo; }, par: function (g) { return g.uni; }, op: 'ora', t: 'Esplora tre universi non ancora visitati', fonte: 'Atlante: dossier + universo (indice dati)', alt: 'altri universi', farm: 'un solo dossier per universo' },
    { id: 'S2', k: 'hubdone', n: 1, op: 'ora', t: 'Completa un hub dell’Atlante', fonte: 'Atlante: hub completati (registro)', alt: 'altri hub', farm: 'una volta per hub' },
    { id: 'S3', k: 'campCap', n: 1, op: 'ora', t: 'Chiudi un capitolo di campagna', fonte: 'Campagne (M2): segnale `campCap` emesso alla chiusura di un capitolo con progressi NUOVI (mai per quelli riconosciuti retroattivamente)', alt: 'altre campagne', farm: 'una volta per capitolo' },
    { id: 'S4', k: 'voto', n: 3, op: 'ora', t: 'Vota tre titoli mai votati', fonte: 'Timeline: voti', alt: 'nuovi titoli', farm: 'una volta per titolo' },
    { id: 'S5', k: 'nota', n: 2, op: 'ora', t: 'Scrivi due note a titoli senza nota', fonte: 'Timeline: note', alt: 'nuovi titoli', farm: 'una volta per titolo' },
    { id: 'S6', k: 'pc', n: 2, distinct: 'id', op: 'ora', t: 'Apri due percorsi tra identità', fonte: 'Atlante: vista Percorso osservata', alt: 'coppie nuove', farm: 'una volta per coppia' },
    { id: 'S7', k: 'rel', n: 5, op: 'ora', t: 'Segui cinque relazioni nuove nel Nexus', fonte: 'Atlante: relazioni seguite', alt: 'relazioni nuove', farm: 'una volta per relazione' },
    { id: 'S8', k: 'dossier', n: 5, f: function (g) { return !!g.art; }, op: 'ora', t: 'Esplora cinque dossier di artefatti o eventi', fonte: 'Atlante: dossier esplorati di tipo artefatto/evento', alt: 'altri artefatti/eventi', farm: 'una volta per dossier' }
  ];
  var TIPI = ['settimanale', 'tematica', 'saga', 'segreta'];
  var TIPO_NOME = { settimanale: 'Guida settimanale', tematica: 'Missione tematica', saga: 'Missione di saga', segreta: 'Archivio segreto' };

  function modello(id) { for (var i = 0; i < MODELLI.length; i++) if (MODELLI[i].id === id) return MODELLI[i]; return null; }
  function catena(id) { for (var i = 0; i < CATENE.length; i++) if (CATENE[i].id === id) return CATENE[i]; return null; }
  function sostDef(id) { for (var i = 0; i < SOST.length; i++) if (SOST[i].id === id) return SOST[i]; return null; }

  /* ---------- indice del registro per giorno/settimana correnti (una scansione per tick) ---------- */
  function indice(st, day, wk) {
    var X = { slot: {}, ord: [], sost: {}, op: [], sp: {} }, pr = 'sel:r' + day + '~', po = 'sel:o' + wk + '~', ps = 'sel:s' + wk + '~', pop = 'op:' + wk + '~', psp = 'sp:' + wk + '~';
    Object.keys(st.cons).forEach(function (k) {
      if (k.indexOf('sel:') === 0) {
        if (k.indexOf(pr) === 0) { var a = k.slice(pr.length).split('~'); var sl = +a[0], v = +a[1]; (X.slot[sl] = X.slot[sl] || []).push({ ver: v, m: a[2] }); }
        else if (k.indexOf(po) === 0) { var b = k.slice(po.length).split('~'); X.ord.push({ ver: +b[0], c: b[1], par: b.slice(2).join('~') }); }
        else if (k.indexOf(ps) === 0) { var c = k.slice(ps.length).split('~'); (X.sost[c[0]] = X.sost[c[0]] || []).push({ ver: +c[1], s: c[2] }); }
      } else if (k.indexOf(pop) === 0) { var d = k.slice(pop.length).split('~'); X.op.push({ c: d[0], s: +d[1], k: d[2], id: d[3], par: d.slice(4).join('~') }); }
      else if (k.indexOf(psp) === 0) { var e = k.slice(psp.length).split('~'); (X.sp[e[0]] = X.sp[e[0]] || []).push({ s: e[1], k: e[2], id: e[3], par: e.slice(4).join('~') }); }
    });
    return X;
  }
  function vinci(arr, keyf) {   /* versione più alta; a parità, il valore lessicograficamente minore (commutativo tra dispositivi) */
    var best = null; (arr || []).forEach(function (x) { if (!best || x.ver > best.ver || (x.ver === best.ver && keyf(x) < keyf(best))) best = x; }); return best;
  }

  function offrib(day, av, escludi) {
    var cand = MODELLI.filter(function (m) { return av[m.id] && escludi.indexOf(m.id) < 0; });
    cand.sort(function (a, b) { return hash(day + '|' + a.id) - hash(day + '|' + b.id); });
    return cand;
  }
  function scegliNuovo(day, av, presenti, sezUsate) {   /* i modelli «a scorta» hanno la precedenza; i rinnovabili (riserva) solo se non ne restano */
    var tutti = offrib(day, av, presenti), gruppi = [tutti.filter(function (m) { return !m.rinn; }), tutti.filter(function (m) { return m.rinn; })];
    for (var g = 0; g < gruppi.length; g++) {
      var cand = gruppi[g];
      for (var i = 0; i < cand.length; i++) if (sezUsate.indexOf(cand[i].sez) < 0) return cand[i].id;
      if (cand.length) return cand[0].id;
    }
    return null;
  }
  /* Selezione iniziale pura (usata anche dai test): 3 modelli, sezioni diverse se possibile */
  function scegli(day, av) {
    var out = [], sez = [];
    for (var n = 0; n < RAP_N; n++) { var m = scegliNuovo(day, av, out, sez); if (!m) break; out.push(m); sez.push(modello(m).sez); }
    return out;
  }
  function catenaFattibile(c, av) { return !!(av.chain && av.chain[c.id]); }
  function scegliCatena(wk, av, ultima) {
    var cand = CATENE.filter(function (c) { return !c.rinn && catenaFattibile(c, av); });
    if (!cand.length) cand = CATENE.filter(function (c) { return c.rinn && catenaFattibile(c, av); });   /* riserva rinnovabile */
    if (!cand.length) return null;
    cand.sort(function (a, b) { return hash(wk + '|' + a.id) - hash(wk + '|' + b.id); });
    for (var i = 0; i < cand.length; i++) if (cand[i].id !== ultima) return cand[i];
    return cand[0];
  }
  function usatoSett(M, st, pre, wk) { return Object.keys(st.cons).some(function (k) { return k.indexOf(pre) === 0 && M.isoWeek(st.cons[k]) === wk; }); }
  function weekNum(wk) { return String(wk).split('-W')[1]; }

  /* ---------- tick: assegna/stabilizza offerta, Ordine e sostitute; registra progressi; assegna crediti ----------
     ctx = { pronto:bool (dati reali caricati), av:{ rap:{id:bool}, chain:{id:bool}, sost:{id:bool} }, cls:{tipo:bool = classica NON più raggiungibile}, saghe:[hash saga con ≥1 titolo visto e ≥1 non visto], W:{nomi} }
     evs = [{ k, id, g }] eventi già riconosciuti (azioni nuove). */
  function tick(M, st, ctx, evs, nowMs) {
    ctx = ctx || {}; evs = evs || []; var av = ctx.av || { rap: {}, chain: {}, sost: {} }, out = { crediti: [], cambiato: false };
    var t = M.effectiveNow(st, nowMs), day = M.dayKey(t.now, st.clock.tz), wk = M.isoWeek(day); out.orologio = t.flag;
    function put(kind, id) { var r = M.consume(st, kind, id, nowMs); if (r) out.cambiato = true; return r; }
    var X = indice(st, day, wk);

    /* --- 1) offerta del giorno (3 slot, stabile nel registro) --- */
    var slots = [0, 1, 2].map(function (i) { var w = vinci(X.slot[i], function (x) { return x.m; }); return w ? { ver: w.ver, m: w.m === '-' ? null : w.m } : { ver: 0, m: null }; });
    function fatto(m) { return !!m && M.has(st, 'rap-' + day + '-' + m); }
    if (ctx.pronto) {
      slots.forEach(function (s, i) {
        var presenti = slots.map(function (x) { return x.m; }).filter(Boolean), sez = presenti.map(function (m) { return (modello(m) || {}).sez; });
        if (s.ver >= VER_MAX) return;
        if (!s.m) {
          var nuovo = scegliNuovo(day, av.rap || {}, presenti, sez); if (nuovo) { s.ver++; s.m = nuovo; put('sel', 'r' + day + '~' + i + '~' + s.ver + '~' + nuovo); }
          else if (s.ver === 0) { /* nessun modello realizzabile: resta vuoto (mai un Rapporto impossibile) */ }
        } else if (!fatto(s.m) && !(av.rap || {})[s.m]) {   /* non completato e diventato irrealizzabile → sostituzione */
          var alt = scegliNuovo(day, av.rap || {}, presenti, sez); s.ver++;
          if (alt) { s.m = alt; put('sel', 'r' + day + '~' + i + '~' + s.ver + '~' + alt); } else { s.m = null; put('sel', 'r' + day + '~' + i + '~' + s.ver + '~-'); }
        }
      });
    }

    /* --- 2) Ordine della settimana (UNO per settimana; credito = chiave unica ord-<sett>) --- */
    var ordGia = Object.keys(st.ric).some(function (k) { return k.indexOf('ord-' + wk) === 0; });   /* include le chiavi ord-<sett>-<catena> della prima versione di M1 */
    var os = vinci(X.ord, function (x) { return x.c + '~' + x.par; });
    if (!os && ctx.pronto && !ordGia) {
      var ultima = null, c0 = scegliCatena(wk, av, ultima);
      if (c0) { var par = ''; if (c0.param === 'saga') { var sg = (ctx.saghe || []).slice().sort(function (a, b) { return hash(wk + a) - hash(wk + b); })[0]; par = sg || ''; }
        if (c0.param !== 'saga' || par) { put('sel', 'o' + wk + '~1~' + c0.id + '~' + par); os = { ver: 1, c: c0.id, par: par }; } }
    }
    var ch = os && catena(os.c);
    function passiOrd() {   /* progresso derivato dal registro (mai dallo stato locale) */
      if (!ch) return null; var P = ch.p.map(function () { return []; });
      X.op.filter(function (o) { return o.c === ch.id; }).forEach(function (o) { if (P[o.s]) P[o.s].push({ k: o.k, id: o.id, par: o.par }); });
      return P;
    }
    function contaP(P, i) { return ch.p[i].k === 'pre' ? 1 : P[i].length; }
    function ordCompleto(P) { return ch.p.every(function (s, i) { return contaP(P, i) >= stepN(s); }); }

    /* --- 3) sostitute (una per tipo di classica non più raggiungibile) --- */
    var sostSel = {};
    TIPI.forEach(function (tp) {
      var w = vinci(X.sost[tp], function (x) { return x.s; }), usate = TIPI.map(function (o) { var q = vinci(X.sost[o], function (x) { return x.s; }); return q && q.s; }).filter(Boolean);
      if (!w && ctx.pronto && (ctx.cls || {})[tp] && !M.has(st, 'sost-' + wk + '-' + tp)) {
        var cand = SOST.filter(function (s) { return s.op === 'ora' && (av.sost || {})[s.id] && usate.indexOf(s.id) < 0; });
        cand.sort(function (a, b) { return hash(wk + tp + a.id) - hash(wk + tp + b.id) || (a.id < b.id ? -1 : 1); });
        if (cand.length) { put('sel', 's' + wk + '~' + tp + '~1~' + cand[0].id); w = { ver: 1, s: cand[0].id }; (X.sost[tp] = X.sost[tp] || []).push(w); }
      }
      if (w) sostSel[tp] = w.s;
    });

    /* --- 4) eventi → crediti --- */
    evs.forEach(function (e) {
      if (e.k === 'vis' && e.id) put('vw', e.id);   /* memoria dei titoli visti osservati (per «visto di recente») — solo registrazione */
      /* 4a) Rapporto del giorno: al massimo uno per azione, il più specifico tra i modelli offerti ancora aperti */
      var offerti = slots.map(function (s) { return s.m; }).filter(function (m) { return m && !fatto(m); }).map(modello).filter(function (m) { return m && m.k === e.k && (!m.f || m.f(e.g || {})) && !(m.sett && usatoSett(M, st, 'r-' + e.k + ':', wk)); });
      if (offerti.length) {
        offerti.sort(function (a, b) { return b.sp - a.sp; });
        var m = offerti[0];
        if (put('r-' + e.k, m.rinn ? day + '~' + e.id : e.id)) {   /* i rinnovabili si consumano per (giorno, elemento): si rinnovano ogni giorno */
          var g = M.grant(st, 'rap-' + day + '-' + m.id, RAP_XP, nowMs, { pool: 'rap' }); out.cambiato = true;
          if (g.granted) out.crediti.push({ tipo: 'rapporto', id: m.id, xp: g.xp, cap: !!g.capped });
          sigillo(M, st, day, wk, nowMs, out);
        }
      }
      /* 4b) Ordine: l'azione serve il primo passo applicabile ancora aperto (rispettando le dipendenze) */
      if (ch && !ordGia && !M.has(st, 'ord-' + wk)) {
        var P = passiOrd();
        for (var i = 0; i < ch.p.length; i++) {
          var s = ch.p[i]; if (s.k !== e.k || contaP(P, i) >= stepN(s)) continue;
          if ((s.dep || []).some(function (d) { return contaP(P, d) < stepN(ch.p[d]); })) continue;
          var Pv = P.map(function (a) { return a.map(function (x) { return x.par; }); });
          if (s.f && !s.f(e.g || {}, Pv, ctx.W, os.par)) continue;
          var par = s.par ? String(s.par(e.g || {})) : '';
          if (P[i].some(function (x) { return x.id === e.id; }) || P.some(function (a, j) { return j !== i && a.some(function (x) { return x.k === e.k && x.id === e.id; }); })) continue;
          if (s.distinct && P[i].some(function (x) { return x.par === par; })) continue;
          if (put('op', wk + '~' + ch.id + '~' + i + '~' + e.k + '~' + e.id + '~' + par)) { P[i].push({ k: e.k, id: e.id, par: par }); X.op.push({ c: ch.id, s: i, k: e.k, id: e.id, par: par }); }
          break;
        }
        if (ordCompleto(P) && !M.has(st, 'ord-' + wk)) {
          var go = M.grant(st, 'ord-' + wk, ORD_XP, nowMs, { pool: 'ordine' }); out.cambiato = true;
          if (go.granted) { out.crediti.push({ tipo: 'ordine', id: ch.id, xp: go.xp, cap: !!go.capped }); sigillo(M, st, day, wk, nowMs, out); }
        }
      }
      /* 4c) sostitute */
      TIPI.forEach(function (tp) {
        var sid = sostSel[tp], d = sid && sostDef(sid); if (!d || d.op !== 'ora' || d.k !== e.k || M.has(st, 'sost-' + wk + '-' + tp)) return;
        if (d.f && !d.f(e.g || {})) return;
        var L = (X.sp[tp] || []).filter(function (x) { return x.s === sid; }), par = d.par ? String(d.par(e.g || {})) : e.id;
        if (L.length >= d.n || L.some(function (x) { return x.id === e.id; }) || (d.distinct && L.some(function (x) { return x.par === par; }))) return;
        if (put('sp', wk + '~' + tp + '~' + sid + '~' + e.k + '~' + e.id + '~' + par)) {
          (X.sp[tp] = X.sp[tp] || []).push({ s: sid, k: e.k, id: e.id, par: par });
          if (L.length + 1 >= d.n) { var g3 = M.grant(st, 'sost-' + wk + '-' + tp, SOST_XP, nowMs, { pool: 'sost' }); out.cambiato = true; if (g3.granted) out.crediti.push({ tipo: 'sostituta', id: tp, xp: g3.xp, cap: !!g3.capped }); sigillo(M, st, day, wk, nowMs, out); }
        }
      });
    });
    return out;
  }
  /* Sigillo del giorno: 3 Rapporti nello stesso giorno → 1 sigillo (massimo 1/giorno, 3/settimana). Solo registrazione (le Stagioni sono M5). */
  function sigillo(M, st, day, wk, nowMs, out) {
    var D = st.days[day]; if (!D || D.rap < RAP_N || M.has(st, 'sigillo-' + day)) return;
    var n = 0; Object.keys(st.ric).forEach(function (k) { if (k.indexOf('sigillo-') === 0 && st.ric[k].d && M.isoWeek(st.ric[k].d) === wk) n++; });
    if (n >= SEAL_WEEK_MAX) return;
    var g = M.grant(st, 'sigillo-' + day, 0, nowMs, {}); if (g.granted) out.crediti.push({ tipo: 'sigillo', id: day, xp: 0 });
  }

  /* ---------- vista per l'interfaccia (sola lettura; ricostruita interamente dal registro) ---------- */
  function vista(M, st, ctx, nowMs) {
    ctx = ctx || {}; var av = ctx.av || { rap: {}, chain: {}, sost: {} }, W = ctx.W;
    var t = M.effectiveNow(st, nowMs), day = M.dayKey(t.now, st.clock.tz), wk = M.isoWeek(day), ws = M.weekStatus(st, nowMs), X = indice(st, day, wk);
    var rap = [0, 1, 2].map(function (i) { var w = vinci(X.slot[i], function (x) { return x.m; }); return w && w.m !== '-' ? w.m : null; }).filter(Boolean).map(function (id) {
      var m = modello(id) || { t: '', sez: '' }, e = st.ric['rap-' + day + '-' + id]; return { id: id, sez: m.sez, k: m.k, t: m.t, done: !!e, xp: e ? e.xp : RAP_XP, cap: !!(e && e.cap) }; });
    var os = vinci(X.ord, function (x) { return x.c + '~' + x.par; }), ch = os && catena(os.c), ord = null;
    if (ch) {
      var P = ch.p.map(function () { return []; }); X.op.filter(function (o) { return o.c === ch.id; }).forEach(function (o) { if (P[o.s]) P[o.s].push(o.par); });
      var oe = null; Object.keys(st.ric).forEach(function (k) { if (k.indexOf('ord-' + wk) === 0) oe = st.ric[k]; });
      var cont = function (i) { return ch.p[i].k === 'pre' ? 1 : P[i].length; };
      ord = { id: ch.id, nome: ch.n, note: ch.note, done: !!oe, xp: oe ? oe.xp : ORD_XP, cap: !!(oe && oe.cap), passi: ch.p.map(function (s, i) {
        var n = stepN(s), have = Math.min(n, cont(i)), bloccato = !(have >= n) && (s.dep || []).some(function (d) { return cont(d) < stepN(ch.p[d]); });
        return { kind: s.k, t: s.t(P, W, os.par), n: n, have: have, bloccato: bloccato, legato: !!(s.dep && s.dep.length) }; }) };
      ord.ordineSignificativo = ch.p.some(function (s) { return s.dep && s.dep.length; });
    } else {
      var gia = null; Object.keys(st.ric).forEach(function (k) { if (k.indexOf('ord-' + wk) === 0) gia = st.ric[k]; });
      if (gia) ord = { id: 'x', nome: 'Ordine della settimana', note: '', done: true, xp: gia.xp, cap: !!gia.cap, passi: [], ordineSignificativo: false };
    }
    var sost = []; TIPI.forEach(function (tp) {
      var w = vinci(X.sost[tp], function (x) { return x.s; }); if (!w) return; var d = sostDef(w.s); if (!d) return; var L = (X.sp[tp] || []).filter(function (x) { return x.s === w.s; }), e = st.ric['sost-' + wk + '-' + tp];
      sost.push({ tipo: tp, nome: TIPO_NOME[tp], id: d.id, k: d.k, t: d.t, n: d.n, have: Math.min(d.n, e ? d.n : L.length), done: !!e, xp: e ? e.xp : SOST_XP, cap: !!(e && e.cap) }); });
    var sw = 0; Object.keys(st.ric).forEach(function (k) { if (k.indexOf('sigillo-') === 0 && st.ric[k].d && M.isoWeek(st.ric[k].d) === wk) sw++; });
    var D = st.days[day] || { rap: 0, xp: 0 };
    return { day: day, week: wk, rapporti: rap, rapFatti: D.rap, rapMax: RAP_N, ordine: ord, sostitute: sost, pronto: !!ctx.pronto,
      sigillo: { oggi: M.has(st, 'sigillo-' + day), settimana: sw, max: SEAL_WEEK_MAX }, tetto: { usati: ws.weekXp, max: ws.weekCap, restanti: ws.weekLeft }, xpOggi: D.xp, orologio: t.flag };
  }

  /* ---------- matrice delle 42 attività (generata dal codice) ---------- */
  function matrice() {
    var rows = [];
    MODELLI.forEach(function (m) { rows.push({ tipo: 'Rapporto', id: m.id, sez: m.sez, t: m.t, stato: m.rinn ? 'Operativa ora (rinnovabile, riserva)' : 'Operativa ora', fonte: m.fonte, disp: m.rinn ? 'Riserva: offerta solo quando i modelli a scorta non bastano a comporre tre Rapporti; non dipende da scorte di contenuti' : 'Offerta solo se esiste almeno un’azione nuova realizzabile oggi (dati reali)', alt: m.alt, farm: m.farm }); });
    CATENE.forEach(function (c) { rows.push({ tipo: 'Ordine', id: c.id, sez: c.p.map(function (s) { return s.k; }).join(' → '), t: c.n + ': ' + c.note, stato: c.rinn ? 'Operativa ora (rinnovabile, riserva)' : 'Operativa ora', fonte: 'Segnali dei passi (v. Rapporti); legami logici applicati sui dati', disp: c.rinn ? 'Riserva: scelta solo se nessun Ordine a scorta è realizzabile; richiede solo consultazioni reali, mai scorte di contenuti' : 'Scelta solo se ogni passo è realizzabile e i legami sono soddisfabili', alt: 'altra catena fattibile (mai la stessa della precedente se possibile)', farm: 'UNO per settimana (chiave ord-<sett>); progressi nel registro; nessuna rigenerazione' }); });
    SOST.forEach(function (s) { rows.push({ tipo: 'Sostitutiva', id: s.id, sez: s.k, t: s.t, stato: s.op === 'ora' ? 'Operativa ora' : 'Attivabile in M2 (contratto predisposto, NON operativa)', fonte: s.fonte, disp: 'Assegnata solo se la classica del tipo non è più raggiungibile e la sostitutiva è realizzabile', alt: s.alt, farm: s.farm + '; una per tipo e per settimana' }); });
    return rows;
  }

  var api = { LOC_KEY: LOC_KEY, MODELLI: MODELLI, CATENE: CATENE, SOST: SOST, TIPI: TIPI, TIPO_NOME: TIPO_NOME, KTXT: KTXT, RAP_XP: RAP_XP, ORD_XP: ORD_XP, SOST_XP: SOST_XP,
    scegli: scegli, scegliCatena: scegliCatena, tick: tick, vista: vista, matrice: matrice, hash: hash, usatoSett: usatoSett, modello: modello, catena: catena, sostDef: sostDef, weekNum: weekNum, stepN: stepN };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.tvaM1 = api;
})(typeof window !== 'undefined' ? window : globalThis);
