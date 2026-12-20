/* TVA FRIENDS 3.0 — F2 — chat privata, Comunicazioni e Archivio (SOLO progetto TEST). Interfaccia + motore di sincronizzazione.
   - Tutta la logica pura vive in chatcore.js (testata in Node); le scritture seguono le regole F2 (firebase/friends3-kit/f2).
   - Nessuna copia persistente dei messaggi del partner: restano in memoria finché il legame è attivo e non bloccato (nessun accesso a dati revocati dalla cache).
   - Persistono sul dispositivo SOLO: coda di invio (messaggi scritti da te, legati a account+legame) e, nel backup D10, tema/comunicazioni/archivi esportati.
   - Solo textContent / nodi creati: nessun innerHTML da dati. */
(function (W) {
'use strict';
var CH = W.tvaF3Chat, Net = W.tvaF3Net, D = W.document, CORE = W.tvaF3Core;
var KQ = 'marvel-ultimate-timeline-friends3-chat-v1', KBK = 'marvel-ultimate-timeline-friends3-bk-v1';
var ctx = null, X = { q: null, bk: null, S: null, list: [], watcher: null, pid: '', uid: '', seen: null, replyTo: '', editing: '', search: '', hits: [], hi: -1, visible: false, kind: '', node: null, els: {}, pumping: false, pt: 0, readT: 0, anchor: null, firstUnread: 0, lastRead: 0, arch: { busy: false, msg: '', prog: null, stop: false, err: '' }, sessionLost: false, fresh: true };

/* ---------- archivio locale ---------- */
function lsGet(k) { try { return W.localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { W.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function loadQ() { var o = null; try { o = JSON.parse(lsGet(KQ) || 'null'); } catch (e) {} return CH.qSane(o && o.q); }
function saveQ() { lsSet(KQ, JSON.stringify({ v: 1, q: X.q })); }
function loadBk() { var o = null; try { o = JSON.parse(lsGet(KBK) || 'null'); } catch (e) {} return CH.sanitizeBackup(o) || { v: 1, th: 'dark', nt: [], ar: [] }; }
function saveBk() { var s = CH.sanitizeBackup(X.bk) || { v: 1, th: 'dark', nt: [], ar: [] }; try { var cur = JSON.parse(lsGet(KBK) || 'null'), mp = CH.sanitizeMp(cur && cur.mp); if (Object.keys(mp).length) s.mp = mp; else delete s.mp; if (cur && typeof cur.cu === 'string' && /^[A-Za-z0-9_-]{3,128}$/.test(cur.cu)) s.cu = cur.cu; } catch (e) {}   /* le preferenze Match le scrive act.js: qui si conservano */ var fit = s.ar.length === X.bk.ar.length; X.bk = s; lsSet(KBK, JSON.stringify(s)); return fit; }

/* ---------- utilità DOM ---------- */
var h, ic, btn;
function pad(n) { return (n < 10 ? '0' : '') + n; }
function hhmm(ts) { var d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
function dayLabel(ts) {
  var d = new Date(ts), n = new Date(), a = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), b = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime(), df = Math.round((b - a) / 86400000);
  if (df === 0) return 'Oggi'; if (df === 1) return 'Ieri';
  try { return d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: d.getFullYear() === n.getFullYear() ? undefined : 'numeric' }); } catch (e) { return d.toDateString(); }
}
function tz() { return -new Date().getTimezoneOffset() * 60000; }
function now() { return Net.serverNow(); }
function G() { return ctx.get(); }
var EMO = { heart: '❤️', thumb: '👍', smile: '😊', flame: '🔥' }, EMN = { heart: 'Cuore', thumb: 'Pollice', smile: 'Sorriso', flame: 'Fuoco' };

/* ---------- note (Comunicazioni) ---------- */
function note(k, id, t, d, pid) {
  if (!X.bk) X.bk = loadBk(); var add = CH.noteAdd(X.bk.nt, { id: id, k: k, t: t, d: d || '', at: Date.now(), pid: pid || '' });
  if (add) { saveBk(); try { W.dispatchEvent(new CustomEvent('tva-f3-note', { detail: { id: id, k: k } })); } catch (e) {} if (ctx) ctx.badge(); if (X.kind === 'notes') paintNotes(); } return add;
}
function noteCoalesced(pid, n) {                               /* un solo avviso «nuovi messaggi» finché non è letto */
  var id = 'msg:' + pid, ex = X.bk.nt.filter(function (x) { return x.id === id && !x.r; })[0], t = n === 1 ? 'Nuovo messaggio' : n + ' nuovi messaggi';
  if (ex) { ex.t = t; ex.at = Date.now(); saveBk(); } else { X.bk.nt = X.bk.nt.filter(function (x) { return x.id !== id; }); note('messaggi', id, t, 'Apri la chat per leggerli', pid); }
  if (ctx) ctx.badge();
}
function unreadCounts() { var g = ctx ? G() : {}, c = 0; if (X.S && g.active && !g.blocked) c = CH.unread(X.list, g.uid, (X.S.read || {})[g.uid] || 0); return { chat: c, notes: X.bk ? CH.noteUnread(X.bk.nt) : 0 }; }

/* ---------- ciclo di vita del legame ---------- */
function stopWatch() { clearTimeout(X.readT); if (X.watcher) { try { X.watcher.stop(); } catch (e) {} } X.watcher = null; X.S = null; X.list = []; X.seen = null; X.pid = ''; X.uid = ''; X.replyTo = ''; X.editing = ''; X.search = ''; X.hits = []; }
function ensure() {
  if (!ctx || !Net || !Net.chat) return; var g = G(), ok = !!(g.uid && g.pid && g.active && !g.blocked && g.verified);
  if (!ok) {
    if (X.pid && X.q) { var n = CH.qPurge(X.q, X.pid); if (n) { saveQ(); note('sicurezza', 'purge:' + X.pid + ':' + Date.now().toString(36), 'Messaggi non inviati rimossi', 'Il legame non è più attivo: i messaggi in coda non vengono inviati.', X.pid); } }
    if (X.pid) stopWatch(); return;
  }
  if (X.pid === g.pid && X.uid === g.uid && X.ep === (g.ep || '') && X.watcher) return;   /* R-001: se l'epoca del canale ruota, ci si riaggancia al canale nuovo */
  stopWatch(); X.ep = g.ep || ''; X.pid = g.pid; X.uid = g.uid; X.seen = null; X.fresh = true; X.lastRead = 0; X.firstUnread = 0;
  X.watcher = Net.chat.watch(g.pid, g.uid, CH.PAGE, onData); schedPump(0);
}
function onData(S) {
  X.S = S; var g = G(); X.list = CH.sorted(S.msgs);
  var mine = g.uid, firstLoad = !X.seen;
  if (S.ready && firstLoad) { X.seen = {}; X.list.forEach(function (m) { X.seen[m.id] = 1; }); X.lastRead = (S.read || {})[mine] || 0; X.firstUnread = X.list.filter(function (m) { return m.from !== mine && !m.del && m.ts > X.lastRead; }).map(function (m) { return m.ts; })[0] || 0; }
  else if (X.seen) {
    var fresh = 0; X.list.forEach(function (m) { if (!X.seen[m.id]) { X.seen[m.id] = 1; if (m.from !== mine && !m.del && !(X.visible && !D.hidden)) fresh++; } });
    if (fresh) { var u = CH.unread(X.list, mine, (S.read || {})[mine] || 0); noteCoalesced(X.pid, Math.max(fresh, u)); }
  }
  var pv = CH.archView(S.pending, mine, g.partner); if (pv.st !== X.pendSig) { X.pendSig = pv.st; if (pv.st === 'da-confermare') note('archivio', 'arch:' + (S.pending && S.pending.hash || '').slice(0, 12), 'Archiviazione da confermare', 'L’altra persona propone di archiviare i messaggi più vecchi.', X.pid); }
  X.pending = S.pending;
  if (X.visible && X.kind === 'chat') { renderChat(); markRead(); } if (X.kind === 'archivio') paintArchivio(); ctx.badge(); schedPump(0);
}
function markRead() {
  clearTimeout(X.readT); if (!X.visible || D.hidden || !X.S) return;
  X.readT = setTimeout(function () {
    var g = G(), mine = g.uid, mx = 0; X.list.forEach(function (m) { if (m.from !== mine && m.ts > mx) mx = m.ts; });
    if (!X.S || !X.pid) return; var cur = (X.S.read || {})[mine] || 0; if (mx > cur && Net.online()) Net.chat.markRead(X.pid, mine, mx).then(function () { if (ctx) ctx.badge(); }, function () {});
  }, 700);
}

/* ---------- coda di invio ---------- */
function enqueue(text, reply) {
  var g = G(); text = CH.cleanText(text); if (!text) return false;
  if (!g.active || g.blocked) { ctx.toast('Il legame non è attivo: messaggio non inviato.'); return false; }
  if (X.S && CH.meter(X.S.cnt.active).full) { ctx.toast('Chat piena: archivia i messaggi più vecchi per continuare.'); return false; }
  if (!X.q) X.q = loadQ(); var mid = CH.newMid(function (n) { var b = new Uint8Array(n); W.crypto.getRandomValues(b); return b; }, now());
  var r = CH.qAdd(X.q, { mid: mid, pid: g.pid, uid: g.uid, ep: g.ep || '', t: text, reply: reply && CH.validMid(reply) ? reply : '', at: now() });
  if (!r.ok) { ctx.toast('Troppi messaggi in attesa: attendi la connessione.'); return false; }
  saveQ(); schedPump(0); return true;
}
function schedPump(ms) { clearTimeout(X.pt); X.pt = setTimeout(pump, Math.max(0, ms | 0)); }
function pump() {
  if (X.pumping || !ctx || !X.q || !Net || !Net.chat) return; var g = G();
  if (!g.uid || !g.pid || !g.active || g.blocked || !g.verified) return;
  if (CH.qExpire(X.q, g.pid, g.uid, g.ep || '')) { saveQ(); note('sicurezza', 'epoca:' + g.pid + ':' + (g.ep || ''), 'Messaggi non inviati scartati', 'Il legame è stato chiuso o riattivato: i messaggi in coda scritti prima non vengono inviati. Riscrivili se vuoi.', ''); }
  var mine = CH.qFor(X.q, g.pid, g.uid).filter(function (x) { return x.st === 'coda'; }); if (!mine.length) { paintPending(); return; }
  if (!Net.online()) { paintPending(); return; }
  var it = CH.qDue(X.q, Date.now(), g.uid, g.pid);
  if (!it) { var nx = Math.min.apply(null, mine.map(function (x) { return x.next; })); schedPump(Math.max(300, nx - Date.now())); paintPending(); return; }
  X.pumping = true; it.st = 'invio'; paintPending();
  Net.chat.send(g.pid, g.uid, { mid: it.mid, t: it.t, reply: it.reply }).then(function () { CH.qDone(X.q, it.mid, it.k); X.sessionLost = false; }, function (e) {
    var c = CH.classify(e); if (e && e.code === 'f3/chat-full') { CH.qFail(X.q, it.mid, it.k, 'chat-piena', Date.now()); return; }
    if (c === 'rifiuto') { if (it.reply) { it.reply = ''; CH.qRetry(X.q, it.mid, it.k, Date.now()); it.next = 0; return; } CH.qFail(X.q, it.mid, it.k, 'rifiutato', Date.now()); return; }
    if (c === 'sessione') { X.sessionLost = true; it.st = 'coda'; it.next = Date.now() + 30000; note('sicurezza', 'sess:' + Math.floor(Date.now() / 600000), 'Sessione scaduta', 'Accedi di nuovo per inviare i messaggi in coda.', ''); return; }
    CH.qRetry(X.q, it.mid, it.k, Date.now());
  }).then(function () { X.pumping = false; saveQ(); paintPending(); if (X.visible && X.kind === 'chat') renderChat(); schedPump(0); });
}
function kickQueue() { if (X.q) { X.q.items.forEach(function (x) { if (x.st === 'coda') x.next = 0; }); saveQ(); } schedPump(800); }   /* breve attesa: i controlli (blocco/legame) devono essere riletti dopo la riconnessione */

/* ---------- schermata Chat ---------- */
function build() {
  var el = {}, node = h('div', { class: 'f3chat' }, [
    h('div', { class: 'chmain' }, [
      h('div', { class: 'chhead' }, [h('div', { class: 'chwho' }), h('div', { class: 'chtools' }, [h('button', { class: 'ibtn', type: 'button', 'aria-label': 'Cerca nei messaggi', id: 'f3chSearchBtn', onclick: function () { toggleSearch(); } }, [ic('search')])])]),
      h('div', { class: 'chsearch', hidden: true }, [h('input', { class: 'f3in', id: 'f3chQ', type: 'search', placeholder: 'Cerca nei messaggi', autocomplete: 'off', 'aria-label': 'Cerca nei messaggi', oninput: function (e) { X.search = e.target.value; runSearch(); } }), h('span', { class: 'chcount small mute', 'aria-live': 'polite' }), h('button', { class: 'ibtn', type: 'button', 'aria-label': 'Risultato precedente', onclick: function () { stepHit(-1); } }, [ic('down')]), h('button', { class: 'ibtn', type: 'button', 'aria-label': 'Risultato successivo', onclick: function () { stepHit(1); } }, [ic('down')]), h('button', { class: 'ibtn', type: 'button', 'aria-label': 'Chiudi la ricerca', onclick: function () { toggleSearch(false); } }, [ic('close')])]),
      h('div', { class: 'chnote', role: 'status' }),
      h('div', { class: 'chlist', role: 'log', 'aria-live': 'polite', 'aria-label': 'Conversazione', tabindex: '0' }),
      h('button', { class: 'chnew', type: 'button', hidden: true, onclick: function () { toBottom(true); } }, [ic('down'), h('span', { text: 'Nuovi messaggi' })]),
      h('div', { class: 'chbar', hidden: true }),
      h('form', { class: 'chcomp', onsubmit: function (e) { e.preventDefault(); submit(); } }, [
        h('textarea', { class: 'f3in', id: 'f3chT', rows: '1', maxlength: String(CH.MAX_TEXT), placeholder: 'Scrivi un messaggio', 'aria-label': 'Scrivi un messaggio', enterkeyhint: 'send', autocomplete: 'off' }),
        h('button', { class: 'chsend', type: 'submit', 'aria-label': 'Invia', onpointerdown: function (e) { if (D.activeElement === X.els.t) e.preventDefault(); } }, [ic('send')])])]),
    h('aside', { class: 'chside', 'aria-label': 'Informazioni sulla conversazione' })]);
  el.who = node.querySelector('.chwho'); el.list = node.querySelector('.chlist'); el.note = node.querySelector('.chnote'); el.bar = node.querySelector('.chbar'); el.t = node.querySelector('#f3chT'); el.newb = node.querySelector('.chnew'); el.side = node.querySelector('.chside'); el.search = node.querySelector('.chsearch'); el.count = node.querySelector('.chcount'); el.q = node.querySelector('#f3chQ');
  el.t.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && W.matchMedia && W.matchMedia('(pointer:fine)').matches) { e.preventDefault(); submit(); } });
  el.t.addEventListener('input', fitTa); el.t.addEventListener('focus', function () { clearTimeout(X.kbT); setKb(true); }); el.t.addEventListener('blur', function () { clearTimeout(X.kbT); X.kbT = setTimeout(function () { if (D.activeElement !== X.els.t) setKb(false); }, 220); });   /* il layout non deve saltare tra «mousedown» e «click» sul pulsante Invia */
  el.list.addEventListener('scroll', onScroll, { passive: true });
  X.els = el; X.node = node; return node;
}
function fitTa() { var t = X.els.t; if (!t) return; t.style.height = 'auto'; t.style.height = Math.min(140, t.scrollHeight) + 'px'; }
function setKb(on) { var r = ctx.root(); if (r) r.setAttribute('data-ck', on ? '1' : ''); fit(); if (on) setTimeout(function () { fit(); toBottom(false); }, 250); }
/* altezza esatta del pannello: la chat occupa lo spazio visibile (tastiera virtuale inclusa) senza scorrere la pagina */
function fit() {
  var r = ctx && ctx.root(); if (!r || !X.node || !X.node.isConnected) return; var vv = W.visualViewport, vh = vv ? vv.height : W.innerHeight, off = vv ? vv.offsetTop : 0;
  if (X.visible && X.kind === 'chat') { r.style.top = off + 'px'; r.style.bottom = 'auto'; r.style.height = vh + 'px'; } else { r.style.top = ''; r.style.bottom = ''; r.style.height = ''; }
  var top = X.node.getBoundingClientRect().top, nav = r.querySelector('.nav'), navH = 0; if (nav && W.getComputedStyle(nav).position === 'fixed' && r.getAttribute('data-ck') !== '1') navH = nav.getBoundingClientRect().height;
  var sab = parseFloat(W.getComputedStyle(r).getPropertyValue('--sab')) || 0; X.node.style.height = Math.max(240, vh - top - navH - (r.getAttribute('data-ck') === '1' ? 0 : 0) - 4) + 'px'; void sab;
  var ex = r.scrollHeight - r.clientHeight; if (ex > 0 && X.visible && X.kind === 'chat') X.node.style.height = Math.max(240, X.node.getBoundingClientRect().height - ex) + 'px';   /* margini/padding del contenitore: la pagina non deve scorrere */
}
function nearBottom() { var l = X.els.list; return l.scrollHeight - l.scrollTop - l.clientHeight < 140; }
function toBottom(smooth) { var l = X.els.list; if (!l) return; try { l.scrollTo({ top: l.scrollHeight, behavior: smooth ? 'smooth' : 'auto' }); } catch (e) { l.scrollTop = l.scrollHeight; } X.els.newb.hidden = true; }
function onScroll() { var l = X.els.list; if (nearBottom()) X.els.newb.hidden = true; if (l.scrollTop < 80 && X.S && X.S.hasMore && X.watcher && !X.loadingOld) { X.loadingOld = true; X.anchor = { h: l.scrollHeight, t: l.scrollTop }; X.watcher.loadOlder(); setTimeout(function () { X.loadingOld = false; }, 900); } }

