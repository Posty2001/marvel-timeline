/* TVA FRIENDS 3.0 — F1 — rete: Firebase Authentication + Realtime Database SOLO sul progetto TEST (app con nome dedicato).
   - Non usa mai l'app predefinita di Firebase (quella dell'account di produzione) né la sua configurazione.
   - Configurazione pubblica letta da friends3/config.json e validata da tvaF3Core.assertTestConfig prima di ogni inizializzazione.
   - SDK: se la pagina ha già l'SDK 10.13.0 (stessa versione) lo riusa; altrimenti carica la copia LOCALE con controllo SRI (DT8).
   - Nessun Analytics, nessun Firestore, nessuno Storage, nessuna Function. */
(function (W) {
'use strict';
var C = W.tvaF3Core, D = W.document;
var SDK_V = '10.13.0', VENDOR = 'friends3/vendor/firebase/' + SDK_V + '/';
var app = null, auth = null, db = null, readyP = null, connected = null, offset = 0, listeners = [];
var STATE = { sdk: 'idle', online: true, connected: null };
function emit(n, d) { try { W.dispatchEvent(new CustomEvent(n, { detail: d || {} })); } catch (e) {} }
function err(code, msg) { var e = new Error(msg || code); e.code = code; return e; }

function script(src, integrity) {
  return new Promise(function (res, rej) {
    var s = D.createElement('script'); s.src = src; s.async = false; s.referrerPolicy = 'no-referrer';
    if (integrity) { s.integrity = integrity; s.crossOrigin = 'anonymous'; }
    s.onload = res; s.onerror = function () { rej(err('f3/sdk-blocked')); }; D.head.appendChild(s);
  });
}
function haveSdk() { var f = W.firebase; return !!(f && f.initializeApp && f.auth && f.database); }
function ensureSdk() {
  if (haveSdk()) { if (W.firebase.SDK_VERSION !== SDK_V) return Promise.reject(err('f3/sdk-version')); STATE.sdk = 'shared'; return Promise.resolve(); }
  if (W.firebase) return Promise.reject(err('f3/sdk-partial'));                      /* mai sovrascrivere un SDK parziale già presente */
  return fetch(VENDOR + 'PROVENANCE.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw err('f3/sdk-blocked'); return r.json(); }).then(function (p) {
    var f = ['firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-database-compat.js'], i = Promise.resolve();
    f.forEach(function (n) { i = i.then(function () { if (!p.files || !p.files[n]) throw err('f3/sdk-prov'); return script(VENDOR + n, p.files[n]); }); });
    return i;
  }).then(function () { if (!haveSdk() || W.firebase.SDK_VERSION !== SDK_V) throw err('f3/sdk-version'); STATE.sdk = 'local'; });
}

function init() {
  if (readyP) return readyP;
  readyP = fetch('friends3/config.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw err('f3/config-non-test'); return r.json(); }).then(function (cfg) {
    C.assertTestConfig(cfg);                                                           /* nessun fallback: se non è il TEST, non si parte */
    return ensureSdk().then(function () {
      var F = W.firebase, ex = null; (F.apps || []).forEach(function (a) { if (a.name === C.TEST.appName) ex = a; });
      app = ex || F.initializeApp(cfg, C.TEST.appName);
      if (!app.options || app.options.projectId !== C.TEST.projectId || app.name !== C.TEST.appName) throw err('f3/config-non-test');
      auth = app.auth(); db = app.database();
      try { auth.setPersistence(F.auth.Auth.Persistence.LOCAL); } catch (e) {}
      try { auth.languageCode = 'it'; } catch (e) {}
      db.ref('.info/connected').on('value', function (s) { connected = s.val() === true; STATE.connected = connected; emit('tva-f3-conn', { connected: connected }); });
      db.ref('.info/serverTimeOffset').on('value', function (s) { offset = +s.val() || 0; });
    });
  }).catch(function (e) { readyP = null; throw e; });
  return readyP;
}
function must() { if (!app) throw err('f3/not-ready'); }
function serverNow() { return Date.now() + offset; }
function online() { return (typeof navigator === 'undefined' || navigator.onLine !== false) && connected !== false; }
function needOnline() { if (!online()) throw err('f3/offline'); }
function withTimeout(p, ms) { return new Promise(function (res, rej) { var t = setTimeout(function () { rej(err('f3/timeout')); }, ms || 15000); p.then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); }); }); }
function R(path) { must(); return db.ref(path); }
function upd(map) { try { needOnline(); return withTimeout(db.ref().update(map)); } catch (e) { return Promise.reject(e); } }      /* F4-01: mai eccezioni sincrone */
function setv(path, v) { try { needOnline(); return withTimeout(db.ref(path).set(v)); } catch (e) { return Promise.reject(e); } }
function rnd(n) { var b = new Uint8Array(n); W.crypto.getRandomValues(b); return b; }

