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
function upd(map) { needOnline(); return withTimeout(db.ref().update(map)); }
function setv(path, v) { needOnline(); return withTimeout(db.ref(path).set(v)); }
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
function on(ref, cb, ecb) { var h = ref.on('value', cb, ecb); var off = function () { try { ref.off('value', h); } catch (e) {} }; listeners.push(off); return off; }

var N = {
  /* elenco dei Nexus dell'utente (più recente per primo) */
  watchPairs: function (uid, cb) { return on(R('userPairs/' + uid), function (s) { var v = s.val() || {}; cb(Object.keys(v).map(function (k) { return { pid: k, ts: +v[k] || 0 }; }).sort(function (a, b) { return b.ts - a.ts; })); }, function (e) { cb(null, e); }); },
  /* stato completo di un Nexus; `errors` dice quali parti non sono leggibili (es. regole non aggiornate) */
  watchNexus: function (pid, uid, cb) {
    var S = { uid: uid, meta: null, members: null, join: null, reactivate: null, block: null, cards: {}, errors: {} }, offs = [], t = 0;
    function push() { clearTimeout(t); t = setTimeout(function () { cb(JSON.parse(JSON.stringify(S))); }, 30); }
    function watch(key, path, store) { offs.push(on(R('pairs/' + pid + '/' + path), function (s) { store(s.val()); delete S.errors[key]; push(); }, function (e) { S.errors[key] = (e && e.code) || 'error'; store(null); push(); })); }
    watch('meta', 'meta', function (v) { S.meta = v; });
    watch('members', 'members', function (v) { S.members = v; });
    watch('reactivate', 'reactivate', function (v) { S.reactivate = v; });
    watch('block', 'block', function (v) { S.block = v; });
    watch('join', 'join', function (v) { S.join = v; });                               /* elenco leggibile solo dai membri con le regole F1 */
    watch('cards', 'card', function (v) { S.cards = v || {}; });
    return function () { clearTimeout(t); offs.forEach(function (o) { o(); }); };
  },
  create: function (uid) {
    var now = serverNow(), pid = C.newToken(rnd).pid;
    return upd(C.ops.createPair(uid, pid, now)).then(function () { return upd(C.ops.linkUserPair(uid, pid, now)); }).then(function () { return pid; });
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
  linkUserPair: function (uid, pid) { return upd(C.ops.linkUserPair(uid, pid, serverNow())); },
  confirm: function (pid, joiner, h) { return upd(C.ops.confirm(pid, joiner, h)); },
  close: function (pid, rev) { return upd(C.ops.close(pid, rev)); },
  consent: function (pid, uid, rev) { return upd(C.ops.consent(pid, uid, rev)); },
  withdraw: function (pid, uid) { return upd(C.ops.withdraw(pid, uid)); },
  reopen: function (pid, rev) { return upd(C.ops.reopen(pid, rev)); },
  block: function (pid, uid) { return upd(C.ops.block(pid, uid)); },
  unblock: function (pid, uid) { return upd(C.ops.unblock(pid, uid)); },
  publishCard: function (pid, uid, card) { return setv('pairs/' + pid + '/card/' + uid, card); },
  removeCard: function (pid, uid) { return setv('pairs/' + pid + '/card/' + uid, null); }
};

W.tvaF3Net = Object.freeze({ init: init, auth: A, nexus: N, state: STATE, serverNow: serverNow, online: online, stopAll: stopAll });
})(window);