function quoteOf(mid) { var m = X.list.filter(function (x) { return x.id === mid; })[0]; return m ? (m.del ? 'Messaggio eliminato' : CH.cleanText(m.t).slice(0, 90)) : 'Messaggio precedente'; }
function rxOf(mid) { var r = (X.S && X.S.rx && X.S.rx[mid]) || {}, c = {}, mine = ''; Object.keys(r).forEach(function (u) { var k = r[u]; if (CH.KINDS.indexOf(k) < 0) return; c[k] = (c[k] || 0) + 1; if (u === X.uid) mine = k; }); return { c: c, mine: mine }; }
function bubble(m, g, lastMine, partnerRead) {
  var mine = m.from === g.uid, rx = rxOf(m.id), kids = [];
  if (m.reply) kids.push(h('div', { class: 'qt' }, [h('span', { text: quoteOf(m.reply) })]));
  kids.push(m.del ? h('div', { class: 'tx del', text: 'Messaggio eliminato' }) : h('div', { class: 'tx', text: m.t }));
  var meta = [hhmm(m.ts)]; if (m.ed && !m.del) meta.push('Modificato');
  if (mine && lastMine) meta.push(partnerRead ? 'Letto' : 'Inviato');
  kids.push(h('div', { class: 'mt', text: meta.join(' · ') }));
  var keys = Object.keys(rx.c); if (keys.length) kids.push(h('div', { class: 'rx' }, keys.map(function (k) { return h('span', { class: 'rxc' + (rx.mine === k ? ' me' : ''), text: EMO[k] + (rx.c[k] > 1 ? ' ' + rx.c[k] : ''), 'aria-label': EMN[k] + (rx.mine === k ? ' (tua)' : '') }); })));
  var b = h('div', { class: 'msg ' + (mine ? 'me' : 'th') + (m.del ? ' gone' : ''), 'data-mid': m.id }, [h('button', { class: 'bub', type: 'button', 'aria-label': (mine ? 'Tuo messaggio' : 'Messaggio') + ' delle ' + hhmm(m.ts) + '. Apri le azioni', onclick: function () { msgMenu(m); } }, kids)]);
  return b;
}
function pendBubble(it) {
  var st = it.st === 'fallito' ? 'Non inviato' : it.st === 'invio' ? 'Invio…' : (Net.online() ? 'In attesa di invio' : 'In attesa di connessione');
  var kids = [h('div', { class: 'tx', text: it.t }), h('div', { class: 'mt' + (it.st === 'fallito' ? ' bad' : ''), text: st + (it.st === 'fallito' ? ' · ' + (it.err === 'chat-piena' ? 'chat piena' : 'rifiutato dal server') : '') })];
  var acts = []; if (it.st === 'fallito') acts.push(btn('g sm', 'Riprova', function () { CH.qRetry(X.q, it.mid, it.k, Date.now()); it.next = 0; saveQ(); schedPump(0); renderChat(); }), btn('g sm d', 'Elimina', function () { CH.qDone(X.q, it.mid, it.k); saveQ(); renderChat(); }));
  else acts.push(btn('g sm', 'Annulla invio', function () { if (it.st === 'invio') { ctx.toast('Invio in corso: non annullabile.'); return; } CH.qDone(X.q, it.mid, it.k); saveQ(); renderChat(); }));
  return h('div', { class: 'msg me pend' + (it.st === 'fallito' ? ' fail' : ''), 'data-pend': it.mid }, [h('div', { class: 'bub static' }, kids), h('div', { class: 'row', style: 'justify-content:flex-end;gap:6px' }, acts)]);
}
function pendingItems() { var g = G(); if (!X.q) X.q = loadQ(); var ids = {}; X.list.forEach(function (m) { ids[m.id] = 1; }); X.q.items = X.q.items.filter(function (x) { return !(x.pid === g.pid && x.uid === g.uid && ids[x.mid] && x.k === 'msg'); }); return CH.qFor(X.q, g.pid, g.uid).filter(function (x) { return x.k === 'msg'; }).sort(function (a, b) { return a.at - b.at; }); }
function paintPending() { if (X.visible && X.kind === 'chat') renderChat(); }
function renderChat() {
  if (!X.node || X.kind !== 'chat') return; var g = G(), E = X.els, S = X.S, l = E.list;
  E.who.textContent = ''; E.who.appendChild(h('b', { text: g.pname || 'Partner' })); E.who.appendChild(h('small', { text: g.active && !g.blocked ? 'Conversazione privata · solo voi due' : 'Legame non attivo' }));
  var note_ = [];
  if (!Net.online()) note_.push('Sei offline: i messaggi restano in coda e partono alla riconnessione.');
  if (X.sessionLost) note_.push('Sessione scaduta: accedi di nuovo per inviare i messaggi in coda.');
  if (S && S.errors && S.errors.chat) note_.push('Impossibile leggere la chat (' + (S.errors.chat === 'PERMISSION_DENIED' ? 'permesso negato: legame non attivo, riattivato in una nuova sessione o bloccato' : S.errors.chat) + ').');
  if (S) { var mt = CH.meter(S.cnt.active); if (mt.full) note_.push('La chat ha raggiunto 20.000 messaggi: archivia i più vecchi per continuare a scrivere.'); else if (mt.warn) note_.push('Chat al ' + mt.pct + '%: conviene archiviare i messaggi più vecchi (sezione Archivio).'); if (S.pending) note_.push('Archiviazione in corso: i messaggi nell’intervallo proposto non si possono modificare.'); }
  E.note.textContent = note_.join(' '); E.note.hidden = !note_.length;
  var keep = nearBottom() || X.fresh, prev = X.anchor; X.anchor = null; var sc = l.scrollTop, hh = l.scrollHeight; l.textContent = '';
  if (!S || !S.ready) l.appendChild(h('div', { class: 'chempty', text: 'Caricamento della conversazione…' }));
  else {
    if (S.hasMore) l.appendChild(h('div', { class: 'chmore' }, [btn('g sm', 'Carica messaggi precedenti', function () { X.anchor = { h: l.scrollHeight, t: l.scrollTop }; X.watcher && X.watcher.loadOlder(); })]));
    var pend = pendingItems(); if (!X.list.length && !pend.length) l.appendChild(h('div', { class: 'chempty' }, [h('b', { text: 'Ancora nessun messaggio' }), h('p', { class: 'small mute', text: 'Scrivi il primo: resta tra voi due.' })]));
    var days = CH.groupDays(X.list, tz()), lastMine = CH.lastOf(X.list.filter(function (m) { return !m.del; }), g.uid), prd = ((S.read || {})[g.partner] || 0), divDone = false, lm = lastMine && lastMine.id;
    days.forEach(function (d) {
      l.appendChild(h('div', { class: 'chday', role: 'separator', text: dayLabel(d.ts) }));
      d.items.forEach(function (m) { if (!divDone && X.firstUnread && m.ts >= X.firstUnread && m.from !== g.uid) { divDone = true; l.appendChild(h('div', { class: 'chunread', id: 'f3chUnread', role: 'separator', text: 'Nuovi messaggi' })); } l.appendChild(bubble(m, g, m.id === lm, lastMine && prd >= lastMine.ts)); });
    });
    pend.forEach(function (it) { l.appendChild(pendBubble(it)); });
  }
  if (X.search) markHits();
  if (prev) l.scrollTop = prev.t + (l.scrollHeight - prev.h); else if (X.fresh && S && S.ready) { var u = l.querySelector('#f3chUnread'); if (u) l.scrollTop = Math.max(0, u.offsetTop - 60); else toBottom(false); X.fresh = false; } else if (keep) toBottom(false); else { l.scrollTop = sc; var added = l.scrollHeight - hh; if (added > 0) E.newb.hidden = false; }
  renderBar(); renderSide(); fit();
}
function renderBar() {
  var E = X.els, bar = E.bar, rid = X.editing || X.replyTo; bar.textContent = '';
  if (!rid) { bar.hidden = true; return; } bar.hidden = false;
  bar.appendChild(h('div', { class: 'chbt' }, [h('b', { class: 'small', text: X.editing ? 'Modifica del messaggio' : 'Risposta a' }), h('span', { class: 'small mute', text: quoteOf(rid) })]));
  bar.appendChild(h('button', { class: 'ibtn', type: 'button', 'aria-label': 'Annulla', onclick: function () { X.editing = ''; X.replyTo = ''; E.t.value = ''; fitTa(); renderBar(); } }, [ic('close')]));
}
function renderSide() {
  var g = G(), S = X.S, s = X.els.side; if (!s) return; s.textContent = ''; var mt = CH.meter(S ? S.cnt.active : 0), un = CH.unread(X.list, g.uid, X.lastRead);
  s.appendChild(h('div', { class: 'card' }, [h('div', { class: 'lbl', text: 'Conversazione' }), h('div', { class: 'name', style: 'margin:6px 0 2px;font:700 1.1rem var(--serif);color:var(--gold)', text: g.pname || 'Partner' }), h('p', { class: 'small mute', style: 'margin:0', text: 'Visibile solo a voi due. Nessun profilo pubblico, nessun gruppo.' })]));
  s.appendChild(h('div', { class: 'card' }, [h('div', { class: 'lbl', text: 'Capienza' }), h('div', { class: 'meter', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '20000', 'aria-valuenow': String(mt.active), 'aria-label': 'Messaggi attivi' }, [h('i', { style: 'width:' + mt.pct + '%' + (mt.warn ? ';background:var(--amb)' : '') })]), h('p', { class: 'small mute', style: 'margin:8px 0 0', text: mt.active.toLocaleString('it-IT') + ' di 20.000 messaggi attivi' + (un ? ' · ' + un + ' da leggere' : '') })]));
  s.appendChild(btn('w', 'Archivio della chat', function () { ctx.go('archivio'); }, { icon: 'archive' }));
}
/* ---- ricerca ---- */
function toggleSearch(on) {
  var E = X.els, show = on === undefined ? E.search.hidden : on; E.search.hidden = !show;
  if (show) { E.q.focus(); } else { X.search = ''; E.q.value = ''; X.hits = []; markHits(); E.count.textContent = ''; }
}
function runSearch() { X.hits = CH.search(X.list, X.search); X.hi = X.hits.length ? X.hits.length - 1 : -1; markHits(); if (X.hi >= 0) jump(); var E = X.els; var q = X.search.trim().length >= 2; E.count.textContent = !q ? '' : X.hits.length ? (X.hi + 1) + ' di ' + X.hits.length : 'Nessun risultato' + (X.S && X.S.hasMore ? ' nei messaggi caricati' : ''); if (q && X.S && X.S.hasMore) E.count.appendChild(btn('g sm', 'Cerca in tutta la cronologia', function () { X.watcher && X.watcher.loadOlder(X.S.cnt.active + 10); setTimeout(runSearch, 1200); })); }
function markHits() { var set = {}; X.hits.forEach(function (i) { set[i] = 1; }); Array.prototype.forEach.call(X.els.list.querySelectorAll('.msg'), function (e) { var id = e.getAttribute('data-mid'); e.classList.toggle('hit', !!set[id]); e.classList.toggle('cur', X.hi >= 0 && X.hits[X.hi] === id); }); }
function stepHit(d) { if (!X.hits.length) return; X.hi = (X.hi + d + X.hits.length) % X.hits.length; markHits(); jump(); X.els.count.textContent = (X.hi + 1) + ' di ' + X.hits.length; }
function jump() { var e = X.els.list.querySelector('.msg[data-mid="' + X.hits[X.hi] + '"]'); if (e) { try { e.scrollIntoView({ block: 'center' }); } catch (x) {} } }
/* ---- invio, modifica, azioni ---- */
function submit() {
  var E = X.els, text = E.t.value;
  if (X.editing) {
    var mid = X.editing, m = X.list.filter(function (x) { return x.id === mid; })[0], nt = CH.cleanText(text); if (!m || m.from !== X.uid || m.del) { X.editing = ''; renderBar(); return; }
    if (!nt) { ctx.toast('Il messaggio non può essere vuoto: per toglierlo usa «Elimina».'); return; } if (nt === m.t) { X.editing = ''; E.t.value = ''; fitTa(); renderBar(); return; }
    Net.chat.edit(X.pid, mid, nt).then(function () { X.editing = ''; E.t.value = ''; fitTa(); renderBar(); }, function (e) { ctx.toast(e && e.code === 'PERMISSION_DENIED' ? 'Modifica non consentita (archiviazione in corso o messaggio non più modificabile).' : errMsg(e)); });
    return;
  }
  if (enqueue(text, X.replyTo)) { E.t.value = ''; X.replyTo = ''; fitTa(); renderBar(); renderChat(); toBottom(false); E.t.focus(); }
}
function errMsg(e) { return CORE && CORE.errText ? CORE.errText(e) : 'Operazione non riuscita.'; }
function msgMenu(m) {
  var mine = m.from === X.uid, rx = rxOf(m.id), done = function (v) { if (closeFn) closeFn(v); }, closeFn = null;
  var frozen = X.S && X.S.pending && m.ts <= (X.S.pending.upTo || 0);
  var kids = [h('div', { class: 'qt big' }, [h('span', { text: m.del ? 'Messaggio eliminato' : m.t })])];
  if (!m.del) kids.push(h('div', { class: 'rxrow', role: 'group', 'aria-label': 'Reagisci' }, CH.KINDS.map(function (k) { return h('button', { class: 'rxb' + (rx.mine === k ? ' me' : ''), type: 'button', 'aria-label': EMN[k], 'aria-pressed': rx.mine === k ? 'true' : 'false', text: EMO[k], onclick: function () { done(true); Net.chat.react(X.pid, m.id, X.uid, rx.mine === k ? null : k).catch(function (e) { ctx.toast(errMsg(e)); }); } }); })));
  var acts = [];
  if (!m.del) acts.push(btn('g', 'Rispondi', function () { done(true); X.editing = ''; X.replyTo = m.id; renderBar(); X.els.t.focus(); }, { icon: 'reply' }));
  if (mine && !m.del) {
    acts.push(btn('g', 'Modifica', function () { if (frozen) { done(true); ctx.toast('Modifiche sospese: il messaggio rientra in un’archiviazione in corso.'); return; } done(true); X.replyTo = ''; X.editing = m.id; X.els.t.value = m.t; fitTa(); renderBar(); X.els.t.focus(); }, { icon: 'edit' }));
    acts.push(btn('g d', 'Elimina', function () { done(true); if (frozen) { ctx.toast('Eliminazione sospesa: il messaggio rientra in un’archiviazione in corso.'); return; } ctx.confirmDlg('Eliminare il messaggio?', 'Per entrambi resterà l’indicazione «Messaggio eliminato»: il testo viene rimosso e non si può recuperare.', 'Elimina', true).then(function (ok) { if (ok) Net.chat.remove(X.pid, m.id).catch(function (e) { ctx.toast(errMsg(e)); }); }); }, { icon: 'trash' }));
  }
  ctx.dlg('Messaggio · ' + hhmm(m.ts), kids, function (d) { closeFn = d; return acts.concat([btn('g', 'Chiudi', function () { d(false); })]); });
}