/* ---------- account (D9) ---------- */
var A = {
  user: function () { return auth ? auth.currentUser : null; },
  onChange: function (cb) { must(); return auth.onAuthStateChanged(function (u) { cb(u ? { uid: u.uid, email: u.email, verified: u.emailVerified === true } : null); }); },
  register: function (email, pw) {
    var ck = C.checkCreds(email, pw, true); if (!ck.ok) return Promise.reject(err('auth/' + (ck.why === 'email' ? 'invalid-email' : 'weak-password')));
    needOnline(); return auth.createUserWithEmailAndPassword(String(email).trim(), pw).then(function (c) { return c.user.sendEmailVerification().then(function () { return c.user; }, function () { return c.user; }); });
  },
  login: function (email, pw) { var ck = C.checkCreds(email, pw, false); if (!ck.ok) return Promise.reject(err('auth/invalid-email')); needOnline(); return auth.signInWithEmailAndPassword(String(email).trim(), pw); },
  logout: function () { stopAll(); return auth.signOut(); },
  resend: function () { var u = auth.currentUser; if (!u) return Promise.reject(err('auth/user-not-found')); needOnline(); return u.sendEmailVerification(); },
  /* dopo la verifica il token va rinnovato: le regole leggono auth.token.email_verified */
  refreshVerified: function () { var u = auth.currentUser; if (!u) return Promise.resolve(false); needOnline(); return u.reload().then(function () { return u.getIdToken(true); }).then(function () { return u.emailVerified === true; }); },
  reset: function (email) { var ck = C.checkCreds(email, 'x', false); if (!ck.ok) return Promise.reject(err('auth/invalid-email')); needOnline(); return auth.sendPasswordResetEmail(String(email).trim()); }
};

/* ---------- Nexus ---------- */
function stopAll() { listeners.forEach(function (f) { try { f(); } catch (e) {} }); listeners = []; }
/* F4-01: l'SDK CANCELLA un ascoltatore rifiutato dal server (token non ancora aggiornato, legame in transizione) e non lo riattacca mai: prima di F4 il dato restava `null`
   per sempre («In attesa della sua Tessera»). `on` riaggancia da solo con attesa crescente (1,5 s … 60 s) finché non viene chiamato `off`; l'errore è comunque notificato a ogni rifiuto
   (i dati non più autorizzati vengono azzerati dal chiamante: nessuna lettura non autorizzata resta in memoria). */
var RE_DELAYS = [1500, 4000, 10000, 30000, 60000];
function on(ref, cb, ecb) {
  var h = null, dead = false, tm = 0, n = 0;
  function att() {
    if (dead) return;
    function retry() { if (!dead) { clearTimeout(tm); tm = setTimeout(att, RE_DELAYS[Math.min(n++, RE_DELAYS.length - 1)]); } }
    try { h = ref.on('value', function (s) { n = 0; cb(s); }, function (e) { h = null; try { if (ecb) ecb(e); } catch (x) {} retry(); }); } catch (e) { retry(); }
  }
  att();
  var off = function () { dead = true; clearTimeout(tm); var i = listeners.indexOf(off); if (i >= 0) listeners.splice(i, 1); try { if (h) ref.off('value', h); } catch (e) {} };
  listeners.push(off); return off;
}

