/* TVA Quiz 2.0 · Q6 — Carriera e Ricompense: logica PURA (nessun DOM, nessuna scrittura diretta; testabile in Node). UMD: window.tvaCarriera oppure module.exports.
   NON modifica quiz2/core.js (nucleo protetto): usa solo le sue API (grant/raise/remember/has/load via `award`). Nessun XP TVA, nessun segnale a Missioni/Tessera/Rankings.

   Principio: i PC (Punti Carriera) NON sono un contatore salvato. Il totale è DERIVATO dalle voci permanenti del registro `led`, ciascuna con chiave unica:
     pc:n|<concetto>  nuovo concetto (valore codificato: PC 1–4 + giorno del primo accredito)     pc:e|<concetto>  errore realmente consolidato (+2)
     pm:<concetto>    concetto padroneggiato (valore codificato: giorno della padronanza)          cp:<livello> / pv:<boss>|pass|gold|legend  marcatori Q4/Q5 (+5 / +25 / +15 / +30)
     tr:<id>          trofeo ottenuto {ts, rt?}                                                    tg:<n>  grado raggiunto {ts} (un grado non scende mai)
     qm:avvio         primo avvio di Q6 {ts}: distingue «prima di Q6» da «dopo»                    qp:<nome>|<partita>  partite uniche (insiemi, fusione per unione); qc: = vecchio contatore (solo lettura)   qx:<modalità> qf:<formato> qd:<giorno>  insiemi una-tantum
   Codifica numerica v = p·10⁶ + (999999 − giorno): nella fusione del nucleo i numeri si uniscono col MASSIMO → vince il PC più alto e, a parità, il giorno PIÙ ANTICIPATO; è commutativa,
   idempotente e monotona (il totale non scende mai nella fusione). Stato di apprendimento modificabile (`mem`, ultima scrittura vince): er:<concetto> [errori, giorno ultimo errore, ts],
   qa:<categoria> [corrette, tentate, ts] dal rilascio Q6. */
