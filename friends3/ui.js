/* TVA FRIENDS 3.0 — F1 — interfaccia (SOLO TEST). Riproduce il prototipo F0 Final Polish per: account, identità/Tessera condivisa,
   Nexus privato, invito, accettazione, uscita/blocco/riattivazione, stati di connessione. Chat, Attività, Rankings e Archivio sono F2–F4
   e NON compaiono (nessuno slot vuoto). Solo textContent / nodi creati: nessun innerHTML da dati. */
(function (W) {
'use strict';
var C = W.tvaF3Core, Net = W.tvaF3Net, D = W.document;
var KEY = 'marvel-ultimate-timeline-friends3-nexus-v1';
var root = null, S = null, mounted = false, unsubs = [], lastFocus = null;

/* ---------- archivio locale (additivo; nessuna scrittura sulle chiavi preesistenti) ---------- */
function lsGet(k) { try { return W.localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { W.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function isObj(o) { return o !== null && typeof o === 'object' && !Array.isArray(o); }
function loadStore() {
  var o = null; try { o = JSON.parse(lsGet(KEY) || 'null'); } catch (e) {}
  var st = { v: 1, theme: 'dark', consent: {}, inv: {}, pend: null, link: null, cache: {}, out: {} };
  if (!isObj(o)) { try { var bk = JSON.parse(lsGet('marvel-ultimate-timeline-friends3-bk-v1') || 'null'); if (bk && (bk.th === 'light' || bk.th === 'auto' || bk.th === 'dark')) st.theme = bk.th; } catch (e) {} return st; }   /* dopo un ripristino D10 il tema torna quello salvato */
  if (o.theme === 'light' || o.theme === 'auto' || o.theme === 'dark') st.theme = o.theme;
  if (isObj(o.consent)) Object.keys(o.consent).slice(0, 8).forEach(function (p) { if (/^n[0-9a-z]{12}$/.test(p)) st.consent[p] = C.sanitizeConsent(o.consent[p]); });
  if (isObj(o.inv)) Object.keys(o.inv).slice(0, 8).forEach(function (p) { var i = o.inv[p]; if (/^n[0-9a-z]{12}$/.test(p) && isObj(i) && typeof i.text === 'string' && /^[0-9a-f]{64}$/.test(i.h || '') && +i.exp > 0) st.inv[p] = { text: i.text.slice(0, 40), h: i.h, exp: +i.exp }; });
  if (isObj(o.pend) && /^n[0-9a-z]{12}$/.test(o.pend.pid || '') && /^[0-9a-f]{64}$/.test(o.pend.h || '')) st.pend = { pid: o.pend.pid, h: o.pend.h, ts: +o.pend.ts || 0 };
  if (isObj(o.link) && typeof o.link.uid === 'string' && /^v[a-z0-9]{8,12}$/.test(o.link.vid || '')) st.link = { uid: o.link.uid.slice(0, 128), vid: o.link.vid, tid: /^VAR-[0-9]{6}$/.test(o.link.tid || '') ? o.link.tid : '', at: +o.link.at || 0 };
  if (isObj(o.out)) Object.keys(o.out).slice(0, 8).forEach(function (p) { var r = o.out[p]; if (/^n[0-9a-z]{12}$/.test(p) && isObj(r) && ['local', 'attesa', 'confermata'].indexOf(r.st) >= 0) st.out[p] = { kind: 'ritiro', st: r.st, at: +r.at || 0, cat: +r.cat || 0, n: Math.max(0, Math.min(99, r.n | 0)) }; });   /* revoche della card: locale / in attesa di connessione / confermata dal server */
  if (isObj(o.cache)) Object.keys(o.cache).slice(0, 8).forEach(function (p) { if (isObj(o.cache[p]) && typeof o.cache[p].pn === 'string') st.cache[p] = { pn: C.cut(o.cache[p].pn, 20), seen: o.cache[p].seen === 1 ? 1 : 0 }; });
  return st;
}
function saveStore() { lsSet(KEY, JSON.stringify(S.store)); }

/* ---------- DOM ---------- */
function h(tag, a, kids) {
  var e = D.createElement(tag); a = a || {};
  Object.keys(a).forEach(function (k) {
    var v = a[k]; if (v === false || v == null) return;
    if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v;
    else if (k.slice(0, 2) === 'on' && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  });
  (kids || []).forEach(function (c) { if (c == null || c === false) return; e.appendChild(typeof c === 'string' ? D.createTextNode(c) : c); });
  return e;
}
var NS = 'http://www.w3.org/2000/svg';
function ic(n) { var s = D.createElementNS(NS, 'svg'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); var u = D.createElementNS(NS, 'use'); u.setAttribute('href', '#f3i-' + n); s.appendChild(u); return s; }
function chip(cls, text, icon) { return h('span', { class: 'chip ' + (cls || '') }, [icon ? ic(icon) : null, text]); }
function btn(cls, label, fn, o) { o = o || {}; var b = h('button', { class: 'btn ' + cls, type: 'button', disabled: o.disabled ? true : false, 'aria-label': o.aria }, [o.icon ? ic(o.icon) : null, label]); if (fn) b.addEventListener('click', fn); return b; }
function initial(n) { n = String(n || '?').trim(); return (n.charAt(0) || '?').toUpperCase(); }
/* C5.2: avatar ed emblema sono DUE dati distinti. L'avatar è l'id di un preset della Tessera (mai la foto locale, mai condivisa); l'emblema è l'indice `xNN`.
   Il disegno è quello originale della Tessera (tvaCardArt.avatarThumb / tvaEmblems.svg), ricavato da id validati e inserito come nodo SVG ripulito (nessun innerHTML). */
var AVID = /^[a-z][a-z0-9-]{1,29}$/;
function svgNode(str, cls) {
  try {
    var d = new DOMParser().parseFromString(String(str), 'image/svg+xml'), r = d.documentElement;
    if (!r || String(r.nodeName).toLowerCase() !== 'svg' || d.getElementsByTagName('parsererror').length) return null;
    Array.prototype.forEach.call(r.querySelectorAll('script,foreignObject'), function (x) { x.remove(); });
    Array.prototype.forEach.call(r.querySelectorAll('*'), function (x) { Array.prototype.slice.call(x.attributes).forEach(function (a) { if (/^on/i.test(a.name)) x.removeAttribute(a.name); }); });
    var n = D.importNode(r, true); n.setAttribute('class', cls || ''); n.setAttribute('aria-hidden', 'true'); n.setAttribute('focusable', 'false'); n.removeAttribute('width'); n.removeAttribute('height'); return n;
  } catch (e) { return null; }
}
function avatarArt(id) {
  if (!AVID.test(String(id || ''))) return null;
  var A = W.tvaCardArt; if (!A || !A.avatars || !A.avatarThumb) return null;
  var known = Array.isArray(A.avatars) ? A.avatars.some(function (a) { return (a && a.id) === id; }) : false; if (!known) return null;
  try { return svgNode(A.avatarThumb({ avatar: { kind: 'preset', id: id } }, 'f3' + id), 'f3av-art'); } catch (e) { return null; }
}
function emblemIdx(code) { var m = /^x(\d{1,2})$/.exec(String(code || '')); var n = m ? +m[1] : -1; return n >= 0 && n < 65 ? n : -1; }
function emblemName(code) { var n = emblemIdx(code); try { return n >= 0 && W.tvaEmblems && W.tvaEmblems.names[n] ? W.tvaEmblems.names[n] : ''; } catch (e) { return ''; } }
function emblemArt(code, size) {
  var n = emblemIdx(code); if (n < 0 || !W.tvaEmblems) return null;
  try { var x = svgNode(W.tvaEmblems.svg(n, { size: size || 44 }), 'f3em-art'); return x; } catch (e) { return null; }
}
function av(name, partner, big, avId) {
  var art = avId ? avatarArt(avId) : null;
  return h('span', { class: 'f3av' + (partner ? ' b' : '') + (big ? ' lg' : '') + (art ? ' art' : ''), 'aria-hidden': 'true', 'data-av': art ? avId : '', text: art ? '' : initial(name) }, art ? [art] : null);
}
function pad(n) { return (n < 10 ? '0' : '') + n; }
function remain(exp) { var ms = exp - Net.serverNow(); if (ms <= 0) return null; var m = Math.floor(ms / 60000); return Math.floor(m / 60) + ' h ' + pad(m % 60) + ' min'; }
function toast(t) { var old = root.querySelector('.toast'); if (old) old.remove(); var e = h('div', { class: 'toast', role: 'status', text: t }); root.appendChild(e); setTimeout(function () { try { e.remove(); } catch (x) {} }, 4200); }

function dlg(title, kids, actions) {
  return new Promise(function (res) {
    var prev = D.activeElement, wrap = h('div', { class: 'f3dlg', role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
    function done(v) { wrap.remove(); root.removeEventListener('keydown', key, true); try { if (prev && prev.focus) prev.focus(); } catch (e) {} res(v); }
    function key(e) { if (e.key === 'Escape') { e.stopPropagation(); done(false); } }
    var box = h('div', {}, [h('h3', { text: title })].concat(kids || []).concat([h('div', { class: 'row wrap', style: 'margin-top:14px;justify-content:flex-end' }, actions(done))]));
    wrap.appendChild(box); root.appendChild(wrap); root.addEventListener('keydown', key, true);
    var f = box.querySelector('button'); if (f) f.focus();
  });
}
function confirmDlg(title, text, ok, danger, bullets) {
  var kids = [h('p', { class: 'small', style: 'margin:0 0 6px', text: text })];
  if (bullets) kids.push(h('ul', { class: 'small mute', style: 'margin:0;padding-left:18px' }, bullets.map(function (b) { return h('li', { text: b }); })));
  return dlg(title, kids, function (done) { return [btn('g', 'Annulla', function () { done(false); }), btn(danger ? 'd' : 'p', ok, function () { done(true); })]; });
}

/* ---------- F2: chat, Comunicazioni, Archivio (moduli caricati a richiesta; il loader di index.html resta invariato) ---------- */
var chatP = null, chatOk = false;
function loadScript(src) { return new Promise(function (res, rej) { var s = D.createElement('script'); s.src = src; s.async = false; s.onload = res; s.onerror = function () { rej(new Error('f3/chat-blocked')); }; D.head.appendChild(s); }); }
function ensureChat() {
  if (chatOk) return Promise.resolve(true);
  if (!chatP) chatP = (W.tvaF3Chat ? Promise.resolve() : loadScript('friends3/chatcore.js')).then(function () { return W.tvaF3ChatUI ? null : loadScript('friends3/chat.js'); }).then(function () {
    W.tvaF3ChatUI.init({ h: h, ic: ic, btn: btn, toast: toast, dlg: dlg, confirmDlg: confirmDlg, root: function () { return root; }, get: chatCtx, badge: badges, go: function (sc) { go(sc); } }); chatOk = true; return true;
  }).catch(function () { chatP = null; return false; });
  return chatP;
}
/* ---------- F3: attività condivise (modulo caricato a richiesta, come la chat) ---------- */
var actP = null, actOk = false;
function f4last() { var l = D.getElementById('f3F4Css'); if (l && l.parentNode) D.head.appendChild(l); var e = D.getElementById('f3Fe4Css'); if (e && e.parentNode) D.head.appendChild(e); }       /* f4.css deve restare l'ultimo foglio di stile di Friends */
function ensureAct() {
  if (actOk) return Promise.resolve(true);
  if (!actP) actP = (W.tvaF3Act ? Promise.resolve() : loadScript('friends3/actcore.js')).then(function () { return W.tvaF3ActUI ? null : loadScript('friends3/act.js'); }).then(function () {
    if (!D.getElementById('f3ActCss')) { var l = D.createElement('link'); l.id = 'f3ActCss'; l.rel = 'stylesheet'; l.href = 'friends3/act.css'; D.head.appendChild(l); }
    f4last();
    W.tvaF3ActUI.init({ h: h, ic: ic, btn: btn, toast: toast, dlg: dlg, confirmDlg: confirmDlg, get: chatCtx, go: function (sc) { S.stack = []; S.screen = sc; S.err = ''; S.info = ''; render(true); }, rerender: function () { render(true); } }); actOk = true; return true;
  }).catch(function () { actP = null; return false; });
  return actP;
}
function actHost(kind, title, sub, nav) {
  var host = h('div', { class: 'acthost', 'data-k': kind });
  if (!actOk) { host.appendChild(h('div', { class: 'card flat ctr small mute', text: 'Caricamento…' })); ensureAct().then(function (ok) { if (!ok) { host.textContent = ''; host.appendChild(h('div', { class: 'card flat ctr small', text: 'Impossibile caricare questa sezione. Controlla la connessione e riapri Friends.' })); return; } if (S && S.screen === nav) render(true); }); }
  return { t: title, s: sub, nav: nav, root: true, act: kind, b: [host] };
}
function vAttivita() { var g = chatCtx(); return actHost('attivita', 'Attività', g.active && g.pname ? 'Insieme a ' + g.pname : 'Match, Serate, Duelli, Live', 'attivita'); }
function vRankings() { var g = chatCtx(); return actHost('rankings', 'Rankings', g.active && g.pname ? 'Classifiche con ' + g.pname : 'Classifiche e affinità', 'rankings'); }
/* F4-05: dati del Friends classico, in sola lettura (nessuna scrittura sulla chiave classica) + esportazione identica al backup classico */
var CLK = 'marvel-ultimate-timeline-tvafriends-v1';
function classicRead() { try { var raw = localStorage.getItem(CLK); if (!raw) return { raw: null, o: null }; var o = JSON.parse(raw); return { raw: raw, o: o && typeof o === 'object' ? o : null }; } catch (e) { return { raw: null, o: null, bad: true }; } }
function cnt(x) { return x && typeof x === 'object' ? Object.keys(x).length : 0; }
function classicView() {
  var r = classicRead(), o = r.o, kids = [];
  if (!o) {
    kids.push(h('div', { class: 'card' }, [h('h3', { text: 'Nessun dato del Friends classico' }), h('p', { class: 'small mute', text: r.bad ? 'I dati classici su questo dispositivo non sono leggibili e non sono stati toccati.' : 'Su questo dispositivo non risultano Nexus, serate, duelli o pacchetti del vecchio Friends. Niente da migrare.' }), h('div', { class: 'stack', style: 'margin-top:10px' }, [btn('g', 'Ripristina un backup classico…', function () { close(); try { W.dispatchEvent(new Event('tva-friends-classic')); } catch (e) {} }, { icon: 'up' })])]));
  } else {
    var inb = Array.isArray(o.inbox) ? o.inbox.length : 0, so = o.shared || {};
    var rows = [['Nexus (codici)', cnt(o.nexus)], ['Serate', cnt(o.evenings)], ['Duelli', cnt(o.duels)], ['Pacchetti inviati', cnt(so.out)], ['Pacchetti ricevuti', cnt(so.inn)], ['Comunicazioni', inb]];
    kids.push(h('div', { class: 'card' }, [h('h3', { text: 'Storico del Friends classico' }), h('p', { class: 'small mute', text: 'Dati conservati sul dispositivo, in sola lettura. Non vengono modificati né cancellati. Attenzione: NON sono compresi nel backup generale del profilo: per conservarli usa l’esportazione qui sotto.' }),
      h('div', { class: 'kpis' }, rows.map(function (x) { return h('div', { class: 'kpi' }, [h('b', { text: String(x[1]) }), h('span', { text: x[0] })]); }))]));
    var names = Object.keys(o.nexus || {}).map(function (k) { var n = o.nexus[k]; return n && (n.name || n.nome) ? String(n.name || n.nome).slice(0, 40) : ''; }).filter(Boolean);
    if (names.length) kids.push(h('div', { class: 'card' }, [h('div', { class: 'lbl', text: 'Legami classici' }), h('p', { class: 'small', text: names.join(' · ') })]));
    kids.push(h('div', { class: 'card' }, [h('div', { class: 'lbl', text: 'Backup' }), h('p', { class: 'small mute', text: 'Scarica una copia identica al backup del Friends classico (tva-friends-backup.json).' }),
      h('div', { class: 'stack' }, [btn('w', 'Esporta il backup classico', function () { try { var b = new Blob([r.raw], { type: 'application/json' }), u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'tva-friends-backup.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); } catch (e) {} }, { icon: 'down' }), btn('g', 'Ripristina un backup classico…', function () { close(); try { W.dispatchEvent(new Event('tva-friends-classic')); } catch (e) {} }, { icon: 'up' })])]));
  }
  return { t: 'Archivio', s: 'Storico classico', up: 'insieme', nav: 'archivio', b: kids };
}
function vArchivio() {
  var tab = S.arTab === 'chat' ? 'chat' : S.arTab === 'old' ? 'old' : 'cron', g = chatCtx();
  var sg = h('div', { class: 'acseg', role: 'tablist' }, [['cron', 'Cronologia e raccolte'], ['chat', 'Chat'], ['old', 'Storico classico']].map(function (t) { return h('button', { type: 'button', role: 'tab', class: 'acs' + (tab === t[0] ? ' on' : ''), 'aria-selected': tab === t[0] ? 'true' : 'false', 'data-ar': t[0], onclick: function () { S.arTab = t[0]; render(true); } }, [t[1]]); }));
  var v = tab === 'old' ? classicView() : tab === 'chat' ? chatHost('archivio', 'Archivio', 'Capienza ed esportazioni della chat') : actHost('archivio2', 'Archivio', 'Cronologia, raccolte e chat', 'archivio');
  v.nav = 'archivio'; v.b.unshift(sg); return v;
}
function chatCtx() {
  var v = S && S.view, active = !!(v && v.kind === 'active');
  return { kind: v ? v.kind : '', uid: S && S.user ? S.user.uid : '', verified: !!(S && S.user && S.user.verified), pid: S ? S.pid : '', ep: S && S.nx && S.nx.meta && typeof S.nx.meta.ep === 'string' ? S.nx.meta.ep : '', active: active, blocked: !!(v && (v.blockedByMe || v.blockedByPartner)), partner: v && v.partner || '', pname: S && S.pid && v ? pname() : '', myName: readSource().src ? readSource().src.nome : 'Tu', cards: S && S.nx && S.nx.cards ? S.nx.cards : null, linked: !!(readSource().src) };   /* C4: `cards` e `linked` solo lettura, per le sezioni di Insieme */
}
function badges() {
  if (!root || !W.tvaF3ChatUI) return; var u = W.tvaF3ChatUI.unread();
  [['chat', u.chat], ['notes', u.notes]].forEach(function (x) { var a = root.querySelector('[data-sc="' + x[0] + '"]'); if (!a) return; var b = a.querySelector('.nb'); if (!x[1]) { if (b) b.remove(); return; } if (!b) { b = h('span', { class: 'nb', 'aria-hidden': 'true' }); a.appendChild(b); } b.textContent = x[1] > 99 ? '99+' : String(x[1]); a.setAttribute('aria-label', a.getAttribute('data-lb') + ', ' + x[1] + (x[0] === 'chat' ? ' da leggere' : ' non lette')); });
}
function chatHost(kind, title, sub) {
  var host = h('div', { class: 'chathost', 'data-k': kind });
  if (!chatOk) { host.appendChild(h('div', { class: 'card flat ctr small mute', text: 'Caricamento…' })); ensureChat().then(function (ok) { if (!ok) { host.textContent = ''; host.appendChild(h('div', { class: 'card flat ctr small', text: 'Impossibile caricare questa sezione. Controlla la connessione e riapri Friends.' })); return; } if (S && S.screen === kind) render(true); }); }
  return { t: title, s: sub, nav: kind, root: true, chat: kind, b: [host] };
}
function vChat() { var g = chatCtx(); if (S && S.view && (!g.active || g.blocked)) return noChat('chat'); return chatHost('chat', 'Chat', g.active && g.pname ? g.pname : 'Conversazione privata'); }
function vNotes() { return chatHost('notes', 'Comunicazioni', 'Solo dentro l’app'); }
function noChat(kind) { return { t: kind === 'chat' ? 'Chat' : 'Archivio', s: '', nav: kind, root: true, b: [h('div', { class: 'card flat ctr' }, [h('b', { text: 'Serve un legame attivo' }), h('p', { class: 'small mute', style: 'margin:6px 0 0', text: 'La chat privata è disponibile quando il Nexus è attivo e senza blocchi.' }), btn('w', 'Vai a Insieme', function () { S.screen = 'insieme'; render(true); })])] }; }

/* ---------- sorgente: la Tessera è l'UNICA fonte (nessun secondo profilo) ---------- */
function readSource() {
  var b = W.tvaFriends && W.tvaFriends.bridge, p = null, idt = null, pub = null;
  try { p = b ? b.profile() : null; } catch (e) {}
  try { idt = W.tvaIdentity && W.tvaIdentity.get ? W.tvaIdentity.get() : null; } catch (e) {}
  try { pub = W.tvaT2 && W.tvaT2.publicIdentity ? W.tvaT2.publicIdentity() : null; } catch (e) {}
  var tp = null, fp = { vals: {}, avail: {} };                                                                /* F1.1: contratto di sola lettura della Tessera (XP, sigilli, vetrina, badge, estetica) */
  try { tp = W.tvaTesseraPublic ? W.tvaTesseraPublic.read() : null; fp = C.fromPublic(tp); } catch (e) {}
  if (!p || !p.name) return { ready: !!p, src: null, vid: p ? p.vid : '', tid: p ? p.tid : '', t2: !!pub, avail: fp.avail };
  var emb = p.emx >= 0 ? 'x' + p.emx : 'l' + (p.emblem | 0), lk = null, avid = '';
  try { lk = JSON.parse(localStorage.getItem('marvel-ultimate-timeline-tessera-look') || 'null'); } catch (e) {}
  if (lk && typeof lk.a === 'string' && lk.a !== 'photo' && AVID.test(lk.a) && avatarArt(lk.a)) avid = lk.a; else if (!lk || !lk.a) avid = avatarArt('agente') ? 'agente' : '';   /* la foto locale non si condivide: resta l'iniziale */
  var src = { nome: p.name, avatar: avid, emblema: emb, tid: pub && pub.varId ? pub.varId : '', motto: idt && idt.motto ? idt.motto : '',
    origine: pub ? [pub.universoOrigine, pub.luogoOrigine].filter(Boolean).join(' · ') : '', preferenze: pub ? [pub.universoPreferito, pub.personaggioPreferito].filter(Boolean).join(' · ') : '',
    rango: pub && pub.rango ? pub.rango : '', livello: pub && typeof pub.livello === 'number' ? pub.livello : null, titolo: pub && pub.titoloPersonale ? pub.titoloPersonale : '',
    xp: fp.vals.xp, sigilli: fp.vals.sigilli, vetrina: fp.vals.vetrina, badge: fp.vals.badge, estetica: fp.vals.estetica };
  return { ready: true, src: src, vid: p.vid, tid: p.tid, t2: !!pub, avail: fp.avail };
}

/* F1.1: la Tessera si carica in modo lazy; Friends ne chiede il caricamento (idempotente) e si abbona ai suoi cambiamenti (sola lettura). */
var unsubTess = null;
function ensureTessera() {
  try { if (!W.tvaTesseraPublic && W.tvaT2Ensure) W.tvaT2Ensure(); } catch (e) {}
  if (!unsubTess && W.tvaTesseraPublic) { try { unsubTess = W.tvaTesseraPublic.subscribe(function () { if (S) { if (S.view && S.view.kind === 'active') reconcile(); if (mounted) render(); } }); } catch (e) {} }
}

/* ---------- stato ---------- */
function newState() {
  return { store: loadStore(), user: null, screen: 'boot', stack: [], pairs: null, pid: null, nx: null, view: null, busy: false, err: '', info: '', conn: 'ok',
    authTab: 'login', email: '', rulesOld: false, tick: 0, pubBusy: false, lastPubKey: '' };
}
function go(screen, push) { if (push !== false && S.screen && S.screen !== 'boot' && S.screen !== screen) S.stack.push(S.screen); S.screen = screen; S.err = ''; S.info = ''; render(true); }
function back() { S.screen = S.stack.pop() || 'insieme'; S.err = ''; S.info = ''; render(true); }
function home() { S.stack = []; S.screen = rootFor(); S.err = ''; render(true); }
function rootFor() { if (!S.user) return 'auth'; if (!S.user.verified) return 'verify'; return 'insieme'; }
function theme(t) { if (W.tvaDS && W.tvaDS.theme) W.tvaDS.theme.set(t); S.store.theme = t; saveStore(); root.setAttribute('data-t', t); if (W.tvaF3ChatUI) W.tvaF3ChatUI.theme(t); else { try { var b = JSON.parse(lsGet('marvel-ultimate-timeline-friends3-bk-v1') || 'null') || { v: 1, th: t, nt: [], ar: [] }; b.th = t; lsSet('marvel-ultimate-timeline-friends3-bk-v1', JSON.stringify(b)); } catch (e) {} } render(); }
function run(fn, okMsg) {
  if (S.busy) return Promise.resolve(); S.busy = true; S.err = ''; S.info = ''; render();
  return Promise.resolve().then(fn).then(function (r) { S.busy = false; if (okMsg) S.info = okMsg; render(); return r; }, function (e) { S.busy = false; S.err = C.errText(e); if (e && e.code === 'f3/timeout') S.err = 'Nessuna conferma dal server. Controlla lo stato qui sotto prima di riprovare.'; render(); });
}

/* ---------- ciclo di vita: account → Nexus ---------- */
function stop() { unsubs.forEach(function (f) { try { f(); } catch (e) {} }); unsubs = []; }
function onUser(u) {
  stop(); S.user = u; S.pairs = null; S.pid = null; S.nx = null; S.view = null; if (W.tvaF3ChatUI) W.tvaF3ChatUI.reset(); if (W.tvaF3ActUI) W.tvaF3ActUI.reset();
  if (!u) { S.screen = 'auth'; S.stack = []; render(true); return; }
  if (!u.verified) { S.screen = 'verify'; S.stack = []; render(true); return; }
  if (S.screen === 'auth' || S.screen === 'verify' || S.screen === 'boot') S.screen = 'insieme';
  startData(); render(true);
}
function startData() {
  unsubs.push(Net.nexus.watchPairs(S.user.uid, function (list, e) {
    if (!list) { S.err = C.errText(e); render(); return; }
    S.pairs = list; var pid = list.length ? list[0].pid : null;
    if (pid !== S.pid) { watchNx(pid); }
    render();
  }));
  startPoll();
}
var pollT = 0;
function startPoll() {                          /* l'invitato scopre la conferma provando a leggere meta; ogni 5 s finché è in attesa */
  clearInterval(pollT);
  pollT = setInterval(function () {
    ensureTessera(); if (S.view && S.view.kind === 'active') reconcile();      /* la privacy della Tessera può cambiare senza evento: rilettura periodica */
    S.tick++; if (S.screen === 'insieme' && S.view && S.view.kind === 'solo' && S.store.inv[S.pid]) render();
    var p = S.store.pend; if (!p || !S.user || !S.user.verified || !Net.online()) return;
    Net.nexus.probeMember(p.pid).then(function (ok) { if (!ok) return Net.nexus.probeJoin(p.pid, S.user.uid).then(function (r) { if (r.exists === false && S.store.pend && S.store.pend.pid === p.pid) { S.store.pend = null; saveStore(); S.info = 'La richiesta non è più valida: è stata rifiutata o il Nexus è stato annullato. Puoi inserire un altro codice.'; render(true); } }); return Net.nexus.linkUserPair(S.user.uid, p.pid).then(function () { S.store.pend = null; saveStore(); toast('Legame creato.'); }, function () {}); });
  }, 5000);
}
function watchNx(pid) {
  S.pid = pid; S.nx = null; S.view = null; S.evSig = undefined; if (!pid) return;
  unsubs.push(Net.nexus.watchNexus(pid, S.user.uid, function (snap) { if (S.pid !== pid) return;   /* ascoltatore di un Nexus non più corrente: mai sovrascrivere lo stato del Nexus attuale */
    S.nx = snap; S.rulesOld = snap.errors && (snap.errors.join === 'PERMISSION_DENIED' && snap.meta && snap.meta.createdBy === S.user.uid && snap.meta.state === 'active' && !snap.meta.partner); var ps = S.view ? S.view.kind + (S.view.blockedByMe ? 'm' : '') + (S.view.blockedByPartner ? 'p' : '') : ''; S.view = C.nexusView(snap); var ns = S.view ? S.view.kind + (S.view.blockedByMe ? 'm' : '') + (S.view.blockedByPartner ? 'p' : '') : ''; afterNx(); render(ps !== ns && ps !== ''); }));
}
function myConsent() { return C.sanitizeConsent(S.store.consent[S.pid]); }
function afterNx() {
  var v = S.view, pid = S.pid; if (!v || !pid) return;
  if (v.partner && S.nx && S.nx.cards && S.nx.cards[v.partner] && S.nx.cards[v.partner].n) { var c = S.store.cache[pid]; if (!c || c.pn !== S.nx.cards[v.partner].n || c.seen !== 1) { S.store.cache[pid] = { pn: C.cut(S.nx.cards[v.partner].n, 20), seen: 1 }; saveStore(); } }
  if (v.kind === 'closed' && myConsent().minimal) { S.store.consent[pid] = C.sanitizeConsent(null); saveStore(); }          /* nuova condivisione solo con nuovo consenso esplicito */
  var sig = v.kind + '|' + (v.blockedByMe ? 1 : 0) + '|' + (v.blockedByPartner ? 1 : 0), prev = S.evSig;                 /* Comunicazioni: cambi del legame (solo dopo la prima lettura) */
  if (prev !== undefined && prev !== sig && W.tvaF3ChatUI) {
    var N = W.tvaF3ChatUI.note, id = 'lg:' + pid + ':' + sig + ':' + Math.floor(Date.now() / 60000), pk = prev.split('|');
    if (v.kind !== pk[0]) { if (v.kind === 'active') N('conferma', id, 'Legame attivo', 'Il Nexus privato è attivo.', pid); else if (v.kind === 'closed') N('legame', id, 'Legame chiuso', 'Nessun dato viene più condiviso finché non lo riattivate entrambi.', pid); else N('legame', id, 'Il legame è cambiato', '', pid); }
    if (v.blockedByPartner && pk[2] !== '1') N('sicurezza', id + 'b', 'Sei stato bloccato', 'Chat e condivisione sono sospese.', pid);
    if (v.blockedByMe && pk[1] !== '1') N('sicurezza', id + 'm', 'Hai attivato un blocco', 'Chat e condivisione sono sospese.', pid);
  }
  S.evSig = sig; if (W.tvaF3ChatUI) W.tvaF3ChatUI.onNexus();
  if (v.kind === 'active' && !v.blockedByMe && !v.blockedByPartner) reconcile();
  if (v.kind === 'solo' && S.store.inv[pid] && !remain(S.store.inv[pid].exp)) { delete S.store.inv[pid]; saveStore(); }
}
function cardKey(c) { var o = {}, k; Object.keys(c || {}).sort().forEach(function (x) { if (x !== 'rev') o[x] = c[x]; }); return JSON.stringify(o); }
/* ---------- revoca della card: tre stati distinti, persistenti ----------
   locale = decisa su questo dispositivo, non ancora inviata o non ancora confermata; attesa = invio fallito o offline, si riprova da sola; confermata = il server ha accettato la scrittura. */
var RETRY_S = [4, 10, 30, 60, 120, 300];
function pendingOut() { var o = S && S.store.out || {}; return Object.keys(o).some(function (k) { return o[k].st !== 'confermata'; }); }
function markOut(st) {
  if (!S || !S.pid) return; var o = S.store.out[S.pid];
  if (o && o.st === st && st !== 'attesa') return;
  if (!o || (o.st === 'confermata' && st !== 'confermata')) o = { kind: 'ritiro', st: st, at: Date.now(), cat: 0, n: 0 };
  o.st = st; if (st === 'confermata' && W.tvaF3ChatUI) W.tvaF3ChatUI.note('sync', 'sync:' + S.pid + ':' + Math.floor(Date.now() / 60000), 'Condivisione aggiornata', 'La modifica alla tua Tessera condivisa è stata confermata dal server.', S.pid); if (st === 'confermata') { o.cat = Date.now(); o.n = 0; } S.store.out[S.pid] = o; saveStore();
}
function idleCheck() {                           /* sincronizzazione senza interfaccia: si ferma quando non c'è più nulla da inviare */
  clearTimeout(S && S.idleT); if (!S || mounted || !S.syncOn) return;
  S.idleT = setTimeout(function () { if (mounted || pendingOut() || S.pubBusy) return idleCheck(); stop(); clearInterval(pollT); pollT = 0; S.syncOn = false; S.dormant = true; S.pid = null; S.nx = null; S.view = null; if (unsubTess) { try { unsubTess(); } catch (e) {} unsubTess = null; } }, 30000);
}
function kick() { if (S && S.user && S.user.verified && S.pid && Net.online()) { S.nextTry = 0; reconcile(true); } }
/* allinea la card nel cloud al consenso locale: pubblica solo ciò che è consentito; ritira il resto (anche una card rimasta da un legame precedente) */
function reconcile(force) {
  if (S.pubBusy || !S.user || !S.pid) return;
  var lk = S.store.link, so = readSource(); if (lk && so.vid && lk.vid !== so.vid) return;                   /* identità locale cambiata: nessuna pubblicazione */
  if (!so.src && myConsent().minimal) return;                                                                /* Tessera non ancora leggibile: mai ritirare per un dato mancante */
  var cur = S.nx && S.nx.cards ? S.nx.cards[S.user.uid] : null, want = so.src ? C.buildCard(so.src, myConsent(), ((cur && cur.rev) | 0) + 1) : null;
  var key = want ? cardKey(want) : 'none:' + !!cur, o = S.store.out[S.pid];
  if ((want && cur && cardKey(cur) === cardKey(want)) || (!want && !cur)) { if (o && o.st !== 'confermata') { markOut('confermata'); idleCheck(); if (mounted) render(); } return; }
  var shrink = !!cur && (!want || Object.keys(cur).some(function (k) { return k !== 'rev' && !(k in want); }));
  if (shrink) { var cs = o && o.st; if (!Net.online()) markOut('attesa'); else if (!cs || cs === 'confermata') markOut('local'); if (mounted) render(); }       /* «in attesa» resta tale finché il server non conferma */
  if (!Net.online()) { if (shrink || pendingOut()) schedRetry(); return; }                                   /* offline: nulla viene perso, si riprova alla riconnessione */
  if (!force && S.nextTry && Date.now() < S.nextTry) return;
  if (S.lastPubKey === key + '|' + (cur ? cur.rev : 0)) return;
  if (!force && !shrink && want && cur && Date.now() - (S.lastPubAt || 0) < 8000) { clearTimeout(S.rT); S.rT = setTimeout(function () { reconcile(); }, 8200 - (Date.now() - (S.lastPubAt || 0))); return; }                     /* variazioni frequenti (es. XP): al massimo una scrittura ogni 8 s; il ritiro non è mai ritardato */
  S.lastPubKey = key + '|' + (cur ? cur.rev : 0); S.pubBusy = true; S.lastPubAt = Date.now();
  var p = want ? Net.nexus.publishCard(S.pid, S.user.uid, want) : Net.nexus.removeCard(S.pid, S.user.uid);
  p.then(function () {
    S.pubBusy = false; S.retryN = 0; S.nextTry = 0; clearTimeout(S.rT2); S.pubErr = null;
    if (shrink || pendingOut()) { markOut('confermata'); if (mounted) toast('Revoca confermata dal server.'); }
    idleCheck(); if (mounted) render();
  }, function (e) {
    S.pubBusy = false; S.lastPubKey = ''; S.pubErr = { code: String((e && e.code) || 'error'), at: Date.now() };
    if (e && /PERMISSION_DENIED/.test(String(e.code))) { S.rulesOld = true; S.err = C.errText({ code: 'f3/rules-old' }); }
    else { if (shrink || pendingOut()) markOut('attesa'); schedRetry(); }
    if (mounted) render();
  });
}
function schedRetry() {                           /* nuovo tentativo automatico con attesa crescente (4 s … 5 min); alla riconnessione parte subito */
  if (!S || S.rT2Set) return; var n = Math.min(S.retryN | 0, RETRY_S.length - 1), d = RETRY_S[n] * 1000; S.retryN = (S.retryN | 0) + 1; S.nextTry = Date.now() + d;
  var o = S.store.out[S.pid]; if (o && o.st === 'attesa') { o.n = Math.min(99, (o.n | 0) + 1); saveStore(); }
  S.rT2Set = true; clearTimeout(S.rT2); S.rT2 = setTimeout(function () { S.rT2Set = false; S.nextTry = 0; reconcile(true); }, d);
}
function revokeLabel() {
  var o = S && S.pid && S.store.out[S.pid]; if (!o) return null;
  if (o.st === 'local') return { cls: 'am', icon: 'refresh', t: 'Revoca registrata su questo dispositivo', d: 'L’invio al server è in corso. Finché non è confermato, l’altra persona potrebbe ancora vedere il dato.' };
  if (o.st === 'attesa') return { cls: 'bad', icon: 'alert', t: 'Revoca in attesa di connessione', d: 'Il server non l’ha ancora ricevuta' + (o.n ? ' (tentativo ' + o.n + ')' : '') + '. Riproverò da solo e appena torni online. Nulla va perso.' };
  return { cls: 'ok', icon: 'check', t: 'Revoca confermata dal server', d: o.cat ? 'Il server ha accettato la modifica il ' + new Date(o.cat).toLocaleString('it-IT') + '.' : '' };
}

/* ---------- azioni ---------- */
var A = {
  login: function () { var f = root.querySelector('#f3e'), g = root.querySelector('#f3p'); S.email = f.value; return run(function () { return Net.auth.login(f.value, g.value); }); },
  register: function () {
    var f = root.querySelector('#f3e'), g = root.querySelector('#f3p'), g2 = root.querySelector('#f3p2'); S.email = f.value;
    if (g.value !== g2.value) { S.err = 'Le due password non coincidono.'; render(); return; }
    return run(function () { return Net.auth.register(f.value, g.value); });
  },
  reset: function () { var f = root.querySelector('#f3e'); S.email = f.value; return run(function () { return Net.auth.reset(f.value); }, 'Se l’indirizzo è registrato, riceverai un’e-mail con il link per scegliere una nuova password.'); },
  resend: function () { return run(function () { return Net.auth.resend(); }, 'E-mail di verifica inviata. Controlla anche la cartella dello spam.'); },
  verified: function () { return run(function () { return Net.auth.refreshVerified().then(function (v) { if (!v) { S.info = 'L’e-mail non risulta ancora verificata: apri il link ricevuto, poi riprova.'; return; } S.user = Object.assign({}, S.user, { verified: true }); onUser(S.user); }); }); },
  logout: function () { return confirmDlg('Disconnettersi?', 'Esci dal tuo account Friends su questo dispositivo. Tessera, Variante e dati locali non vengono toccati.', 'Disconnetti', false).then(function (ok) { if (!ok) return; clearInterval(pollT); Net.auth.logout().then(function () { S.stack = []; }); }); },
  linkId: function () {
    var so = readSource(); if (!so.ready || !so.vid) { S.err = 'Tessera non disponibile.'; render(); return; }
    S.store.link = { uid: S.user.uid, vid: so.vid, tid: /^VAR-[0-9]{6}$/.test(so.tid || '') ? so.tid : '', at: Date.now() }; saveStore(); S.info = 'Account collegato alla tua Tessera.'; render();
  },
  unlink: function () { return confirmDlg('Scollegare questo dispositivo?', 'Viene rimosso solo il collegamento locale tra l’account e la Tessera. Il Nexus nel cloud e la tua Tessera non vengono modificati.', 'Scollega', true).then(function (ok) { if (!ok) return; S.store.link = null; saveStore(); render(); }); },
  create: function () { return run(function () { return Net.nexus.create(S.user.uid).then(function (pid) { return Net.nexus.invite(S.user.uid, pid).then(function (inv) { S.store.inv[pid] = { text: inv.text, h: inv.h, exp: inv.exp }; saveStore(); }); }); }, 'Nexus creato. Condividi il codice con la persona che vuoi invitare.'); },
  newInvite: function () { return run(function () { return Net.nexus.invite(S.user.uid, S.pid).then(function (inv) { S.store.inv[S.pid] = { text: inv.text, h: inv.h, exp: inv.exp }; saveStore(); }); }, 'Nuovo codice generato (valido 24 ore, monouso).'); },
  revoke: function () { var i = S.store.inv[S.pid]; if (!i) return; return confirmDlg('Revocare il codice?', 'Il codice smetterà di funzionare subito. Potrai generarne uno nuovo.', 'Revoca', true).then(function (ok) { if (!ok) return; return run(function () { return Net.nexus.revoke(i.h).then(function () { delete S.store.inv[S.pid]; saveStore(); }); }, 'Codice revocato.'); }); },
  copy: function (text) { try { W.navigator.clipboard.writeText(text).then(function () { toast('Codice copiato'); }, function () { toast('Copia non riuscita: selezionalo e copialo a mano.'); }); } catch (e) { toast('Copia non riuscita: selezionalo e copialo a mano.'); } },
  accept: function () {
    var f = root.querySelector('#f3t'); var txt = f.value;
    return run(function () { return Net.nexus.accept(S.user.uid, txt).then(function (r) { S.store.pend = { pid: r.pid, h: r.h, ts: r.ts }; saveStore(); S.screen = 'insieme'; S.stack = []; }); }, 'Richiesta inviata. Il creatore del Nexus deve ora confermare: lo scoprirai qui.');
  },
  /* F2-01: ritirare la richiesta significa togliere DAVVERO il nodo `join` dal server (prima si dimenticava solo la copia locale e il creatore poteva ancora confermarla) */
  cancelPend: function () {
    var p = S.store.pend; if (!p) return;
    return confirmDlg('Ritirare la richiesta?', 'La richiesta viene tolta anche dal server: il creatore non potrà più confermarla. Potrai inserire un altro codice.', 'Ritira la richiesta', true).then(function (ok) {
      if (!ok) return;
      return run(function () {
        return Net.nexus.dropJoin(p.pid, S.user.uid).then(function () { S.store.pend = null; saveStore(); }, function (e) {
          if (e && e.code === 'f3/offline') throw e;
          return Net.nexus.probeJoin(p.pid, S.user.uid).then(function (r) { if (r.exists === false) { S.store.pend = null; saveStore(); return; } throw e; });   /* già sparita (rifiutata o Nexus annullato): nulla da ritirare */
        });
      }, 'Richiesta ritirata. Puoi inserire un altro codice.');
    });
  },
  rejectJoin: function (p) { return confirmDlg('Rifiutare la richiesta?', 'La richiesta viene tolta. Il codice, se ancora valido, resta utilizzabile da chi lo ha ricevuto.', 'Rifiuta', true).then(function (ok) { if (ok) return run(function () { return Net.nexus.dropJoin(S.pid, p.uid); }, 'Richiesta rifiutata.'); }); },
  /* F2-01: annullamento di un Nexus SENZA partner (una scrittura atomica: Nexus, richieste, tua card, indice, invito); torna alla scelta iniziale */
  cancelNexus: function () {
    var v = S.view, pid = S.pid; if (!v || v.kind !== 'solo' || !pid) return;
    return confirmDlg('Annullare questo Nexus?', 'Il Nexus senza partner viene eliminato e torni alla scelta iniziale. Chi aveva già inviato una richiesta non potrà più entrare.', 'Annulla il Nexus', true, ['Disponibile solo finché non c’è una seconda persona', 'Account, Tessera, XP, progressi e ricompense restano intatti', 'Potrai creare un nuovo Nexus o accettare un invito']).then(function (ok) {
      if (!ok) return;
      return run(function () {
        var inv = S.store.inv[pid], joins = Object.keys(S.nx && S.nx.join || {}).filter(function (k) { return k !== S.user.uid; }), card = !!(S.nx && S.nx.cards && S.nx.cards[S.user.uid]);
        /* le regole accettano l'annullamento solo se la scrittura toglie TUTTO (meta, membro, indice, richieste, scheda): se nel frattempo è arrivata
           una nuova richiesta (o l'invito era già revocato) si rilegge l'elenco aggiornato e si riprova, fino a 4 volte; un Nexus a due non si annulla mai. */
        function attempt(n, jl, useH) {
          return Net.nexus.cancel(S.user.uid, pid, { joins: jl, card: card, h: useH && inv ? inv.h : null }).catch(function (e) {
            if (!/PERMISSION|permission/i.test((e && e.code) || '') || n >= 4) throw e;
            return Net.nexus.joinList(pid).then(function (fresh) { return attempt(n + 1, fresh.filter(function (k) { return k !== S.user.uid; }), n === 0 ? false : useH); });
          });
        }
        return attempt(0, joins, true).catch(function (e) { if (/PERMISSION|permission/i.test((e && e.code) || '')) { var x = new Error('f3/cancel-denied'); x.code = 'f3/cancel-denied'; throw x; } throw e; }).then(function () { delete S.store.inv[pid]; delete S.store.consent[pid]; delete S.store.out[pid]; delete S.store.cache[pid]; saveStore(); S.stack = []; S.screen = 'insieme'; });
      }, 'Nexus annullato. Puoi crearne uno nuovo o inserire un invito.');
    });
  },
  confirmJoin: function (p) {
    return confirmDlg('Creare il legame?', 'Confermi che questa richiesta arriva dalla persona che hai invitato. Il legame avrà due soli membri e il codice non potrà più essere usato.', 'Conferma e crea il legame', false, ['Richiesta ricevuta ' + new Date(p.ts).toLocaleString('it-IT'), 'Non è possibile aggiungere un terzo membro']).then(function (ok) {
      if (!ok) return; return run(function () { return Net.nexus.confirm(S.pid, p.uid, p.h).then(function () { delete S.store.inv[S.pid]; saveStore(); }); }, 'Legame creato.');
    });
  },
  close: function () {
    var v = S.view; if (!v) return;
    return confirmDlg('Uscire dal Nexus?', 'Il legame viene chiuso. Non è definitivo.', 'Esci dal Nexus', true, ['Gli accessi cloud di entrambi vengono revocati subito', 'Nessun nuovo contenuto condiviso', 'Si può riattivare solo con il consenso esplicito di entrambi']).then(function (ok) {
      if (!ok) return;
      return run(function () {
        var cur = S.nx && S.nx.cards && S.nx.cards[S.user.uid], pre = cur ? Net.nexus.removeCard(S.pid, S.user.uid).catch(function () {}) : Promise.resolve();
        return pre.then(function () { S.store.consent[S.pid] = C.sanitizeConsent(null); saveStore(); return Net.nexus.close(S.pid, v.rev); });
      }, 'Legame chiuso.');
    });
  },
  consent: function () { return run(function () { return Net.nexus.consent(S.pid, S.user.uid, S.view.rev); }, 'Consenso registrato. Il legame si riattiva quando lo conferma anche l’altra persona.'); },
  withdraw: function () { return run(function () { return Net.nexus.withdraw(S.pid, S.user.uid); }, 'Consenso ritirato.'); },
  reopen: function () { return confirmDlg('Riattivare il Nexus?', 'Entrambi avete dato il consenso: il legame torna attivo con una nuova autorizzazione. Nessun dato viene condiviso finché non lo decidi di nuovo nella tua Tessera.', 'Riattiva', false).then(function (ok) { if (ok) return run(function () { return Net.nexus.reopen(S.pid, S.view.rev); }, 'Legame riattivato.'); }); },
  block: function () { return confirmDlg('Bloccare ' + pname() + '?', 'Impedisce qualsiasi contatto e qualsiasi riattivazione finché il blocco è attivo.', 'Blocca', true, ['Puoi sbloccare in ogni momento', 'Non cancella nulla']).then(function (ok) { if (ok) return run(function () { return Net.nexus.block(S.pid, S.user.uid); }, 'Persona bloccata.'); }); },
  unblock: function () { return run(function () { return Net.nexus.unblock(S.pid, S.user.uid); }, 'Persona sbloccata.'); },
  toggle: function (id) {
    var c = myConsent(), ritiro = false; if (id === 'minimal') { ritiro = c.minimal; c.minimal = !c.minimal; if (!c.minimal) c.fields = {}; } else { if (!c.minimal) return; if (c.fields[id]) { delete c.fields[id]; ritiro = true; } else c.fields[id] = true; }
    S.store.consent[S.pid] = c; if (ritiro) markOut(Net.online() ? 'local' : 'attesa'); else if (S.store.out[S.pid] && S.store.out[S.pid].st === 'confermata') delete S.store.out[S.pid];
    saveStore(); S.lastPubKey = ''; S.nextTry = 0; render(); reconcile(true);
  }
};
/* ---------- F4-01: stato esplicito della condivisione (mai «Condivisa» prima della conferma del server) ---------- */
/* mia: off = non condivisa · sync = in sincronizzazione · ok = condivisa (la card nel server coincide con quella voluta) · err = errore · rev = revocata (revoca confermata dal server) */
function shareState() {
  var v = S.view; if (!v || v.kind !== 'active' || !S.nx) return { k: 'off', t: 'Non condivisa', d: 'Il legame non è attivo.' };
  var c = myConsent(), so = readSource(), cur = S.nx.cards ? S.nx.cards[S.user.uid] : null, o = S.store.out[S.pid];
  if (S.nx.errors && S.nx.errors.cards) return { k: 'err', t: 'Errore di sincronizzazione', d: 'Non riesco a leggere lo stato della condivisione (' + S.nx.errors.cards + '). Riprovo da solo.' };
  if (!c.minimal) { if (o && o.st === 'confermata' && !cur) return { k: 'rev', t: 'Condivisione revocata', d: 'Il server ha confermato il ritiro.' }; if (o && o.st !== 'confermata') return { k: 'sync', t: 'In sincronizzazione', d: 'Il ritiro non è ancora confermato dal server.' }; return { k: 'off', t: 'Non condivisa', d: 'Nulla è condiviso finché non lo decidi.' }; }
  if (!so.src) return { k: 'sync', t: 'In sincronizzazione', d: 'Sto leggendo la tua Tessera.' };
  var want = C.buildCard(so.src, c, 1);
  if (want && cur && cardKey(cur) === cardKey(want)) return { k: 'ok', t: 'Condivisa', d: 'Confermata dal server.' };
  if (S.pubErr && !S.pubBusy) return { k: 'err', t: 'Errore di sincronizzazione', d: S.rulesOld ? 'Il server ha negato l’invio (permesso negato): riapri Friends e riprova.' : 'Invio non riuscito (' + S.pubErr.code + '). Riprovo da solo.' };
  return { k: 'sync', t: 'In sincronizzazione', d: Net.online() ? 'Invio al server in corso.' : 'Offline: si completa alla riconnessione.' };
}
/* del partner: none = non ha condiviso · ok = condivisa · err = non leggibile · rev = revocata dopo essere stata vista */
function partnerState() {
  var v = S.view, pc = v && S.nx && S.nx.cards ? S.nx.cards[v.partner] : null, ch = S.store.cache[S.pid];
  if (pc) return { k: 'ok', t: 'Condivisa', d: '' };
  if (S.nx && S.nx.errors && S.nx.errors.cards) return { k: 'err', t: 'Errore di sincronizzazione', d: 'Non riesco a leggere la sua Tessera. Riprovo da solo.' };
  if (ch && ch.seen === 1) return { k: 'rev', t: 'Condivisione revocata', d: pname() + ' ha ritirato la condivisione della Tessera.' };
  return { k: 'none', t: 'Non condivisa', d: pname() + ' non ha ancora condiviso la sua Tessera.' };
}
function pname() { var c = S.nx && S.nx.cards && S.view && S.view.partner ? S.nx.cards[S.view.partner] : null; return (c && c.n) || (S.store.cache[S.pid] && S.store.cache[S.pid].pn) || 'l’altra persona'; }

/* ---------- viste ---------- */
function field(id, label, type, ph, extra) { return [h('label', { class: 'f3l', for: id, text: label }), h('input', Object.assign({ class: 'f3in', id: id, type: type, placeholder: ph || '', autocomplete: type === 'password' ? 'current-password' : (type === 'email' ? 'email' : 'off'), autocapitalize: 'none', spellcheck: 'false' }, extra || {}))]; }
function msgs() { return [S.err ? h('div', { class: 'f3err', role: 'alert', text: S.err }) : null, S.info ? h('div', { class: 'f3ok', role: 'status', text: S.info }) : null]; }
function submitOnEnter(root_, fn) { root_.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); fn(); } }); }

function vAuth() {
  var reg = S.authTab === 'register', box = h('div', { class: 'card' });
  var tabs = h('div', { class: 'tabs2', role: 'tablist' }, [['login', 'Accedi'], ['register', 'Registrati']].map(function (t) { return h('button', { type: 'button', role: 'tab', 'aria-selected': S.authTab === t[0] ? 'true' : 'false', text: t[1], onclick: function () { S.authTab = t[0]; S.err = ''; S.info = ''; render(true); } }); }));
  var kids = [tabs, h('p', { class: 'small mute', style: 'margin:12px 0 0', text: reg ? 'Crea l’account per usare Friends. Ti invieremo un’e-mail di verifica: senza verifica non puoi creare né accettare inviti.' : 'Accedi con l’e-mail del tuo account Friends. Il resto dell’app funziona anche senza accesso.' })];
  kids = kids.concat(field('f3e', 'E-mail', 'email', 'nome@esempio.it', { value: S.email || '' }));
  kids = kids.concat(field('f3p', 'Password', 'password', reg ? 'almeno 8 caratteri' : '', { autocomplete: reg ? 'new-password' : 'current-password' }));
  if (reg) kids = kids.concat(field('f3p2', 'Ripeti la password', 'password', '', { autocomplete: 'new-password' }));
  kids = kids.concat(msgs());
  kids.push(h('div', { class: 'stack', style: 'margin-top:14px' }, [btn('p w', reg ? 'Crea account' : 'Accedi', reg ? A.register : A.login, { disabled: S.busy }), !reg ? btn('g w', 'Password dimenticata', function () { go('reset'); }) : null]));
  kids.forEach(function (k) { if (k) box.appendChild(k); }); submitOnEnter(box, reg ? A.register : A.login);
  return { t: 'Friends', s: 'Accedi o crea il tuo account', root: true, b: [intro(), box] };
}
function intro() { return h('div', { class: 'card flat ctr' }, [h('h3', { text: 'Il tuo Nexus privato' }), h('p', { class: 'small mute', style: 'margin:6px 0 0', text: 'Un legame tra due sole persone. Nessuna directory, nessun profilo pubblico: ciò che condividi lo decidi tu, campo per campo.' })]); }
function vReset() {
  var box = h('div', { class: 'card' }, [h('p', { class: 'small mute', style: 'margin:0', text: 'Inserisci l’e-mail dell’account: ti invieremo un link per scegliere una nuova password.' })]);
  field('f3e', 'E-mail', 'email', 'nome@esempio.it', { value: S.email || '' }).forEach(function (k) { box.appendChild(k); }); msgs().forEach(function (k) { if (k) box.appendChild(k); });
  box.appendChild(h('div', { class: 'stack', style: 'margin-top:14px' }, [btn('p w', 'Invia il link', A.reset, { disabled: S.busy })])); submitOnEnter(box, A.reset);
  return { t: 'Recupero password', s: 'Nessuna modifica alla Tessera', up: 'auth', b: [box] };
}
function vVerify() {
  var u = S.user;
  return { t: 'Verifica l’e-mail', s: 'Ultimo passo', root: true, b: [h('div', { class: 'card' }, [
    h('div', { class: 'steps' }, [h('i', { class: 'on' }), h('i', { class: 'on' }), h('i')]),
    h('div', { class: 'tl', style: 'margin-top:12px' }, [
      h('div', { class: 'ok' }, [h('b', { text: '1. Account creato' }), h('div', { class: 'small mute', text: u.email })]),
      h('div', {}, [h('b', { text: '2. Apri il link nell’e-mail' }), h('div', { class: 'small mute', text: 'Controlla anche lo spam. Il link va aperto dal browser.' })]),
      h('div', {}, [h('b', { text: '3. Torna qui e conferma' }), h('div', { class: 'small mute', text: 'Serve per creare un Nexus o accettare un invito.' })])]),
    msgs()[0], msgs()[1],
    h('div', { class: 'stack', style: 'margin-top:12px' }, [btn('p w', 'Ho verificato', A.verified, { disabled: S.busy, icon: 'check' }), btn('w', 'Reinvia l’e-mail', A.resend, { disabled: S.busy }), btn('g w', 'Usa un altro account', A.logout)])])] };
}

function identityLine() {
  var so = readSource(), lk = S.store.link, st = 'none';
  if (lk) st = lk.uid !== S.user.uid ? 'foreign' : (so.vid && lk.vid !== so.vid ? 'changed' : 'ok');
  return { so: so, lk: lk, st: st };
}
function vInsieme() {
  var v = S.view, body = [], id = identityLine();
  if (id.st === 'none') body.push(linkCard(id)); else if (id.st !== 'ok') body.push(linkCard(id));
  if (S.pairs === null) return { t: 'Insieme', s: 'Caricamento…', nav: 'insieme', root: true, b: [h('div', { class: 'card flat ctr small mute', text: 'Caricamento del Nexus…' })] };
  var pend = S.store.pend;
  var none = !v || v.kind === 'none';        /* F2-01: dopo l'annullamento il Nexus non esiste più (kind 'none') → di nuovo la scelta iniziale */
  if (none && pend) body.push(pendCard(pend));
  else if (none) body.push(noNexus());
  else if (v.kind === 'solo') body.push(soloCard(v));
  else if (v.kind === 'active') body.push(activeCard(v));
  else if (v.kind === 'closed') body.push(closedCard(v));
  var dashOn = !!(v && v.kind === 'active' && !v.blockedByMe && !v.blockedByPartner);
  if (dashOn && !actOk) ensureAct().then(function (ok) { if (ok && S && S.screen === 'insieme') render(true); });
  return { t: 'Insieme', s: v && v.kind === 'active' ? 'Il tuo Nexus' : 'Nexus privato', nav: 'insieme', root: true, act: dashOn && actOk ? 'dash' : '', b: body };
}
function linkCard(id) {
  var so = id.so, t = { none: ['Collega l’account alla tua Tessera', 'L’identità resta una sola: Friends legge nome, codice VAR-ID e Variante dalla tua Tessera e non crea un secondo profilo.'], foreign: ['Dispositivo collegato a un altro account', 'Questo dispositivo è collegato a un altro account Friends. Non viene condiviso nulla finché non scolleghi o accedi con l’account giusto.'], changed: ['La Tessera su questo dispositivo è cambiata', 'L’ID Variante locale è diverso da quello collegato all’account (nuovo dispositivo o backup). Nessuna condivisione finché non scegli.'] }[id.st];
  var kids = [h('div', { class: 'row' }, [h('span', { class: 'gold' }, [ic('link')]), h('div', { class: 'sp' }, [h('b', { text: t[0] }), h('div', { class: 'small mute', text: t[1] })])])];
  if (id.st === 'none' && so.src) kids.push(h('div', { class: 'small', style: 'margin-top:8px', text: 'Variante: ' + so.src.nome + (so.tid ? ' · ' + so.tid : '') }));
  if (id.st === 'none' || id.st === 'changed') {
    var lb = btn('p w', id.st === 'none' ? 'Collega' : 'Ricollega a questa Tessera', A.linkId, { disabled: !so.src });
    var why = !so.src ? h('div', { class: 'small mute f3why', id: 'f3LinkWhy', role: 'note' }, [h('b', { text: 'Perché è spento: ' }), 'Friends non legge ancora la tua Tessera su questo dispositivo, e senza Tessera non c’è nulla da collegare. Aprila una volta e poi torna qui.']) : null;
    if (why) lb.setAttribute('aria-describedby', 'f3LinkWhy');
    var openT = !so.src ? btn('g w', 'Apri «La mia Tessera»', function () { try { close(); } catch (e) {} try { var t = D.getElementById('appTabTessera'); if (t) t.click(); } catch (e) {} }, { icon: 'user' }) : null;
    kids.push(h('div', { class: 'stack', style: 'margin-top:10px' }, [lb, why, openT, id.st === 'changed' ? btn('g w', 'Scollega', A.unlink) : null]));
  }
  else kids.push(h('div', { class: 'stack', style: 'margin-top:10px' }, [btn('g w', 'Scollega questo dispositivo', A.unlink)]));
  return h('div', { class: 'card wide' }, kids);
}
function noNexus() {
  return h('div', { class: 'stack' }, [
    h('div', { class: 'card empty' }, [bond(false), h('h3', { text: 'Nessun Nexus' }), h('p', { class: 'small mute', text: 'Crea un legame privato per due, oppure accetta l’invito che hai ricevuto.' })]),
    h('div', { class: 'dual' }, [btn('p w', 'Crea il tuo Nexus', A.create, { disabled: S.busy, icon: 'plus' }), btn('w', 'Ho un invito', function () { go('accetta'); }, { icon: 'link' })]), msgs()[0], msgs()[1]]);
}
function pendCard(p) {
  return h('div', { class: 'card' }, [h('div', { class: 'steps' }, [h('i', { class: 'on' }), h('i', { class: 'on' }), h('i')]), h('div', { class: 'tl', style: 'margin-top:12px' }, [
    h('div', { class: 'ok' }, [h('b', { text: '1. Invito accettato' }), h('div', { class: 'small mute', text: 'La tua richiesta è stata inviata.' })]),
    h('div', {}, [h('b', { text: '2. In attesa del creatore' }), h('div', { class: 'small mute', text: 'Deve confermare per creare il legame. Questa schermata si aggiorna da sola.' })]),
    h('div', {}, [h('b', { text: '3. Legame creato' }), h('div', { class: 'small mute', text: 'Solo allora potrai condividere la tua Tessera.' })])]),
    h('div', { class: 'stack', style: 'margin-top:12px' }, [btn('g w', 'Annulla la richiesta', A.cancelPend)])]);
}
function soloCard(v) {
  var i = S.store.inv[S.pid], rem = i ? remain(i.exp) : null, kids = [];
  kids.push(h('div', { class: 'card' }, [h('div', { class: 'lbl', text: 'Codice invito' }),
    i && rem ? h('div', { class: 'code', style: 'margin-top:8px;font-size:1.05rem;letter-spacing:.08em;word-break:break-all', 'aria-label': 'Codice invito', text: i.text }) : h('p', { class: 'small mute', style: 'margin:8px 0 0', text: i ? 'Il codice è scaduto.' : 'Nessun codice attivo. Generane uno per invitare una persona.' }),
    i && rem ? h('div', { class: 'row wrap', style: 'margin-top:10px;justify-content:center' }, [chip('am', 'Scade tra ' + rem, 'clock'), chip('', 'Monouso', 'lock'), chip('', '2 membri al massimo', 'user')]) : null,
    h('div', { class: 'stack', style: 'margin-top:12px' }, [
      i && rem ? btn('p w', 'Copia il codice', function () { A.copy(i.text); }, { icon: 'share' }) : null,
      btn(i && rem ? 'w' : 'p w', i && rem ? 'Genera un nuovo codice' : 'Genera il codice', A.newInvite, { disabled: S.busy, icon: 'refresh' }),
      i && rem ? btn('g w', 'Revoca il codice', A.revoke, { disabled: S.busy }) : null]),
    h('p', { class: 'small mute', style: 'margin:10px 0 0', text: 'Invia il codice con un canale privato. Chi lo riceve lo inserisce in «Ho un invito»; tu confermi la richiesta qui sotto.' })]));
  kids.push(h('div', { class: 'card' }, [h('div', { class: 'lbl', text: 'Richieste' })].concat(
    S.rulesOld ? [h('p', { class: 'small', style: 'margin:8px 0 0', text: C.errText({ code: 'f3/rules-old' }) })] :
    v.pending.length ? v.pending.map(function (p, n) { return h('div', { class: 'fld' }, [h('span', { class: 'f3av', 'aria-hidden': 'true', text: '?' }), h('div', { class: 'sp' }, [h('b', { text: 'Richiesta ' + (n + 1) }), h('div', { class: 'small mute', text: 'Ricevuta il ' + new Date(p.ts).toLocaleString('it-IT') })]), btn('g sm', 'Rifiuta', function () { A.rejectJoin(p); }, { disabled: S.busy }), btn('p sm', 'Conferma', function () { A.confirmJoin(p); }, { disabled: S.busy })]); })
      : [h('p', { class: 'small mute', style: 'margin:8px 0 0', text: 'Nessuna richiesta. Quando la persona inserisce il codice, la vedrai qui.' })])));
  kids.push(h('div', { class: 'card' }, [h('div', { class: 'lbl', text: 'Cambiare idea?' }), h('p', { class: 'small mute', style: 'margin:6px 0 10px', text: 'Puoi annullare questo Nexus finché non c’è una seconda persona: torni alla scelta iniziale (crea un Nexus o inserisci un invito ricevuto). Account, Tessera, XP, progressi e ricompense non vengono toccati.' }), btn('w d', 'Annulla il Nexus e torna alla scelta iniziale', A.cancelNexus, { disabled: S.busy, icon: 'out' })]));
  kids.push(msgs()[0], msgs()[1]);
  return h('div', { class: 'stack' }, kids);
}
function bond(on) {
  var s = D.createElementNS(NS, 'svg'); s.setAttribute('class', 'bondsvg'); s.setAttribute('viewBox', '0 0 96 56'); s.setAttribute('aria-hidden', 'true');
  function el(n, a) { var e = D.createElementNS(NS, n); Object.keys(a).forEach(function (k) { e.setAttribute(k, a[k]); }); s.appendChild(e); return e; }
  el('circle', { cx: 35, cy: 28, r: 19, fill: 'none', stroke: 'var(--gold)', 'stroke-width': 2.2, opacity: on ? 1 : .5 });
  el('circle', { cx: 61, cy: 28, r: 19, fill: 'none', stroke: '#8fcdf0', 'stroke-width': 2.2, opacity: on ? 1 : .5, 'stroke-dasharray': on ? '' : '4 5' });
  if (on) el('path', { d: 'M48 12.6a19 19 0 0 1 0 30.8', fill: 'none', stroke: 'var(--amb)', 'stroke-width': 2.8, 'stroke-linecap': 'round' });
  return s;
}
function stChip(st) { var cls = { ok: 'ok', sync: 'am', err: 'bad', off: '', rev: 'am', none: '' }; return h('span', { class: 'chip ' + cls[st.k], 'data-state': st.k }, [ic(st.k === 'ok' ? 'check' : st.k === 'err' ? 'alert' : 'clock'), st.t]); }
function activeCard(v) {
  var me = readSource(), myName = me.src ? me.src.nome : 'Tu', pn = pname(), cards = S.nx.cards || {}, pc = cards[v.partner], mine = cards[S.user.uid], ss = shareState(), ps = partnerState(), blocked = v.blockedByMe || v.blockedByPartner;
  function member(name, partner, sub, lv, act, avId) { return h('div', { class: 'pm' + (partner ? ' b' : '') }, [av(name, partner, true, avId), h('b', { class: 'nm', text: name }), h('span', { class: 'sb', text: sub }), typeof lv === 'number' ? h('span', { class: 'chip lvl', text: 'Livello ' + lv }) : null, act || null]); }
  /* rev.3: azioni sotto le due carte (nessun dato nuovo: la Tessera propria si apre dall'app, quella dell'altro è la schermata «Le Tessere») */
  function openMine() { try { close(); } catch (e) {} try { var t = D.getElementById('appTabTessera'); if (t) t.click(); } catch (e) {} }
  var hero = h('section', { class: 'hero2', 'aria-label': 'Il vostro Nexus' }, [
    h('div', { class: 'pair' }, [member(myName, false, mine && mine.ti ? mine.ti : (me.src && me.src.titolo) || 'Tu', typeof (mine && mine.lv) === 'number' ? mine.lv : me.src && me.src.livello, btn('g sm', 'Apri la tua Tessera', openMine, { icon: 'user' }), me.src ? me.src.avatar : ''), h('div', { class: 'pbond' }, [bond(true)]), member(pn, true, pc && pc.ti ? pc.ti : (pc ? 'Partner' : ps.t), pc && typeof pc.lv === 'number' ? pc.lv : null, btn('g sm', 'Apri la sua Tessera', function () { go('tessere'); }, { icon: 'user' }), pc ? pc.av : '')]),
    h('div', { class: 'pstat' }, [chip('ok', 'Legame attivo', 'check'), chip('', '2 membri', 'user'), v.blockedByMe ? chip('bad', 'Hai bloccato ' + pn, 'ban') : null, v.blockedByPartner ? chip('bad', 'Sei stato bloccato', 'ban') : null]),
    h('div', { class: 'tstat' }, [h('span', { class: 'tlb', text: 'La tua Tessera' }), stChip(ss), h('span', { class: 'tlb', text: 'La sua Tessera' }), stChip(ps)])]);
  var tiles = h('div', { class: 'dual' }, [tile('Le Tessere', 'Cosa condividi e cosa vedi', 'user', function () { go('tessere'); }), tile('Il legame', 'Uscita, blocco, riattivazione', 'link', function () { go('legame'); })]);
  var dash = h('div', { class: 'acthost dashhost', 'data-k': 'dash' });
  return h('div', { class: 'stack' }, [hero, blocked ? h('div', { class: 'card small', text: v.blockedByMe ? 'Finché il blocco è attivo non si condivide nulla e il legame non si può riattivare.' : 'Il legame è sospeso: l’altra persona ha attivato un blocco.' }) : dash, tiles, msgs()[0], msgs()[1]]);
}
function tile(t, d, icon, fn) { var b = h('button', { class: 'card', type: 'button', style: 'text-align:left;display:flex;gap:12px;align-items:center;width:100%' }, [h('span', { class: 'gold' }, [ic(icon)]), h('span', { class: 'sp' }, [h('b', { text: t, style: 'display:block' }), h('span', { class: 'small mute', text: d })])]); b.addEventListener('click', fn); return b; }
function closedCard(v) {
  var pn = pname(), steps = [['Il tuo consenso', v.myConsent], ['Il consenso di ' + pn, v.partnerConsent]];
  var kids = [h('div', { class: 'card' }, [h('div', { class: 'row' }, [chip('am', 'Legame chiuso', 'out'), h('span', { class: 'sp small mute', text: 'Accessi cloud revocati. Nulla viene condiviso.' })])]),
    h('div', { class: 'card' }, [h('h3', { text: 'Riattiva il Nexus' }), h('p', { class: 'small mute', style: 'margin:6px 0 10px', text: 'Si riattiva tra le stesse due identità, solo con il consenso esplicito di entrambi.' }),
      h('div', { class: 'tl' }, steps.map(function (s) { return h('div', { class: s[1] ? 'ok' : '' }, [h('b', { text: s[0] }), h('div', { class: 'small mute', text: s[1] ? 'Dato' : 'Non ancora' })]); })),
      h('div', { class: 'stack', style: 'margin-top:10px' }, [
        v.canReopen ? btn('p w', 'Riattiva il legame', A.reopen, { disabled: S.busy, icon: 'refresh' }) : (v.myConsent ? btn('w', 'Ritira il mio consenso', A.withdraw, { disabled: S.busy }) : btn('p w', 'Dò il mio consenso', A.consent, { disabled: S.busy || !v.canConsent })),
        !v.canConsent ? h('div', { class: 'small mute', text: 'Con un blocco attivo la riattivazione non è possibile.' }) : null,
        v.blockedByMe ? btn('w', 'Sblocca ' + pn, A.unblock, { disabled: S.busy, icon: 'shield' }) : btn('w d', 'Blocca ' + pn, A.block, { disabled: S.busy, icon: 'ban' })])]), msgs()[0], msgs()[1]];
  return h('div', { class: 'stack' }, kids);
}

function vTessere() {
  var v = S.view, so = readSource();
  if (!v || v.kind !== 'active') return { t: 'Le Tessere', s: 'Disponibile con un legame attivo', up: 'insieme', nav: 'tessere', b: [h('div', { class: 'card flat ctr small mute', text: 'Le Tessere si condividono quando il Nexus ha due membri.' })] };
  var c = myConsent(), blocked = v.blockedByMe || v.blockedByPartner, states = C.fieldStates(so.src, c, so.avail || {}), pc = S.nx.cards ? S.nx.cards[v.partner] : null, pn = pname();
  function sw(id, label, on, dis, hint) {
    var t = h('button', { class: 'tg', type: 'button', role: 'switch', 'aria-checked': on ? 'true' : 'false', 'aria-label': label, disabled: dis ? true : false });
    t.addEventListener('click', function () { if (!dis) A.toggle(id); });
    return h('div', { class: 'fld' + (dis ? ' dis' : '') }, [h('div', { class: 'sp' }, [h('b', { text: label }), hint ? h('div', { class: 'small mute', text: hint }) : null]), h('span', { class: 'tgw' }, [t])]);
  }
  var rv = revokeLabel(), rvCard = rv ? h('div', { class: 'card small', role: 'status', 'aria-live': 'polite' }, [h('div', { class: 'row' }, [chip(rv.cls, rv.t, rv.icon)]), rv.d ? h('p', { class: 'small mute', style: 'margin:6px 0 0', text: rv.d }) : null]) : null;
  var mine = [h('div', { class: 'lbl', text: 'La tua Tessera' }), h('p', { class: 'small mute', style: 'margin:6px 0 4px', text: 'Fonte unica: la tua Tessera. Nulla è condiviso finché non lo decidi. Foto locale, diario e note non vengono mai condivisi.' }),
    sw('minimal', 'Nome agente e avatar', c.minimal, blocked || !so.src, c.minimal ? 'Condivisi con ' + pn : 'Identità minima del legame: non condivisa')];
  states.forEach(function (f) {
    var hint = f.state === 'nodata' ? 'Non ancora disponibile: la Tessera si sta caricando' : (f.state === 'private' ? (so.t2 ? 'Privato nella tua Tessera o ancora vuoto' : 'Apri «La mia Tessera» una volta per attivarlo') : '');
    if (!hint && so.src) { var pv = { xp: so.src.xp != null ? so.src.xp + ' XP' : '', sigilli: so.src.sigilli, vetrina: so.src.vetrina, badge: so.src.badge, estetica: so.src.estetica }[f.id]; if (pv) hint = C.cut(pv, 70); }   /* anteprima del valore reale (sola lettura dalla Tessera) */
    mine.push(sw(f.id, f.label, f.on, blocked || !c.minimal || f.state !== 'ok', hint));
  });
  var ps = partnerState(), ss = shareState(), cls = { ok: 'ok', sync: 'am', err: 'bad', off: '', rev: 'am', none: '' };
  var theirs = [h('div', { class: 'lbl', text: 'La Tessera di ' + pn }), h('div', { class: 'row', 'data-state': ps.k }, [chip(cls[ps.k], ps.t, ps.k === 'ok' ? 'check' : ps.k === 'err' ? 'alert' : 'clock')]), pc ? theirCard(pc) : h('p', { class: 'small mute', style: 'margin:8px 0 0', text: ps.d })];
  mine.splice(1, 0, h('div', { class: 'row', 'data-state': ss.k, role: 'status', 'aria-live': 'polite' }, [chip(cls[ss.k], ss.t, ss.k === 'ok' ? 'check' : ss.k === 'err' ? 'alert' : 'clock'), h('span', { class: 'small mute', text: ss.d })]));
  return { t: 'Le Tessere', s: 'Visibilità, campo per campo', up: 'insieme', nav: 'tessere', b: [rvCard, h('div', { class: 'dual d2' }, [h('div', { class: 'card' }, mine), h('div', { class: 'card' }, theirs)]), S.rulesOld ? h('div', { class: 'card small', text: C.errText({ code: 'f3/rules-old' }) }) : null, msgs()[0]] };
}
function emblemRow(code) {
  var art = emblemArt(code, 44), nm = emblemName(code);
  return h('div', { class: 'small f3emrow' }, [h('span', { class: 'mute', text: 'Emblema: ' }), art ? h('span', { class: 'f3em' }, [art]) : null, nm ? h('span', { text: nm }) : (/^l\d+$/.test(String(code)) ? h('span', { text: 'classico' }) : null)]);
}
function theirCard(c) {
  var rows = [['Codice VAR-ID', c.tid], ['Motto', c.mo], ['Titolo', c.ti], ['Livello', c.lv != null ? 'Livello ' + c.lv + (c.rk ? ' · ' + c.rk : '') : c.rk], ['XP', c.xp != null ? String(c.xp) : ''], ['Sigilli', c.se], ['Vetrina', c.ve], ['Badge', c.bd], ['Estetica', c.pe], ['Origine', c.or], ['Preferenze', c.pf]].filter(function (r) { return r[1]; });
  return h('div', { class: 'stack', style: 'margin-top:8px' }, [h('div', { class: 'row' }, [av(c.n, true, false, c.av), h('div', { class: 'sp' }, [h('b', { text: c.n })])]), c.em ? emblemRow(c.em) : null].concat(rows.length ? rows.map(function (r) { return h('div', { class: 'small' }, [h('span', { class: 'mute', text: r[0] + ': ' }), r[1]]); }) : [h('div', { class: 'small mute', text: 'Condivide solo nome e avatar.' })]));
}
function vLegame() {
  var v = S.view; if (!v) return { t: 'Il legame', s: '', up: 'insieme', b: [] };
  var pn = pname();
  function zone(icon, t, d, bul, action, cls) { return h('div', { class: 'zone ' + (cls || '') }, [h('div', { class: 'zh' }, [h('span', { class: 'zi' }, [ic(icon)]), h('h3', { text: t })]), h('p', { class: 'small', style: 'margin:0 0 6px', text: d }), h('ul', { class: 'small mute', style: 'margin:0 0 10px;padding-left:18px' }, bul.map(function (b) { return h('li', { text: b }); })), action]); }
  var st = h('div', { class: 'card row' }, [chip(v.kind === 'closed' ? 'am' : 'ok', v.kind === 'closed' ? 'Legame chiuso' : 'Legame attivo'), h('div', { class: 'sp small mute', text: v.kind === 'closed' ? 'Accessi cloud revocati.' : 'Due identità collegate, nessun terzo membro.' })]);
  var out = zone('out', 'Esci dal Nexus', 'Chiude il legame. Non è definitivo.', ['Gli accessi cloud di entrambi vengono revocati subito', 'Nessun nuovo contenuto condiviso', 'Si può riattivare solo con il consenso esplicito di entrambi'], v.kind === 'active' ? btn('w d', 'Esci dal Nexus', A.close, { disabled: S.busy }) : h('span', { class: 'chip am', text: 'Già chiuso' }));
  var bl = zone('ban', (v.blockedByMe ? 'Sblocca ' : 'Blocca ') + pn, 'Impedisce qualsiasi contatto e qualsiasi riattivazione.', ['Finché il blocco è attivo la riattivazione non è possibile', 'Puoi sbloccare in ogni momento', 'Non cancella nulla'], v.blockedByMe ? btn('w', 'Sblocca ' + pn, A.unblock, { disabled: S.busy }) : btn('w d', 'Blocca ' + pn, A.block, { disabled: S.busy }));
  var ri = zone('refresh', 'Riattiva il legame', v.kind === 'closed' ? 'Ripristina il Nexus tra le stesse due identità.' : 'Disponibile solo quando il legame è chiuso.', ['Serve il consenso esplicito di entrambi, ogni volta', 'Nuova autorizzazione cloud: mai automatica', 'Impossibile con un blocco attivo'], v.kind === 'closed' ? btn('p w', 'Vai alla riattivazione', function () { go('insieme'); }) : h('span', { class: 'chip', text: 'Non applicabile' }));
  return { t: 'Il legame Nexus', s: v.kind === 'closed' ? 'Chiuso · riattivabile' : 'Attivo', up: 'insieme', nav: 'impost', b: [st, h('div', { class: 'dual' }, [out, bl, ri]), msgs()[0], msgs()[1]] };
}
function vAccetta() {
  var box = h('div', { class: 'card' }, [h('div', { class: 'lbl', text: 'Codice' })]);
  box.appendChild(h('input', { class: 'f3in', id: 'f3t', type: 'text', 'aria-label': 'Codice invito', placeholder: 'XXXX-XXXX-XXXX-XXXX-XXXX-XXXX', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', style: 'margin-top:8px;text-align:center;font-family:var(--mono);letter-spacing:.06em;border-style:dashed;border-color:var(--gold)' }));
  box.appendChild(h('p', { class: 'small mute', style: 'margin:10px 0 0', text: 'Il codice è valido 24 ore e una sola volta. Dopo l’invio, il creatore del Nexus deve confermare.' })); msgs().forEach(function (k) { if (k) box.appendChild(k); });
  box.appendChild(h('div', { class: 'stack', style: 'margin-top:12px' }, [btn('p w', 'Invia la richiesta', A.accept, { disabled: S.busy })])); submitOnEnter(box, A.accept);
  return { t: 'Accetta un invito', s: 'Inserisci il codice ricevuto', up: 'insieme', nav: 'insieme', b: [box] };
}
function vAccount() {
  var u = S.user, id = identityLine(), so = id.so;
  var th = h('div', { class: 'seg', role: 'tablist', 'aria-label': 'Tema' }, [['dark', 'Scuro'], ['light', 'Chiaro'], ['auto', 'Automatico']].map(function (t) { return h('button', { type: 'button', role: 'tab', 'aria-selected': S.store.theme === t[0] ? 'true' : 'false', text: t[1], onclick: function () { theme(t[0]); } }); }));
  var conn = Net.online() ? chip('ok', 'Connesso', 'cloud') : chip('am', 'Offline', 'alert');
  return { t: 'Account', s: 'Accesso, sicurezza, aspetto', up: 'insieme', nav: 'impost', b: [
    h('div', { class: 'card' }, [h('div', { class: 'row' }, [av(so.src ? so.src.nome : u.email, false, false, so.src ? so.src.avatar : ''), h('div', { class: 'sp' }, [h('b', { text: so.src ? so.src.nome : 'Account' }), h('div', { class: 'small mute', text: u.email }), h('div', { class: 'row wrap', style: 'margin-top:4px' }, [chip(u.verified ? 'ok' : 'am', u.verified ? 'E-mail verificata' : 'E-mail non verificata', u.verified ? 'check' : 'alert'), conn])])])]),
    h('div', { class: 'card' }, [h('div', { class: 'lbl', text: 'Aspetto' }), h('div', { style: 'margin-top:8px' }, [th]), h('div', { class: 'small mute', style: 'margin-top:8px', text: 'Predefinito: scuro. La scelta resta solo su questo dispositivo.' })]),
    h('div', { class: 'card' }, [h('div', { class: 'lbl', text: 'Identità' }), h('p', { class: 'small', style: 'margin:8px 0 0', text: id.st === 'ok' ? 'Account collegato alla tua Tessera' + (id.lk.tid ? ' (' + id.lk.tid + ')' : '') + '.' : 'Nessun collegamento attivo con la Tessera.' }), h('div', { class: 'stack', style: 'margin-top:10px' }, [id.st === 'ok' || id.st === 'foreign' ? btn('w', 'Scollega questo dispositivo', A.unlink) : btn('w', 'Collega alla Tessera', A.linkId, { disabled: !so.src })])]),
    h('div', { class: 'stack' }, [S.pid ? btn('w', 'Il legame Nexus', function () { go('legame'); }, { icon: 'link' }) : null, btn('w d', 'Disconnetti', A.logout, { icon: 'out' })]), msgs()[0], msgs()[1]] };
}
var VIEWS = { auth: vAuth, reset: vReset, verify: vVerify, insieme: vInsieme, tessere: vTessere, legame: vLegame, accetta: vAccetta, account: vAccount, chat: function () { return chatCtx().active && !chatCtx().blocked ? vChat() : noChat('chat'); }, notes: vNotes, archivio: vArchivio, attivita: vAttivita, rankings: vRankings };

/* ---------- guscio ---------- */
function render(force) {
  if (!mounted) return;
  var ae = D.activeElement; if (!force && ae && root.contains(ae) && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) return;   /* mai cancellare ciò che si sta scrivendo */
  var scr = S.screen; if (scr === 'boot') { paint({ t: 'Friends', s: 'Connessione…', root: true, b: [h('div', { class: 'card flat ctr small mute', text: 'Connessione al servizio…' })] }); return; }
  if (S.user && !S.user.verified && ['auth', 'reset'].indexOf(scr) < 0) scr = S.screen = 'verify';
  if (!S.user && ['auth', 'reset'].indexOf(scr) < 0) scr = S.screen = 'auth';
  var v = (VIEWS[scr] || vInsieme)(); paint(v);
}
function paint(v) {
  var st = root.scrollTop, fe = D.activeElement, fid = fe && fe.id && root.contains(fe) ? fe.id : '';
  var vals = {}; Array.prototype.forEach.call(root.querySelectorAll('input.f3in'), function (i) { vals[i.id] = i.value; });
  var online = Net.online(); root.setAttribute('data-st', !online ? 'offline' : '');
  var navItems = S.user && S.user.verified ? [['insieme', 'Insieme', 'ins', 'insieme'], ['chat', 'Chat', 'chat', 'chat'], ['attivita', 'Attività', 'bolt', 'attivita'], ['rankings', 'Rankings', 'star', 'rankings'], ['archivio', 'Archivio', 'archive', 'archivio']] : [];
  if (W.tvaF3ChatUI) W.tvaF3ChatUI.before();
  var top = h('header', { class: 'top' }, [
    v.root || !v.up ? null : h('button', { class: 'ibtn', type: 'button', 'aria-label': 'Indietro', onclick: back }, [ic('back')]),
    h('div', { class: 'ttl' }, [h('b', { text: v.t }), h('small', { text: v.s || '' })]),
    h('span', { class: 'tpill', title: 'Ambiente di PROVA (TEST) · dati separati dalla produzione', role: 'img', 'aria-label': 'Ambiente di prova, dati separati dalla produzione', text: 'TEST' }),
    S.user && S.user.verified ? h('button', { class: 'ibtn', type: 'button', 'data-sc': 'notes', 'data-lb': 'Comunicazioni', 'aria-label': 'Comunicazioni', 'aria-current': v.nav === 'notes' ? 'page' : false, onclick: function () { S.stack = []; S.screen = 'notes'; S.err = ''; S.info = ''; render(true); } }, [ic('bell')]) : null,
    S.user && S.user.verified ? h('button', { class: 'ibtn', type: 'button', 'data-sc': 'tessere', 'aria-label': 'La mia Tessera e privacy', 'aria-current': v.nav === 'tessere' ? 'page' : false, onclick: function () { S.stack = []; S.screen = 'tessere'; S.err = ''; S.info = ''; render(true); } }, [ic('user')]) : null,
    S.user && S.user.verified ? h('button', { class: 'ibtn', type: 'button', 'aria-label': 'Account e impostazioni', onclick: function () { go('account'); } }, [ic('gear')]) : null,
    h('button', { class: 'ibtn', type: 'button', 'aria-label': 'Chiudi Friends', onclick: close }, [h('span', { 'aria-hidden': 'true', text: '✕' })])]);
  var banners = [h('div', { class: 'banner off', role: 'status' }, [ic('alert'), 'Sei offline: le modifiche al Nexus sono sospese. Nulla viene perso.'])];
  var main = h('main', { id: 'f3main' }, [h('section', { class: 'v on' }, [h('div', { class: 'vg' }, v.b.filter(Boolean))])]);
  var nav = navItems.length ? h('nav', { class: 'nav', 'aria-label': 'Sezioni Friends' }, navItems.map(function (n) { var a = h('a', { href: '#', role: 'link', 'data-sc': n[0], 'data-lb': n[0] === 'notes' ? 'Comunicazioni' : n[1], 'aria-current': v.nav === n[3] ? 'page' : false }, [ic(n[2]), n[1]]); a.addEventListener('click', function (e) { e.preventDefault(); S.stack = []; S.screen = n[0]; S.err = ''; S.info = ''; render(true); }); return a; })) : null;
  var app = h('div', { class: 'app', 'data-sc-cur': v.nav || '' }, [top].concat(banners).concat([nav, main]));
  root.setAttribute('data-chat', v.chat === 'chat' ? '1' : '');
  var old = root.querySelector('.app'); if (old) old.remove(); var tt = root.querySelector('.toast'); root.insertBefore(app, tt || null);
  Object.keys(vals).forEach(function (k) { var i = root.querySelector('#' + k); if (i && vals[k]) i.value = vals[k]; });
  /* C5.2: la barra delle sezioni resta agganciata all'ALTEZZA REALE della testata (con il titolo su due righe non resta più coperta né lascia spazi) */
  (function () { function sync() { try { var t = root.querySelector('.top'); if (t) root.style.setProperty('--toph', Math.max(48, Math.round(t.getBoundingClientRect().height)) + 'px'); } catch (e) {} } sync(); try { if (W.ResizeObserver) { var ro = new W.ResizeObserver(sync); ro.observe(top); } } catch (e) {} })();
  if (v.chat && W.tvaF3ChatUI) { var hst = root.querySelector('.chathost'); if (hst) W.tvaF3ChatUI.attach(v.chat, hst); } else if (W.tvaF3ChatUI) W.tvaF3ChatUI.leave();
  if (v.act && W.tvaF3ActUI) { var ah = root.querySelector('.acthost'); if (ah) W.tvaF3ActUI.attach(v.act, ah); } else if (W.tvaF3ActUI) W.tvaF3ActUI.leave();
  badges();
  root.scrollTop = v.chat === 'chat' ? 0 : st; if (fid) { var f = root.querySelector('#' + fid); if (f) { try { f.focus(); } catch (e) {} } }
  if (!root.hidden && !root.contains(D.activeElement)) { var cf = root.querySelector('.ibtn[aria-label="Chiudi Friends"]'); if (cf) { try { cf.focus(); } catch (e) {} } }   /* finestra modale: il focus non deve restare fuori dal pannello dopo un ridisegno */
  D.title = D.title.replace(/ — Friends$/, '');
}

/* ---------- apertura / chiusura ---------- */
function ensureRoot() {
  if (root) return;
  if (!D.getElementById('f3Css')) { var l = D.createElement('link'); l.id = 'f3Css'; l.rel = 'stylesheet'; l.href = 'friends3/friends3.css'; D.head.appendChild(l); }
  if (!D.getElementById('f3F4Css')) { var l4 = D.createElement('link'); l4.id = 'f3F4Css'; l4.rel = 'stylesheet'; l4.href = 'friends3/f4.css'; D.head.appendChild(l4); }
  if (!D.getElementById('f3Fe4Css')) { var l5 = D.createElement('link'); l5.id = 'f3Fe4Css'; l5.rel = 'stylesheet'; l5.href = 'friends3/fe4.css'; D.head.appendChild(l5); }   /* FE.4: rifinitura visiva, solo presentazione */
  if (!D.getElementById('f3ChatCss')) { var l2 = D.createElement('link'); l2.id = 'f3ChatCss'; l2.rel = 'stylesheet'; l2.href = 'friends3/chat.css'; D.head.appendChild(l2); }
  f4last();
  root = h('div', { id: 'f3Root', class: 'f3-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'TVA Friends', hidden: true });
  root.appendChild(h('div', { id: 'f3Sprite' })); D.body.appendChild(root);
  try { var sp = new DOMParser().parseFromString(W.tvaF3Icons || '', 'image/svg+xml').documentElement; if (sp && sp.nodeName === 'svg') root.querySelector('#f3Sprite').appendChild(D.importNode(sp, true)); } catch (e) {}
  root.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !root.querySelector('.f3dlg')) close(); });
}
function open() {
  ensureRoot(); S = S || newState(); if (W.tvaDS && W.tvaDS.theme) S.store.theme = W.tvaDS.theme.get(); root.setAttribute('data-t', S.store.theme); root.hidden = false; mounted = true; clearTimeout(S.idleT); wakeData();
  lastFocus = D.activeElement; D.documentElement.style.overflow = 'hidden'; D.documentElement.classList.add('f3-open');
  W.addEventListener('online', onNet); W.addEventListener('offline', onNet); W.addEventListener('tva-f3-conn', onNet);
  ensureTessera(); render(true); ensureChat().then(function (ok) { if (ok && S && S.user && S.user.verified) { W.tvaF3ChatUI.onNexus(); badges(); } });
  if (S.screen === 'boot' || !S.booted) {
    S.booted = true;
    Net.init().then(function () { Net.auth.onChange(function (u) { onUser(u); }); }, function (e) { S.screen = 'fatal'; VIEWS.fatal = function () { return { t: 'Friends', s: 'Non disponibile', root: true, b: [h('div', { class: 'card' }, [h('b', { text: 'Servizio non disponibile' }), h('p', { class: 'small mute', text: C.errText(e) + (e && e.code === 'f3/sdk-blocked' ? ' Controlla la connessione e riprova.' : '') }), btn('w', 'Riprova', function () { S.booted = false; S.screen = 'boot'; open(); }), btn('w g', 'Apri le funzioni classiche (ripiego)', function () { close(); try { W.dispatchEvent(new Event('tva-friends-classic')); } catch (e) {} })])] }; }; render(true); });
  }
  var f = root.querySelector('.ibtn[aria-label="Chiudi Friends"]'); if (f) f.focus();
}
/* risveglia i dati dopo una pausa della sincronizzazione senza interfaccia */
function wakeData() { if (S && S.dormant) { S.dormant = false; S.syncOn = true; if (S.user && S.user.verified) { ensureTessera(); startData(); } } }
/* sincronizzazione SENZA interfaccia: serve a ritirare/aggiornare la card anche quando Friends è chiuso (es. dopo un cambio di privacy della Tessera) */
function sync() {
  S = S || newState(); S.syncOn = true; ensureTessera(); wakeData();
  if (!S.booted) { S.booted = true; Net.init().then(function () { Net.auth.onChange(function (u) { onUser(u); }); }, function () { S.booted = false; }); }
  else kick();
  idleCheck();
}
function onNet() { if (mounted) render(true); }
function netErr(nx) { var e = nx && nx.errors || {}; return Object.keys(e).some(function (k) { return e[k] && e[k] !== 'PERMISSION_DENIED'; }); }
function onNetKick() { if (S && S.user && S.user.verified && Net.online() && (S.pairs === null || (S.pid && (!S.view || netErr(S.nx))))) { S.pairs = null; S.pid = null; S.nx = null; S.view = null; S.err = ''; stop(); startData(); } kick(); }
W.addEventListener('online', onNetKick); W.addEventListener('tva-f3-conn', onNetKick);
function close() { if (!root) return; if (unsubTess) { try { unsubTess(); } catch (e) {} unsubTess = null; } root.hidden = true; mounted = false; if (W.tvaF3ChatUI) W.tvaF3ChatUI.hide(); if (W.tvaF3ActUI) W.tvaF3ActUI.hide(); D.documentElement.style.overflow = ''; D.documentElement.classList.remove('f3-open'); W.removeEventListener('online', onNet); W.removeEventListener('offline', onNet); W.removeEventListener('tva-f3-conn', onNet); try { if (lastFocus && lastFocus.focus) lastFocus.focus(); } catch (e) {} idleCheck(); }
W.tvaF3UI = Object.freeze({ open: open, close: close, sync: sync, state: function () { return S ? { out: S.store.out, screen: S.screen, pid: S.pid, user: S.user ? { uid: S.user.uid, verified: S.user.verified } : null, view: S.view ? S.view.kind : null } : null } });
})(window);
