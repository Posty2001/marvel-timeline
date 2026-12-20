/* TVA FRIENDS 3.0 — F2 — nucleo PURO della chat privata (nessun DOM, nessuna rete). Testabile in Node: node tests/f2_core_test.mjs.
   Contiene: identificativi idempotenti dei messaggi, costruttori delle scritture Realtime Database (coincidono con quelle collaudate nella suite F2),
   modello della conversazione (merge, ordinamento, giorni, non letti, ricerca), coda di invio persistente (macchina a stati + attese crescenti),
   esportazione canonica con impronta SHA-256, piano di archiviazione, centro Comunicazioni e normalizzazione del backup (D10).
   Nessuna regola di sicurezza è qui: le regole sono quelle del database (firebase/friends3-kit/f2). */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.tvaF3Chat = factory(); })(typeof self !== 'undefined' ? self : this, function () {
'use strict';

var LIMIT = 20000, WARN = 0.9, MAX_TEXT = 2000, ARCH_MAX = 5000, FUTURE = 300000, PAGE = 40;
var KINDS = ['heart', 'thumb', 'smile', 'flame'];
var RETRY_S = [3, 8, 20, 45, 90, 180, 300];
var OUT_MAX = 50, OUT_FAIL_KEEP = 20;

function isObj(o) { return o !== null && typeof o === 'object' && !Array.isArray(o); }
function num(v) { return typeof v === 'number' && isFinite(v); }
function str(v) { return typeof v === 'string'; }
function cut(s, n) { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n) : s; }

/* ---------- identificativi ---------- */
var B32 = '0123456789abcdefghijklmnopqrstuvwxyz';
function newMid(rnd, ts) {                                   /* ^[A-Za-z0-9_-]{1,40}$ ; ordinabile per tempo ; l'id è la chiave di idempotenza */
  var b = rnd(8), s = 'm' + Math.floor(ts).toString(36), i; for (i = 0; i < 8; i++) s += B32.charAt(b[i] % 36);
  return s;
}
function validMid(m) { return str(m) && /^[A-Za-z0-9_-]{1,40}$/.test(m); }
function cleanText(t) {                                      /* niente caratteri di controllo (tranne a capo), niente spazi in testa/coda, max 2000 */
  t = String(t == null ? '' : t).replace(/\r\n?/g, '\n').replace(new RegExp('[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\u007F\\u2028\\u2029\\u202A-\\u202E\\u2066-\\u2069]', 'g'), '').replace(/^\s+|\s+$/g, '');
  return t.length > MAX_TEXT ? t.slice(0, MAX_TEXT) : t;
}

/* ---------- scritture (multi-percorso) ---------- */
var P = function (pid, s) { var G = typeof globalThis !== 'undefined' ? globalThis : self, e = (G.__tvaF3Ep || {})[pid]; return 'pairs/' + pid + '/' + (e && /^(chat|rx|read|cnt|archive|card|pm|pmi|ev|duel|rt|dsc|rk|lr|col)$/.test(String(s).split('/')[0]) ? 'c/' + e + '/' : '') + s; };   /* R-001: contenuti sotto l'epoca del canale (meta.ep); senza ep = percorso storico */
var ops = {
  /* il contatore dei messaggi attivi viaggia nella STESSA scrittura atomica: active = precedente + 1, last = id */
  send: function (pid, uid, mid, text, ts, prevActive, reply) {
    var m = { from: uid, ts: ts, t: text }; if (reply) m.reply = reply;
    var o = {}; o[P(pid, 'chat/' + mid)] = m; o[P(pid, 'cnt/active')] = (prevActive | 0) + 1; o[P(pid, 'cnt/last')] = mid; return o;
  },
  edit: function (pid, mid, text, ed) { var o = {}; o[P(pid, 'chat/' + mid + '/t')] = text; o[P(pid, 'chat/' + mid + '/ed')] = ed; return o; },
  tombstone: function (pid, mid, ed) { var o = {}; o[P(pid, 'chat/' + mid + '/t')] = ''; o[P(pid, 'chat/' + mid + '/del')] = true; o[P(pid, 'chat/' + mid + '/ed')] = ed; return o; },
  react: function (pid, mid, uid, kind) { var o = {}; o[P(pid, 'rx/' + mid + '/' + uid)] = kind || null; return o; },
  read: function (pid, uid, ts) { var o = {}; o[P(pid, 'read/' + uid)] = ts; return o; },
  /* archiviazione: 1) proposta (con impronta) 2) conferma di ENTRAMBI i membri 3) rimozione messaggio per messaggio, contatore accoppiato 4) chiusura */
  archPropose: function (pid, uid, upTo, n, hash) { var o = {}; o[P(pid, 'archive/pending')] = { by: uid, upTo: upTo, n: n, hash: hash, removed: 0 }; return o; },
  archAck: function (pid, uid, hash) { var o = {}; o[P(pid, 'archive/pending/ack/' + uid)] = hash; return o; },
  archRemoveOne: function (pid, mid, prevActive, prevRemoved) {
    var o = {}; o[P(pid, 'chat/' + mid)] = null; o[P(pid, 'cnt/active')] = (prevActive | 0) - 1; o[P(pid, 'cnt/last')] = mid; o[P(pid, 'archive/pending/removed')] = (prevRemoved | 0) + 1; return o;
  },
  archClose: function (pid) { var o = {}; o[P(pid, 'archive/pending')] = null; return o; }
};

/* ---------- modello dei messaggi ---------- */
function normMsg(mid, v) {
  if (!validMid(mid) || !isObj(v) || !str(v.from) || !num(v.ts)) return null;
  var del = v.del === true, m = { id: mid, from: v.from, ts: v.ts, t: del ? '' : cut(v.t, MAX_TEXT), del: del };
  if (str(v.reply) && validMid(v.reply)) m.reply = v.reply; if (num(v.ed)) m.ed = v.ed; return m;
}
function cmp(a, b) { return a.ts !== b.ts ? a.ts - b.ts : (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); }
function sorted(map) { return Object.keys(map).map(function (k) { return map[k]; }).sort(cmp); }
function dayKey(ts, off) { var d = new Date(ts + (off || 0)); return d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate(); }   /* off = scarto del fuso in ms; l'interfaccia passa quello locale */
function groupDays(list, off) {
  var out = [], cur = null; list.forEach(function (m) { var k = dayKey(m.ts, off); if (!cur || cur.k !== k) { cur = { k: k, ts: m.ts, items: [] }; out.push(cur); } cur.items.push(m); }); return out;
}
function unread(list, me, readTs) { var n = 0; list.forEach(function (m) { if (m.from !== me && !m.del && m.ts > (readTs || 0)) n++; }); return n; }
function lastOf(list, from) { for (var i = list.length - 1; i >= 0; i--) if (!from || list[i].from === from) return list[i]; return null; }
function fold(s) { s = String(s || '').toLowerCase(); return s.normalize ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s; }
function search(list, q) {
  q = fold(cut(q, 100)).trim(); if (q.length < 2) return [];
  var terms = q.split(/\s+/).filter(Boolean); return list.filter(function (m) { if (m.del) return false; var t = fold(m.t); return terms.every(function (w) { return t.indexOf(w) >= 0; }); }).map(function (m) { return m.id; });
}
function meter(active) {
  active = Math.max(0, active | 0); var pct = Math.min(100, Math.round(active * 100 / LIMIT));
  return { active: active, limit: LIMIT, pct: pct, warn: active >= LIMIT * WARN, full: active >= LIMIT, left: Math.max(0, LIMIT - active) };
}

/* ---------- coda di invio persistente ----------
   stato dell'elemento: coda (da inviare) → invio (in corso) → inviato (confermato dal server, poi rimosso dalla coda) | fallito (rifiutato: non si ripete da solo).
   «attesa» è solo il tempo prima del prossimo tentativo (`next`). Un elemento appartiene a UNA coppia di (uid, pid) e non si invia mai con un altro account. */
function qNew() { return { v: 1, items: [] }; }
function qSane(q) {
  var out = qNew(); if (!isObj(q) || !Array.isArray(q.items)) return out;
  q.items.slice(0, 200).forEach(function (it) {
    if (!isObj(it) || !validMid(it.mid) || !str(it.pid) || !str(it.uid) || !num(it.at)) return;
    if (['coda', 'invio', 'fallito'].indexOf(it.st) < 0) return;
    var k = it.k === 'edit' ? 'edit' : it.k === 'del' ? 'del' : 'msg', t = cleanText(it.t);
    if (k !== 'del' && !t) return;
    out.items.push({ mid: it.mid, pid: cut(it.pid, 40), uid: cut(it.uid, 128), ep: cut(it.ep, 24), k: k, t: t, reply: validMid(it.reply) ? it.reply : '', at: it.at, st: it.st === 'invio' ? 'coda' : it.st, n: Math.max(0, Math.min(99, it.n | 0)), next: num(it.next) ? it.next : 0, err: cut(it.err, 40) });
  });
  return out;
}
function qAdd(q, it) {
  var open = q.items.filter(function (x) { return x.st !== 'fallito'; }).length; if (open >= OUT_MAX) return { ok: false, why: 'piena' };
  var kk = it.k || 'msg'; if (q.items.some(function (x) { return x.mid === it.mid && x.k === kk; })) return { ok: true, dup: true };
  q.items.push({ mid: it.mid, pid: it.pid, uid: it.uid, ep: it.ep || '', k: kk, t: it.t || '', reply: it.reply || '', at: it.at, st: 'coda', n: 0, next: 0, err: '' }); return { ok: true };
}
function backoff(n) { return RETRY_S[Math.min(Math.max(0, n | 0), RETRY_S.length - 1)] * 1000; }
function qDue(q, now, uid, pid) {                              /* il prossimo elemento da inviare, in ordine di creazione; i messaggi della stessa chat NON si scavalcano */
  var items = q.items.filter(function (x) { return x.uid === uid && x.pid === pid && x.st === 'coda'; }).sort(function (a, b) { return a.at - b.at; });
  var f = items[0]; return f && f.next <= now ? f : null;
}
function qFail(q, mid, k, code, now) {
  var it = q.items.filter(function (x) { return x.mid === mid && x.k === k; })[0]; if (!it) return null;
  it.st = 'fallito'; it.err = cut(code, 40); it.next = 0; var fails = q.items.filter(function (x) { return x.st === 'fallito'; });
  if (fails.length > OUT_FAIL_KEEP) { var drop = fails.sort(function (a, b) { return a.at - b.at; })[0]; q.items = q.items.filter(function (x) { return x !== drop; }); } return it;
}
function qRetry(q, mid, k, now) { var it = q.items.filter(function (x) { return x.mid === mid && x.k === k; })[0]; if (!it) return null; it.n = (it.n | 0) + 1; it.st = 'coda'; it.next = now + backoff(it.n - 1); return it; }
function qDone(q, mid, k) { q.items = q.items.filter(function (x) { return !(x.mid === mid && x.k === k); }); }
function qPurge(q, pid) { var n = q.items.filter(function (x) { return x.pid === pid; }).length; q.items = q.items.filter(function (x) { return x.pid !== pid; }); return n; }   /* revoca: nulla resta in coda per un legame non più accessibile */
/* R-001: un'operazione scritta in un'epoca del canale NON passa mai a un'epoca successiva (revoca/riattivazione/blocco su un altro dispositivo): diventa «fallito: epoca»,
   resta visibile all'utente che decide se riscriverla; mai ripristinata né inviata in automatico. Restituisce quanti elementi sono stati scartati. */
function qExpire(q, pid, uid, ep) { var n = 0; q.items.forEach(function (x) { if (x.pid === pid && x.uid === uid && x.st !== 'fallito' && (x.ep || '') !== (ep || '')) { x.st = 'fallito'; x.err = 'epoca'; x.next = 0; n++; } }); return n; }
function qFor(q, pid, uid) { return q.items.filter(function (x) { return x.pid === pid && x.uid === uid; }); }
/* classifica un errore di rete: 'ripeti' (offline/timeout/contesa), 'rifiuto' (il server ha detto no), 'sessione' (account da riaccedere) */
function classify(e, ctx) {
  var c = String(e && e.code || e || ''); ctx = ctx || {};
  if (/f3\/offline|f3\/timeout|network|unavailable|disconnected|auth\/network-request-failed/i.test(c)) return 'ripeti';
  if (/auth\/(user-token-expired|id-token-expired|requires-recent-login|user-not-found|user-disabled)|f3\/no-user/i.test(c)) return 'sessione';
  if (/PERMISSION_DENIED|permission/i.test(c)) return ctx.contesa ? 'ripeti' : 'rifiuto';
  return 'ripeti';
}

/* ---------- esportazione verificabile ---------- */
function exportMsgs(list, upTo) {
  return list.filter(function (m) { return m.ts <= upTo; }).sort(cmp).map(function (m) { var o = { i: m.id, f: m.from, s: m.ts, t: m.del ? '' : m.t }; if (m.reply) o.r = m.reply; if (m.ed) o.e = m.ed; if (m.del) o.d = 1; return o; });
}
function canonical(msgs) { return JSON.stringify(msgs.map(function (o) { return [o.i, o.f, o.s, o.t, o.r || '', o.e || 0, o.d ? 1 : 0]; })); }   /* ordine dei campi FISSO: l'impronta non dipende dal motore JSON */
function hex(buf) { var b = new Uint8Array(buf), s = '', i; for (i = 0; i < b.length; i++) s += (b[i] < 16 ? '0' : '') + b[i].toString(16); return s; }
function digest(msgs, subtle) { return subtle.digest('SHA-256', new TextEncoder().encode(canonical(msgs))).then(hex); }
function buildExport(pid, list, upTo, hash, who, now) { var m = exportMsgs(list, upTo); return { format: 'tva-friends3-chat-archive', v: 1, pid: pid, upTo: upTo, n: m.length, hash: hash, by: who || '', at: now, messages: m }; }
function checkExport(obj, subtle) {                           /* ricalcola l'impronta dal contenuto: un file alterato non passa */
  if (!isObj(obj) || obj.format !== 'tva-friends3-chat-archive' || obj.v !== 1 || !Array.isArray(obj.messages) || !str(obj.hash)) return Promise.resolve({ ok: false, why: 'formato' });
  var seen = {}, bad = obj.messages.some(function (o) { if (!isObj(o) || !validMid(o.i) || !str(o.f) || !num(o.s) || !str(o.t) || seen[o.i]) return true; seen[o.i] = 1; return false; });
  if (bad) return Promise.resolve({ ok: false, why: 'messaggi' });
  var ms = obj.messages.slice().sort(function (a, b) { return a.s !== b.s ? a.s - b.s : (a.i < b.i ? -1 : a.i > b.i ? 1 : 0); });
  return digest(ms, subtle).then(function (h) { return { ok: h === obj.hash && obj.n === ms.length, why: h === obj.hash ? (obj.n === ms.length ? '' : 'conteggio') : 'impronta', hash: h }; });
}
/* sceglie l'intervallo da archiviare: i messaggi PIÙ VECCHI (al massimo ARCH_MAX), sempre a confine di istante intero, lasciando i recenti */
function planArchive(list, keepRecent) {
  var s = list.slice().sort(cmp), keep = Math.max(200, keepRecent | 0), cand = Math.max(0, s.length - keep), take = Math.min(ARCH_MAX, cand); if (take < 1) return null;
  var upTo = s[take - 1].ts, i = take; while (i < s.length && s[i].ts === upTo) i++;
  var n = i; if (n > ARCH_MAX) { var j = take - 1; while (j >= 0 && s[j].ts === upTo) j--; if (j < 0) return null; upTo = s[j].ts; n = j + 1; }
  return { upTo: upTo, n: n, ids: s.slice(0, n).map(function (m) { return m.id; }) };
}
function archView(pending, me, partner) {                       /* stato derivato della proposta di archiviazione */
  if (!isObj(pending)) return { st: 'nessuna' };
  var ack = isObj(pending.ack) ? pending.ack : {}, a = ack[me] === pending.hash, b = ack[partner] === pending.hash, rem = pending.removed | 0, n = pending.n | 0;
  var st = !a ? (pending.by === me ? 'mia-da-confermare' : 'da-confermare') : !b ? 'attesa-partner' : rem >= n ? 'completa' : 'in-corso';
  return { st: st, mine: a, theirs: b, removed: rem, n: n, by: pending.by, upTo: pending.upTo, hash: pending.hash };
}

/* ---------- Comunicazioni (solo in-app) ---------- */
var NOTE_K = ['invito', 'conferma', 'messaggi', 'legame', 'sicurezza', 'sync', 'archivio'];
function notesSane(a) {
  var out = []; if (!Array.isArray(a)) return out;
  a.slice(0, 200).forEach(function (n) { if (isObj(n) && str(n.id) && n.id.length <= 80 && NOTE_K.indexOf(n.k) >= 0 && num(n.at)) out.push({ id: n.id, k: n.k, t: cut(n.t, 120), d: cut(n.d, 200), at: n.at, r: n.r ? 1 : 0, pid: cut(n.pid, 40) }); });
  return out.slice(0, 100);
}
function noteAdd(list, n) {                                      /* id deterministico: lo stesso evento non si duplica; una volta letta resta letta */
  if (list.some(function (x) { return x.id === n.id; })) return false;
  list.unshift({ id: cut(n.id, 80), k: n.k, t: cut(n.t, 120), d: cut(n.d, 200), at: n.at, r: 0, pid: cut(n.pid, 40) }); if (list.length > 100) list.length = 100; return true;
}
function noteUnread(list) { return list.filter(function (x) { return !x.r; }).length; }

/* ---------- backup D10 ----------
   Si salvano SOLO: preferenza del tema, comunicazioni e archivi esportati (sola lettura). MAI: consensi, legame, inviti, richieste, revoche, coda di invio, identificativi di accesso.
   Un ripristino non può quindi riattivare accessi revocati, cambiare partner o aggirare blocchi e consensi. */
var BK_MAX_MSG = 6000, BK_MAX_CHARS = 1500000;
function bkMsg(o) { if (!isObj(o) || !validMid(o.i) || !str(o.f) || o.f.length > 128 || !num(o.s) || !str(o.t) || o.t.length > MAX_TEXT) return null; var r = { i: o.i, f: o.f, s: o.s, t: o.t }; if (validMid(o.r)) r.r = o.r; if (num(o.e)) r.e = o.e; if (o.d) r.d = 1; return r; }
/* A05: preferenze Match nel backup personale. SOLO preferenze (Sì/Forse/Non ora) per film, per Nexus: nessun consenso, legame, partner o autorizzazione.
   Al ripristino un «Sì» non riattiva nulla nel cloud: resta «da riconfermare» finché l'utente non lo ripete (act.js). */
function sanitizeMp(v) {
  var out = {}, np = 0; if (!isObj(v)) return out;
  Object.keys(v).forEach(function (pid) {
    if (np >= 12 || pid === '__proto__' || !/^[A-Za-z0-9_-]{4,40}(~[A-Za-z0-9_-]{3,128})?$/.test(pid) || !isObj(v[pid])) return;   /* `pid~uid` = scelte di un account; `pid` solo = versioni precedenti (quarantena) */ var m = {}, k = 0;
    Object.keys(v[pid]).forEach(function (fid) { var e = v[pid][fid]; if (k >= 1500 || !/^[0-9]{3}$/.test(fid) || !isObj(e) || (e.v !== 's' && e.v !== 'f' && e.v !== 'n') || !num(e.ts)) return; m[fid] = { v: e.v, ts: e.ts }; k++; });
    if (k) { out[pid] = m; np++; }
  });
  return out;
}
function sanitizeBackup(v) {
  var out = { v: 1, th: 'dark', nt: [], ar: [] }; if (!isObj(v)) return null;
  if (v.th === 'dark' || v.th === 'light' || v.th === 'auto') out.th = v.th; out.nt = notesSane(v.nt); var total = 0, tot = 0;
  (Array.isArray(v.ar) ? v.ar : []).slice(0, 40).forEach(function (a) {
    if (!isObj(a) || !str(a.id) || a.id.length > 80 || !str(a.h) || !/^[0-9a-f]{64}$/.test(a.h) || !str(a.pid) || a.pid.length > 40 || !num(a.up) || !num(a.at) || !Array.isArray(a.m)) return;
    var ms = []; a.m.slice(0, ARCH_MAX).forEach(function (o) { var r = bkMsg(o); if (r) ms.push(r); });
    if (ms.length !== a.m.length || ms.length < 1) return; tot += ms.length; if (tot > BK_MAX_MSG) return;
    var item = { id: a.id, h: a.h, pid: a.pid, up: a.up, at: a.at, n: ms.length, m: ms }; total += JSON.stringify(item).length; if (total > BK_MAX_CHARS) return; out.ar.push(item);
  });
  var mp = sanitizeMp(v.mp); if (Object.keys(mp).length) out.mp = mp;
  return out;
}
function mergeBackup(local, inc) {                               /* gli archivi locali non si perdono mai: unione per id; comunicazioni: unione per id con «letto» che prevale */
  var a = sanitizeBackup(local) || { v: 1, th: 'dark', nt: [], ar: [] }, b = sanitizeBackup(inc); if (!b) return a;
  var ids = {}, ar = a.ar.slice(); a.ar.forEach(function (x) { ids[x.id] = 1; }); b.ar.forEach(function (x) { if (!ids[x.id]) ar.push(x); });
  var nm = {}; a.nt.forEach(function (n) { nm[n.id] = n; }); b.nt.forEach(function (n) { if (!nm[n.id]) nm[n.id] = n; else if (n.r) nm[n.id].r = 1; });
  var nt = Object.keys(nm).map(function (k) { return nm[k]; }).sort(function (x, y) { return y.at - x.at; }).slice(0, 100);
  var mp = {}, am = a.mp || {}, bm = b.mp || {}; Object.keys(bm).forEach(function (pid) { mp[pid] = Object.assign({}, bm[pid]); }); Object.keys(am).forEach(function (pid) { mp[pid] = Object.assign(mp[pid] || {}, am[pid]); });   /* le scelte locali prevalgono su quelle del file */
  return sanitizeBackup({ v: 1, th: b.th, nt: nt, ar: ar, mp: mp }) || a;
}

return { LIMIT: LIMIT, WARN: WARN, MAX_TEXT: MAX_TEXT, ARCH_MAX: ARCH_MAX, PAGE: PAGE, FUTURE: FUTURE, KINDS: KINDS, NOTE_K: NOTE_K,
  newMid: newMid, validMid: validMid, cleanText: cleanText, ops: ops, normMsg: normMsg, cmp: cmp, sorted: sorted, dayKey: dayKey, groupDays: groupDays, unread: unread, lastOf: lastOf, search: search, meter: meter,
  qNew: qNew, qSane: qSane, qAdd: qAdd, qDue: qDue, qFail: qFail, qRetry: qRetry, qDone: qDone, qPurge: qPurge, qExpire: qExpire, qFor: qFor, backoff: backoff, classify: classify,
  exportMsgs: exportMsgs, canonical: canonical, digest: digest, buildExport: buildExport, checkExport: checkExport, planArchive: planArchive, archView: archView,
  notesSane: notesSane, noteAdd: noteAdd, noteUnread: noteUnread, sanitizeBackup: sanitizeBackup, sanitizeMp: sanitizeMp, mergeBackup: mergeBackup };
});
