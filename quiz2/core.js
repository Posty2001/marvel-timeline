/* TVA Quiz 2.0 — nucleo dati `tvaquiz-v2` (Q1 + Q1.1). Puro (nessun DOM; solo un evento opzionale di stato), testabile in Node. UMD: window.tvaQuiz2 oppure module.exports.

   PRINCIPIO DELLA FONTE CANONICA UNICA (D2–D3, 04/12/2026) — nessun dato esiste in due copie:
     • `tvaquiz-lab-v1` (Quiz LAB, formato invariato) resta la fonte canonica di TUTTO ciò che ha già una forma legacy: statistiche cumulative, stelle, medaglie, titoli,
       sigilli, serie, duelli, partita in corso, impostazioni. Mai riscritto da questo modulo.
     • `tvaquiz-v2` (questo modulo) è la fonte canonica dei SOLI progressi nuovi.

   Struttura di `tvaquiz-v2` (tutti i campi additivi; un backup Q1 senza `agg`/`mem` resta valido):
     hist  storico DETTAGLIATO, senza perdita. Chiave = `gid` permanente del motore (partite nuove, voce [n,ok,pts,ts,modo]) oppure `ts:modo` (voci storiche, [n,ok,pts]).
     agg   storico COMPATTATO per mese e modalità `YYYYMM:modo` → [partite, domande, corrette, punti]. Nasce SOLO dalla compattazione (mai si smette di registrare).
     led   registro PERMANENTE di ricompense, concetti appresi, punti conoscenza, trofei, deduplicazione: `prefisso:id` → numero (livello, mai in discesa) oppure piccolo oggetto
           {ts,…} (registrato una volta). Nessun tetto sul numero di voci, nessuna espulsione: cresce soltanto. Il solo limite è la dimensione del payload esterno (validazione).
     mem   stato di apprendimento MODIFICABILE (errori consolidati, ripetizione dilazionata): `prefisso:id` → [x,y,ts]; vince l'ultima scrittura (ts maggiore). Non è una ricompensa.
     mig   marcatore di migrazione.
   Leggi di fusione (verificate da tests/q1_core_test.js e q11_*): commutativa, associativa, idempotente; hist = unione, agg = voce con più partite, led = massimo/prima registrazione,
   mem = ultima scrittura. La compattazione NON fa parte della fusione: è un'operazione locale che conserva la vista effettiva (`stats`) e che non scarta mai nulla. */
