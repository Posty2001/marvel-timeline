/* SDK Firebase FINTO per i test UI di F2 (Chromium emulato): stessa superficie di firebase compat usata da friends3/net.js, dati in un DB condiviso lato Python.
   NON applica le regole di sicurezza (quelle si collaudano con firebase/friends3-kit/f2 sull'emulatore). Simula solo la contesa sul contatore. */
(function (W) {
var UID = W.__uid || 'alice', TIMERS = [];
function rpc(o) { return W.f3db(JSON.stringify(Object.assign({ uid: UID }, o))).then(function (r) { r = JSON.parse(r); if (r.err) { var e = new Error(r.err); e.code = r.err; throw e; } return r; }); }
function clone(v) { return v === undefined ? null : JSON.parse(JSON.stringify(v)); }
function Snap(key, val, order) { this.key = key; this._v = clone(val); this._o = order; }
Snap.prototype.val = function () { return clone(this._v); };
Snap.prototype.exists = function () { return this._v !== null && this._v !== undefined; };
Snap.prototype.forEach = function (cb) { var s = this, ks = this._o || Object.keys(this._v || {}); for (var i = 0; i < ks.length; i++) { if (cb(new Snap(ks[i], s._v[ks[i]])) === true) return true; } return false; };
function Ref(path, q) { this.path = path; this.q = q || {}; this._h = []; }
Ref.prototype.child = function (p) { return new Ref(this.path ? this.path + '/' + p : p); };
Ref.prototype._with = function (k, v) { var q = Object.assign({}, this.q); q[k] = v; return new Ref(this.path, q); };
Ref.prototype.orderByChild = function (c) { return this._with('by', c); };
Ref.prototype.limitToLast = function (n) { return this._with('last', n); };
Ref.prototype.limitToFirst = function (n) { return this._with('first', n); };
Ref.prototype.endAt = function (v) { return this._with('end', v); };
function order(val, q) {
  var ks = Object.keys(val || {}); if (q.by) ks.sort(function (a, b) { var x = val[a][q.by], y = val[b][q.by]; return x === y ? (a < b ? -1 : 1) : x - y; });
  if (q.end !== undefined) ks = ks.filter(function (k) { return val[k][q.by] <= q.end; });
  if (q.last) ks = ks.slice(-q.last); if (q.first) ks = ks.slice(0, q.first); return ks;
}
Ref.prototype.once = function (t, cb, ecb) { var me = this, p = rpc({ op: 'get', path: me.path }).then(function (r) { return new Snap(me.path.split('/').pop(), r.v, r.v && typeof r.v === 'object' && me.q.by ? order(r.v, me.q) : null); }); if (cb) p.then(cb, ecb); return p; };
Ref.prototype.on = function (type, cb, ecb) {
  var me = this, last = null, prev = {}, first = true, dead = false, h = { type: type, cb: cb, fn: cb };
  if (me.path === '.info/connected') { setTimeout(function () { cb(new Snap('connected', W.__f3conn !== false)); }, 0); return cb; }
  if (me.path === '.info/serverTimeOffset') { setTimeout(function () { cb(new Snap('o', 0)); }, 0); return cb; }
  function tick() {
    if (dead) return; rpc({ op: 'get', path: me.path }).then(function (r) {
      if (dead) return; var s = JSON.stringify(r.v);
      if (type === 'value') { if (s !== last) { last = s; cb(new Snap(me.path.split('/').pop(), r.v, r.v && typeof r.v === 'object' && me.q.by ? order(r.v, me.q) : null)); } return; }
      if (s === last) return; last = s; var val = r.v || {}, ks = me.q.by ? order(val, me.q) : Object.keys(val), cur = {};
      ks.forEach(function (k) { cur[k] = JSON.stringify(val[k]); if (!(k in prev)) { if (type === 'child_added') cb(new Snap(k, val[k])); } else if (prev[k] !== cur[k] && type === 'child_changed') cb(new Snap(k, val[k])); });
      Object.keys(prev).forEach(function (k) { if (!(k in cur) && type === 'child_removed') cb(new Snap(k, null)); }); prev = cur;
    }).catch(function (e) { if (e && e.code === 'PERMISSION_DENIED' && ecb && !dead) { ecb(e); dead = true; } });   /* errori di rete: l'SDK reale riprova da solo */
  }
  tick(); var t = setInterval(tick, 120); TIMERS.push(t); h.stop = function () { dead = true; clearInterval(t); }; me._h.push(h); return cb;
};
Ref.prototype.off = function (type, fn) { this._h = this._h.filter(function (h) { if ((!type || h.type === type) && (!fn || h.fn === fn)) { h.stop(); return false; } return true; }); };
Ref.prototype.update = function (m) { var me = this, out = {}; Object.keys(m).forEach(function (k) { out[me.path ? me.path + '/' + k : k] = m[k] === undefined ? null : m[k]; }); return rpc({ op: 'update', map: out }); };
Ref.prototype.set = function (v) { return rpc({ op: 'update', map: (function () { var o = {}; o[this.path] = v; return o; }).call(this) }); };
var user = { uid: UID, email: UID + '@test.it', emailVerified: true, getIdToken: function () { return Promise.resolve('t'); }, reload: function () { return Promise.resolve(); }, sendEmailVerification: function () { return Promise.resolve(); } };
var app = { name: 'tva-friends3', options: null, auth: function () { return { currentUser: user, onAuthStateChanged: function (cb) { setTimeout(function () { cb(W.__noUser ? null : user); }, 0); return function () {}; }, setPersistence: function () {}, signOut: function () { return Promise.resolve(); } }; }, database: function () { return { ref: function (p) { return new Ref(p || ''); } }; } };
W.firebase = { SDK_VERSION: '10.13.0', apps: [], initializeApp: function (cfg, name) { app.options = cfg; app.name = name; W.firebase.apps.push(app); return app; }, auth: Object.assign(function () {}, { Auth: { Persistence: { LOCAL: 'local' } } }), database: function () {} };
})(window);
