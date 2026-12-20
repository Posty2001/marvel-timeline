/* TVA FRIENDS 3.0 — F3 — Attività condivise (SOLO progetto TEST): Match Film, Serate, Duelli, Live Room a due, raccolte, Rankings e affinità, Archivio condiviso.
   Logica pura in actcore.js (test Node); scritture = quelle collaudate sulle regole F3. Solo textContent/nodi creati. Nessun XP/PC/ricompensa: queste attività non alterano alcun progresso.
   Persistono sul dispositivo SOLO: le tue preferenze Match (Forse/Non ora restano locali, D5), i promemoria già mostrati e un punteggio di duello non ancora inviato. */
(function (W) {
'use strict';
var A = W.tvaF3Act, Net = W.tvaF3Net, D = W.document;
var KS = 'marvel-ultimate-timeline-friends3-act-v1';
var ctx = null, h, ic, btn, X = { pid: '', uid: '', partner: '', S: null, W: null, MW: null, theirs: {}, host: null, kind: '', tab: 'match', arTab: 'cron', q: '', game: null, rkMine: null, rkErr: '', hb: 0, busy: false, gen: 0 };
function lsGet(k) { try { return W.localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { W.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function isObj(o) { return o !== null && typeof o === 'object' && !Array.isArray(o); }
/* R-042/R-043 — stato locale per ACCOUNT e per NEXUS: `ST.a[uid][pid] = { pf, mq, ps, rem }`. Nulla è condiviso fra account sullo stesso dispositivo.
   I dati storici (versione 1: chiavi per solo `pid`, spesso senza account/epoca) NON vengono né cancellati né attribuiti all'account corrente: restano in quarantena (`ST.lg`),
   non sono mai eseguibili (nessuna scrittura automatica, nemmeno in un Nexus senza epoca) e si possono riprendere solo con una scelta esplicita dell'utente. Prima della migrazione si salva una copia (`…-v1bak`). */
function okKey(k) { return typeof k === 'string' && /^[A-Za-z0-9_-]{3,128}$/.test(k) && k !== '__proto__' && k !== 'constructor' && k !== 'prototype'; }
function newScope() { return { pf: {}, mq: {}, ps: {}, rem: {} }; }
function newLg() { return { pf: {}, mq: {}, ps: {}, rem: {} }; }
function load() {
  var raw = lsGet(KS), o = null; try { o = JSON.parse(raw || 'null'); } catch (e) {}
  var st = { v: 2, a: {}, lg: newLg() }; if (!isObj(o)) return st;
  function sc(u, pid) { st.a[u] = st.a[u] || {}; return (st.a[u][pid] = st.a[u][pid] || newScope()); }
  function sub(x) { return isObj(x) ? x : {}; }
  if (o.v === 2) {
    Object.keys(sub(o.a)).forEach(function (u) { if (!okKey(u) || !isObj(o.a[u])) return; Object.keys(o.a[u]).forEach(function (pid) { var s = o.a[u][pid]; if (!okKey(pid) || !isObj(s)) return; var n = sc(u, pid); n.pf = sub(s.pf); n.mq = sub(s.mq); n.ps = sub(s.ps); n.rem = sub(s.rem); }); });
    ['pf', 'mq', 'ps', 'rem'].forEach(function (k) { st.lg[k] = sub(sub(o.lg)[k]); }); return st;
  }
  try { if (raw && !lsGet(KS + '-v1bak')) lsSet(KS + '-v1bak', raw); } catch (e) {}   /* copia di sicurezza prima di migrare */
  var own = function (e) { return isObj(e) && okKey(e.u) && typeof e.ep === 'string'; };
  Object.keys(sub(o.pf)).forEach(function (pid) { if (!okKey(pid)) return; Object.keys(sub(o.pf[pid])).forEach(function (f) { var e = o.pf[pid][f]; if (!isObj(e)) return; if (own(e)) sc(e.u, pid).pf[f] = e; else { st.lg.pf[pid] = st.lg.pf[pid] || {}; st.lg.pf[pid][f] = e; } }); });
  Object.keys(sub(o.mq)).forEach(function (pid) { if (!okKey(pid)) return; Object.keys(sub(o.mq[pid])).forEach(function (f) { var e = o.mq[pid][f]; if (!isObj(e)) return; if (own(e)) sc(e.u, pid).mq[f] = e; else { st.lg.mq[pid] = st.lg.mq[pid] || {}; st.lg.mq[pid][f] = e; } }); });
  Object.keys(sub(o.ps)).forEach(function (k) { var e = o.ps[k], m = /^([A-Za-z0-9_-]{3,128})\|(.+)$/.exec(k); if (!isObj(e) || !m || !okKey(m[1])) return; if (own(e)) sc(e.u, m[1]).ps[m[2]] = e; else st.lg.ps[k] = e; });
  Object.keys(sub(o.rem)).forEach(function (pid) { if (okKey(pid) && isObj(o.rem[pid])) st.lg.rem[pid] = o.rem[pid]; });
  if (raw && lsGet(KS + '-v1bak') === raw) lsSet(KS, JSON.stringify(st));   /* la versione 2 si salva SOLO se la copia della versione 1 è stata scritta con successo */
  return st;
}
var ST = null;
function save() { lsSet(KS, JSON.stringify(ST)); mirrorBk(); }
function scopeOf(uid, pid, mk) { if (!okKey(uid) || !okKey(pid)) return null; var a = ST.a[uid]; if (!a) { if (!mk) return null; a = ST.a[uid] = {}; } var s = a[pid]; if (!s) { if (!mk) return null; s = a[pid] = newScope(); } return s; }
function SC() { var g = G(); return scopeOf(g.uid, g.pid, true) || newScope(); }   /* senza account/Nexus validi: ambito volatile, mai salvato */
/* A05 – backup personale (D10): le preferenze Match (Sì/Forse/Non ora) vengono rispecchiate nella chiave di backup di Friends, che entra nel backup generale.
   Forse/Non ora restano privati (mai nel cloud né nella sincronizzazione account); il ripristino NON riattiva alcuna autorizzazione: i «Sì» tornano «da riconfermare». */
var KBK = 'marvel-ultimate-timeline-friends3-bk-v1';
function mirrorBk() {
  try { var g = G(); if (!g.pid || !okKey(g.uid)) return; var o = JSON.parse(lsGet(KBK) || 'null'); if (!isObj(o)) o = { v: 1, th: 'dark', nt: [], ar: [] };
    var key = g.pid + '~' + g.uid, mp = isObj(o.mp) ? o.mp : {}, s = scopeOf(g.uid, g.pid, false), p = s ? s.pf : {}, m = {}; Object.keys(p).forEach(function (f) { if (/^[0-9]{3}$/.test(f) && p[f] && p[f].v) m[f] = { v: p[f].v, ts: +p[f].ts || 0 }; });
    if (Object.keys(m).length) mp[key] = m; else delete mp[key]; if (Object.keys(mp).length) o.mp = mp; else delete o.mp; lsSet(KBK, JSON.stringify(o)); } catch (e) {}   /* le chiavi senza `~account` (versioni precedenti) restano intatte */
}
function adoptBk() {   /* solo per il Nexus ATTIVO corrente e per l'account corrente; non sovrascrive mai una scelta locale; un «Sì» ripristinato non va nel cloud da solo.
                          Le voci del backup SENZA account (versioni precedenti) vanno in quarantena: non si attribuiscono a nessuno in automatico. */
  var g = G(); if (!g.pid || !okKey(g.uid) || !g.active || g.blocked) return; var o = null; try { o = JSON.parse(lsGet(KBK) || 'null'); } catch (e) {} if (!isObj(o) || !isObj(o.mp)) return;
  var ch = false, ok = function (f, e) { return /^[0-9]{3}$/.test(f) && isObj(e) && (e.v === 's' || e.v === 'f' || e.v === 'n'); };
  var m = o.mp[g.pid + '~' + g.uid]; if (isObj(m)) { var p = myPrefs(); Object.keys(m).forEach(function (f) { var e = m[f]; if (p[f] || !ok(f, e)) return; p[f] = stamp(e.v === 's' ? { v: 's', ts: +e.ts || 0, rs: 1, why: 'bk' } : { v: e.v, ts: +e.ts || 0 }, g); ch = true; }); }
  var lm = o.mp[g.pid]; if (isObj(lm) && g.pid !== '__proto__') { var Lp = (ST.lg.pf[g.pid] = ST.lg.pf[g.pid] || {}); Object.keys(lm).forEach(function (f) { var e = lm[f]; if (Lp[f] || !ok(f, e)) return; Lp[f] = { v: e.v, ts: +e.ts || 0, bk: 1 }; ch = true; }); }
  if (ch) lsSet(KS, JSON.stringify(ST));
}
function G() { return ctx.get(); }
function now() { return Net.serverNow(); }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function fmt(ts) { try { return new Date(ts).toLocaleString('it-IT', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return new Date(ts).toISOString(); } }
function fmtD(ts) { try { return new Date(ts).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } }
function localInput(ts) { var d = new Date(ts); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }

/* ---------- catalogo (stessi titoli della Timeline: nessuna copia) ---------- */
var CAT = null, CATM = {};
function catalog() {
  if (CAT) return CAT; CAT = []; var li = D.querySelectorAll('li.card-wrap[id^="item-"]'), yr = {};
  try { yr = JSON.parse(D.getElementById('cmpYearData').textContent) || {}; } catch (e) {}
  for (var i = 0; i < li.length; i++) { var id = li[i].id.slice(5), t = li[i].querySelector('.title'); if (/^[0-9]{3}$/.test(id) && t) { var o = { id: id, name: A.cut(t.textContent, 80), year: /^[0-9]{4}$/.test(yr['item-' + id] || '') ? yr['item-' + id] : '' }; CAT.push(o); CATM[id] = o; } }
  CAT.sort(function (a, b) { return a.id < b.id ? -1 : 1; }); return CAT;
}
function tname(fid) { catalog(); return CATM[fid] ? CATM[fid].name : 'Titolo ' + fid; }
function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

/* ---------- sincronizzazione ---------- */
function myPrefs() { return SC().pf; }
function wantList() { var p = myPrefs(); return Object.keys(p).filter(function (f) { return p[f] && p[f].v === 's' && !p[f].rs; }); }
function stopWatch() { if (X.W) { X.W.stop(); X.W = null; } if (X.MW) { X.MW.stop(); X.MW = null; } if (X.MI) { try { X.MI(); } catch (e) {} X.MI = null; } clearInterval(X.hb); X.hb = 0; clearInterval(X.rt); X.rt = 0; if (X.rtT) { clearTimeout(X.rtT); X.rtT = 0; } X.rtg = null; X.S = null; X.theirs = {}; X.pid = ''; X.rtv = null; X.mbusy = false; X.busy = false; X.gen = (X.gen | 0) + 1; X.rkMine = null; }
function ensure() {
  var g = G(); settle(); if (!g.verified || !g.pid || !g.active || g.blocked || !Net.state || !Net.act) { if (X.pid) stopWatch(); return false; }
  if (X.pid === g.pid && X.uid === g.uid && X.partner === g.partner && X.ep === (g.ep || '') && X.W) { var bk = lsGet(KBK) || ''; if (bk !== X.bk) { X.bk = bk; adoptBk(); draw(); } return true; }       /* F4: un backup ripristinato a modulo già caricato (dashboard di Insieme) viene adottato senza ricaricare */
  stopWatch(); X.ep = g.ep || ''; X.pid = g.pid; X.uid = g.uid; X.partner = g.partner; X.bk = lsGet(KBK) || ''; adoptBk();
  var t = tokNow();                                                                                             /* ogni ascoltatore appartiene a QUESTA sessione (account + Nexus + epoca): dopo un cambio non può più scrivere nello stato corrente */
  X.W = Net.act.watch(g.pid, g.uid, g.partner, function (s) { if (!same(t)) return; X.S = s; draw(); retryPending(); flushMq(); rtTick(); });
  clearInterval(X.rt); X.rt = setInterval(function () { guard(); retryPending(); flushMq(); rtTick(); }, 5000);          /* il punteggio rimasto in coda riparte anche senza nuove modifiche nel database */
  X.MW = Net.act.matchWatch(g.pid, g.partner, wantList(), function (th) { if (!same(t)) return; X.theirs = th; draw(); });
  X.MI = Net.act.mineIdx(g.pid, g.uid, function (list) { if (same(t)) reconcileMine(list); });
  /* ripristino delle mie «Sì» dal cloud (altro dispositivo): un solo passaggio per film sulle preferenze locali assenti non è necessario: il cloud è la fonte per «Sì» */
  return true;
}
/* Nexus non più attivo / bloccato / revocato / uscita: si staccano TUTTI gli ascoltatori e si butta la copia in memoria (le regole nuove negano anche i nuovi accessi) */
function guard() { var g = G(); settle(); if (X.pid && (!g.verified || g.pid !== X.pid || g.uid !== X.uid || !g.active || g.blocked)) { stopWatch(); X.game = null; X.rtg = null; if (X.host) draw(true); } }
function retryPending() {
  var g = G(); if (!g.pid || !okKey(g.uid)) return; settle(); if (!g.active || g.blocked) return;
  var sc = SC(), k = Object.keys(sc.ps).filter(function (d) { return mineIt(sc.ps[d], g); }); if (!k.length || !Net.online() || X.busy) return;
  var did = k[0], p = sc.ps[did], t = tokNow(); if (!chanOk(t)) return; X.busy = true;
  Net.act.run(A.ops.duelScore(g.pid, g.uid, did, p.s, p.tot, p.ms, now())).then(function () {
    var o = scopeOf(t.uid, t.pid, false); if (o && o.ps[did] === p) delete o.ps[did]; save();
    if (t.gen === (X.gen | 0)) X.busy = false; if (!same(t)) return; ctx.toast('Risultato del duello inviato.'); draw();                      /* risposta di un'altra sessione: aggiorna SOLO il suo ambito */
  }, function (e) {
    if (t.gen === (X.gen | 0)) X.busy = false;
    if (/PERMISSION|permission/i.test((e && e.code) || '')) { var o = scopeOf(t.uid, t.pid, false); if (o && o.ps[did] === p) delete o.ps[did]; save(); }
  });
}
function draw(force) {
  if (!X.host || !X.host.isConnected) return; var ae = D.activeElement;
  if (!force && ae && X.host.contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
  var st = X.host.scrollTop; X.host.textContent = ''; build(X.host); X.host.scrollTop = st;
}

/* ---------- componenti ---------- */
function seg(items, cur, fn) { return h('div', { class: 'acseg', role: 'tablist' }, items.map(function (it) { return h('button', { type: 'button', role: 'tab', class: 'acs' + (cur === it[0] ? ' on' : ''), 'aria-selected': cur === it[0] ? 'true' : 'false', onclick: function () { fn(it[0]); } }, [it[1]]); })); }
function need(text) { return h('div', { class: 'card flat ctr' }, [h('b', { text: 'Serve un legame attivo' }), h('p', { class: 'small mute', style: 'margin:6px 0 0', text: text || 'Le attività condivise sono disponibili quando il Nexus è attivo e senza blocchi.' }), btn('w', 'Vai a Insieme', function () { ctx.go('insieme'); })]); }
function errBox() { var e = X.S && X.S.errors || {}, bad = Object.keys(e).filter(function (k) { return e[k] === 'PERMISSION_DENIED'; }); if (!bad.length) return null; return h('div', { class: 'card flat small', role: 'alert' }, [ic('alert'), ' Il server ha negato la lettura di alcune parti delle attività condivise (permesso negato: ' + bad.join(', ') + '). Può dipendere dal legame non più attivo o riattivato in una nuova sessione, da un blocco o dall’accesso non ancora verificato; se persiste dopo aver ricontrollato questi punti, le regole del database potrebbero non essere allineate. Nessun dato è stato modificato.']); }
function errMsg(e) { return /PERMISSION|permission/i.test((e && e.code) || '') ? 'Il server ha rifiutato l’operazione (permesso negato). Lo stato del legame può essere cambiato (riattivato, bloccato o chiuso); riapri Friends e riprova. Nessun dato è stato modificato.' : (e && e.code === 'f3/offline' ? 'Sei offline: riprova tra poco.' : 'Operazione non riuscita. Riprova.'); }
/* run: mostra l'esito E PROPAGA il rifiuto (chi dipende dall'esito concatena .then; nessuno stato locale cambia se la scrittura fallisce) */
function run(p, ok) { return p.then(function (r) { if (ok) ctx.toast(ok); return r; }, function (e) { ctx.toast(errMsg(e)); throw e; }); }
/* fire: scrittura "a sé stante" (nessuno stato locale da proteggere): l'errore è già mostrato, non resta un rifiuto non gestito */
function fire(p, ok) { return run(p, ok).catch(function () { return null; }); }
/* C4: locandina dai riferimenti già presenti nell'app (window.tvaTmdb.poster, solo metadati/URL; nessuna copia). Senza locandina (offline, TMDB spento, titolo senza immagine) resta un riquadro con iniziale e tinta stabile. */
/* C4/DT6: dice con chiarezza i pesi realmente usati quando una componente 40/40/20 non è disponibile (il punteggio non cambia, è solo la spiegazione) */
function wtxt(a) { if (!a || !a.ok || !a.w) return ''; var nm = { O: 'in comune', P: 'posizioni', T: 'fasce' }, u = ['O', 'P', 'T'].filter(function (k) { return a.w[k] !== undefined; }).map(function (k) { return nm[k] + ' ' + a.w[k] + ' %'; }).join(' · ');
  var mi = ['P', 'T'].filter(function (k) { return a.miss && a.miss[k]; }).map(function (k) { return (k === 'P' ? 'posizioni' : 'fasce') + ': ' + a.miss[k]; });
  return a.redistributed ? 'Pesi usati: ' + u + (mi.length ? ' (' + mi.join('; ') + ')' : '') : ''; }
function hue(s) { var n = 0, i; s = String(s); for (i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 360; return n; }
function thumb(fid, cls) {
  var nm = tname(fid).replace(/^(the|il|lo|la)\s+/i, ''), w = h('span', { class: 'acth ' + (cls || ''), style: '--ph:' + hue('f' + fid), 'aria-hidden': 'true' }, [h('span', { class: 'acth-i', text: (nm.charAt(0) || '·').toUpperCase() })]);
  try {
    var P = W.tvaTmdb && typeof W.tvaTmdb.poster === 'function' ? W.tvaTmdb.poster(fid, 'thumb') : null;
    if (P && P.src && P.kind !== 'tv-anim') { var im = new Image(); im.alt = ''; im.decoding = 'async'; im.loading = 'lazy'; im.referrerPolicy = 'no-referrer'; im.srcset = P.srcset; im.src = P.src; im.onload = function () { w.classList.add('has-pic'); }; im.onerror = function () { try { im.remove(); } catch (e) {} }; w.appendChild(im); }
  } catch (e) {}
  return w;
}
function film(fid, extra, flat) { var t = h('div', { class: 'acft' }, [h('b', { text: tname(fid) }), CATM[fid] && CATM[fid].year ? h('span', { class: 'small mute', text: ' · ' + CATM[fid].year }) : null, extra || null]); return h('div', { class: 'acf' + (flat ? '' : ' wp') }, flat ? [t] : [thumb(fid), t]); }
function titlePicker(onPick, selected) {
  catalog(); var q = h('input', { class: 'f3in', type: 'search', placeholder: 'Cerca un titolo della Timeline', 'aria-label': 'Cerca titolo', autocomplete: 'off' }), list = h('div', { class: 'aclist', role: 'listbox' });
  function paint() { var k = norm(q.value), n = 0; list.textContent = ''; CAT.forEach(function (t) { if (n >= 30 || (k && norm(t.name).indexOf(k) < 0)) return; n++; list.appendChild(h('button', { type: 'button', role: 'option', class: 'acpick' + (selected && selected() === t.id ? ' on' : ''), onclick: function () { onPick(t.id); paint(); } }, [t.name + (t.year ? ' (' + t.year + ')' : '')])); }); if (!n) list.appendChild(h('p', { class: 'small mute', text: 'Nessun titolo trovato.' })); }
  q.addEventListener('input', paint); paint(); return h('div', {}, [q, list]);
}

/* ---------- Match Film ---------- */
function matchView() {
  var g = G(), left = [], mine = myPrefs(), S = X.S || {}, theirsAll = X.theirs || {}, evs = Object.keys(S.ev || {}).map(function (k) { return Object.assign({ id: k }, S.ev[k]); });
  var ms = A.matches(mine, theirsAll, evs, now()), due = A.dueReminders(ms, remAll(), now()), pn = g.pname || 'l’altra persona';
  var nWant = wantList().length, nPend = Object.keys(mq()).filter(function (f) { return mineIt(mq()[f], g); }).length, lgN = Object.keys(legacyOf(g.pid)).length;
  left.push(h('div', { class: 'card acm-info' }, [h('h3', { text: 'Nexus Match' }), h('p', { class: 'small mute', style: 'margin:6px 0 0', text: 'Scegli «Lo voglio vedere» sui titoli che ti interessano. C’è un match solo se lo scegliete entrambi. «Forse» e «Non ora» restano solo su questo dispositivo; una tua scelta positiva non viene mostrata a ' + pn + ' finché non la fa anche lui/lei.' }),
    h('div', { class: 'acm-stat', role: 'group', 'aria-label': 'Riepilogo' }, [h('span', { class: 'chip', text: nWant + (nWant === 1 ? ' titolo voluto' : ' titoli voluti') }), h('span', { class: 'chip ' + (ms.length ? 'ok' : ''), text: ms.length + (ms.length === 1 ? ' match' : ' match') }), nPend ? h('span', { class: 'chip am', text: nPend + ' in attesa di conferma' }) : null])]));
  if (lgN) left.push(h('div', { class: 'card tone aclg', 'data-legacy': String(lgN) }, [h('b', { text: 'Scelte precedenti su questo dispositivo' }), h('p', { class: 'small mute', style: 'margin:4px 0 8px', text: lgN + (lgN === 1 ? ' scelta salvata' : ' scelte salvate') + ' da una versione precedente non ' + (lgN === 1 ? 'risulta' : 'risultano') + ' legate a un account. Finché non decidi non vengono né usate né inviate.' }), btn('sm', 'Riprendile in questo account', function () { ctx.confirmDlg('Riprendere le scelte precedenti?', 'Potrebbero appartenere a un’altra persona che ha usato questo dispositivo. I «Sì» tornano «da riconfermare»: nulla viene inviato da solo.', 'Riprendi', false).then(function (ok) { if (ok) adoptLegacy(); }); })]));
  if (due.length) left.push(h('div', { class: 'card tone' }, [h('b', { text: 'Da pianificare' }), h('p', { class: 'small mute', style: 'margin:4px 0 8px', text: 'Questi match non hanno ancora una serata da oltre 60 giorni. Nessuna scadenza: è solo un promemoria.' })].concat(due.map(function (m) { return h('div', { class: 'row' }, [film(m.fid), h('span', { class: 'sp' }), btn('p sm', 'Pianifica', function () { newEvening(m.fid); }), btn('g sm', 'Più tardi', function () { remAll()[m.fid] = now(); save(); draw(true); })]); }))));
  var mc = h('div', { class: 'card' }, [h('h3', { text: 'I vostri match' + (ms.length ? ' · ' + ms.length : '') })]);
  if (ms.length) { var grid = h('div', { class: 'acm-grid' }); ms.forEach(function (m) { grid.appendChild(h('div', { class: 'acm-card', 'data-fid': m.fid }, [thumb(m.fid, 'lg'), h('div', { class: 'acm-b' }, [h('b', { text: tname(m.fid) }), CATM[m.fid] && CATM[m.fid].year ? h('span', { class: 'small mute', text: CATM[m.fid].year }) : null, m.evenings ? h('span', { class: 'chip ok', text: m.evenings === 1 ? '1 serata' : m.evenings + ' serate' }) : h('span', { class: 'chip am', text: 'Nessuna serata' }), btn('p sm', 'Alla serata', function () { newEvening(m.fid); })])])); }); mc.appendChild(grid); }
  else mc.appendChild(h('div', { class: 'acm-empty' }, [ic('star'), h('p', { class: 'small', style: 'margin:8px 0 2px', text: 'Nessun match ancora.' }), h('p', { class: 'small mute', style: 'margin:0', text: nWant ? 'Hai scelto ' + nWant + (nWant === 1 ? ' titolo' : ' titoli') + ': quando ne sceglie uno anche ' + pn + ' compare qui, con la locandina.' : 'Scegli «Lo voglio vedere» su almeno un titolo dell’elenco: il match nasce quando lo sceglie anche ' + pn + '.' })]));
  left.push(mc);
  var q = X.q, k = norm(q), shown = 0, rows = [];
  catalog().forEach(function (t) { if (shown >= 25 || (k && norm(t.name).indexOf(k) < 0)) return; shown++; var cur = mine[t.id] ? (mine[t.id].rs ? 'rs' : mine[t.id].v) : '';
    rows.push(h('div', { class: 'acrow2 acr-m' + (cur === 's' ? ' want' : '') }, [film(t.id, pendingFid(t.id) ? h('span', { class: 'chip am', text: ' In attesa di conferma' }) : (cur === 'rs' ? h('span', { class: 'chip am', text: ({ ep: ' Da riconfermare: il legame è cambiato', nc: ' Da riconfermare: non risulta confermato', lg: ' Da riconfermare: scelta ripresa dal passato' }[mine[t.id].why] || ' Da riconfermare dopo il ripristino') }) : null)), h('div', { class: 'acopt', role: 'group', 'aria-label': 'La tua preferenza per ' + t.name }, [['s', 'Lo voglio vedere'], ['f', 'Forse'], ['n', 'Non ora']].map(function (o) { return h('button', { type: 'button', class: 'acop' + (cur === o[0] ? ' on' : ''), 'aria-pressed': cur === o[0] ? 'true' : 'false', onclick: function () { setPref(t.id, cur === o[0] ? '' : o[0]); } }, [o[1]]); }))])); });
  var search = h('input', { class: 'f3in', id: 'acq', type: 'search', placeholder: 'Cerca un titolo', 'aria-label': 'Cerca un titolo', autocomplete: 'off', value: q }); search.addEventListener('input', function () { X.q = search.value; draw(true); var s2 = X.host.querySelector('#acq'); if (s2) { s2.focus(); try { s2.setSelectionRange(s2.value.length, s2.value.length); } catch (e) {} } });
  var right = h('div', { class: 'card acm-titles' }, [h('h3', { text: 'Titoli' }), search].concat(rows).concat([!shown ? h('p', { class: 'small mute', text: 'Nessun titolo trovato.' }) : null, shown >= 25 ? h('p', { class: 'small mute', text: 'Mostrati i primi 25: affina la ricerca.' }) : null]));
  return [h('div', { class: 'acm' }, [h('div', { class: 'acm-l' }, left), h('div', { class: 'acm-r' }, [right])])];
}
/* Match Film (A04). Il cloud è la fonte per i «Sì»: lo stato locale cambia SOLO dopo l'esito positivo del server.
   Le intenzioni (`ST.a[uid][pid].mq[fid] = {v, ts, ep}`) restano in coda finché non vanno a buon fine (errore di rete → riprova, idempotente);
   un rifiuto delle regole (PERMISSION_DENIED) le scarta con un messaggio. «Forse»/«Non ora» restano solo locali, ma togliere un «Sì» richiede prima il ritiro nel cloud. */
function mq() { return SC().mq; }
function remAll() { return SC().rem; }
/* R-001 (code offline): ogni intenzione/punteggio accodato ricorda l'epoca del canale in cui è nato (`ep`); l'account è l'AMBITO che la contiene (`ST.a[uid][pid]`).
   Una voce è eseguibile SOLO nel proprio canale (stessa epoca) e a nome del proprio account. Non appena il dispositivo apprende una revoca, un blocco, una chiusura o una rotazione
   dell'epoca (`settle`), le voci della sessione invalidata smettono di essere eseguibili: l'intenzione dell'utente si CONSERVA come scelta locale («da riconfermare»), il punteggio di un duello
   di una sessione chiusa si scarta con un avviso. Voci senza epoca (dati storici) non sono mai eseguibili: stanno in quarantena (`ST.lg`). */
function mineIt(it, g) { return !!it && typeof it.ep === 'string' && it.ep === (g.ep || ''); }
function stamp(o, g) { o.ep = g.ep || ''; o.u = g.uid; return o; }
function tokNow() { var g = G(); return { gen: X.gen | 0, uid: g.uid, pid: g.pid, ep: g.ep || '' }; }
function same(t) { var g = G(); return !!t && t.gen === (X.gen | 0) && t.uid === g.uid && t.pid === g.pid && t.ep === (g.ep || '') && !!g.active && !g.blocked; }
function chanOk(t) { try { var C = W.tvaF3Core; return !C || !C.epoch || (C.epoch.get(t.pid) || '') === t.ep; } catch (e) { return true; } }   /* il canale globale corrisponde all'epoca della sessione */
function demote(sc, uid, keep) {   /* keep = epoca ancora valida (le sue voci restano) oppure null = nessuna epoca valida */
  var n = 0, ep0 = keep;
  Object.keys(sc.mq).forEach(function (f) { var it = sc.mq[f]; if (it && ep0 !== null && it.ep === ep0) return; delete sc.mq[f]; n++;
    if (!isObj(it)) return; var e = typeof it.ep === 'string' ? it.ep : '';
    if (it.v === 's') { var c = sc.pf[f]; if (c && c.v === 's') { c.rs = 1; c.why = 'ep'; delete c.cs; } else sc.pf[f] = { v: 's', ts: +it.ts || 0, ep: e, u: uid, rs: 1, why: 'ep' }; }
    else if (it.v === 'f' || it.v === 'n') sc.pf[f] = { v: it.v, ts: +it.ts || 0, ep: e, u: uid };       /* scelta privata: si applica solo in locale */
    else if (it.v === '') delete sc.pf[f]; });
  Object.keys(sc.ps).forEach(function (d) { var it = sc.ps[d]; if (it && ep0 !== null && it.ep === ep0) return; delete sc.ps[d]; n++; });
  return n;
}
function settle() {   /* apprende dal contesto (non dall'assenza di dati): kind noto e Nexus non più attivo / bloccato / epoca cambiata */
  var g = G(); if (!g.pid || !okKey(g.uid) || !g.kind) return 0; var sc = scopeOf(g.uid, g.pid, false); if (!sc) return 0;
  var n = (g.kind === 'active' && !g.blocked) ? demote(sc, g.uid, g.ep || '') : (g.kind === 'closed' || g.kind === 'solo' || g.blocked ? demote(sc, g.uid, null) : 0);
  if (n) { save(); X.MW && X.MW.setFids(wantList()); ctx.toast(n === 1 ? 'Una scelta in coda non è stata inviata: il legame è cambiato. Resta su questo dispositivo, da riconfermare.' : n + ' scelte in coda non sono state inviate: il legame è cambiato. Restano su questo dispositivo, da riconfermare.'); if (X.host) draw(true); }
  return n;
}
function purgeStale() { return settle(); }
function pendingFid(fid) { return mineIt(mq()[fid], G()); }
function psMine(did) { var e = SC().ps[did]; return mineIt(e, G()) ? e : null; }
function applyIn(sc, t, fid, v, ts, cs) { if (!v) delete sc.pf[fid]; else { sc.pf[fid] = { v: v, ts: ts, ep: t.ep, u: t.uid }; if (cs) sc.pf[fid].cs = 1; } }
function applyLocal(fid, v, ts, cs) { applyIn(SC(), tokNow(), fid, v, ts, cs); save(); X.MW && X.MW.setFids(wantList()); }
function flushMq() {
  var g = G(); if (!g.pid || !okKey(g.uid)) return; settle(); if (!g.active || g.blocked) return;
  var q = mq(), ids = Object.keys(q).filter(function (f) { return mineIt(q[f], g); }); if (!ids.length || X.mbusy || !Net.online()) return;
  var fid = ids[0], it = q[fid], t = tokNow(); if (!chanOk(t)) return; X.mbusy = true;
  var op = it.v === 's' ? A.ops.want(g.pid, g.uid, fid, it.ts) : A.ops.unwant(g.pid, g.uid, fid);
  Net.act.run(op).then(function () {
    var sc = scopeOf(t.uid, t.pid, false), cur = same(t);                                                          /* la risposta aggiorna SOLO l'ambito che l'ha avviata; se è rimasta un'intenzione più recente non la tocca */
    if (sc && sc.mq[fid] === it) { delete sc.mq[fid]; applyIn(sc, t, fid, it.v, it.ts, it.v === 's'); }
    save(); if (t.gen === (X.gen | 0)) X.mbusy = false;                                                          /* il flag è di questa stessa sessione: si libera sempre; se è subentrata un'altra sessione non lo si tocca */
    if (!cur) return; X.MW && X.MW.setFids(wantList()); draw(true); flushMq();
  }, function (e) {
    var cur = same(t); if (t.gen === (X.gen | 0)) X.mbusy = false;
    if (/PERMISSION|permission/i.test((e && e.code) || '')) { var sc = scopeOf(t.uid, t.pid, false); if (sc && sc.mq[fid] === it) delete sc.mq[fid]; save(); if (cur) { ctx.toast('Preferenza non salvata: ' + errMsg(e)); draw(true); flushMq(); } }   /* rifiutata: non si riprova all'infinito */
    else if (cur) draw(true);                                                                                                                                                                   /* rete/altro: resta in coda e riparte da sola */
  });
}
function setPref(fid, v) {
  var g = G(), p = myPrefs(), q = mq(), prev = p[fid] ? p[fid].v : '', ts = now(), inCloud = (prev === 's' && !p[fid].rs) || (q[fid] && q[fid].v === 's');
  if (v === 's' || inCloud) { q[fid] = stamp({ v: v || '', ts: ts }, g); save(); draw(true); flushMq(); return; }       /* tocca il cloud: lo stato locale cambia dopo il server */
  delete q[fid]; applyLocal(fid, v, ts, false); draw(true);
}
/* riallineamento con l'indice privato `pmi` del mio account (altro dispositivo / ripristino): per i «Sì» il cloud prevale, tranne dove ho una modifica in coda.
   Nessuna voce locale si ripubblica da sola: un «Sì» non confermato o nato in un'altra epoca resta «da riconfermare». */
function reconcileMine(list) {
  if (!list) return; var g = G(), q = mq(), p = myPrefs(), cloud = {}, ch = false; list.forEach(function (f) { cloud[f] = 1; });
  Object.keys(cloud).forEach(function (f) { if (mineIt(q[f], g)) return; if (!p[f] || p[f].v !== 's') { p[f] = stamp({ v: 's', ts: now(), cs: 1 }, g); ch = true; } else if (!p[f].cs || p[f].rs) { p[f].cs = 1; delete p[f].rs; delete p[f].why; stamp(p[f], g); ch = true; } });
  Object.keys(p).forEach(function (f) { if (p[f].v !== 's' || cloud[f] || mineIt(q[f], g)) return;
    if (p[f].rs) return;                                                                 /* già «da riconfermare»: mai riscritto da solo */
    if (!mineIt(p[f], g)) { p[f].rs = 1; p[f].why = 'ep'; delete p[f].cs; ch = true; return; }   /* nata in un'altra epoca del canale: si CONSERVA ma resta «da riconfermare» (nessuna ripubblicazione, nessuna perdita) */
    if (p[f].cs) { delete p[f]; ch = true; }                                            /* tolto da un altro dispositivo */
    else { p[f].rs = 1; p[f].why = 'nc'; ch = true; } });                               /* «Sì» locale mai confermato: non si riscrive da solo, si chiede di riconfermarlo */
  if (ch) { save(); X.MW && X.MW.setFids(wantList()); draw(); flushMq(); }
}
/* Dati storici in quarantena (versioni precedenti, senza account/epoca verificabili): mai usati né inviati; l'utente può riprenderli in QUESTO account con una scelta esplicita. */
function legacyOf(pid) {
  var o = {}, a = ST.lg.pf[pid] || {}, b = ST.lg.mq[pid] || {};
  Object.keys(a).forEach(function (f) { if (isObj(a[f]) && !a[f].ad && (a[f].v === 's' || a[f].v === 'f' || a[f].v === 'n')) o[f] = a[f]; });
  Object.keys(b).forEach(function (f) { if (isObj(b[f]) && !b[f].ad && (b[f].v === 's' || b[f].v === 'f' || b[f].v === 'n') && !o[f]) o[f] = b[f]; });
  return o;
}
function adoptLegacy() {
  var g = G(); if (!g.pid || !okKey(g.uid)) return; var p = myPrefs(), o = legacyOf(g.pid), n = 0;
  Object.keys(o).forEach(function (f) { if (!/^[0-9]{3}$/.test(f)) return; var e = o[f]; if (!p[f]) { p[f] = stamp(e.v === 's' ? { v: 's', ts: +e.ts || 0, rs: 1, why: 'lg' } : { v: e.v, ts: +e.ts || 0 }, g); n++; } });
  [ST.lg.pf[g.pid], ST.lg.mq[g.pid]].forEach(function (m) { if (isObj(m)) Object.keys(m).forEach(function (f) { if (isObj(m[f])) m[f].ad = 1; }); });   /* restano nell'archivio storico, segnate come riprese: mai cancellate */
  save(); X.MW && X.MW.setFids(wantList()); ctx.toast(n ? n + (n === 1 ? ' scelta ripresa' : ' scelte riprese') + ': i «Sì» vanno riconfermati.' : 'Nessuna scelta nuova da riprendere.'); draw(true);
}

/* ---------- Serate ---------- */
function evViews() { var g = G(), S = X.S || {}; return A.evOrder(Object.keys(S.ev || {}).map(function (k) { return A.evView(Object.assign({ id: k }, S.ev[k]), g.uid, g.partner, now()); }).filter(Boolean)); }
function newEvening(fid, existing) {
  var g = G(), v = existing || null, f = { t: v ? v.t : (fid ? tname(fid) : ''), d: v ? v.d : (Math.ceil((now() + 86400000 * 2) / 3600000) * 3600000), fid: v ? v.fid : (fid || ''), pl: v ? v.pl : '', nt: v ? v.nt : '' };
  var ti = h('input', { class: 'f3in', id: 'evt', maxlength: '60', value: f.t, 'aria-label': 'Titolo della serata' }), di = h('input', { class: 'f3in', id: 'evd', type: 'datetime-local', value: localInput(f.d), 'aria-label': 'Data e ora' }), pl = h('input', { class: 'f3in', id: 'evp', maxlength: '60', value: f.pl, placeholder: 'Luogo (facoltativo)', 'aria-label': 'Luogo' }), nt = h('input', { class: 'f3in', id: 'evn', maxlength: '200', value: f.nt, placeholder: 'Nota (facoltativa)', 'aria-label': 'Nota' });
  var picked = f.fid; var pk = titlePicker(function (id) { picked = id; if (!ti.value || ti.value === tname(f.fid) || !f.t) { ti.value = tname(id); } }, function () { return picked; });
  ctx.dlg(v ? 'Cambia la serata' : 'Nuova serata Marvel', [h('label', { class: 'f3l', for: 'evt', text: 'Titolo' }), ti, h('label', { class: 'f3l', for: 'evd', text: 'Quando' }), di, h('label', { class: 'f3l', text: 'Film o serie (facoltativo)' }), pk, picked ? h('p', { class: 'small', text: 'Selezionato: ' + tname(picked) }) : null, pl, nt, v ? h('p', { class: 'small mute', text: 'Cambiando la data, ' + (g.pname || 'l’altra persona') + ' dovrà accettare di nuovo.' }) : null], function (done) {
    return [btn('g', 'Annulla', function () { done(false); }), btn('p', v ? 'Proponi la nuova data' : 'Proponi la serata', function () {
      var d = Date.parse(di.value), t = ti.value.trim(); if (!t || isNaN(d)) { ctx.toast('Titolo e data sono obbligatori.'); return; } done(true);
      if (v) fire(Net.act.run(A.ops.evEdit(g.pid, g.uid, v.id, { t: t, d: d, fid: picked || null, pl: pl.value.trim() || null, nt: nt.value.trim() || null })), 'Nuova proposta inviata.');
      else fire(Net.act.run(A.ops.evNew(g.pid, g.uid, A.rid(function (n) { var b = new Uint8Array(n); W.crypto.getRandomValues(b); return b; }, 10), { t: t, d: d, fid: picked, pl: pl.value.trim(), nt: nt.value.trim() }, now())), 'Serata proposta.');
    })]; });
}
function eveningCard(v) {
  var g = G(), st = { p: ['am', 'Da confermare'], c: ['ok', 'Confermata'], x: ['bad', 'Annullata'], f: ['', 'Fatta'] }[v.st];
  var acts = [];
  if (v.st === 'p' && v.canAccept) acts.push(btn('p sm', 'Accetta', function () { fire(Net.act.run(A.ops.evAccept(g.pid, g.uid, v.id, v.d)), 'Accettata.'); }));
  if (v.st === 'p' && v.byMe) acts.push(btn('sm', 'Cambia data', function () { newEvening(null, v); }));
  if (v.st === 'c') acts.push(btn('sm', 'Calendario', function () { exportIcs(v); }));
  if ((v.st === 'c' || v.st === 'p') && v.past) acts.push(btn('sm', 'Segna come fatta', function () { fire(Net.act.run(A.ops.evState(g.pid, v.id, 'f')), 'Serata completata.'); }));
  if (v.st === 'p' || v.st === 'c') acts.push(btn('g sm', 'Annulla', function () { ctx.confirmDlg('Annullare la serata?', 'La serata resta nella cronologia come annullata.', 'Annulla la serata', true).then(function (ok) { if (ok) fire(Net.act.run(A.ops.evState(g.pid, v.id, 'x')), 'Serata annullata.'); }); }));
  if (v.byMe && v.st !== 'f') acts.push(btn('g sm', 'Elimina', function () { ctx.confirmDlg('Eliminare la serata?', 'Viene tolta per entrambi. Non si può annullare.', 'Elimina', true).then(function (ok) { if (ok) fire(Net.act.run(A.ops.evDel(g.pid, v.id)), 'Serata eliminata.'); }); }));
  return h('div', { class: 'card acev', 'data-ev': v.id }, [h('div', { class: 'row' }, [h('b', { text: v.t }), h('span', { class: 'sp' }), h('span', { class: 'chip ' + st[0], text: st[1] })]), h('div', { class: 'small', text: fmt(v.d) + (v.pl ? ' · ' + v.pl : '') }), v.fid ? film(v.fid) : null, v.nt ? h('p', { class: 'small mute', style: 'margin:4px 0 0', text: v.nt }) : null,
    v.st === 'p' ? h('p', { class: 'small mute', style: 'margin:4px 0 0', text: v.mine ? 'Hai accettato. Attendi ' + (g.pname || 'l’altra persona') + '.' : 'Proposta di ' + (g.pname || 'l’altra persona') + '.' }) : null, h('div', { class: 'row wrap', style: 'margin-top:8px' }, acts)]);
}
function exportIcs(v) { var S = X.S.ev[v.id]; var txt = A.evIcs(Object.assign({}, S, { id: v.id }), v.id); try { var b = new Blob([txt], { type: 'text/calendar' }), a = D.createElement('a'); a.href = W.URL.createObjectURL(b); a.download = 'serata-marvel.ics'; D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { W.URL.revokeObjectURL(a.href); }, 4000); ctx.toast('File calendario creato.'); } catch (e) { ctx.toast('Esportazione non riuscita.'); } }
function serateView() {
  var vs = evViews(), kids = [h('div', { class: 'card' }, [h('div', { class: 'row' }, [h('h3', { text: 'Serate Marvel' }), h('span', { class: 'sp' }), btn('p sm', 'Nuova serata', function () { newEvening(); }, { icon: 'plus' })]), h('p', { class: 'small mute', style: 'margin:6px 0 0', text: 'Pianificate insieme: una persona propone, l’altra accetta. I promemoria sono solo dentro l’app.' })])];
  evDueNotes(vs).forEach(function (v) { kids.push(h('div', { class: 'card tone' }, [ic('clock'), ' ', h('b', { text: 'Domani: ' + v.t }), h('span', { class: 'small mute', text: ' · ' + fmt(v.d) })])); });
  if (!vs.length) kids.push(h('div', { class: 'card flat ctr small mute', text: 'Nessuna serata. Proponi la prima, anche partendo da un vostro match.' })); else vs.forEach(function (v) { kids.push(eveningCard(v)); });
  return kids;
}
function evDueNotes(vs) { return A.evDue(vs, now()); }

/* ---------- Duelli ---------- */
function quizApi() { return W.tvaFriendsQuiz && typeof W.tvaFriendsQuiz.gen === 'function' ? W.tvaFriendsQuiz : null; }
function duelViews() { var g = G(), S = X.S || {}; return Object.keys(S.duel || {}).map(function (k) { var d = Object.assign({ id: k, sc: (S.dsc || {})[k] || {} }, S.duel[k]); return A.duelView(d, g.uid, g.partner); }).filter(Boolean).sort(function (a, b) { return b.ts - a.ts; }); }
function newDuel(n, live) {
  var g = G(), Q = quizApi(); if (!Q) { ctx.toast('Il motore delle domande non è disponibile.'); return; }
  var seed = (W.crypto.getRandomValues(new Uint32Array(1))[0] >>> 0) || 1, qs = Q.gen(seed, n); if (qs.length < n) { ctx.toast('Dati del catalogo insufficienti per questo duello.'); return; }
  var did = A.rid(function (k) { var b = new Uint8Array(k); W.crypto.getRandomValues(b); return b; }, 10), qh = Q.hash(qs);
  var op = live ? A.ops.rtNew(g.pid, g.uid, did, seed, n, qh, now()) : A.ops.duelNew(g.pid, g.uid, did, seed, n, qh, now());
  /* il duello parte SOLO se il server ha accettato la creazione (mai una partita su un duello inesistente) */
  run(Net.act.run(op), live ? 'Sala d’attesa aperta: aspetta ' + (g.pname || 'l’altra persona') + '.' : 'Sfida lanciata: gioca la tua partita.').then(function () {
    if (live) { X.rtg = { id: did, rd: true }; X.tab = 'duelli'; draw(true); }
    else setTimeout(function () { playDuel({ id: did, seed: seed, n: n, qh: String(qh) }); }, 300);
  }, function () {});
}
/* ---- Duelli in TEMPO REALE (D4): sala d'attesa → entrambi pronti → conto alla rovescia comune (t0 del server) → partita → risultato in dsc/ ---- */
function skew() { return Net.serverNow() - Date.now(); }
function rtOf(id) { var g = G(), r = X.S && X.S.rt && X.S.rt[id]; return r ? A.rtView(Object.assign({ id: id }, r), g.uid, g.partner, Date.now(), skew()) : null; }
function rtTick() {
  var g = G(), id = X.rtg && X.rtg.id, r = id && X.S && X.S.rt && X.S.rt[id]; if (!id || !r || !g.active || g.blocked) return;
  var v = rtOf(id), t = Net.serverNow();
  if ((r.st === 'l' || r.st === 'g') && Net.online() && (!X.rtg.hb || t - X.rtg.hb > 10000)) { X.rtg.hb = t; Net.act.run(A.ops.rtPresence(g.pid, g.uid, id, t, !!X.rtg.rd || !!(v.me && v.me.rd))).catch(function () {}); }   /* battito: la disconnessione si vede dall'assenza */
  if (v.canStart && !X.rtg.starting) { X.rtg.starting = true; Net.act.run(A.ops.rtStart(g.pid, id, t + 4000)).catch(function () { X.rtg && (X.rtg.starting = false); }); }                         /* solo il creatore, solo con entrambi pronti */
  if ((v.ph === 'countdown' || v.ph === 'play') && !X.game && !(X.S.dsc && X.S.dsc[id] && X.S.dsc[id][g.uid])) startRtGame(r, v);
  var pg = r.pg || {}; if (r.st === 'g' && pg[g.uid] && pg[g.uid].fin && g.partner && pg[g.partner] && pg[g.partner].fin && !X.rtg.closed) { X.rtg.closed = true; Net.act.run(A.ops.rtState(g.pid, id, 'd')).catch(function () {}); }
  if ((v.ph === 'wait' || v.ph === 'lobby' || v.ph === 'ready' || v.ph === 'countdown') && X.host && !X.rtT) X.rtT = setTimeout(function () { X.rtT = 0; if (X.rtg && X.host) draw(true); }, 500);   /* ridisegno per il conto alla rovescia */
}
function startRtGame(r, v) {
  var Q = quizApi(), qs = Q && Q.gen(r.seed | 0, r.n); if (!qs || String(Q.hash(qs)) !== String(r.qh)) { ctx.toast('Questo duello è stato creato con una versione diversa dell’app: aggiorna entrambi i dispositivi.'); return; }
  X.game = { d: { id: v.id, seed: r.seed, n: r.n, qh: r.qh }, qs: qs, i: 0, ans: [], t0: 0, picked: -1, rt: v.id, playAt: v.playAt, ep: G().ep || '', u: G().uid };
}
function rtJoin(id) { X.rtg = { id: id, rd: false }; X.tab = 'duelli'; rtTick(); draw(true); }
function rtReady() { var g = G(); X.rtg.rd = true; X.rtg.hb = 0; fire(Net.act.run(A.ops.rtPresence(g.pid, g.uid, X.rtg.id, now(), true)), null).then(function () { draw(true); }); }
function rtLeave(abandon) {
  var g = G(), id = X.rtg && X.rtg.id; X.game = null; X.rtg = null; if (X.rtT) { clearTimeout(X.rtT); X.rtT = 0; }
  if (abandon && id) fire(Net.act.run(A.ops.duelAbandon(g.pid, id, true)), 'Duello annullato.'); draw(true);
}
function rtLobbyView() {
  var g = G(), id = X.rtg.id, v = rtOf(id), who = g.pname || 'l’altra persona', kids = [], body;
  if (!v) return [h('div', { class: 'card ctr' }, [h('h3', { text: 'Duello dal vivo' }), h('p', { class: 'small mute', text: 'Caricamento della sala…' }), btn('g w', 'Indietro', function () { rtLeave(false); })])];
  var back = btn('g w', v.st === 'l' ? 'Annulla il duello' : 'Torna ai duelli', function () { rtLeave(v.st === 'l'); });
  if (v.ph === 'x') body = [h('b', { text: 'Duello annullato' }), h('p', { class: 'small mute', text: 'La sessione è stata chiusa. Nessun punteggio registrato.' })];
  else if (v.ph === 'expired') body = [h('b', { text: 'Sala scaduta' }), h('p', { class: 'small mute', text: 'Nessuno è entrato entro 10 minuti. Puoi aprirne una nuova.' })];
  else if (v.ph === 'wait') body = [h('b', { text: 'In attesa di ' + who }), h('p', { class: 'small mute', text: v.byMe ? 'Appena entra nella sala potete partire insieme. Il duello resta visibile nella lista.' : 'Entra nella sala per iniziare.' })];
  else if (v.ph === 'lobby') body = [h('b', { text: who + ' è nella sala' }), v.me && v.me.rd ? h('p', { class: 'small mute', text: 'Sei pronto/a. Aspetto che lo sia anche ' + who + '.' }) : btn('p w', 'Sono pronto/a', rtReady)];
  else if (v.ph === 'ready') body = [h('b', { text: 'Siete pronti' }), h('p', { class: 'small mute', text: v.byMe ? (v.partnerHere ? 'Avvio in corso…' : who + ' non risponde: attendi che torni online.') : 'Avvio in corso…' })];
  else if (v.ph === 'countdown') body = [h('b', { text: 'Si parte' }), h('p', { style: 'font:700 2.4rem var(--serif);margin:8px 0', text: String(Math.max(1, Math.ceil((v.playAt - (Date.now() + skew())) / 1000))) })];
  else body = [h('b', { text: v.ph === 'done' ? 'Partita conclusa' : 'Partita in corso' }), h('p', { class: 'small mute', text: 'Il risultato compare nella lista dei duelli.' })];
  kids.push(h('div', { class: 'card ctr acrt', 'data-rt': v.ph }, [h('h3', { text: 'Duello dal vivo · ' + v.n + ' domande' })].concat(body).concat([h('div', { class: 'stack', style: 'margin-top:10px' }, [back])])));
  return kids;
}
function playDuel(d) {
  var Q = quizApi(), qs = Q && Q.gen(d.seed | 0, d.n); if (!qs || String(Q.hash(qs)) !== String(d.qh)) { ctx.toast('Questo duello è stato creato con una versione diversa dell’app: aggiorna entrambi i dispositivi.'); return; }
  X.game = { d: d, qs: qs, i: 0, ans: [], t0: Date.now(), picked: -1, ep: G().ep || '', u: G().uid }; X.tab = 'duelli'; draw(true);
}
function finishGame() {
  var g = G(), gm = X.game, s = A.scoreOf(gm.qs, gm.ans), ms = Math.max(0, Date.now() - gm.t0), did = gm.d.id;
  gm.done = { s: s, tot: gm.qs.length, ms: ms };
  if ((gm.ep || '') !== (g.ep || '') || gm.u !== g.uid || !okKey(g.uid)) { ctx.toast('Il legame è stato riattivato durante la partita: il risultato non viene inviato.'); draw(true); return; }   /* R-001: il duello appartiene al canale e all'account in cui è nato */
  var t = tokNow(), sc = SC(), ent = (sc.ps[did] = stamp({ s: s, tot: gm.qs.length, ms: ms }, g)); save();
  if (chanOk(t)) {
    if (gm.rt) Net.act.run(A.ops.rtProgress(g.pid, g.uid, gm.rt, gm.qs.length, s, true)).catch(function () {});
    Net.act.run(A.ops.duelScore(g.pid, g.uid, did, s, gm.qs.length, ms, now())).then(function () { var o = scopeOf(t.uid, t.pid, false); if (o && o.ps[did] === ent) delete o.ps[did]; save(); if (same(t)) draw(true); }, function () { if (same(t)) { ctx.toast('Risultato salvato su questo dispositivo: lo invierò appena possibile.'); draw(true); } });
  }
  draw(true);
}
function gameView() {
  var gm = X.game, kids = [];
  if (gm.done) { var pend = !!psMine(gm.d.id); return [h('div', { class: 'card ctr' }, [h('h3', { text: 'Partita conclusa' }), h('p', { style: 'font:700 2rem var(--serif);margin:8px 0', text: gm.done.s + ' / ' + gm.done.tot }), h('p', { class: 'small mute', text: 'Tempo ' + Math.round(gm.done.ms / 1000) + ' s' + (pend ? ' · invio del risultato in corso…' : ' · risultato inviato') }), h('div', { class: 'stack' }, [btn('p w', 'Torna ai duelli', function () { X.game = null; X.rtg = null; if (X.rtT) { clearTimeout(X.rtT); X.rtT = 0; } draw(true); })])])]; }
  if (gm.rt) { var rv = rtOf(gm.rt), left = gm.playAt - (Date.now() + skew());
    if (rv && (rv.ph === 'x')) { return [h('div', { class: 'card ctr' }, [h('h3', { text: 'Duello annullato' }), h('p', { class: 'small mute', text: 'La sessione è stata chiusa.' }), btn('p w', 'Torna ai duelli', function () { rtLeave(false); })])]; }
    if (left > 0) { if (!X.rtT) X.rtT = setTimeout(function () { X.rtT = 0; if (X.game && X.host) draw(true); }, 250); return [h('div', { class: 'card ctr acrt', 'data-rt': 'countdown' }, [h('h3', { text: 'Si parte' }), h('p', { style: 'font:700 2.4rem var(--serif);margin:8px 0', text: String(Math.max(1, Math.ceil(left / 1000))) })])]; }
    if (!gm.t0) gm.t0 = Date.now(); }
  var q = gm.qs[gm.i], last = gm.i === gm.qs.length - 1;
  if (gm.rt) { var pv = rtOf(gm.rt), pgp = pv && pv.theirProg; kids.push(h('div', { class: 'card flat small acrt', 'data-rt': 'play', role: 'status' }, [ic('user'), ' ' + (G().pname || 'L’altra persona') + ': ' + (pgp ? pgp.i + ' / ' + gm.qs.length + (pgp.fin ? ' · ha finito' : '') : 'sta per iniziare'), pv && pv.partnerGone ? h('b', { style: 'display:block;margin-top:4px', text: 'Connessione persa: ' + (G().pname || 'l’altra persona') + ' non risponde da oltre 45 secondi. Puoi continuare: il tuo risultato resta valido. Oppure annulla il duello.' }) : null])); }
  kids.push(h('div', { class: 'card' }, [h('div', { class: 'small mute', text: 'Domanda ' + (gm.i + 1) + ' di ' + gm.qs.length }), h('h3', { style: 'margin:6px 0 10px', text: q.text })].concat(q.opts.map(function (o, k) { return h('button', { type: 'button', class: 'acans' + (gm.picked === k ? ' on' : ''), onclick: function () { gm.picked = k; draw(true); } }, [String(o)]); })).concat([h('div', { class: 'row', style: 'margin-top:10px' }, [btn('g sm', 'Esci dalla partita', function () { (gm.rt ? ctx.confirmDlg('Annullare il duello dal vivo?', 'Uscendo il duello si chiude per entrambi, senza vincitore.', 'Annulla il duello', true).then(function (ok) { if (ok) rtLeave(true); }) : ctx.confirmDlg('Uscire dalla partita?', 'Il punteggio non viene registrato: potrai rigiocarla finché non la termini.', 'Esci', true).then(function (ok) { if (ok) { X.game = null; draw(true); } })); }), h('span', { class: 'sp' }), btn('p', last ? 'Concludi' : 'Avanti', function () { if (gm.picked < 0) { ctx.toast('Scegli una risposta.'); return; } gm.ans[gm.i] = gm.picked; gm.picked = -1; if (last) finishGame(); else { gm.i++; if (gm.rt) Net.act.run(A.ops.rtProgress(G().pid, G().uid, gm.rt, gm.i, A.scoreOf(gm.qs.slice(0, gm.i), gm.ans), false)).catch(function () {}); draw(true); } })])])));
  return kids;
}
function duelliView() {
  if (X.game) return gameView();
  if (X.rtg) return rtLobbyView();
  var g = G(), vs = duelViews(), st = A.duelStats(vs), kids = [h('div', { class: 'card' }, [h('h3', { text: 'Duelli Marvel' }), h('p', { class: 'small mute', style: 'margin:6px 0 8px', text: 'Stesse domande per entrambi, anche in momenti diversi. Vince chi fa più punti; a parità, chi è più veloce. Il risultato dell’altra persona si vede solo dopo aver giocato. Nessun XP o ricompensa.' }), h('div', { class: 'row wrap' }, [5, 10, 15].map(function (n) { return btn(n === 10 ? 'p' : '', n + ' domande', function () { newDuel(n); }); })), h('p', { class: 'small mute', style: 'margin:10px 0 6px', text: 'Dal vivo: entrate insieme in una sala, partite nello stesso istante e vedete l’avanzamento dell’altra persona.' }), h('div', { class: 'row wrap' }, [btn('', 'Duello dal vivo · 10 domande', function () { newDuel(10, true); }, { icon: 'bolt' })])])];
  if (st.played || st.aband) kids.push(h('div', { class: 'card row acstat' }, [chipN(st.win, 'vinti', 'ok'), chipN(st.lose, 'persi', 'bad'), chipN(st.tie, 'pari', ''), chipN(st.aband, 'abbandonati', 'am')]));
  if (!vs.length) kids.push(h('div', { class: 'card flat ctr small mute', text: 'Nessun duello ancora.' }));
  vs.forEach(function (v) {
    var res = { win: ['ok', 'Hai vinto'], lose: ['bad', 'Ha vinto ' + (g.pname || 'l’altra persona')], tie: ['', 'Pari'], ab: ['am', 'Abbandonato'] }[v.result] || null, acts = [];
    if (v.canPlay) acts.push(btn('p sm', 'Gioca', function () { playDuel(v); }));
    if (v.rt && v.st === 'o' && !v.mine) acts.push(btn('p sm', 'Entra nella sala', function () { rtJoin(v.id); }));
    if (v.st === 'o') acts.push(btn('g sm', 'Abbandona', function () { ctx.confirmDlg('Abbandonare il duello?', 'Il duello si chiude per entrambi senza vincitore.', 'Abbandona', true).then(function (ok) { if (ok) fire(Net.act.run(A.ops.duelAbandon(g.pid, v.id)), 'Duello abbandonato.'); }); }));
    if (v.result && v.result !== 'ab') acts.push(btn('sm', 'Rivincita', function () { newDuel(v.n, v.rt); }));
    var pend = psMine(v.id);
    kids.push(h('div', { class: 'card acduel', 'data-duel': v.id }, [h('div', { class: 'row' }, [h('b', { text: v.n + ' domande' + (v.rt ? ' · dal vivo' : '') }), h('span', { class: 'small mute', text: ' · ' + fmtD(v.ts) }), h('span', { class: 'sp' }), res ? h('span', { class: 'chip ' + res[0], text: res[1] }) : (v.waiting ? h('span', { class: 'chip am', text: 'In attesa di ' + (g.pname || 'l’altra persona') }) : h('span', { class: 'chip', text: 'Aperto' }))]),
      h('div', { class: 'small', text: 'Tu: ' + (v.mine ? v.mine.s + '/' + v.mine.tot + ' · ' + Math.round(v.mine.ms / 1000) + ' s' : (pend ? pend.s + '/' + pend.tot + ' · da inviare' : 'non ancora giocato')) + (v.theirs ? ' · ' + (g.pname || 'Altro') + ': ' + v.theirs.s + '/' + v.theirs.tot + ' · ' + Math.round(v.theirs.ms / 1000) + ' s' : '') }), h('div', { class: 'row wrap', style: 'margin-top:8px' }, acts)]));
  });
  return kids;
}
function chipN(n, l, c) { return h('span', { class: 'chip ' + c, text: n + ' ' + l }); }

/* ---------- Live Room a due ---------- */
function liveView() {
  var g = G(), S = X.S || {}, v = A.lrView(S.lr, g.uid, g.partner, now()), kids = [];
  if (!v.on) {
    var pick = ''; kids.push(h('div', { class: 'card' }, [h('h3', { text: 'Live Room' }), h('p', { class: 'small mute', style: 'margin:6px 0 8px', text: 'Una stanza privata per guardare insieme a distanza. Solo voi due: nessuna stanza pubblica, nessun gruppo.' }), titlePicker(function (id) { pick = id; var s = X.host.querySelector('#lrsel'); if (s) s.textContent = 'Titolo scelto: ' + tname(id); }, function () { return pick; }), h('p', { class: 'small', id: 'lrsel', text: 'Scegli un titolo per iniziare.' }), btn('p w', 'Apri la stanza', function () { if (!pick) { ctx.toast('Scegli un titolo.'); return; } fire(Net.act.run(A.ops.lrStart(g.pid, g.uid, pick, now())), 'Stanza aperta.').then(heartbeat); })]));
    return kids;
  }
  heartbeatSoon();
  kids.push(h('div', { class: 'card acroom' }, [h('div', { class: 'row' }, [ic('ins'), h('b', { text: 'In sala: ' + tname(v.fid) }), h('span', { class: 'sp' }), h('span', { class: 'chip ' + (v.both ? 'ok' : 'am'), text: v.both ? 'Siete insieme' : 'Ti aspetta' })]),
    h('div', { class: 'row', style: 'margin-top:8px' }, [h('span', { class: 'chip ' + (v.me ? 'ok' : ''), text: 'Tu' + (v.me ? ' · presente' : ' · assente') }), h('span', { class: 'chip ' + (v.partner ? 'ok' : ''), text: (g.pname || 'Partner') + (v.partner ? ' · presente' : ' · assente') })]),
    v.emoji ? h('p', { style: 'font-size:1.6rem;margin:8px 0', text: v.emoji }) : null,
    h('div', { class: 'row wrap', style: 'margin-top:8px' }, ['🍿', '🔥', '😱', '😂', '👏'].map(function (e) { return btn('sm', e, function () { fire(Net.act.run(A.ops.lrPresence(g.pid, g.uid, now(), e)), null); }, { aria: 'Invia ' + e }); })),
    h('div', { class: 'stack', style: 'margin-top:10px' }, [btn('g w', 'Chiudi la stanza', function () { fire(Net.act.run(A.ops.lrEnd(g.pid, now())), 'Stanza chiusa.'); })])]));
  return kids;
}
function heartbeat() { var g = G(); if (!g.active || g.blocked || !Net.online()) return; Net.act.run(A.ops.lrPresence(g.pid, g.uid, now())).catch(function () {}); }
function heartbeatSoon() { if (X.hb) return; heartbeat(); X.hb = setInterval(function () { if (!X.S || !X.S.lr || X.S.lr.st !== 'on' || X.kind !== 'attivita' || X.tab !== 'live') { clearInterval(X.hb); X.hb = 0; return; } heartbeat(); draw(); }, 30000); }

/* ---------- Raccolte ---------- */
function raccolteView() {
  var g = G(), S = X.S || {}, kids = [h('div', { class: 'card achead' }, [h('div', { class: 'row' }, [h('h3', { text: 'Raccolte condivise' }), h('span', { class: 'sp' }), btn('p sm', 'Nuova raccolta', newCol, { icon: 'plus' })]), h('p', { class: 'small mute', style: 'margin:6px 0 0', text: 'Liste di titoli che costruite insieme: film preferiti, da rivedere, serate a tema.' })])];
  var cols = Object.keys(S.col || {}).map(function (k) { return A.colView(S.col[k], k); }).filter(Boolean).sort(function (a, b) { return b.ts - a.ts; });
  if (!cols.length) kids.push(h('div', { class: 'card flat ctr small mute', text: 'Nessuna raccolta.' }));
  var cwrap = h('div', { class: 'accols' }); if (cols.length) kids.push(cwrap);
  cols.forEach(function (c) {
    var sel = ''; cwrap.appendChild(h('div', { class: 'card accol', 'data-col': c.id }, [h('div', { class: 'row' }, [h('b', { text: c.n }), h('span', { class: 'small mute', text: ' · ' + c.items.length + ' titoli' }), h('span', { class: 'sp' }), c.by === g.uid ? btn('g sm', 'Elimina', function () { ctx.confirmDlg('Eliminare la raccolta?', 'Viene tolta per entrambi.', 'Elimina', true).then(function (ok) { if (ok) fire(Net.act.run(A.ops.colDel(g.pid, c.id)), 'Raccolta eliminata.'); }); }) : null])]
      .concat(c.items.map(function (f) { return h('div', { class: 'row acrow' }, [film(f), h('span', { class: 'sp' }), btn('g sm', 'Togli', function () { fire(Net.act.run(A.ops.colRemove(g.pid, c.id, f)), null); })]); }))
      .concat([btn('sm', 'Aggiungi un titolo', function () { var pick = ''; ctx.dlg('Aggiungi a «' + c.n + '»', [titlePicker(function (id) { pick = id; }, function () { return pick; })], function (done) { return [btn('g', 'Chiudi', function () { done(false); }), btn('p', 'Aggiungi', function () { if (!pick) { ctx.toast('Scegli un titolo.'); return; } done(true); fire(Net.act.run(A.ops.colAdd(g.pid, c.id, pick)), 'Aggiunto.'); })]; }); })])));
  });
  return kids;
}
function newCol() { var g = G(), i = h('input', { class: 'f3in', maxlength: '40', 'aria-label': 'Nome della raccolta', placeholder: 'Es. Da rivedere insieme' }); ctx.dlg('Nuova raccolta', [i], function (done) { return [btn('g', 'Annulla', function () { done(false); }), btn('p', 'Crea', function () { var n = i.value.trim(); if (!n) { ctx.toast('Dai un nome alla raccolta.'); return; } done(true); fire(Net.act.run(A.ops.colNew(g.pid, g.uid, A.rid(function (k) { var b = new Uint8Array(k); W.crypto.getRandomValues(b); return b; }, 10), n, now())), 'Raccolta creata.'); })]; }); }

/* ---------- Attività (hub) ---------- */
function attivitaView(host) {
  var g = G(); if (!g.active || g.blocked) { host.appendChild(need()); return; }
  var e = errBox(); if (e) host.appendChild(e);
  host.appendChild(seg([['match', 'Match'], ['serate', 'Serate'], ['duelli', 'Duelli'], ['live', 'Live'], ['raccolte', 'Raccolte']], X.tab, function (t) { if (X.game && t !== 'duelli') X.game = null; X.tab = t; X.q = ''; draw(true); }));
  var f = { match: matchView, serate: serateView, duelli: duelliView, live: liveView, raccolte: raccolteView }[X.tab] || matchView;
  f().forEach(function (k) { if (k) host.appendChild(k); });
}

/* ---------- Rankings e affinità ---------- */
function rankingsView(host) {
  var g = G(); if (!g.active || g.blocked) { host.appendChild(need('Il confronto delle classifiche è disponibile con un legame attivo.')); return; }
  var e = errBox(); if (e) host.appendChild(e);
  var S = X.S || {}, mineCloud = (S.rk || {})[g.uid] || {}, theirCloud = (S.rk || {})[g.partner] || {};
  host.appendChild(h('div', { class: 'card' }, [h('h3', { text: 'Classifiche condivise' }), h('p', { class: 'small mute', style: 'margin:6px 0 0', text: 'Scegli, una per una, quali delle tue classifiche vedere insieme a ' + (g.pname || 'l’altra persona') + '. Resta tutto nel motore Rankings: qui condividi solo l’elenco ordinato, non le immagini né le note.' })]));
  var box = h('div', { class: 'card' }, [h('h3', { text: 'Le tue classifiche' })]); host.appendChild(box);
  if (!W.tvaRankings) { box.appendChild(h('p', { class: 'small mute', text: 'Il modulo Rankings non è disponibile in questo momento.' })); }
  else if (X.rkMine === null) { box.appendChild(h('p', { class: 'small mute', text: 'Caricamento…' })); W.tvaRankings.list({}).then(function (l) { return Promise.all((l || []).filter(function (r) { return r && (r.kind === 'top' || r.kind === 'tier') && r.count >= 1; }).slice(0, 40).map(function (r) { return W.tvaRankings.get(r.id).catch(function () { return null; }); })); }).then(function (all) { X.rkMine = all.filter(function (r) { return r && (r.items || []).length >= 1; }); X.rkErr = ''; draw(true); }, function () { X.rkMine = []; X.rkErr = 'Impossibile leggere le classifiche.'; draw(true); }); }
  else {
    if (X.rkErr) box.appendChild(h('p', { class: 'small', text: X.rkErr }));
    if (!X.rkMine.length) box.appendChild(h('p', { class: 'small mute', text: 'Non hai ancora classifiche. Creale in TVA Rankings: poi potrai condividerle qui.' }));
    X.rkMine.forEach(function (r) {
      var cl = mineCloud[r.id], shared = !!cl, stale = shared && (r.updatedAt || 0) > (cl.ts || 0) + 1000;
      box.appendChild(h('div', { class: 'row acrow', 'data-rk': r.id }, [h('div', { class: 'sp' }, [h('b', { text: r.title }), h('div', { class: 'small mute', text: (r.kind === 'tier' ? 'Tier List' : 'Top') + ' · ' + (r.items || []).length + ' elementi' + (shared ? ' · condivisa' + (stale ? ' (modificata dopo)' : '') : '') })]),
        shared && stale ? btn('sm', 'Aggiorna', function () { shareRk(r); }) : null,
        btn(shared ? 'g sm' : 'p sm', shared ? 'Non condividere' : 'Condividi', function () { if (shared) fire(Net.act.run(A.ops.rkUnshare(g.pid, g.uid, r.id)), 'Condivisione ritirata.'); else shareRk(r); })]));
    });
  }
  var mine = Object.keys(mineCloud).map(function (k) { return mineCloud[k]; }), theirs = Object.keys(theirCloud).map(function (k) { return theirCloud[k]; });
  var cmp = A.compareAll(mine, theirs), cb = h('div', { class: 'card', id: 'acaff' }, [h('h3', { text: 'Affinità' })]); host.appendChild(cb);
  if (!theirs.length) cb.appendChild(h('p', { class: 'small mute', text: (g.pname || 'L’altra persona') + ' non ha condiviso classifiche: l’affinità non è confrontabile (non significa 0 %).' }));
  else if (!cmp.rows.length) cb.appendChild(h('p', { class: 'small mute', text: 'Non ci sono classifiche della stessa categoria condivise da entrambi. Non confrontabile (non significa 0 %).' }));
  else {
    cb.appendChild(h('p', { style: 'font:700 2.2rem var(--serif);margin:6px 0', text: cmp.avg === null ? 'n.d.' : cmp.avg + ' %' })); cb.appendChild(h('p', { class: 'small mute', text: cmp.avg === null ? 'Nessuna categoria confrontabile.' : 'Media di ' + cmp.comparable + (cmp.comparable === 1 ? ' categoria confrontabile' : ' categorie confrontabili') + (cmp.notComparable ? ' · ' + cmp.notComparable + ' non confrontabili' : '') + '. Pesi di riferimento: 40 % elementi in comune, 40 % posizioni, 20 % fasce (solo Tier List). Se una componente non è disponibile, il suo peso passa alle altre in proporzione: per ogni categoria sono indicati i pesi realmente usati.' }));
    cmp.rows.forEach(function (r) {
      var a = r.a, pc = function (x) { return x === null ? 'n.d.' : Math.round(x * 100) + ' %'; };
      var card = h('div', { class: 'acaffrow' }, [h('div', { class: 'row' }, [h('b', { text: r.title }), h('span', { class: 'sp' }), h('span', { class: 'chip ' + (a.ok ? 'ok' : ''), text: a.ok ? a.score + ' %' : 'Non confrontabile' })])]);
      if (!a.ok) card.appendChild(h('p', { class: 'small mute', style: 'margin:4px 0 0', text: a.why })); else card.appendChild(h('p', { class: 'small mute', style: 'margin:4px 0 0', text: 'In comune ' + a.common + ' su ' + a.union + ' (' + pc(a.O) + ') · posizioni ' + pc(a.P) + (a.T !== null ? ' · fasce ' + pc(a.T) : '') + (a.note ? ' · ' + a.note : '') }));
      if (a.ok && wtxt(a)) card.appendChild(h('p', { class: 'small mute aff-w', style: 'margin:2px 0 0', text: wtxt(a) }));
      var pod = A.podium(r.theirs); if (pod.length) card.appendChild(h('p', { class: 'small', style: 'margin:4px 0 0', text: 'Podio di ' + (g.pname || 'lui/lei') + ': ' + pod.map(function (k, i) { return (i + 1) + '. ' + labelKey(k); }).join(' · ') }));
      if (a.commonList && a.commonList.length) card.appendChild(h('p', { class: 'small mute', style: 'margin:4px 0 0', text: 'Preferenze comuni: ' + a.commonList.slice(0, 6).map(labelKey).join(', ') + (a.commonList.length > 6 ? '…' : '') }));
      cb.appendChild(card);
    });
  }
  var oth = theirs.filter(function (t) { return !cmp.rows.some(function (r) { return r.theirs === t; }); });
  if (oth.length) host.appendChild(h('div', { class: 'card' }, [h('h3', { text: 'Condivise da ' + (g.pname || 'lui/lei') })].concat(oth.map(function (t) { var p = A.podium(t); return h('div', { class: 'acrow' }, [h('b', { text: t.t }), h('div', { class: 'small mute', text: (t.k === 'tier' ? 'Tier List' : 'Top') + (p.length ? ' · podio: ' + p.map(labelKey).join(' · ') : '') })]); }))));
}
function labelKey(k) { var m = /^([a-z]+):(.+)$/.exec(k); if (!m) return k; if (m[1] === 'n') return m[2]; var c = W.tvaRankings && W.tvaRankings.catalog && W.tvaRankings.catalog.get ? null : null; if (m[1] === 'film' || m[1] === 'titolo' || /^[0-9]{3}$/.test(m[2])) return tname(m[2]); return m[2]; }
function shareRk(r) { var g = G(), p = A.packRanking(r); fire(Net.act.run(A.ops.rkShare(g.pid, g.uid, r.id, p, now())), 'Classifica condivisa.'); }

/* ---------- Archivio condiviso ---------- */
function archivioView(host) {
  var g = G();
  if (!g.active || g.blocked) { host.appendChild(need('L’archivio condiviso è disponibile con un legame attivo.')); return; }
  var S = X.S || {}, evs = evViews(), ds = duelViews(), evl = Object.keys(S.ev || {}).map(function (k) { return Object.assign({ id: k }, S.ev[k]); }), ms = A.matches(myPrefs(), X.theirs, evl, now()), hist = A.history(evs, ds, ms), st = A.duelStats(ds);
  host.appendChild(h('div', { class: 'card row acstat' }, [chipN(ms.length, 'match', ''), chipN(evs.filter(function (v) { return v.st === 'f'; }).length, 'serate fatte', 'ok'), chipN(st.win + st.lose + st.tie, 'duelli giocati', ''), chipN(Object.keys(S.col || {}).length, 'raccolte', '')]));
  host.appendChild(h('div', { class: 'card' }, [h('h3', { text: 'Cronologia' })].concat(hist.length ? hist.slice(0, 60).map(function (x) { var lab = x.k === 'ev' ? ['Serata', x.t + (x.st === 'x' ? ' (annullata)' : '')] : x.k === 'duel' ? ['Duello', { win: 'vinto', lose: 'perso', tie: 'pari', ab: 'abbandonato' }[x.result]] : ['Match', tname(x.id)]; return h('div', { class: 'row acrow' }, [h('span', { class: 'chip', text: lab[0] }), h('span', { class: 'sp', text: lab[1] }), h('span', { class: 'small mute', text: fmtD(x.ts) })]); }) : [h('p', { class: 'small mute', text: 'Ancora nessuna attività conclusa.' })])));
  host.appendChild(h('div', { class: 'card' }, [h('h3', { text: 'Raccolte' })].concat(Object.keys(S.col || {}).length ? Object.keys(S.col).map(function (k) { var c = A.colView(S.col[k], k); return h('div', { class: 'row acrow' }, [h('b', { text: c.n }), h('span', { class: 'sp small mute', text: c.items.length + ' titoli' })]); }) : [h('p', { class: 'small mute', text: 'Nessuna raccolta.' })])));
  histView(host, g);
  host.appendChild(h('p', { class: 'small mute', text: 'Questi dati vivono nel vostro Nexus privato e non lasciano il legame. Se il legame si chiude, l’accesso si interrompe per entrambi; con la riattivazione tornano disponibili.' }));
}


/* ---------- R-001: storico delle sessioni precedenti (doppio consenso, sola lettura) ---------- */
var HOFF = [];
function histView(host, g) {
  HOFF.forEach(function (o) { try { o(); } catch (e) {} }); HOFF = [];
  var H = Net && Net.hist; if (!H || !g.pid) return; var eps = H.past(g.pid); if (!eps.length) return;
  var box = h('div', { class: 'card', 'data-hist': 'box' }, [h('h3', { text: 'Sessioni precedenti' }), h('p', { class: 'small mute', text: 'Dopo una chiusura o una riattivazione il Nexus passa a un nuovo canale: i messaggi delle sessioni precedenti si rileggono solo se ENTRAMBI lo consentite (sola lettura, revocabile).' })]);
  eps.forEach(function (ep, i) {
    var row = h('div', { class: 'row acrow', 'data-hist-ep': ep }), st = h('span', { class: 'sp small mute', text: 'Verifica dei consensi…' }), act = h('span', { class: 'row' }), out = h('div', { class: 'small' });
    row.appendChild(h('b', { text: 'Sessione ' + (i + 1) })); row.appendChild(st); row.appendChild(act); box.appendChild(row); box.appendChild(out);
    HOFF.push(H.watch(g.pid, ep, function (v, e) {
      act.textContent = ''; out.textContent = '';
      if (e) { st.textContent = 'Storico non disponibile ora (' + (e === 'PERMISSION_DENIED' ? 'accesso non consentito' : 'errore di rete') + ').'; return; }
      var me = v[g.uid] === true, other = Object.keys(v).some(function (k) { return k !== g.uid && v[k] === true; });
      st.textContent = me && other ? 'Consentito da entrambi' : me ? 'Hai consentito: in attesa del partner' : other ? 'Il partner ha consentito: tocca a te' : 'Nessun consenso';
      act.appendChild(h('button', { type: 'button', class: 'btn ghost', text: me ? 'Ritira il consenso' : 'Consenti il recupero', onclick: function () { fire(H.consent(g.pid, g.uid, ep, !me), me ? 'Consenso ritirato.' : 'Consenso registrato.'); } }));
      if (me && other) act.appendChild(h('button', { type: 'button', class: 'btn', text: 'Mostra i messaggi', onclick: function () {
        out.textContent = 'Lettura…'; H.read(g.pid, ep, 50).then(function (list) { out.textContent = ''; if (!list.length) out.appendChild(h('p', { class: 'mute', text: 'Nessun messaggio in questa sessione.' })); list.forEach(function (m) { if (m.del) return; out.appendChild(h('p', { class: 'small', text: (m.from === g.uid ? 'Tu' : 'Partner') + ': ' + String(m.t || '') })); }); })
          .catch(function () { out.textContent = 'Non è stato possibile leggere lo storico (consenso ritirato o legame chiuso).'; }); } }));
    }));
  });
  host.appendChild(box);
}

/* ---------- F4: cruscotto privato della coppia (sezione Insieme) — solo lettura dei dati già osservati, nessuna nuova scrittura ---------- */
function goAct(tab) { X.tab = tab; X.q = ''; ctx.go('attivita'); }
function dashView(host) {
  var g = G(); if (!g.active || g.blocked) return;
  var S = X.S || {}, evs = evViews(), ds = duelViews(), evl = Object.keys(S.ev || {}).map(function (k) { return Object.assign({ id: k }, S.ev[k]); }), ms = A.matches(myPrefs(), X.theirs, evl, now()), hist = A.history(evs, ds, ms), st = A.duelStats(ds);
  var pn = g.pname || 'l’altra persona', t = now();
  var next = evs.filter(function (v) { return (v.st === 'c' || v.st === 'p') && v.d >= t - 3 * 36e5; }).sort(function (a, b) { return a.d - b.d; })[0] || null;
  var mineRk = Object.keys((S.rk || {})[g.uid] || {}).map(function (k) { return S.rk[g.uid][k]; }), thRk = Object.keys((S.rk || {})[g.partner] || {}).map(function (k) { return S.rk[g.partner][k]; });
  var cmp = (mineRk.length && thRk.length) ? A.compareAll(mineRk, thRk) : null, aff = cmp && cmp.avg !== null && cmp.avg !== undefined ? cmp.avg + ' %' : '—';
  function kpi(n, l, tab, cls) { var b = h('button', { type: 'button', class: 'kpi ' + (cls || ''), 'aria-label': l + ': ' + n }, [h('b', { text: String(n) }), h('span', { text: l })]); b.addEventListener('click', function () { if (tab === 'rankings') ctx.go('rankings'); else if (tab === 'archivio') ctx.go('archivio'); else goAct(tab); }); return b; }
  host.appendChild(h('div', { class: 'kpis', role: 'group', 'aria-label': 'Riepilogo del Nexus' }, [kpi(ms.length, 'Match', 'match', 'k-match'), kpi(evs.filter(function (v) { return v.st === 'f'; }).length, 'Serate fatte', 'serate', 'k-sera'), kpi(st.win + '–' + st.lose, 'Duelli V–P', 'duelli', 'k-duel'), kpi(aff, 'Affinità', 'rankings', 'k-rank')]));
  /* da fare: solo ciò che richiede un'azione */
  var todo = [];
  evs.forEach(function (v) { if (v.st === 'p' && v.canAccept) todo.push({ ic: 'ins', t: 'Accetta la serata «' + v.t + '»', d: 'Proposta di ' + pn + ' · ' + fmt(v.d), go: function () { goAct('serate'); } }); });
  ds.forEach(function (v) { if (v.canPlay) todo.push({ ic: 'bolt', t: 'Duello da giocare', d: v.n + ' domande' + (v.rt ? ' · dal vivo' : '') + ' · sfida di ' + pn, go: function () { goAct('duelli'); } }); });
  var due = ms.filter(function (m) { return !m.evenings; }).length; if (due) todo.push({ ic: 'star', t: due + (due === 1 ? ' match senza serata' : ' match senza serata'), d: 'Pianificate la prima serata insieme.', go: function () { goAct('match'); } });
  var cu = W.tvaF3ChatUI && W.tvaF3ChatUI.unread ? W.tvaF3ChatUI.unread() : { chat: 0, notes: 0 };
  if (cu.chat) todo.push({ ic: 'chat', t: cu.chat + (cu.chat === 1 ? ' messaggio da leggere' : ' messaggi da leggere'), d: 'Chat privata con ' + pn, go: function () { ctx.go('chat'); } });
  if (cu.notes) todo.push({ ic: 'bell', t: cu.notes + (cu.notes === 1 ? ' comunicazione non letta' : ' comunicazioni non lette'), d: 'Avvisi del Nexus', go: function () { ctx.go('notes'); } });
  var nx = next ? h('div', { class: 'card dsh nextev', 'data-dash': 'next' }, [h('div', { class: 'lbl', text: 'Prossima serata' }), h('b', { class: 'big', text: next.t }), h('div', { class: 'small mute', text: fmt(next.d) + (next.pl ? ' · ' + next.pl : '') + (next.st === 'p' ? ' · da confermare' : '') }), next.fid ? film(next.fid) : null, h('div', { class: 'row', style: 'margin-top:8px' }, [btn('sm', 'Apri', function () { goAct('serate'); })])])
    : h('div', { class: 'card dsh nextev flat', 'data-dash': 'next' }, [h('div', { class: 'lbl', text: 'Prossima serata' }), h('p', { class: 'small mute', style: 'margin:6px 0 8px', text: 'Nessuna serata in programma.' }), btn('p sm', 'Proponi una serata', function () { goAct('serate'); }, { icon: 'plus' })]);
  var td = h('div', { class: 'card dsh', 'data-dash': 'todo' }, [h('div', { class: 'lbl', text: 'Da fare' })].concat(todo.length ? todo.slice(0, 5).map(function (x) { var b = h('button', { type: 'button', class: 'todo' }, [h('span', { class: 'gold' }, [ic(x.ic)]), h('span', { class: 'sp' }, [h('b', { text: x.t }), h('span', { class: 'small mute', text: x.d })]), ic('next')]); b.addEventListener('click', x.go); return b; }) : [h('p', { class: 'small mute', style: 'margin:6px 0 0', text: 'Tutto in pari: nessuna azione richiesta.' })]));
  var rc = h('div', { class: 'card dsh', 'data-dash': 'recent' }, [h('div', { class: 'lbl', text: 'Attività recenti' })].concat(hist.length ? hist.slice(0, 4).map(function (x) { var lab = x.k === 'ev' ? ['Serata', x.t + (x.st === 'x' ? ' (annullata)' : '')] : x.k === 'duel' ? ['Duello', { win: 'vinto', lose: 'perso', tie: 'pari', ab: 'abbandonato' }[x.result]] : ['Match', tname(x.id)]; return h('div', { class: 'row acrow' }, [h('span', { class: 'chip', text: lab[0] }), h('span', { class: 'sp', text: lab[1] }), h('span', { class: 'small mute', text: fmtD(x.ts) })]); }) : [h('p', { class: 'small mute', style: 'margin:6px 0 0', text: 'Ancora nessuna attività conclusa.' })]));
  host.appendChild(h('div', { class: 'dgrid' }, [nx, td, rc]));
  /* C4 (rev.3): sezioni di Insieme con dati reali già osservati. Nessuna scrittura, nessun valore simulato: dove manca il dato, stato vuoto con il passo per ottenerlo. */
  var af = h('div', { class: 'card dsh', 'data-dash': 'affinita' }, [h('div', { class: 'row' }, [h('div', { class: 'lbl', text: 'Affinità' }), h('span', { class: 'sp' }), cmp && cmp.avg !== null && cmp.avg !== undefined ? h('b', { class: 'afbig', text: cmp.avg + '%' }) : null])]);
  if (cmp && cmp.comparable) {
    var okr = cmp.rows.filter(function (r) { return r.a && r.a.ok; });
    function avgOf(key) { var v = okr.map(function (r) { return r.a[key]; }).filter(function (x) { return x !== null && x !== undefined; }); return v.length ? Math.round(v.reduce(function (a, b) { return a + b; }, 0) / v.length * 100) : null; }
    var O = avgOf('O'), P = avgOf('P'), T = avgOf('T'), chips = [];
    if (O !== null) chips.push('Comuni ' + O + '%'); if (P !== null) chips.push('Posizioni ' + P + '%'); if (T !== null) chips.push('Tier ' + T + '%');
    af.appendChild(h('div', { class: 'acm-stat' }, chips.map(function (c) { return h('span', { class: 'chip', text: c }); })));
    af.appendChild(h('p', { class: 'small mute', style: 'margin:8px 0 0', text: cmp.comparable + (cmp.comparable === 1 ? ' classifica confrontabile' : ' classifiche confrontabili') + (cmp.notComparable ? ' · ' + cmp.notComparable + ' non confrontabili (meno di 3 elementi)' : '') + '. Formula di riferimento: comuni 40 % · posizioni 40 % · tier 20 %.' }));
    var rd = okr.filter(function (r) { return r.a.redistributed; }); if (rd.length) af.appendChild(h('p', { class: 'small mute aff-w', style: 'margin:4px 0 0', text: (rd.length === 1 ? 'In una classifica' : 'In ' + rd.length + ' classifiche') + ' una componente non è disponibile (posizioni: servono almeno 3 elementi in comune; fasce: solo per due Tier List): il suo peso passa alle altre in proporzione.' + (rd.length === 1 && wtxt(rd[0].a) ? ' ' + wtxt(rd[0].a) + '.' : '') }));
  } else {
    af.appendChild(h('p', { class: 'small mute', style: 'margin:6px 0 8px', text: mineRk.length ? pn + ' non ha ancora condiviso una classifica confrontabile con le tue.' : 'Condividi una classifica da TVA Rankings: l’affinità si calcola quando lo fate entrambi.' }));
    af.appendChild(btn('sm', 'Apri Rankings', function () { ctx.go('rankings'); }));
  }
  var cd = g.cards || {}, FL = (W.tvaF3Core && W.tvaF3Core.FIELDS) || [];
  function shared(uid) { var c = cd[uid]; return c ? FL.filter(function (f) { return f.keys.some(function (k) { return c[k] !== undefined && c[k] !== null && c[k] !== ''; }); }) : []; }
  var mineF = shared(g.uid), theirF = shared(g.partner);
  function fieldRow(lbl, list, none) { return h('div', { class: 'cfrow' }, [h('span', { class: 'small mute cfwho', text: lbl }), h('div', { class: 'cfchips' }, list.length ? list.map(function (f) { return h('span', { class: 'chip ok', text: f.label }); }) : [h('span', { class: 'small mute', text: none })])]); }
  var cf = h('div', { class: 'card dsh', 'data-dash': 'campi' }, [h('div', { class: 'lbl', text: 'Campi condivisi' }), fieldRow('Tu', mineF, g.linked ? 'Non condividi nulla della Tessera' : 'Collega la Tessera per scegliere'), fieldRow(pn, theirF, 'Non condivide ancora nulla'),
    h('p', { class: 'small mute', style: 'margin:8px 0 8px', text: 'Sono i campi che la tua Tessera pubblica per questo Nexus: li scegli tu e li ritiri in ogni momento.' }), btn('sm', 'Gestisci la condivisione', function () { ctx.go('tessere'); })]);
  var wait = ms.filter(function (m) { return !m.evenings; }).slice(0, 3);
  var mw = h('div', { class: 'card dsh', 'data-dash': 'match-attesa' }, [h('div', { class: 'row' }, [h('div', { class: 'lbl', text: 'Match in attesa' }), h('span', { class: 'sp' }), wait.length ? h('button', { type: 'button', class: 'btn g sm', onclick: function () { goAct('match'); } }, ['Tutti']) : null])]);
  if (wait.length) wait.forEach(function (m) { var b = h('button', { type: 'button', class: 'acm-mini' }, [thumb(m.fid), h('span', { class: 'sp' }, [h('b', { text: tname(m.fid) }), h('span', { class: 'small mute', text: 'Doppio «Sì» · senza serata' })]), ic('next')]); b.addEventListener('click', function () { goAct('match'); }); mw.appendChild(b); });
  else mw.appendChild(h('p', { class: 'small mute', style: 'margin:6px 0 8px', text: ms.length ? 'Tutti i vostri match hanno già una serata.' : 'Nessun match: appena un titolo ha il «Sì» di entrambi compare qui.' }));
  if (!wait.length) mw.appendChild(btn('sm', 'Scegli i titoli', function () { goAct('match'); }));
  var cols = Object.keys(S.col || {}).map(function (k) { return A.colView(S.col[k], k); }).filter(Boolean).sort(function (a, b) { return b.ts - a.ts; }).slice(0, 4);
  var rc2 = h('div', { class: 'card dsh', 'data-dash': 'raccolte' }, [h('div', { class: 'row' }, [h('div', { class: 'lbl', text: 'Raccolte condivise' }), h('span', { class: 'sp' }), cols.length ? h('button', { type: 'button', class: 'btn g sm', onclick: function () { goAct('raccolte'); } }, ['Apri']) : null])]);
  if (cols.length) { var cg = h('div', { class: 'cgrid' }); cols.forEach(function (c) { var b = h('button', { type: 'button', class: 'ccol' }, [h('span', { class: 'cthumbs' }, c.items.slice(0, 3).map(function (f) { return thumb(f, 'sm'); })), h('b', { text: c.n }), h('span', { class: 'small mute', text: c.items.length + (c.items.length === 1 ? ' titolo' : ' titoli') })]); b.addEventListener('click', function () { goAct('raccolte'); }); cg.appendChild(b); }); rc2.appendChild(cg); }
  else { rc2.appendChild(h('p', { class: 'small mute', style: 'margin:6px 0 8px', text: 'Nessuna raccolta: create insieme liste di film da rivedere o serate a tema.' })); rc2.appendChild(btn('sm', 'Nuova raccolta', function () { goAct('raccolte'); }, { icon: 'plus' })); }
  host.appendChild(h('div', { class: 'dgrid dgrid2' }, [af, cf, mw, rc2]));
}

function build(host) {
  ensure();
  if (X.kind === 'dash') dashView(host); else if (X.kind === 'attivita') attivitaView(host); else if (X.kind === 'rankings') rankingsView(host); else if (X.kind === 'archivio2') archivioView(host);
}

W.tvaF3ActUI = Object.freeze({
  init: function (c) { ctx = c; h = c.h; ic = c.ic; btn = c.btn; ST = ST || load(); },
  attach: function (kind, host) { if (kind === 'rankings' && X.kind !== 'rankings') X.rkMine = null; X.kind = kind; X.host = host; ST = ST || load(); draw(true); },
  leave: function () { X.host = null; X.kind = ''; guard(); },
  hide: function () { X.host = null; X.kind = ''; },
  reset: function () { stopWatch(); X.game = null; X.kind = ''; X.host = null; },
  rerender: function () { guard(); draw(true); },
  guard: guard,
  setTab: function (t) { if (['match', 'serate', 'duelli', 'live', 'raccolte'].indexOf(t) >= 0) X.tab = t; },
  state: function () { return { pid: X.pid, tab: X.tab, theirs: Object.keys(X.theirs || {}), game: !!X.game }; }
});
})(window);