/* ---------- Comunicazioni ---------- */
var KIC = { invito: 'link', conferma: 'check', messaggi: 'chat', legame: 'ins', sicurezza: 'shield', sync: 'cloud', archivio: 'archive' };
function paintNotes() {
  var host = X.node && X.node.classList.contains('f3notes') ? X.node : null; if (!host) return; host.textContent = '';
  var l = X.bk.nt, un = CH.noteUnread(l);
  host.appendChild(h('div', { class: 'row', style: 'justify-content:space-between;align-items:center' }, [h('span', { class: 'small mute', text: un ? un + ' da leggere' : 'Tutto letto' }), btn('g sm', 'Segna tutto come letto', function () { l.forEach(function (n) { n.r = 1; }); saveBk(); ctx.badge(); paintNotes(); }, { disabled: !un })]));
  if (!l.length) { host.appendChild(h('div', { class: 'card flat ctr' }, [h('b', { text: 'Nessuna comunicazione' }), h('p', { class: 'small mute', style: 'margin:6px 0 0', text: 'Qui compaiono inviti, conferme, nuovi messaggi e cambi del legame. Solo dentro l’app: nessuna notifica push.' })])); return; }
  l.forEach(function (n) {
    var b = h('button', { class: 'nrow' + (n.r ? '' : ' un'), type: 'button', 'aria-label': n.t + (n.r ? '' : ' (da leggere)') }, [h('span', { class: 'gold' }, [ic(KIC[n.k] || 'bell')]), h('span', { class: 'sp' }, [h('b', { text: n.t }), n.d ? h('span', { class: 'small mute', style: 'display:block', text: n.d }) : null, h('span', { class: 'small mute', text: dayLabel(n.at) + ' · ' + hhmm(n.at) })])]);
    b.addEventListener('click', function () { n.r = 1; saveBk(); ctx.badge(); if (n.k === 'messaggi' && G().active) ctx.go('chat'); else if (n.k === 'archivio') ctx.go('archivio'); else paintNotes(); });
    host.appendChild(b);
  });
}