var N = {
  /* elenco dei Nexus dell'utente (più recente per primo) */
  watchPairs: function (uid, cb) { return on(R('userPairs/' + uid), function (s) { var v = s.val() || {}; cb(Object.keys(v).map(function (k) { return { pid: k, ts: +v[k] || 0 }; }).sort(function (a, b) { return b.ts - a.ts; })); }, function (e) { cb(null, e); }); },
  /* stato completo di un Nexus; `errors` dice quali parti non sono leggibili (es. regole non aggiornate) */
  watchNexus: function (pid, uid, cb) {
    var S = { uid: uid, meta: null, members: null, join: null, reactivate: null, block: null, cards: {}, errors: {} }, offs = [], t = 0, cardsOff = null, lastEp = null;
    function push() { clearTimeout(t); t = setTimeout(function () { cb(JSON.parse(JSON.stringify(S))); }, 30); }
    function watch(key, path, store) { offs.push(on(R('pairs/' + pid + '/' + path), function (s) { store(s.val()); delete S.errors[key]; push(); }, function (e) { S.errors[key] = (e && e.code) || 'error'; store(null); push(); })); }
    watch('meta', 'meta', function (v) { S.meta = v; var ep = v && typeof v.ep === 'string' ? v.ep : ''; if (C.epoch.get(pid) !== ep) { if (lastEp !== null || C.epoch.get(pid) !== '') HIST.note(pid, C.epoch.get(pid)); C.epoch.set(pid, ep); attachCards(); if (ep !== lastEp) { lastEp = ep; try { W.dispatchEvent(new W.CustomEvent('tva-f3-epoch', { detail: { pid: pid, ep: ep } })); } catch (e) {} } } });
    watch('members', 'members', function (v) { S.members = v; });
    watch('reactivate', 'reactivate', function (v) { S.reactivate = v; });
    watch('block', 'block', function (v) { S.block = v; });
    watch('join', 'join', function (v) { S.join = v; });                               /* elenco leggibile solo dai membri con le regole F1 */
    /* R-001: le card vivono nell'epoca corrente del canale; si riagganciano quando l'epoca ruota (un ascoltatore sul canale vecchio non riceve più nulla) */
    function attachCards() { if (cardsOff) { cardsOff(); var i = offs.indexOf(cardsOff); if (i >= 0) offs.splice(i, 1); cardsOff = null; } S.cards = {}; cardsOff = on(R(C.path(pid, 'card')), function (s) { S.cards = s.val() || {}; delete S.errors.cards; push(); }, function (e) { S.errors.cards = (e && e.code) || 'error'; S.cards = {}; push(); }); offs.push(cardsOff); }
    attachCards();
    return function () { clearTimeout(t); offs.forEach(function (o) { o(); }); };
  },
  create: function (uid) {
    var now = serverNow(), pid = C.newToken(rnd).pid;
    var ep0 = C.newEp(rnd); C.epoch.set(pid, ep0);
    return upd(C.ops.createPair(uid, pid, now, ep0)).then(function () { return upd(C.ops.linkUserPair(uid, pid, now)); }).then(function () { return pid; });
  },
  invite: function (uid, pid) {
    var tk = C.tokenFor(pid, rnd), now = serverNow(), exp = C.inviteExp(now);
    return C.hashSecret(tk.secret, W.crypto.subtle).then(function (h) { return upd(C.ops.createInvite(uid, pid, h, exp)).then(function () { return { text: tk.text, h: h, exp: exp, pid: pid }; }); });
  },
  revoke: function (h) { return upd(C.ops.revokeInvite(h)); },
  accept: function (uid, text) {
    var p = C.parseToken(text); if (!p) return Promise.reject(err('f3/token'));
    return C.hashSecret(p.secret, W.crypto.subtle).then(function (h) { var ts = serverNow(); return upd(C.ops.join(uid, p.pid, h, ts)).then(function () { return { pid: p.pid, h: h, ts: ts }; }); });
  },
  /* l'invitato scopre la conferma provando a leggere meta: negato finché non è membro */
  probeMember: function (pid) { return R('pairs/' + pid + '/meta').once('value').then(function (s) { return s.val() ? true : false; }, function () { return false; }); },
  /* F3 — F2-01: annulla il Nexus senza partner / ritira o rifiuta una richiesta. Le regole F3 lo ammettono solo se attivo e senza partner. */
  cancel: function (uid, pid, o) { return upd(C.ops.cancelPair(uid, pid, o)); },
  dropJoin: function (pid, uid) { return upd(C.ops.dropJoin(pid, uid)); },
  /* elenco FRESCO delle richieste di ingresso (il creatore le legge): serve a riprovare l'annullamento se ne è arrivata una nel frattempo */
  joinList: function (pid) { return R('pairs/' + pid + '/join').once('value').then(function (s) { var v = s.val(); return v && typeof v === 'object' ? Object.keys(v) : []; }); },
  /* l'invitato legge SOLO la propria richiesta (permesso dalle regole): {exists} se letta, {err} se non raggiungibile — mai interpretare un errore come «annullata» */
  probeJoin: function (pid, uid) { return R('pairs/' + pid + '/join/' + uid).once('value').then(function (s) { return { exists: s.exists() }; }, function () { return { err: true }; }); },
  linkUserPair: function (uid, pid) { return upd(C.ops.linkUserPair(uid, pid, serverNow())); },
  confirm: function (pid, joiner, h) { return upd(C.ops.confirm(pid, joiner, h)); },
  close: function (pid, rev) { return upd(C.ops.close(pid, rev, C.newEp(rnd))); },                                  /* R-001: la revoca ruota l'epoca nella stessa scrittura */
  consent: function (pid, uid, rev) { return upd(C.ops.consent(pid, uid, rev)); },
  withdraw: function (pid, uid) { return upd(C.ops.withdraw(pid, uid)); },
  reopen: function (pid, rev) { return upd(C.ops.reopen(pid, rev, C.newEp(rnd))); },                               /* R-001: la riattivazione (doppio consenso) apre una NUOVA epoca */
  block: function (pid, uid) {   /* R-001: il PRIMO blocco ruota l'epoca; i successivi no (il canale è già chiuso) */
    return Promise.all([R('pairs/' + pid + '/meta').once('value'), R('pairs/' + pid + '/block').once('value')]).then(function (r) { var m = r[0].val() || {}, has = r[1].exists(); return upd(C.ops.block(pid, uid, has ? null : { ep: C.newEp(rnd), rev: m.rev | 0 })); }); },
  unblock: function (pid, uid) { return upd(C.ops.unblock(pid, uid)); },
  publishCard: function (pid, uid, card) { return upd(C.ops.card(pid, uid, card)); },
  removeCard: function (pid, uid) { return upd(C.ops.card(pid, uid, null)); }
};

