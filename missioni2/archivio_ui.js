/* TVA Archives — Missioni ed Evolution 2.0 · M5 «Archivio sigillato»: interfaccia (nella scheda Stagione, sotto il percorso dei sigilli; stessa identità ambra/oro e stessi token di Stagioni m4).
   UN solo livello di navigazione: quattro viste affiancate (Traguardi · Operazioni · Riconoscimenti · Storico). Sola lettura: nessun XP si assegna qui (tvaArc.tick). Solo textContent / nodi creati.
   Lo «Storico permanente» ospita il nodo esistente `#cenArchive` (missioni classiche concluse, Stagioni classiche, XP da missioni): nessuna funzione cancellata. */
(function (W) {
  'use strict';
  if (W.tvaArcUI) return;
  var D = document, vista = 'tra';
  function H() { return W.tvaM2 && W.tvaM2._h; }
  function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function data(d) { if (!d) return ''; var p = d.split('-'); return +p[2] + '/' + +p[1] + '/' + p[0]; }
  function ico(n) { var h = H(); return h && h.ico ? h.ico(n) : el('span'); }
  var TABS = [['tra', 'Traguardi'], ['ope', 'Operazioni'], ['ric', 'Riconoscimenti'], ['sto', 'Storico']];
  var CATN = { titolo: 'Titoli', emblema: 'Emblemi', sfondo: 'Sfondi' }, RARN = { c: 'comune', n: 'non comune', r: 'raro', e: 'epico', l: 'leggendario' };

  function riga(done, titolo, sub, dx) {
    var r = el('li', 'ar-r ' + (done ? 'ok' : 'lk')), st = el('span', 'ar-st'); st.appendChild(ico(done ? 'seal' : 'lock')); r.appendChild(st);
    var tx = el('span', 'ar-tx'); tx.appendChild(el('b', null, titolo)); if (sub) tx.appendChild(el('small', null, sub)); r.appendChild(tx);
    if (dx) r.appendChild(el('i', 'ar-dx', dx)); return r;
  }
  /* M5.1: voce ancora sigillata, su una sola riga compatta (area dichiarata; XP detto una volta nella nota, ma letto anche dallo screen reader) */
  function sigillata(area, xp) {
    var r = el('li', 'ar-r lk cmp'), st = el('span', 'ar-st'); st.appendChild(ico('lock')); r.appendChild(st);
    var tx = el('span', 'ar-tx'); tx.appendChild(el('b', null, 'Voce sigillata')); tx.appendChild(el('small', null, 'si apre con: ' + area)); r.appendChild(tx);
    r.setAttribute('aria-label', 'Voce sigillata. Si apre con una tua attività in ' + area + '. Vale +' + xp + ' XP.'); return r;
  }
  function lista() { return el('ul', 'ar-l'); }

  /* ---- 1) TRAGUARDI: le otto voci sigillate ---- */
  function pTraguardi(p, A) {
    var u = el('ul', 'ar-l'); A.voci.forEach(function (v) {
      u.appendChild(v.got ? riga(true, v.n, v.desc + ' · aperta il ' + data(v.d), '+' + v.xp + ' XP') : sigillata(v.area, A.xp));
    });
    p.appendChild(u); p.appendChild(el('p', 'ar-note', 'Ogni voce si apre una sola volta e non si richiude e vale +' + A.xp + ' XP. Titolo e descrizione restano sigillati finché non la apri; l’area interessata è sempre dichiarata.'));
  }
  /* ---- 2) OPERAZIONI CONCLUSE ---- */
  function pOperazioni(p, S, M) {
    var st = S.st, V = W.tvaEvo, L = W.tvaM2 && W.tvaM2.campagne ? W.tvaM2.campagne() : null, nomi = {}; (L || []).forEach(function (c) { nomi[c.id] = c.nome; });
    var camp = (V ? V.CAMP_IDS : []).filter(function (id) { return Object.prototype.hasOwnProperty.call(st.ric, 'camp-' + id); });
    var sec = el('section', 'ar-sec'); sec.appendChild(el('h5', null, 'Campagne concluse · ' + camp.length + ' su ' + (V ? V.CAMP_IDS.length : 5)));
    var u = lista(); camp.forEach(function (id) { u.appendChild(riga(true, nomi[id] || id, 'Conclusa il ' + data(st.ric['camp-' + id].d), '')); });
    if (!camp.length) sec.appendChild(el('p', 'ar-empty', 'Nessuna campagna ancora conclusa. Quando ne concludi una, resta qui per sempre.')); else sec.appendChild(u); p.appendChild(sec);
    var rtd = Object.prototype.hasOwnProperty.call(st.ric, 'road-to-doomsday-v1');
    if (rtd) { var s2 = el('section', 'ar-sec'); s2.appendChild(el('h5', null, 'Road to Doomsday')); var u2 = lista(); u2.appendChild(riga(true, 'Operazione Incursione', 'Percorso classico completato · +300 XP già assegnati', '')); s2.appendChild(u2); p.appendChild(s2); }
    var ord = {}; Object.keys(st.ric).forEach(function (k) { var m = /^ord-(\d{4}-W\d{2})/.exec(k); if (m) { var d = st.ric[k].d || ''; if (!ord[m[1]] || d > ord[m[1]]) ord[m[1]] = d; } });
    var ow = Object.keys(ord).sort().reverse(), s3 = el('section', 'ar-sec'); s3.appendChild(el('h5', null, 'Ordini della settimana compiuti · ' + ow.length));
    if (!ow.length) s3.appendChild(el('p', 'ar-empty', 'Nessun Ordine compiuto finora.')); else { var u3 = lista(); ow.slice(0, 5).forEach(function (w) { u3.appendChild(riga(true, 'Settimana ' + w.split('-W')[1], ord[w] ? 'Compiuto il ' + data(ord[w]) : 'Compiuto', '')); }); s3.appendChild(u3); if (ow.length > 5) s3.appendChild(el('p', 'ar-note', 'Mostrati gli ultimi 5 di ' + ow.length + '.')); }
    p.appendChild(s3);
    var SG = W.tvaStag ? W.tvaStag.vista(M, st, Date.now()) : null;
    if (SG) {
      var s4 = el('section', 'ar-sec'); s4.appendChild(el('h5', null, 'Stagioni concluse · ' + SG.storico.length)); var u4 = lista();
      SG.storico.forEach(function (x) { u4.appendChild(riga(true, 'Stagione ' + String(x.n).padStart(2, '0') + ' · ' + x.nome, 'Conclusa il ' + data(x.d), '+' + x.xp + ' XP')); });
      if (SG.archivio && SG.archivio.n > 0) u4.appendChild(riga(true, 'Stagioni TVA classiche · ' + SG.archivio.n, 'XP e titoli restano tuoi (storico congelato)', ''));
      if (!SG.storico.length && !(SG.archivio && SG.archivio.n > 0)) s4.appendChild(el('p', 'ar-empty', 'Nessuna Stagione ancora conclusa.')); else s4.appendChild(u4); p.appendChild(s4);
    }
  }
  /* ---- 3) RICONOSCIMENTI: titoli, emblemi e sfondi ottenuti con le Missioni ---- */
  function pRiconoscimenti(p, S, M) {
    var Rw = W.tvaRewards; if (!Rw || !Rw.catalog) { p.appendChild(el('p', 'ar-empty', 'I riconoscimenti compaiono appena la Tessera è pronta.')); return; }
    var mis = Rw.catalog.filter(function (r) { return r.cond && (r.cond.k === 'camp' || r.cond.k === 'evo'); }), got = mis.filter(function (r) { try { return Rw.isUnlocked(r.id); } catch (e) { return false; } });
    p.appendChild(el('p', 'ar-sum', got.length + ' su ' + mis.length + ' ottenuti con Campagne, Evoluzione e Stagioni'));
    var order = ['titolo', 'emblema', 'sfondo'], seen = {};
    order.concat(got.map(function (r) { return r.cat; })).forEach(function (cat) {
      if (seen[cat]) return; seen[cat] = 1; var g = got.filter(function (r) { return r.cat === cat; }); if (!g.length) return;
      var sec = el('section', 'ar-sec'); sec.appendChild(el('h5', null, (CATN[cat] || cat) + ' · ' + g.length)); var u = lista();
      g.forEach(function (r) { u.appendChild(riga(true, r.nome, r.desc, RARN[r.rar] || '')); }); sec.appendChild(u); p.appendChild(sec);
    });
    if (!got.length) p.appendChild(el('p', 'ar-empty', 'Nessun riconoscimento ancora: si ottengono concludendo campagne, sigilli, mandati e Stagioni. I requisiti sono nelle schede Campagne ed Evoluzione.'));
    var SG = W.tvaStag ? W.tvaStag.vista(M, S.st, Date.now()) : null, ts = SG && SG.archivio ? SG.archivio.titoli : [];
    if (ts.length) { var s5 = el('section', 'ar-sec'); s5.appendChild(el('h5', null, 'Titoli delle Stagioni classiche · ' + ts.length)); var u5 = lista(); ts.forEach(function (t) { u5.appendChild(riga(true, t, 'Titolo Variante di una Stagione TVA classica', '')); }); s5.appendChild(u5); p.appendChild(s5); }
    var b = el('button', 'ar-btn', 'Equipaggia dalla Tessera'); b.type = 'button'; b.addEventListener('click', function () { if (H()) H().vai('tessera'); }); p.appendChild(b);
  }
  /* ---- 4) STORICO PERMANENTE ---- */
  function pStorico(p, S, M) {
    var st = S.st, rap = 0, sig = 0, ordi = {}; Object.keys(st.ric).forEach(function (k) { if (/^rap-/.test(k)) rap++; else if (/^sigillo-/.test(k)) sig++; else { var m = /^ord-(\d{4}-W\d{2})/.exec(k); if (m) ordi[m[1]] = 1; } });
    var t = el('div', 'ar-tot'); [['Rapporti', rap], ['Sigilli del giorno', sig], ['Ordini', Object.keys(ordi).length], ['XP Missioni 2.0', M.totalXp(st)]].forEach(function (x) { var c = el('div'); c.appendChild(el('b', null, String(x[1]))); c.appendChild(el('small', null, x[0])); t.appendChild(c); }); p.appendChild(t);
    var a = D.getElementById('cenArchive'); if (a) p.appendChild(a); else p.appendChild(el('p', 'ar-empty', 'Lo storico delle missioni classiche non è ancora disponibile.'));
  }
  /* il nodo classico torna al suo contenitore prima di ogni ridisegno (la scheda viene svuotata) */
  function rilascia() { var a = D.getElementById('cenArchive'), h = D.getElementById('cenStorico'); if (a && h && a.parentNode !== h) h.appendChild(a); }
  function disegna(body, S) {
    var M = W.tvaM0, A = W.tvaArc && W.tvaArc.vista(M, S.st); if (!A) return;
    var root = el('section', 'ar-root'); root.setAttribute('aria-label', 'Archivio sigillato');
    var hd = el('div', 'ar-head'), ic = el('span', 'ar-ic'); ic.appendChild(ico('lock')); hd.appendChild(ic);
    var ht = el('div', 'ar-ht'); ht.appendChild(el('h3', null, 'Archivio sigillato')); ht.appendChild(el('p', null, 'Tutto ciò che hai ottenuto resta qui per sempre.')); hd.appendChild(ht);
    var ch = el('span', 'ar-chip', A.aperte + ' di ' + A.tot + ' aperti'); ch.setAttribute('aria-label', A.aperte + ' voci aperte su ' + A.tot); hd.appendChild(ch); root.appendChild(hd);
    var nav = el('div', 'ar-tabs'); nav.setAttribute('role', 'tablist'); nav.setAttribute('aria-label', 'Sezioni dell’Archivio sigillato');
    var pan = el('div', 'ar-pan'); pan.id = 'arPan'; pan.setAttribute('role', 'tabpanel');
    TABS.forEach(function (x) { var b = el('button', 'ar-tab' + (vista === x[0] ? ' on' : ''), x[1]); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', vista === x[0] ? 'true' : 'false'); b.setAttribute('data-ar', x[0]);
      b.addEventListener('click', function () { if (vista === x[0]) return; vista = x[0]; S.refresh && S.refresh(); }); nav.appendChild(b); });
    root.appendChild(nav); root.appendChild(pan);
    if (vista === 'tra') pTraguardi(pan, A); else if (vista === 'ope') pOperazioni(pan, S, M); else if (vista === 'ric') pRiconoscimenti(pan, S, M); else pStorico(pan, S, M);
    body.appendChild(root);
    var sh = D.getElementById('cenStorico'); if (sh) sh.hidden = true;
  }
  function dopoTick(cr) { /* le voci aperte si vedono alla prossima apertura della scheda; la notifica è in missioni2.js */ }
  W.tvaArcUI = { disegna: disegna, rilascia: rilascia, dopoTick: dopoTick, stato: function () { return { vista: vista }; }, imposta: function (v) { if (TABS.some(function (x) { return x[0] === v; })) vista = v; } };
})(window);