(function (root) {
  'use strict';
  var KEY = 'tvaquiz-v2', BAK = 'tvaquiz-v2-bak', PRE = 'tvaquiz-v2-pre', COR = 'tvaquiz-v2-corrupt', KEY_V1 = 'tvaquiz-lab-v1';
  /* maxBytes (3 MiB: ≈4× lo stato massimo atteso con gli obiettivi D1 nel layout compatto, v. tools/quiz_q11_sim_capacita.js; il profilo intero ha un tetto di 5 MiB), maxHistIn e maxAggIn valgono SOLO per i dati in
     ingresso da fuori (backup, sync): protezione da file anomali, non regola di conservazione. `warnBytes` è la soglia di avviso preventivo (status().warn): non rifiuta nulla.
     detailCap/detailTarget/detailHard governano la compattazione locale dello storico (il registro permanente non ha tetti). */
  var LIM = { maxBytes: 3145728, warnBytes: 1572864, maxHistIn: 20000, maxAggIn: 20000, detailCap: 3000, detailTarget: 2000, detailHard: 6000 };
  var RE_GKEY = /^g[0-9a-z]{6,24}$/, RE_HKEY = /^\d{10,14}:[a-z]{2,16}$/, RE_AKEY = /^\d{6}:[a-z]{2,16}$/, RE_LKEY = /^[a-z]{1,6}:[A-Za-z0-9_.|\-]{1,100}$/, RE_MODE = /^[a-z]{2,16}$/;
  var TS_MAX = 4102444800000;   /* 01/01/2100: oltre non è un istante plausibile */

  /* Modalità che valgono per la Missione Quiz (D4, 04/12/2026). Elenco ESPLICITO: ciò che non c'è non vale (le modalità nuove non contano per errore).
     `rapida` e `ascesa` sono identificativi RISERVATI per la fase Q3 (oggi non esistono nel motore). Restano obbligatori: ≥10 domande, vittoria ≥80 %, partita completata, conteggio univoco. */
  var ELIGIBLE_MODES = { sfida: 1, categoria: 1, misto: 1, allenamento: 1, ruota: 1, duello: 1, cpu: 1, campagna: 1, rapida: 1, ascesa: 1 };
  var EXCLUDED_MODES = { giornaliera: 'sfida giornaliera', boss: 'Prove Supreme', sopravvivenza: 'Sopravvivenza', ripasso: 'ripasso mirato degli errori' };
  var MIN_Q = 10;
  function eligible(mode, n, opts) {
    return !!(typeof mode === 'string' && Object.prototype.hasOwnProperty.call(ELIGIBLE_MODES, mode) && n >= MIN_Q && !(opts && opts.review));
  }

  function isObj(x) { return x !== null && typeof x === 'object' && !Array.isArray(x); }
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function int(x, lo, hi) { return typeof x === 'number' && isFinite(x) && Math.floor(x) === x && x >= lo && x <= hi; }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function cnt(o) { var n = 0, k; for (k in o) if (own(o, k)) n++; return n; }

  function fresh() { return { v: 2, mig: null, hist: {}, agg: {}, led: {}, mem: {} }; }
  function monthOf(ts) { var d = new Date(ts); return d.getUTCFullYear() * 100 + d.getUTCMonth() + 1; }
  function prevMonth(m) { return m % 100 === 1 ? (Math.floor(m / 100) - 1) * 100 + 12 : m - 1; }

  /* ---------- forma delle voci ---------- */
  function histEntry(k, a) {   /* legacy `ts:modo` → [n,ok,pts]; gid → [n,ok,pts,ts,modo]; altrimenti null */
    if (!Array.isArray(a) || typeof k !== 'string') return null;
    var legacy = RE_HKEY.test(k), gid = !legacy && RE_GKEY.test(k); if (!legacy && !gid) return null;
    if (a.length !== (legacy ? 3 : 5) || !int(a[0], 1, 500) || !int(a[1], 0, a[0]) || !int(a[2], 0, 1000000)) return null;
    if (legacy) { var ts = parseInt(k, 10); return int(ts, 1, TS_MAX) ? [a[0], a[1], a[2]] : null; }
    return int(a[3], 1, TS_MAX) && typeof a[4] === 'string' && RE_MODE.test(a[4]) ? [a[0], a[1], a[2], a[3], a[4]] : null;
  }
  function histMeta(k, e) { if (e.length === 5) return { ts: e[3], mode: e[4] }; var i = k.indexOf(':'); return { ts: parseInt(k, 10), mode: k.slice(i + 1) }; }
  function histKeyOf(e) { return isObj(e) && int(e.ts, 1, TS_MAX) && typeof e.mode === 'string' && RE_MODE.test(e.mode) ? Math.floor(e.ts) + ':' + e.mode : null; }
  function aggKeyOk(k) { if (typeof k !== 'string' || !RE_AKEY.test(k)) return false; var y = +k.slice(0, 4), m = +k.slice(4, 6); return y >= 2000 && y <= 2099 && m >= 1 && m <= 12; }
  function aggEntry(a) { return Array.isArray(a) && a.length === 4 && int(a[0], 1, 1e9) && int(a[1], a[0], a[0] * 500) && int(a[2], 0, a[1]) && int(a[3], 0, 1e12) ? [a[0], a[1], a[2], a[3]] : null; }
  function ledVal(v) {
    if (typeof v === 'number') return isFinite(v) && Math.abs(v) <= 1e9 ? v : undefined;
    if (!isObj(v)) return undefined; var ks = Object.keys(v); if (ks.length > 6) return undefined; var o = {};
    for (var i = 0; i < ks.length; i++) { var k = ks[i], x = v[k]; if (!/^[a-z]{1,8}$/.test(k)) return undefined;
      if (typeof x === 'number' ? !isFinite(x) || Math.abs(x) > 1e13 : !(typeof x === 'string' && x.length <= 40 && !/[\u0000-\u001f]/.test(x))) return undefined; o[k] = x; }
    return o;
  }
  function memVal(a) { return Array.isArray(a) && a.length === 3 && int(a[0], 0, 1000000) && int(a[1], 0, 1e9) && int(a[2], 1, TS_MAX) ? [a[0], a[1], a[2]] : null; }
  function migOk(m) { return isObj(m) && m.v === 1 && int(m.at, 1, TS_MAX) && (m.from === 'v1' || m.from === 'none') && int(m.n, 0, 1e9); }

  /* Le voci legacy `ts:modo` già coperte da una voce `gid` della stessa partita (stesso istante e modalità) sono duplicati: resta la voce con identificativo permanente. */
  function canonHist(h) {
    var idx = {}, ks = Object.keys(h), i;
    for (i = 0; i < ks.length; i++) if (ks[i].charAt(0) === 'g') { var e = h[ks[i]]; idx[e[3] + ':' + e[4]] = 1; }
    for (i = 0; i < ks.length; i++) if (ks[i].charAt(0) !== 'g' && own(idx, ks[i])) delete h[ks[i]];
  }

  /* ---------- normalizzazione locale (tollerante: scarta le voci non valide, le conta in diag.dropped, non lancia) ---------- */
  function sane(o, diag) {
    var s = fresh(), bad = 0; if (!isObj(o)) return s;
    if (migOk(o.mig)) s.mig = { v: 1, at: o.mig.at, from: o.mig.from, n: o.mig.n };
    var ks, i, e;
    if (isObj(o.hist)) { ks = Object.keys(o.hist); for (i = 0; i < ks.length; i++) { e = histEntry(ks[i], o.hist[ks[i]]); if (e) s.hist[ks[i]] = e; else bad++; } }
    if (isObj(o.agg)) { ks = Object.keys(o.agg); for (i = 0; i < ks.length; i++) { e = aggKeyOk(ks[i]) ? aggEntry(o.agg[ks[i]]) : null; if (e) s.agg[ks[i]] = e; else bad++; } }
    if (isObj(o.led)) { ks = Object.keys(o.led); for (i = 0; i < ks.length; i++) { e = RE_LKEY.test(ks[i]) ? ledVal(o.led[ks[i]]) : undefined; if (e !== undefined) s.led[ks[i]] = e; else bad++; } }
    if (isObj(o.mem)) { ks = Object.keys(o.mem); for (i = 0; i < ks.length; i++) { e = RE_LKEY.test(ks[i]) ? memVal(o.mem[ks[i]]) : null; if (e) s.mem[ks[i]] = e; else bad++; } }
    canonHist(s.hist); if (diag) diag.dropped = bad;
    return s;
  }
  function isEmpty(s) { return !s || (!s.mig && !cnt(s.hist) && !cnt(s.agg) && !cnt(s.led) && !cnt(s.mem)); }

  /* ---------- unione monotona (sincronizzazione, import, ripristino): commutativa, associativa, idempotente; nulla viene tolto ---------- */
  function cmpStr(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
  function cmpHist(a, b) { return a[1] !== b[1] ? a[1] - b[1] : a[2] !== b[2] ? a[2] - b[2] : cmpStr(JSON.stringify(a), JSON.stringify(b)); }   /* stessa partita, valori diversi (non dovrebbe accadere): il migliore, in modo deterministico */
  function pickHist(a, b) { return cmpHist(a, b) >= 0 ? a : b; }
  function cmpAgg(a, b) { for (var i = 0; i < 4; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; }
  function pickAgg(a, b) { return cmpAgg(a, b) >= 0 ? a : b; }   /* ordine totale → semireticolo: la vista di un mese non scende mai e non si somma mai due volte */
  function pickLed(a, b) {
    if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
    if (isObj(a) && isObj(b)) { var ta = typeof a.ts === 'number' ? a.ts : Infinity, tb = typeof b.ts === 'number' ? b.ts : Infinity;
      if (ta !== tb) return ta < tb ? a : b; return JSON.stringify(a) <= JSON.stringify(b) ? a : b; }
    return isObj(a) ? a : b;
  }
  function pickMem(a, b) { return a[2] !== b[2] ? (a[2] > b[2] ? a : b) : (cmpStr(JSON.stringify(a), JSON.stringify(b)) >= 0 ? a : b); }
  function unite(dst, srcs, pick, cp) { srcs.forEach(function (src) { Object.keys(src).forEach(function (k) { dst[k] = own(dst, k) ? pick(dst[k], src[k]) : cp(src[k]); }); }); }
  function merge(x, y) {
    var A = sane(x), B = sane(y), o = fresh();
    if (A.mig && B.mig) o.mig = A.mig.at <= B.mig.at ? clone(A.mig) : clone(B.mig); else o.mig = clone(A.mig || B.mig);
    unite(o.hist, [A.hist, B.hist], pickHist, function (e) { return e.slice(); }); canonHist(o.hist);
    unite(o.agg, [A.agg, B.agg], pickAgg, function (e) { return e.slice(); });
    unite(o.led, [A.led, B.led], pickLed, clone);
    unite(o.mem, [A.mem, B.mem], pickMem, function (e) { return e.slice(); });
    return o;
  }

  /* ---------- vista effettiva e compattazione dello storico ---------- */
  function addTo(map, k, g, n, ok, pts) { var d = map[k] || (map[k] = [0, 0, 0, 0]); d[0] += g; d[1] += n; d[2] += ok; d[3] += pts; }
  /* Vista effettiva per mese e modalità = la più completa tra il compattato e il dettaglio presente (mai somma: nessun doppio conteggio). */
  function effective(st) {
    var eff = {}, det = {}, ks = Object.keys(st.agg), i;
    for (i = 0; i < ks.length; i++) eff[ks[i]] = st.agg[ks[i]].slice();
    ks = Object.keys(st.hist); for (i = 0; i < ks.length; i++) { var e = st.hist[ks[i]], m = histMeta(ks[i], e); addTo(det, monthOf(m.ts) + ':' + m.mode, 1, e[0], e[1], e[2]); }
    Object.keys(det).forEach(function (k) { eff[k] = own(eff, k) ? pickAgg(eff[k], det[k]) : det[k]; });
    return eff;
  }
  function stats(st) {
    var eff = effective(st), t = { games: 0, n: 0, ok: 0, pts: 0, byMode: {}, byMonth: {}, detail: cnt(st.hist), buckets: cnt(st.agg) };
    Object.keys(eff).forEach(function (k) { var v = eff[k], mo = k.slice(0, 6), md = k.slice(7);
      t.games += v[0]; t.n += v[1]; t.ok += v[2]; t.pts += v[3];
      addTo(t.byMode, md, v[0], v[1], v[2], v[3]); addTo(t.byMonth, mo, v[0], v[1], v[2], v[3]); });
    return t;
  }
  /* Compattazione LOCALE e deterministica: se il dettaglio supera `detailCap` si piegano nei mesi (interi) più vecchi, esclusi il mese corrente e il precedente, finché non si
     scende a `detailTarget`. Conserva la vista effettiva (`stats` identico prima e dopo), non scarta mai una partita e NON impedisce mai di registrarne di nuove.
     Se oltre `detailHard` non c'è nulla di piegabile NON si scarta niente: si segnala `overflow`. */
  function compact(st, nowMs) {
    var ks = Object.keys(st.hist), out = { folded: 0, months: [], overflow: false, count: ks.length };
    if (ks.length <= LIM.detailCap) return out;
    var ref = int(nowMs, 1, TS_MAX) ? nowMs : 0, byM = {}, i;
    for (i = 0; i < ks.length; i++) { var t = histMeta(ks[i], st.hist[ks[i]]).ts; if (t > ref) ref = t; }
    var keepFrom = prevMonth(monthOf(ref));
    for (i = 0; i < ks.length; i++) { var m = monthOf(histMeta(ks[i], st.hist[ks[i]]).ts); if (m < keepFrom) (byM[m] || (byM[m] = [])).push(ks[i]); }
    var months = Object.keys(byM).map(Number).sort(function (a, b) { return a - b; }), count = ks.length;
    for (i = 0; i < months.length && count > LIM.detailTarget; i++) {
      var mm = months[i], grp = {};
      byM[mm].forEach(function (k) { var e = st.hist[k], md = histMeta(k, e).mode; addTo(grp, mm + ':' + md, 1, e[0], e[1], e[2]); });
      Object.keys(grp).forEach(function (ak) { st.agg[ak] = own(st.agg, ak) ? pickAgg(st.agg[ak], grp[ak]) : grp[ak]; });
      byM[mm].forEach(function (k) { delete st.hist[k]; }); count -= byM[mm].length; out.folded += byM[mm].length; out.months.push(mm);
    }
    out.count = count; out.overflow = count > LIM.detailHard; return out;
  }

  /* ---------- archivio storico e migrazione (idempotenti) ---------- */
  function archiveHist(st, v1hist) {   /* partite di v1 (finestra di 30) → archivio; restituisce quante sono NUOVE. Salta ciò che è già coperto da una voce `gid` o da un mese compattato. */
    var added = 0; if (!Array.isArray(v1hist)) return 0;
    var idx = {}, ks = Object.keys(st.hist), i; for (i = 0; i < ks.length; i++) if (ks[i].charAt(0) === 'g') { var g = st.hist[ks[i]]; idx[g[3] + ':' + g[4]] = 1; }
    v1hist.forEach(function (e) {
      var k = histKeyOf(e); if (!k || own(st.hist, k) || own(idx, k) || own(st.agg, monthOf(e.ts) + ':' + e.mode)) return;
      var t = histEntry(k, [e.n, e.ok, typeof e.pts === 'number' && isFinite(e.pts) ? Math.max(0, Math.min(1000000, Math.floor(e.pts))) : 0]); if (!t) return;
      st.hist[k] = t; added++;
    });
    return added;
  }
  /* Registrazione di una partita NUOVA con identificativo permanente (il `gid` del motore): idempotente, nessun rifiuto per limiti. */
  function recordInto(st, g) {
    if (!isObj(g) || typeof g.gid !== 'string' || !RE_GKEY.test(g.gid)) return { added: false, reason: 'gid-non-valido' };
    var e = histEntry(g.gid, [g.n, g.ok, typeof g.pts === 'number' && isFinite(g.pts) ? Math.max(0, Math.min(1000000, Math.floor(g.pts))) : g.pts, g.ts, g.mode]); if (!e) return { added: false, reason: 'dati-non-validi' };
    if (own(st.hist, g.gid)) return { added: false, reason: 'gia-registrata' };
    var lk = e[3] + ':' + e[4]; if (own(st.hist, lk)) delete st.hist[lk];   /* la voce storica della stessa partita lascia il posto a quella con identificativo permanente */
    st.hist[g.gid] = e; return { added: true };
  }
  /* Migrazione: crea il marcatore (una sola volta) e archivia lo storico. NON copia né modifica nulla di v1. Rieseguirla non cambia niente. */
  function migrate(st, v1obj, nowMs) {
    var hadMig = !!st.mig, v1ok = isObj(v1obj) && v1obj.v === 1, n = v1ok && isObj(v1obj.stats) ? archiveHist(st, v1obj.stats.hist) : 0, changed = n > 0;
    if (!hadMig) { st.mig = { v: 1, at: int(nowMs, 1, TS_MAX) ? nowMs : 1, from: v1ok ? 'v1' : 'none', n: cnt(st.hist) }; changed = true; }
    return { changed: changed, archived: n, first: !hadMig };
  }

  /* ---------- registro permanente (nessun tetto, nessuna espulsione) e stato di apprendimento ---------- */
  function grant(st, key, val) {   /* una chiave si registra UNA volta (idempotente); mai rimossa */
    if (typeof key !== 'string' || !RE_LKEY.test(key)) return { granted: false, reason: 'chiave-non-valida' };
    var v = ledVal(val); if (v === undefined) return { granted: false, reason: 'valore-non-valido' };
    if (own(st.led, key)) return { granted: false, reason: 'gia-registrata' };
    st.led[key] = v; return { granted: true };
  }
  function raise(st, key, num) {   /* livello/punti per chiave: solo verso l'alto (concetti appresi, punti conoscenza): rieseguirlo non cambia nulla */
    if (typeof key !== 'string' || !RE_LKEY.test(key) || typeof num !== 'number' || ledVal(num) === undefined) return { changed: false, reason: 'non-valido' };
    var from = own(st.led, key) && typeof st.led[key] === 'number' ? st.led[key] : null; if (own(st.led, key) && from === null) return { changed: false, reason: 'tipo-diverso' };
    if (from !== null && from >= num) return { changed: false, from: from, to: from };
    st.led[key] = num; return { changed: true, from: from, to: num };
  }
  function remember(st, key, arr) {   /* stato modificabile: vince la scrittura con ts maggiore */
    var v = typeof key === 'string' && RE_LKEY.test(key) ? memVal(arr) : null; if (!v) return { changed: false, reason: 'non-valido' };
    var cur = own(st.mem, key) ? st.mem[key] : null; if (cur && pickMem(cur, v) === cur) return { changed: false };
    st.mem[key] = v; return { changed: true };
  }
  function has(st, key) { return !!st && own(st.led, key); }

  /* ---------- validatore del profilo (backup / sync): RIFIUTA, non ripara ---------- */
  var ALLOWED = { v: 1, mig: 1, hist: 1, agg: 1, led: 1, mem: 1 };
  function ko(m) { return { ok: false, motivo: m }; }
  function validate(o) {
    if (!isObj(o)) return ko('“quizV2” non è un oggetto.'); if (o.v !== 2) return ko('“quizV2” ha una versione non supportata.');
    var bad = Object.keys(o).filter(function (k) { return !own(ALLOWED, k); }); if (bad.length) return ko('“quizV2” contiene un campo non ammesso (' + bad[0].slice(0, 20) + ').');
    if (o.mig !== null && o.mig !== undefined && !migOk(o.mig)) return ko('“quizV2.mig” non è valido.');
    var ks, i;
    if (o.hist !== undefined) { if (!isObj(o.hist)) return ko('“quizV2.hist” non è valido.'); ks = Object.keys(o.hist); if (ks.length > LIM.maxHistIn) return ko('“quizV2.hist” è troppo grande.');
      for (i = 0; i < ks.length; i++) if (!histEntry(ks[i], o.hist[ks[i]])) return ko('“quizV2.hist” contiene una voce non valida.'); }
    if (o.agg !== undefined) { if (!isObj(o.agg)) return ko('“quizV2.agg” non è valido.'); ks = Object.keys(o.agg); if (ks.length > LIM.maxAggIn) return ko('“quizV2.agg” è troppo grande.');
      for (i = 0; i < ks.length; i++) if (!aggKeyOk(ks[i]) || !aggEntry(o.agg[ks[i]])) return ko('“quizV2.agg” contiene una voce non valida.'); }
    if (o.led !== undefined) { if (!isObj(o.led)) return ko('“quizV2.led” non è valido.'); ks = Object.keys(o.led);
      for (i = 0; i < ks.length; i++) if (!RE_LKEY.test(ks[i]) || ledVal(o.led[ks[i]]) === undefined) return ko('“quizV2.led” contiene una voce non valida.'); }
    if (o.mem !== undefined) { if (!isObj(o.mem)) return ko('“quizV2.mem” non è valido.'); ks = Object.keys(o.mem);
      for (i = 0; i < ks.length; i++) if (!RE_LKEY.test(ks[i]) || !memVal(o.mem[ks[i]])) return ko('“quizV2.mem” contiene una voce non valida.'); }
    var out = { v: 2, mig: o.mig || null, hist: o.hist || {}, agg: o.agg || {}, led: o.led || {}, mem: o.mem || {} }, json = JSON.stringify(out);
    if (json.length > LIM.maxBytes) return ko('“quizV2” è troppo grande.');
    return { ok: true, value: json };
  }
  /* Sostituzione del profilo (importa / ripristina / sync): il registro v2 non scende mai. Restituisce l'oggetto da scrivere, oppure null se resta vuoto. */
  function protect(local, incoming) {
    var m = merge(isObj(local) ? local : null, isObj(incoming) ? incoming : null); compact(m, Date.now()); return isEmpty(m) ? null : m;
  }

  /* ---------- persistenza (browser): lettura difensiva, scrittura VERIFICATA, errori mai silenziosi ---------- */
  var STATUS = { ok: true, error: null, dirty: false, lastOkAt: 0, lastErrAt: 0, dropped: 0, recovered: null, corruptKept: null, overflow: false, warn: false, bytes: 0, bakFreed: false }, pending = null;
  function status() { return clone(STATUS); }
  function emit() { try { if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') root.dispatchEvent(new root.CustomEvent('tva:quiz2-status', { detail: status() })); } catch (e) { } }
  function setStatus(p) { var a = JSON.stringify([STATUS.ok, STATUS.error, STATUS.recovered]); for (var k in p) if (own(p, k)) STATUS[k] = p[k]; if (JSON.stringify([STATUS.ok, STATUS.error, STATUS.recovered]) !== a) emit(); }

  function store() { try { return root.localStorage || null; } catch (e) { return null; } }
  function keepCorrupt(s, raw) { try { s.setItem(COR, raw); return s.getItem(COR) === raw; } catch (e) { return false; } }
  function loadFull() {
    var s = store(), d = { dropped: 0, recovered: null, corruptKept: null, unreadable: false }; if (!s) return { st: fresh(), d: d, nostore: true };
    var raw = null; try { raw = s.getItem(KEY); } catch (e0) { d.unreadable = true; return { st: fresh(), d: d }; }
    if (raw === null) return { st: fresh(), d: d };   /* chiave assente (primo avvio o azzeramento voluto): la copia `-bak` NON la resuscita */
    var p = null; try { p = JSON.parse(raw); } catch (e) { p = null; }
    if (isObj(p) && p.v === 2) { var st = sane(p, d); if (d.dropped > 0) { d.recovered = 'voci-scartate'; d.corruptKept = keepCorrupt(s, raw); } return { st: st, d: d }; }
    d.corruptKept = keepCorrupt(s, raw);   /* chiave presente ma illeggibile: l'originale si conserva a parte PRIMA che la riscrittura lo sostituisca */
    try { var b = s.getItem(BAK); if (b) { var q = JSON.parse(b); if (isObj(q) && q.v === 2) { d.recovered = 'copia'; return { st: sane(q, {}), d: d }; } } } catch (e2) { }
    d.recovered = 'azzerato'; return { st: fresh(), d: d };
  }
  function load() { return loadFull().st; }
  /* Scrittura verificata (rilettura). Se lo spazio manca libera PRIMA la copia ridondante `-bak`, poi riprova; se fallisce davvero lo dichiara (nessuna falsa conferma). */
  function write(st) {
    var s = store(); if (!s) return { ok: false, error: 'archivio-non-disponibile' };
    var json; try { json = JSON.stringify(st); } catch (e) { return { ok: false, error: 'serializzazione' }; }
    var prev = null; try { prev = s.getItem(KEY); } catch (e1) { return { ok: false, error: 'archivio-non-leggibile' }; }
    function attempt() { s.setItem(KEY, json); return s.getItem(KEY) === json; }
    var freed = false, done = false, err = 'quota';
    try { done = attempt(); if (!done) err = 'scrittura-non-confermata'; } catch (e2) { err = 'quota'; }
    if (!done) { try { if (s.getItem(BAK) !== null) { s.removeItem(BAK); freed = true; done = attempt(); } } catch (e3) { done = false; } }
    if (!done) { try { if (prev !== null && s.getItem(KEY) !== prev) s.setItem(KEY, prev); } catch (e4) { } return { ok: false, error: err }; }
    if (prev) { try { var chk = JSON.parse(prev); if (isObj(chk) && chk.v === 2) s.setItem(BAK, prev); } catch (e5) { } }
    return { ok: true, bytes: json.length, freed: freed };
  }
  function save(st) { var w = write(sane(st)); setStatus(w.ok ? { ok: true, error: null, dirty: false, lastOkAt: Date.now(), bytes: w.bytes, bakFreed: !!w.freed } : { ok: false, error: w.error, dirty: true, lastErrAt: Date.now() }); return w.ok; }
  /* Transazione unica: legge, applica la modifica, compatta, scrive e verifica. Se la scrittura fallisce lo stato resta in memoria (`pending`) e si riprova al prossimo passaggio. */
  function commit(mut, nowMs) {
    var L = loadFull(), base = L.st, hadPending = !!pending;
    if (L.d.unreadable || L.nostore) { var b0 = pending ? merge(base, pending) : base, r0 = mut(b0) || {}; pending = b0; setStatus({ ok: false, error: L.nostore ? 'archivio-non-disponibile' : 'archivio-non-leggibile', dirty: true, lastErrAt: Date.now() }); return { ok: false, saved: false, changed: true, hist: cnt(b0.hist), res: r0 }; }
    if (pending) base = merge(base, pending);
    var res = mut(base) || {}, cr = compact(base, nowMs), changed = !!res.changed || cr.folded > 0, need = changed || hadPending || L.d.dropped > 0 || !!L.d.recovered;   /* un recupero va SEMPRE riscritto: la chiave principale illeggibile non deve restare tale */
    var rec = L.d.recovered ? { recovered: L.d.recovered, corruptKept: L.d.corruptKept, dropped: L.d.dropped } : {};
    if (!need) { setStatus({ overflow: cr.overflow }); return { ok: true, saved: null, changed: false, hist: cnt(base.hist), res: res }; }
    var w = write(base);
    if (w.ok) { pending = null; setStatus(Object.assign({ ok: true, error: null, dirty: false, lastOkAt: Date.now(), bytes: w.bytes, bakFreed: !!w.freed, overflow: cr.overflow, warn: w.bytes > LIM.warnBytes }, rec)); }
    else { pending = base; setStatus(Object.assign({ ok: false, error: w.error, dirty: true, lastErrAt: Date.now(), overflow: cr.overflow }, rec)); }
    return { ok: w.ok, saved: w.ok, changed: true, hist: cnt(base.hist), res: res, error: w.ok ? null : w.error };
  }
  function nowOf(n) { return int(n, 1, TS_MAX) ? n : Date.now(); }
  /* API per le fasi successive: ogni operazione è atomica, idempotente e dichiara se è stata PERSISTITA. */
  function recordGame(g, nowMs) {
    try { var r = commit(function (st) { var x = recordInto(st, g), ch = x.added;
        if (!st.mig) { var v1 = readV1(); if (v1.obj && v1.obj.v === 1) preCopy(v1.raw); ch = migrate(st, v1.obj, nowOf(nowMs)).changed || ch; }   /* prima partita prima di ogni sync: si migra comunque (la voce `gid` ha la precedenza sulla stessa partita in v1) */
        return { changed: ch, x: x }; }, nowOf(nowMs)), x = r.res.x || {}; return { ok: r.ok && (x.added || x.reason === 'gia-registrata'), added: !!x.added, saved: r.saved, reason: x.reason || null, error: r.error || null }; }
    catch (e) { return { ok: false, added: false, saved: false, error: String(e && e.message || e) }; }
  }
  function award(items, nowMs) {   /* items: [{key, val}] registro una-tantum, oppure [{key, raise: n}] livello verso l'alto, oppure [{key, mem: [x,y,ts]}] stato di apprendimento */
    try { var r = commit(function (st) { var granted = [], ch = false;
        (Array.isArray(items) ? items : []).forEach(function (it) { if (!isObj(it)) return; var x;
          if (own(it, 'raise')) { x = raise(st, it.key, it.raise); if (x.changed) { granted.push(it.key); ch = true; } }
          else if (own(it, 'mem')) { x = remember(st, it.key, it.mem); if (x.changed) { granted.push(it.key); ch = true; } }
          else { x = grant(st, it.key, it.val); if (x.granted) { granted.push(it.key); ch = true; } } });
        return { changed: ch, granted: granted }; }, nowOf(nowMs));
      return { ok: r.ok, granted: r.res.granted || [], saved: r.saved, error: r.error || null };
    } catch (e) { return { ok: false, granted: [], saved: false, error: String(e && e.message || e) }; }
  }
  function readV1() { var s = store(); if (!s) return { raw: null, obj: null }; try { var raw = s.getItem(KEY_V1); return { raw: raw, obj: raw ? JSON.parse(raw) : null }; } catch (e) { return { raw: null, obj: null }; } }
  /* Copia di sicurezza di v1 prima della PRIMA migrazione: una volta sola, mai sovrascritta, esclusa da backup/sync (è già coperta dal profilo `quiz`). */
  function preCopy(raw) { var s = store(); if (!s || !raw) return false; try { if (s.getItem(PRE) !== null) return true; s.setItem(PRE, raw); return s.getItem(PRE) === raw; } catch (e) { return false; } }
  function sync(nowMs) {
    try {
      var now = nowOf(nowMs), v1 = readV1(), pre = v1.obj && v1.obj.v === 1 ? preCopy(v1.raw) : null, info = { changed: false, archived: 0, first: false };
      var r = commit(function (st) { info = migrate(st, v1.obj, now); return { changed: info.changed }; }, now);
      return { ok: r.ok, changed: info.changed, archived: info.archived, first: info.first, pre: pre, hist: r.hist, saved: r.saved };
    } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
  }
  /* Recupero: se v1 manca/è illeggibile ma esiste la copia pre-migrazione, la restituisce SENZA scriverla (la scelta di ripristinarla è dell'utente). */
  function recoverableV1() { var s = store(); if (!s) return null; try { var raw = s.getItem(PRE); if (!raw) return null; var o = JSON.parse(raw); return isObj(o) && o.v === 1 ? o : null; } catch (e) { return null; } }

  var api = {
    KEY: KEY, BAK: BAK, PRE: PRE, COR: COR, KEY_V1: KEY_V1, LIM: LIM, ELIGIBLE_MODES: ELIGIBLE_MODES, EXCLUDED_MODES: EXCLUDED_MODES, MIN_Q: MIN_Q,
    eligible: eligible, fresh: fresh, sane: sane, isEmpty: isEmpty, merge: merge, archiveHist: archiveHist, migrate: migrate, grant: grant, raise: raise, remember: remember, has: has, histKeyOf: histKeyOf,
    recordInto: recordInto, compact: compact, stats: stats, monthOf: monthOf, validate: validate, protect: protect, load: load, save: save, preCopy: preCopy, sync: sync,
    recordGame: recordGame, award: award, status: status, recoverableV1: recoverableV1
  };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.tvaQuiz2 = api;
})(typeof window !== 'undefined' ? window : this);
