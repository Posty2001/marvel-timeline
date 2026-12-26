/* TVA Archives — Missioni ed Evolution 2.0 · M3 «Evolution 2.0» — NUCLEO PURO (nessun DOM, nessuna rete; testabile in Node).
   Quattro specializzazioni × 3 sigilli, 11 Mandati permanenti (3 passi), 4 Mandati leggendari, Variante Prima. Catalogo APPROVATO (CATALOGO_INIZIALE.md §5–§8, revisione 3).
   Le specializzazioni NON toccano livello né rango. Tutto si registra nel registro permanente `missioni-v2` con chiavi idempotenti:
     evo-sig-<spec>-<1..3> · evo-man-<mandato>-<1..3> · evo-leg-<id>   (XP solo dove approvato: sigilli 0/25/50 per Cronista e Cartografo; passo 3 = 30 XP per i mandati di volume
     Timeline/Atlante; Quiz, Arcade, Assiduità e leggendari = solo prestigio) · segnali osservati: evq:<ts> evm:<mondo> eva:<gioco>:<id> evg:<tipo>:<id> evo:init (consumati una volta).
   Riconoscimento retroattivo: i contatori derivano da dati già salvati; al primo avvio i sigilli/passi già soddisfatti vengono riconosciuti UNA volta (XP solo se previsto, mai doppio).
   Nessun XP da Arcade (D-A): i completamenti Arcade danno solo prestigio. Nessuna penalità, nessun azzeramento, nessuna ricompensa revocata. */