/* ---------- Archivio ---------- */
function dl(name, text) { try { var b = new Blob([text], { type: 'application/json' }), u = URL.createObjectURL(b), a = D.createElement('a'); a.href = u; a.download = name; D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); return true; } catch (e) { return false; } }
function fname(pid, upTo) { return 'tva-friends-chat-' + pid + '-' + new Date(upTo).toISOString().slice(0, 10) + '.json'; }
function liveExport(upTo, expectN) {                           /* contenuto VIVO dal server (mai dalla finestra in memoria) + impronta */
  return Net.chat.readRange(X.pid, upTo).then(function (ms) { if (expectN != null && ms.length !== expectN) { var e = new Error('count'); e.code = 'f3/arch-count'; throw e; } return CH.digest(CH.exportMsgs(ms, upTo), W.crypto.subtle).then(function (hash) { return { ms: ms, hash: hash }; }); });
}
function snapshot(pid, upTo, ms, hash) {                       /* copia nel backup locale (D10); false se non entra nei limiti */
  var id = 'ar:' + hash.slice(0, 16); if (X.bk.ar.some(function (a) { return a.id === id; })) return true;
  var ex = CH.exportMsgs(ms, upTo); X.bk.ar.push({ id: id, h: hash, pid: pid, up: upTo, at: Date.now(), n: ex.length, m: ex }); return saveBk();
}
function startArchive() {
  var g = G(), A = X.arch; if (A.busy) return; A.busy = true; A.err = ''; A.msg = 'Preparazione…'; paintArchivio();
  Net.chat.readOldest(X.pid, CH.ARCH_MAX + 400).then(function (old) {
    var plan = CH.planArchive(old, 200); if (!plan) { throw Object.assign(new Error('plan'), { code: 'f3/arch-noplan' }); }
    return liveExport(plan.upTo, plan.n).then(function (r) { return { plan: plan, r: r }; });
  }).then(function (x) {
    A.busy = false; A.msg = ''; paintArchivio();
    var exp = CH.buildExport(X.pid, x.r.ms, x.plan.upTo, x.r.hash, g.uid, Date.now()), txt = JSON.stringify(exp);
    var kids = [h('p', { class: 'small', style: 'margin:0 0 8px', text: 'Verranno archiviati i ' + x.plan.n + ' messaggi più vecchi (fino al ' + dayLabel(x.plan.upTo) + '). Prima di toglierli dalla chat viene creato un file con impronta di controllo. Lo stesso passaggio dovrà essere confermato anche dall’altra persona.' }), h('p', { class: 'small mute', style: 'margin:0', text: 'Impronta: ' + x.r.hash.slice(0, 16) + '…' })];
    return ctx.dlg('Avviare l’archiviazione?', kids, function (done) { return [btn('g', 'Annulla', function () { done(false); }), btn('p', 'Scarica il file e proponi', function () { done(true); })]; }).then(function (ok) {
      if (!ok) return; var saved = snapshot(X.pid, x.plan.upTo, x.r.ms, x.r.hash), dled = dl(fname(X.pid, x.plan.upTo), txt);
      if (!saved && !dled) throw Object.assign(new Error('nosave'), { code: 'f3/arch-nosave' });
      return Net.chat.propose(X.pid, g.uid, x.plan.upTo, x.plan.n, x.r.hash).then(function () { return Net.chat.ack(X.pid, g.uid, x.r.hash); }).then(function () { ctx.toast('Proposta inviata: ora deve confermarla anche l’altra persona.'); note('archivio', 'arch:mine:' + x.r.hash.slice(0, 12), 'Archiviazione proposta', 'In attesa della conferma dell’altra persona.', X.pid); });
    });
  }).catch(function (e) { A.busy = false; A.msg = ''; A.err = e && e.code === 'f3/arch-noplan' ? 'Non ci sono abbastanza messaggi vecchi da archiviare (si lasciano sempre almeno 200 messaggi recenti).' : e && e.code === 'f3/arch-count' ? 'I dati sono cambiati durante la preparazione: riprova.' : e && e.code === 'f3/arch-nosave' ? 'Impossibile salvare il file né una copia locale: archiviazione annullata, nulla è stato modificato.' : errMsg(e); paintArchivio(); });
}
function confirmArchive() {
  var g = G(), P = X.S && X.S.pending, A = X.arch; if (!P || A.busy) return; A.busy = true; A.err = ''; A.msg = 'Verifica dell’impronta sui dati reali…'; paintArchivio();
  liveExport(P.upTo, P.n).then(function (r) {
    A.busy = false; A.msg = '';
    if (r.hash !== P.hash) { A.err = 'L’impronta NON coincide con quella proposta: non confermare. Puoi annullare la proposta.'; paintArchivio(); return; }
    var kids = [h('p', { class: 'small', style: 'margin:0 0 8px', text: 'L’impronta dei ' + P.n + ' messaggi coincide con la proposta (' + r.hash.slice(0, 16) + '…). Confermando autorizzi la rimozione dalla chat dopo aver ricevuto il tuo file di copia.' })];
    return ctx.dlg('Confermare l’archiviazione?', kids, function (done) { return [btn('g', 'Annulla', function () { done(false); }), btn('p', 'Scarica il file e conferma', function () { done(true); })]; }).then(function (ok) {
      if (!ok) return; var exp = CH.buildExport(X.pid, r.ms, P.upTo, r.hash, g.uid, Date.now()), saved = snapshot(X.pid, P.upTo, r.ms, r.hash), dled = dl(fname(X.pid, P.upTo), JSON.stringify(exp));
      if (!saved && !dled) { A.err = 'Impossibile salvare il file né una copia locale: conferma annullata.'; paintArchivio(); return; }
      return Net.chat.ack(X.pid, g.uid, r.hash).then(function () { ctx.toast('Conferma registrata.'); });
    });
  }).catch(function (e) { A.busy = false; A.msg = ''; A.err = e && e.code === 'f3/arch-count' ? 'Il numero di messaggi non coincide con la proposta: non confermare.' : errMsg(e); paintArchivio(); });
}
function runArchive() {                                         /* rimozione controllata, riprendibile: ricomincia sempre dal primo messaggio ancora presente nell'intervallo */
  var g = G(), P = X.S && X.S.pending, A = X.arch; if (!P || A.busy) return; var v = CH.archView(P, g.uid, g.partner); if (v.st !== 'in-corso' && v.st !== 'completa') return;
  A.busy = true; A.stop = false; A.err = ''; A.msg = 'Archiviazione in corso…'; A.prog = { done: 0, n: P.n }; paintArchivio();
  Net.chat.readRange(X.pid, P.upTo).then(function (ms) {
    return CH.digest(CH.exportMsgs(ms, P.upTo), W.crypto.subtle).then(function (hash) {
      var left = ms.sort(CH.cmp).map(function (m) { return m.id; }), done0 = P.removed | 0;
      if (left.length && hash !== P.hash && done0 === 0) throw Object.assign(new Error('hash'), { code: 'f3/arch-hash' });   /* mai cancellare se i dati non coincidono con l'impronta confermata */
      return Net.chat.archiveRun(X.pid, left, function (n) { A.prog = { done: done0 + n, n: P.n }; if (X.kind === 'archivio') paintArchivio(); }, function () { return A.stop; });
    });
  }).then(function (r) {
    A.busy = false; A.msg = ''; var fin = X.S && X.S.pending && (X.S.pending.removed | 0) >= P.n;
    if (r && r.stopped) { A.err = 'Archiviazione sospesa: potrai riprenderla da qui.'; paintArchivio(); return; }
    return Net.chat.cancel(X.pid).then(function () { A.prog = null; ctx.toast('Archiviazione completata.'); note('archivio', 'arch:done:' + P.hash.slice(0, 12), 'Archiviazione completata', P.n + ' messaggi archiviati; il file resta salvato.', X.pid); }, function () { A.err = 'Messaggi rimossi; chiusura della proposta non riuscita: riprova.'; });
  }).catch(function (e) { A.busy = false; A.msg = ''; A.err = e && e.code === 'f3/arch-hash' ? 'I dati attuali non coincidono con l’impronta confermata: rimozione bloccata. Annulla la proposta.' : errMsg(e); paintArchivio(); });
}
function paintArchivio() {
  var host = X.node && X.node.classList.contains('f3arch') ? X.node : null; if (!host || !ctx) return; var g = G(), S = X.S, A = X.arch; host.textContent = '';
  if (!g.active || g.blocked || !S) { host.appendChild(h('div', { class: 'card flat ctr' }, [h('b', { text: 'Archivio non disponibile' }), h('p', { class: 'small mute', style: 'margin:6px 0 0', text: g.blocked ? 'Con un blocco attivo non si accede alla chat né agli archivi.' : 'Serve un legame Nexus attivo.' })])); return; }
  var mt = CH.meter(S.cnt.active), v = CH.archView(S.pending, g.uid, g.partner), P = S.pending;
  host.appendChild(h('div', { class: 'card' }, [h('div', { class: 'lbl', text: 'Capienza della chat' }), h('div', { class: 'meter', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '20000', 'aria-valuenow': String(mt.active), 'aria-label': 'Messaggi attivi' }, [h('i', { style: 'width:' + mt.pct + '%' + (mt.warn ? ';background:var(--amb)' : '') })]),
    h('p', { class: 'small', style: 'margin:8px 0 0', text: mt.active.toLocaleString('it-IT') + ' di 20.000 messaggi attivi (' + mt.pct + '%).' }), mt.full ? h('p', { class: 'small bad', text: 'Limite raggiunto: non si può scrivere finché non si archivia.' }) : mt.warn ? h('p', { class: 'small', style: 'color:var(--amb)', text: 'Oltre il 90%: conviene archiviare i messaggi più vecchi.' }) : null]));
  var box = [h('div', { class: 'lbl', text: 'Archiviazione dei messaggi più vecchi' }), h('p', { class: 'small mute', style: 'margin:6px 0 0', text: 'Nessun messaggio viene tolto senza un file di controllo con impronta e senza la conferma di entrambi. Mentre una proposta è aperta, i messaggi interessati non si possono modificare.' })];
  var steps = P ? [['Proposta con impronta', true], ['Tua conferma', v.mine], [(g.pname || 'Partner') + ' conferma', v.theirs], ['Rimozione controllata (' + v.removed + ' di ' + v.n + ')', v.removed >= v.n && v.n > 0]] : [];
  if (P) box.push(h('ol', { class: 'steps small' }, steps.map(function (s) { return h('li', { class: s[1] ? 'ok' : '' }, [ic(s[1] ? 'check' : 'clock'), s[0]]); })));
  if (A.prog) box.push(h('div', { class: 'meter', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(A.prog.n), 'aria-valuenow': String(A.prog.done), 'aria-label': 'Avanzamento' }, [h('i', { style: 'width:' + Math.min(100, Math.round(A.prog.done * 100 / Math.max(1, A.prog.n))) + '%' })]));
  if (A.msg) box.push(h('p', { class: 'small', role: 'status', text: A.msg })); if (A.err) box.push(h('div', { class: 'f3err', role: 'alert', text: A.err }));
  var acts = [];
  if (!P) acts.push(btn('p', 'Avvia l’archiviazione', startArchive, { disabled: A.busy || S.cnt.active < 400 }));
  else {
    if (v.st === 'da-confermare' || v.st === 'mia-da-confermare') acts.push(btn('p', 'Verifica e conferma', confirmArchive, { disabled: A.busy }));
    if (v.st === 'in-corso' || v.st === 'completa') acts.push(btn('p', A.stop || v.removed ? 'Riprendi la rimozione' : 'Esegui la rimozione', runArchive, { disabled: A.busy }));
    if (A.busy && A.prog) acts.push(btn('g', 'Sospendi', function () { A.stop = true; }));
    acts.push(btn('g d', 'Annulla la proposta', function () { ctx.confirmDlg('Annullare la proposta?', v.removed ? 'Alcuni messaggi sono già stati archiviati: restano nel file che hai salvato.' : 'Nessun messaggio è stato rimosso.', 'Annulla proposta', true).then(function (ok) { if (ok) Net.chat.cancel(X.pid).catch(function (e) { A.err = errMsg(e); paintArchivio(); }); }); }, { disabled: A.busy && !!A.prog }));
  }
  host.appendChild(h('div', { class: 'card' }, box.concat([h('div', { class: 'stack', style: 'margin-top:12px' }, acts)])));
  host.appendChild(h('div', { class: 'card' }, [h('div', { class: 'lbl', text: 'Esporta e verifica' }), h('p', { class: 'small mute', style: 'margin:6px 0 10px', text: 'Esporta l’intera cronologia attiva in un file con impronta SHA-256, oppure verifica che un file salvato sia integro.' }),
    h('div', { class: 'stack' }, [btn('w', 'Esporta la cronologia attiva', exportAll, { icon: 'down', disabled: A.busy }), btn('w', 'Verifica un file esportato', function () { fileIn.click(); }, { icon: 'shield' })])]));
  var mine = X.bk.ar.filter(function (a) { return a.pid === g.pid; });
  host.appendChild(h('div', { class: 'card' }, [h('div', { class: 'lbl', text: 'Archivi salvati su questo dispositivo' })].concat(mine.length ? mine.map(function (a) { return h('div', { class: 'arow' }, [h('span', { class: 'sp' }, [h('b', { class: 'small', text: a.n + ' messaggi · fino al ' + dayLabel(a.up) }), h('span', { class: 'small mute', style: 'display:block', text: 'Impronta ' + a.h.slice(0, 12) + '…' })]), btn('g sm', 'Leggi', function () { readArchive(a); }), btn('g sm', 'Scarica', function () { dl(fname(a.pid, a.up), JSON.stringify(CH.buildExport(a.pid, a.m.map(function (o) { return { id: o.i, from: o.f, ts: o.s, t: o.t, del: !!o.d, reply: o.r, ed: o.e }; }), a.up, a.h, '', a.at))); })]); }) : [h('p', { class: 'small mute', style: 'margin:6px 0 0', text: 'Nessun archivio salvato. Gli archivi si leggono solo con il legame attivo e senza blocchi.' })])));
}
var fileIn = D.createElement('input'); fileIn.type = 'file'; fileIn.accept = 'application/json,.json'; fileIn.hidden = true;
fileIn.addEventListener('change', function () {
  var f = fileIn.files && fileIn.files[0]; fileIn.value = ''; if (!f) return; if (f.size > 8e6) { ctx.toast('File troppo grande.'); return; }
  f.text().then(function (t) { var o = null; try { o = JSON.parse(t); } catch (e) {} return CH.checkExport(o, W.crypto.subtle); }).then(function (r) { ctx.dlg(r.ok ? 'File integro' : 'File NON valido', [h('p', { class: 'small', text: r.ok ? 'L’impronta ricalcolata coincide: il contenuto non è stato alterato.' : 'Controllo non superato (' + r.why + '): il file è stato alterato o non è un archivio di chat.' })], function (d) { return [btn('p', 'Chiudi', function () { d(true); })]; }); });
});
function exportAll() {
  var g = G(), A = X.arch; A.busy = true; A.err = ''; A.msg = 'Lettura della cronologia…'; paintArchivio(); var upTo = now();
  liveExport(upTo, null).then(function (r) { A.busy = false; A.msg = ''; dl(fname(X.pid, upTo), JSON.stringify(CH.buildExport(X.pid, r.ms, upTo, r.hash, g.uid, Date.now()))); ctx.toast('Esportati ' + r.ms.length + ' messaggi.'); paintArchivio(); }).catch(function (e) { A.busy = false; A.msg = ''; A.err = errMsg(e); paintArchivio(); });
}
function readArchive(a) {
  var g = G(); if (!g.active || g.blocked) { ctx.toast('Archivio non accessibile: legame non attivo.'); return; } var shown = 200, box = h('div', { class: 'arlist', tabindex: '0' });
  function paint() {
    box.textContent = ''; a.m.slice(0, shown).forEach(function (o) { box.appendChild(h('div', { class: 'arm' + (o.f === g.uid ? ' me' : '') }, [h('span', { class: 'small mute', text: dayLabel(o.s) + ' ' + hhmm(o.s) }), h('div', { text: o.d ? 'Messaggio eliminato' : o.t })])); });
    if (a.m.length > shown) box.appendChild(btn('g sm', 'Mostra altri', function () { shown += 200; paint(); }));
  }
  paint(); ctx.dlg('Archivio · ' + a.n + ' messaggi', [box], function (d) { return [btn('p', 'Chiudi', function () { d(true); })]; });
}