(function (root) {
  'use strict';
  var BIG = 999999, MAXQ = 30;   /* MAXQ = domande massime di una partita (newGame limita n a 30): una combo non può superarlo */
  var TH = [0, 150, 375, 750, 1275, 2250, 3750, 6000];   /* soglie adottate dall'utente (08/12, +50 % sulle indicative) */
  var NAMES = ['Iniziato del Multiverso', 'Apprendista dell’Archivio', 'Custode della Conoscenza', 'Ricercatore dell’Archivio', 'Maestro del Multiverso', 'Erudito Marvel', 'Enciclopedia Vivente', 'Onnisciente'];
  var WHEEL = ['mcu', 'fumetti', 'spider', 'xmen', 'avengers', 'multiverso', 'nonmcu', 'animazione'];
  var WNAME = { mcu: 'MCU', fumetti: 'Fumetti', spider: 'Spider-Man', xmen: 'X-Men', avengers: 'Avengers e cosmico', multiverso: 'Multiverso', nonmcu: 'Non-MCU', animazione: 'Animazione' };
  var K_AVVIO = 'qm:avvio', LVL_PC = 5, PV_PC = { pass: 25, gold: 15, legend: 30 }, ERR_PC = 2;
  var ONN = { pc: 6000, mastered: 25, answers: 50, prec: 0.75 };

  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function isObj(x) { return x !== null && typeof x === 'object' && !Array.isArray(x); }
  function clampP(p) { p = Math.round(+p); return p >= 1 && p <= 4 ? p : 2; }
  /* timestamp sicuro per il registro: intero positivo (mai `| 0`: gli istanti in ms superano i 32 bit) */
  function ts(n) { n = +n; return isFinite(n) && n > 0 ? Math.floor(n) : 1; }
  function localDay(ms) { var d = new Date(ms); return Math.floor((ms - d.getTimezoneOffset() * 60000) / 864e5); }
  function enc(p, day) { day = Math.max(0, Math.min(BIG, day | 0)); return p * 1e6 + (BIG - day); }
  function dec(v) { if (typeof v !== 'number' || !isFinite(v) || v < 0) return { p: 0, day: 0 }; var p = Math.floor(v / 1e6); return { p: p, day: BIG - (v - p * 1e6) }; }
  /* chiave sicura e INIETTIVA per il registro (^[A-Za-z0-9_.|\-]{1,100}$ dopo il prefisso): il tag così com'è se conforme, altrimenti 'x|' + due hash a 32 bit */
  function ckey(tag) {
    var t = String(tag); if (/^[A-Za-z0-9_.\-]{1,88}$/.test(t)) return t;
    var h1 = 5381, h2 = 52711; for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); h1 = ((h1 * 33) ^ c) >>> 0; h2 = ((h2 * 31) + c * 7 + i) >>> 0; }
    return 'x|' + h1.toString(36) + h2.toString(36);
  }
  function srKey(tag) { return 'sr:' + String(tag).replace(/[^A-Za-z0-9_.|\-]/g, '_').slice(0, 100); }   /* identica a keyOf() di engine2 */
  var kn = function (tag) { return 'pc:n|' + ckey(tag); }, ke = function (tag) { return 'pc:e|' + ckey(tag); }, km = function (tag) { return 'pm:' + ckey(tag); };

  /* ---------------- PC derivati ---------------- */
  /* core = stato del registro v2 ({led, mem}); opt = {levelIds:{id:1}, bossIds:{id:1}} per escludere marcatori di livelli/prove che non esistono più. */
  function derive(core, opt) {
    opt = opt || {}; var led = (core && core.led) || {}, total = 0, k, v, p;
    var bd = { concetti: 0, errori: 0, livelli: 0, prove: 0, prima: 0, ricostruiti: 0 }, cnt = { concetti: 0, errori: 0, mastered: 0, livelli: 0, prove: 0, prima: 0, ricostruiti: 0 };
    var av = isObj(led[K_AVVIO]) && typeof led[K_AVVIO].ts === 'number' ? led[K_AVVIO].ts : 0;
    function mk(val, pts, base) {
      var cl = isObj(val) && (val.rt === 1 || !(val.ts > 0)) ? 'ricostruiti' : (av > 0 && isObj(val) && val.ts < av ? 'prima' : base);
      total += pts; bd[cl] += pts; cnt[cl]++;
    }
    for (k in led) { if (!own(led, k)) continue; v = led[k];
      if (k.indexOf('pc:n|') === 0) { p = clampP(dec(v).p); total += p; bd.concetti += p; cnt.concetti++; }
      else if (k.indexOf('pc:e|') === 0) { total += ERR_PC; bd.errori += ERR_PC; cnt.errori++; }
      else if (k.indexOf('pm:') === 0) cnt.mastered++;
      else if (k.indexOf('cp:') === 0) { if (opt.levelIds && !opt.levelIds[k.slice(3)]) continue; mk(v, LVL_PC, 'livelli'); }
      else if (k.indexOf('pv:') === 0) { var pt = k.slice(3).split('|'); if (pt.length !== 2 || !own(PV_PC, pt[1])) continue; if (opt.bossIds && !opt.bossIds[pt[0]]) continue; mk(v, PV_PC[pt[1]], 'prove'); }
    }
    return { total: total, bd: bd, cnt: cnt, avvio: av, avvioNoto: av > 0 };
  }

  /* ---------------- gradi ---------------- */
  function recordedGrade(core) { var led = (core && core.led) || {}, m = 0; for (var i = 1; i <= 8; i++) if (own(led, 'tg:' + i)) m = i; return m; }
  function gradeOf(pc, onnOk, recorded) {
    var idx = 0, i; for (i = 0; i < TH.length; i++) if (pc >= TH[i]) idx = i;
    if (idx === 7 && !onnOk) idx = 6;
    if ((recorded | 0) - 1 > idx) idx = (recorded | 0) - 1;
    return { n: idx + 1, name: NAMES[idx], at: TH[idx], next: idx < 7 ? TH[idx + 1] : null, nextName: idx < 7 ? NAMES[idx + 1] : null, onnPending: pc >= TH[7] && !onnOk && idx < 7 };
  }

  /* ---------------- dati aggregati per trofei, Onnisciente, Maestria ---------------- */
  /* o: {ST: stato legacy tvaquiz-lab-v1, core: {led, mem, hist}, camp: dati Campagna, conceptCat: {chiaveConcetto: categoria}, pending: {chiavi attese non ancora scritte}} */
  function collect(o) {
    var ST = o.ST || {}, S = ST.stats || {}, core = o.core || {}, led = core.led || {}, mem = core.mem || {}, hist = core.hist || {}, camp = o.camp || { worlds: [] }, pend = o.pending || {}, i, k;
    function has(key) { return own(led, key) || own(pend, key); }
    var d = { correct: S.correct | 0, answered: S.answered | 0, byDiff: S.byDiff || {}, byCat: S.byCat || {}, bestCombo: S.bestCombo | 0, spins: S.spins | 0, duels: 0, maxQ: MAXQ };
    Object.keys(ST.duels || {}).forEach(function (id) { if (ST.duels[id] && ST.duels[id].played) d.duels++; });
    /* campagna */
    var levels = {}, optional = {}, wl = [], stars = 0, lv = (ST.campaign && ST.campaign.levels) || {};
    camp.worlds.forEach(function (w) { var ids = []; (w.levels || []).forEach(function (l) { levels[l.id] = 1; ids.push(l.id); if (l.optional) optional[l.id] = 1; }); wl.push(ids); });
    var cleared = {}; Object.keys(levels).forEach(function (id) { var r = lv[id]; if ((r && r.stars >= 1) || has('cp:' + id)) cleared[id] = 1; if (r && r.stars > 0) stars += Math.min(3, r.stars | 0); });
    d.levelIds = levels; d.nLevels = Object.keys(levels).length; d.cleared = Object.keys(cleared).length;
    d.clearedMain = Object.keys(cleared).filter(function (id) { return !optional[id]; }).length; d.clearedOpt = Object.keys(cleared).filter(function (id) { return optional[id]; }).length;
    d.nMain = d.nLevels - Object.keys(optional).length; d.nOpt = Object.keys(optional).length; d.stars = stars;
    d.worldsDone = wl.filter(function (ids) { return ids.length && ids.every(function (id) { return cleared[id]; }); }).length; d.nWorlds = wl.length;
    /* Prove */
    d.pv = { pass: 0, gold: 0, legend: 0 }; var bossIds = {}; camp.worlds.forEach(function (w) { bossIds[w.boss.id] = 1; ['pass', 'gold', 'legend'].forEach(function (kind) { if (has('pv:' + w.boss.id + '|' + kind)) d.pv[kind]++; }); }); d.bossIds = bossIds; d.nBoss = camp.worlds.length;
    /* concetti, padronanza, categorie */
    d.credited = 0; d.mastered = 0; d.cat = {}; WHEEL.forEach(function (c) { d.cat[c] = { credited: 0, mastered: 0, qa: [0, 0], ma: [0, 0], sr4: 0, due: 0 }; });
    var cc = o.conceptCat || {};
    for (k in led) { if (!own(led, k)) continue;
      if (k.indexOf('pc:n|') === 0) { d.credited++; var c1 = cc[k.slice(5)]; if (c1 && d.cat[c1]) d.cat[c1].credited++; }
      else if (k.indexOf('pm:') === 0) { d.mastered++; var c2 = cc[k.slice(3)]; if (c2 && d.cat[c2]) d.cat[c2].mastered++; }
    }
    d.sr4 = 0; d.errOpen = 0; var today = o.today != null ? o.today : localDay(o.now || Date.now());
    for (k in mem) { if (!own(mem, k)) continue; var m = mem[k];
      if (k.indexOf('qa:') === 0 && d.cat[k.slice(3)]) d.cat[k.slice(3)].qa = [m[0], m[1]];
      else if (k.indexOf('ma:') === 0 && d.cat[k.slice(3)]) d.cat[k.slice(3)].ma = [m[0], m[1]];
      else if (k.indexOf('sr:') === 0) { if (m[0] >= 4) d.sr4++; }
      else if (k.indexOf('er:') === 0) { if (m[0] > 0 && !own(led, 'pc:e|' + k.slice(3))) d.errOpen++; }
    }
    /* contatori e insiemi */
    var avv = own(led, K_AVVIO) && led[K_AVVIO] && typeof led[K_AVVIO].ts === 'number' ? led[K_AVVIO].ts : Infinity;
    function setIds(name) { var pre = 'qp:' + name + '|', ids = {}, kk; for (kk in led) if (own(led, kk) && kk.indexOf(pre) === 0) ids[kk.slice(pre.length)] = 1; return ids; }
    function setSize(pre) { var n = 0, kk; for (kk in led) if (own(led, kk) && kk.indexOf(pre) === 0) n++; return n; }
    var hs = histScan(hist, avv);
    /* contatore = insieme di partite uniche (qp:<nome>|<id partita>) ∪ partite perfette dello storico anteriori a Q6; il vecchio contatore qc: (build 2130) resta come minimo conservativo */
    function ctr(n) {
      var ids = setIds(n), c = 0, i; if (n === 'perf') for (i = 0; i < hs.perfIds.length; i++) ids[hs.perfIds[i]] = 1;
      for (i in ids) if (own(ids, i)) c++;
      var v = led['qc:' + n]; return Math.max(c, typeof v === 'number' && v > 0 ? Math.floor(v) : 0);
    }
    d.qc = { perf: ctr('perf'), legperf: ctr('legperf'), ascperf: ctr('ascperf'), survperf: ctr('survperf'), rapperf: ctr('rapperf'), cpu3: ctr('cpu3'), cpu4: ctr('cpu4'), combo30: ctr('combo30') };
    var modes = {}, days = {}, kk2; for (kk2 in led) { if (!own(led, kk2)) continue; if (kk2.indexOf('qx:') === 0) modes[kk2.slice(3)] = 1; else if (kk2.indexOf('qd:') === 0) days[kk2.slice(3)] = 1; }
    Object.keys(hs.modes).forEach(function (m2) { modes[m2] = 1; }); Object.keys(S.bestByMode || {}).forEach(function (m3) { modes[m3] = 1; }); Object.keys(hs.days).forEach(function (d2) { days[d2] = 1; });
    d.nModes = Object.keys(modes).length; d.nDays = Object.keys(days).length; d.nFmt = setSize('qf:');
    d.specs = 0; WHEEL.forEach(function (c) { if (has('tr:S0' + (WHEEL.indexOf(c) + 1))) d.specs++; });
    d.have = has; d.today = today; d.histPartial = hs.partial;
    return d;
  }
  /* scansione dello storico dettagliato del registro: partite perfette (≥10 domande), modalità, giorni. Gli aggregati mensili (`agg`) non hanno il dettaglio → `partial`. */
  var ELIG = { sfida: 1, categoria: 1, misto: 1, allenamento: 1, ruota: 1, duello: 1, cpu: 1, campagna: 1, rapida: 1, ascesa: 1 };
  function histScan(hist, before) {
    var r = { perf: 0, perfIds: [], modes: {}, days: {}, partial: false }, k, v, mode, ts;
    for (k in hist) { if (!own(hist, k)) continue; v = hist[k]; if (!Array.isArray(v)) continue;
      if (/^\d{10,14}:[a-z]{2,16}$/.test(k)) { ts = +k.split(':')[0]; mode = k.split(':')[1]; } else { ts = v[3]; mode = v[4]; }
      if (!mode) continue; r.modes[mode] = 1;
      if (ELIG[mode] && ts > 0) r.days[localDay(ts)] = 1;
      if (ELIG[mode] && v[0] >= 10 && v[1] === v[0]) { r.perf++; if (!(ts >= (before == null ? Infinity : before))) r.perfIds.push('h' + (ts > 0 ? ts + '-' + mode : ckey(k))); }
    }
    return r;
  }

  /* ---------------- Onnisciente (requisiti qualitativi approvati, base dal rilascio Q6) ---------------- */
  function onnisciente(d, pc) {
    var items = [{ id: 'pc', label: 'Punti Carriera', have: pc, need: ONN.pc, done: pc >= ONN.pc },
      { id: 'liv', label: 'Livelli della Campagna completati', have: d.cleared, need: d.nLevels, done: d.nLevels > 0 && d.cleared >= d.nLevels },
      { id: 'prove', label: 'Prove Supreme superate', have: d.pv.pass, need: d.nBoss, done: d.nBoss > 0 && d.pv.pass >= d.nBoss }];
    var all = true; WHEEL.forEach(function (c) { var x = d.cat[c], a = x.qa[1], pr = a ? x.qa[0] / a : 0, dn = x.mastered >= ONN.mastered && a >= ONN.answers && pr >= ONN.prec; if (!dn) all = false;
      items.push({ id: 'cat-' + c, label: WNAME[c] + ': ' + ONN.mastered + ' concetti padroneggiati, ≥ ' + Math.round(ONN.prec * 100) + ' % su ≥ ' + ONN.answers + ' risposte (dal rilascio Q6)', have: x.mastered, need: ONN.mastered, answers: a, precision: a ? Math.round(100 * pr) : null, done: dn }); });
    return { ok: items.slice(0, 3).every(function (i) { return i.done; }) && all, items: items };
  }

  /* ---------------- catalogo dei 60 trofei (approvato) ---------------- */
  var T = [];
  function add(id, g, name, cond, retro, ev, extra) { T.push({ id: id, g: g, name: name, cond: cond, retro: retro, ev: ev, reach: extra && extra.reach, base: extra && extra.base }); }
  function atLeast(n, f) { return function (d) { var h = f(d); return { have: Math.min(h, n), need: n, ok: h >= n }; }; }
  [[250, 'Archivista Attento'], [500, 'Archivista Metodico'], [1000, 'Archivista Instancabile'], [2500, 'Archivista Monumentale']].forEach(function (x, i) { add('K0' + (i + 1), 'conoscenza', x[1], x[0] + ' risposte esatte (cumulative)', 'R', atLeast(x[0], function (d) { return d.correct; }), { base: 'tutta la storia' }); });
  [[100, 'Primo Centinaio'], [500, 'Cinquecento Concetti'], [1000, 'Mille Concetti'], [2500, 'Duemilacinquecento Concetti']].forEach(function (x, i) { add('K0' + (i + 5), 'conoscenza', x[1], x[0] + ' concetti nuovi accreditati', 'N', atLeast(x[0], function (d) { return d.credited; }), { base: 'dal rilascio Q6' }); });
  add('K09', 'conoscenza', 'Palato Fine', '100 risposte esatte a domande Esperto', 'R', atLeast(100, function (d) { return (d.byDiff[3] || { c: 0 }).c; }), { base: 'tutta la storia' });
  add('K10', 'conoscenza', 'Prova di Leggenda', '50 risposte esatte a domande Leggenda', 'R', atLeast(50, function (d) { return (d.byDiff[4] || { c: 0 }).c; }), { base: 'tutta la storia' });
  add('K11', 'conoscenza', 'Panorama', '25 concetti accreditati in ciascuna delle 8 categorie', 'N', function (d) { var mn = 1e9; WHEEL.forEach(function (c) { mn = Math.min(mn, d.cat[c].credited); }); return { have: Math.min(mn, 25), need: 25, ok: mn >= 25 }; }, { base: 'dal rilascio Q6' });
  add('K12', 'conoscenza', 'Memoria Lunga', '50 concetti padroneggiati', 'N', atLeast(50, function (d) { return d.mastered; }), { base: 'dal rilascio Q6' });
  [[1, 'Dieci su Dieci'], [5, 'Dieci su Dieci ×5'], [25, 'Dieci su Dieci ×25']].forEach(function (x, i) { add('P0' + (i + 1), 'precisione', x[1], x[0] + ' partita/e idonee da ≥ 10 domande senza errori', 'R', atLeast(x[0], function (d) { return d.qc.perf; }), { base: 'storico dettagliato disponibile + dal rilascio Q6' }); });
  [[500, 'P04', 'Mira Costante'], [2000, 'P05', 'Mira d’Acciaio']].forEach(function (x) { add(x[1], 'precisione', x[2], 'Precisione ≥ 90 % su ' + x[0] + ' risposte', 'R', function (d) { return { have: Math.min(d.answered, x[0]), need: x[0], ok: d.answered >= x[0] && d.correct / d.answered >= 0.9 }; }, { base: 'tutta la storia' }); });
  add('P06', 'precisione', 'Ascesa Pulita', 'Ascesa (20 domande) senza errori', 'N', atLeast(1, function (d) { return d.qc.ascperf; }), { base: 'dal rilascio Q6' });
  add('P07', 'precisione', 'Resistenza Perfetta', 'Sopravvivenza 30/30 senza perdere vite', 'N', atLeast(1, function (d) { return d.qc.survperf; }), { base: 'dal rilascio Q6' });
  add('P08', 'precisione', 'Leggenda Impeccabile', 'Partita da ≥ 10 domande tutte Leggenda (Allenamento con filtro Leggenda), tutte esatte', 'N', atLeast(1, function (d) { return d.qc.legperf; }), { base: 'dal rilascio Q6' });
  [[1, 'Primo Varco', 'liv'], [10, 'Dieci Varchi', 'liv'], [25, 'Venticinque Varchi', 'liv']].forEach(function (x, i) { add('C0' + (i + 1), 'campagna', x[1], x[0] + ' livello/i completato/i', 'R', atLeast(x[0], function (d) { return d.cleared; }), { base: 'Campagna 90' }); });
  add('C04', 'campagna', 'Percorso Principale', 'Tutti i livelli principali completati', 'R', function (d) { return { have: d.clearedMain, need: d.nMain, ok: d.nMain > 0 && d.clearedMain >= d.nMain }; }, { base: 'Campagna 90' });
  add('C05', 'campagna', 'Sentieri Nascosti', 'Tutti i livelli facoltativi completati', 'R', function (d) { return { have: d.clearedOpt, need: d.nOpt, ok: d.nOpt > 0 && d.clearedOpt >= d.nOpt }; }, { base: 'Campagna 90' });
  add('C06', 'campagna', 'Campagna 90', 'Tutti i 90 livelli completati', 'R', function (d) { return { have: d.cleared, need: d.nLevels, ok: d.nLevels > 0 && d.cleared >= d.nLevels }; }, { base: 'Campagna 90' });
  add('C07', 'campagna', 'Primo Mondo Conquistato', 'Tutti i livelli di un mondo', 'R', atLeast(1, function (d) { return d.worldsDone; }), { base: 'Campagna 90' });
  add('C08', 'campagna', 'Nove Mondi', 'Tutti i livelli di tutti i mondi', 'R', function (d) { return { have: d.worldsDone, need: d.nWorlds, ok: d.nWorlds > 0 && d.worldsDone >= d.nWorlds }; }, { base: 'Campagna 90' });
  add('C09', 'campagna', 'Cento Stelle', '100 stelle', 'R', atLeast(100, function (d) { return d.stars; }), { base: 'Campagna 90' });
  add('C10', 'campagna', 'Firmamento Completo', 'Tutte le stelle (3 per livello)', 'R', function (d) { var mx = d.nLevels * 3; return { have: d.stars, need: mx, ok: mx > 0 && d.stars >= mx }; }, { base: 'Campagna 90' });
  WHEEL.forEach(function (c, i) { add('S0' + (i + 1), 'specializzazioni', 'Specialista ' + WNAME[c], '50 concetti accreditati in ' + WNAME[c] + ' e precisione ≥ 80 % su ≥ 100 risposte nella categoria', 'N', function (d) { var x = d.cat[c], a = x.qa[1]; return { have: Math.min(x.credited, 50), need: 50, ok: x.credited >= 50 && a >= 100 && x.qa[0] / a >= 0.8, answers: a }; }, { base: 'dal rilascio Q6' }); });
  add('S09', 'specializzazioni', 'Poliedrico', 'Tutte e 8 le specializzazioni di categoria', 'N', function (d) { return { have: d.specs, need: 8, ok: d.specs >= 8 }; }, { base: 'dal rilascio Q6' });
  [[15, 'Serie di 15'], [20, 'Serie di 20'], [30, 'Serie di 30']].forEach(function (x, i) { add('B0' + (i + 1), 'combo', x[1], 'Combo di ' + x[0] + ' risposte esatte consecutive', 'R', atLeast(x[0], function (d) { return d.bestCombo; }), { base: 'tutta la storia', reach: x[0] <= MAXQ ? true : { ok: false, why: 'Una partita ha al massimo ' + MAXQ + ' domande: la combo massima ottenibile è ' + MAXQ + '.' } }); });
  add('B04', 'combo', 'Serie Inarrestabile', 'Combo di 30 risposte esatte consecutive in tre partite distinte', 'N', atLeast(3, function (d) { return d.qc.combo30; }), { base: 'dal rilascio Q6' });
  add('B05', 'combo', 'Ruota Fortunata', '50 giri della Ruota', 'R', atLeast(50, function (d) { return d.spins; }), { base: 'tutta la storia' });
  add('B06', 'combo', 'Rapida Impeccabile', 'Partita Rapida da 30 senza errori', 'N', atLeast(1, function (d) { return d.qc.rapperf; }), { base: 'dal rilascio Q6' });
  add('V01', 'prove', 'Prima Prova', '1 Prova Suprema superata', 'R', atLeast(1, function (d) { return d.pv.pass; }), { base: 'marcatori Prove' });
  add('V02', 'prove', 'Cinque Prove', '5 Prove Supreme superate', 'R', atLeast(5, function (d) { return d.pv.pass; }), { base: 'marcatori Prove' });
  add('V03', 'prove', 'Nove Prove', 'Tutte le 9 Prove Supreme superate', 'R', function (d) { return { have: d.pv.pass, need: d.nBoss, ok: d.nBoss > 0 && d.pv.pass >= d.nBoss }; }, { base: 'marcatori Prove' });
  add('V04', 'prove', 'Prima Leggenda', '1 vittoria in modalità Leggenda (≥ 85)', 'R', atLeast(1, function (d) { return d.pv.legend; }), { base: 'marcatori Prove' });
  add('V05', 'prove', 'Collezione d’Oro', 'Oro (≥ 95) in tutte le 9 Prove', 'R', function (d) { return { have: d.pv.gold, need: d.nBoss, ok: d.nBoss > 0 && d.pv.gold >= d.nBoss }; }, { base: 'marcatori Prove' });
  [[1, 'Sfidante'], [10, 'Sfidante ×10'], [25, 'Sfidante ×25']].forEach(function (x, i) { add('D0' + (i + 1), 'duelli', x[1], x[0] + ' duello/i giocato/i', 'R', atLeast(x[0], function (d) { return d.duels; }), { base: 'duelli registrati' }); });
  add('D04', 'duelli', 'Avversario Superato', 'Vittoria contro la CPU di livello 3', 'N', atLeast(1, function (d) { return d.qc.cpu3; }), { base: 'dal rilascio Q6' });
  add('D05', 'duelli', 'Maestro dei Duelli', 'Vittoria contro la CPU di livello 4', 'N', atLeast(1, function (d) { return d.qc.cpu4; }), { base: 'dal rilascio Q6' });
  add('E01', 'esplorazione', 'Esploratore', '5 modalità di gioco diverse', 'R', atLeast(5, function (d) { return d.nModes; }), { base: 'storico dettagliato disponibile + dal rilascio Q6' });
  add('E02', 'esplorazione', 'Cartografo', 'Almeno una risposta in ciascuna delle 8 categorie', 'R', function (d) { var n = 0; WHEEL.forEach(function (c) { if (d.byCat[c] && d.byCat[c].a > 0) n++; }); return { have: n, need: 8, ok: n >= 8 }; }, { base: 'tutta la storia' });
  add('E03', 'esplorazione', 'Poliglotta', '6 formati di domanda diversi', 'N', atLeast(6, function (d) { return d.nFmt; }), { base: 'dal rilascio Q6' });
  add('E04', 'esplorazione', 'Ripetizione Dilazionata', '10 concetti in scatola ≥ 4 (Allenamento)', 'N', atLeast(10, function (d) { return d.sr4; }), { base: 'dal rilascio Q3' });
  add('E05', 'esplorazione', 'Costanza', '7 giorni distinti con almeno una partita idonea', 'R', atLeast(7, function (d) { return d.nDays; }), { base: 'storico dettagliato disponibile + dal rilascio Q6' });

  function evalTrophies(d) {
    return T.map(function (t) { var r = t.ev(d), reach = t.reach === undefined ? true : t.reach;
      return { id: t.id, g: t.g, name: t.name, cond: t.cond, retro: t.retro, base: t.base, have: r.have, need: r.need, done: !!r.ok && reach === true, reachable: reach === true, why: reach === true ? null : reach.why, extra: r.answers != null ? r.answers : null, earned: d.have('tr:' + t.id) };
    });
  }

  /* ---------------- pianificatori (puri): decidono COSA scrivere; la scrittura la fa `award` del nucleo ---------------- */
  /* una risposta in partita idonea. a = {tag, cat, diff, ok, now, eligible}; core = {led, mem}. */
  function answerPlan(a, core) {
    var items = []; if (!a.eligible || !a.tag) return items; var led = core.led || {}, mem = core.mem || {}, day = localDay(a.now), now = ts(a.now);
    var kN = kn(a.tag), kE = ke(a.tag), kM = km(a.tag), kR = 'er:' + ckey(a.tag), p = clampP(a.diff);
    if (a.ok) {
      if (!own(led, kN)) items.push({ key: kN, val: enc(p, day) });
      else if (!own(led, kM) && dec(led[kN]).day < day) items.push({ key: kM, val: enc(1, day) });
      var er = own(mem, kR) ? mem[kR] : null;
      if (er && er[0] > 0 && er[1] < day && !own(led, kE)) items.push({ key: kE, val: enc(ERR_PC, day) });
    } else {
      var er0 = own(mem, kR) ? mem[kR] : [0, 0, 0]; items.push({ key: kR, mem: [Math.min(1000000, er0[0] + 1), day, now] });
    }
    if (WNAME[a.cat]) { var kq = 'qa:' + a.cat, q0 = own(mem, kq) ? mem[kq] : [0, 0, 0]; items.push({ key: kq, mem: [q0[0] + (a.ok ? 1 : 0), q0[1] + 1, now] }); }
    return items;
  }
  /* fine partita: contatori e insiemi per i trofei. g = {mode, n, qs:[{t,diff}], answers:[{ok}], lives, cpuWin, cpuLevel}; eligible = idoneità della partita. */
  function endPlan(g, core, now, eligible) {
    var items = [], led = (core && core.led) || {}, day = localDay(now); now = ts(now); var gid = g.gid != null && String(g.gid) !== '' ? ckey('g' + g.gid) : ('t' + now + '-' + (g.mode || 'x')); function bump(name) { items.push({ key: 'qp:' + name + '|' + gid, val: { ts: now } }); }
    var ans = (g.answers || []).filter(Boolean), tot = g.qs ? g.qs.length : ans.length, allOk = ans.length > 0 && ans.every(function (x) { return x.ok; });
    if (g.mode) items.push({ key: 'qx:' + g.mode, val: { ts: now } });
    (g.qs || []).forEach(function (q) { if (q && q.t && /^[A-Za-z0-9_.\-]{1,20}$/.test(q.t)) items.push({ key: 'qf:' + q.t, val: { ts: now } }); });
    if (eligible) {
      if ((g.bestCombo | 0) >= 30) bump('combo30');
      items.push({ key: 'qd:' + day, val: { ts: now } });
      if (ans.length >= 10 && ans.length === tot && allOk) bump('perf');
      if (ans.length >= 10 && ans.length === tot && allOk && (g.qs || []).every(function (q) { return q && q.diff === 4; })) bump('legperf');
      if (g.mode === 'ascesa' && ans.length === 20 && allOk) bump('ascperf');
      if (g.mode === 'rapida' && ans.length === 30 && allOk) bump('rapperf');
      if (g.mode === 'cpu' && g.cpuWin) { if (g.cpuLevel >= 3) bump('cpu3'); if (g.cpuLevel >= 4) bump('cpu4'); }
    }
    if (g.mode === 'sopravvivenza' && ans.length === 30 && allOk && g.lives === 3) bump('survperf');   /* modalità esclusa dai PC ma riconosciuta dal catalogo dei trofei */
    return items;
  }
  /* trofei e gradi da assegnare ora. retro = true → riconciliazione (ts 0, rt 1: nessun istante inventato). */
  function awardPlan(d, core, pcTotal, now, retro) {
    var items = [], led = (core && core.led) || {};
    evalTrophies(d).forEach(function (t) { if (t.done && !own(led, 'tr:' + t.id)) items.push({ key: 'tr:' + t.id, val: retro ? { ts: 0, rt: 1 } : { ts: ts(now) } }); });
    var on = onnisciente(d, pcTotal), g = gradeOf(pcTotal, on.ok, recordedGrade(core));
    for (var i = 1; i <= g.n; i++) if (!own(led, 'tg:' + i)) items.push({ key: 'tg:' + i, val: { ts: ts(now) } });
    return items;
  }
  /* semi retroattivi dimostrabili dallo storico dettagliato (contatori e insiemi): solo ciò che i dati contengono davvero */
  function seedPlan(core, ST, now) {
    var items = [], led = (core && core.led) || {}, avv = own(led, K_AVVIO) && led[K_AVVIO] && typeof led[K_AVVIO].ts === 'number' ? led[K_AVVIO].ts : ts(now), hs = histScan((core && core.hist) || {}, avv);
    if (!own(led, K_AVVIO)) items.push({ key: K_AVVIO, val: { ts: ts(now) } });
    hs.perfIds.forEach(function (id) { if (!own(led, 'qp:perf|' + id)) items.push({ key: 'qp:perf|' + id, val: { ts: 0 } }); });
    Object.keys(hs.modes).forEach(function (m) { if (/^[a-z]{2,16}$/.test(m) && !own(led, 'qx:' + m)) items.push({ key: 'qx:' + m, val: { ts: 0 } }); });
    Object.keys(hs.days).forEach(function (dd) { if (!own(led, 'qd:' + dd)) items.push({ key: 'qd:' + dd, val: { ts: 0 } }); });
    return items;
  }

  var api = { TH: TH, NAMES: NAMES, WHEEL: WHEEL, WNAME: WNAME, ONN: ONN, MAXQ: MAXQ, PV_PC: PV_PC, LVL_PC: LVL_PC, ERR_PC: ERR_PC, K_AVVIO: K_AVVIO, TROPHIES: T, enc: enc, dec: dec, ckey: ckey, srKey: srKey, kn: kn, ke: ke, km: km, localDay: localDay, ts: ts,
    derive: derive, gradeOf: gradeOf, recordedGrade: recordedGrade, collect: collect, onnisciente: onnisciente, evalTrophies: evalTrophies, answerPlan: answerPlan, endPlan: endPlan, awardPlan: awardPlan, seedPlan: seedPlan, histScan: histScan };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.tvaCarriera = api;
})(typeof window !== 'undefined' ? window : this);
