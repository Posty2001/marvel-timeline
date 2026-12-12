/* TVA FRIENDS 3.0 — F3 — Attività condivise (SOLO progetto TEST): Match Film, Serate, Duelli, Live Room a due, raccolte, Rankings e affinità, Archivio condiviso.
   Logica pura in actcore.js (test Node); scritture = quelle collaudate sulle regole F3. Solo textContent/nodi creati. Nessun XP/PC/ricompensa: queste attività non alterano alcun progresso.
   Persistono sul dispositivo SOLO: le tue preferenze Match (Forse/Non ora restano locali, D5), i promemoria già mostrati e un punteggio di duello non ancora inviato. */
(function (W) {
'use strict';
var A = W.tvaF3Act, Net = W.tvaF3Net, D = W.document;
var KS = 'marvel-ultimate-timeline-friends3-act-v1';
var ctx = null, h, ic, btn, X = { pid: '', uid: '', partner: '', S: null, W: null, MW: null, theirs: {}, host: null, kind: '', tab: 'match', arTab: 'cron', q: '', game: null, rkMine: null, rkErr: '', hb: 0, busy: false };
function lsGet(k) { try { return W.localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { W.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function isObj(o) { return o !== null && typeof o === 'object' && !Array.isArray(o); }
function load() { var o = null; try { o = JSON.parse(lsGet(KS) || 'null'); } catch (e) {} return { v: 1, pf: isObj(o && o.pf) ? o.pf : {}, rem: isObj(o && o.rem) ? o.rem : {}, ps: isObj(o && o.ps) ? o.ps : {} }; }
var ST = null;
function save() { lsSet(KS, JSON.stringify(ST)); }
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
function myPrefs() { var g = G(); return (ST.pf[g.pid] = ST.pf[g.pid] || {}); }
function wantList() { var p = myPrefs(); return Object.keys(p).filter(function (f) { return p[f] && p[f].v === 's'; }); }
function stopWatch() { if (X.W) { X.W.stop(); X.W = null; } if (X.MW) { X.MW.stop(); X.MW = null; } clearInterval(X.hb); X.hb = 0; clearInterval(X.rt); X.rt = 0; X.S = null; X.theirs = {}; X.pid = ''; X.rkMine = null; }
function ensure() {
  var g = G(); if (!g.verified || !g.pid || !g.active || g.blocked || !Net.state) { if (X.pid) stopWatch(); return false; }
  if (X.pid === g.pid && X.uid === g.uid && X.partner === g.partner && X.W) return true;
  stopWatch(); X.pid = g.pid; X.uid = g.uid; X.partner = g.partner;
  X.W = Net.act.watch(g.pid, g.uid, g.partner, function (s) { X.S = s; draw(); retryPending(); });
  clearInterval(X.rt); X.rt = setInterval(retryPending, 5000);          /* il punteggio rimasto in coda riparte anche senza nuove modifiche nel database */
  X.MW = Net.act.matchWatch(g.pid, g.partner, wantList(), function (t) { X.theirs = t; draw(); });
  /* ripristino delle mie «Sì» dal cloud (altro dispositivo): un solo passaggio per film sulle preferenze locali assenti non è necessario: il cloud è la fonte per «Sì» */
  return true;
}
function retryPending() {
  var g = G(), k = Object.keys(ST.ps).filter(function (x) { return x.indexOf(g.pid + '|') === 0; }); if (!k.length || !Net.online() || X.busy) return;
  X.busy = true; var key = k[0], did = key.split('|')[1], p = ST.ps[key];
  Net.act.run(A.ops.duelScore(g.pid, g.uid, did, p.s, p.tot, p.ms, now())).then(function () { delete ST.ps[key]; save(); X.busy = false; ctx.toast('Risultato del duello inviato.'); draw(); }, function (e) { X.busy = false; if (/PERMISSION|permission/i.test((e && e.code) || '')) { delete ST.ps[key]; save(); } });
}
function draw(force) {
  if (!X.host || !X.host.isConnected) return; var ae = D.activeElement;
  if (!force && ae && X.host.contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
  var st = X.host.scrollTop; X.host.textContent = ''; build(X.host); X.host.scrollTop = st;
}

/* ---------- componenti ---------- */
function seg(items, cur, fn) { return h('div', { class: 'acseg', role: 'tablist' }, items.map(function (it) { return h('button', { type: 'button', role: 'tab', class: 'acs' + (cur === it[0] ? ' on' : ''), 'aria-selected': cur === it[0] ? 'true' : 'false', onclick: function () { fn(it[0]); } }, [it[1]]); })); }
function need(text) { return h('div', { class: 'card flat ctr' }, [h('b', { text: 'Serve un legame attivo' }), h('p', { class: 'small mute', style: 'margin:6px 0 0', text: text || 'Le attività condivise sono disponibili quando il Nexus è attivo e senza blocchi.' }), btn('w', 'Vai a Insieme', function () { ctx.go('insieme'); })]); }
function errBox() { var e = X.S && X.S.errors || {}, bad = Object.keys(e).filter(function (k) { return e[k] === 'PERMISSION_DENIED'; }); if (!bad.length) return null; return h('div', { class: 'card flat small', role: 'alert' }, [ic('alert'), ' Il server non ha ancora le regole F3: le attività condivise non sono disponibili finché non vengono pubblicate (le pubblica l’utente). Nessun dato è stato modificato.']); }
function run(p, ok) { return p.then(function () { if (ok) ctx.toast(ok); }, function (e) { ctx.toast(/PERMISSION|permission/i.test((e && e.code) || '') ? 'Operazione non consentita dal server (regole F3 non pubblicate o stato cambiato).' : (e && e.code === 'f3/offline' ? 'Sei offline: riprova tra poco.' : 'Operazione non riuscita. Riprova.')); }); }
function film(fid, extra) { return h('div', { class: 'acf' }, [h('b', { text: tname(fid) }), CATM[fid] && CATM[fid].year ? h('span', { class: 'small mute', text: ' · ' + CATM[fid].year }) : null, extra || null]); }
function titlePicker(onPick, selected) {
  catalog(); var q = h('input', { class: 'f3in', type: 'search', placeholder: 'Cerca un titolo della Timeline', 'aria-label': 'Cerca titolo', autocomplete: 'off' }), list = h('div', { class: 'aclist', role: 'listbox' });
  function paint() { var k = norm(q.value), n = 0; list.textContent = ''; CAT.forEach(function (t) { if (n >= 30 || (k && norm(t.name).indexOf(k) < 0)) return; n++; list.appendChild(h('button', { type: 'button', role: 'option', class: 'acpick' + (selected && selected() === t.id ? ' on' : ''), onclick: function () { onPick(t.id); paint(); } }, [t.name + (t.year ? ' (' + t.year + ')' : '')])); }); if (!n) list.appendChild(h('p', { class: 'small mute', text: 'Nessun titolo trovato.' })); }
  q.addEventListener('input', paint); paint(); return h('div', {}, [q, list]);
}

/* ---------- Match Film ---------- */
function matchView() {
  var g = G(), kids = [], mine = myPrefs(), S = X.S || {}, theirsAll = X.theirs || {}, evs = Object.keys(S.ev || {}).map(function (k) { return Object.assign({ id: k }, S.ev[k]); });
  var ms = A.matches(mine, theirsAll, evs, now()), due = A.dueReminders(ms, ST.rem[g.pid] || {}, now());
  kids.push(h('div', { class: 'card' }, [h('h3', { text: 'Nexus Match' }), h('p', { class: 'small mute', style: 'margin:6px 0 0', text: 'Scegli «Lo voglio vedere» sui titoli che ti interessano. C’è un match solo se lo scegliete entrambi. «Forse» e «Non ora» restano solo su questo dispositivo; una tua scelta positiva non viene mostrata a ' + (g.pname || 'l’altra persona') + ' finché non la fa anche lui/lei.' })]));
  if (due.length) kids.push(h('div', { class: 'card tone' }, [h('b', { text: 'Da pianificare' }), h('p', { class: 'small mute', style: 'margin:4px 0 8px', text: 'Questi match non hanno ancora una serata da oltre 60 giorni. Nessuna scadenza: è solo un promemoria.' })].concat(due.map(function (m) { return h('div', { class: 'row' }, [film(m.fid), h('span', { class: 'sp' }), btn('p sm', 'Pianifica', function () { newEvening(m.fid); }), btn('g sm', 'Più tardi', function () { (ST.rem[g.pid] = ST.rem[g.pid] || {})[m.fid] = now(); save(); draw(true); })]); }))));
  kids.push(h('div', { class: 'card' }, [h('h3', { text: 'I vostri match' + (ms.length ? ' · ' + ms.length : '') })].concat(ms.length ? ms.map(function (m) { return h('div', { class: 'row acrow' }, [ic('star'), film(m.fid), h('span', { class: 'sp' }), m.evenings ? h('span', { class: 'chip ok', text: m.evenings === 1 ? '1 serata' : m.evenings + ' serate' }) : null, btn('p sm', 'Serata', function () { newEvening(m.fid); })]); }) : [h('p', { class: 'small mute', style: 'margin:8px 0 0', text: 'Nessun match ancora. Quando entrambi dite «Lo voglio vedere» sullo stesso titolo, compare qui.' })])));
  var q = X.q, k = norm(q), shown = 0, rows = [];
  catalog().forEach(function (t) { if (shown >= 25 || (k && norm(t.name).indexOf(k) < 0)) return; shown++; var cur = mine[t.id] ? mine[t.id].v : '';
    rows.push(h('div', { class: 'acrow2' }, [film(t.id), h('div', { class: 'acopt', role: 'group', 'aria-label': 'La tua preferenza per ' + t.name }, [['s', 'Lo voglio vedere'], ['f', 'Forse'], ['n', 'Non ora']].map(function (o) { return h('button', { type: 'button', class: 'acop' + (cur === o[0] ? ' on' : ''), 'aria-pressed': cur === o[0] ? 'true' : 'false', onclick: function () { setPref(t.id, cur === o[0] ? '' : o[0]); } }, [o[1]]); }))])); });
  var search = h('input', { class: 'f3in', id: 'acq', type: 'search', placeholder: 'Cerca un titolo', 'aria-label': 'Cerca un titolo', autocomplete: 'off', value: q }); search.addEventListener('input', function () { X.q = search.value; draw(true); var s2 = X.host.querySelector('#acq'); if (s2) { s2.focus(); try { s2.setSelectionRange(s2.value.length, s2.value.length); } catch (e) {} } });
  kids.push(h('div', { class: 'card' }, [h('h3', { text: 'Titoli' }), search].concat(rows).concat([!shown ? h('p', { class: 'small mute', text: 'Nessun titolo trovato.' }) : null, shown >= 25 ? h('p', { class: 'small mute', text: 'Mostrati i primi 25: affina la ricerca.' }) : null])));
  return kids;
}
function setPref(fid, v) {
  var g = G(), p = myPrefs(), prev = p[fid] ? p[fid].v : '';
  if (v === 's') { run(Net.act.run(A.ops.want(g.pid, g.uid, fid, now())), null).then(function () { p[fid] = { v: 's', ts: now() }; save(); X.MW && X.MW.setFids(wantList()); draw(true); }); return; }
  if (!v) delete p[fid]; else p[fid] = { v: v, ts: now() };
  save(); if (prev === 's') { run(Net.act.run(A.ops.unwant(g.pid, g.uid, fid)), null); X.MW && X.MW.setFids(wantList()); } draw(true);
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
      if (v) run(Net.act.run(A.ops.evEdit(g.pid, g.uid, v.id, { t: t, d: d, fid: picked || null, pl: pl.value.trim() || null, nt: nt.value.trim() || null })), 'Nuova proposta inviata.');
      else run(Net.act.run(A.ops.evNew(g.pid, g.uid, A.rid(function (n) { var b = new Uint8Array(n); W.crypto.getRandomValues(b); return b; }, 10), { t: t, d: d, fid: picked, pl: pl.value.trim(), nt: nt.value.trim() }, now())), 'Serata proposta.');
    })]; });
}
function eveningCard(v) {
  var g = G(), st = { p: ['am', 'Da confermare'], c: ['ok', 'Confermata'], x: ['bad', 'Annullata'], f: ['', 'Fatta'] }[v.st];
  var acts = [];
  if (v.st === 'p' && v.canAccept) acts.push(btn('p sm', 'Accetta', function () { run(Net.act.run(A.ops.evAccept(g.pid, g.uid, v.id, v.d)), 'Accettata.'); }));
  if (v.st === 'p' && v.byMe) acts.push(btn('sm', 'Cambia data', function () { newEvening(null, v); }));
  if (v.st === 'c') acts.push(btn('sm', 'Calendario', function () { exportIcs(v); }));
  if ((v.st === 'c' || v.st === 'p') && v.past) acts.push(btn('sm', 'Segna come fatta', function () { run(Net.act.run(A.ops.evState(g.pid, v.id, 'f')), 'Serata completata.'); }));
  if (v.st === 'p' || v.st === 'c') acts.push(btn('g sm', 'Annulla', function () { ctx.confirmDlg('Annullare la serata?', 'La serata resta nella cronologia come annullata.', 'Annulla la serata', true).then(function (ok) { if (ok) run(Net.act.run(A.ops.evState(g.pid, v.id, 'x')), 'Serata annullata.'); }); }));
  if (v.byMe && v.st !== 'f') acts.push(btn('g sm', 'Elimina', function () { ctx.confirmDlg('Eliminare la serata?', 'Viene tolta per entrambi. Non si può annullare.', 'Elimina', true).then(function (ok) { if (ok) run(Net.act.run(A.ops.evDel(g.pid, v.id)), 'Serata eliminata.'); }); }));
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
function newDuel(n) {
  var g = G(), Q = quizApi(); if (!Q) { ctx.toast('Il motore delle domande non è disponibile.'); return; }
  var seed = (W.crypto.getRandomValues(new Uint32Array(1))[0] >>> 0) || 1, qs = Q.gen(seed, n); if (qs.length < n) { ctx.toast('Dati del catalogo insufficienti per questo duello.'); return; }
  var did = A.rid(function (k) { var b = new Uint8Array(k); W.crypto.getRandomValues(b); return b; }, 10);
  run(Net.act.run(A.ops.duelNew(g.pid, g.uid, did, seed, n, Q.hash(qs), now())), 'Sfida lanciata: gioca la tua partita.').then(function () { setTimeout(function () { playDuel({ id: did, seed: seed, n: n, qh: String(Q.hash(qs)) }); }, 300); });
}
function playDuel(d) {
  var Q = quizApi(), qs = Q && Q.gen(d.seed | 0, d.n); if (!qs || String(Q.hash(qs)) !== String(d.qh)) { ctx.toast('Questo duello è stato creato con una versione diversa dell’app: aggiorna entrambi i dispositivi.'); return; }
  X.game = { d: d, qs: qs, i: 0, ans: [], t0: Date.now(), picked: -1 }; X.tab = 'duelli'; draw(true);
}
function finishGame() {
  var g = G(), gm = X.game, s = A.scoreOf(gm.qs, gm.ans), ms = Math.max(0, Date.now() - gm.t0), key = g.pid + '|' + gm.d.id;
  ST.ps[key] = { s: s, tot: gm.qs.length, ms: ms }; save(); gm.done = { s: s, tot: gm.qs.length, ms: ms };
  Net.act.run(A.ops.duelScore(g.pid, g.uid, gm.d.id, s, gm.qs.length, ms, now())).then(function () { delete ST.ps[key]; save(); draw(true); }, function () { ctx.toast('Risultato salvato su questo dispositivo: lo invierò appena possibile.'); draw(true); });
  draw(true);
}
function gameView() {
  var gm = X.game, kids = [];
  if (gm.done) { var pend = !!ST.ps[G().pid + '|' + gm.d.id]; return [h('div', { class: 'card ctr' }, [h('h3', { text: 'Partita conclusa' }), h('p', { style: 'font:700 2rem var(--serif);margin:8px 0', text: gm.done.s + ' / ' + gm.done.tot }), h('p', { class: 'small mute', text: 'Tempo ' + Math.round(gm.done.ms / 1000) + ' s' + (pend ? ' · invio del risultato in corso…' : ' · risultato inviato') }), h('div', { class: 'stack' }, [btn('p w', 'Torna ai duelli', function () { X.game = null; draw(true); })])])]; }
  var q = gm.qs[gm.i], last = gm.i === gm.qs.length - 1;
  kids.push(h('div', { class: 'card' }, [h('div', { class: 'small mute', text: 'Domanda ' + (gm.i + 1) + ' di ' + gm.qs.length }), h('h3', { style: 'margin:6px 0 10px', text: q.text })].concat(q.opts.map(function (o, k) { return h('button', { type: 'button', class: 'acans' + (gm.picked === k ? ' on' : ''), onclick: function () { gm.picked = k; draw(true); } }, [String(o)]); })).concat([h('div', { class: 'row', style: 'margin-top:10px' }, [btn('g sm', 'Esci dalla partita', function () { ctx.confirmDlg('Uscire dalla partita?', 'Il punteggio non viene registrato: potrai rigiocarla finché non la termini.', 'Esci', true).then(function (ok) { if (ok) { X.game = null; draw(true); } }); }), h('span', { class: 'sp' }), btn('p', last ? 'Concludi' : 'Avanti', function () { if (gm.picked < 0) { ctx.toast('Scegli una risposta.'); return; } gm.ans[gm.i] = gm.picked; gm.picked = -1; if (last) finishGame(); else { gm.i++; draw(true); } })])])));
  return kids;
}
function duelliView() {
  if (X.game) return gameView();
  var g = G(), vs = duelViews(), st = A.duelStats(vs), kids = [h('div', { class: 'card' }, [h('h3', { text: 'Duelli Marvel' }), h('p', { class: 'small mute', style: 'margin:6px 0 8px', text: 'Stesse domande per entrambi, anche in momenti diversi. Vince chi fa più punti; a parità, chi è più veloce. Il risultato dell’altra persona si vede solo dopo aver giocato. Nessun XP o ricompensa.' }), h('div', { class: 'row wrap' }, [5, 10, 15].map(function (n) { return btn(n === 10 ? 'p' : '', n + ' domande', function () { newDuel(n); }); }))])];
  if (st.played || st.aband) kids.push(h('div', { class: 'card row acstat' }, [chipN(st.win, 'vinti', 'ok'), chipN(st.lose, 'persi', 'bad'), chipN(st.tie, 'pari', ''), chipN(st.aband, 'abbandonati', 'am')]));
  if (!vs.length) kids.push(h('div', { class: 'card flat ctr small mute', text: 'Nessun duello ancora.' }));
  vs.forEach(function (v) {
    var res = { win: ['ok', 'Hai vinto'], lose: ['bad', 'Ha vinto ' + (g.pname || 'l’altra persona')], tie: ['', 'Pari'], ab: ['am', 'Abbandonato'] }[v.result] || null, acts = [];
    if (v.canPlay) acts.push(btn('p sm', 'Gioca', function () { playDuel(v); }));
    if (v.st === 'o') acts.push(btn('g sm', 'Abbandona', function () { ctx.confirmDlg('Abbandonare il duello?', 'Il duello si chiude per entrambi senza vincitore.', 'Abbandona', true).then(function (ok) { if (ok) run(Net.act.run(A.ops.duelAbandon(g.pid, v.id)), 'Duello abbandonato.'); }); }));
    if (v.result && v.result !== 'ab') acts.push(btn('sm', 'Rivincita', function () { newDuel(v.n); }));
    var pend = ST.ps[g.pid + '|' + v.id];
    kids.push(h('div', { class: 'card acduel', 'data-duel': v.id }, [h('div', { class: 'row' }, [h('b', { text: v.n + ' domande' }), h('span', { class: 'small mute', text: ' · ' + fmtD(v.ts) }), h('span', { class: 'sp' }), res ? h('span', { class: 'chip ' + res[0], text: res[1] }) : (v.waiting ? h('span', { class: 'chip am', text: 'In attesa di ' + (g.pname || 'l’altra persona') }) : h('span', { class: 'chip', text: 'Aperto' }))]),
      h('div', { class: 'small', text: 'Tu: ' + (v.mine ? v.mine.s + '/' + v.mine.tot + ' · ' + Math.round(v.mine.ms / 1000) + ' s' : (pend ? pend.s + '/' + pend.tot + ' · da inviare' : 'non ancora giocato')) + (v.theirs ? ' · ' + (g.pname || 'Altro') + ': ' + v.theirs.s + '/' + v.theirs.tot + ' · ' + Math.round(v.theirs.ms / 1000) + ' s' : '') }), h('div', { class: 'row wrap', style: 'margin-top:8px' }, acts)]));
  });
  return kids;
}
function chipN(n, l, c) { return h('span', { class: 'chip ' + c, text: n + ' ' + l }); }

/* ---------- Live Room a due ---------- */
function liveView() {
  var g = G(), S = X.S || {}, v = A.lrView(S.lr, g.uid, g.partner, now()), kids = [];
  if (!v.on) {
    var pick = ''; kids.push(h('div', { class: 'card' }, [h('h3', { text: 'Live Room' }), h('p', { class: 'small mute', style: 'margin:6px 0 8px', text: 'Una stanza privata per guardare insieme a distanza. Solo voi due: nessuna stanza pubblica, nessun gruppo.' }), titlePicker(function (id) { pick = id; var s = X.host.querySelector('#lrsel'); if (s) s.textContent = 'Titolo scelto: ' + tname(id); }, function () { return pick; }), h('p', { class: 'small', id: 'lrsel', text: 'Scegli un titolo per iniziare.' }), btn('p w', 'Apri la stanza', function () { if (!pick) { ctx.toast('Scegli un titolo.'); return; } run(Net.act.run(A.ops.lrStart(g.pid, g.uid, pick, now())), 'Stanza aperta.').then(heartbeat); })]));
    return kids;
  }
  heartbeatSoon();
  kids.push(h('div', { class: 'card acroom' }, [h('div', { class: 'row' }, [ic('ins'), h('b', { text: 'In sala: ' + tname(v.fid) }), h('span', { class: 'sp' }), h('span', { class: 'chip ' + (v.both ? 'ok' : 'am'), text: v.both ? 'Siete insieme' : 'Ti aspetta' })]),
    h('div', { class: 'row', style: 'margin-top:8px' }, [h('span', { class: 'chip ' + (v.me ? 'ok' : ''), text: 'Tu' + (v.me ? ' · presente' : ' · assente') }), h('span', { class: 'chip ' + (v.partner ? 'ok' : ''), text: (g.pname || 'Partner') + (v.partner ? ' · presente' : ' · assente') })]),
    v.emoji ? h('p', { style: 'font-size:1.6rem;margin:8px 0', text: v.emoji }) : null,
    h('div', { class: 'row wrap', style: 'margin-top:8px' }, ['🍿', '🔥', '😱', '😂', '👏'].map(function (e) { return btn('sm', e, function () { run(Net.act.run(A.ops.lrPresence(g.pid, g.uid, now(), e)), null); }, { aria: 'Invia ' + e }); })),
    h('div', { class: 'stack', style: 'margin-top:10px' }, [btn('g w', 'Chiudi la stanza', function () { run(Net.act.run(A.ops.lrEnd(g.pid, now())), 'Stanza chiusa.'); })])]));
  return kids;
}
function heartbeat() { var g = G(); if (!g.active || g.blocked || !Net.online()) return; Net.act.run(A.ops.lrPresence(g.pid, g.uid, now())).catch(function () {}); }
function heartbeatSoon() { if (X.hb) return; heartbeat(); X.hb = setInterval(function () { if (!X.S || !X.S.lr || X.S.lr.st !== 'on' || X.kind !== 'attivita' || X.tab !== 'live') { clearInterval(X.hb); X.hb = 0; return; } heartbeat(); draw(); }, 30000); }

/* ---------- Raccolte ---------- */
function raccolteView() {
  var g = G(), S = X.S || {}, kids = [h('div', { class: 'card' }, [h('div', { class: 'row' }, [h('h3', { text: 'Raccolte condivise' }), h('span', { class: 'sp' }), btn('p sm', 'Nuova raccolta', newCol, { icon: 'plus' })]), h('p', { class: 'small mute', style: 'margin:6px 0 0', text: 'Liste di titoli che costruite insieme: film preferiti, da rivedere, serate a tema.' })])];
  var cols = Object.keys(S.col || {}).map(function (k) { return A.colView(S.col[k], k); }).filter(Boolean).sort(function (a, b) { return b.ts - a.ts; });
  if (!cols.length) kids.push(h('div', { class: 'card flat ctr small mute', text: 'Nessuna raccolta.' }));
  cols.forEach(function (c) {
    var sel = ''; kids.push(h('div', { class: 'card accol', 'data-col': c.id }, [h('div', { class: 'row' }, [h('b', { text: c.n }), h('span', { class: 'small mute', text: ' · ' + c.items.length + ' titoli' }), h('span', { class: 'sp' }), c.by === g.uid ? btn('g sm', 'Elimina', function () { ctx.confirmDlg('Eliminare la raccolta?', 'Viene tolta per entrambi.', 'Elimina', true).then(function (ok) { if (ok) run(Net.act.run(A.ops.colDel(g.pid, c.id)), 'Raccolta eliminata.'); }); }) : null])]
      .concat(c.items.map(function (f) { return h('div', { class: 'row acrow' }, [film(f), h('span', { class: 'sp' }), btn('g sm', 'Togli', function () { run(Net.act.run(A.ops.colRemove(g.pid, c.id, f)), null); })]); }))
      .concat([btn('sm', 'Aggiungi un titolo', function () { var pick = ''; ctx.dlg('Aggiungi a «' + c.n + '»', [titlePicker(function (id) { pick = id; }, function () { return pick; })], function (done) { return [btn('g', 'Chiudi', function () { done(false); }), btn('p', 'Aggiungi', function () { if (!pick) { ctx.toast('Scegli un titolo.'); return; } done(true); run(Net.act.run(A.ops.colAdd(g.pid, c.id, pick)), 'Aggiunto.'); })]; }); })])));
  });
  return kids;
}
function newCol() { var g = G(), i = h('input', { class: 'f3in', maxlength: '40', 'aria-label': 'Nome della raccolta', placeholder: 'Es. Da rivedere insieme' }); ctx.dlg('Nuova raccolta', [i], function (done) { return [btn('g', 'Annulla', function () { done(false); }), btn('p', 'Crea', function () { var n = i.value.trim(); if (!n) { ctx.toast('Dai un nome alla raccolta.'); return; } done(true); run(Net.act.run(A.ops.colNew(g.pid, g.uid, A.rid(function (k) { var b = new Uint8Array(k); W.crypto.getRandomValues(b); return b; }, 10), n, now())), 'Raccolta creata.'); })]; }); }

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
        btn(shared ? 'g sm' : 'p sm', shared ? 'Non condividere' : 'Condividi', function () { if (shared) run(Net.act.run(A.ops.rkUnshare(g.pid, g.uid, r.id)), 'Condivisione ritirata.'); else shareRk(r); })]));
    });
  }
  var mine = Object.keys(mineCloud).map(function (k) { return mineCloud[k]; }), theirs = Object.keys(theirCloud).map(function (k) { return theirCloud[k]; });
  var cmp = A.compareAll(mine, theirs), cb = h('div', { class: 'card', id: 'acaff' }, [h('h3', { text: 'Affinità' })]); host.appendChild(cb);
  if (!theirs.length) cb.appendChild(h('p', { class: 'small mute', text: (g.pname || 'L’altra persona') + ' non ha condiviso classifiche: l’affinità non è confrontabile (non significa 0 %).' }));
  else if (!cmp.rows.length) cb.appendChild(h('p', { class: 'small mute', text: 'Non ci sono classifiche della stessa categoria condivise da entrambi. Non confrontabile (non significa 0 %).' }));
  else {
    cb.appendChild(h('p', { style: 'font:700 2.2rem var(--serif);margin:6px 0', text: cmp.avg === null ? 'n.d.' : cmp.avg + ' %' })); cb.appendChild(h('p', { class: 'small mute', text: cmp.avg === null ? 'Nessuna categoria confrontabile.' : 'Media di ' + cmp.comparable + (cmp.comparable === 1 ? ' categoria confrontabile' : ' categorie confrontabili') + (cmp.notComparable ? ' · ' + cmp.notComparable + ' non confrontabili' : '') + '. Pesi: 40 % elementi in comune, 40 % posizioni, 20 % fasce (se Tier List); se una parte manca, i pesi si ripartiscono.' }));
    cmp.rows.forEach(function (r) {
      var a = r.a, pc = function (x) { return x === null ? 'n.d.' : Math.round(x * 100) + ' %'; };
      var card = h('div', { class: 'acaffrow' }, [h('div', { class: 'row' }, [h('b', { text: r.title }), h('span', { class: 'sp' }), h('span', { class: 'chip ' + (a.ok ? 'ok' : ''), text: a.ok ? a.score + ' %' : 'Non confrontabile' })])]);
      if (!a.ok) card.appendChild(h('p', { class: 'small mute', style: 'margin:4px 0 0', text: a.why })); else card.appendChild(h('p', { class: 'small mute', style: 'margin:4px 0 0', text: 'In comune ' + a.common + ' su ' + a.union + ' (' + pc(a.O) + ') · posizioni ' + pc(a.P) + (a.T !== null ? ' · fasce ' + pc(a.T) : '') + (a.note ? ' · ' + a.note : '') }));
      var pod = A.podium(r.theirs); if (pod.length) card.appendChild(h('p', { class: 'small', style: 'margin:4px 0 0', text: 'Podio di ' + (g.pname || 'lui/lei') + ': ' + pod.map(function (k, i) { return (i + 1) + '. ' + labelKey(k); }).join(' · ') }));
      if (a.commonList && a.commonList.length) card.appendChild(h('p', { class: 'small mute', style: 'margin:4px 0 0', text: 'Preferenze comuni: ' + a.commonList.slice(0, 6).map(labelKey).join(', ') + (a.commonList.length > 6 ? '…' : '') }));
      cb.appendChild(card);
    });
  }
  var oth = theirs.filter(function (t) { return !cmp.rows.some(function (r) { return r.theirs === t; }); });
  if (oth.length) host.appendChild(h('div', { class: 'card' }, [h('h3', { text: 'Condivise da ' + (g.pname || 'lui/lei') })].concat(oth.map(function (t) { var p = A.podium(t); return h('div', { class: 'acrow' }, [h('b', { text: t.t }), h('div', { class: 'small mute', text: (t.k === 'tier' ? 'Tier List' : 'Top') + (p.length ? ' · podio: ' + p.map(labelKey).join(' · ') : '') })]); }))));
}
function labelKey(k) { var m = /^([a-z]+):(.+)$/.exec(k); if (!m) return k; if (m[1] === 'n') return m[2]; var c = W.tvaRankings && W.tvaRankings.catalog && W.tvaRankings.catalog.get ? null : null; if (m[1] === 'film' || m[1] === 'titolo' || /^[0-9]{3}$/.test(m[2])) return tname(m[2]); return m[2]; }
function shareRk(r) { var g = G(), p = A.packRanking(r); run(Net.act.run(A.ops.rkShare(g.pid, g.uid, r.id, p, now())), 'Classifica condivisa.'); }