/* ---------- aggancio con ui.js ---------- */
var api = {
  init: function (c) { ctx = c; h = c.h; ic = c.ic; btn = c.btn; X.q = X.q || loadQ(); X.bk = X.bk || loadBk(); D.body.appendChild(fileIn); W.addEventListener('online', kickQueue); W.addEventListener('tva-f3-conn', kickQueue); if (W.visualViewport) { W.visualViewport.addEventListener('resize', function () { fit(); }); W.visualViewport.addEventListener('scroll', function () { fit(); }); } D.addEventListener('visibilitychange', function () { if (!D.hidden) markRead(); }); W.addEventListener('resize', function () { fit(); }); },
  /* chiamata da ui.js a ogni disegno della schermata: il nodo della chat è PERSISTENTE (testo in composizione, scorrimento e focus sopravvivono ai ridisegni) */
  attach: function (kind, host) {
    X.kind = kind; X.visible = true; var cls = kind === 'chat' ? 'f3chat' : kind === 'notes' ? 'f3notes' : 'f3arch';
    if (kind === 'chat') { if (!X.chatNode) X.chatNode = build(); X.node = X.chatNode; } else { X.node = X.node && X.node.classList.contains(cls) && X.node !== X.chatNode ? X.node : h('div', { class: cls + ' stack' }); X.otherNode = X.node; }
    host.textContent = ''; host.appendChild(X.node); ensure();
    if (kind === 'chat') { X.els = X.chatEls || X.els; if (!X.chatEls) X.chatEls = X.els; if (X.saved) { /* scorrimento ripristinato dopo il riattacco */ } renderChat(); markRead(); setTimeout(fit, 0); setTimeout(fit, 120); if (X.saved != null) { X.els.list.scrollTop = X.saved; X.saved = null; } }
    else if (kind === 'notes') paintNotes(); else paintArchivio();
  },
  before: function () { if (X.chatNode && X.kind === 'chat' && X.els && X.els.list) X.saved = X.els.list.scrollTop; },
  hide: function () { X.visible = false; var r = ctx && ctx.root(); if (r) { r.style.top = ''; r.style.bottom = ''; r.style.height = ''; r.removeAttribute('data-ck'); } },
  leave: function () { X.visible = false; X.fresh = true; var r = ctx && ctx.root(); if (r) { r.style.top = ''; r.style.bottom = ''; r.style.height = ''; r.removeAttribute('data-ck'); } },
  onNexus: function () { ensure(); },
  reset: function () { stopWatch(); X.kind = ''; X.visible = false; },
  note: note, unread: unreadCounts, fit: fit,
  theme: function (t) { if (!X.bk) X.bk = loadBk(); if (['dark', 'light', 'auto'].indexOf(t) >= 0) { X.bk.th = t; saveBk(); } },
  savedTheme: function () { var b = loadBk(); return b.th; },
  /* F3: punto di aggancio per nuove fonti di comunicazioni (nessuna implementata in F2) */
  hooks: Object.freeze({ push: function (k, id, t, d) { return note(k, id, t, d, ''); } })
};
W.tvaF3ChatUI = Object.freeze(api);
})(window);
