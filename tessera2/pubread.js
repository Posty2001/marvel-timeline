/* TVA — Tessera 3.0 · contratto di LETTURA PUBBLICA v1  (window.tvaTesseraPublic)
   Esposto a Friends 3.0 (F1.1) per XP, sigilli, vetrina, badge e personalizzazione estetica.
   - SOLA LETTURA: non scrive mai nulla (né localStorage, né registri, né DOM); nessun ricalcolo degli XP (legge `marvelXpInfo.xp`, l'unica fonte);
   - privacy: ogni campo esce solo se la categoria della Tessera è marcata visibile («a»); mappa approvata D-LS-2:
       xp, sigilli → statistiche · vetrina → vetrina · badge → emblemi · estetica → carta;
   - nessuna foto locale, nessun dato privato: solo nomi del catalogo e conteggi;
   - ogni campo ha uno stato: 'ok' | 'privato' (categoria non visibile) | 'nd' (fonte non ancora pronta). Mai valori simulati.
   Nodo puro `build()` testabile in Node (tests/f11_pubread_test.js); `attach()` aggancia le fonti reali. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.tvaTesseraPubRead = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var MAP = { xp: 'statistiche', sigilli: 'statistiche', vetrina: 'vetrina', badge: 'emblemi', estetica: 'carta' };
  var LIM = { xp: 1e9, nome: 60, vet: 6, bd: 40, spec: 8 };
  function isNum(x) { return typeof x === 'number' && isFinite(x); }
  function str(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n); }
  function list(a, n) { return Array.isArray(a) ? a.slice(0, n) : []; }

  /* raw = { privacy:{cat:'a'|..}, xp:number|null, stag:{stagioni,sigilli}|null, spec:[{id,n,got}]|null, vetrina:[{t,nome}]|null, badge:{lista:[nome],tot}|null, estetica:{tema,cornice,effetto,sfondo}|null } */
  function build(raw) {
    raw = raw && typeof raw === 'object' ? raw : {}; var p = raw.privacy && typeof raw.privacy === 'object' ? raw.privacy : {};
    var out = { v: 1, stati: {} };
    function gate(k, has, fill) {
      if (p[MAP[k]] !== 'a') { out.stati[k] = 'privato'; return; }
      if (!has) { out.stati[k] = 'nd'; return; }
      out.stati[k] = 'ok'; fill();
    }
    gate('xp', isNum(raw.xp) && raw.xp >= 0, function () { out.xp = { totale: Math.min(LIM.xp, Math.floor(raw.xp)) }; });
    gate('sigilli', !!(raw.stag && isNum(raw.stag.stagioni) && isNum(raw.stag.sigilli)), function () {
      out.sigilli = { stagioni: Math.max(0, Math.floor(raw.stag.stagioni)), sigilli: Math.max(0, Math.floor(raw.stag.sigilli)),
        spec: list(raw.spec, LIM.spec).filter(function (s) { return s && isNum(s.got) && s.got > 0; }).map(function (s) { return { id: str(s.id, 40), nome: str(s.n, LIM.nome), got: Math.max(1, Math.min(3, Math.floor(s.got))) }; }) };
    });
    gate('vetrina', Array.isArray(raw.vetrina), function () { out.vetrina = list(raw.vetrina, LIM.vet).filter(function (x) { return x && x.nome; }).map(function (x) { return { t: str(x.t, 12), nome: str(x.nome, LIM.nome) }; }); });
    gate('badge', !!(raw.badge && Array.isArray(raw.badge.lista)), function () { out.badge = { ottenuti: Math.min(raw.badge.lista.length, 999), totali: isNum(raw.badge.tot) ? Math.max(0, Math.floor(raw.badge.tot)) : null, lista: list(raw.badge.lista, LIM.bd).map(function (n) { return str(n, LIM.nome); }).filter(Boolean) }; });
    gate('estetica', !!raw.estetica && typeof raw.estetica === 'object', function () { var e = raw.estetica; out.estetica = { tema: str(e.tema, LIM.nome), cornice: str(e.cornice, LIM.nome), effetto: str(e.effetto, LIM.nome), sfondo: str(e.sfondo, LIM.nome) }; });
    return out;
  }

  /* ---------- aggancio alle fonti reali (solo lettura) ---------- */
  function attach(W, ctx) {
    if (!W || !ctx || W.tvaTesseraPublic) return W && W.tvaTesseraPublic;
    var D = W.document, subs = [], lastKey = '', timer = 0, started = false;
    function readRaw() {
      var raw = { privacy: {}, xp: null, stag: null, spec: null, vetrina: null, badge: null, estetica: null }, S2 = null;
      try { S2 = ctx.state(); raw.privacy = S2 && S2.privacy ? S2.privacy : {}; } catch (e) {}
      try { var xi = W.marvelXpInfo; if (xi && isNum(xi.xp)) raw.xp = xi.xp; } catch (e) {}
      try {
        var M = W.tvaM0, SG = W.tvaStag, EV = W.tvaEvo;
        if (M && SG && M.load) {
          var st = M.load(), V = SG.vista(M, st, Date.now());
          if (V && isNum(V.fatte) && isNum(V.sigilli)) raw.stag = { stagioni: V.fatte, sigilli: V.sigilli };
          if (EV && EV.SPEC && EV.kSig && M.has) raw.spec = EV.SPEC.map(function (s) { var g = 0; for (var i = 1; i <= 3; i++) if (M.has(st, EV.kSig(s.id, i))) g = i; return { id: s.id, n: s.n, got: g }; });
        }
      } catch (e) { raw.stag = null; }
      try { raw.vetrina = ctx.vet().filter(Boolean).map(function (it) { var inf = ctx.itemInfo(it); return inf && inf.ok ? { t: it.t, nome: inf.name } : null; }).filter(Boolean); } catch (e) { raw.vetrina = null; }
      try { var B = ctx.badges(); if (B && B.length) raw.badge = { lista: B.filter(function (b) { return b.got; }).map(function (b) { return b.name; }), tot: B.length }; } catch (e) {}
      try {
        var RW = W.tvaRewards;
        if (RW && RW.equipped && RW.catalog) {
          var eq = RW.equipped(), nm = function (id) { var r = RW.catalog.filter(function (x) { return x.id === id; })[0]; return r ? r.nome : ''; };
          raw.estetica = { tema: nm(eq.tema), cornice: nm(eq.cornice), effetto: nm(eq.effetto), sfondo: ctx.bgName() || '' };
        }
      } catch (e) {}
      return raw;
    }
    function read() { return build(readRaw()); }
    function notify() { var o = read(), k = JSON.stringify(o); if (k === lastKey) return; lastKey = k; subs.slice().forEach(function (f) { try { f(o); } catch (e) {} }); }
    function sched() { W.clearTimeout(timer); timer = W.setTimeout(notify, 400); }
    function start() {
      if (started) return; started = true;
      ['tva:look', 'tva:missioni2', 'tva:campagne', 'tva:m1-xp', 'tva:tessera-privacy'].forEach(function (ev) { D.addEventListener(ev, sched); });
      W.addEventListener('storage', sched);
      var x = D.getElementById('tesseraXpTotale'); if (x && W.MutationObserver) new W.MutationObserver(sched).observe(x, { childList: true, characterData: true, subtree: true });
    }
    /* F1.2: con Friends chiuso, un cambio di privacy della Tessera deve poter ritirare subito la card condivisa. Sola lettura della chiave locale di Friends:
       se esiste un consenso attivo o una revoca non ancora confermata, si chiede a Friends una sincronizzazione senza interfaccia (solo host di TEST, mai in produzione). */
    function wake() {
      try {
        var o = JSON.parse(W.localStorage.getItem('marvel-ultimate-timeline-friends3-nexus-v1') || 'null'); if (!o || typeof o !== 'object') return;
        var need = false; Object.keys(o.consent || {}).forEach(function (p) { if (o.consent[p] && o.consent[p].minimal === true) need = true; });
        Object.keys(o.out || {}).forEach(function (p) { if (o.out[p] && o.out[p].st !== 'confermata') need = true; });
        if (need && W.tvaF3 && W.tvaF3.enabled && W.tvaF3.enabled() && W.tvaF3.sync) W.tvaF3.sync();
      } catch (e) {}
    }
    var wakeT = 0; function wakeSoon() { W.clearTimeout(wakeT); wakeT = W.setTimeout(wake, 700); }
    if (D.addEventListener) D.addEventListener('tva:tessera-privacy', wakeSoon); if (W.addEventListener) W.addEventListener('storage', function (ev) { if (!ev || !ev.key || /tessera|friends3/.test(ev.key)) wakeSoon(); });
    /* la Tessera non emette un evento quando cambia la privacy (e `storage` non scatta nella stessa scheda): confronto leggero e periodico, attivo solo se Friends condivide qualcosa */
    var lastPriv = null;
    if (typeof W.setInterval === 'function') W.setInterval(function () {
      try {
        var f = JSON.parse(W.localStorage.getItem('marvel-ultimate-timeline-friends3-nexus-v1') || 'null'); if (!f || !f.consent) return;
        var on = Object.keys(f.consent).some(function (p) { return f.consent[p] && f.consent[p].minimal === true; }); if (!on) { lastPriv = null; return; }
        var t = JSON.parse(W.localStorage.getItem('marvel-ultimate-timeline-tessera-v2') || 'null'), k = JSON.stringify(t && t.privacy || {});
        if (lastPriv !== null && k !== lastPriv) wakeSoon(); lastPriv = k;
      } catch (e) {}
    }, 3000);
    if (typeof W.setTimeout === 'function') W.setTimeout(wake, 3000);                                                       /* riprende eventuali revoche rimaste in attesa dopo un riavvio */
    var api = Object.freeze({ v: 1, read: read, subscribe: function (f) { if (typeof f !== 'function') return function () {}; start(); subs.push(f); return function () { var i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); }; }, map: Object.freeze(Object.assign({}, MAP)) });
    W.tvaTesseraPublic = api; return api;
  }
  return { build: build, attach: attach, MAP: MAP };
});