/* ---------- Chat privata e archiviazione (F2) ----------
   Tutte le scritture passano da tvaF3Chat.ops (le stesse collaudate sulle regole F2). Nessuna copia locale persistente dei messaggi del partner:
   i dati vivono in memoria finché il legame è accessibile (nessun accesso a dati revocati tramite cache). */

function pth(pid, s) { return C.path(pid, s); }   /* R-001: epoca del canale */
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var CHAT = {
  /* ascolta gli ultimi `limit` messaggi + reazioni + letture + contatore + proposta di archiviazione. cb(stato) dopo ~40 ms di accorpamento */
  watch: function (pid, uid, limit, cb) {
    var S = { msgs: {}, rx: {}, read: {}, cnt: { active: 0, last: '' }, pending: null, errors: {}, hasMore: false, limit: limit, ready: false }, offs = [], t = 0, lim = limit, q = null, got = false, dead = false;
    function push() { if (dead) return; clearTimeout(t); t = setTimeout(function () { if (!dead) cb(S); }, 40); }
    function upsert(k, v) { var m = W.tvaF3Chat.normMsg(k, v); if (m) S.msgs[k] = m; }
    function attach() {
      if (q) { try { q.off(); } catch (e) {} } S.msgs = {}; got = false;
      q = R(pth(pid, 'chat')).orderByChild('ts').limitToLast(lim);
      q.on('child_added', function (x) { upsert(x.key, x.val()); push(); }, function (e) { S.errors.chat = (e && e.code) || 'error'; push(); });
      q.on('child_changed', function (x) { upsert(x.key, x.val()); push(); });
      q.on('child_removed', function (x) { delete S.msgs[x.key]; push(); });
      q.once('value', function () { got = true; S.ready = true; S.hasMore = Object.keys(S.msgs).length >= lim && S.cnt.active > lim; push(); }, function (e) { S.errors.chat = (e && e.code) || 'error'; S.ready = true; push(); });
    }
    attach(); offs.push(function () { try { q.off(); } catch (e) {} });
    function watch(key, path, store) { offs.push(on(R(pth(pid, path)), function (x) { store(x.val()); delete S.errors[key]; if (key === 'cnt') S.hasMore = got && Object.keys(S.msgs).length >= lim && S.cnt.active > Object.keys(S.msgs).length; push(); }, function (e) { S.errors[key] = (e && e.code) || 'error'; store(null); push(); })); }
    watch('rx', 'rx', function (v) { S.rx = v || {}; });
    watch('read', 'read', function (v) { S.read = v || {}; });
    watch('cnt', 'cnt', function (v) { S.cnt = v && typeof v === 'object' ? { active: +v.active || 0, last: v.last || '' } : { active: 0, last: '' }; });
    watch('pending', 'archive/pending', function (v) { S.pending = v || null; });
    return { loadOlder: function (n) { lim += Math.max(W.tvaF3Chat.PAGE, n | 0); S.limit = lim; attach(); }, stop: function () { dead = true; clearTimeout(t); offs.forEach(function (o) { o(); }); } };
  },
  exists: function (pid, mid) { return R(pth(pid, 'chat/' + mid + '/ts')).once('value').then(function (s) { return s.exists(); }); },
  /* invio idempotente: il messaggio ha un id scelto dal client; se esiste già non si reinvia (nessun doppione dopo un esito incerto).
     In caso di contesa sul contatore (due invii simultanei) si rilegge e si riprova, senza mai perdere il messaggio. */
  send: function (pid, uid, it) {
    needOnline(); var tries = 0;
    function attempt() {
      return CHAT.exists(pid, it.mid).then(function (ex) {
        if (ex) return { dup: true };
        return R(pth(pid, 'cnt/active')).once('value').then(function (c) {
          var prev = +c.val() || 0; if (prev >= W.tvaF3Chat.LIMIT) throw err('f3/chat-full');
          return withTimeout(db.ref().update(W.tvaF3Chat.ops.send(pid, uid, it.mid, it.t, serverNow(), prev, it.reply || null))).then(function () { return { ok: true }; });
        });
      }).catch(function (e) {
        var code = (e && e.code) || ''; if (code === 'f3/chat-full') throw e;
        if (/PERMISSION_DENIED|permission/i.test(code) && ++tries < 6) return sleep(120 + Math.random() * 380 * tries).then(function () { return CHAT.exists(pid, it.mid); }).then(function (ex) { if (ex) return { dup: true }; return attempt(); });
        throw e;
      });
    }
    return attempt();
  },
  edit: function (pid, mid, text) { return upd(W.tvaF3Chat.ops.edit(pid, mid, text, serverNow())); },
  remove: function (pid, mid) { return upd(W.tvaF3Chat.ops.tombstone(pid, mid, serverNow())); },
  react: function (pid, mid, uid, kind) { return upd(W.tvaF3Chat.ops.react(pid, mid, uid, kind)); },
  markRead: function (pid, uid, ts) { return upd(W.tvaF3Chat.ops.read(pid, uid, Math.min(ts, serverNow() + 1000))); },
  /* ---- archiviazione ---- */
  /* legge dal server l'INTERO intervallo da archiviare (non dalla finestra in memoria): l'impronta si calcola sempre sul dato vivo */
  readRange: function (pid, upTo) { needOnline(); return R(pth(pid, 'chat')).orderByChild('ts').endAt(upTo).once('value').then(function (s) { var out = []; s.forEach(function (x) { var m = W.tvaF3Chat.normMsg(x.key, x.val()); if (m) out.push(m); }); return out; }); },
  readOldest: function (pid, n) { needOnline(); return R(pth(pid, 'chat')).orderByChild('ts').limitToFirst(n).once('value').then(function (s) { var out = []; s.forEach(function (x) { var m = W.tvaF3Chat.normMsg(x.key, x.val()); if (m) out.push(m); }); return out; }); },
  propose: function (pid, uid, upTo, n, hash) { return upd(W.tvaF3Chat.ops.archPropose(pid, uid, upTo, n, hash)); },
  ack: function (pid, uid, hash) { return upd(W.tvaF3Chat.ops.archAck(pid, uid, hash)); },
  cancel: function (pid) { return upd(W.tvaF3Chat.ops.archClose(pid)); },
  /* rimozione controllata di una serie di messaggi (già confermata da entrambi): un messaggio alla volta, contatori accoppiati; in caso di contesa
     (l'altra persona sta scrivendo) si rileggono i contatori e si riprova; un messaggio già sparito viene saltato. Riprendibile: si richiama con i messaggi rimasti. */
  archiveRun: function (pid, mids, onProg, stopFn) {
    needOnline(); var i = 0, done = 0, tries = 0, act = 0, rem = 0;
    return Promise.all([R(pth(pid, 'cnt/active')).once('value'), R(pth(pid, 'archive/pending/removed')).once('value')]).then(function (v) {
      act = +v[0].val() || 0; rem = +v[1].val() || 0;
      function step() {
        if (stopFn && stopFn()) return { stopped: true, done: done }; if (i >= mids.length) return { done: done };
        var mid = mids[i];
        return withTimeout(db.ref().update(W.tvaF3Chat.ops.archRemoveOne(pid, mid, act, rem))).then(function () { act--; rem++; i++; done++; tries = 0; if (onProg) onProg(done); return step(); }, function (e) {
          var code = (e && e.code) || ''; if (!/PERMISSION_DENIED|permission/i.test(code) || ++tries > 6) throw e;
          return sleep(100 + Math.random() * 300 * tries).then(function () { return Promise.all([R(pth(pid, 'chat/' + mid + '/ts')).once('value'), R(pth(pid, 'cnt/active')).once('value'), R(pth(pid, 'archive/pending/removed')).once('value')]); }).then(function (w) {
            if (!w[0].exists()) { i++; tries = 0; return step(); } act = +w[1].val() || 0; rem = +w[2].val() || 0; return step();
          });
        });
      }
      return step();
    });
  }
};

