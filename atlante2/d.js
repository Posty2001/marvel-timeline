/* TVA Atlas · Consegna D — Home astrolabio + portali, Osservatorio (planetario), Nexus interattivo, guida alle classificazioni, dossier enciclopedico.
   Strangler additivo: avvolge W.tvaA3.render; con la preferenza locale tva-atlante-d = "off" l'Atlas a70 torna identico. La progressione NON è duplicata:
   si chiamano gli stessi ganci di a5 (acts/track/onRelation) e le stesse aperture (openId). Nessun dato nuovo, nessuna rete, nessuna scrittura di ritratti. */
(function () {
  'use strict';
  var W = window, D = document, A3 = W.tvaA3; if (!A3 || A3.__d) return; A3.__d = 1;
  var PREF = 'tva-atlante-d', NS = 'http://www.w3.org/2000/svg';
  function on() { try { return W.localStorage.getItem(PREF) !== 'off'; } catch (e) { return true; } }
  function setOn(v) { try { W.localStorage.setItem(PREF, v ? 'on' : 'off'); } catch (e) { /* ok */ } }
  function C() { return W.tvaA3Ctx(); }
  function sv(n, a, p) { var e = D.createElementNS(NS, n); Object.keys(a || {}).forEach(function (k) { e.setAttribute(k, String(a[k])); }); if (p) p.appendChild(e); return e; }
  function nrm(s) { return String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function hashN(s) { var x = 7; for (var i = 0; i < s.length; i++) x = (Math.imul(x, 31) + s.charCodeAt(i)) >>> 0; return x; }
  function go(s) { C().api.nav('a3', { a3: s }); }
  function vistaPref() { try { var x = W.localStorage.getItem('tva-a3-vista'); return x === 'g' || x === 'l' ? x : 'c'; } catch (e) { return 'c'; } }

  /* ---------- classificazione dei nodi della mappa (da dati esistenti, nessuna invenzione) ---------- */
  var CL = [
    { k: 'P', n: 'Continuità principale', col: '#F59A23', r: 0 }, { k: 'D', n: 'Diramazioni e universi alternativi', col: '#6fd0e0', r: 150 },
    { k: 'A', n: 'Universi autonomi', col: '#b79cf0', r: 270 }, { k: 'R', n: 'Raggruppamenti editoriali', col: '#9aa39a', r: 350 },
    { k: 'F', n: 'Universi documentati da fonte singola', col: '#7fbf7f', r: 440 }, { k: 'L', n: 'Luoghi narrativi (non universi)', col: '#d99a6c', r: 540 }];
  var CLK = {}; CL.forEach(function (c) { CLK[c.k] = c; });
  function classOf(c, id) {
    var m = c.IDX.meta.universi[id], t = m ? m.c || '' : '';
    if (/^Luogo/.test(t)) return 'L'; if (/fonte singola/.test(t)) return 'F'; if (/^Continuit/.test(t)) return 'P'; if (/^Diramazione/.test(t)) return 'D'; if (/^Raggruppamento/.test(t)) return 'R'; return 'A';
  }
  function countsByClass(c) { var o = {}; CL.forEach(function (x) { o[x.k] = 0; }); (c.ORD.U || []).forEach(function (u) { o[classOf(c, u.i)]++; }); return o; }

  /* ---------- pan / zoom / pinch condiviso ---------- */
  function panzoom(box, layer, W0, H0, onZoom) {
    var s = { x: 0, y: 0, k: 1 }, ptr = {}, last = 0, moved = false, lastPinch = 0;
    function apply() { layer.style.transform = 'translate(' + s.x.toFixed(1) + 'px,' + s.y.toFixed(1) + 'px) scale(' + s.k.toFixed(3) + ')'; if (onZoom) onZoom(s.k); }
    function fit() { var bw = box.clientWidth || 600, bh = box.clientHeight || 500; s.k = Math.min(bw / W0, bh / H0) * 0.96; s.x = (bw - W0 * s.k) / 2; s.y = (bh - H0 * s.k) / 2; apply(); }
    function zoomAt(f, cx, cy) { var k = Math.max(0.25, Math.min(8, s.k * f)); f = k / s.k; s.x = cx - (cx - s.x) * f; s.y = cy - (cy - s.y) * f; s.k = k; apply(); }
    function ctr(f) { zoomAt(f, box.clientWidth / 2, box.clientHeight / 2); }
    box.addEventListener('wheel', function (e) { e.preventDefault(); var r = box.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    box.addEventListener('pointerdown', function (e) { ptr[e.pointerId] = { x: e.clientX, y: e.clientY }; moved = false; last = Object.keys(ptr).length; lastPinch = 0; });
    W.addEventListener('pointermove', function (e) {
      var p = ptr[e.pointerId]; if (!p) return; var ids = Object.keys(ptr);
      if (ids.length === 1) { var dx = e.clientX - p.x, dy = e.clientY - p.y; if (Math.abs(dx) + Math.abs(dy) > 3) moved = true; if (moved) { s.x += dx; s.y += dy; apply(); } p.x = e.clientX; p.y = e.clientY; }
      else if (ids.length === 2) { p.x = e.clientX; p.y = e.clientY; var a = ptr[ids[0]], b = ptr[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y); moved = true; if (lastPinch) { var r = box.getBoundingClientRect(); zoomAt(d / lastPinch, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); } lastPinch = d; }
    });
    function up(e) { delete ptr[e.pointerId]; lastPinch = 0; }
    W.addEventListener('pointerup', up); W.addEventListener('pointercancel', up);
    box.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    return { fit: fit, ctr: ctr, st: s, apply: apply, zoomAt: zoomAt };
  }
  function controls(c, box, pz, appEl) {
    var h = c.h, k = h('div', 'd-ctl');
    [['+', 'Ingrandisci', function () { pz.ctr(1.3); }], ['−', 'Riduci', function () { pz.ctr(1 / 1.3); }], ['⌂', 'Inquadra tutto', function () { pz.fit(); }]].forEach(function (x) { k.appendChild(c.btn('', x[0], x[2], { 'aria-label': x[1], title: x[1] })); });
    var fb = c.btn('', '⛶', function () { toggleFull(appEl, fb, pz); }, { 'aria-label': 'Schermo intero', title: 'Schermo intero', 'aria-pressed': 'false' }); k.appendChild(fb);
    box.appendChild(k); return k;
  }
  function toggleFull(appEl, fb, pz) {
    var isOn = appEl.classList.contains('d-full-on');
    function after() { fb.setAttribute('aria-pressed', String(!isOn)); setTimeout(function () { pz.fit(); }, 120); }
    if (!isOn) {
      appEl.classList.add('d-full-on'); try { if (appEl.requestFullscreen) appEl.requestFullscreen().catch(function () { /* resta il ripiego CSS */ }); } catch (e) { /* ok */ }
      var esc = function (ev) { if (ev.key === 'Escape') { exit(); } }; var exit = function () { appEl.classList.remove('d-full-on'); fb.setAttribute('aria-pressed', 'false'); D.removeEventListener('keydown', esc); try { if (D.fullscreenElement) D.exitFullscreen(); } catch (e) { /* ok */ } setTimeout(function () { pz.fit(); }, 120); };
      D.addEventListener('keydown', esc); fb.__exit = exit; D.addEventListener('fullscreenchange', function fc() { if (!D.fullscreenElement && appEl.classList.contains('d-full-on')) { exit(); D.removeEventListener('fullscreenchange', fc); } });
    } else if (fb.__exit) fb.__exit();
    after();
  }

  /* ---------- HOME ---------- */
  var TY = [['p', 'Personaggi', 'personaggi'], ['h', 'Hub', 'multiverso'], ['m', 'Mantelli', 'arti_mistiche'], ['U', 'Universi e luoghi', 'universi'], ['o', 'Organizzazioni', 'organizzazioni'], ['a', 'Artefatti', 'artefatti'], ['l', 'Luoghi', 'luoghi'], ['P', 'Pianeti', 'luoghi'], ['e', 'Eventi', 'eventi'], ['t', 'Attori', 'attori'], ['O', 'Opere', 'eventi'], ['C', 'Creatori', 'attori'], ['S', 'Specie', 'personaggi']];
  function img(n) { return "url('atlante2/img/" + n + ".webp')"; }
  function astrolabio() {
    var s = sv('svg', { viewBox: '-170 -170 340 340', 'class': 'd-astro', 'aria-hidden': 'true' }), g = sv('g', { 'class': 'spin', fill: 'none', stroke: '#E3C79B' }, s);
    [150, 118, 84, 52].forEach(function (r, i) { sv('circle', { r: r, 'stroke-opacity': .5 - i * .08, 'stroke-dasharray': i % 2 ? '2 7' : '', 'stroke-width': i ? 1 : 1.4 }, g); });
    for (var a = 0; a < 72; a++) { var t = a % 6 === 0, an = a * 5 * Math.PI / 180; sv('line', { x1: Math.cos(an) * (t ? 138 : 144), y1: Math.sin(an) * (t ? 138 : 144), x2: Math.cos(an) * 150, y2: Math.sin(an) * 150, 'stroke-opacity': t ? .7 : .35 }, g); }
    [[0, 150, '#F59A23'], [120, 118, '#6fd0e0'], [230, 84, '#b79cf0'], [300, 118, '#7fbf7f']].forEach(function (o) { var an = o[0] * Math.PI / 180; sv('circle', { cx: Math.cos(an) * o[1], cy: Math.sin(an) * o[1], r: 6, fill: o[2], stroke: 'none' }, g); });
    sv('circle', { r: 11, fill: '#F59A23', stroke: 'none' }, s); return s;
  }
  function renderHome(c) {
    var h = c.h, btn = c.btn; c.frame(); c.body.classList.add('d-on'); c.api.setTitle('TVA Atlas', 'L’Atlante del Multiverso');
    var nU = (c.ORD.U || []).length, cc = countsByClass(c), root = h('div', 'd-home'); c.body.appendChild(root);
    var hero = h('section', 'd-hero'); hero.appendChild(astrolabio());
    var t = h('div'); t.appendChild(h('span', 'd-kick', 'TVA Archives')); t.appendChild(h('h1', '', 'TVA Atlas')); t.appendChild(h('p', 'sub', 'L’Atlante del Multiverso')); t.appendChild(h('p', 'motto', 'Ogni universo. Ogni identità. Ogni connessione.'));
    var find = h('form', 'd-find'); var inp = h('input', '', null, { type: 'search', placeholder: 'Cerca personaggi, universi, artefatti…', 'aria-label': 'Cerca nell’Atlante', enterkeyhint: 'search' }); find.appendChild(inp); find.appendChild(btn('d-btn on', 'Cerca', function () { /* submit */ }, { type: 'submit' }));
    find.addEventListener('submit', function (e) { e.preventDefault(); go({ v: 'search', q: inp.value }); }); t.appendChild(find);
    var st = h('ul', 'd-stats'); [[c.IDX.voci.length, 'voci'], [(c.ORD.p || []).length, 'personaggi'], [nU, 'nodi della mappa']].forEach(function (x) { var li = h('li'); li.appendChild(h('b', '', x[0].toLocaleString('it-IT'))); li.appendChild(D.createTextNode(' ' + x[1])); st.appendChild(li); });
    var gl = h('li'); gl.appendChild(btn('d-btn ghost', 'Come leggere i numeri', function () { go({ v: 'cls' }); }, { style: 'min-height:32px;padding:0 10px;font-size:12px' })); st.appendChild(gl);
    t.appendChild(st); hero.appendChild(t); root.appendChild(hero);
    var wrap = h('div', 'd-wrap'); root.appendChild(wrap);
    var last = null; try { last = JSON.parse(W.localStorage.getItem('tva-a3-last') || 'null'); } catch (e) { last = null; }
    if (last && c.BY[last.id]) { var lw = h('div', 'd-last'); lw.appendChild(btn('d-btn', 'Riprendi: ' + c.BY[last.id].n, function () { c.openId(last.id); })); wrap.appendChild(lw); }
    var por = h('div', 'd-portals');
    [['Osservatorio del Multiverso', nU + ' nodi: ' + cc.P + ' continuità, ' + (cc.D + cc.A + cc.F) + ' universi, ' + cc.R + ' raggruppamenti, ' + cc.L + ' luoghi', 'multiverso', 'mv'], ['TVA Nexus', 'La rete delle relazioni narrative documentate', 'arti_mistiche', 'nx'], ['Percorsi e confronti', 'Da un’identità all’altra, tra universi', 'eventi', 'pc']].forEach(function (x) {
      var b = btn('d-portal', null, function () { go({ v: x[3] }); }, { 'aria-label': x[0] }); b.style.backgroundImage = img(x[2]); var s = h('span'); s.appendChild(h('b', '', x[0])); s.appendChild(h('small', '', x[1])); b.appendChild(s); por.appendChild(b);
    }); wrap.appendChild(por);
    var sec = h('div', 'd-sec'); sec.appendChild(h('h2', '', 'Esplora per categoria')); wrap.appendChild(sec);
    var ar = h('div', 'd-arches'); TY.forEach(function (x) { var n = (c.ORD[x[0]] || []).length; if (!n) return; var b = btn('d-arch', null, function () { go({ v: 'cat', t: x[0], m: vistaPref(), n: 36 }); }, { 'aria-label': x[1] + ', ' + n }); b.style.backgroundImage = img(x[2]); var s = h('span'); s.appendChild(h('b', '', x[1])); s.appendChild(h('small', '', n.toLocaleString('it-IT'))); b.appendChild(s); ar.appendChild(b); }); wrap.appendChild(ar);
    var tl = h('div', 'd-tools'); [['Confronto tra universi', { v: 'cp' }], ['Preferiti e raccolte', { v: 'pf' }], ['Progressione', { v: 'pr' }], ['Ritratti privati', { v: 'rit' }]].forEach(function (x) { tl.appendChild(btn('d-btn', x[0], function () { go(x[1]); })); });
    tl.appendChild(btn('d-btn ghost', 'Interfaccia classica (a70)', function () { setOn(false); A3.render(); })); wrap.appendChild(tl);
  }

  /* ---------- OSSERVATORIO (planetario) ---------- */
  var WH = 1240;
  function ratio() { var w = W.innerWidth; return w >= 1900 ? 1.8 : w >= 980 ? 1.4 : 1; }
  function renderMv(c) {
    var h = c.h; c.frame(); c.body.classList.add('d-on'); c.api.setTitle('Osservatorio del Multiverso', 'TVA Atlas');
    var wrap = h('div', 'd-wrap'); c.body.appendChild(wrap); var app = h('div', 'd-app'); wrap.appendChild(app);
    var us = (c.ORD.U || []).slice(), cc = countsByClass(c), perU = {}, byU = {};
    c.IDX.voci.forEach(function (v) { if (v.u) { perU[v.u] = (perU[v.u] || 0) + 1; (byU[v.u] = byU[v.u] || []).push(v); } });
    var nodes = [], idxCl = {}, AX = ratio(), WX = WH * AX; us.forEach(function (u) { var k = classOf(c, u.i); (idxCl[k] = idxCl[k] || []).push(u); });
    CL.forEach(function (cl, ci) { (idxCl[cl.k] || []).forEach(function (u, i, arr) { var an = cl.r ? (i / arr.length) * 2 * Math.PI + ci * 0.9 : 0, cnt = perU[u.i] || 0; nodes.push({ v: u, k: cl.k, x: WX / 2 + Math.cos(an) * cl.r * 1.1 * AX, y: WH / 2 + Math.sin(an) * cl.r * 1.1, r: cl.r ? 9 + Math.min(20, Math.sqrt(cnt) * 2) : 46, cnt: cnt }); }); });
    var bar = h('div', 'd-bar'); var q = h('input', '', null, { type: 'search', placeholder: 'Cerca un universo o un personaggio…', 'aria-label': 'Cerca nell’Osservatorio' }); bar.appendChild(q); app.appendChild(bar);
    var fl = h('div', 'd-filters'); var vis = {}; CL.forEach(function (cl) { vis[cl.k] = true; });
    app.appendChild(fl);
    var box = h('div', 'd-stagebox'); app.appendChild(box);
    var svg = sv('svg', { 'class': 'd-svg', width: WX, height: WH, viewBox: '0 0 ' + WX + ' ' + WH, role: 'group', 'aria-label': 'Mappa dei nodi del Multiverso' }, null); box.appendChild(svg);
    var defs = sv('defs', {}, svg); CL.forEach(function (cl) { var g = sv('radialGradient', { id: 'dg' + cl.k, cx: '35%', cy: '30%', r: '75%' }, defs); sv('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': .9 }, g); sv('stop', { offset: .25, 'stop-color': cl.col }, g); sv('stop', { offset: 1, 'stop-color': '#0a0705' }, g); });
    CL.forEach(function (cl) { if (cl.r) sv('ellipse', { cx: WX / 2, cy: WH / 2, rx: cl.r * 1.1 * AX, ry: cl.r * 1.1, 'class': 'd-orbit' }, svg); });
    var gN = sv('g', {}, svg), sel = null, hits = null;
    nodes.forEach(function (n) {
      var g = sv('g', { 'class': 'd-sph', tabindex: 0, role: 'button', 'aria-label': n.v.n + ', ' + CLK[n.k].n }, gN); n.g = g;
      sv('circle', { 'class': 's', cx: n.x, cy: n.y, r: n.r, fill: 'url(#dg' + n.k + ')', stroke: CLK[n.k].col, 'stroke-opacity': .6 }, g);
      n.t = sv('text', { 'class': 'd-lbl', x: n.x, y: n.y + n.r + 14 }, g); n.t.textContent = c.uniNome(n.v.i) || n.v.n; n.t.style.display = 'none';
      g.addEventListener('click', function () { select(n); }); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(n); } });
    });
    var insp = h('aside', 'd-insp'); insp.setAttribute('aria-live', 'polite'); app.appendChild(insp);
    var pz = panzoom(box, svg, WX, WH, function (k) { labels(k); });
    controls(c, box, pz, app); box.appendChild(h('div', 'd-hint', 'Trascina per spostare · pizzica o rotella per lo zoom · tocca un nodo'));
    function labels(k) { var fs = Math.max(9, Math.min(22, 13 / Math.max(k, .35))); nodes.forEach(function (n) { var show = vis[n.k] && (n === sel || (hits && hits[n.v.i]) || (!hits && (n.k === 'P' || n.k === 'D' || (n.k === 'A' && k > 0.9) || k > 1.7))); n.t.style.display = show ? '' : 'none'; if (show) n.t.setAttribute('font-size', fs.toFixed(1)); }); }
    function paint() { nodes.forEach(function (n) { n.g.style.display = vis[n.k] ? '' : 'none'; n.g.classList.toggle('d-dim', !!hits && !hits[n.v.i]); }); labels(pz.st.k); }
    CL.forEach(function (cl) { var ch = c.btn('d-chip', null, function () { vis[cl.k] = !vis[cl.k]; ch.setAttribute('aria-pressed', String(vis[cl.k])); paint(); }, { 'aria-pressed': 'true' }); var i = h('i'); i.style.background = cl.col; ch.appendChild(i); ch.appendChild(D.createTextNode(cl.n + ' ')); ch.appendChild(h('b', '', cc[cl.k])); fl.appendChild(ch); });
    function select(n) {
      sel = n; nodes.forEach(function (m) { m.g.querySelector('circle.s').setAttribute('stroke-width', m === n ? 3 : 1); });
      insp.textContent = ''; insp.appendChild(h('span', 'd-kick', CLK[n.k].n)); insp.appendChild(h('h3', '', c.uniNome(n.v.i) || n.v.n));
      var meta = n.cnt.toLocaleString('it-IT') + ' voci collegate' + (c.uniCont(n.v.i) ? ' · ' + c.uniCont(n.v.i) : ''); insp.appendChild(h('p', 'meta', meta));
      if (n.k === 'L') insp.appendChild(h('p', 'd-note', 'Luogo narrativo: appare nella mappa ma non è un universo.')); if (n.k === 'F') insp.appendChild(h('p', 'd-note', 'Documentato da una sola fonte secondaria: mai conteggiato come verificato.'));
      var ac = h('div', 'acts'); ac.appendChild(c.btn('d-btn on', 'Apri il dossier', function () { c.openId(n.v.i); })); ac.appendChild(c.btn('d-btn', 'Confronta', function () { go({ v: 'cp' }); })); insp.appendChild(ac);
      var list = h('div', 'list'); (byU[n.v.i] || []).filter(function (v) { return v.t === 'p'; }).sort(function (a, b) { return (b.a || 0) - (a.a || 0); }).slice(0, 14).forEach(function (v) { list.appendChild(c.tile(v, true)); }); if (list.childNodes.length) { insp.appendChild(h('span', 'd-kick', 'Identità principali')); insp.appendChild(list); }
      labels(pz.st.k);
    }
    q.addEventListener('input', function () {
      var t = nrm(q.value); if (t.length < 2) { hits = null; paint(); return; } hits = {}; var first = null;
      nodes.forEach(function (n) { var ok = nrm(c.uniNome(n.v.i) + ' ' + n.v.n).indexOf(t) >= 0 || (byU[n.v.i] || []).some(function (v) { return v.q && v.q.indexOf(t) >= 0; }); if (ok) { hits[n.v.i] = 1; if (!first) first = n; } });
      paint(); if (first) select(first);
    });
    insp.appendChild(h('span', 'd-kick', 'Osservatorio')); insp.appendChild(h('h3', '', nodes.length + ' nodi della mappa'));
    insp.appendChild(h('p', 'meta', cc.P + ' continuità principale · ' + cc.D + ' diramazioni · ' + cc.A + ' universi autonomi · ' + cc.F + ' da fonte singola · ' + cc.R + ' raggruppamenti editoriali · ' + cc.L + ' luoghi narrativi'));
    var gb = c.btn('d-btn ghost', 'Come leggere i numeri', function () { go({ v: 'cls' }); }); insp.appendChild(gb);
    setTimeout(function () { pz.fit(); paint(); }, 30); W.addEventListener('resize', function r() { if (!box.isConnected) { W.removeEventListener('resize', r); return; } pz.fit(); });
  }

  /* ---------- NEXUS ---------- */
  var GD = null, ADJ = null, TL = { famiglia_genitore: 'Genitorialità', famiglia_fratelli: 'Fratelli', famiglia_coniugi: 'Coniugi', partner: 'Relazione sentimentale', famiglia_discendente: 'Discendenza', alleanza: 'Alleanza', amicizia: 'Amicizia', rivalita: 'Rivalità', mentorato: 'Mentorato', appartenenza: 'Appartenenza', successione: 'Successione', tradimento: 'Tradimento', copia: 'Copia', controparte: 'Controparte multiversale', ispirato_a: 'Ispirazione', correlato: 'Associazione editoriale', stessa_scheda: 'Scheda condivisa', segnaposto: 'Segnaposto' };
  var VL = ['Da verificare', 'Guida classica', 'Fonte consultata'], CLR = { n: 'Relazione narrativa', c: 'Controparte multiversale', e: 'Associazione editoriale (non narrativa)' };
  function tcol(t) { return 'hsl(' + (hashN(t) % 360) + ',62%,62%)'; }
  function loadG(c, cb) {
    if (GD) return cb();
    Promise.all([c.get('data/nexus/g.json'), c.get('data/db/rel.json').catch(function () { return null; })]).then(function (rs) {
      var g = rs[0], x = rs[1]; if (x && x.r) x.r.forEach(function (r) { if (!c.BY[r[0]] || !c.BY[r[1]]) return; var t = x.tipi[r[2]], gi = g.tipi.indexOf(t); if (gi < 0) { g.tipi.push(t); gi = g.tipi.length - 1; } g.r.push([r[0], r[1], gi, r[3], r[4], r[5], r[6]]); });
      ADJ = {}; g.r.forEach(function (r, i) { if (!c.BY[r[0]] || !c.BY[r[1]] || r[3] === 'a') return; (ADJ[r[0]] = ADJ[r[0]] || []).push(i); (ADJ[r[1]] = ADJ[r[1]] || []).push(i); }); GD = g; cb();
    }).catch(function () { c.body.textContent = ''; c.body.appendChild(c.h('div', 'empty', 'Dati di TVA Nexus non disponibili offline.')); });
  }
  function renderNx(c) {
    var h = c.h; c.frame(); c.body.classList.add('d-on'); c.body.appendChild(h('div', 'a3-load', 'Caricamento…')); var st = c.A3();
    loadG(c, function () { if (c.A3() !== st) return; c.frame(); c.body.classList.add('d-on'); draw(c, st); });
  }
  function draw(c, st) {
    var h = c.h, BY = c.BY, G = GD; c.api.setTitle('TVA Nexus', 'La rete delle relazioni');
    if (!st.c || !ADJ[st.c]) { var best = null, bd = -1; Object.keys(ADJ).forEach(function (id) { var d = ADJ[id].length; if (d > bd && BY[id] && BY[id].t === 'p') { bd = d; best = id; } }); st.c = best; }
    var ctr = st.c, showEd = !!st.ed, hidden = st.hid || (st.hid = {}), cap = st.cap || 36;
    var wrap = h('div', 'd-wrap'); c.body.appendChild(wrap); var app = h('div', 'd-app'); wrap.appendChild(app);
    var bar = h('div', 'd-bar'); var qw = h('div', '', null, { style: 'position:relative;flex:1 1 220px;min-width:0' }); var q = h('input', '', null, { type: 'search', placeholder: 'Cerca un personaggio per centrare il Nexus…', 'aria-label': 'Cerca un personaggio', style: 'width:100%;min-height:44px;border-radius:22px;border:1px solid var(--d-line);background:rgba(12,9,6,.85);color:#fff;padding:0 16px;font:14px var(--d-ui)' }); qw.appendChild(q); var sug = h('div', 'd-sug'); sug.hidden = true; qw.appendChild(sug); bar.appendChild(qw);
    var ed = c.btn('d-chip', 'Associazioni editoriali (non narrative)', function () { st.ed = !st.ed; c.frame(); c.body.classList.add('d-on'); draw(c, st); }, { 'aria-pressed': String(showEd) }); bar.appendChild(ed); app.appendChild(bar);
    q.addEventListener('input', function () { var t = nrm(q.value); sug.textContent = ''; if (t.length < 2) { sug.hidden = true; return; } var res = []; for (var i = 0; i < c.IDX.voci.length && res.length < 8; i++) { var v = c.IDX.voci[i]; if ((v.t === 'p' || v.t === 'h' || v.t === 'o') && ADJ[v.i] && v.q.indexOf(t) >= 0) res.push(v); } res.forEach(function (v) { sug.appendChild(c.btn('', v.n + (v.u ? ' · ' + c.uniNome(v.u) : ''), function () { st.c = v.i; st.cap = 36; c.frame(); c.body.classList.add('d-on'); draw(c, st); })); }); sug.hidden = !res.length; });
    /* relazioni del centro */
    var rels = ADJ[ctr] || [], byN = {};
    rels.forEach(function (i) { var r = G.r[i], o = r[0] === ctr ? r[1] : r[0]; if (r[3] === 'e' && !showEd) return; var tp = G.tipi[r[2]]; if (hidden[tp]) return; (byN[o] = byN[o] || []).push(i); });
    var cnt = {}; rels.forEach(function (i) { var r = G.r[i]; if (r[3] === 'e' && !showEd) return; var tp = G.tipi[r[2]]; cnt[tp] = (cnt[tp] || 0) + 1; });
    var fl = h('div', 'd-filters'); Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).forEach(function (tp) { var ch = c.btn('d-chip', null, function () { hidden[tp] = !hidden[tp]; c.frame(); c.body.classList.add('d-on'); draw(c, st); }, { 'aria-pressed': String(!hidden[tp]) }); var i = h('i'); i.style.background = tcol(tp); ch.appendChild(i); ch.appendChild(D.createTextNode((TL[tp] || tp.replace(/_/g, ' ')) + ' ')); ch.appendChild(h('b', '', cnt[tp])); fl.appendChild(ch); }); app.appendChild(fl);
    var order = Object.keys(byN).sort(function (a, b) { return byN[b].length - byN[a].length || (BY[a].n < BY[b].n ? -1 : 1); }), more = order.length - cap; order = order.slice(0, cap);
    var box = h('div', 'd-stagebox'); app.appendChild(box); var AX = ratio(), CW = 1040 * AX, CH = 1040, layer = h('div', 'd-layer'); layer.style.width = CW + 'px'; layer.style.height = CH + 'px'; box.appendChild(layer); var lines = sv('svg', { viewBox: '0 0 ' + CW + ' ' + CH }, null); layer.appendChild(lines);
    var CX = CW / 2, CY = CH / 2, nodeEl = {}, selId = null;
    function place(id, x, y, cls, sz) { var b = c.btn('d-node ' + cls, null, function () { pick(id); }, { 'aria-label': BY[id].n }); b.style.left = x + 'px'; b.style.top = y + 'px'; var as = W.tvaAsset.resolve(BY[id].t, id, { dimensione: sz, contesto: 'nexus', nome: BY[id].n }); b.appendChild(as.el); b.appendChild(h('span', 'n', BY[id].n.length > 26 ? BY[id].n.slice(0, 25) + '…' : BY[id].n)); layer.appendChild(b); nodeEl[id] = b; return b; }
    order.forEach(function (id, i) { var ring = i < 18 ? 0 : 1, n = ring ? Math.min(order.length - 18, 30) : Math.min(order.length, 18), j = ring ? i - 18 : i, an = j / n * 2 * Math.PI - Math.PI / 2 + ring * 0.15, R = ring ? 400 : 235; var x = CX + Math.cos(an) * R * AX, y = CY + Math.sin(an) * R, k = byN[id][0], tp = G.tipi[G.r[k][2]]; var ln = sv('line', { x1: CX, y1: CY, x2: x, y2: y, stroke: tcol(tp), 'class': 'd-edge' + (G.r[k][3] === 'e' ? ' ed' : ''), 'stroke-width': 2 + Math.min(4, byN[id].length - 1) }, lines); ln.dataset.id = id; place(id, x, y, '', 's'); });
    place(ctr, CX, CY, 'ctr', 'l');
    var insp = h('aside', 'd-insp'); insp.setAttribute('aria-live', 'polite'); app.appendChild(insp);
    var pz = panzoom(box, layer, CW, CH); controls(c, box, pz, app); box.appendChild(h('div', 'd-hint', 'Trascina · pizzica per lo zoom · tocca un personaggio per vedere la relazione'));
    function head(id) { var v = BY[id]; insp.textContent = ''; insp.appendChild(h('span', 'd-kick', id === ctr ? 'Centro del Nexus' : 'Relazione con ' + BY[ctr].n)); insp.appendChild(h('h3', '', v.n)); insp.appendChild(h('p', 'meta', (v.u ? c.uniNome(v.u) : '') + (v.a ? ' · ' + v.a + ' apparizioni' : ''))); }
    function pick(id) {
      if (selId && nodeEl[selId]) nodeEl[selId].classList.remove('sel'); selId = id; nodeEl[id].classList.add('sel'); head(id);
      Array.prototype.forEach.call(lines.querySelectorAll('line'), function (l) { l.classList.toggle('sel', l.dataset.id === id); });
      var ac = h('div', 'acts'); ac.appendChild(c.btn('d-btn on', 'Apri il dossier', function () { c.openId(id); })); if (id !== ctr && ADJ[id]) ac.appendChild(c.btn('d-btn', 'Rendi centro', function () { st.c = id; st.cap = 36; c.frame(); c.body.classList.add('d-on'); draw(c, st); })); insp.appendChild(ac);
      if (id !== ctr && byN[id]) { var recs = []; byN[id].forEach(function (i) { var r = G.r[i], tp = G.tipi[r[2]], d = h('div', 'd-rel'); d.appendChild(h('b', '', TL[tp] || tp.replace(/_/g, ' '))); d.appendChild(h('i', '', (CLR[r[3]] || '') + ' · ' + (VL[r[4]] || 'Da verificare'))); if (typeof r[5] === 'string' && r[5]) d.appendChild(h('i', '', r[5])); insp.appendChild(d); if (r[3] !== 'e') recs.push([r[0], r[1], tp, r[3], r[4]]); }); if (recs.length) c.a5(function (m) { if (m.onRelation) m.onRelation(recs); }); }
    }
    head(ctr); insp.appendChild(h('p', 'meta', Object.keys(byN).length + ' collegamenti' + (showEd ? ' (con associazioni editoriali)' : ' narrativi') + (more > 0 ? ' · ne mostro ' + cap : ''))); var a0 = h('div', 'acts'); a0.appendChild(c.btn('d-btn on', 'Apri il dossier', function () { c.openId(ctr); })); if (more > 0) a0.appendChild(c.btn('d-btn', 'Mostra altri', function () { st.cap = cap + 30; c.frame(); c.body.classList.add('d-on'); draw(c, st); })); insp.appendChild(a0);
    insp.appendChild(h('p', 'd-note', 'Le co-apparizioni non sono relazioni e non compaiono qui. Le associazioni editoriali sono nascoste di default e mai presentate come narrative.'));
    setTimeout(function () { pz.fit(); }, 30); W.addEventListener('resize', function r() { if (!box.isConnected) { W.removeEventListener('resize', r); return; } pz.fit(); });
  }

  /* ---------- Guida alle classificazioni (conteggi riconciliati) ---------- */
  function renderCls(c) {
    var h = c.h; c.frame(); c.body.classList.add('d-on'); c.api.setTitle('Come leggere i numeri', 'TVA Atlas');
    var wrap = h('div', 'd-wrap d-guide'); c.body.appendChild(wrap); var cc = countsByClass(c), nU = (c.ORD.U || []).length;
    wrap.appendChild(h('h1', '', 'Come leggere i numeri')); wrap.appendChild(h('p', 'd-note', 'I ' + nU + ' nodi della mappa NON sono tutti universi: sono i nodi che compongono la mappa del Multiverso, di classi diverse. Qui sono contati dai dati realmente caricati.'));
    var tb = h('table', 'd-tab'); var hd = h('tr'); ['Classe', 'Nodi', 'Significato'].forEach(function (x) { hd.appendChild(h('th', '', x)); }); tb.appendChild(hd);
    var mean = { P: 'La continuità cinematografica e televisiva principale.', D: 'Linee alternative o diramate dalla principale.', A: 'Universi con una propria continuità.', F: 'Universi documentati da una sola fonte secondaria: non verificati, nessun XP né completamento.', R: 'Contenitori editoriali (non universi narrativi).', L: 'Luoghi narrativi che compaiono nella mappa: non sono universi.' };
    CL.forEach(function (x) { var r = h('tr'); r.appendChild(h('td', '', x.n)); r.appendChild(h('td', 'n', cc[x.k])); r.appendChild(h('td', '', mean[x.k])); tb.appendChild(r); }); var tot = h('tr'); tot.appendChild(h('td', '', 'Totale nodi della mappa')); tot.appendChild(h('td', 'n', nU)); tot.appendChild(h('td', '', 'Uguale ai 79 ID universo del registro canonico.')); tb.appendChild(tot); wrap.appendChild(tb);
    wrap.appendChild(h('h2', '', 'Perché il registro dice 77'));
    wrap.appendChild(h('p', 'd-note', 'Il conteggio canonico deduplica per identificatore Wikidata: «uni-limbo-otherplace» e «uni-limbo-temporal» condividono l’identificatore di «uni-limbo-kang», quindi il conteggio deduplicato è 79 − 2 = 77. Nell’app restano visibili come nodi distinti. Nessun nodo è stato eliminato o unificato.'));
    wrap.appendChild(h('h2', '', 'Altri conteggi'));
    var t2 = h('table', 'd-tab'); [['Voci dell’Atlante', c.IDX.voci.length], ['Personaggi (schede)', (c.ORD.p || []).length], ['Hub di identità', (c.ORD.h || []).length], ['Mantelli', (c.ORD.m || []).length], ['Artefatti', (c.ORD.a || []).length], ['Organizzazioni', (c.ORD.o || []).length]].forEach(function (x) { var r = h('tr'); r.appendChild(h('td', '', x[0])); r.appendChild(h('td', 'n', Number(x[1]).toLocaleString('it-IT'))); t2.appendChild(r); }); wrap.appendChild(t2);
    wrap.appendChild(h('p', 'd-note', 'Conteggi del registro canonico (python3 tools/db_conteggi.py): 1.976 identità, 171 varianti, 3 hub, 2 mantelli, 22 entità cosmiche. Le varianti e gli universi «da fonte singola» sono dichiarati non verificati. La somma fra categorie del registro e le voci distribuite nell’app può differire: la riconciliazione completa è riportata nel report della Consegna D, senza inventare dati.'));
    wrap.appendChild(c.btn('d-btn on', 'Apri l’Osservatorio', function () { go({ v: 'mv' }); }));
  }

  /* ---------- Dossier: arricchimento additivo (progressione a5 invariata) ---------- */
  var TABS = [['identita', 'Scheda'], ['storia', 'Storia'], ['apparizioni', 'Apparizioni'], ['varianti', 'Varianti'], ['relazioni', 'Relazioni'], ['fonti', 'Fonti']];
  function yearMap() { var m = {}; try { var T = W.tvaIdx && W.tvaIdx.titoli; if (T) Object.keys(T).forEach(function (k) { var t = T[k]; if (t && t.num != null && t.li) { var y = t.li.querySelector('.yr'); if (y) { var n = parseInt(y.textContent.replace(/[^0-9]/g, '').slice(0, 4), 10); if (n) m[+t.num] = n; } } }); } catch (e) { /* ok */ } return m; }
  function enhanceDossier(c, st) {
    var root = c.body.firstChild; if (!root || !root.querySelector || root.dataset.dEnh) return; var jump = root.querySelector('.a3-jump'), secs = root.querySelectorAll('[id^="a3s-"]'); if (!jump || !secs.length) return; root.dataset.dEnh = '1'; c.body.classList.add('d-dos');
    var have = {}; Array.prototype.forEach.call(secs, function (s) { have[s.id.slice(4)] = s; });
    var tabs = c.h('div', 'd-tabs'); tabs.setAttribute('role', 'navigation'); tabs.setAttribute('aria-label', 'Parti del dossier');
    TABS.forEach(function (t) { if (!have[t[0]]) return; var b = c.btn('', t[1], function () { Array.prototype.forEach.call(tabs.children, function (x) { x.classList.remove('on'); }); b.classList.add('on'); c.body.scrollTo({ top: have[t[0]].offsetTop - (jump.offsetHeight || 90) + 4, behavior: 'smooth' }); }); tabs.appendChild(b); }); if (tabs.firstChild) tabs.firstChild.classList.add('on'); jump.insertBefore(tabs, jump.firstChild); jump.classList.add('d-jumped');
    c.dossier(st.id, function (d) {
      if (!d || !root.isConnected) return; var v = c.BY[st.id], notes = [];
      var ap = have.apparizioni; if (ap && d.app && d.app.length) { var ym = yearMap(), now = new Date().getFullYear(), fut = 0, tot = d.app.length; d.app.forEach(function (a) { var y = ym[+a[0]]; if (y && y > now) fut++; }); var cf = c.h('div', 'd-conf'); cf.appendChild(c.h('span', '', (tot - fut) + ' apparizioni confermate')); if (fut) cf.appendChild(c.h('span', 'f', fut + ' titoli futuri (non ancora usciti)')); ap.insertBefore(cf, ap.children[1] || null); }
      if (!(d.sec && d.sec.equipaggiamento && d.sec.equipaggiamento.length) && (v.t === 'p')) notes.push('Equipaggiamento: nessun dato presente nei registri; nulla è stato inventato.');
      if (d.storiche && d.storiche.length && v.t === 'p') notes.push('La «storia editoriale» generale (fumetti) è separata dalla biografia della singola Variante: nella scheda di una Variante cinematografica va letta come contesto, non come sua storia.');
      if (v.t === 'h' && d.membri) { var un = d.membri.filter(function (m) { return !c.BY[m]; }).length; if (un) notes.push(un + ' membro/i dell’hub senza scheda ancora disponibile.'); }
      if (v.s) notes.push('Identità in verifica: dati dell’Atlante classico, nessuna unificazione né attribuzione di varianti.'); if (v.db && !v.sv) notes.push('Voce del database esteso: la verifica è dichiarata nella sezione Fonti.');
      var fd = c.h('details', 'd-fold d-chk'); fd.appendChild(c.h('summary', '', 'Controllo dei dati')); var dv = c.h('div'); fd.appendChild(dv);
      if (notes.length) { var ul = c.h('ul'); notes.forEach(function (n) { ul.appendChild(c.h('li', '', n)); }); dv.appendChild(ul); } else dv.appendChild(c.h('p', 'soft', 'Nessuna incongruenza rilevata dai controlli automatici.'));
      root.appendChild(fd);
    });
  }

  /* ---------- avvolgimento del render + pelle sulle altre viste ---------- */
  var DV = { home: renderHome, mv: renderMv, nx: renderNx, cls: renderCls };
  var origRender = A3.render, origLabel = A3.label;
  A3.render = function () {
    var c = C(), v = c.A3().v;
    if (!on() || !DV[v]) { if (!on()) c.body.classList.remove('d-on'); return origRender.apply(this, arguments); }
    c.body.className = 'a2-scroll a3 d-on'; c.body.textContent = ''; c.body.appendChild(c.h('div', 'a3-load', 'Caricamento…'));
    A3.ensure(function () { var c2 = C(); if (c2.A3().v !== v) return; DV[v](c2); });
  };
  A3.label = function (s) { var a = s.a3 || {}; if (on() && a.v === 'cls') return 'Come leggere i numeri'; return origLabel ? origLabel.call(this, s) : 'TVA Atlas'; };
  function sync() {
    var c = C(), b = c.body; if (!b || !b.classList.contains('a3')) return; var v = c.A3().v;
    if (on()) { if (!b.classList.contains('d-on')) b.classList.add('d-on'); if (v === 'dos' || v === 'hub') { if (v === 'dos') enhanceDossier(c, c.A3()); } else b.classList.remove('d-dos'); }
    else if (v === 'home' && b.querySelector('.a3-hero') && !b.querySelector('.d-switch')) { var s = c.btn('d-btn d-switch', 'Prova la nuova interfaccia', function () { setOn(true); A3.render(); }, { style: 'margin:10px 16px' }); b.insertBefore(s, b.firstChild); }
  }
  try { var mo = new W.MutationObserver(function () { if (mo.t) return; mo.t = W.requestAnimationFrame(function () { mo.t = 0; try { sync(); } catch (e) { /* ok */ } }); }); var tb0 = C().body; mo.observe(tb0, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } catch (e) { /* ok */ }
  A3.d = { on: on, setOn: setOn, classes: CL, countsByClass: function () { return countsByClass(C()); } };
})();
