/* TVA Archives — Centrale Operazioni · M3 «Evoluzione»: interfaccia (direzione grafica approvata: anteprime v2 07–11/14, coerente con Tessera 3.0 e Campagne m2d).
   Panoramica delle quattro specializzazioni + Variante Prima, dossier di specializzazione con requisiti e avanzamento reali, Mandati permanenti e leggendari, Collezione esclusiva,
   celebrazione dei sigilli e celebrazione esclusiva di Variante Prima. iPhone: schermate a pila; iPad (≥768×600): elenco laterale + dettaglio. Solo textContent / nodi creati.
   Animazioni solo transform/opacity; reduced-motion rispettato. Nessun XP assegnato qui (tutto avviene in tvaEvo.tick sul registro permanente). */
(function (W) {
  'use strict';
  if (W.tvaEvoUI) return;
  var D = document, S = { v: 'home', spec: null }, coda = [], layer = null, retry = 0, scenePronte = false, sceneCarico = false, sq = [];
  function H() { return W.tvaM2 && W.tvaM2._h; }
  function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function ap(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function tablet() { return W.innerWidth >= 768 && W.innerHeight >= 600; }
  function ridotto() { try { return W.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function emb(id, o) { return W.tvaEvoArt ? W.tvaEvoArt.svg(id, o) : el('span'); }
  function sealM(n, id, o) { return W.tvaEvoArt ? W.tvaEvoArt.seal(n, id, o) : el('span'); }
  function ico(n) {
    var P = { back: 'M15 5l-7 7 7 7', check: 'M5 12.5l4.5 4.5L19 7.5', lock: 'M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3', chev: 'M9 6l6 6-6 6', shield: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z' }[n] || '';
    var s = D.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false'); s.setAttribute('class', 'ev-i');
    var pa = D.createElementNS(s.namespaceURI, 'path'); pa.setAttribute('d', P); pa.setAttribute('fill', 'none'); pa.setAttribute('stroke', 'currentColor'); pa.setAttribute('stroke-width', '2'); pa.setAttribute('stroke-linecap', 'round'); pa.setAttribute('stroke-linejoin', 'round'); s.appendChild(pa); return s;
  }
  function btn(t, cls, fn, aria) { var b = el('button', 'ev-btn ' + (cls || '')); b.type = 'button'; b.appendChild(D.createTextNode(t)); if (aria) b.setAttribute('aria-label', aria); b.addEventListener('click', fn); return b; }
  function bar(n, tot, col) { var b = el('span', 'ev-bar'); b.setAttribute('role', 'progressbar'); b.setAttribute('aria-valuenow', String(n)); b.setAttribute('aria-valuemax', String(tot)); var i = el('i'); i.style.width = (tot ? Math.min(100, Math.round(n / tot * 100)) : 0) + '%'; if (col) i.style.background = 'linear-gradient(90deg,' + col + ',#E3C79B)'; b.appendChild(i); return b; }
  function data(d) { if (!d) return ''; var p = d.split('-'); return +p[2] + '/' + +p[1] + '/' + p[0]; }
  function nm(n, u) { return n.toLocaleString('it-IT') + (u ? ' ' + u : ''); }
  var SN = ['Provv.', 'Autor.', 'Cert.'];
  function chain(s, tot, sz) {   /* M3.1: tre medaglie in miniatura (bronzo/argento/oro), la prossima da ottenere evidenziata */
    var w = el('span', 'ev-chain'); s.seals.forEach(function (q, i) { var c = el('span', 'ev-cm' + (q.got ? ' f' : (i === s.got ? ' n' : ''))); c.setAttribute('aria-label', q.nome + (q.got ? ' ottenuto' : ' da ottenere')); c.appendChild(sealM(i + 1, s.id, { size: sz || 30, got: q.got })); w.appendChild(c); }); return w;
  }
  function primaMancante(q) { return q.req.filter(function (r) { return !r.ok; })[0] || q.req[0]; }
  function riga(s) {   /* una sola riga di avanzamento, onesta: il requisito più vicino del prossimo sigillo */
    if (!s.next) return s.n === 'Analista' || s.n === 'Agente sul Campo' ? 'Tre sigilli ottenuti · specializzazione compiuta' : 'Tre sigilli ottenuti · specializzazione compiuta';
    var r = primaMancante(s.next); return (s.got ? s.got + ' sigill' + (s.got === 1 ? 'o' : 'i') + ' · ' : 'Nessun sigillo ancora · ') + nm(r.have) + ' / ' + nm(r.need) + ' ' + r.l.toLowerCase() + ' per il ' + s.next.nome.toLowerCase();
  }
  function caricaScene(cb) {
    /* M3.1: servono sia scene5.js (sfondi della t5+, tra cui «variante-prima») sia sfondi.js (registro); se la Tessera ne ha caricato solo uno, si carica quello mancante */
    if (W.tvaT2Scenes && W.tvaT2Scenes5) { cb(); return; } sq.push(cb); if (sceneCarico) return; sceneCarico = true;
    var B = (D.querySelector('meta[name="tva-build"]') || {}).content || 'x', f = [], i = 0;
    if (!W.tvaT2Scenes5) f.push('tessera2/scene5.js'); if (!W.tvaT2Scenes) f.push('tessera2/sfondi.js');
    (function next() { if (i >= f.length) { scenePronte = true; sceneCarico = false; var q = sq.splice(0); q.forEach(function (x) { try { x(); } catch (e) {} }); return; } var s = D.createElement('script'); s.src = f[i++] + '?v=' + encodeURIComponent(B); s.onload = next; s.onerror = next; D.head.appendChild(s); })();
  }
  function scena(id, host) {
    /* M3.1: l'anteprima non resta mai vuota: segnaposto con gradiente subito, scena inserita appena il nodo e' nel documento (il vecchio controllo usciva se il nodo non era ancora collegato e non riprovava) */
    host.appendChild(el('span', 'ev-ph')); var tent = 0;
    function riempi() {
      var sc = W.tvaT2Scenes && W.tvaT2Scenes.scene(id, 'ev' + id); if (!sc) return;
      if (!host.isConnected) { if (tent++ < 40) setTimeout(riempi, 50); return; }
      try { var d = new DOMParser().parseFromString(sc, 'image/svg+xml'), sv = D.importNode(d.documentElement, true); sv.setAttribute('class', 'ev-sc'); sv.setAttribute('preserveAspectRatio', 'xMidYMid slice'); sv.removeAttribute('width'); sv.removeAttribute('height'); host.textContent = ''; host.appendChild(sv); } catch (e) {}
    }
    caricaScene(riempi);
  }

  /* ================= PANORAMICA ================= */
  function cardSpec(s, pronto, sel) {
    var b = el('button', 'ev-card ev-spec' + (sel ? ' sel' : '') + (s.got === 3 ? ' ok' : '')); b.type = 'button'; b.style.setProperty('--ec', s.col);
    b.setAttribute('aria-label', s.n + ' — ' + s.got + ' sigilli su 3' + (s.prestigio ? ', solo prestigio' : '')); if (sel) b.setAttribute('aria-current', 'true');
    var e = el('span', 'ev-eb'); e.appendChild(emb(s.id, { size: 92, got: s.got > 0, glow: s.got > 0 })); b.appendChild(e);
    var t = el('span', 'ev-tx'); t.appendChild(el('small', null, s.sez + (s.prestigio ? ' · prestigio' : ''))); t.appendChild(el('b', null, s.n)); t.appendChild(chain(s));
    t.appendChild(el('em', null, pronto ? riga(s) : 'Calcolo in corso…')); b.appendChild(t); b.addEventListener('click', function () { S.v = 'spec'; S.spec = s.id; ridisegna(); }); return b;
  }
  function cardVariante(V, sel) {
    var l = V.variante, got = l.got, b = el('button', 'ev-card ev-vp' + (got ? ' ok' : '') + (sel ? ' sel' : '')); b.type = 'button';
    b.setAttribute('aria-label', 'Variante Prima — ' + (got ? 'ottenuta' : V.sigilli + ' sigilli su 12')); if (sel) b.setAttribute('aria-current', 'true');
    var e = el('span', 'ev-eb'); e.appendChild(emb('variante', { size: 78, got: got || V.sigilli > 0, glow: got, ribbon: true })); b.appendChild(e);
    var t = el('span', 'ev-tx'); t.appendChild(el('small', null, 'Leggendario')); t.appendChild(el('b', null, 'Variante Prima'));
    t.appendChild(el('em', null, got ? 'Ottenuta il ' + data(l.d) + ' · il vertice di Evoluzione' : l.req.map(function (r) { return nm(r.have) + (r.c === 'sigilli' ? (r.have === 1 ? ' sigillo' : ' sigilli') + ' su ' + r.need : r.c === 'camp' ? (r.have === 1 ? ' campagna' : ' campagne') : r.c === 'stag' ? (r.have === 1 ? ' Stagione' : ' Stagioni') : (r.have === 1 ? ' nota' : ' note')); }).join(' · ')));
    b.appendChild(t); b.addEventListener('click', function () { S.v = 'vp'; ridisegna(); }); return b;
  }
  function cardLink(tit, sub, fn, on) { var b = el('button', 'ev-link' + (on ? ' sel' : '')); b.type = 'button'; var t = el('span'); t.appendChild(el('b', null, tit)); t.appendChild(el('small', null, sub)); b.appendChild(t); b.appendChild(ico('chev')); b.addEventListener('click', fn); return b; }
  function nRic(V) { var n = V.spec.filter(function (s) { return s.embOk; }).length + V.spec.filter(function (s) { return s.titoloOk; }).length + V.leg.filter(function (l) { return l.got; }).length + (V.variante.got ? 1 : 0); return [n, 14]; }   /* 4 emblemi + 4 titoli di specializzazione + 4 titoli leggendari + 1 sfondo + 1 emblema «Onorificenza» (Variante Prima) */
  function lista(V, sel) {
    var w = el('div', 'ev-list'); V.spec.forEach(function (s) { w.appendChild(cardSpec(s, V.pronto, sel === 'spec:' + s.id)); });
    w.appendChild(cardVariante(V, sel === 'vp'));
    var mm = el('div', 'ev-links'); mm.appendChild(cardLink('Mandati', V.mandatiTot + ' passi su 33 · ' + V.leg.filter(function (l) { return l.got; }).length + ' leggendari su 4', function () { S.v = 'mand'; ridisegna(); }, sel === 'mand'));
    var r = nRic(V); mm.appendChild(cardLink('Collezione esclusiva', r[0] + ' ricompense su ' + r[1], function () { S.v = 'ric'; ridisegna(); }, sel === 'ric')); w.appendChild(mm);
    return w;
  }

  /* ================= DOSSIER DI SPECIALIZZAZIONE ================= */
  function reqRows(list, col) {
    var w = el('div', 'ev-reqs');
    list.forEach(function (r) { var row = el('div', 'ev-req' + (r.ok ? ' ok' : '')); var ck = el('span', 'ev-ck'); if (r.ok) ck.appendChild(ico('check')); row.appendChild(ck); row.appendChild(el('span', 'ev-rl', r.l)); row.appendChild(el('span', 'ev-rv', nm(r.have) + ' / ' + nm(r.need))); w.appendChild(row); });
    var tot = list.reduce(function (a, r) { return a + r.have / r.need; }, 0) / list.length; w.appendChild(bar(Math.round(tot * 100), 100, col)); return w;
  }
  function indietro(fn, kick, tit) { var t = el('div', 'ev-top'); var b = el('button', 'ev-back'); b.type = 'button'; b.setAttribute('aria-label', 'Indietro'); b.appendChild(ico('back')); b.addEventListener('click', fn); t.appendChild(b); var x = el('div'); x.appendChild(el('small', null, kick)); x.appendChild(el('h2', null, tit)); t.appendChild(x); return t; }
  function rewardItem(kind, nome, ok, sub, node) { var r = el('div', 'ev-rw' + (ok ? ' ok' : '')); var pv = el('span', 'ev-pv'); if (node) pv.appendChild(node); r.appendChild(pv); var t = el('span', 'ev-rt'); t.appendChild(el('small', null, kind)); t.appendChild(el('b', null, nome)); t.appendChild(el('small', null, sub)); r.appendChild(t); var st = el('span', 'ev-rs'); if (ok) st.appendChild(ico('check')); else st.appendChild(ico('lock')); st.setAttribute('aria-label', ok ? 'ottenuto' : 'da ottenere'); r.appendChild(st); return r; }
  function dossier(s, tabletMode) {
    var w = el('div', 'ev-det'); w.style.setProperty('--ec', s.col);
    if (!tabletMode) w.appendChild(indietro(function () { S.v = 'home'; S.spec = null; ridisegna(); }, 'Specializzazione', s.n));
    var hero = el('section', 'ev-hero'); hero.appendChild(ap(el('span', 'ev-eb big'), emb(s.id, { size: 124, got: s.got > 0, glow: s.got > 0 })));
    var t = el('div', 'ev-tx'); t.appendChild(el('small', null, s.sez + ' · ' + s.got + ' sigill' + (s.got === 1 ? 'o' : 'i') + ' su 3')); t.appendChild(el('h3', null, tabletMode ? s.n : s.n.replace(/ del .*$/, '')));
    t.appendChild(chain(s, 0, 34)); t.appendChild(el('p', null, s.prestigio ? 'Solo prestigio: nessun XP, ricompense esclusive nella Tessera.' : 'Sigilli: Provvisorio 0 XP · Autorizzato +25 XP · Certificato +50 XP.')); hero.appendChild(t); w.appendChild(hero);
    if (s.next) {
      var c = el('section', 'ev-panel'); var hd = el('div', 'ev-ph2'); hd.appendChild(el('span', null, 'Sigillo ' + s.next.nome)); hd.appendChild(el('b', null, s.next.xp ? '+' + s.next.xp + ' XP' : 'prestigio')); c.appendChild(hd);
      c.appendChild(reqRows(s.next.req, s.col)); w.appendChild(c);
    } else w.appendChild(ap(el('section', 'ev-panel ok'), el('p', 'ev-done', 'Specializzazione compiuta: tutti e tre i sigilli sono tuoi.')));
    var sg = el('section', 'ev-seals'); sg.appendChild(el('h4', null, 'Sigilli'));
    var g = el('div', 'ev-sg3'); s.seals.forEach(function (q) { var k = el('div', 'ev-sg t' + (s.seals.indexOf(q) + 1) + (q.got ? ' ok' : '')); k.appendChild(sealM(q.n || (s.seals.indexOf(q) + 1), s.id, { size: 74, got: q.got, glow: q.got })); k.appendChild(el('b', null, q.nome)); k.appendChild(el('small', null, q.got ? 'Ottenuto il ' + data(q.d) : (q.xp ? '+' + q.xp + ' XP' : 'prestigio'))); g.appendChild(k); }); sg.appendChild(g); w.appendChild(sg);
    var rw = el('section', 'ev-rws'); rw.appendChild(el('h4', null, 'Ricompense di questa specializzazione'));
    rw.appendChild(rewardItem('Emblema', s.n, s.embOk, s.embOk ? 'Ottenuto · si equipaggia dalla Tessera' : 'Si ottiene con il sigillo Provvisorio', emb(s.id, { size: 44, got: s.embOk })));
    rw.appendChild(rewardItem('Titolo', '«' + s.titolo.n + '»', s.titoloOk, s.titoloOk ? 'Ottenuto · si equipaggia dalla Tessera' : 'Si ottiene con il sigillo Certificato', null)); w.appendChild(rw);
    w.appendChild(el('p', 'ev-note', 'I requisiti restano sempre visibili. Ciò che hai già fatto conta subito, anche prima di oggi: nessun titolo da rivedere, nessuna scadenza.'));
    return w;
  }

  /* ================= VARIANTE PRIMA ================= */
  function dossierVP(V) {
    var l = V.variante, w = el('div', 'ev-det ev-vpd'); if (!tablet()) w.appendChild(indietro(function () { S.v = 'home'; ridisegna(); }, 'Mandato leggendario', 'Variante Prima'));
    var hero = el('section', 'ev-hero foil'); hero.appendChild(ap(el('span', 'ev-eb big'), emb('variante', { size: 150, got: l.got || V.sigilli > 0, glow: l.got, ribbon: true })));
    var t = el('div', 'ev-tx'); t.appendChild(el('small', null, 'Leggendario · solo prestigio')); t.appendChild(el('h3', null, 'Variante Prima'));
    t.appendChild(el('p', null, l.got ? 'Ottenuta il ' + data(l.d) + '. Sei la variante che ha percorso tutta la TVA.' : 'Il vertice di Evoluzione: dodici sigilli, campagne concluse, una Stagione e il tuo archivio di note. Nessuna scadenza, nessun obbligo di rivedere i titoli.')); hero.appendChild(t); w.appendChild(hero);
    var c = el('section', 'ev-panel'); c.appendChild(el('div', 'ev-ph2', 'Requisiti')); c.appendChild(reqRows(l.req, '#E3C79B')); w.appendChild(c);
    w.appendChild(el('p', 'ev-note', 'L’Assiduità e gli obiettivi a tempo non servono a Variante Prima. «Stagioni compiute» sono quelle del registro delle Stagioni (scheda Stagione): 10 sigilli = 1 Stagione.'));
    var rw = el('section', 'ev-rws'); rw.appendChild(el('h4', null, 'Ricompense esclusive'));
    var sc = el('span', 'ev-scene'); scena('variante-prima', sc);
    rw.appendChild(rewardItem('Titolo', '«Variante Prima»', l.got, l.got ? 'Ottenuto · si equipaggia dalla Tessera' : 'Si ottiene con il mandato', null));
    rw.appendChild(rewardItem('Sfondo animato', 'Variante Prima', l.got, l.got ? 'Ottenuto · si equipaggia dalla Tessera' : 'Si ottiene con il mandato', sc));
    rw.appendChild(rewardItem('Emblema · Onorificenza', 'Variante Prima', l.got, l.got ? 'Ottenuto · si equipaggia dalla Tessera' : 'Si ottiene con il mandato', emb('variante', { size: 44, got: l.got }))); w.appendChild(rw);
    if (l.got) w.appendChild(btn('Equipaggia dalla Tessera', 'pri', function () { chiudiTutto(); H() && H().vai('tessera'); }));
    return w;
  }

  /* ================= MANDATI ================= */
  function dossierMand(V) {
    var w = el('div', 'ev-det'); if (!tablet()) w.appendChild(indietro(function () { S.v = 'home'; ridisegna(); }, 'Evoluzione', 'Mandati'));
    var h = el('div', 'ev-sec'); h.appendChild(el('span', null, 'Mandati permanenti')); h.appendChild(el('b', null, String(V.man.length))); w.appendChild(h);
    var ul = el('div', 'ev-mlist'); V.man.forEach(function (m) {
      var c = el('div', 'ev-mand' + (m.passo === 3 ? ' ok' : '')), top = el('div', 'ev-mt'); top.appendChild(el('b', null, m.n));
      top.appendChild(el('span', 'ev-mv', V.pronto ? nm(Math.min(m.have, m.prossimo)) + ' / ' + nm(m.prossimo) + ' ' + m.u : '…')); c.appendChild(top);
      var tape = el('span', 'ev-tape'); for (var i = 0; i < 3; i++) tape.appendChild(el('i', i < m.passo ? 'f' : (i === m.passo ? 'c' : ''))); c.appendChild(tape);
      c.appendChild(el('small', null, 'Passo ' + Math.max(1, Math.min(3, m.passo + (m.passo < 3 ? 1 : 0))) + ' di 3 · ' + m.sez + (m.tempo ? ' · a tempo: non blocca nulla' : '') + (m.passo < 3 ? '' : ' · compiuto') + (m.xp3 ? ' · passo 3 = +' + m.xp3 + ' XP' : ' · solo prestigio')));
      c.appendChild(bar(V.pronto ? Math.min(m.have, m.prossimo) : 0, m.prossimo, null)); ul.appendChild(c);
    }); w.appendChild(ul);
    var h2 = el('div', 'ev-sec'); h2.appendChild(el('span', null, 'Mandati leggendari')); h2.appendChild(el('b', null, 'solo prestigio')); w.appendChild(h2);
    V.leg.forEach(function (l) {
      var c = el('section', 'ev-leg foil' + (l.got ? ' ok' : '')), hd = el('div', 'ev-lh'); hd.appendChild(emb('variante', { size: 44, got: l.got })); var t = el('span'); t.appendChild(el('b', null, l.n)); t.appendChild(el('small', null, l.got ? 'Ottenuto il ' + data(l.d) : 'Da ottenere')); hd.appendChild(t); c.appendChild(hd);
      c.appendChild(reqRows(l.req, '#E3C79B')); w.appendChild(c);
    });
    return w;
  }

  /* ================= COLLEZIONE ESCLUSIVA ================= */
  function dossierRic(V) {
    var w = el('div', 'ev-det'); if (!tablet()) w.appendChild(indietro(function () { S.v = 'home'; ridisegna(); }, 'Collezione esclusiva', 'Ricompense'));
    w.appendChild(el('p', 'ev-lead', 'Sfondi, titoli ed emblemi che si ottengono solo qui. Si equipaggiano dalla Tessera.'));
    var h = el('div', 'ev-sec'); h.appendChild(el('span', null, 'Sfondi')); h.appendChild(el('b', null, (V.variante.got ? 1 : 0) + ' di 1')); w.appendChild(h);
    var sc = el('span', 'ev-scene big'); scena('variante-prima', sc); var c = el('div', 'ev-sbg' + (V.variante.got ? ' ok' : '')); c.appendChild(sc); var t = el('div', 'ev-sbt'); t.appendChild(el('b', null, 'Variante Prima')); t.appendChild(el('small', null, V.variante.got ? 'Ottenuto' : 'Con il mandato Variante Prima')); c.appendChild(t); w.appendChild(c);
    var titoli = []; V.spec.forEach(function (s) { titoli.push([s.titolo.n, s.titoloOk, 'Sigillo Certificato · ' + s.n]); }); V.leg.forEach(function (l) { titoli.push([l.titolo.n, l.got, 'Mandato leggendario']); });
    var h2 = el('div', 'ev-sec'); h2.appendChild(el('span', null, 'Titoli')); h2.appendChild(el('b', null, titoli.filter(function (x) { return x[1]; }).length + ' di ' + titoli.length)); w.appendChild(h2);
    var tl = el('div', 'ev-panel'); titoli.forEach(function (x) { var r = el('div', 'ev-req' + (x[1] ? ' ok' : '')), ck = el('span', 'ev-ck'); if (x[1]) ck.appendChild(ico('check')); r.appendChild(ck); var tx = el('span', 'ev-rl'); tx.appendChild(D.createTextNode('«' + x[0] + '»')); r.appendChild(tx); r.appendChild(el('span', 'ev-rv', x[2])); tl.appendChild(r); }); w.appendChild(tl);
    var h3 = el('div', 'ev-sec'); h3.appendChild(el('span', null, 'Emblemi')); h3.appendChild(el('b', null, V.spec.filter(function (s) { return s.embOk; }).length + (V.variante.got ? 1 : 0) + ' di 5')); w.appendChild(h3);
    var g = el('div', 'ev-eg'); V.spec.forEach(function (s) { var k = el('div', 'ev-ei' + (s.embOk ? ' ok' : '')); k.style.setProperty('--ec', s.col); k.appendChild(emb(s.id, { size: 64, got: s.embOk, glow: s.embOk })); k.appendChild(el('small', null, s.embOk ? s.n.split(' ')[0] : 'Sigillo Provv.')); g.appendChild(k); });
    var kv = el('div', 'ev-ei vp' + (V.variante.got ? ' ok' : '')); kv.appendChild(emb('variante', { size: 64, got: V.variante.got, glow: V.variante.got })); kv.appendChild(el('small', null, V.variante.got ? 'Onorificenza' : 'Mandato Variante Prima')); g.appendChild(kv); w.appendChild(g);
    w.appendChild(btn('Apri la Tessera', 'sec', function () { chiudiTutto(); H() && H().vai('tessera'); }));
    return w;
  }

  /* ================= DISEGNO ================= */
  var ultimo = null;
  function disegna(host, o) {
    ultimo = { host: host, o: o }; var M = W.tvaM0, E = W.tvaEvo; if (!E) return;
    var V = E.vista(M, o.st, o.ctx && o.ctx.evo); var tab = tablet();
    if (tab && S.v === 'home') { S.v = 'spec'; if (!S.spec) S.spec = 'cronista'; }
    if (!tab && S.v === 'spec' && !S.spec) S.v = 'home';
    var root = el('section', 'ev-root' + (tab ? ' ev-two' : '')); host.appendChild(root);
    function dettaglio() { return S.v === 'vp' ? dossierVP(V) : S.v === 'mand' ? dossierMand(V) : S.v === 'ric' ? dossierRic(V) : dossier(V.spec.filter(function (x) { return x.id === S.spec; })[0] || V.spec[0], tab); }
    if (tab) {
      var rail = el('aside', 'ev-rail'); rail.appendChild(introduzione(V)); rail.appendChild(lista(V, S.v === 'spec' ? 'spec:' + S.spec : S.v)); root.appendChild(rail);
      var main = el('div', 'ev-main'); main.appendChild(dettaglio()); root.appendChild(main);
    } else if (S.v === 'home') { root.appendChild(introduzione(V)); root.appendChild(lista(V, '')); }
    else root.appendChild(dettaglio());
    if (!V.pronto && retry++ < 12) setTimeout(function () { if (ultimo && ultimo.host === host && host.isConnected && o.refresh) o.refresh(); }, 1500); else if (V.pronto) retry = 0;
  }
  function introduzione(V) {
    var w = el('div', 'ev-intro'), hd = el('div', 'ev-hd'); hd.appendChild(el('h2', null, 'Evoluzione')); hd.appendChild(el('span', 'ev-sub', V.sigilli + ' sigilli su 12'));
    w.appendChild(hd); w.appendChild(el('p', 'ev-lead', 'Quattro specializzazioni che crescono da ciò che fai davvero. Non toccano il tuo livello né il tuo rango: aggiungono prestigio e ricompense esclusive.'));
    w.appendChild(bar(V.sigilli, 12, null)); return w;
  }
  function ridisegna() { if (W.tvaM2 && W.tvaM2.ridisegna) { try { W.tvaM2.ridisegna('evo'); } catch (e) {} } else if (W.tvaM2 && W.tvaM2.apri) { try { W.tvaM2.apri('evo'); } catch (e) {} } }

  /* ================= CELEBRAZIONI ================= */
  function chiudiFin() { if (layer && layer.parentNode) layer.parentNode.removeChild(layer); layer = null; D.documentElement.classList.remove('cm-fin-open'); var n = coda.shift(); if (n) setTimeout(function () { celebra(n); }, ridotto() ? 0 : 280); }
  function chiudiTutto() { coda = []; chiudiFin(); }
  function conta(e, a, b, ms) { if (ridotto()) { e.textContent = '+' + b + ' XP'; return; } var t0 = Date.now(); (function f() { var p = Math.min(1, (Date.now() - t0) / ms); e.textContent = '+' + Math.round(a + (b - a) * (1 - Math.pow(1 - p, 3))) + ' XP'; if (p < 1 && e.isConnected) W.requestAnimationFrame(f); })(); }
  function celebra(cr) {
    if (layer) { coda.push(cr); return; }
    var spec = cr.tipo === 'sigillo-evo' ? W.tvaEvo.SPEC.filter(function (s) { return s.id === cr.spec; })[0] : null, vp = cr.tipo === 'leggendario' && cr.leg === 'variante-prima';
    var leg = cr.tipo === 'leggendario' ? W.tvaEvo.LEG.filter(function (l) { return l.id === cr.leg; })[0] : null;
    layer = el('div', 'ev-fin' + (vp ? ' vp' : '') + (spec ? ' sl t' + cr.n : '') + (leg && !vp ? ' lg' : '')); layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true'); layer.setAttribute('aria-label', vp ? 'Variante Prima ottenuta' : cr.nome + ' ottenuto');
    var col = spec ? spec.col : '#E3C79B'; layer.style.setProperty('--ec', col); D.documentElement.classList.add('cm-fin-open');
    layer.appendChild(el('div', 'ev-fin-vig')); var in_ = el('div', 'ev-fin-in');
    in_.appendChild(el('span', 'ev-fk', vp ? 'Mandato leggendario' : cr.tipo === 'leggendario' ? 'Mandato leggendario' : 'Sigillo ottenuto'));
    var big = el('div', 'ev-fe'); if (vp) { for (var ri = 0; ri < 3; ri++) big.appendChild(el('span', 'ev-ring r' + ri)); big.appendChild(el('span', 'ev-rays')); }
    else { big.appendChild(el('span', 'ev-ring')); if (spec && cr.n >= 2) big.appendChild(el('span', 'ev-rays')); }
    big.appendChild(spec ? sealM(cr.n, cr.spec, { size: cr.n === 3 ? 210 : 190, got: true, glow: true }) : emb('variante', { size: vp ? 220 : 160, got: true, glow: true, ribbon: vp })); in_.appendChild(big);
    if (spec && cr.n === 3) for (var sp = 0; sp < 10; sp++) { var sk = el('i', 'ev-spk'); sk.style.setProperty('--x', (8 + sp * 9.2).toFixed(0) + '%'); sk.style.setProperty('--d', (0.3 + (sp % 5) * .28).toFixed(2) + 's'); layer.appendChild(sk); }
    if (vp) for (var sv = 0; sv < 14; sv++) { var sj = el('i', 'ev-spk g'); sj.style.setProperty('--x', (4 + sv * 7).toFixed(0) + '%'); sj.style.setProperty('--d', (0.2 + (sv % 6) * .3).toFixed(2) + 's'); layer.appendChild(sj); }
    in_.appendChild(el('h2', null, vp ? 'Variante Prima' : cr.tipo === 'leggendario' ? leg.n : SEALNAME(cr)));
    in_.appendChild(el('p', 'ev-fp', vp ? 'Dodici sigilli, campagne concluse, una Stagione. Time Variance Authority · Ufficio Evoluzione — fascicolo sigillato.' : cr.tipo === 'leggendario' ? 'Mandato leggendario certificato. Solo prestigio.' : spec.n + ' · sigillo ' + W.tvaEvo.SEAL_NAME[cr.n - 1] + ' certificato.'));
    var xb = el('div', 'ev-fxp'); if (cr.xp > 0) { var xn = el('b', null, '+0 XP'); xb.appendChild(xn); xb.appendChild(el('small', null, 'ricompensa del sigillo')); setTimeout(function () { if (layer) conta(xn, 0, cr.xp, 1000); }, ridotto() ? 0 : 1500); } else xb.appendChild(el('small', null, 'Solo prestigio: nessun XP, ricompense esclusive.')); in_.appendChild(xb);
    var rw = el('div', 'ev-frw'), ric = [];
    if (spec && cr.n === 1) ric.push(['Emblema', spec.n, emb(cr.spec, { size: 48, got: true })]);
    if (spec && cr.n === 3) ric.push(['Titolo', '«' + spec.titolo.n + '»', null]);
    if (leg) { ric.push(['Titolo', '«' + leg.titolo.n + '»', null]); if (vp) ric.push(['Emblema · Onorificenza', 'Variante Prima', emb('variante', { size: 48, got: true })]); if (leg.sfondo) { var sc = el('span', 'ev-scene'); scena(leg.sfondo.id, sc); ric.push(['Sfondo animato', leg.sfondo.n, sc]); } }
    if (ric.length) { rw.appendChild(el('h3', null, ric.length > 1 ? 'Ricompense sbloccate' : 'Ricompensa sbloccata')); ric.forEach(function (r, i) { var q = el('div', 'ev-fr'); q.style.setProperty('--d', (2 + i * .6).toFixed(1) + 's'); var pv = el('span', 'ev-pv'); if (r[2]) pv.appendChild(r[2]); else pv.appendChild(emb('variante', { size: 40, got: true })); q.appendChild(pv); var t = el('span', 'ev-rt'); t.appendChild(el('small', null, r[0])); t.appendChild(el('b', null, r[1])); q.appendChild(t); rw.appendChild(q); }); in_.appendChild(rw); }
    var ac = el('div', 'ev-fac');
    if (ric.length) ac.appendChild(btn('Equipaggia dalla Tessera', 'pri', function () { chiudiTutto(); H() && H().vai('tessera'); }));
    ac.appendChild(btn(spec ? 'Vedi la specializzazione' : 'Vedi Evoluzione', 'sec', function () { chiudiTutto(); S.v = spec ? 'spec' : (vp ? 'vp' : 'mand'); S.spec = spec ? spec.id : S.spec; ridisegna(); })); ac.appendChild(btn('Chiudi', 'sec', chiudiFin));
    in_.appendChild(ac); layer.appendChild(in_); D.body.appendChild(layer); var b0 = layer.querySelector('button'); if (b0) b0.focus({ preventScroll: true });
    layer.addEventListener('keydown', function (e) { if (e.key === 'Escape') chiudiFin(); });
  }
  function SEALNAME(cr) { return 'Sigillo ' + W.tvaEvo.SEAL_NAME[cr.n - 1]; }
  function toast(t) { var e = el('div', 'm2-toast', t); e.setAttribute('role', 'status'); D.body.appendChild(e); setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 3800); }
  function dopoTick(crediti) {
    var retro = crediti.filter(function (c) { return c.retro; }), nuovi = crediti.filter(function (c) { return !c.retro; });
    if (retro.length) toast(retro.length === 1 ? 'Riconosciuto dalle tue attività: ' + retro[0].nome : retro.length + ' sigilli e passi riconosciuti dalle tue attività');
    nuovi.forEach(function (c) {
      if (c.tipo === 'sigillo-evo' || c.tipo === 'leggendario') celebra(c);
      else if (c.tipo === 'mandato') toast('Mandato: ' + c.nome + (c.xp > 0 ? ' · +' + c.xp + ' XP' : ' · prestigio'));
    });
  }
  W.addEventListener('resize', (function () { var rz = null; return function () { clearTimeout(rz); rz = setTimeout(function () { var r = D.querySelector('.ev-root'); if (r && r.classList.contains('ev-two') !== tablet() && W.tvaM2 && W.tvaM2.apri) { try { W.tvaM2.apri('evo'); } catch (e) {} } }, 250); }; })());
  W.tvaEvoUI = { disegna: disegna, dopoTick: dopoTick, celebra: celebra, stato: S };
})(window);
