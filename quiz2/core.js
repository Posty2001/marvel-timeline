/* TVA Quiz 2.0 — Q1: nucleo dati `tvaquiz-v2` (puro, senza DOM, testabile in Node). UMD: window.tvaQuiz2 oppure module.exports.
   PRINCIPIO DELLA FONTE CANONICA UNICA (decisione D2–D3 del 04/12/2026) — nessun dato esiste in due copie:
     • `tvaquiz-lab-v1` (Quiz LAB, formato invariato) resta la fonte canonica di TUTTO ciò che ha già una forma legacy: statistiche, stelle, medaglie, titoli, sigilli,
       serie, duelli, partita in corso, impostazioni. La vecchia UI e la nuova scrivono lì, quindi nessun progresso del fallback si perde e il rollback non perde nulla.
     • `tvaquiz-v2` (questo modulo) è la fonte canonica dei SOLI progressi nuovi: archivio storico esteso (`hist`) e registro permanente (`led`) per le fasi successive.
   v2 non copia mai dati di v1 oltre all'archivio delle partite che escono dalla finestra di 30 di v1. Mai riscrive v1. */
(function (root) {
  'use strict';
  var KEY = 'tvaquiz-v2', BAK = 'tvaquiz-v2-bak', PRE = 'tvaquiz-v2-pre', KEY_V1 = 'tvaquiz-lab-v1';
  var LIM = { maxHist: 8000, maxLed: 20000, maxBytes: 1048576 };
  var RE_HKEY = /^\d{10,14}:[a-z]{2,16}$/, RE_LKEY = /^[a-z]{1,6}:[A-Za-z0-9_.|\-]{1,100}$/, RE_MODE = /^[a-z]{2,16}$/;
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

  function fresh() { return { v: 2, mig: null, hist: {}, led: {} }; }

  /* ---------- forma delle voci ---------- */
  function histEntry(a) {   /* [n, ok, pts] oppure null */
    if (!Array.isArray(a) || a.length !== 3 || !int(a[0], 1, 500) || !int(a[1], 0, a[0]) || !int(a[2], 0, 1000000)) return null;
    return [a[0], a[1], a[2]];
  }
  function histKeyOf(e) { return isObj(e) && int(e.ts, 1, TS_MAX) && typeof e.mode === 'string' && RE_MODE.test(e.mode) ? Math.floor(e.ts) + ':' + e.mode : null; }
  function ledVal(v) {
    if (typeof v === 'number') return isFinite(v) && Math.abs(v) <= 1e9 ? v : undefined;
    if (!isObj(v)) return undefined; var ks = Object.keys(v); if (ks.length > 6) return undefined; var o = {};
    for (var i = 0; i < ks.length; i++) { var k = ks[i], x = v[k]; if (!/^[a-z]{1,8}$/.test(k)) return undefined;
      if (typeof x === 'number' ? !isFinite(x) || Math.abs(x) > 1e13 : !(typeof x === 'string' && x.length <= 40 && !/[\u0000-\u001f]/.test(x))) return undefined; o[k] = x; }
    return o;
  }
  function migOk(m) { return isObj(m) && m.v === 1 && int(m.at, 1, TS_MAX) && (m.from === 'v1' || m.from === 'none') && int(m.n, 0, LIM.maxHist); }

  /* ---------- normalizzazione locale (tollerante: scarta le voci non valide, non lancia) ---------- */
  function sane(o) {
    var s = fresh(); if (!isObj(o)) return s;
    if (migOk(o.mig)) s.mig = { v: 1, at: o.mig.at, from: o.mig.from, n: o.mig.n };
    if (isObj(o.hist)) Object.keys(o.hist).forEach(function (k) { var e = RE_HKEY.test(k) ? histEntry(o.hist[k]) : null; if (e && Object.keys(s.hist).length < LIM.maxHist) s.hist[k] = e; });
    if (isObj(o.led)) Object.keys(o.led).forEach(function (k) { var v = RE_LKEY.test(k) ? ledVal(o.led[k]) : undefined; if (v !== undefined && Object.keys(s.led).length < LIM.maxLed) s.led[k] = v; });
    return s;
  }
  function isEmpty(s) { return !s || (!s.mig && !Object.keys(s.hist).length && !Object.keys(s.led).length); }

  /* ---------- unione monotona (sincronizzazione, import, ripristino): commutativa, associativa, idempotente; nulla viene tolto ---------- */
  function pickHist(a, b) { return a[1] !== b[1] ? (a[1] > b[1] ? a : b) : (a[2] >= b[2] ? a : b); }   /* stessa partita, valori diversi (non dovrebbe accadere): il migliore, in modo deterministico */
  function pickLed(a, b) {
    if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
    if (isObj(a) && isObj(b)) { var ta = typeof a.ts === 'number' ? a.ts : Infinity, tb = typeof b.ts === 'number' ? b.ts : Infinity;
      if (ta !== tb) return ta < tb ? a : b; return JSON.stringify(a) <= JSON.stringify(b) ? a : b; }
    return isObj(a) ? a : b;
  }
  function merge(x, y) {
    var A = sane(x), B = sane(y), o = fresh();
    if (A.mig && B.mig) o.mig = A.mig.at <= B.mig.at ? clone(A.mig) : clone(B.mig); else o.mig = clone(A.mig || B.mig);
    [A.hist, B.hist].forEach(function (src) { Object.keys(src).forEach(function (k) { o.hist[k] = own(o.hist, k) ? pickHist(o.hist[k], src[k]) : src[k].slice(); }); });
    var hk = Object.keys(o.hist); if (hk.length > LIM.maxHist) { hk.sort().slice(0, hk.length - LIM.maxHist).forEach(function (k) { delete o.hist[k]; }); }   /* tetto: solo oltre 8.000 partite si scartano le più vecchie (deterministico) */
    [A.led, B.led].forEach(function (src) { Object.keys(src).forEach(function (k) { o.led[k] = own(o.led, k) ? pickLed(o.led[k], src[k]) : clone(src[k]); }); });
    var lk = Object.keys(o.led); if (lk.length > LIM.maxLed) { lk.sort().slice(lk.length - LIM.maxLed).forEach(function (k) { delete o.led[k]; }); }
    return o;
  }

  /* ---------- archivio storico e migrazione (idempotenti) ---------- */
  function archiveHist(st, v1hist) {   /* partite di v1 (finestra di 30) → archivio esteso; restituisce quante sono NUOVE */
    var added = 0; if (!Array.isArray(v1hist)) return 0;
    v1hist.forEach(function (e) {
      var k = histKeyOf(e); if (!k || own(st.hist, k)) return;
      var t = histEntry([e.n, e.ok, typeof e.pts === 'number' && isFinite(e.pts) ? Math.max(0, Math.min(1000000, Math.floor(e.pts))) : 0]); if (!t) return;
      if (Object.keys(st.hist).length >= LIM.maxHist) return; st.hist[k] = t; added++;
    });
    return added;
  }
  /* Migrazione: crea il marcatore (una sola volta) e archivia lo storico. NON copia né modifica nulla di v1. Rieseguirla non cambia niente. */
  function migrate(st, v1obj, nowMs) {
    var hadMig = !!st.mig, v1ok = isObj(v1obj) && v1obj.v === 1, n = v1ok && isObj(v1obj.stats) ? archiveHist(st, v1obj.stats.hist) : 0, changed = n > 0;
    if (!hadMig) { st.mig = { v: 1, at: int(nowMs, 1, TS_MAX) ? nowMs : 1, from: v1ok ? 'v1' : 'none', n: Object.keys(st.hist).length }; changed = true; }
    return { changed: changed, archived: n, first: !hadMig };
  }
  /* Registro permanente per le fasi successive: una chiave si registra una sola volta (idempotente); mai rimossa. */
  function grant(st, key, val) {
    if (typeof key !== 'string' || !RE_LKEY.test(key)) return { granted: false, reason: 'chiave-non-valida' };
    var v = ledVal(val); if (v === undefined) return { granted: false, reason: 'valore-non-valido' };
    if (own(st.led, key)) return { granted: false, reason: 'gia-registrata' };
    if (Object.keys(st.led).length >= LIM.maxLed) return { granted: false, reason: 'registro-pieno' };
    st.led[key] = v; return { granted: true };
  }
  function has(st, key) { return !!st && own(st.led, key); }

  /* ---------- validatore del profilo (backup / sync): RIFIUTA, non ripara ---------- */
  function ko(m) { return { ok: false, motivo: m }; }
  function validate(o) {
    if (!isObj(o)) return ko('“quizV2” non è un oggetto.'); if (o.v !== 2) return ko('“quizV2” ha una versione non supportata.');
    var bad = Object.keys(o).filter(function (k) { return k !== 'v' && k !== 'mig' && k !== 'hist' && k !== 'led'; }); if (bad.length) return ko('“quizV2” contiene un campo non ammesso (' + bad[0].slice(0, 20) + ').');
    if (o.mig !== null && o.mig !== undefined && !migOk(o.mig)) return ko('“quizV2.mig” non è valido.');
    if (o.hist !== undefined) { if (!isObj(o.hist)) return ko('“quizV2.hist” non è valido.'); var hk = Object.keys(o.hist); if (hk.length > LIM.maxHist) return ko('“quizV2.hist” è troppo grande.');
      for (var i = 0; i < hk.length; i++) if (!RE_HKEY.test(hk[i]) || !histEntry(o.hist[hk[i]])) return ko('“quizV2.hist” contiene una voce non valida.'); }
    if (o.led !== undefined) { if (!isObj(o.led)) return ko('“quizV2.led” non è valido.'); var lk = Object.keys(o.led); if (lk.length > LIM.maxLed) return ko('“quizV2.led” è troppo grande.');
      for (var j = 0; j < lk.length; j++) if (!RE_LKEY.test(lk[j]) || ledVal(o.led[lk[j]]) === undefined) return ko('“quizV2.led” contiene una voce non valida.'); }
    var out = { v: 2, mig: o.mig || null, hist: o.hist || {}, led: o.led || {} }, json = JSON.stringify(out);
    if (json.length > LIM.maxBytes) return ko('“quizV2” è troppo grande.');
    return { ok: true, value: json };
  }
  /* Sostituzione del profilo (importa / ripristina / sync): il registro v2 non scende mai. Restituisce l'oggetto da scrivere, oppure null se resta vuoto. */
  function protect(local, incoming) {
    var m = merge(isObj(local) ? local : null, isObj(incoming) ? incoming : null); return isEmpty(m) ? null : m;
  }

  /* ---------- persistenza (browser): lettura difensiva, scrittura verificata con copia `-bak`; non lancia mai ---------- */
  function store() { try { return root.localStorage || null; } catch (e) { return null; } }
  function load() {
    var s = store(); if (!s) return fresh();
    var raw = null; try { raw = s.getItem(KEY); } catch (e0) { return fresh(); }
    if (raw === null) return fresh();   /* chiave assente (primo avvio o azzeramento voluto): la copia `-bak` NON la resuscita */
    try { var p = JSON.parse(raw); if (isObj(p) && p.v === 2) return sane(p); } catch (e) { }
    try { var b = s.getItem(BAK); if (b) { var q = JSON.parse(b); if (isObj(q) && q.v === 2) return sane(q); } } catch (e2) { }   /* chiave presente ma illeggibile: si recupera l'ultima copia valida */
    return fresh();
  }
  function save(st) {
    var s = store(); if (!s) return false;
    try {
      var prev = s.getItem(KEY), json = JSON.stringify(sane(st)); s.setItem(KEY, json); if (s.getItem(KEY) !== json) return false;
      if (prev) { try { var chk = JSON.parse(prev); if (isObj(chk) && chk.v === 2) s.setItem(BAK, prev); } catch (e) { } }
      return true;
    } catch (e3) { return false; }
  }
  function readV1() { var s = store(); if (!s) return { raw: null, obj: null }; try { var raw = s.getItem(KEY_V1); return { raw: raw, obj: raw ? JSON.parse(raw) : null }; } catch (e) { return { raw: null, obj: null }; } }
  /* Copia di sicurezza di v1 prima della PRIMA migrazione: una volta sola, mai sovrascritta, esclusa da backup/sync (è già coperta dal profilo `quiz`). */
  function preCopy(raw) { var s = store(); if (!s || !raw) return false; try { if (s.getItem(PRE) !== null) return true; s.setItem(PRE, raw); return s.getItem(PRE) === raw; } catch (e) { return false; } }
  function sync(nowMs) {
    try {
      var v1 = readV1(), pre = v1.obj && v1.obj.v === 1 ? preCopy(v1.raw) : null, st = load(), r = migrate(st, v1.obj, int(nowMs, 1, TS_MAX) ? nowMs : Date.now()), saved = null;
      if (r.changed) saved = save(st);
      return { ok: saved !== false, changed: r.changed, archived: r.archived, first: r.first, pre: pre, hist: Object.keys(st.hist).length, saved: saved };
    } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
  }
  /* Recupero: se v1 manca/è illeggibile ma esiste la copia pre-migrazione, la restituisce SENZA scriverla (la scelta di ripristinarla è dell'utente). */
  function recoverableV1() { var s = store(); if (!s) return null; try { var raw = s.getItem(PRE); if (!raw) return null; var o = JSON.parse(raw); return isObj(o) && o.v === 1 ? o : null; } catch (e) { return null; } }

  var api = {
    KEY: KEY, BAK: BAK, PRE: PRE, KEY_V1: KEY_V1, LIM: LIM, ELIGIBLE_MODES: ELIGIBLE_MODES, EXCLUDED_MODES: EXCLUDED_MODES, MIN_Q: MIN_Q,
    eligible: eligible, fresh: fresh, sane: sane, isEmpty: isEmpty, merge: merge, archiveHist: archiveHist, migrate: migrate, grant: grant, has: has, histKeyOf: histKeyOf,
    validate: validate, protect: protect, load: load, save: save, preCopy: preCopy, sync: sync, recoverableV1: recoverableV1
  };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.tvaQuiz2 = api;
})(typeof window !== 'undefined' ? window : this);
