/* TVA Archives — Centrale Operazioni · M4 «Stagione»: interfaccia (identità propria ambra/oro, coerente con Campagne m2d ed Evolution M3.1).
   Anello dei dieci sigilli, percorso con l'origine di ogni sigillo, contatore settimanale dei Rapporti (max 3), ricompensa, storico delle Stagioni concluse, celebrazione cinematografica.
   Sola lettura del registro canonico (tvaStag.vista): nessun XP si assegna qui (avviene in tvaStag.tick). Solo textContent / nodi creati. Animazioni solo transform/opacity, reduced-motion rispettato. */
(function (W) {
  'use strict';
  if (W.tvaStagUI) return;
  var D = document, coda = [], layer = null, ultimo = null;
  function H() { return W.tvaM2 && W.tvaM2._h; }
  function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function ridotto() { try { return W.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function tablet() { return W.innerWidth >= 768 && W.innerHeight >= 600; }
  function data(d) { if (!d) return ''; var p = d.split('-'); return +p[2] + '/' + +p[1] + '/' + p[0]; }
  function seal(t, o) { return W.tvaStagArt ? W.tvaStagArt.seal(t, o) : el('span'); }
  function ring(o) { return W.tvaStagArt ? W.tvaStagArt.ring(o) : el('span'); }
  function sing(n, a, b) { return n === 1 ? a : b; }

  function disegna(host, o) {
    ultimo = { host: host, o: o }; var S = W.tvaStag; if (!S) return; var V = S.vista(W.tvaM0, o.st || W.tvaM0.load());
    var root = el('section', 'sg-root' + (tablet() ? ' sg-two' : '')); host.appendChild(root);
    var main = el('div', 'sg-main'), side = el('div', 'sg-side');
    /* eroe: anello + numero + nome + avanzamento */
    var hero = el('article', 'sg-hero'), rw = el('div', 'sg-ringw'); rw.appendChild(ring({ size: 176, cur: V.cur })); var ct = el('div', 'sg-ringc');
    ct.appendChild(el('small', null, 'Stagione')); ct.appendChild(el('b', null, String(V.num).padStart(2, '0'))); ct.appendChild(el('span', null, V.cur + '/10')); rw.appendChild(ct); hero.appendChild(rw);
    var tx = el('div', 'sg-ht'); tx.appendChild(el('h3', null, V.nome));
    tx.appendChild(el('p', null, V.cur === 0 && V.fatte === 0 ? 'La tua prima Stagione comincia ora: ogni sigillo che ottieni si aggiunge al percorso.' : 'Ancora ' + (10 - V.cur) + ' ' + sing(10 - V.cur, 'sigillo', 'sigilli') + ' per chiudere la Stagione.'));
    var xb = el('div', 'sg-xp'); xb.appendChild(el('b', null, '+' + V.xp + ' XP')); xb.appendChild(el('span', null, 'alla chiusura, una sola volta')); tx.appendChild(xb); hero.appendChild(tx); main.appendChild(hero);
    /* contatore settimanale dei Rapporti */
    var wk = el('div', 'sg-wk'); wk.appendChild(el('span', 'sg-wkt', 'Sigilli dei Rapporti questa settimana'));
    var pp = el('span', 'sg-pips'); pp.setAttribute('role', 'img'); pp.setAttribute('aria-label', V.rapSett + ' su ' + V.rapMax); for (var i = 0; i < V.rapMax; i++) pp.appendChild(el('i', i < V.rapSett ? 'f' : '')); wk.appendChild(pp); wk.appendChild(el('span', 'sg-wkn', V.rapSett + '/' + V.rapMax)); main.appendChild(wk);
    /* percorso dei dieci sigilli */
    var pa = el('section', 'sg-panel'); pa.appendChild(el('h4', null, 'Percorso dei dieci sigilli')); var gr = el('ol', 'sg-path'); gr.setAttribute('aria-label', 'Sigilli della Stagione ' + V.num);
    var prossimo = V.path.filter(function (x) { return !x.got; })[0];
    V.path.forEach(function (n) {
      var li = el('li', 'sg-node' + (n.got ? ' got' : '') + (prossimo && prossimo.i === n.i ? ' next' : '') + (n.i === 10 ? ' last' : ''));
      var s = seal(n.got ? n.t : 'cls', { size: n.i === 10 ? 58 : 50, got: n.got, next: !!(prossimo && prossimo.i === n.i) }); li.appendChild(s);
      li.appendChild(el('b', null, String(n.i))); li.appendChild(el('small', null, n.got ? n.tn : (n.i === 10 ? '+' + V.xp + ' XP' : 'da ottenere')));
      li.setAttribute('aria-label', 'Sigillo ' + n.i + (n.got ? ': ' + n.tn + (n.d ? ', ' + data(n.d) : '') : ': da ottenere')); gr.appendChild(li);
    }); pa.appendChild(gr); main.appendChild(pa);
    /* cosa genera un sigillo */
    var rg = el('section', 'sg-panel'); rg.appendChild(el('h4', null, 'Cosa genera un sigillo')); var ul = el('ul', 'sg-rules');
    [['rap', 'Sigillo del giorno: tre Rapporti nello stesso giorno (al massimo 3 a settimana)'], ['ord', 'Ordine di servizio della settimana'], ['sost', 'Missione sostitutiva'], ['cls', 'Missione classica completata dopo l’attivazione delle Stagioni'], ['cap', 'Capitolo di campagna'], ['camp', 'Campagna conclusa']].forEach(function (r) {
      var li = el('li'); li.appendChild(seal(r[0], { size: 30 })); li.appendChild(el('span', null, r[1])); ul.appendChild(li); }); rg.appendChild(ul);
    rg.appendChild(el('p', 'sg-note', 'Non generano sigilli: missioni storiche migrate, capitoli riconosciuti retroattivamente, importazioni di progressi. Nessuna penalità per inattività: il percorso non si azzera mai.')); side.appendChild(rg);
    /* storico */
    var st = el('section', 'sg-panel'); st.appendChild(el('h4', null, 'Stagioni concluse'));
    if (!V.storico.length) st.appendChild(el('p', 'sg-note', 'Nessuna Stagione ancora conclusa. Quando ne chiudi una, resta qui per sempre.'));
    else { var hl = el('ul', 'sg-hist'); V.storico.forEach(function (s) { var li = el('li'); var m = el('span', 'sg-hm'); m.appendChild(ring({ size: 44, cur: 10, got: true })); li.appendChild(m); var t = el('span', 'sg-ht2'); t.appendChild(el('b', null, 'Stagione ' + String(s.n).padStart(2, '0') + ' · ' + s.nome)); t.appendChild(el('small', null, (s.d ? 'Conclusa il ' + data(s.d) + ' · ' : '') + '+' + (s.xp || 0) + ' XP')); li.appendChild(t); hl.appendChild(li); }); st.appendChild(hl); }
    side.appendChild(st);
    /* M4.1: titoli di prestigio (nessun XP) */
    var tp = el('section', 'sg-panel'); tp.appendChild(el('h4', null, 'Titoli delle Stagioni')); var tl = el('ul', 'sg-hist sg-tit');
    V.titoli.forEach(function (t) { var li = el('li', t.got ? 'got' : 'off'); var t2 = el('span', 'sg-ht2'); t2.appendChild(el('b', null, t.nome)); t2.appendChild(el('small', null, t.got ? 'Ottenuto · equipaggiabile nella Tessera' : 'Si ottiene con ' + t.n + ' ' + sing(t.n, 'Stagione conclusa', 'Stagioni concluse'))); li.appendChild(t2); li.setAttribute('aria-label', t.nome + (t.got ? ': ottenuto' : ': con ' + t.n + ' Stagioni')); tl.appendChild(li); });
    tp.appendChild(tl); tp.appendChild(el('p', 'sg-note', 'Solo prestigio: nessun XP aggiuntivo e nessun obbligo di grinding.')); side.appendChild(tp);
    /* M4.1: sistema unico — archivio classico e sigilli ereditati */
    if (V.unificata || (V.archivio && V.archivio.n)) {
      var ar = el('section', 'sg-panel'); ar.appendChild(el('h4', null, 'Dalle Stagioni classiche'));
      var n0 = V.archivio ? V.archivio.n : 0;
      ar.appendChild(el('p', 'sg-note', (n0 ? n0 + ' ' + sing(n0, 'Stagione classica conclusa', 'Stagioni classiche concluse') + ': XP, titoli e storico restano tuoi. ' : '') + 'Da ora le Stagioni sono un sistema unico: ogni missione conta una sola volta.' + (V.eredi ? ' ' + V.eredi + ' ' + sing(V.eredi, 'missione classica in corso è stata trasferita', 'missioni classiche in corso sono state trasferite') + ' come ' + sing(V.eredi, 'sigillo ereditato', 'sigilli ereditati') + '.' : '')));
      side.appendChild(ar);
    }
    if (tablet()) { root.appendChild(main); root.appendChild(side); } else { root.appendChild(main); root.appendChild(side); }
  }

  /* ---------- celebrazione cinematografica ---------- */
  function chiudiFin() { if (layer && layer.parentNode) layer.parentNode.removeChild(layer); layer = null; D.documentElement.classList.remove('cm-fin-open'); var n = coda.shift(); if (n) setTimeout(function () { celebra(n); }, ridotto() ? 0 : 300); }
  function conta(e, b, ms) { if (ridotto()) { e.textContent = '+' + b + ' XP'; return; } var t0 = Date.now(); (function f() { var p = Math.min(1, (Date.now() - t0) / ms); e.textContent = '+' + Math.round(b * (1 - Math.pow(1 - p, 3))) + ' XP'; if (p < 1 && e.isConnected) W.requestAnimationFrame(f); })(); }
  function celebra(cr) {
    if (layer) { coda.push(cr); return; }
    layer = el('div', 'sg-fin'); layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true'); layer.setAttribute('aria-label', 'Stagione ' + cr.n + ' completata'); D.documentElement.classList.add('cm-fin-open');
    layer.appendChild(el('div', 'sg-bar t')); layer.appendChild(el('div', 'sg-bar b')); layer.appendChild(el('div', 'sg-vig'));
    for (var q = 0; q < 14; q++) { var sk = el('i', 'sg-spk'); sk.style.setProperty('--x', (4 + q * 7).toFixed(0) + '%'); sk.style.setProperty('--d', (0.4 + (q % 6) * .3).toFixed(2) + 's'); layer.appendChild(sk); }
    var in_ = el('div', 'sg-fin-in'); in_.appendChild(el('span', 'sg-fk', 'Stagione completata'));
    var big = el('div', 'sg-fring'); big.appendChild(el('span', 'sg-rays')); big.appendChild(ring({ size: 230, cur: 10, got: true })); var nn = el('div', 'sg-ringc big'); nn.appendChild(el('small', null, 'Stagione')); nn.appendChild(el('b', null, String(cr.n).padStart(2, '0'))); big.appendChild(nn); in_.appendChild(big);
    in_.appendChild(el('h2', null, cr.nome)); in_.appendChild(el('p', 'sg-fp', 'Dieci sigilli, un solo fascicolo. Time Variance Authority · Ufficio Stagioni — registro aggiornato.'));
    var xb = el('div', 'sg-fxp'); var xn = el('b', null, '+0 XP'); xb.appendChild(xn); xb.appendChild(el('small', null, 'ricompensa della Stagione')); in_.appendChild(xb); setTimeout(function () { if (layer) conta(xn, cr.xp, 1100); }, ridotto() ? 0 : 1900);
    var ac = el('div', 'sg-fac'); var b1 = el('button', 'sg-btn pri', 'Vedi la Stagione'); b1.type = 'button'; b1.addEventListener('click', function () { coda = []; chiudiFin(); if (W.tvaM2 && W.tvaM2.apri) { try { W.tvaM2.apri('stag'); } catch (e) {} } });
    var b2 = el('button', 'sg-btn', 'Chiudi'); b2.type = 'button'; b2.addEventListener('click', chiudiFin); ac.appendChild(b1); ac.appendChild(b2); in_.appendChild(ac); layer.appendChild(in_); D.body.appendChild(layer); b1.focus({ preventScroll: true });
    layer.addEventListener('keydown', function (e) { if (e.key === 'Escape') chiudiFin(); });
  }
  function toast(t) { var e = el('div', 'm2-toast', t); e.setAttribute('role', 'status'); D.body.appendChild(e); setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 3800); }
  function dopoTick(cr) {
    var st = cr.filter(function (c) { return c.tipo === 'stagione'; }); if (!st.length) return;
    var retro = st.filter(function (c) { return c.retro; }), nuovi = st.filter(function (c) { return !c.retro; });
    if (retro.length) toast(retro.length === 1 ? 'Stagione riconosciuta dai tuoi sigilli: ' + retro[0].nome + ' · +' + retro[0].xp + ' XP' : retro.length + ' Stagioni riconosciute dai tuoi sigilli');
    nuovi.forEach(celebra);
  }
  W.tvaStagUI = { disegna: disegna, celebra: celebra, dopoTick: dopoTick };
})(window);
