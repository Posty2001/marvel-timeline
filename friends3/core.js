/* TVA FRIENDS 3.0 — F1 — nucleo PURO (nessun DOM, nessuna rete). Testabile in Node: node tests/f1_core_test.mjs.
   Contiene: guardia di configurazione TEST (nessun fallback alla produzione), invito (token/hash), costruttori delle scritture
   Realtime Database (coincidono con quelle collaudate nella suite F0/F1), derivazione dello stato del Nexus,
   modello di visibilità della Tessera (DT7: 12 campi, consenso esplicito, default tutto privato). */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.tvaF3Core = factory(); })(typeof self !== 'undefined' ? self : this, function () {
'use strict';

/* ---------- progetto TEST: l'unico ammesso ---------- */
var TEST = Object.freeze({
  projectId: 'tva-friends-test',
  authDomain: 'tva-friends-test.firebaseapp.com',
  databaseURL: 'https://tva-friends-test-default-rtdb.europe-west1.firebasedatabase.app',
  appName: 'tva-friends3',
  hosts: Object.freeze(['tva-archives-test-1110.netlify.app', 'localhost', '127.0.0.1'])
});
var PROD_IDS = Object.freeze(['marvel-timeline-2d97d']);
var CFG_KEYS = ['apiKey', 'authDomain', 'databaseURL', 'projectId', 'appId', 'storageBucket', 'messagingSenderId'];

/* Lancia se la configurazione non è ESATTAMENTE quella del progetto TEST. Chiamata prima di ogni inizializzazione Firebase. */
function assertTestConfig(cfg) {
  var e = function (m) { var x = new Error('f3/config: ' + m); x.code = 'f3/config-non-test'; return x; };
  if (!cfg || typeof cfg !== 'object') throw e('assente');
  var all = JSON.stringify(cfg), i;
  for (i = 0; i < PROD_IDS.length; i++) if (all.indexOf(PROD_IDS[i]) >= 0) throw e('riferimento alla produzione');
  if (/measurementId|service_account|private_key|client_secret/.test(all)) throw e('campo non ammesso');
  for (var k in cfg) if (Object.prototype.hasOwnProperty.call(cfg, k) && CFG_KEYS.indexOf(k) < 0) throw e('campo non previsto ' + k);
  if (cfg.projectId !== TEST.projectId) throw e('projectId');
  if (cfg.authDomain !== TEST.authDomain) throw e('authDomain');
  if (cfg.databaseURL !== TEST.databaseURL) throw e('databaseURL');
  if (typeof cfg.apiKey !== 'string' || !/^AIza[0-9A-Za-z_-]{35}$/.test(cfg.apiKey)) throw e('apiKey');
  if (typeof cfg.appId !== 'string' || !/^1:\d+:web:[0-9a-f]+$/.test(cfg.appId)) throw e('appId');
  return true;
}
function hostAllowed(h) { return TEST.hosts.indexOf(String(h || '').toLowerCase()) >= 0; }

/* ---------- invito ---------- */
/* Il database non permette di LEGGERE invites/* (nessuna enumerazione): il codice trasporta quindi l'id del Nexus (12 car.)
   e il segreto monouso (12 car., 60 bit). Nel database finisce solo SHA-256(segreto). */
var ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';          /* Crockford base32: 32 simboli, 256 % 32 = 0 → nessun bias */
function chars(n, rnd) { var b = rnd(n), s = '', i; if (!b || b.length < n) throw new Error('f3/rng'); for (i = 0; i < n; i++) s += ALPHA.charAt(b[i] % 32); return s; }
/* R-001: epoca del canale = 12 caratteri Crockford (regola: [A-Za-z0-9]{8,24}) */
function newEp(rnd) { return chars(12, rnd); }
var EPR = (typeof globalThis !== 'undefined' ? globalThis : self); EPR.__tvaF3Ep = EPR.__tvaF3Ep || {};
var epoch = { set: function (pid, ep) { if (typeof ep === 'string' && /^[A-Za-z0-9]{8,24}$/.test(ep)) EPR.__tvaF3Ep[pid] = ep; else delete EPR.__tvaF3Ep[pid]; }, get: function (pid) { return EPR.__tvaF3Ep[pid] || ''; }, clear: function () { EPR.__tvaF3Ep = {}; } };
function newToken(rnd) { var p = chars(12, rnd), s = chars(12, rnd); return { pid: 'n' + p.toLowerCase(), secret: s, text: group(p + s) }; }
function tokenFor(pid, rnd) { var p = String(pid || '').slice(1).toUpperCase(), sec = chars(12, rnd); return { pid: pid, secret: sec, text: group(p + sec) }; }
function group(x) { return x.match(/.{1,4}/g).join('-'); }
function normToken(t) { return String(t || '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'); }
function parseToken(t) {
  var n = normToken(t); if (n.length !== 24) return null; var i;
  for (i = 0; i < 24; i++) if (ALPHA.indexOf(n.charAt(i)) < 0) return null;
  return { pid: 'n' + n.slice(0, 12).toLowerCase(), secret: n.slice(12) };
}
function hex(buf) { var u = new Uint8Array(buf), s = '', i; for (i = 0; i < u.length; i++) s += (u[i] < 16 ? '0' : '') + u[i].toString(16); return s; }
function hashSecret(secret, subtle) {
  return subtle.digest('SHA-256', new TextEncoder().encode('tva-nexus-invite:' + secret)).then(hex);
}
var DAY = 86400000, INVITE_MARGIN = 120000;                  /* exp ≤ now_server + 24 h: 2 minuti di margine contro la deriva dell'orologio */
function inviteExp(serverNow) { return serverNow + DAY - INVITE_MARGIN; }

/* ---------- scritture (percorso → valore); ogni mappa è una singola update() atomica ---------- */
function P(pid, s) { var G = typeof globalThis !== 'undefined' ? globalThis : self, e = (G.__tvaF3Ep || {})[pid]; return 'pairs/' + pid + '/' + (e && /^(chat|rx|read|cnt|archive|card|pm|pmi|ev|duel|rt|dsc|rk|lr|col)$/.test(String(s).split('/')[0]) ? 'c/' + e + '/' : '') + s; }   /* R-001: contenuti sotto l'epoca del canale (meta.ep); senza ep = percorso storico */
var ops = {
  createPair: function (uid, pid, now, ep) { var o = {}; o[P(pid, 'meta')] = { state: 'active', createdBy: uid, createdAt: now, rev: 1 }; if (ep) { o[P(pid, 'meta')].ep = ep; o[P(pid, 'eps/' + ep)] = true; } o[P(pid, 'members/' + uid)] = true; return o; },
  linkUserPair: function (uid, pid, now) { var o = {}; o['userPairs/' + uid + '/' + pid] = now; return o; },
  createInvite: function (uid, pid, h, exp) { var o = {}; o['invites/' + h] = { by: uid, pid: pid, exp: exp }; return o; },
  revokeInvite: function (h) { var o = {}; o['invites/' + h + '/revoked'] = true; return o; },
  join: function (uid, pid, h, ts) { var o = {}; o[P(pid, 'join/' + uid)] = { h: h, ts: ts }; return o; },
  confirm: function (pid, joinerUid, h) { var o = {}; o[P(pid, 'members/' + joinerUid)] = true; o['invites/' + h + '/used'] = joinerUid; o[P(pid, 'meta/partner')] = joinerUid; return o; },
  /* R-001: revoca / riattivazione / primo blocco ruotano l'epoca del canale (meta.ep) nella STESSA scrittura atomica; senza `ep` = comportamento F3 (regole non aggiornate) */
  close: function (pid, rev, ep) { var o = {}; o[P(pid, 'meta/state')] = 'closed'; o[P(pid, 'meta/rev')] = rev + 1; if (ep) { o[P(pid, 'meta/ep')] = ep; o[P(pid, 'eps/' + ep)] = true; } return o; },
  consent: function (pid, uid, rev) { var o = {}; o[P(pid, 'reactivate/' + uid)] = rev; return o; },
  withdraw: function (pid, uid) { var o = {}; o[P(pid, 'reactivate/' + uid)] = null; return o; },
  reopen: function (pid, rev, ep) { var o = {}; o[P(pid, 'meta/state')] = 'active'; o[P(pid, 'meta/rev')] = rev + 1; if (ep) { o[P(pid, 'meta/ep')] = ep; o[P(pid, 'eps/' + ep)] = true; } return o; },
  block: function (pid, uid, rot) { var o = {}; o[P(pid, 'block/' + uid)] = true; if (rot && rot.ep) { o[P(pid, 'meta/ep')] = rot.ep; o[P(pid, 'eps/' + rot.ep)] = true; o[P(pid, 'meta/rev')] = (rot.rev | 0) + 1; } return o; },   /* rot = { ep, rev }: obbligatoria se è il PRIMO blocco */
  unblock: function (pid, uid) { var o = {}; o[P(pid, 'block/' + uid)] = null; return o; },
  /* F3 — F2-01: annulla un Nexus SENZA partner (una sola scrittura atomica); `o`: joins = uid delle richieste da rimuovere, card = true se esiste la card, h = hash dell'invito ancora valido */
  cancelPair: function (uid, pid, o) { o = o || {}; var m = {}; m[P(pid, 'meta')] = null; m[P(pid, 'members/' + uid)] = null; m['userPairs/' + uid + '/' + pid] = null;
    (o.joins || []).forEach(function (j) { m[P(pid, 'join/' + j)] = null; }); if (o.card) m[P(pid, 'card/' + uid)] = null; if (o.h) m['invites/' + o.h + '/revoked'] = true; return m; },
  dropJoin: function (pid, uid) { var o = {}; o[P(pid, 'join/' + uid)] = null; return o; },
  card: function (pid, uid, card) { var o = {}; o[P(pid, 'card/' + uid)] = card; return o; }
};

/* ---------- stato del Nexus (puro) ----------
   snap: { uid, meta, members, join, reactivate, block, cards } — tutti opzionali (null = non leggibile / assente). */
function nexusView(snap) {
  var s = snap || {}, uid = s.uid, meta = s.meta;
  if (!meta || typeof meta !== 'object') return { kind: 'none' };
    var partner = uid === meta.createdBy ? (meta.partner || '') : (meta.partner ? meta.createdBy : '');   /* l'altro membro: il creatore vede `partner`, il partner vede `createdBy` */
  var block = s.block && typeof s.block === 'object' ? s.block : {};
  var blockedByMe = block[uid] === true, blockedByPartner = !!partner && block[partner] === true;
  var rc = s.reactivate && typeof s.reactivate === 'object' ? s.reactivate : {};
  var iAmCreator = meta.createdBy === uid;
  var v = { kind: meta.state === 'closed' ? 'closed' : (partner ? 'active' : 'solo'), rev: meta.rev | 0, partner: partner, iAmCreator: iAmCreator, blockedByMe: blockedByMe, blockedByPartner: blockedByPartner, pending: [] };
  if (v.kind === 'solo' && s.join && typeof s.join === 'object') {
    v.pending = Object.keys(s.join).filter(function (k) { return k !== uid && s.join[k] && typeof s.join[k].h === 'string'; }).map(function (k) { return { uid: k, h: s.join[k].h, ts: +s.join[k].ts || 0 }; }).sort(function (a, b) { return a.ts - b.ts; });
  }
  if (v.kind === 'closed') {
    v.myConsent = rc[uid] === v.rev; v.partnerConsent = !!partner && rc[partner] === v.rev;
    v.canConsent = !blockedByMe && !blockedByPartner;
    v.canReopen = v.myConsent && v.partnerConsent && v.canConsent && !!partner;
  }
  return v;
}

/* ---------- visibilità della Tessera (DT7) ---------- */
/* Ogni campo: id, etichetta, chiavi della card cloud, fonte (come ricavarlo da `src`). `avail:false` = nessun accesso in sola lettura
   ai dati della Tessera da parte di Friends: dichiarato, mai simulato. */
var FIELDS = Object.freeze([
  { id: 'varid', label: 'Codice VAR-ID', keys: ['tid'], pick: function (s) { return s.tid ? { tid: s.tid } : null; } },
  { id: 'motto', label: 'Motto', keys: ['mo'], pick: function (s) { return s.motto ? { mo: cut(s.motto, 80) } : null; } },
  { id: 'xp', label: 'XP totali', keys: ['xp'], pick: function (s) { return isNum(s.xp) ? { xp: Math.max(0, Math.min(1e9, Math.floor(s.xp))) } : null; }, avail: 'xp' },
  { id: 'titolo', label: 'Titolo equipaggiato', keys: ['ti'], pick: function (s) { return s.titolo ? { ti: cut(s.titolo, 60) } : null; } },
  { id: 'emblemi', label: 'Emblemi e cornice', keys: ['em'], pick: function (s) { return s.emblema ? { em: cut(s.emblema, 120) } : null; } },
  { id: 'livello', label: 'Livello e rango', keys: ['lv', 'rk'], pick: function (s) { var o = {}; if (isNum(s.livello)) o.lv = Math.max(0, Math.min(999, Math.floor(s.livello))); if (s.rango) o.rk = cut(s.rango, 40); return Object.keys(o).length ? o : null; } },
  { id: 'sigilli', label: 'Sigilli e specializzazione', keys: ['se'], pick: function (s) { return s.sigilli ? { se: cut(s.sigilli, 160) } : null; }, avail: 'sigilli' },
  { id: 'vetrina', label: 'Vetrina (6 slot)', keys: ['ve'], pick: function (s) { return s.vetrina ? { ve: cut(s.vetrina, 300) } : null; }, avail: 'vetrina' },
  { id: 'badge', label: 'Badge e trofei', keys: ['bd'], pick: function (s) { return s.badge ? { bd: cut(s.badge, 300) } : null; }, avail: 'badge' },
  { id: 'estetica', label: 'Personalizzazioni estetiche', keys: ['pe'], pick: function (s) { return s.estetica ? { pe: cut(s.estetica, 200) } : null; }, avail: 'estetica' },
  { id: 'origine', label: 'Universo e origine', keys: ['or'], pick: function (s) { return s.origine ? { or: cut(s.origine, 120) } : null; } },
  { id: 'preferenze', label: 'Preferenze Marvel', keys: ['pf'], pick: function (s) { return s.preferenze ? { pf: cut(s.preferenze, 200) } : null; } }
]);
function isNum(x) { return typeof x === 'number' && isFinite(x); }
function cut(s, n) { s = String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').trim(); return s.length > n ? s.slice(0, n) : s; }
function fieldIds() { return FIELDS.map(function (f) { return f.id; }); }

/* F1.1 — converte il contratto di lettura della Tessera (window.tvaTesseraPublic.read()) in valori `src` + disponibilità. Pura, senza accesso a dati locali.
   Stati del contratto: 'ok' | 'privato' (categoria non visibile in Tessera: il valore non c'è) | 'nd' (fonte non ancora pronta → «non disponibile»). */
function fromPublic(pub) {
  var o = { vals: {}, avail: {} }; if (!pub || typeof pub !== 'object' || !pub.stati) return o;
  ['xp', 'sigilli', 'vetrina', 'badge', 'estetica'].forEach(function (k) { o.avail[k] = pub.stati[k] === 'ok' || pub.stati[k] === 'privato'; });
  if (pub.xp && isNum(pub.xp.totale)) o.vals.xp = pub.xp.totale;
  if (pub.sigilli) { var g = pub.sigilli, sp = (g.spec || []).filter(function (s) { return s && s.nome; }).map(function (s) { return cut(s.nome, 30) + ' ' + Math.max(1, Math.min(3, s.got | 0)) + '/3'; });
    o.vals.sigilli = ['Stagioni concluse ' + (g.stagioni | 0), (g.sigilli | 0) + ' sigilli'].concat(sp.length ? [sp.join(', ')] : []).join(' · '); }
  if (pub.vetrina && pub.vetrina.length) o.vals.vetrina = pub.vetrina.map(function (x) { return cut(x.nome, 30); }).filter(Boolean).join(' · ');
  if (pub.badge) o.vals.badge = (pub.badge.ottenuti | 0) + (isNum(pub.badge.totali) ? '/' + (pub.badge.totali | 0) : '') + (pub.badge.lista && pub.badge.lista.length ? ' · ' + pub.badge.lista.map(function (n) { return cut(n, 30); }).join(', ') : '');
  if (pub.estetica) { var e = pub.estetica, r = [['Tema', e.tema], ['Cornice', e.cornice], ['Effetto', e.effetto], ['Sfondo', e.sfondo]].filter(function (x) { return x[1]; }).map(function (x) { return x[0] + ' ' + cut(x[1], 30); }); if (r.length) o.vals.estetica = r.join(' · '); }
  return o;
}
/* consenso locale: { minimal: bool, fields: {id:true}, rev } — default: nulla condiviso. Solo id noti, solo `true`. */
function sanitizeConsent(c) {
  var o = { minimal: false, fields: {}, rev: 0 }; if (!c || typeof c !== 'object') return o;
  o.minimal = c.minimal === true; o.rev = Math.max(0, Math.min(1e9, (c.rev | 0)));
  var ids = fieldIds(); if (c.fields && typeof c.fields === 'object') ids.forEach(function (id) { if (c.fields[id] === true) o.fields[id] = true; });
  if (!o.minimal) o.fields = {};                                   /* nessun campo senza il consenso all'identità minima */
  return o;
}
/* Tessera = fonte unica. `src` = valori disponibili (già filtrati dalla privacy della Tessera dall'adattatore); `avail` = quali fonti esistono. */
function buildCard(src, consent, rev) {
  var c = sanitizeConsent(consent); if (!c.minimal || !src) return null;
  var name = cut(src.nome, 20); if (!name) return null;
  var card = { n: name, av: cut(src.avatar || 'variante', 60), rev: Math.max(1, rev | 0 || 1) };
  FIELDS.forEach(function (f) { if (!c.fields[f.id]) return; var r = f.pick(src); if (r) for (var k in r) if (Object.prototype.hasOwnProperty.call(r, k)) card[k] = r[k]; });
  return card;
}
/* stato di ogni campo per l'interfaccia: disponibile / non condivisibile (privato in Tessera) / non ancora disponibile */
function fieldStates(src, consent, avail) {
  var c = sanitizeConsent(consent), a = avail || {};
  return FIELDS.map(function (f) {
    var has = src ? f.pick(src) : null, st = 'ok';
    if (f.avail && a[f.avail] !== true) st = 'nodata'; else if (!has) st = 'private';
    return { id: f.id, label: f.label, state: st, on: !!c.fields[f.id] && c.minimal && st === 'ok' };
  });
}

/* ---------- messaggi d'errore (nessun dettaglio tecnico crudo all'utente) ---------- */
function errText(e) {
  var c = e && e.code ? String(e.code) : '';
  var T = {
    'auth/email-already-in-use': 'Esiste già un account con questa e-mail. Accedi, oppure recupera la password.',
    'auth/invalid-email': 'L’indirizzo e-mail non è valido.',
    'auth/weak-password': 'La password è troppo debole: usa almeno 8 caratteri.',
    'auth/user-not-found': 'E-mail o password non corretti.', 'auth/wrong-password': 'E-mail o password non corretti.', 'auth/invalid-credential': 'E-mail o password non corretti.', 'auth/invalid-login-credentials': 'E-mail o password non corretti.',
    'auth/too-many-requests': 'Troppi tentativi. Attendi qualche minuto e riprova.',
    'auth/network-request-failed': 'Connessione assente o instabile. Nulla è stato modificato.',
    'auth/user-disabled': 'Questo account è stato disattivato.',
    'auth/requires-recent-login': 'Per sicurezza esegui di nuovo l’accesso e riprova.',
    'f3/config-non-test': 'Configurazione Friends non valida: servizio disattivato per sicurezza.',
    'f3/offline': 'Sei offline. Nulla è stato modificato.',
    'f3/token': 'Il codice invito non è valido. Controlla di averlo copiato per intero.',
    'f3/rules-old': 'Il database TEST ha negato l’accesso a questa parte (permesso negato). Può dipendere da uno stato cambiato (legame riattivato, richiesta ritirata, accesso non verificato) oppure da regole non allineate alla revisione corrente: nulla è stato modificato e, se è un errore temporaneo, riprovo da solo.',
    'f3/cancel-denied': 'Il server non ha accettato l’operazione. Può darsi che una seconda persona sia appena entrata nel Nexus (in tal caso non si può più annullare: usa «Esci dal Nexus») oppure che il database abbia negato l’operazione per un altro stato cambiato (permesso negato). Nulla è stato modificato.'
  };
  if (T[c]) return T[c];
  if (c.indexOf('PERMISSION_DENIED') >= 0 || c.indexOf('permission') >= 0) return 'Operazione non consentita (invito scaduto, già usato o non valido, oppure legame non attivo). Nulla è stato modificato.';
  if (c.indexOf('network') >= 0 || c.indexOf('unavailable') >= 0 || c.indexOf('disconnected') >= 0) return 'Connessione assente o instabile. Nulla è stato modificato.';
  return 'Operazione non riuscita. Nulla è stato modificato.';
}

var EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
function checkCreds(email, pw, strict) {
  if (!EMAIL_RE.test(String(email || '').trim()) || String(email).length > 254) return { ok: false, why: 'email' };
  if (strict && (typeof pw !== 'string' || pw.length < 8 || pw.length > 128)) return { ok: false, why: 'password' };
  if (!strict && (typeof pw !== 'string' || !pw)) return { ok: false, why: 'password' };
  return { ok: true };
}

return { TEST: TEST, PROD_IDS: PROD_IDS, assertTestConfig: assertTestConfig, hostAllowed: hostAllowed,
  path: P, newEp: newEp, epoch: epoch, newToken: newToken, tokenFor: tokenFor, parseToken: parseToken, normToken: normToken, hashSecret: hashSecret, inviteExp: inviteExp, DAY: DAY,
  ops: ops, nexusView: nexusView, FIELDS: FIELDS, fieldIds: fieldIds, sanitizeConsent: sanitizeConsent, buildCard: buildCard, fieldStates: fieldStates, fromPublic: fromPublic,
  errText: errText, checkCreds: checkCreds, cut: cut };
});