/* ---------- Archivio condiviso ---------- */
function archivioView(host) {
  var g = G();
  if (!g.active || g.blocked) { host.appendChild(need('L’archivio condiviso è disponibile con un legame attivo.')); return; }
  var S = X.S || {}, evs = evViews(), ds = duelViews(), evl = Object.keys(S.ev || {}).map(function (k) { return Object.assign({ id: k }, S.ev[k]); }), ms = A.matches(myPrefs(), X.theirs, evl, now()), hist = A.history(evs, ds, ms), st = A.duelStats(ds);
  host.appendChild(h('div', { class: 'card row acstat' }, [chipN(ms.length, 'match', ''), chipN(evs.filter(function (v) { return v.st === 'f'; }).length, 'serate fatte', 'ok'), chipN(st.win + st.lose + st.tie, 'duelli giocati', ''), chipN(Object.keys(S.col || {}).length, 'raccolte', '')]));
  host.appendChild(h('div', { class: 'card' }, [h('h3', { text: 'Cronologia' })].concat(hist.length ? hist.slice(0, 60).map(function (x) { var lab = x.k === 'ev' ? ['Serata', x.t + (x.st === 'x' ? ' (annullata)' : '')] : x.k === 'duel' ? ['Duello', { win: 'vinto', lose: 'perso', tie: 'pari', ab: 'abbandonato' }[x.result]] : ['Match', tname(x.id)]; return h('div', { class: 'row acrow' }, [h('span', { class: 'chip', text: lab[0] }), h('span', { class: 'sp', text: lab[1] }), h('span', { class: 'small mute', text: fmtD(x.ts) })]); }) : [h('p', { class: 'small mute', text: 'Ancora nessuna attività conclusa.' })])));
  host.appendChild(h('div', { class: 'card' }, [h('h3', { text: 'Raccolte' })].concat(Object.keys(S.col || {}).length ? Object.keys(S.col).map(function (k) { var c = A.colView(S.col[k], k); return h('div', { class: 'row acrow' }, [h('b', { text: c.n }), h('span', { class: 'sp small mute', text: c.items.length + ' titoli' })]); }) : [h('p', { class: 'small mute', text: 'Nessuna raccolta.' })])));
  host.appendChild(h('p', { class: 'small mute', text: 'Questi dati vivono nel vostro Nexus privato e non lasciano il legame. Se il legame si chiude, l’accesso si interrompe per entrambi; con la riattivazione tornano disponibili.' }));
}

function build(host) {
  ensure();
  if (X.kind === 'attivita') attivitaView(host); else if (X.kind === 'rankings') rankingsView(host); else if (X.kind === 'archivio2') archivioView(host);
}

W.tvaF3ActUI = Object.freeze({
  init: function (c) { ctx = c; h = c.h; ic = c.ic; btn = c.btn; ST = ST || load(); },
  attach: function (kind, host) { if (kind === 'rankings' && X.kind !== 'rankings') X.rkMine = null; X.kind = kind; X.host = host; ST = ST || load(); draw(true); },
  leave: function () { X.host = null; X.kind = ''; },
  hide: function () { X.host = null; X.kind = ''; },
  reset: function () { stopWatch(); X.game = null; X.kind = ''; X.host = null; },
  rerender: function () { draw(true); },
  state: function () { return { pid: X.pid, tab: X.tab, theirs: Object.keys(X.theirs || {}), game: !!X.game }; }
});
})(window);