(function (root) {
  'use strict';
  var COUNTERS = {
    tit: 'Titoli visti', sag: 'Saghe diverse', nota: 'Note scritte', voto: 'Titoli votati', ep: 'Episodi guardati', dos: 'Dossier esplorati', uni: 'Universi visitati', rel: 'Relazioni del Nexus seguite',
    gest: 'Gesti (confronto, percorso o universo completato)', quiz: 'Partite Quiz valide', mon: 'Mondi del Quiz giocati', arc: 'Giochi Arcade completati', gio: 'Giochi Arcade diversi', att: 'Giorni attivi', camp: 'Campagne concluse', note: 'Note scritte'
  };
  /* M3.1: forma singolare (n = 1) delle etichette dei contatori: nessun «1 titoli», «1 giochi» */
  var SING = { tit: 'Titolo visto', sag: 'Saga diversa', nota: 'Nota scritta', voto: 'Titolo votato', ep: 'Episodio guardato', dos: 'Dossier esplorato', uni: 'Universo visitato', rel: 'Relazione del Nexus seguita',
    gest: 'Gesto (confronto, percorso o universo completato)', quiz: 'Partita Quiz valida', mon: 'Mondo del Quiz giocato', arc: 'Gioco Arcade completato', gio: 'Gioco Arcade diverso', att: 'Giorno attivo', camp: 'Campagna conclusa', note: 'Nota scritta' };
  function etichetta(c, n) { return Number(n) === 1 && SING[c] ? SING[c] : (COUNTERS[c] || c); }
  /* ---------- 4 specializzazioni (§5) ---------- */
  function R(c, n) { return { c: c, n: n }; }
  var SPEC = [
    { id: 'cronista', n: 'Cronista del Tempo', sez: 'Timeline', col: '#E3C79B', emb: 60, xp: [0, 25, 50],
      sig: [[R('tit', 3), R('sag', 2), R('nota', 1)], [R('tit', 14), R('sag', 5), R('nota', 4), R('voto', 4)], [R('tit', 30), R('sag', 8), R('nota', 8), R('voto', 8), R('ep', 8)]],
      titolo: { id: 'titolo-evo-cronista', n: 'Cronista Certificato' } },
    { id: 'cartografo', n: 'Cartografo del Multiverso', sez: 'Atlante', col: '#4fd0ff', emb: 61, xp: [0, 25, 50],
      sig: [[R('dos', 6), R('uni', 2), R('rel', 2)], [R('dos', 30), R('uni', 7), R('rel', 10), R('gest', 1)], [R('dos', 70), R('uni', 13), R('rel', 25), R('gest', 3)]],
      titolo: { id: 'titolo-evo-cartografo', n: 'Cartografo Certificato' } },
    { id: 'analista', n: 'Analista', sez: 'Quiz', col: '#b48ae0', emb: 62, xp: [0, 0, 0],
      sig: [[R('quiz', 1), R('mon', 1)], [R('quiz', 5), R('mon', 3)], [R('quiz', 12), R('mon', 5)]],
      titolo: { id: 'titolo-evo-analista', n: 'Analista Certificato' } },
    { id: 'agente', n: 'Agente sul Campo', sez: 'Arcade', col: '#ff5c5f', emb: 63, xp: [0, 0, 0],
      sig: [[R('arc', 1), R('gio', 1)], [R('arc', 3), R('gio', 2)], [R('arc', 5), R('gio', 2)]],   /* B4 (D-ARC-1 + CP0.1 n.1): giochi DIVERSI, Quiz Marvel 2.0 incluso. FE.2 (26/12/2026, approvato dall'utente): sigillo 3 = 5 completamenti e 2 giochi diversi (Who Am I? archiviato → 3 giochi non raggiungibili dai nuovi utenti); completamenti invariati; i sigilli già ottenuti non si revocano */
      titolo: { id: 'titolo-evo-agente', n: 'Agente Certificato' } }
  ];
  var SEAL_NAME = ['Provvisorio', 'Autorizzato', 'Certificato'];
  /* ---------- 11 Mandati permanenti (§6): passo 3 = 30 XP solo per i mandati Timeline/Atlante; Quiz, Arcade e Assiduità solo prestigio ---------- */
  function MD(id, n, c, st, u, xp3, sez) { return { id: id, n: n, c: c, st: st, u: u, xp3: xp3, sez: sez }; }
  var MAND = [
    MD('visionario', 'Visionario', 'tit', [6, 16, 32], 'titoli', 30, 'Timeline'), MD('cronista-di-bordo', 'Cronista di bordo', 'nota', [3, 6, 12], 'note', 30, 'Timeline'),
    MD('giudice', 'Giudice del Multiverso', 'voto', [4, 9, 16], 'voti', 30, 'Timeline'), MD('serialista', 'Serialista', 'ep', [4, 9, 18], 'episodi', 30, 'Episodi'),
    MD('esploratore', 'Esploratore di dossier', 'dos', [10, 40, 90], 'dossier', 30, 'Atlante'), MD('tessitore', 'Tessitore del Nexus', 'rel', [5, 15, 32], 'relazioni', 30, 'Atlante'),
    MD('viaggiatore', 'Viaggiatore tra universi', 'uni', [3, 8, 14], 'universi', 30, 'Atlante'), MD('allievo-quiz', 'Allievo del Quiz', 'quiz', [3, 8, 16], 'partite', 0, 'Quiz'),
    MD('mondi-quiz', 'Mondi del Quiz', 'mon', [2, 3, 4], 'mondi', 0, 'Quiz'), MD('agente-di-campo', 'Agente di campo', 'arc', [2, 4, 8], 'giochi', 0, 'Arcade'),
    MD('assiduita', 'Assiduità', 'att', [5, 14, 30], 'giorni', 0, 'A tempo')
  ];
  var VOLUME = MAND.filter(function (m) { return m.id !== 'assiduita'; });   /* l'Assiduità è a tempo: non blocca nessun requisito */
  var CAMP_IDS = ['spider-verse', 'genesi-mutante', 'oltre-il-tempo', 'infinito', 'incursione'];
  /* ---------- 4 Mandati leggendari (§8): solo prestigio ---------- */
  var LEG = [
    { id: 'variante-prima', n: 'Variante Prima', r: [['sigilli', 12, 'Sigilli (su 12)'], ['camp', 2, 'Campagne concluse'], ['stag', 1, 'Stagioni compiute'], ['note', 15, 'Note scritte']],
      titolo: { id: 'titolo-variante-prima', n: 'Variante Prima' }, sfondo: { id: 'variante-prima', n: 'Variante Prima' }, emb: 64 },
    { id: 'custode-linea', n: 'Custode della Linea', r: [['camp', 5, 'Campagne iniziali concluse (su 5)']], titolo: { id: 'titolo-custode-della-linea', n: 'Custode della Linea' } },
    { id: 'due-stagioni', n: 'Due Stagioni', r: [['stag', 2, 'Stagioni compiute']], titolo: { id: 'titolo-due-stagioni', n: 'Due Stagioni' } },
    { id: 'certificazione-totale', n: 'Certificazione totale', r: [['sigilli', 12, 'Sigilli (su 12)'], ['mand2', 10, 'Mandati di volume almeno al passo 2 (su 10)']], titolo: { id: 'titolo-certificato-totale', n: 'Certificato Totale' } }
  ];
  var RE_ID = /^[a-z0-9][a-z0-9-]{0,47}$/;
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function num(v) { return typeof v === 'number' && isFinite(v) && v >= 0 ? Math.floor(v) : 0; }
  function kSig(s, i) { return 'evo-sig-' + s + '-' + i; }
  function kMan(m, p) { return 'evo-man-' + m + '-' + p; }
  function kLeg(id) { return 'evo-leg-' + id; }

  /* ---------- contatori: ledger (monotoni) + dati reali letti da segnali.js (ctx) ---------- */
  function countPrefix(st, p) { var n = 0; Object.keys(st.cons).forEach(function (k) { if (k.indexOf(p) === 0) n++; }); return n; }
  function activeDays(st) {   /* giorni con almeno un'azione registrata (mai consecutivi: nessuna penalità) */
    var o = {}; Object.keys(st.days || {}).forEach(function (d) { if (st.days[d] && (st.days[d].rap > 0 || st.days[d].xp > 0)) o[d] = 1; });
    Object.keys(st.cons || {}).forEach(function (k) { o[st.cons[k]] = 1; });
    Object.keys(st.ric || {}).forEach(function (k) { var d = st.ric[k] && st.ric[k].d; if (d && k.indexOf('evo-') !== 0 && k.indexOf('arc-') !== 0) o[d] = 1; });
    return Object.keys(o).length;
  }
  function stagFatte(st) {   /* M4: Stagioni realmente completate = registro canonico (`stg-<n>` con credito reale) scritto da stagioni.js; sostituisce il contatore provvisorio (M3.1) */
    var n = 0; Object.keys(st.ric).forEach(function (k) { if (/^stg-\d{1,5}$/.test(k) && st.ric[k] && st.ric[k].src === 'v2') n++; }); return n;
  }
  function sealsDone(st) { var n = 0; SPEC.forEach(function (s) { for (var i = 1; i <= 3; i++) if (own(st.ric, kSig(s.id, i))) n++; }); return n; }
  function conta(M, st, ev) {
    ev = ev || {}; var c = {
      tit: num(ev.tit), sag: num(ev.sag), nota: num(ev.nota), note: num(ev.nota), voto: num(ev.voto), ep: num(ev.ep), dos: num(ev.dos), uni: num(ev.uni), rel: num(ev.rel),
      quiz: countPrefix(st, 'evq:'), mon: countPrefix(st, 'evm:'), arc: countPrefix(st, 'eva:'), gest: countPrefix(st, 'evg:'), att: activeDays(st)
    };
    var g = {}; Object.keys(st.cons).forEach(function (k) { if (k.indexOf('eva:') === 0) g[k.split(':')[1]] = 1; }); if (c.quiz > 0) g.quiz = 1; c.gio = Object.keys(g).length;   /* B4: il Quiz Marvel conta come gioco diverso (segnale evq:); i giochi storici già registrati restano contati */
    var cd = 0; CAMP_IDS.forEach(function (id) { if (own(st.ric, 'camp-' + id)) cd++; }); c.camp = cd;
    c.sigilli = sealsDone(st); c.stag = stagFatte(st);
    var m2 = 0; VOLUME.forEach(function (m) { if (c[m.c] >= m.st[1]) m2++; }); c.mand2 = m2;
    return c;
  }
  function reqState(c, r) { var have = c[r.c] || 0; return { c: r.c, l: etichetta(r.c, r.n), have: Math.min(have, r.n), raw: have, need: r.n, ok: have >= r.n }; }
  function sealReqs(c, s, i) { return s.sig[i].map(function (r) { return reqState(c, r); }); }
  function allOk(L) { return L.every(function (x) { return x.ok; }); }

  /* ---------- osservazione dei segnali (consumati una volta; Arcade = prestigio, nessun XP) ---------- */
  function osserva(M, st, ctx, ev, now) {
    var nuovi = 0; function cons(kind, id) { if (M.consume(st, kind, String(id).slice(0, 100), now)) nuovi++; }
    (ctx.quiz || []).forEach(function (ts) { if (typeof ts === 'number' && isFinite(ts)) cons('evq', ts); });
    (ctx.mondi || []).forEach(function (w) { if (typeof w === 'string' && RE_ID.test(w)) cons('evm', w); });
    (ctx.arcade || []).forEach(function (a) { if (a && RE_ID.test(a.g || '') && typeof a.id === 'string') cons('eva', a.g + ':' + a.id); });
    (ctx.uniDone || []).forEach(function (u) { if (typeof u === 'string') cons('evg', 'uni:' + u); });
    /* M3.1: prima gli eventi reali (cp/pc), poi il riconoscimento retroattivo. «evg:cf:prima» vale SOLO al primo avvio di Evolution (marcatore evo:init non ancora consumato),
       solo se Atlas ricorda un confronto e non esiste alcun confronto osservato (né in questa chiamata né già nel registro): un confronto fatto dopo non può quindi contarsi due volte. */
    var haEv = false; (ev || []).forEach(function (e) { if (e && (e.k === 'cp' || e.k === 'pc') && typeof e.id === 'string') { haEv = true; cons('evg', e.k + ':' + e.id); } });
    if (ctx.confrontoPrima && !own(st.cons, 'evo:init') && !haEv && countPrefix(st, 'evg:cp:') === 0 && countPrefix(st, 'evg:pc:') === 0) cons('evg', 'cf:prima');
    return nuovi;
  }

  /* ---------- tick: riconosce sigilli, passi dei mandati e leggendari. Mai su dati non pronti. ---------- */
  function tick(M, st, ctx, ev, now) {
    var out = { cambiato: false, crediti: [], eventi: [] };
    if (!ctx || !ctx.pronto) return out;
    var primo = !own(st.cons, 'evo:init');
    if (osserva(M, st, ctx, ev, now) > 0) out.cambiato = true;
    var c = conta(M, st, ctx), retro = primo;
    function reg(key, xp, cred) { var g = M.grant(st, key, xp, now, { pool: null }); if (g.granted) { out.cambiato = true; cred.xp = g.xp; cred.retro = retro; out.crediti.push(cred); } return g.granted; }
    SPEC.forEach(function (s) {
      for (var i = 0; i < 3; i++) {
        var k = kSig(s.id, i + 1); if (M.has(st, k)) continue;
        if (!allOk(sealReqs(c, s, i))) break;
        reg(k, s.xp[i], { tipo: 'sigillo-evo', spec: s.id, n: i + 1, nome: s.n + ' · ' + SEAL_NAME[i] });
        c.sigilli = sealsDone(st);
      }
    });
    c.sigilli = sealsDone(st);
    MAND.forEach(function (m) {
      for (var p = 0; p < 3; p++) {
        var k = kMan(m.id, p + 1); if (M.has(st, k)) continue; if ((c[m.c] || 0) < m.st[p]) break;
        reg(k, p === 2 ? m.xp3 : 0, { tipo: 'mandato', mandato: m.id, p: p + 1, nome: m.n + ' · passo ' + (p + 1) });
      }
    });
    c.mand2 = 0; VOLUME.forEach(function (m) { if (c[m.c] >= m.st[1]) c.mand2++; });
    LEG.forEach(function (l) {
      var k = kLeg(l.id); if (M.has(st, k)) return;
      if (l.r.every(function (r) { return (c[r[0]] || 0) >= r[1]; })) reg(k, 0, { tipo: 'leggendario', leg: l.id, nome: l.n });
    });
    if (primo && M.consume(st, 'evo', 'init', now)) out.cambiato = true;
    return out;
  }

  /* ---------- vista (per l'interfaccia): tutto derivato, mai scritto ---------- */
  function vista(M, st, ctx) {
    var c = conta(M, st, ctx && ctx.pronto ? ctx : {}), pronto = !!(ctx && ctx.pronto);
    var spec = SPEC.map(function (s) {
      var seals = [0, 1, 2].map(function (i) {
        var k = kSig(s.id, i + 1), got = M.has(st, k), L = sealReqs(c, s, i);
        return { n: i + 1, nome: SEAL_NAME[i], got: got, d: got ? st.ric[k].d : null, xp: s.xp[i], req: L, ok: allOk(L) };
      });
      var next = seals.filter(function (x) { return !x.got; })[0] || null, got = seals.filter(function (x) { return x.got; }).length;
      return { id: s.id, n: s.n, sez: s.sez, col: s.col, emb: s.emb, prestigio: s.xp[2] === 0, seals: seals, got: got, next: next, titolo: s.titolo, titoloOk: M.has(st, kSig(s.id, 3)), embOk: M.has(st, kSig(s.id, 1)) };
    });
    var man = MAND.map(function (m) {
      var p = 0; for (var i = 0; i < 3; i++) if (M.has(st, kMan(m.id, i + 1))) p = i + 1;
      var have = c[m.c] || 0, nxt = p < 3 ? m.st[p] : m.st[2];
      return { id: m.id, n: m.n, sez: m.sez, u: m.u, passo: p, st: m.st, have: have, prossimo: nxt, xp3: m.xp3, tempo: m.id === 'assiduita' };
    });
    var leg = LEG.map(function (l) {
      var got = M.has(st, kLeg(l.id)), req = l.r.map(function (r) { var have = c[r[0]] || 0; return { c: r[0], l: r[2], have: Math.min(have, r[1]), raw: have, need: r[1], ok: have >= r[1] }; });
      return { id: l.id, n: l.n, got: got, d: got ? st.ric[kLeg(l.id)].d : null, req: req, titolo: l.titolo, sfondo: l.sfondo || null, emb: l.emb === undefined ? null : l.emb };
    });
    return { pronto: pronto, c: c, spec: spec, man: man, leg: leg, sigilli: c.sigilli, mandatiTot: man.reduce(function (a, m) { return a + m.passo; }, 0), variante: leg[0] };
  }

  var api = { SPEC: SPEC, MAND: MAND, LEG: LEG, VOLUME: VOLUME, CAMP_IDS: CAMP_IDS, COUNTERS: COUNTERS, etichetta: etichetta, SEAL_NAME: SEAL_NAME, kSig: kSig, kMan: kMan, kLeg: kLeg, conta: conta, tick: tick, vista: vista, stagFatte: stagFatte };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.tvaEvo = api;
})(typeof window !== 'undefined' ? window : globalThis);