/* ---------- Attività condivise (F3) ----------
   Le scritture passano da tvaF3Act.ops (le stesse collaudate sulle regole F3). Letture: solo nodi che le regole consentono; i nodi privati (preferenze del partner
   non reciproche, punteggio del duello non ancora giocato) non vengono mai richiesti prima del momento in cui diventano leggibili. */
function nodeOn(path, store, errs, key, push) { return on(R(path), function (s) { store(s.val()); if (errs) delete errs[key]; push(); }, function (e) { store(null); if (errs) errs[key] = (e && e.code) || 'error'; push(); }); }
var ACT = {
  watch: function (pid, uid, partner, cb) {
    var S = { ev: {}, duel: {}, dsc: {}, rk: {}, lr: null, col: {}, errors: {}, ready: false }, offs = [], t = 0, dead = false, duelOffs = {};
    function push() { if (dead) return; clearTimeout(t); t = setTimeout(function () { if (!dead) cb(S); }, 40); }
    offs.push(nodeOn(pth(pid, 'ev'), function (v) { S.ev = v || {}; S.ready = true; }, S.errors, 'ev', push));
    offs.push(nodeOn(pth(pid, 'rk'), function (v) { S.rk = v || {}; }, S.errors, 'rk', push));
    offs.push(nodeOn(pth(pid, 'lr'), function (v) { S.lr = v || null; }, S.errors, 'lr', push));
    offs.push(nodeOn(pth(pid, 'col'), function (v) { S.col = v || {}; }, S.errors, 'col', push));
    function attachDuel(did) {
      if (duelOffs[did]) return; var mine = null, theirsOff = null, o = [];
      function theirs() { if (theirsOff || !partner || !mine) return; theirsOff = on(R(pth(pid, 'dsc/' + did + '/' + partner)), function (s) { (S.dsc[did] = S.dsc[did] || {})[partner] = s.val(); push(); }, function () { /* non ancora leggibile: normale finché non ho giocato */ }); }
      o.push(on(R(pth(pid, 'dsc/' + did + '/' + uid)), function (s) { mine = s.val(); (S.dsc[did] = S.dsc[did] || {})[uid] = mine; if (mine) theirs(); push(); }, function () {}));
      duelOffs[did] = function () { o.forEach(function (f) { f(); }); if (theirsOff) theirsOff(); };
    }
    /* Duelli in tempo reale (D4): si ascolta la sessione `rt/<id>` SOLO finché il duello è aperto; poi si stacca e il risultato vive in `dsc/` */
    var rtOffs = {}, rtDone = {}; S.rt = {};
    function syncRt() {
      Object.keys(S.duel).forEach(function (did) { var d = S.duel[did]; if (d && d.m === 'r' && d.st === 'o' && !rtOffs[did] && !rtDone[did]) rtOffs[did] = on(R(pth(pid, 'rt/' + did)), function (s) { if (s.exists()) S.rt[did] = s.val(); else delete S.rt[did]; if (S.rt[did] && (S.rt[did].st === 'd' || S.rt[did].st === 'x')) { rtDone[did] = 1; setTimeout(function () { if (rtOffs[did]) { try { rtOffs[did](); } catch (e) {} delete rtOffs[did]; } }, 0); } push(); }, function () { delete S.rt[did]; push(); }); });
      Object.keys(rtOffs).forEach(function (did) { var d = S.duel[did]; if (!d || d.m !== 'r' || d.st !== 'o') { try { rtOffs[did](); } catch (e) {} delete rtOffs[did]; } });
    }
    offs.push(on(R(pth(pid, 'duel')), function (s) { S.duel = s.val() || {}; Object.keys(S.duel).forEach(attachDuel); syncRt(); S.ready = true; delete S.errors.duel; push(); }, function (e) { S.errors.duel = (e && e.code) || 'error'; push(); }));
    return { stop: function () { dead = true; clearTimeout(t); offs.forEach(function (o) { o(); }); Object.keys(duelOffs).forEach(function (k) { duelOffs[k](); }); Object.keys(rtOffs).forEach(function (k) { try { rtOffs[k](); } catch (e) {} }); } };
  },
  /* Match: ascolta il nodo del partner SOLO per i film in cui ho già detto «Sì» (altrimenti le regole lo negano). fids = elenco aggiornabile con setFids. */
  matchWatch: function (pid, partner, fids, cb) {
    var cur = {}, theirs = {}, dead = false, t = 0;
    function push() { clearTimeout(t); t = setTimeout(function () { if (!dead) cb(JSON.parse(JSON.stringify(theirs))); }, 30); }
    function set(list) {
      var want = {}; (list || []).forEach(function (f) { want[f] = 1; });
      Object.keys(cur).forEach(function (f) { if (!want[f]) { try { cur[f](); } catch (e) {} delete cur[f]; delete theirs[f]; } });
      Object.keys(want).forEach(function (f) { if (cur[f] || !partner) return; cur[f] = on(R(pth(pid, 'pm/' + f + '/' + partner)), function (s) { if (s.exists()) theirs[f] = s.val(); else delete theirs[f]; push(); }, function () { delete theirs[f]; push(); }); });
      push();
    }
    set(fids);
    return { setFids: set, stop: function () { dead = true; clearTimeout(t); Object.keys(cur).forEach(function (f) { try { cur[f](); } catch (e) {} }); cur = {}; } };
  },
  /* indice PRIVATO delle mie «Sì» (pmi): serve a riallineare più dispositivi dello stesso account; fids = elenco, null se non leggibile (regole non pubblicate / Nexus non attivo) */
  mineIdx: function (pid, uid, cb) { return on(R(pth(pid, 'pmi/' + uid)), function (s) { var v = s.val(); cb(v && typeof v === 'object' ? Object.keys(v).filter(function (k) { return v[k] === true; }) : []); }, function () { cb(null); }); },
  run: function (map) { return upd(map); },
  /* «Sì» di una serie di film in un colpo solo (un solo update atomico) */
  wantMany: function (pid, uid, list) { var m = {}; list.forEach(function (it) { Object.assign(m, W.tvaF3Act.ops[it.on ? 'want' : 'unwant'](pid, uid, it.fid, serverNow())); }); return upd(m); }
};


