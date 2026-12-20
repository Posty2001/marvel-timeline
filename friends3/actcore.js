/* TVA FRIENDS 3.0 — F3 — nucleo PURO delle attività condivise (nessun DOM, nessuna rete). Testabile in Node: node tests/f3_core_test.mjs.
   Match Film (solo «Sì» in cloud, lettura reciproca), Serate, Duelli, affinità Rankings (DT6), Live Room a due, raccolte; costruttori di scritture atomiche
   che coincidono con quelli collaudati sulle regole F3 (firebase/friends3-kit/f3). Nessuna meccanica XP/PC: nulla di quanto qui altera progressi o ricompense. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.tvaF3Act = factory(); })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
var DAY = 86400000, REMIND_MS = 60 * DAY;
function P(pid, s) { var G = typeof globalThis !== 'undefined' ? globalThis : self, e = (G.__tvaF3Ep || {})[pid]; return 'pairs/' + pid + '/' + (e && /^(chat|rx|read|cnt|archive|card|pm|pmi|ev|duel|rt|dsc|rk|lr|col)$/.test(String(s).split('/')[0]) ? 'c/' + e + '/' : '') + s; }   /* R-001: contenuti sotto l'epoca del canale (meta.ep); senza ep = percorso storico */
function cut(s, n) { s = String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').trim(); return s.length > n ? s.slice(0, n) : s; }
function isFid(x) { return typeof x === 'string' && /^[0-9]{3}$/.test(x); }
function rid(rnd, n) { var A = 'abcdefghijklmnopqrstuvwxyz0123456789', b = rnd(n || 10), s = '', i; for (i = 0; i < (n || 10); i++) s += A.charAt(b[i] % 36); return s; }

var ops = {
  /* Match Film: nel cloud va SOLO «Lo voglio vedere» (v:'s'); Forse e Non ora restano locali (D5). */
  want: function (pid, uid, fid, ts) { var o = {}; o[P(pid, 'pm/' + fid + '/' + uid)] = { v: 's', ts: ts }; o[P(pid, 'pmi/' + uid + '/' + fid)] = true; return o; },   /* pm + indice privato pmi: sempre insieme */
  unwant: function (pid, uid, fid) { var o = {}; o[P(pid, 'pm/' + fid + '/' + uid)] = null; o[P(pid, 'pmi/' + uid + '/' + fid)] = null; return o; },
  evNew: function (pid, uid, eid, e, ts) { var v = { by: uid, t: cut(e.t, 60), d: e.d, st: 'p', ts: ts, ok: {} }; v.ok[uid] = e.d; if (isFid(e.fid)) v.fid = e.fid; if (e.pl) v.pl = cut(e.pl, 60); if (e.nt) v.nt = cut(e.nt, 200); var o = {}; o[P(pid, 'ev/' + eid)] = v; return o; },
  evAccept: function (pid, uid, eid, d) { var o = {}; o[P(pid, 'ev/' + eid + '/ok/' + uid)] = d; return o; },
  evState: function (pid, eid, st) { var o = {}; o[P(pid, 'ev/' + eid + '/st')] = st; return o; },
  evEdit: function (pid, uid, eid, e) { var o = {}; ['t', 'd', 'fid', 'pl', 'nt'].forEach(function (k) { if (e[k] !== undefined) o[P(pid, 'ev/' + eid + '/' + k)] = k === 'd' || e[k] === null ? e[k] : (k === 'fid' ? e[k] : cut(e[k], k === 't' || k === 'pl' ? 60 : 200)); }); if (e.d !== undefined) o[P(pid, 'ev/' + eid + '/ok/' + uid)] = e.d; return o; },
  evDel: function (pid, eid) { var o = {}; o[P(pid, 'ev/' + eid)] = null; return o; },
  duelNew: function (pid, uid, did, seed, n, qh, ts) { var o = {}; o[P(pid, 'duel/' + did)] = { by: uid, seed: seed, n: n, qh: String(qh), st: 'o', ts: ts }; return o; },
  duelScore: function (pid, uid, did, s, tot, ms, ts) { var o = {}; o[P(pid, 'dsc/' + did + '/' + uid)] = { s: s, tot: tot, ms: Math.max(0, Math.min(36000000, Math.floor(ms))), ts: ts }; return o; },
  duelAbandon: function (pid, did, realtime) { var o = {}; o[P(pid, 'duel/' + did + '/st')] = 'a'; if (realtime) o[P(pid, 'rt/' + did + '/st')] = 'x'; return o; },
  /* Duelli in TEMPO REALE (D4): sala d'attesa → entrambi «pronti» → avvio sincronizzato (t0 comune) → avanzamento dal vivo → risultato in dsc/ (write-once, come l'asincrono) */
  rtNew: function (pid, uid, did, seed, n, qh, ts) { var o = {}; o[P(pid, 'duel/' + did)] = { by: uid, seed: seed, n: n, qh: String(qh), st: 'o', ts: ts, m: 'r' };
    o[P(pid, 'rt/' + did)] = { by: uid, seed: seed, n: n, qh: String(qh), st: 'l', ts: ts, p: (function () { var p = {}; p[uid] = { ts: ts, rd: true }; return p; })() }; return o; },
  rtPresence: function (pid, uid, did, ts, rd) { var o = {}; o[P(pid, 'rt/' + did + '/p/' + uid)] = { ts: ts, rd: !!rd }; return o; },
  rtStart: function (pid, did, t0) { var o = {}; o[P(pid, 'rt/' + did + '/st')] = 'g'; o[P(pid, 'rt/' + did + '/t0')] = t0; return o; },
  rtProgress: function (pid, uid, did, i, sc, fin) { var o = {}; o[P(pid, 'rt/' + did + '/pg/' + uid)] = { i: i, s: sc, fin: !!fin }; return o; },
  rtState: function (pid, did, st) { var o = {}; o[P(pid, 'rt/' + did + '/st')] = st; return o; },
  rkShare: function (pid, uid, rid_, r, ts) { var o = {}; o[P(pid, 'rk/' + uid + '/' + rid_)] = { t: cut(r.t, 60), k: r.k, it: r.it, ts: ts }; if (r.p) o[P(pid, 'rk/' + uid + '/' + rid_)].p = cut(r.p, 30); return o; },
  rkUnshare: function (pid, uid, rid_) { var o = {}; o[P(pid, 'rk/' + uid + '/' + rid_)] = null; return o; },
  lrStart: function (pid, uid, fid, ts) { var o = {}; o[P(pid, 'lr/fid')] = fid; o[P(pid, 'lr/st')] = 'on'; o[P(pid, 'lr/by')] = uid; o[P(pid, 'lr/ts')] = ts; return o; },
  lrEnd: function (pid, ts) { var o = {}; o[P(pid, 'lr/st')] = 'off'; o[P(pid, 'lr/ts')] = ts; return o; },
  lrPresence: function (pid, uid, ts, e) { var o = {}; o[P(pid, 'lr/p/' + uid)] = e ? { ts: ts, e: cut(e, 8) } : { ts: ts }; return o; },
  colNew: function (pid, uid, cid, name, ts) { var o = {}; o[P(pid, 'col/' + cid)] = { n: cut(name, 40), by: uid, ts: ts }; return o; },
  colAdd: function (pid, cid, fid) { var o = {}; o[P(pid, 'col/' + cid + '/it/' + fid)] = true; return o; },
  colRemove: function (pid, cid, fid) { var o = {}; o[P(pid, 'col/' + cid + '/it/' + fid)] = null; return o; },
  colDel: function (pid, cid) { var o = {}; o[P(pid, 'col/' + cid)] = null; return o; }
};

/* ---------- Match Film ---------- */
/* mine: { fid: {v:'s'|'f'|'n', ts} } (locale); theirs: { fid: true } (solo i film su cui ENTRAMBI hanno «Sì» sono leggibili); evs: serate collegate */
function matches(mine, theirs, evs, now) {
  var out = [], k; mine = mine || {}; theirs = theirs || {};
  for (k in theirs) if (theirs[k] && mine[k] && mine[k].v === 's') {
    var linked = (evs || []).filter(function (e) { return e && e.fid === k && e.st !== 'x'; }), since = Math.max(+mine[k].ts || 0, +theirs[k].ts || +theirs[k] || 0);
    out.push({ fid: k, since: since, evenings: linked.length, remind: !linked.length && since > 0 && now - since >= REMIND_MS });
  }
  return out.sort(function (a, b) { return b.since - a.since; });
}
/* promemoria in-app: nessuna scadenza automatica; solo un invito a pianificare, ripetibile dopo altri 60 giorni dall'ultimo promemoria */
function dueReminders(ms, seen, now) { return (ms || []).filter(function (m) { return m.remind && (!seen || !seen[m.fid] || now - seen[m.fid] >= REMIND_MS); }); }

/* ---------- Serate ---------- */
function evView(e, uid, partner, now) {
  if (!e || typeof e !== 'object') return null; var ok = e.ok || {};
  var mine = ok[uid] === e.d, theirs = !!partner && ok[partner] === e.d, st = e.st === 'x' ? 'x' : e.st === 'f' ? 'f' : (mine && theirs ? 'c' : 'p');
  return { id: e.id, t: e.t, d: e.d, fid: e.fid || '', pl: e.pl || '', nt: e.nt || '', by: e.by, mine: mine, theirs: theirs, st: st, past: e.d < now, canAccept: st === 'p' && !mine, byMe: e.by === uid };
}
function evOrder(list) { return list.slice().sort(function (a, b) { return (a.st === 'x' || a.st === 'f' ? 1 : 0) - (b.st === 'x' || b.st === 'f' ? 1 : 0) || (a.st === 'x' || a.st === 'f' ? b.d - a.d : a.d - b.d); }); }
function icsEscape(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
function icsDate(ms) { return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
function evIcs(e, id) { return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TVA Archives//Friends 3//IT', 'BEGIN:VEVENT', 'UID:' + id + '@tva-archives', 'DTSTAMP:' + icsDate(e.ts || e.d), 'DTSTART:' + icsDate(e.d), 'DTEND:' + icsDate(e.d + 3 * 3600000),
  'SUMMARY:' + icsEscape('Serata Marvel: ' + e.t), e.pl ? 'LOCATION:' + icsEscape(e.pl) : null, e.nt ? 'DESCRIPTION:' + icsEscape(e.nt) : null, 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n'); }
/* promemoria interni: nessuna notifica di sistema (D11 solo in-app) */
function evDue(views, now) { return views.filter(function (v) { return v.st === 'c' && v.d > now && v.d - now <= DAY; }); }

/* ---------- Duelli ---------- */
function duelView(d, uid, partner) {
  if (!d) return null; var sc = d.sc || {}, mine = sc[uid] || null, theirs = partner ? (sc[partner] || null) : null, res = null;
  if (d.st === 'a') res = 'ab'; else if (mine && theirs) res = mine.s !== theirs.s ? (mine.s > theirs.s ? 'win' : 'lose') : (mine.ms !== theirs.ms ? (mine.ms < theirs.ms ? 'win' : 'lose') : 'tie');
  return { id: d.id, n: d.n, seed: d.seed, qh: d.qh, by: d.by, ts: d.ts, st: d.st, mine: mine, theirs: theirs, result: res, rt: d.m === 'r', canPlay: d.st === 'o' && !mine && d.m !== 'r', waiting: d.st === 'o' && !!mine && !theirs };
}
/* Vista di una sessione in tempo reale. `skew` = scarto stimato orologio-server meno orologio-locale. Fasi: lobby · attesa-partner · conto alla rovescia · partita · conclusa · annullata · scaduta.
   «Disconnesso» = nessun battito del partner da più di STALE ms mentre la partita è in corso e il partner non ha finito. */
var STALE = 45000, LOBBY_TTL = 600000, COUNTDOWN = 3000;
function rtView(r, uid, partner, now, skew) {
  if (!r) return null; var p = r.p || {}, pg = r.pg || {}, me = p[uid] || null, th = partner ? (p[partner] || null) : null, t = now + (skew || 0), ph;
  var bothReady = !!(me && me.rd && th && th.rd), fresh = function (x) { return !!x && t - x.ts <= STALE; }, t0 = r.t0 || 0;
  if (r.st === 'x') ph = 'x'; else if (r.st === 'd') ph = 'done';
  else if (r.st === 'l') ph = (t - r.ts > LOBBY_TTL) ? 'expired' : (bothReady ? 'ready' : (th ? 'lobby' : 'wait'));
  else ph = t < t0 + COUNTDOWN ? 'countdown' : 'play';
  return { id: r.id, st: r.st, ph: ph, by: r.by, byMe: r.by === uid, n: r.n, seed: r.seed, qh: r.qh, t0: t0, playAt: t0 + COUNTDOWN, me: me, them: th, bothReady: bothReady,
    partnerHere: fresh(th), partnerGone: ph === 'play' && !fresh(th) && !(pg[partner] && pg[partner].fin), myProg: pg[uid] || null, theirProg: partner ? (pg[partner] || null) : null,
    canStart: r.st === 'l' && r.by === uid && bothReady && fresh(th) };
}
function duelStats(list) { var w = 0, l = 0, t = 0, a = 0; list.forEach(function (v) { if (v.result === 'win') w++; else if (v.result === 'lose') l++; else if (v.result === 'tie') t++; else if (v.result === 'ab') a++; }); return { win: w, lose: l, tie: t, aband: a, played: w + l + t }; }
/* esito di una partita locale: punteggio = risposte corrette, tempo totale; nessun XP/PC */
function scoreOf(qs, answers) { var s = 0, i; for (i = 0; i < qs.length; i++) if (answers[i] === qs[i].ans) s++; return s; }

/* ---------- Rankings: condivisione e affinità (DT6) ---------- */
function normName(s) { return String(s || '').toLowerCase().normalize ? String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() : String(s || '').toLowerCase().trim(); }
/* compatta una classifica locale in {t,k,p,it}: top → «chiave|chiave|…» in ordine; tier → «n:chiave,chiave;n:…» con n = indice della fascia (0 = migliore) */
function packRanking(r) {
  var key = function (i) { return i.source && i.source.type === 'catalog' ? i.source.cat + ':' + i.source.ref : 'n:' + normName(i.name); };
  var enc = function (k) { return String(k).replace(/[|;,]/g, ' ').slice(0, 60); }, it;
  if (r.kind === 'tier') { var tiers = (r.tiers || []).map(function (t) { return t.id; }); it = tiers.map(function (id, n) { return n + ':' + (r.items || []).filter(function (i) { return i.tierId === id; }).map(function (i) { return enc(key(i)); }).join(','); }).join(';'); }
  else it = (r.items || []).map(function (i) { return enc(key(i)); }).join('|');
  while (it.length > 2400) { it = it.slice(0, it.lastIndexOf(r.kind === 'tier' ? ',' : '|')); if (it.length < 2) break; }
  return { t: cut(r.title, 60), k: r.kind === 'tier' ? 'tier' : 'top', p: r.preset && r.preset !== 'libera' ? r.preset : '', it: it };
}
function unpack(p) {
  if (!p || typeof p.it !== 'string') return null;
  if (p.k === 'tier') { var m = {}, n = 0; p.it.split(';').forEach(function (g) { var i = g.indexOf(':'); if (i < 0) return; var t = +g.slice(0, i); g.slice(i + 1).split(',').filter(Boolean).forEach(function (k) { m[k] = t; n++; }); }); return { k: 'tier', map: m, list: Object.keys(m), n: n }; }
  var l = p.it.split('|').filter(Boolean); return { k: 'top', list: l, n: l.length };
}
function spearmanP(common, A, B) {
  var n = common.length; if (n < 3) return null;
  var ra = common.slice().sort(function (x, y) { return A.indexOf(x) - A.indexOf(y); }), rb = common.slice().sort(function (x, y) { return B.indexOf(x) - B.indexOf(y); }), s = 0;
  common.forEach(function (k) { var d = ra.indexOf(k) - rb.indexOf(k); s += d * d; });
  var rho = 1 - 6 * s / (n * (n * n - 1)); return (rho + 1) / 2;
}
/* DT6: O = comuni ÷ unione; P = (ρ+1)/2 sui comuni (≥ 3); T = media (stessa fascia 1 · adiacente 0,5 · altrimenti 0) solo tier; ≥ 3 elementi per parte. Pesi 0,4/0,4/0,2 ripartiti in proporzione. */
function affinity(a, b) {
  var A = unpack(a), B = unpack(b); if (!A || !B || A.n < 3 || B.n < 3) return { ok: false, why: 'Meno di 3 elementi per parte: non confrontabile.' };
  var inB = {}, i; B.list.forEach(function (k) { inB[k] = 1; }); var common = A.list.filter(function (k) { return inB[k]; }), uni = A.list.length + B.list.length - common.length;
  if (!common.length) return { ok: true, score: 0, O: 0, P: null, T: null, common: 0, union: uni, note: 'Nessun elemento in comune.' };
  var O = common.length / uni, Pp = spearmanP(common, A.list, B.list), T = null;
  if (A.k === 'tier' && B.k === 'tier') { var sum = 0; common.forEach(function (k) { var d = Math.abs(A.map[k] - B.map[k]); sum += d === 0 ? 1 : d === 1 ? 0.5 : 0; }); T = sum / common.length; }
  var parts = [[0.4, O], [0.4, Pp], [0.2, T]].filter(function (x) { return x[1] !== null; }), wsum = parts.reduce(function (s, x) { return s + x[0]; }, 0), score = parts.reduce(function (s, x) { return s + x[0] * x[1]; }, 0) / wsum;
  var w = {}; [['O', 0.4, O], ['P', 0.4, Pp], ['T', 0.2, T]].forEach(function (x) { if (x[2] !== null) w[x[0]] = Math.round(x[1] / wsum * 100); });   /* pesi EFFETTIVI in % (somma 100): una componente non disponibile cede il suo peso alle altre in proporzione */
  var miss = {}; if (Pp === null) miss.P = 'servono almeno 3 elementi in comune'; if (T === null) miss.T = (A.k === 'tier' && B.k === 'tier') ? '' : 'solo per due Tier List';
  return { ok: true, score: Math.round(score * 100), O: O, P: Pp, T: T, common: common.length, union: uni, commonList: common, w: w, miss: miss, redistributed: parts.length < 3 };
}
function groupKey(p) { return p.p ? 'p:' + p.p : 't:' + normName(p.t); }
/* confronto per categoria (preset, altrimenti titolo normalizzato); media semplice delle categorie confrontabili; assenza di dati ≠ 0 % */
function compareAll(mineList, theirsList) {
  var by = {}; (theirsList || []).forEach(function (p) { by[groupKey(p)] = p; });
  var rows = (mineList || []).filter(function (m) { return by[groupKey(m)]; }).map(function (m) { var o = by[groupKey(m)], a = affinity(m, o); return { key: groupKey(m), title: m.t, theirTitle: o.t, a: a, mine: m, theirs: o }; });
  var okr = rows.filter(function (r) { return r.a.ok; }), avg = okr.length ? Math.round(okr.reduce(function (s, r) { return s + r.a.score; }, 0) / okr.length) : null;
  return { rows: rows, avg: avg, comparable: okr.length, notComparable: rows.length - okr.length, onlyMine: (mineList || []).filter(function (m) { return !by[groupKey(m)]; }).length };
}
function podium(p) { var U = unpack(p); return U && U.k === 'top' ? U.list.slice(0, 3) : []; }

/* ---------- Live Room a due (D2) ---------- */
function lrView(lr, uid, partner, now) {
  if (!lr || lr.st !== 'on') return { on: false };
  var live = function (u) { var p = lr.p && lr.p[u]; return !!p && now - (+p.ts || 0) < 90000; };
  return { on: true, fid: lr.fid, by: lr.by, since: lr.ts, me: live(uid), partner: !!partner && live(partner), both: live(uid) && !!partner && live(partner), emoji: partner && lr.p && lr.p[partner] ? lr.p[partner].e || '' : '' };
}

/* ---------- raccolte ---------- */
function colView(c, id) { var it = c && c.it ? Object.keys(c.it).filter(function (k) { return c.it[k] === true && isFid(k); }).sort() : []; return c ? { id: id, n: c.n, by: c.by, ts: c.ts, items: it } : null; }

/* ---------- archivio (storia derivata, nessun dato in più) ---------- */
function history(evs, duels, matchesList) {
  var h = [];
  (evs || []).forEach(function (v) { if (v.st === 'f' || v.st === 'x' || v.past) h.push({ k: 'ev', ts: v.d, id: v.id, t: v.t, st: v.st }); });
  (duels || []).forEach(function (v) { if (v.result) h.push({ k: 'duel', ts: v.ts, id: v.id, result: v.result }); });
  (matchesList || []).forEach(function (m) { h.push({ k: 'match', ts: m.since, id: m.fid }); });
  return h.sort(function (a, b) { return b.ts - a.ts; });
}

return { DAY: DAY, REMIND_MS: REMIND_MS, ops: ops, isFid: isFid, cut: cut, rid: rid, matches: matches, dueReminders: dueReminders, evView: evView, evOrder: evOrder, evIcs: evIcs, evDue: evDue,
  duelView: duelView, rtView: rtView, duelStats: duelStats, scoreOf: scoreOf, packRanking: packRanking, unpack: unpack, affinity: affinity, compareAll: compareAll, podium: podium, groupKey: groupKey, lrView: lrView, colView: colView, history: history };
});