/* ---------- R-001: recupero dello storico delle epoche precedenti (doppio consenso hist/$e/$uid, mai con un blocco attivo) ----------
   Le epoche precedenti note a questo dispositivo sono ricordate in locale (il registro `eps` del server non è leggibile dai client); '0' = percorso storico senza epoca. */
var PASTK = 'marvel-ultimate-timeline-friends3-ep-past-v1';
function pastAll() { try { var o = JSON.parse(W.localStorage.getItem(PASTK) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
function pastSave(o) { try { W.localStorage.setItem(PASTK, JSON.stringify(o)); } catch (e) {} }
function epPath(pid, ep, sub) { return 'pairs/' + pid + (ep === '0' ? '/' : '/c/' + ep + '/') + sub; }
var HIST = {
  note: function (pid, oldEp) { var e = oldEp || '0', o = pastAll(), l = Array.isArray(o[pid]) ? o[pid] : []; if (/^(0|[A-Za-z0-9]{8,24})$/.test(e) && l.indexOf(e) < 0) { l.push(e); o[pid] = l.slice(-20); pastSave(o); } },
  past: function (pid) { var l = pastAll()[pid]; return Array.isArray(l) ? l.slice() : []; },
  clear: function (pid) { var o = pastAll(); delete o[pid]; pastSave(o); },
  consent: function (pid, uid, ep, on) { var m = {}; m['pairs/' + pid + '/hist/' + ep + '/' + uid] = on ? true : null; return upd(m); },
  watch: function (pid, ep, cb) { return on(R('pairs/' + pid + '/hist/' + ep), function (s) { cb(s.val() || {}, null); }, function (e) { cb({}, (e && e.code) || 'error'); }); },
  read: function (pid, ep, n) { needOnline(); return R(epPath(pid, ep, 'chat')).orderByChild('ts').limitToLast(n || 50).once('value').then(function (s) { var v = s.val() || {}; return Object.keys(v).map(function (k) { return Object.assign({ id: k }, v[k]); }).sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); }); }); }
};

W.tvaF3Net = Object.freeze({ hist: HIST, init: init, auth: A, nexus: N, chat: CHAT, act: ACT, state: STATE, serverNow: serverNow, online: online, stopAll: stopAll });
})(window);
