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
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function go(s) { C().api.nav('a3', { a3: s }); }
  function vistaPref() { try { var x = W.localStorage.getItem('tva-a3-vista'); return x === 'g' || x === 'l' ? x : 'c'; } catch (e) { return 'c'; } }

  /* ---------- classificazione dei nodi della mappa (da dati esistenti, nessuna invenzione) ---------- */
  var CL = [
    { k: 'P', n: 'Continuità principale', col: '#f59a23', r: 0 }, { k: 'D', n: 'Diramazioni e universi alternativi', col: '#6f93d6', r: 150 },
    { k: 'A', n: 'Universi autonomi', col: '#9a7ad8', r: 270 }, { k: 'R', n: 'Raggruppamenti editoriali', col: '#c4a46a', r: 350 },
    { k: 'F', n: 'Universi documentati da fonte singola', col: '#d46a80', r: 440 }, { k: 'L', n: 'Luoghi narrativi (non universi)', col: '#58b8ac', r: 540 }];
  var CLK = {}; CL.forEach(function (c) { CLK[c.k] = c; });
  function classOf(c, id) {
    var m = c.IDX.meta.universi[id], t = m ? m.c || '' : '';
    if (/^Luogo/.test(t)) return 'L'; if (/fonte singola/.test(t)) return 'F'; if (/^Continuit/.test(t)) return 'P'; if (/^Diramazione/.test(t)) return 'D'; if (/^Raggruppamento/.test(t)) return 'R'; return 'A';
  }
  function countsByClass(c) { var o = {}; CL.forEach(function (x) { o[x.k] = 0; }); (c.ORD.U || []).forEach(function (u) { o[classOf(c, u.i)]++; }); return o; }

  /* ---------- pan / zoom / pinch condiviso ---------- */
  function panzoom(box, layer, W0, H0, onZoom) {
    var s = { x: 0, y: 0, k: 1 }, ptr = {}, last = 0, moved = false, lastPinch = 0, api0 = {};
    function apply() { var bw = box.clientWidth || 600, bh = box.clientHeight || 500, mg = .22; s.x = Math.max(bw * mg - W0 * s.k * (1 - mg), Math.min(bw * (1 - mg), s.x)); s.y = Math.max(bh * mg - H0 * s.k * (1 - mg), Math.min(bh * (1 - mg), s.y)); layer.style.transform = 'translate(' + s.x.toFixed(1) + 'px,' + s.y.toFixed(1) + 'px) scale(' + s.k.toFixed(3) + ')'; if (onZoom) onZoom(s.k, s); }
    function fit() { var bw = box.clientWidth || 600, bh = box.clientHeight || 500; s.k = Math.min(bw / W0, bh / H0) * 0.96; api0.k0 = s.k; s.x = (bw - W0 * s.k) / 2; s.y = (bh - H0 * s.k) / 2; apply(); }
    function zoomAt(f, cx, cy) { var k = Math.max(0.15, Math.min(12, s.k * f)); f = k / s.k; s.x = cx - (cx - s.x) * f; s.y = cy - (cy - s.y) * f; s.k = k; apply(); }
    function ctr(f) { zoomAt(f, box.clientWidth / 2, box.clientHeight / 2); }
    box.addEventListener('wheel', function (e) { e.preventDefault(); var r = box.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    box.addEventListener('pointerdown', function (e) { cancelAnimationFrame(fly.r); ptr[e.pointerId] = { x: e.clientX, y: e.clientY }; moved = false; last = Object.keys(ptr).length; lastPinch = 0; });
    W.addEventListener('pointermove', function (e) {
      var p = ptr[e.pointerId]; if (!p) return; var ids = Object.keys(ptr);
      if (ids.length === 1) { var dx = e.clientX - p.x, dy = e.clientY - p.y; if (Math.abs(dx) + Math.abs(dy) > 3) moved = true; if (moved) { s.x += dx; s.y += dy; apply(); } p.x = e.clientX; p.y = e.clientY; }
      else if (ids.length === 2) { p.x = e.clientX; p.y = e.clientY; var a = ptr[ids[0]], b = ptr[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y); moved = true; if (lastPinch) { var r = box.getBoundingClientRect(); zoomAt(d / lastPinch, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); } lastPinch = d; }
    });
    function up(e) { delete ptr[e.pointerId]; lastPinch = 0; }
    W.addEventListener('pointerup', up); W.addEventListener('pointercancel', up);
    box.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    box.addEventListener('dblclick', function (e) { var r = box.getBoundingClientRect(); zoomAt(e.shiftKey ? .6 : 1.7, e.clientX - r.left, e.clientY - r.top); });
    function focus(x, y, k) { var bw = box.clientWidth || 600, bh = box.clientHeight || 500; if (k) s.k = Math.max(0.25, Math.min(8, k)); s.x = bw / 2 - x * s.k; s.y = bh * 0.42 - y * s.k; apply(); }
    function fly(x, y, k, ms) {
      var bw = box.clientWidth || 600, bh = box.clientHeight || 500, k1 = k ? Math.max(.25, Math.min(8, k)) : s.k, tx = bw / 2 - x * k1, ty = bh * .36 - y * k1, k0 = s.k, x0 = s.x, y0 = s.y, t0 = 0, calm = !animOn() || (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
      cancelAnimationFrame(fly.r); if (calm || !ms) { s.k = k1; s.x = tx; s.y = ty; apply(); return; }
      function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / ms), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; s.k = k0 + (k1 - k0) * e; s.x = x0 + (tx - x0) * e; s.y = y0 + (ty - y0) * e; apply(); if (p < 1) fly.r = requestAnimationFrame(step); }
      fly.r = requestAnimationFrame(step);
    }
    return api0 = { fit: fit, ctr: ctr, st: s, apply: apply, zoomAt: zoomAt, focus: focus, fly: fly, k0: 1 };
  }
  function controls(c, box, pz, appEl) {
    var h = c.h, k = h('div', 'd-ctl');
    [['◎', 'Centra sul nodo selezionato', function () { if (c.__sel) pz.fly(c.__sel.x, c.__sel.y, Math.max(pz.st.k, (pz.k0 || 1) * 2.1), 450); }], ['+', 'Ingrandisci', function () { pz.ctr(1.3); }], ['−', 'Riduci', function () { pz.ctr(1 / 1.3); }], ['⌂', 'Inquadra tutto', function () { pz.fit(); }]].forEach(function (x) { k.appendChild(c.btn('', x[0], x[2], { 'aria-label': x[1], title: x[1] })); });
    var fb = c.btn('', '⛶', function () { toggleFull(appEl, fb, pz); }, { 'aria-label': 'Schermo intero', title: 'Schermo intero', 'aria-pressed': 'false' }); k.appendChild(fb);
    box.appendChild(k); return k;
  }
  function toggleFull(appEl, fb, pz) {
    var isOn = appEl.classList.contains('d-full-on');
    function after() { fb.setAttribute('aria-pressed', String(!isOn)); setTimeout(function () { pz.fit(); }, 120); }
    if (!isOn) {
      appEl.classList.add('d-full-on'); D.documentElement.classList.add('tva-d-full'); try { if (appEl.requestFullscreen) appEl.requestFullscreen().catch(function () { /* resta il ripiego CSS */ }); } catch (e) { /* ok */ }
      var esc = function (ev) { if (ev.key === 'Escape') { exit(); } }; var exit = function () { appEl.classList.remove('d-full-on'); D.documentElement.classList.remove('tva-d-full'); fb.setAttribute('aria-pressed', 'false'); D.removeEventListener('keydown', esc); try { if (D.fullscreenElement) D.exitFullscreen(); } catch (e) { /* ok */ } setTimeout(function () { pz.fit(); }, 120); };
      D.addEventListener('keydown', esc); fb.__exit = exit; D.addEventListener('fullscreenchange', function fc() { if (!D.fullscreenElement && appEl.classList.contains('d-full-on')) { exit(); D.removeEventListener('fullscreenchange', fc); } });
    } else if (fb.__exit) fb.__exit();
    after();
  }

  /* ---------- elementi grafici condivisi ---------- */
  var TY = [['p', 'Personaggi', 'personaggi', 'portrait'], ['h', 'Hub', 'multiverso', 'universe'], ['m', 'Mantelli', 'arti_mistiche', 'universe'], ['U', 'Universi e luoghi', 'universi', 'universe'], ['o', 'Organizzazioni', 'organizzazioni', 'org'], ['a', 'Artefatti', 'artefatti', 'artifact'], ['l', 'Luoghi', 'luoghi', 'place'], ['P', 'Pianeti', 'entita_cosmiche', 'universe'], ['e', 'Eventi', 'eventi', 'event'], ['t', 'Attori', 'attori', 'portrait'], ['O', 'Opere', 'cronologie', 'event'], ['C', 'Creatori', 'reliquiario', 'portrait'], ['S', 'Specie', 'specie_civilta', 'universe']];
  function img(n) { return "url('assets/images/tva/" + n + ".webp')"; }
  function ico(path, circle) { var s = sv('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'aria-hidden': 'true' }); if (circle) sv('circle', { cx: 11, cy: 11, r: 7 }, s); sv('path', { d: path }, s); return s; }
  function banner(h, kick, title, sub, im) { var b = h('header', 'd-ban'), bg = h('div', 'bg'); bg.style.backgroundImage = img(im); b.appendChild(bg); b.appendChild(h('span', 'd-kick', kick)); b.appendChild(h('h1', '', title)); b.appendChild(h('p', '', sub)); return b; }
  function ringSvg(cls, n, major, inner) {
    var s = sv('svg', { viewBox: '0 0 1000 1000', 'class': cls, 'aria-hidden': 'true' }), g = sv('g', { stroke: '#ddbb82', fill: 'none' }, s);
    for (var i = 0; i < n; i++) { var a = 2 * Math.PI * i / n - Math.PI / 2, L = i % major === 0 ? 14 : 7; sv('line', { x1: 500 + 486 * Math.cos(a), y1: 500 + 486 * Math.sin(a), x2: 500 + (486 - L) * Math.cos(a), y2: 500 + (486 - L) * Math.sin(a), 'stroke-opacity': i % major === 0 ? .7 : .35 }, g); }
    sv('circle', { cx: 500, cy: 500, r: 486, 'stroke-opacity': .55 }, g); if (inner) sv('circle', { cx: 500, cy: 500, r: 462, 'stroke-opacity': .3 }, g); return s;
  }
  function catEmblem(kind, sz) {
    var s = sv('svg', { width: sz, height: sz, viewBox: '0 0 100 100', 'class': 'emb', 'aria-hidden': 'true', fill: 'none', stroke: '#ddbb82', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    sv('circle', { cx: 50, cy: 50, r: 46 }, s); sv('circle', { cx: 50, cy: 50, r: 41, 'stroke-opacity': .45, 'stroke-width': .8 }, s);
    var P = { universe: 'M36 50a14 14 0 1 0 28 0a14 14 0 1 0 -28 0M22 56q28 -24 56 -12', artifact: 'M50 24L68 36V58L50 76L32 58V36ZM32 36L50 48L68 36M50 48V76', org: 'M32 26H68V54Q68 68 50 78Q32 68 32 54ZM38 44L50 54L62 44M38 34L50 44L62 34', place: 'M30 76V46Q30 26 50 26Q70 26 70 46V76ZM40 76V52Q40 40 50 40Q60 40 60 52V76M26 76H74', event: 'M50 24V76M24 50H76M32 32L68 68M68 32L32 68M42 50a8 8 0 1 0 16 0a8 8 0 1 0 -16 0', portrait: 'M39 40a11 11 0 1 0 22 0a11 11 0 1 0 -22 0M28 74Q30 54 50 54Q70 54 72 74' };
    sv('path', { d: P[kind] || P.universe }, s); return s;
  }

  /* ---------- HOME ---------- */
  function renderHome(c) {
    var h = c.h, btn = c.btn; c.frame(); c.body.classList.add('d-on'); c.api.setTitle('TVA Atlas', 'L’Atlante del Multiverso');
    var nU = (c.ORD.U || []).length, cc = countsByClass(c), root = h('div', 'd-home'); c.body.appendChild(root);
    var hero = h('section', 'd-hero'); var md = h('div', 'd-medal'); md.appendChild(ringSvg('r1', 180, 10, true)); md.appendChild(ringSvg('r2', 90, 10, false)); var im = h('div', 'im'); var pic = D.createElement('img'); pic.src = 'assets/images/tva/home_hero.webp'; pic.alt = ''; pic.decoding = 'async'; im.appendChild(pic); md.appendChild(im); hero.appendChild(md);
    var t = h('div', 'd-txt'); t.appendChild(h('span', 'd-kick', 'TVA Archives')); t.appendChild(h('h1', '', 'TVA Atlas')); t.appendChild(h('p', 'sub', 'L’Atlante del Multiverso')); t.appendChild(h('p', 'motto', 'Ogni universo. Ogni identità. Ogni connessione.'));
    var st = h('ul', 'd-stats'); [[(c.ORD.p || []).length, 'personaggi'], [nU, 'nodi della mappa'], [c.IDX.voci.length, 'voci in archivio']].forEach(function (x) { var li = h('li'); li.appendChild(h('b', '', fmt(x[0]))); li.appendChild(h('span', '', x[1])); st.appendChild(li); });
    t.appendChild(st);
    var find = h('form', 'd-find'); find.appendChild(ico('M20 20l-3.5-3.5', true)); var inp = h('input', '', null, { type: 'search', placeholder: 'Cerca personaggi, universi, luoghi…', 'aria-label': 'Cerca nell’Atlante', enterkeyhint: 'search' }); find.appendChild(inp);
    find.addEventListener('submit', function (e) { e.preventDefault(); go({ v: 'search', q: inp.value }); }); t.appendChild(find);
    hero.appendChild(t); root.appendChild(hero);
    var wrap = h('div', 'd-wrap d-h3'); root.appendChild(wrap);
    var last = null; try { last = JSON.parse(W.localStorage.getItem('tva-a3-last') || 'null'); } catch (e) { last = null; }
    if (last && c.BY[last.id]) { var lw = h('div', 'd-last'); lw.appendChild(btn('d-btn', 'Riprendi: ' + c.BY[last.id].n, function () { c.openId(last.id); })); wrap.appendChild(lw); }
    function sec(title, act) { var s = h('div', 'd-sec'); s.appendChild(h('h2', '', title)); s.appendChild(h('div', 'rule')); if (act) s.appendChild(act); wrap.appendChild(s); }
    function portal(x, cls) {
      var b = btn('d-portal' + (cls ? ' ' + cls : ''), null, function () { if (TABROOT[x[3].v]) tabTo(x[3]); else go(x[3]); }, { 'aria-label': x[0] });
      if (cls === 'big') { var k = h('div', 'bgk'); k.style.backgroundImage = img(x[2]); b.appendChild(k); } else b.style.backgroundImage = img(x[2]);
      var tx = h('span'); tx.appendChild(h('b', '', x[0])); tx.appendChild(h('small', '', x[1])); b.appendChild(tx); if (x[4]) b.appendChild(h('em', '', x[4])); return b;
    }
    var por = h('div', 'd-p3'); wrap.appendChild(por);
    por.appendChild(portal(['Osservatorio del Multiverso', nU + ' nodi: ' + cc.P + ' continuità, ' + (cc.D + cc.A + cc.F) + ' universi, ' + cc.R + ' raggruppamenti, ' + cc.L + ' luoghi', 'multiverso', { v: 'mv' }, 'Planetario vivo'], 'big'));
    var duo = h('div', 'd-duo'); por.appendChild(duo);
    duo.appendChild(portal(['TVA Nexus', 'Relazioni narrative', 'relazioni', { v: 'nx' }])); duo.appendChild(portal(['Percorsi', 'Da un’identità all’altra', 'cronologie', { v: 'pc' }]));
    var qk = h('div', 'd-quick'); por.appendChild(qk);
    [['Preferiti e raccolte', 'pf', 'M6 3h12v18l-6-4-6 4z'], ['Progressione', 'pr', 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z']].forEach(function (x) {
      var b = btn('d-q', null, function () { tabTo({ v: x[1] }); }, { 'aria-label': x[0] }); b.appendChild(ico(x[2])); b.appendChild(h('b', '', x[0])); qk.appendChild(b);
    });
    var allB = btn('d-btn ghost d-sm', 'Esplora tutto', function () { tabTo({ v: 'cat0' }); }); sec('Categorie', allB);
    var ar = h('div', 'd-arches d-prev'); TY.filter(function (x) { return (c.ORD[x[0]] || []).length; }).slice(0, 6).forEach(function (x) { var n = (c.ORD[x[0]] || []).length; var b = btn('d-arch', null, function () { go({ v: 'cat', t: x[0], m: vistaPref(), n: 36 }); }, { 'aria-label': x[1] + ', ' + n }); b.style.backgroundImage = img(x[2]); b.appendChild(catEmblem(x[3], 34)); var s2 = h('span', 't'); s2.appendChild(h('b', '', x[1])); s2.appendChild(h('small', '', fmt(n) + ' voci')); b.appendChild(s2); ar.appendChild(b); }); wrap.appendChild(ar);
    var top = (c.IDX.voci || []).filter(function (v) { return v.t === 'p' && v.a; }).sort(function (a, b) { return b.a - a.a; }).slice(0, 10);
    if (top.length) { sec('Dossier in evidenza'); var ft = h('div', 'd-feat d-car'); top.forEach(function (v) { var b = btn('d-fc', null, function () { c.openId(v.i); }, { 'aria-label': 'Apri il dossier di ' + v.n }); b.appendChild(W.tvaAsset.resolve('p', v.i, { dimensione: 'l', contesto: 'atlas', nome: v.n }).el); b.appendChild(h('b', '', v.n.length > 24 ? v.n.slice(0, 23) + '…' : v.n)); b.appendChild(h('small', '', (v.u ? c.uniNome(v.u) + ' · ' : '') + v.a + ' apparizioni')); ft.appendChild(b); }); wrap.appendChild(ft); }
    /* D4: funzioni tecniche secondarie nel menu Impostazioni (non più in coda alla Home) */
    var sb = btn('d-setbtn', null, null, { 'aria-label': 'Impostazioni dell’Atlante', 'aria-haspopup': 'true', 'aria-expanded': 'false' }); sb.appendChild(ico('M12 15a3 3 0 100-6 3 3 0 000 6zM19 12l2-1-1-3-2 .5a7 7 0 00-1.6-1L16 5h-3l-.4 2.5a7 7 0 00-1.6 1L9 8l-1 3 2 1a7 7 0 000 2l-2 1 1 3 2-.5a7 7 0 001.6 1L13 21h3l.4-2.5a7 7 0 001.6-1l2 .5 1-3-2-1z')); sb.appendChild(D.createTextNode('Impostazioni'));
    var sm = h('div', 'd-setm'); sm.hidden = true; sm.setAttribute('role', 'menu');
    function sitem(t, d, fn) { var b2 = btn('d-sit', null, function () { sm.hidden = true; sb.setAttribute('aria-expanded', 'false'); fn(); }, { role: 'menuitem' }); b2.appendChild(h('b', '', t)); b2.appendChild(h('small', '', d)); sm.appendChild(b2); }
    sitem('Confronto tra universi', 'Metti a confronto due universi', function () { go({ v: 'cp' }); });
    sitem('Ritratti privati', 'Importa e gestisci i ritratti locali', function () { go({ v: 'rit' }); });
    sitem('Come leggere i numeri', 'Conteggi, classificazioni e fonti', function () { go({ v: 'cls' }); });
    sitem('Animazioni: ' + (animOn() ? 'attive' : 'ridotte'), 'Preferenza locale della mappa', function () { try { W.localStorage.setItem('tva-atlante-d-anim', animOn() ? 'off' : 'on'); } catch (e) { /* ok */ } A3.render(); });
    /* AT1.2: l'Atlante è uno solo; le funzioni esclusive della versione precedente restano raggiungibili da qui, senza passaggi intermedi */
    sitem('Archivi tematici', 'Poteri, Reliquiario, Attori, Eventi', function () { var a = c.api; if (a && a.nav) a.nav('catalogo'); });
    sitem('Cronologie', 'Esplora nel tempo e universi paralleli', function () { var a = c.api; if (a && a.nav) a.nav('cronologie'); });
    sb.addEventListener('click', function () { var o = sm.hidden; sm.hidden = !o; sb.setAttribute('aria-expanded', String(o)); });
    D.addEventListener('keydown', function kd(e) { if (!sb.isConnected) { D.removeEventListener('keydown', kd); return; } if (e.key === 'Escape' && !sm.hidden) { sm.hidden = true; sb.setAttribute('aria-expanded', 'false'); sb.focus(); } });
    var sw = h('div', 'd-setwrap'); sw.appendChild(sb); sw.appendChild(sm); root.insertBefore(sw, root.firstChild);
  }

  /* ---------- D3: navigazione interna, segmenti, schede reali, Catalogo ---------- */
  var TABROOT = { home: 1, mv: 1, cat0: 1, pf: 1, pr: 1 };
  var NAVMAP = { home: 'home', mv: 'mv', nx: 'mv', pc: 'mv', cp: 'mv', cls: 'mv', cat0: 'cat', cat: 'cat', search: 'cat', dos: 'cat', hub: 'cat', dbx: 'cat', rit: 'pf', pf: 'pf', pr: 'pr' };
  var NAVI = [['home', 'Home', { v: 'home' }, 'M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z'], ['mv', 'Osservatorio', { v: 'mv' }, 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'], ['cat', 'Catalogo', { v: 'cat0' }, 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'], ['pf', 'Raccolte', { v: 'pf' }, 'M6 3h12v18l-6-4-6 4z'], ['pr', 'Progressione', { v: 'pr' }, 'M5 20V10M12 20V4M19 20v-7']];
  function tabTo(st) {
    var c = C(), cur = c.A3().v; if (TABROOT[cur] && cur !== st.v) { c.api.ST.a3 = st; c.api.draw(); c.api.setScroll(0); return; }
    if (cur === st.v && TABROOT[cur]) { c.api.setScroll(0); return; } go(st);
  }
  function swap(st) { var c = C(); c.api.ST.a3 = st; c.api.draw(); c.api.setScroll(0); }
  function ensureNav(c) {
    var root = c.body && c.body.parentNode; if (!root || !root.classList) return; var nav = null, i;
    if (!on()) { for (i = root.children.length - 1; i >= 0; i--) if (root.children[i].classList.contains('d-nav')) root.removeChild(root.children[i]); root.classList.remove('d-navon'); return; }
    for (i = 0; i < root.children.length; i++) if (root.children[i].classList.contains('d-nav')) nav = root.children[i];
    if (!nav) {
      nav = c.h('nav', 'd-nav'); nav.setAttribute('aria-label', 'Navigazione dell’Atlante');
      NAVI.forEach(function (x) { var b = c.btn('', null, function () { tabTo(x[2]); }, { 'aria-label': x[1] }); b.dataset.k = x[0]; var s2 = sv('svg', { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }); sv('path', { d: x[3] }, s2); b.appendChild(s2); b.appendChild(c.h('span', '', x[1])); nav.appendChild(b); });
      root.appendChild(nav);
    }
    var v = c.A3().v, act = NAVMAP[v] || 'home'; Array.prototype.forEach.call(nav.children, function (b) { var o = b.dataset.k === act; b.classList.toggle('on', o); if (o) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    root.classList.toggle('d-navon', on() && c.body.classList.contains('a3'));
  }
  function segBar(c, act) {
    var sg = c.h('div', 'd-seg'); sg.setAttribute('role', 'navigation'); sg.setAttribute('aria-label', 'Strumenti del Multiverso');
    [['mv', 'Mappa', { v: 'mv' }], ['nx', 'Nexus', { v: 'nx' }], ['pc', 'Percorsi', { v: 'pc' }], ['cp', 'Confronto', { v: 'cp' }]].forEach(function (x) { var b = c.btn(x[0] === act ? 'on' : '', x[1], function () { if (x[0] !== act) swap(x[2]); }); if (x[0] === act) b.setAttribute('aria-current', 'page'); sg.appendChild(b); });
    return sg;
  }
  /* schede reali: un solo pannello visibile alla volta ([data-pane]); i pannelli vuoti non compaiono. Nessuna regola di progressione è toccata. */
  function paneTabs(c, root, defs, opt) {
    var tabs = c.h('div', 'd-tabs'), cur = null, api = { el: tabs }; tabs.setAttribute('role', 'tablist');
    function panes() { return Array.prototype.slice.call(root.querySelectorAll('[data-pane]')); }
    function present() { var pn = panes(); return defs.filter(function (d) { return pn.some(function (e) { return e.dataset.pane === d[0] && !e.classList.contains('d-isempty'); }); }); }
    function set(key, user) {
      var pr = present(); if (!pr.some(function (d) { return d[0] === key; })) key = pr.length ? pr[0][0] : key; cur = key;
      panes().forEach(function (e) { e.classList.toggle('d-poff', e.dataset.pane !== key || e.classList.contains('d-isempty')); });
      Array.prototype.forEach.call(tabs.children, function (b) { var o = b.dataset.k === key; b.classList.toggle('on', o); b.setAttribute('aria-selected', String(o)); b.tabIndex = o ? 0 : -1; if (o && user && b.scrollIntoView) { try { b.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { /* ok */ } } });
      if (opt && opt.after) opt.after(key, user);
    }
    function build() {
      var pr = present(); tabs.textContent = '';
      pr.forEach(function (d) { var b = c.btn('', d[1], function () { set(d[0], true); }, { role: 'tab' }); b.dataset.k = d[0]; b.addEventListener('keydown', function (e) { var k = e.key; if (k !== 'ArrowRight' && k !== 'ArrowLeft') return; var ix = pr.map(function (x) { return x[0]; }).indexOf(cur), nx = pr[(ix + (k === 'ArrowRight' ? 1 : pr.length - 1)) % pr.length]; if (nx) { set(nx[0], true); var nb = tabs.querySelector('[data-k="' + nx[0] + '"]'); if (nb) nb.focus(); } }); tabs.appendChild(b); });
      set(cur || (pr[0] && pr[0][0]));
    }
    api.build = build; api.set = set; api.cur = function () { return cur; }; return api;
  }

  /* ---------- Catalogo (ambiente di esplorazione): categorie illustrate, ricerca, per universo ---------- */
  function renderCat0(c) {
    var h = c.h, btn = c.btn; c.frame(); c.body.classList.add('d-on'); c.api.setTitle('Catalogo', 'TVA Atlas');
    var wrap = h('div', 'd-wrap d-c0'); c.body.appendChild(wrap);
    var top = h('div', 'd-c0top'); top.appendChild(h('span', 'd-kick', 'TVA Atlas')); top.appendChild(h('h1', '', 'Catalogo'));
    var cats = TY.filter(function (x) { return (c.ORD[x[0]] || []).length; });
    top.appendChild(h('p', '', fmt(c.IDX.voci.length) + ' voci in ' + cats.length + ' categorie. Scegli una categoria, un universo o cerca per nome.'));
    var find = h('form', 'd-find'); find.appendChild(ico('M20 20l-3.5-3.5', true)); var inp = h('input', '', null, { type: 'search', placeholder: 'Cerca in tutto l’archivio…', 'aria-label': 'Cerca nel catalogo', enterkeyhint: 'search' }); find.appendChild(inp);
    find.addEventListener('submit', function (e) { e.preventDefault(); go({ v: 'search', q: inp.value }); }); top.appendChild(find); wrap.appendChild(top);
    function sec(t, note) { var s2 = h('div', 'd-sec'); s2.appendChild(h('h2', '', t)); s2.appendChild(h('div', 'rule')); if (note) s2.appendChild(h('small', '', note)); wrap.appendChild(s2); }
    sec('Categorie', fmt(cats.length) + ' categorie');
    var ar = h('div', 'd-arches'); cats.forEach(function (x) { var n = (c.ORD[x[0]] || []).length, b = btn('d-arch', null, function () { go({ v: 'cat', t: x[0], m: vistaPref(), n: 36 }); }, { 'aria-label': x[1] + ', ' + n }); b.style.backgroundImage = img(x[2]); b.appendChild(catEmblem(x[3], 34)); var s2 = h('span', 't'); s2.appendChild(h('b', '', x[1])); s2.appendChild(h('small', '', fmt(n) + ' voci')); b.appendChild(s2); ar.appendChild(b); }); wrap.appendChild(ar);
    var us = {}; (c.ORD.p || []).forEach(function (v) { if (v.u) us[v.u] = (us[v.u] || 0) + 1; });
    var ul = Object.keys(us).sort(function (a, b) { return us[b] - us[a]; }).slice(0, 16);
    if (ul.length) { sec('Per universo', 'personaggi per universo'); var cl = h('div', 'd-uchips'); ul.forEach(function (u) { var b = btn('d-chip', null, function () { go({ v: 'cat', t: 'p', m: vistaPref(), n: 36, u: u }); }); var i = h('i'); i.style.background = CLK[classOf(c, u)].col; b.appendChild(i); b.appendChild(D.createTextNode(c.uniNome(u) + ' ')); b.appendChild(h('b', '', us[u])); cl.appendChild(b); }); wrap.appendChild(cl); }
    sec('Strumenti');
    var tl = h('div', 'd-tools'); tl.appendChild(btn('d-btn ghost d-sm', 'Personaggi senza ritratto', function () { go({ v: 'cat', t: 'p', m: vistaPref(), n: 36, r: 'no' }); })); tl.appendChild(btn('d-btn ghost d-sm', 'Mappa degli universi', function () { tabTo({ v: 'mv' }); })); tl.appendChild(btn('d-btn ghost d-sm', 'Ritratti privati', function () { go({ v: 'rit' }); })); wrap.appendChild(tl);
  }

  /* ---------- D2: bottom sheet mobile, preferenza animazioni, classi di contesto ---------- */
  function animOn() { try { return W.localStorage.getItem('tva-atlante-d-anim') !== 'off'; } catch (e) { return true; } }
  function showSheet(insp) {
    if (!insp.dataset.s || insp.dataset.s === 'hide' || insp.dataset.s === 'min') insp.dataset.s = 'half';
  }
  function grip(insp) {
    /* D4.2: toolbar sempre visibile e contenuto con scroll nativo indipendente. */
    if (!insp.dataset.s || insp.dataset.s === 'min') insp.dataset.s = 'half';
    var body = D.createElement('div'); body.className = 'd-sheet-body';
    while (insp.firstChild) body.appendChild(insp.firstChild);
    var bar = D.createElement('div'); bar.className = 'd-sheet-head';
    var g = D.createElement('button'); g.type = 'button'; g.className = 'd-grip';
    var txt = D.createElement('span'); g.appendChild(D.createElement('i')); g.appendChild(txt);
    var x = D.createElement('button'); x.type = 'button'; x.className = 'd-x'; x.textContent = '×'; x.setAttribute('aria-label', 'Chiudi il pannello dei dettagli');
    function update() { var full = insp.dataset.s === 'full'; txt.textContent = full ? 'Riduci' : 'Espandi'; g.setAttribute('aria-label', full ? 'Riduci il pannello dei dettagli' : 'Espandi il pannello dei dettagli'); g.setAttribute('aria-expanded', String(full)); }
    g.addEventListener('click', function () { insp.dataset.s = insp.dataset.s === 'full' ? 'half' : 'full'; update(); });
    x.addEventListener('click', function () { insp.dataset.s = 'hide'; body.scrollTop = 0; update(); });
    bar.appendChild(g); bar.appendChild(x); insp.appendChild(bar); insp.appendChild(body); update();
  }
  function ctxClasses() {
    var html = D.documentElement; html.classList.toggle('tva-d2', on());
    var tg = D.getElementById('atlas2Toggle'); function f() { html.classList.toggle('tva-atl-open', !!(tg && tg.checked && on())); }
    f(); if (tg && !tg.__d2) { tg.__d2 = 1; tg.addEventListener('change', f); }
  }

  /* ---------- pianeti procedurali originali (funzione illustrativa: nessuna rappresentazione ufficiale degli universi) ---------- */
  function mixHex(a, b, t) { var p = function (x) { return [parseInt(x.slice(1, 3), 16), parseInt(x.slice(3, 5), 16), parseInt(x.slice(5, 7), 16)]; }, A = p(a), B = p(b); return '#' + A.map(function (v, i) { var q = Math.round(v + (B[i] - v) * t); return (q < 16 ? '0' : '') + q.toString(16); }).join(''); }
  function planetDefs(defs) {
    CL.forEach(function (cl) {
      [0, 1, 2].forEach(function (v) {
        var base = v === 1 ? mixHex(cl.col, '#ffffff', .22) : v === 2 ? mixHex(cl.col, '#000000', .28) : cl.col;
        var g = sv('radialGradient', { id: 'dg' + cl.k + v, cx: '34%', cy: '28%', r: '85%' }, defs);
        sv('stop', { offset: 0, 'stop-color': mixHex(base, '#ffffff', .55) }, g); sv('stop', { offset: .35, 'stop-color': base }, g); sv('stop', { offset: .8, 'stop-color': mixHex(base, '#000000', .62) }, g); sv('stop', { offset: 1, 'stop-color': '#050508' }, g);
      });
      var gl = sv('radialGradient', { id: 'dgl' + cl.k }, defs); sv('stop', { offset: .55, 'stop-color': cl.col, 'stop-opacity': .35 }, gl); sv('stop', { offset: 1, 'stop-color': cl.col, 'stop-opacity': 0 }, gl);
    });
    var tm = sv('radialGradient', { id: 'dterm', cx: '32%', cy: '28%', r: '78%' }, defs); sv('stop', { offset: .55, 'stop-color': '#000', 'stop-opacity': 0 }, tm); sv('stop', { offset: 1, 'stop-color': '#000', 'stop-opacity': .62 }, tm);
    var sp = sv('radialGradient', { id: 'dspec' }, defs); sv('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': .75 }, sp); sv('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0 }, sp);
  }
  function drawPlanet(g, n, idx, defs) {
    var h = hashN(n.v.i), rr = function (m) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; return (h >>> 8) % m / m; }, k = n.k, v = h % 3, r = n.r;
    if (k === 'P' || n.sel0) sv('circle', { 'class': 'halo', cx: n.x, cy: n.y, r: r * 2.1, fill: 'url(#dgl' + k + ')' }, g);
    if (k === 'R') sv('ellipse', { cx: n.x, cy: n.y, rx: r * 1.65, ry: r * .42, fill: 'none', stroke: CLK.R.col, 'stroke-opacity': .55, 'stroke-width': Math.max(1, r * .14), transform: 'rotate(-18 ' + n.x + ' ' + n.y + ')' }, g);
    var cid = 'dcp' + idx, cp = sv('clipPath', { id: cid }, defs); sv('circle', { cx: n.x, cy: n.y, r: r }, cp);
    sv('circle', { 'class': 'ring', cx: n.x, cy: n.y, r: r + 5 }, g);
    sv('circle', { 'class': 's', cx: n.x, cy: n.y, r: r, fill: 'url(#dg' + k + (k === 'P' ? 0 : v) + ')', stroke: CLK[k].col, 'stroke-opacity': .55, 'stroke-width': .8 }, g);
    var tx = sv('g', { 'clip-path': 'url(#' + cid + ')', 'class': 'tex' }, g), i, nb = k === 'L' ? 0 : 2 + Math.floor(rr(3));
    for (i = 0; i < nb; i++) { var oy = (rr(100) - .5) * r * 1.5, cvv = (rr(100) - .5) * r * .7; sv('path', { d: 'M' + (n.x - r) + ' ' + (n.y + oy) + ' Q' + n.x + ' ' + (n.y + oy + cvv) + ' ' + (n.x + r) + ' ' + (n.y + oy), fill: 'none', stroke: rr(2) > .5 ? '#ffffff' : '#000000', 'stroke-opacity': .14 + rr(100) * .12, 'stroke-width': r * (.12 + rr(100) * .18) }, tx); }
    if (k === 'L') for (i = 0; i < 4; i++) sv('circle', { cx: n.x + (rr(100) - .5) * r, cy: n.y + (rr(100) - .5) * r, r: r * (.1 + rr(100) * .16), fill: '#000', 'fill-opacity': .22, stroke: '#fff', 'stroke-opacity': .12 }, tx);
    if (k === 'D' || k === 'F') for (i = 0; i < 3; i++) sv('ellipse', { cx: n.x + (rr(100) - .5) * r * 1.2, cy: n.y + (rr(100) - .5) * r * 1.2, rx: r * (.2 + rr(100) * .3), ry: r * (.1 + rr(100) * .15), fill: '#fff', 'fill-opacity': .1 }, tx);
    /* D4: differenziazione procedurale per universo (solo illustrativa): tinta, continenti/nubi, calotte, luna, anelli — da hash dell'ID, mai da dati di canone */
    var TN = ['#ff9a5c', '#5cc8ff', '#b78aff', '#7be39a', '#ffd25c', '#ff6f8f'], tn = TN[Math.floor(rr(6))];
    if (k !== 'P') sv('circle', { cx: n.x, cy: n.y, r: r, fill: tn, 'fill-opacity': .13 + rr(100) * .1, 'clip-path': 'url(#' + cid + ')', 'pointer-events': 'none' }, g);
    var ft = sv('g', { 'clip-path': 'url(#' + cid + ')', 'class': 'tex', 'pointer-events': 'none' }, g), kind = Math.floor(rr(4));
    if (kind === 0 && k !== 'L') for (i = 0; i < 4; i++) sv('ellipse', { cx: n.x + (rr(100) - .5) * r * 1.3, cy: n.y + (rr(100) - .5) * r * 1.1, rx: r * (.18 + rr(100) * .3), ry: r * (.1 + rr(100) * .2), fill: '#0b2a1a', 'fill-opacity': .32, transform: 'rotate(' + Math.round(rr(180)) + ' ' + n.x + ' ' + n.y + ')' }, ft);
    if (kind === 1) { sv('ellipse', { cx: n.x, cy: n.y - r * .95, rx: r * .62, ry: r * .28, fill: '#fff', 'fill-opacity': .38 }, ft); sv('ellipse', { cx: n.x, cy: n.y + r * .98, rx: r * .5, ry: r * .22, fill: '#fff', 'fill-opacity': .26 }, ft); }
    if (kind === 2) for (i = 0; i < 3; i++) sv('path', { d: 'M' + (n.x - r * .8) + ' ' + (n.y + (rr(100) - .5) * r) + ' q' + (r * .4) + ' ' + (-r * .25) + ' ' + (r * .8) + ' 0 t' + (r * .8) + ' 0', fill: 'none', stroke: '#fff', 'stroke-opacity': .3, 'stroke-width': Math.max(.8, r * .08), 'stroke-linecap': 'round' }, ft);
    if (kind === 3 && k !== 'L') sv('circle', { cx: n.x + (rr(100) - .5) * r * .8, cy: n.y + (rr(100) - .5) * r * .6, r: r * .2, fill: tn, 'fill-opacity': .55, stroke: '#fff', 'stroke-opacity': .25, 'stroke-width': .6 }, ft);
    if (k !== 'P' && rr(100) > .62) sv('circle', { cx: n.x + r * (1.35 + rr(100) * .3), cy: n.y - r * (.55 + rr(100) * .5), r: Math.max(2, r * .2), fill: '#c9c4b8', 'fill-opacity': .85, stroke: '#000', 'stroke-opacity': .4, 'stroke-width': .5, 'class': 'moon', 'pointer-events': 'none' }, g);
    if (k === 'A' && v === 0 && rr(100) > .5) sv('ellipse', { cx: n.x, cy: n.y, rx: r * 1.5, ry: r * .34, fill: 'none', stroke: tn, 'stroke-opacity': .5, 'stroke-width': Math.max(1, r * .1), transform: 'rotate(' + Math.round(-30 + rr(60)) + ' ' + n.x + ' ' + n.y + ')', 'class': 'moon' }, g);
    sv('circle', { cx: n.x, cy: n.y, r: r, fill: 'url(#dterm)', 'pointer-events': 'none' }, g);
    sv('ellipse', { cx: n.x - r * .34, cy: n.y - r * .4, rx: r * .3, ry: r * .2, fill: 'url(#dspec)', 'pointer-events': 'none' }, g);
    sv('circle', { 'class': 'atm', cx: n.x, cy: n.y, r: r + 1.3, stroke: CLK[k].col, 'stroke-opacity': .3, 'stroke-width': 2.4, 'pointer-events': 'none' }, g);
    if (v === 2 && k !== 'L') sv('ellipse', { cx: n.x + r * .2, cy: n.y + r * .24, rx: r * .27, ry: r * .13, fill: '#fff', 'fill-opacity': .13, transform: 'rotate(-14 ' + n.x + ' ' + n.y + ')', 'clip-path': 'url(#' + cid + ')' }, g);
  }

  /* ---------- OSSERVATORIO (planetario) ---------- */
  function cpairs(c) { var m = {}; if (!GD) return m; GD.r.forEach(function (r) { if (r[3] !== 'c' || r[4] < 1) return; var a = c.BY[r[0]], b = c.BY[r[1]]; if (!a || !b || !a.u || !b.u || a.u === b.u) return; var k = a.u < b.u ? a.u + '|' + b.u : b.u + '|' + a.u; m[k] = (m[k] || 0) + 1; }); return m; }
  function renderMv(c) {
    var h = c.h; c.frame(); c.body.classList.add('d-on'); c.api.setTitle('Osservatorio del Multiverso', 'TVA Atlas');
    var us = (c.ORD.U || []).slice(), cc = countsByClass(c), perU = {}, byU = {};
    c.IDX.voci.forEach(function (v) { if (v.u) { perU[v.u] = (perU[v.u] || 0) + 1; (byU[v.u] = byU[v.u] || []).push(v); } });
    var wrap = h('div', 'd-wrap'); c.body.appendChild(wrap);
    c.body.classList.add('d-fill'); wrap.appendChild(segBar(c, 'mv'));
    var app = h('div', 'd-app'); wrap.appendChild(app);
    var bar = h('div', 'd-bar'), sr = h('div', 'sr'); sr.appendChild(ico('M20 20l-3.5-3.5', true)); var q = h('input', '', null, { type: 'search', placeholder: (W.innerWidth < 560 ? 'Cerca nella mappa…' : 'Cerca un universo, un luogo o un personaggio…'), 'aria-label': 'Cerca nell’Osservatorio' }); sr.appendChild(q); bar.appendChild(sr);
    var fl = h('div', 'd-filters'); var vis = {}; CL.forEach(function (cl) { vis[cl.k] = true; });
    var box = h('div', 'd-stagebox'); app.appendChild(box); var bgm = h('div', 'bgm'); bgm.style.backgroundImage = img('universi'); box.appendChild(bgm);
    var sky = h('div', 'd-sky'), neb = h('div', 'd-neb'); box.appendChild(neb); box.appendChild(sky);
    (function () { var ss = sv('svg', { viewBox: '0 0 400 400', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' }, sky), hs = 11; for (var si = 0; si < 150; si++) { hs = (Math.imul(hs, 1103515245) + 12345) >>> 0; sv('circle', { cx: (hs >>> 8) % 400, cy: (hs >>> 3) % 400, r: si % 13 === 0 ? 1.5 : si % 4 ? .5 : .85, 'class': si % 9 === 0 ? 'tw' : '', 'fill-opacity': .3 + (hs % 6) / 10 }, ss); } })();
    var calmM = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
    function par(s2) { if (calmM) return; sky.style.transform = 'translate3d(' + (s2.x * .05).toFixed(1) + 'px,' + (s2.y * .05).toFixed(1) + 'px,0)'; neb.style.transform = 'translate3d(' + (s2.x * .025).toFixed(1) + 'px,' + (s2.y * .025).toFixed(1) + 'px,0)'; }
    bar.classList.add('d-tb'); var fbt = c.btn('d-fb', null, function () { var o = fp.hidden; fp.hidden = !o; fbt.setAttribute('aria-expanded', String(o)); }, { 'aria-label': 'Filtri e opzioni', 'aria-expanded': 'false' }); fbt.appendChild(ico('M3 5h18M6 12h12M10 19h4')); bar.appendChild(fbt);
    var fp = h('div', 'd-fpanel'); fp.hidden = true; fp.appendChild(fl); box.appendChild(bar); box.appendChild(fp);
    [bar, fp].forEach(function (e) { ['pointerdown', 'wheel'].forEach(function (ev) { e.addEventListener(ev, function (x) { x.stopPropagation(); }, { passive: true }); }); });
    var EY = .9; /* D4: mondo a coordinate fisse (indipendente dallo schermo); l'inquadratura è della camera. Rapporto orbitale costante. */
    var grp = {}; us.forEach(function (u) { var k = classOf(c, u.i); (grp[k] = grp[k] || []).push(u); });
    var rl = []; (function () { var R = grp.R || [], L = grp.L || [], tot = R.length + L.length, ri = 0, li = 0; for (var i = 0; i < tot; i++) { if (ri < R.length && (li >= L.length || i >= Math.round((ri + .5) * tot / R.length))) rl.push(R[ri++]); else rl.push(L[li++]); } })();
    var nodes = [], TILT = [-6, 4.5, -3, 2.5], RB = [95, 178, 262, 346], PH = [.2, .5, .1, .35];
    function nodeR(u, k) { var cnt = perU[u.i] || 0; return (k === 'D' ? 11 : k === 'A' ? 10 : k === 'F' || k === 'L' ? 8 : 10) + Math.min(7, Math.sqrt(cnt) * .55); }
    var ringsA = [grp.D || [], grp.A || [], rl, grp.F || []], RR = [], prevR = 40, prevM = 27;
    ringsA.forEach(function (arr, ri) {
      var mr = 0, circ = 0; arr.forEach(function (u) { var r0 = nodeR(u, classOf(c, u.i)); mr = Math.max(mr, r0); circ += 2 * r0 + 11; });
      var need = circ / (2 * Math.PI * (1 + EY) / 2 * .93); RR[ri] = Math.max(RB[ri], need, prevR + prevM + mr + 14); prevR = RR[ri]; prevM = mr;
    });
    var Rmax = RR[3] * 1.075 + 34, S = Math.ceil(2 * (Rmax + 40)), cx = S / 2, cy = S / 2, w = S, hh = S;
    (grp.P || []).forEach(function (u) { nodes.push({ v: u, k: 'P', x: cx, y: cy, r: 27, cnt: perU[u.i] || 0 }); });
    function ringOf(arr, ri) {
      var R0 = RR[ri], tl = TILT[ri] * Math.PI / 180, ct = Math.cos(tl), st2 = Math.sin(tl);
      arr.forEach(function (u, i) { var hh2 = hashN(u.i), j1 = ((hh2 >>> 3) % 100 / 100 - .5) * .05, j2 = ((hh2 >>> 11) % 100 / 100 - .5) * (2 * Math.PI / arr.length) * .22, an = i / arr.length * 2 * Math.PI + PH[ri] - Math.PI / 2 + j2, k = classOf(c, u.i), px = Math.cos(an) * R0 * (1 + j1), py = Math.sin(an) * R0 * EY * (1 + j1); nodes.push({ v: u, k: k, x: cx + px * ct - py * st2, y: cy + px * st2 + py * ct, r: nodeR(u, k), cnt: perU[u.i] || 0 }); });
    }
    ringsA.forEach(function (a, ri) { ringOf(a, ri); });
    var svg = sv('svg', { 'class': 'd-svg', width: w, height: hh, viewBox: '0 0 ' + w + ' ' + hh, role: 'group', 'aria-label': 'Mappa dei nodi del Multiverso' }, null); box.appendChild(svg);
    var defs = sv('defs', {}, svg); planetDefs(defs);
        var gT = sv('g', {}, svg), RX = Rmax - 10, RY = RX * EY;
    for (var i = 0; i < 120; i++) { var a = 2 * Math.PI * i / 120 - Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a), L = i % 10 === 0 ? 12 : 6, nx = ca / RX, ny = sa / RY, nl = Math.hypot(nx, ny), ux = -nx / nl, uy = -ny / nl, x0 = cx + RX * ca, y0 = cy + RY * sa; sv('line', { x1: x0, y1: y0, x2: x0 + ux * L, y2: y0 + uy * L, 'class': 'd-tick', 'stroke-opacity': i % 10 === 0 ? .6 : .3 }, gT); }
    sv('ellipse', { cx: cx, cy: cy, rx: RX, ry: RY, 'class': 'd-orbit' }, svg);
    RR.forEach(function (R0, ri) { var tf = 'rotate(' + TILT[ri] + ' ' + cx + ' ' + cy + ')'; sv('ellipse', { cx: cx, cy: cy, rx: R0, ry: R0 * EY, 'class': 'd-orbit g', transform: tf }, svg); sv('ellipse', { cx: cx, cy: cy, rx: R0, ry: R0 * EY, 'class': 'd-orbit', transform: tf }, svg); });
    [[.36, 1.06, 24], [.58, .93, -17], [.82, 1.08, 11]].forEach(function (g2) { sv('ellipse', { cx: cx + 4, cy: cy - 3, rx: RR[3] * g2[0], ry: RR[3] * EY * g2[0] * g2[1], 'class': 'd-orbit f', transform: 'rotate(' + g2[2] + ' ' + cx + ' ' + cy + ')' }, svg); });
    var gC = sv('g', { 'class': 'gc' }, svg), gN = sv('g', {}, svg), sel = null, hits = null, lmode = 'auto', byId = {}, pairs = [];
    nodes.forEach(function (n) {
      byId[n.v.i] = n; var g = sv('g', { 'class': 'd-sph', tabindex: 0, role: 'button', 'aria-label': n.v.n + ', ' + CLK[n.k].n }, gN); n.g = g;
      drawPlanet(g, n, nodes.indexOf(n), defs); sv('circle', { cx: n.x, cy: n.y, r: Math.max(n.r + 10, 20), fill: 'transparent' }, g);
      n.t = sv('text', { 'class': 'd-lbl', x: n.x, y: n.y + n.r + 14 }, g); n.t.textContent = (function (t) { if (t.length <= 34) return t; var part = t.slice(0, 33), cut = part.lastIndexOf(' '); return (cut >= 19 ? part.slice(0, cut) : part) + '…'; })(c.uniNome(n.v.i) || n.v.n); n.t.style.display = 'none';
      g.addEventListener('click', function () { select(n, true); }); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(n, true); } });
    });
    var insp = h('aside', 'd-insp'); insp.setAttribute('aria-live', 'polite'); app.appendChild(insp); var narrow = !!(W.matchMedia && W.matchMedia('(max-width: 899px)').matches); if (narrow) insp.dataset.s = 'hide';
    var rop = c.btn('d-reopen', 'Dettagli del nodo', function () { showSheet(insp); }, { 'aria-label': 'Mostra il pannello dei dettagli' }); app.appendChild(rop);
    var pz = panzoom(box, svg, w, hh, function (k, s2) { lod(k); labels(k); par(s2); });
    function lod(k) { var far = k < .8 * (pz.k0 || 1), near = k > 2.4 * (pz.k0 || 1); if (svg.__far !== far) { svg.__far = far; svg.classList.toggle('d-far', far); } if (svg.__near !== near) { svg.__near = near; svg.classList.toggle('d-near', near); } }
    controls(c, box, pz, app); box.appendChild(h('div', 'd-hint', 'Trascina · pizzica · tocca un nodo'));
    function near(n) { var o = {}; pairs.forEach(function (p) { if (p.a === n) o[p.b.v.i] = 1; else if (p.b === n) o[p.a.v.i] = 1; }); return o; }
    function labels(k) {
      var kk = k / (pz.k0 || 1), nb = sel ? near(sel) : {}; /* D4.1: dimensione in pixel schermo, non in pixel del mondo. */
      var cand = [], pri = function (n) { return n === sel ? 0 : nb[n.v.i] ? 1 : (hits && hits[n.v.i]) ? 2 : n.k === 'P' ? 3 : n.k === 'D' ? 4 : n.k === 'A' ? 5 : 6; };
      nodes.forEach(function (n) { var on = vis[n.k] && lmode !== 'nessuna' && (lmode === 'tutte' || n === sel || nb[n.v.i] || (hits && hits[n.v.i]) || (!hits && (n.k === 'P' || (n.k === 'D' && kk > 1.5) || (n.k === 'A' && kk > 2.2) || kk > 3))); n.t.style.display = 'none'; if (on) cand.push(n); });
      /* anti-sovrapposizione: le etichette si mostrano per priorità solo se il loro riquadro non tocca uno già posato (modalità «tutte» le forza) */
      cand.sort(function (a, b) { return pri(a) - pri(b); }); var placed = [];
      cand.forEach(function (n) {
        var tb = n.tb || (n.tb = n.t.textContent), fs = (n === sel ? 14 : 12) / Math.max(k, .001);
        n.t.textContent = kk > 2.6 && n.cnt ? tb + ' · ' + n.cnt + ' voci' : tb;
        n.t.style.fontSize = fs.toFixed(2) + 'px'; /* inline: non viene sovrascritto dalla regola font CSS */
        n.t.setAttribute('y', (n.y + n.r + 4 / Math.max(k, .001) + fs * .85).toFixed(2));
        n.t.style.display = ''; var bb;
        try { bb = n.t.getBBox(); } catch (e) { bb = null; }
        var ww = (n.t.textContent || '').length * fs * .55, pad = 3 / Math.max(k, .001);
        var bx = bb && bb.width ? { x0: bb.x - pad, x1: bb.x + bb.width + pad, y0: bb.y - pad, y1: bb.y + bb.height + pad } : { x0: n.x - ww / 2 - pad, x1: n.x + ww / 2 + pad, y0: n.y + n.r, y1: n.y + n.r + fs * 1.4 + pad };
        var blocked = lmode !== 'tutte' && n !== sel && placed.some(function (p) { return bx.x0 < p.x1 && bx.x1 > p.x0 && bx.y0 < p.y1 && bx.y1 > p.y0; });
        if (blocked) { n.t.style.display = 'none'; return; } placed.push(bx);
      });
    }
    function paint() { nodes.forEach(function (n) { n.g.style.display = vis[n.k] ? '' : 'none'; n.g.classList.toggle('d-dim', !!hits && !hits[n.v.i]); }); labels(pz.st.k); }
    CL.forEach(function (cl) { var ch = c.btn('d-chip', null, function () { vis[cl.k] = !vis[cl.k]; ch.setAttribute('aria-pressed', String(vis[cl.k])); paint(); }, { 'aria-pressed': 'true' }); var i = h('i'); i.style.background = cl.col; ch.appendChild(i); ch.appendChild(D.createTextNode(cl.n + ' ')); ch.appendChild(h('b', '', cc[cl.k])); fl.appendChild(ch); });
    var cpChip = c.btn('d-chip', null, function () { var on = cpChip.getAttribute('aria-pressed') !== 'true'; cpChip.setAttribute('aria-pressed', String(on)); box.classList.toggle('d-hidec', !on); }, { 'aria-pressed': 'true', title: 'Connessioni multiversali documentate (controparti con fonte)' }); var ci = h('i'); ci.style.background = '#4fd0ff'; cpChip.appendChild(ci); cpChip.appendChild(D.createTextNode('Controparti ')); var cpN = h('b', '', '…'); cpChip.appendChild(cpN); fl.appendChild(cpChip);
    var lbChip = c.btn('d-chip', 'Etichette: auto', function () { lmode = lmode === 'auto' ? 'tutte' : lmode === 'tutte' ? 'nessuna' : 'auto'; lbChip.textContent = 'Etichette: ' + lmode; labels(pz.st.k); }); fl.appendChild(lbChip); var anChip = c.btn('d-chip', 'Animazioni: ' + (animOn() ? 'sì' : 'no'), function () { var on2 = !animOn(); try { W.localStorage.setItem('tva-atlante-d-anim', on2 ? 'on' : 'off'); } catch (e) { /* ok */ } anChip.textContent = 'Animazioni: ' + (on2 ? 'sì' : 'no'); box.classList.toggle('d-still', !on2); }); fl.appendChild(anChip); box.classList.toggle('d-still', !animOn());
    function select(n, fx) {
      if (sel) sel.g.classList.remove('sel'); nodes.forEach(function (m) { m.g.classList.remove('nb'); }); sel = n; n.g.classList.add('sel'); svg.classList.add('d-hasel'); (function () { var nb0 = near(n); nodes.forEach(function (m) { if (nb0[m.v.i]) m.g.classList.add('nb'); }); })(); pairs.forEach(function (p) { p.el.classList.toggle('sel', p.a === n || p.b === n); });
      var ids = (byU[n.v.i] || []), idn = ids.filter(function (v) { return v.t === 'p'; }), conn = pairs.filter(function (p) { return p.a === n || p.b === n; });
      insp.textContent = ''; insp.appendChild(h('span', 'd-kick', 'Nodo selezionato · ' + (n.k === 'L' ? 'luogo narrativo' : n.k === 'R' ? 'raggruppamento' : 'universo'))); insp.appendChild(h('h3', '', c.uniNome(n.v.i) || n.v.n));
      var ch = h('div', 'chips'); ch.appendChild(h('span', '', CLK[n.k].n)); if (n.k === 'F') ch.appendChild(h('span', 'warn', 'Fonte singola · non verificato')); if (n.k === 'L') ch.appendChild(h('span', 'warn', 'Non è un universo')); if (c.uniCont(n.v.i) && c.uniCont(n.v.i) !== CLK[n.k].n) ch.appendChild(h('span', '', c.uniCont(n.v.i))); insp.appendChild(ch);
      var tl = h('div', 'd-tiles'); [[idn.length, 'identità'], [n.cnt, 'voci collegate'], [conn.length, 'connessioni documentate']].forEach(function (x) { var d = h('div'); d.appendChild(h('b', '', fmt(x[0]))); d.appendChild(h('small', '', x[1])); tl.appendChild(d); }); insp.appendChild(tl);
      var ac = h('div', 'acts'); ac.appendChild(c.btn('d-btn on', 'Apri il dossier', function () { c.openId(n.v.i); })); ac.appendChild(c.btn('d-btn', 'Confronta', function () { go({ v: 'cp' }); }));
      var top = idn.slice().sort(function (a, b) { return (b.a || 0) - (a.a || 0); }); if (top.length) ac.appendChild(c.btn('d-btn', 'Vedi nel Nexus', function () { go({ v: 'nx', c: top[0].i }); })); insp.appendChild(ac);
      if (conn.length) { insp.appendChild(h('span', 'd-kick', 'Connessioni multiversali documentate')); var cl2 = h('div', 'list'); conn.forEach(function (p) { var o = p.a === n ? p.b : p.a; var b = c.btn('d-rel', null, function () { select(o, true); }, { style: 'text-align:left;cursor:pointer;background:none;color:inherit' }); b.appendChild(h('b', '', c.uniNome(o.v.i) || o.v.n)); b.appendChild(h('i', '', p.n + (p.n === 1 ? ' relazione di controparte con fonte' : ' relazioni di controparte con fonte'))); cl2.appendChild(b); }); insp.appendChild(cl2); }
      var list = h('div', 'list'); top.slice(0, 10).forEach(function (v) { var b = c.btn('d-idrow', null, function () { c.openId(v.i); }), as = W.tvaAsset.resolve(v.t, v.i, { dimensione: 's', contesto: 'osservatorio', nome: v.n }); b.appendChild(as.el); var tx = h('span'); tx.appendChild(h('b', '', v.n)); if (v.a) tx.appendChild(h('small', '', v.a + ' apparizioni')); b.appendChild(tx); list.appendChild(b); }); if (list.childNodes.length) { var dt = h('details', 'd-fold'); dt.open = false; dt.appendChild(h('summary', '', 'Identità principali · ' + Math.min(10, top.length) + ' di ' + fmt(top.length))); dt.appendChild(list); insp.appendChild(dt); }
      var cn = h('details', 'd-fold'); cn.appendChild(h('summary', '', 'Conteggi: anteprima rev.3 e dati reali')); cn.appendChild(h('p', 'd-note', 'Le anteprime rev.3 usavano cifre di censimento (2.171 voci «identità», 77 universi nel canone). L’app conta i dati realmente caricati: ' + fmt((c.ORD.p || []).length) + ' personaggi, ' + us.length + ' nodi della mappa (60 universi e raggruppamenti, ' + cc.L + ' luoghi; il canone ne deduplica 77 per identificatore Wikidata) e ' + fmt(c.IDX.voci.length) + ' voci. Dettaglio in «Come leggere i numeri».')); cn.appendChild(c.btn('d-btn ghost', 'Come leggere i numeri', function () { go({ v: 'cls' }); })); insp.appendChild(cn);
      insp.appendChild(h('p', 'd-note', 'Distanza e orbita non indicano parentela né gerarchia: l’orbita è la classificazione del nodo; la dimensione cresce con il numero di voci collegate. Le linee tratteggiate sono controparti con fonte, mai dedotte.'));
      if (fx) showSheet(insp); grip(insp); c.__sel = n; labels(pz.st.k); if (fx && pz.fly) pz.fly(n.x, n.y, Math.max(pz.st.k, (pz.k0 || 1) * 2.1), 520);
    }
    q.addEventListener('input', function () {
      var t = nrm(q.value); if (t.length < 2) { hits = null; paint(); return; } hits = {}; var first = null;
      nodes.forEach(function (n) { var ok = nrm(c.uniNome(n.v.i) + ' ' + n.v.n).indexOf(t) >= 0 || (byU[n.v.i] || []).some(function (v) { return v.q && v.q.indexOf(t) >= 0; }); if (ok) { hits[n.v.i] = 1; if (!first) first = n; } });
      paint(); if (first) { select(first); pz.fly(first.x, first.y, Math.max(pz.st.k, (pz.k0 || 1) * 2.4), 600); }
    });
    loadG(c, function () {
      var cp = cpairs(c); Object.keys(cp).forEach(function (k) { var p = k.split('|'), a = byId[p[0]], b = byId[p[1]]; if (!a || !b) return; var mxp = (a.x + b.x) / 2 * .5 + cx * .5, myp = (a.y + b.y) / 2 * .5 + cy * .5; var el = sv('path', { 'class': 'd-cpair', d: 'M' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + ' Q' + mxp.toFixed(1) + ' ' + myp.toFixed(1) + ' ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1), 'stroke-width': Math.min(4, 1.5 + cp[k] / 6) }, gC); pairs.push({ a: a, b: b, n: cp[k], el: el }); });
      cpN.textContent = pairs.length + (pairs.length === 1 ? ' coppia' : ' coppie'); if (sel) select(sel);
    }, true);
    var first = nodes.filter(function (n) { return n.k === 'P'; })[0] || nodes[0]; if (first) select(first);
    /* Apertura ravvicinata solo in verticale; il comando Inquadra tutto conserva la panoramica completa. */
    function initialCamera() {
      pz.fit(); var bw = box.clientWidth, bh = box.clientHeight;
      if (bw > 0 && bw < 600 && bh / bw > 1.35) pz.zoomAt(Math.min(1.42, 1.30 + (bh / bw - 1.35) * .16), bw / 2, bh / 2);
      paint();
    }
    setTimeout(initialCamera, 30); W.addEventListener('resize', function r() { if (!box.isConnected) { W.removeEventListener('resize', r); return; } pz.fit(); });
  }

  /* ---------- NEXUS ---------- */
  var GD = null, ADJ = null, TL = { famiglia_genitore: 'Genitorialità', famiglia_fratelli: 'Fratelli', famiglia_coniugi: 'Coniugi', partner: 'Relazione sentimentale', famiglia_discendente: 'Discendenza', alleanza: 'Alleanza', amicizia: 'Amicizia', rivalita: 'Rivalità', mentorato: 'Mentorato', appartenenza: 'Appartenenza', successione: 'Successione', tradimento: 'Tradimento', copia: 'Copia', controparte: 'Controparte multiversale', ispirato_a: 'Ispirazione', correlato: 'Associazione editoriale', stessa_scheda: 'Scheda condivisa', segnaposto: 'Segnaposto' };
  var VL = ['Da verificare', 'Guida classica', 'Fonte consultata'], CLR = { n: 'Relazione narrativa', c: 'Controparte multiversale', e: 'Associazione editoriale (non narrativa)' };
  var TCOL = { famiglia_genitore: '#e3c79b', famiglia_fratelli: '#e3c79b', famiglia_coniugi: '#e3c79b', famiglia_discendente: '#e3c79b', partner: '#f08fb0', alleanza: '#6fd08c', amicizia: '#7fd0ff', rivalita: '#ff6a5c', mentorato: '#f5c04a', appartenenza: '#b48ae0', controparte: '#4fd0ff', correlato: '#b9b09a', successione: '#d9a0ff', tradimento: '#ff9d5c', copia: '#8fb8ff', ispirato_a: '#c8d98a' };
  function tcol(t) { return TCOL[t] || 'hsl(' + (hashN(t) % 360) + ',62%,62%)'; }
  function loadG(c, cb, quiet) {
    if (GD) return cb();
    Promise.all([c.get('data/nexus/g.json'), c.get('data/db/rel.json').catch(function () { return null; })]).then(function (rs) {
      var g = rs[0], x = rs[1]; if (x && x.r) x.r.forEach(function (r) { if (!c.BY[r[0]] || !c.BY[r[1]]) return; var t = x.tipi[r[2]], gi = g.tipi.indexOf(t); if (gi < 0) { g.tipi.push(t); gi = g.tipi.length - 1; } g.r.push([r[0], r[1], gi, r[3], r[4], r[5], r[6]]); });
      ADJ = {}; g.r.forEach(function (r, i) { if (!c.BY[r[0]] || !c.BY[r[1]] || r[3] === 'a') return; (ADJ[r[0]] = ADJ[r[0]] || []).push(i); (ADJ[r[1]] = ADJ[r[1]] || []).push(i); }); GD = g; cb();
    }).catch(function () { if (quiet) return; c.body.textContent = ''; c.body.appendChild(c.h('div', 'empty', 'Dati di TVA Nexus non disponibili offline.')); });
  }
  function renderNx(c) {
    var h = c.h; c.frame(); c.body.classList.add('d-on'); c.body.appendChild(h('div', 'a3-load', 'Caricamento…')); var st = c.A3();
    loadG(c, function () { if (c.A3() !== st) return; c.frame(); c.body.classList.add('d-on'); draw(c, st); });
  }
  function draw(c, st) {
    var h = c.h, BY = c.BY, G = GD; c.api.setTitle('TVA Nexus', 'La rete delle relazioni');
    if (!st.c || !ADJ[st.c]) { var best = null, bd = -1; Object.keys(ADJ).forEach(function (id) { var d = ADJ[id].length; if (d > bd && BY[id] && BY[id].t === 'p') { bd = d; best = id; } }); st.c = best; }
    var ctr = st.c, showEd = !!st.ed, hidden = st.hid || (st.hid = {}), cap = st.cap || (W.innerWidth < 700 ? 8 : 12);
    var wrap = h('div', 'd-wrap'); c.body.appendChild(wrap); c.body.classList.add('d-fill'); wrap.appendChild(segBar(c, 'nx'));
    var app = h('div', 'd-app'); wrap.appendChild(app);
    function redraw() { c.frame(); c.body.classList.add('d-on'); draw(c, st); }
    var bar = h('div', 'd-bar'), sr = h('div', 'sr'); sr.appendChild(ico('M20 20l-3.5-3.5', true)); var q = h('input', '', null, { type: 'search', placeholder: (W.innerWidth < 560 ? 'Cerca un personaggio…' : 'Cerca un personaggio per centrare il Nexus…'), 'aria-label': 'Cerca un personaggio' }); sr.appendChild(q); var sug = h('div', 'd-sug'); sug.hidden = true; sr.appendChild(sug); bar.appendChild(sr);
    var ed = c.btn('d-chip', 'Mostra editoriali: ' + (showEd ? 'sì' : 'no'), function () { st.ed = !st.ed; redraw(); }, { 'aria-pressed': String(showEd) });
    q.addEventListener('input', function () { var t = nrm(q.value); sug.textContent = ''; if (t.length < 2) { sug.hidden = true; return; } var res = []; for (var i = 0; i < c.IDX.voci.length && res.length < 8; i++) { var v = c.IDX.voci[i]; if ((v.t === 'p' || v.t === 'h' || v.t === 'o') && ADJ[v.i] && v.q.indexOf(t) >= 0) res.push(v); } res.forEach(function (v) { sug.appendChild(c.btn('', v.n + (v.u ? ' · ' + c.uniNome(v.u) : ''), function () { st.c = v.i; st.cap = 0; redraw(); })); }); sug.hidden = !res.length; });
    var rels = ADJ[ctr] || [], byN = {}, edHidden = 0, nNar = {}, nCp = {}, nEd = {}; rels.forEach(function (i) { var r = G.r[i], o = r[0] === ctr ? r[1] : r[0]; if (r[3] === 'e') nEd[o] = 1; else if (r[3] === 'c') nCp[o] = 1; else nNar[o] = 1; });
    rels.forEach(function (i) { var r = G.r[i], o = r[0] === ctr ? r[1] : r[0]; if (r[3] === 'e' && !showEd) { edHidden++; return; } var tp = G.tipi[r[2]]; if (hidden[tp]) return; (byN[o] = byN[o] || []).push(i); });
    var cnt = {}; rels.forEach(function (i) { var r = G.r[i]; if (r[3] === 'e' && !showEd) return; var tp = G.tipi[r[2]]; cnt[tp] = (cnt[tp] || 0) + 1; });
    var fl = h('div', 'd-filters'); Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).forEach(function (tp) { var ch = c.btn('d-chip', null, function () { hidden[tp] = !hidden[tp]; redraw(); }, { 'aria-pressed': String(!hidden[tp]) }); var i = h('i'); i.style.background = tcol(tp); ch.appendChild(i); ch.appendChild(D.createTextNode((TL[tp] || tp.replace(/_/g, ' ')) + ' ')); ch.appendChild(h('b', '', cnt[tp])); fl.appendChild(ch); }); fl.insertBefore(ed, fl.firstChild);
    var order = Object.keys(byN).sort(function (a, b) { return byN[b].length - byN[a].length || (BY[a].n < BY[b].n ? -1 : 1); }), more = order.length - cap; order = order.slice(0, cap);
    var box = h('div', 'd-stagebox d-nxbox'); app.appendChild(box); var bgm = h('div', 'bgm'); bgm.style.backgroundImage = img('relazioni'); box.appendChild(bgm);
    bar.classList.add('d-tb'); var fbt = c.btn('d-fb', null, function () { var o = fp.hidden; fp.hidden = !o; fbt.setAttribute('aria-expanded', String(o)); }, { 'aria-label': 'Filtri e opzioni', 'aria-expanded': 'false' }); fbt.appendChild(ico('M3 5h18M6 12h12M10 19h4')); bar.appendChild(fbt);
    var fp = h('div', 'd-fpanel'); fp.hidden = true; fp.appendChild(fl); box.appendChild(bar); box.appendChild(fp);
    [bar, fp].forEach(function (e) { ['pointerdown', 'wheel'].forEach(function (ev) { e.addEventListener(ev, function (x) { x.stopPropagation(); }, { passive: true }); }); });
    /* anelli ellittici dimensionati in pixel: capacità = perimetro / spaziatura, quindi nessuna sovrapposizione a qualunque numero di nodi */
    var bw = box.clientWidth || 360, bh = box.clientHeight || 440, asp = 1.12, rings = [], tot = 0, ry = 215;
    function per(a, b) { return Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b))); }
    while (tot < order.length && rings.length < 16) { var rx = ry * asp, capr = Math.max(5, Math.floor(per(rx, ry) / 150)); rings.push({ rx: rx, ry: ry, cap: capr }); tot += capr; ry += 150; }
    var lr = rings[rings.length - 1] || { rx: 200, ry: 150 }, CW = Math.max(bw, 2 * (lr.rx + 80)), CH = Math.max(bh, 2 * (lr.ry + 90)), CX = CW / 2, CY = CH / 2;
    var layer = h('div', 'd-layer'); layer.classList.toggle('d-dense', order.length > 40); layer.style.width = CW + 'px'; layer.style.height = CH + 'px'; box.appendChild(layer); var lines = sv('svg', { viewBox: '0 0 ' + CW + ' ' + CH }, null); layer.appendChild(lines);
    rings.forEach(function (r) { sv('ellipse', { cx: CX, cy: CY, rx: r.rx, ry: r.ry, 'class': 'd-orbit g' }, lines); sv('ellipse', { cx: CX, cy: CY, rx: r.rx, ry: r.ry, 'class': 'd-orbit', 'stroke-dasharray': '2 8', 'stroke-opacity': .2 }, lines); });
    var nodeEl = {}, edgeEl = {}, pillEl = {}, pos = {}, selId = null, PILLMAX = 6;   /* FE.2: le etichette delle relazioni compaiono da sole solo con pochi vicini (6); con più vicini solo per la relazione selezionata, così non coprono i nomi dei nodi */
    function place(id, x, y, cls, sz, nc) { var b = c.btn('d-node ' + cls, null, function () { pick(id, true); }, { 'aria-label': BY[id].n }); b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.setProperty('--nc', nc); var as = W.tvaAsset.resolve(BY[id].t, id, { dimensione: sz, contesto: 'nexus', nome: BY[id].n }); b.appendChild(as.el); var nb2 = h('b', 'n', BY[id].n.replace(/\s*\/\s*/g, '\n')); nb2.title = BY[id].n; b.appendChild(nb2); if (BY[id].u) b.appendChild(h('i', 'u', c.uniNome(BY[id].u))); layer.appendChild(b); nodeEl[id] = b; return b; }
    function ncol(id) { var u = BY[id].u; return u ? CLK[classOf(c, u)].col : '#ddbb82'; }
    var gi = 0; rings.forEach(function (r, ri) {
      var left = order.length - gi, n = Math.min(r.cap, left); if (ri < rings.length - 1 && left > r.cap) n = r.cap; else n = left;
      for (var j = 0; j < n; j++, gi++) {
        var id = order[gi], an = j / n * 2 * Math.PI - Math.PI / 2 + ri * .4, x = CX + Math.cos(an) * r.rx, y = CY + Math.sin(an) * r.ry, ks = byN[id].map(function (i) { return G.r[i]; }), tp = G.tipi[ks[0][2]], vmax = Math.max.apply(null, ks.map(function (r2) { return r2[4] || 0; })), allEd = ks.every(function (r2) { return r2[3] === 'e'; }), anyC = ks.some(function (r2) { return r2[3] === 'c'; });
        var ln = sv('line', { x1: CX, y1: CY, x2: x, y2: y, stroke: allEd ? '#b9b09a' : tcol(tp), 'class': 'd-edge' + (allEd ? ' ed' : anyC ? ' cp' : ''), 'stroke-width': 1.8 + vmax * 1.2 }, lines); edgeEl[id] = ln;
        var pl = h('span', 'd-pill', allEd ? 'editoriale' : (TL[tp] || tp.replace(/_/g, ' '))); pl.style.setProperty('--pc', allEd ? '#b9b09a' : tcol(tp)); pl.style.left = (CX + (x - CX) * .56) + 'px'; pl.style.top = (CY + (y - CY) * .56) + 'px'; pl.style.display = order.length <= PILLMAX ? '' : 'none'; layer.appendChild(pl); pillEl[id] = pl;
        place(id, x, y, '', 'n1', ncol(id)); pos[id] = { x: x, y: y };
      }
    });
    place(ctr, CX, CY, 'ctr', 'n0', '#f59a23'); pos[ctr] = { x: CX, y: CY }; c.__sel = pos[ctr];
    var insp = h('aside', 'd-insp'); insp.setAttribute('aria-live', 'polite'); app.appendChild(insp); if (W.matchMedia && W.matchMedia('(max-width: 899px)').matches) insp.dataset.s = 'hide';
    app.appendChild(c.btn('d-reopen', 'Dettagli della relazione', function () { showSheet(insp); }, { 'aria-label': 'Mostra il pannello dei dettagli' }));
    function sheetX(user) { if (user) showSheet(insp); grip(insp); }
    var pz = panzoom(box, layer, CW, CH, function (k) { layer.style.setProperty('--ls', String(Math.max(1, Math.min(1.5, .9 / k)))); }); controls(c, box, pz, app); box.appendChild(h('div', 'd-hint', 'Trascina · pizzica per lo zoom · tocca un personaggio per vedere la relazione'));
    function head(id) { var v = BY[id]; insp.textContent = ''; insp.appendChild(h('span', 'd-kick', id === ctr ? 'Centro del Nexus' : 'Relazione selezionata')); insp.appendChild(h('h3', '', id === ctr ? v.n : BY[ctr].n + ' e ' + v.n)); insp.appendChild(h('p', 'meta', (v.u ? c.uniNome(v.u) : '') + (v.a ? ' · ' + v.a + ' apparizioni' : ''))); }
    function legend() {
      insp.appendChild(h('span', 'd-kick', 'Legenda')); var lg = h('div', 'd-leg'); Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).forEach(function (tp) { var d = h('div'), i = h('i', tp === 'controparte' ? 'dash' : ''); i.style.setProperty('--lc', tcol(tp)); d.appendChild(i); d.appendChild(D.createTextNode(TL[tp] || tp.replace(/_/g, ' '))); d.appendChild(h('small', '', cnt[tp])); lg.appendChild(d); }); insp.appendChild(lg);
      insp.appendChild(h('p', 'd-note', 'Colore = tipo di relazione · spessore = livello di verifica (più spessa = fonte consultata) · tratteggio = controparte multiversale · puntinato grigio = associazione editoriale (non narrativa).'));
    }
    function pick(id, fly) {
      if (selId && nodeEl[selId]) { nodeEl[selId].classList.remove('sel'); if (pillEl[selId] && order.length > PILLMAX) pillEl[selId].style.display = 'none'; if (edgeEl[selId]) edgeEl[selId].classList.remove('sel'); }
      selId = id; c.__sel = pos[id]; nodeEl[id].classList.add('sel'); if (edgeEl[id]) edgeEl[id].classList.add('sel'); if (pillEl[id]) pillEl[id].style.display = ''; head(id);
      var ac = h('div', 'acts'); ac.appendChild(c.btn('d-btn on', 'Apri il dossier', function () { c.openId(id); })); if (id !== ctr) ac.appendChild(c.btn('d-btn ghost', layer.classList.contains('d-focus') ? 'Mostra tutta la rete' : 'Isola questa relazione', function () { layer.classList.toggle('d-focus'); pick(id); })); if (id !== ctr && ADJ[id]) ac.appendChild(c.btn('d-btn', 'Rendi centro', function () { st.c = id; st.cap = 0; redraw(); })); insp.appendChild(ac);
      if (id !== ctr && byN[id]) { var recs = []; byN[id].forEach(function (i) { var r = G.r[i], tp = G.tipi[r[2]], d = h('div', 'd-rel'); d.appendChild(h('b', '', TL[tp] || tp.replace(/_/g, ' '))); d.appendChild(h('i', '', (CLR[r[3]] || '') + ' · ' + (VL[r[4]] || 'Da verificare'))); if (typeof r[5] === 'string' && r[5]) d.appendChild(h('i', '', r[5])); insp.appendChild(d); if (r[3] !== 'e') recs.push([r[0], r[1], tp, r[3], r[4]]); }); if (recs.length) c.a5(function (m) { if (m.onRelation) m.onRelation(recs); }); }
      if (id !== ctr && order.length > 1) { var ix = order.indexOf(id), cy2 = h('div', 'd-cyc'); cy2.appendChild(c.btn('d-btn ghost d-sm', '‹ Precedente', function () { pick(order[(ix + order.length - 1) % order.length], true); })); cy2.appendChild(h('small', '', (ix + 1) + ' / ' + order.length)); cy2.appendChild(c.btn('d-btn ghost d-sm', 'Successivo ›', function () { pick(order[(ix + 1) % order.length], true); })); insp.insertBefore(cy2, ac); }
      sheetX(fly); if (fly && pos[id] && pz) pz.fly(pos[id].x, pos[id].y, Math.max(pz.st.k, (pz.k0 || 1) * 1.6), 460);
    }
    head(ctr); var ct = h('div', 'd-counts'); [[Object.keys(nNar).length, 'relazioni narrative'], [Object.keys(nCp).length, 'controparti multiversali'], [Object.keys(nEd).length, showEd ? 'associazioni editoriali (mostrate)' : 'associazioni editoriali (nascoste)']].forEach(function (x) { var d = h('div'); d.appendChild(h('b', '', fmt(x[0]))); d.appendChild(h('small', '', x[1])); ct.appendChild(d); }); insp.appendChild(ct); if (more > 0) insp.appendChild(h('p', 'meta', 'Sono disegnati ' + order.length + ' collegamenti su ' + fmt(order.length + more) + ': usa «Mostra altri» o la ricerca.'));
    var a0 = h('div', 'acts'); a0.appendChild(c.btn('d-btn on', 'Apri il dossier', function () { c.openId(ctr); })); if (more > 0) { a0.appendChild(c.btn('d-btn', 'Mostra altri (+12)', function () { st.cap = Math.min(cap + 12, 480); redraw(); })); a0.appendChild(c.btn('d-btn ghost', 'Mostra tutti (' + fmt(order.length + more) + ')', function () { st.cap = 480; redraw(); })); } insp.appendChild(a0);
    legend();
    if (!showEd && edHidden) insp.appendChild(h('p', 'd-note', edHidden + (edHidden === 1 ? ' associazione editoriale nascosta' : ' associazioni editoriali nascoste') + ': non sono relazioni narrative. Si mostrano solo se attivi «Mostra editoriali», in stile puntinato e con etichetta «editoriale». Le co-apparizioni non compaiono mai.'));
    else insp.appendChild(h('p', 'd-note', 'Le co-apparizioni non sono relazioni e non compaiono qui.'));
    sheetX(false);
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
    var t2 = h('table', 'd-tab'); [['Voci dell’Atlante', c.IDX.voci.length], ['Personaggi (schede)', (c.ORD.p || []).length], ['Hub di identità', (c.ORD.h || []).length], ['Mantelli', (c.ORD.m || []).length], ['Artefatti', (c.ORD.a || []).length], ['Organizzazioni', (c.ORD.o || []).length]].forEach(function (x) { var r = h('tr'); r.appendChild(h('td', '', x[0])); r.appendChild(h('td', 'n', fmt(x[1]))); t2.appendChild(r); }); wrap.appendChild(t2);
    wrap.appendChild(h('p', 'd-note', 'Conteggi del registro canonico (python3 tools/db_conteggi.py): 1.976 identità, 171 varianti, 3 hub, 2 mantelli, 22 entità cosmiche. Le varianti e gli universi «da fonte singola» sono dichiarati non verificati. La somma fra categorie del registro e le voci distribuite nell’app può differire: la riconciliazione completa è riportata nel report della Consegna D, senza inventare dati.'));
    wrap.appendChild(c.btn('d-btn on', 'Apri l’Osservatorio', function () { go({ v: 'mv' }); }));
  }

  /* ---------- Dossier: apertura cinematografica additiva (DOM e progressione a5 invariati) ---------- */
  var HEROIMG = { p: 'personaggi', h: 'multiverso', m: 'arti_mistiche', o: 'organizzazioni', a: 'artefatti', l: 'luoghi', P: 'luoghi', e: 'eventi', t: 'attori' };
  var MESI = { gen: 0, feb: 1, mar: 2, apr: 3, mag: 4, giu: 5, lug: 6, ago: 7, set: 8, ott: 9, nov: 10, dic: 11 };
  /* Stato di uscita dal testo documentato del Nastro (mai dedotto dall'anno corrente): r = uscito, f = non ancora uscito/annunciato, q = anno corrente senza data documentata */
  function releaseState(txt, now) {
    var t = String(txt || '').toLowerCase(); if (!t) return 'q';
    if (/gi[aà] uscit|^\s*uscit|in sala/.test(t)) return 'r'; if (/annunciat|previst|in arrivo|prossim/.test(t)) return 'f';
    var ys = t.match(/(19|20)\d\d/g); if (!ys) return 'q'; var y = +ys[ys.length - 1], ms = t.match(/\b(gen|feb|mar|apr|mag|giu|lug|ago|set|ott|nov|dic)[a-z]*\.?/g);
    if (ms) { var m = MESI[ms[ms.length - 1].slice(0, 3)], dm = t.match(/(\d{1,2})\s*(gen|feb|mar|apr|mag|giu|lug|ago|set|ott|nov|dic)/), end = dm && ms.length === 1 ? new Date(y, m, +dm[1], 23, 59) : new Date(y, m + 1, 0, 23, 59); return end <= now ? 'r' : 'f'; }
    if (y < now.getFullYear()) return 'r'; if (y > now.getFullYear()) return 'f'; return 'q';
  }
  function titleMap() { var m = {}; try { var T = W.tvaIdx && W.tvaIdx.titoli; if (T) Object.keys(T).forEach(function (k) { var t = T[k]; if (t && t.num != null && t.li) { var y = t.li.querySelector('.yr'), im = t.li.querySelector('img'); m[+t.num] = { n: t.num, t: t.title || '', y: y ? y.textContent.trim() : '', img: im && /^https:\/\/image\.tmdb\.org\//.test(im.src || '') ? im.src : '' }; } }); } catch (e) { /* ok */ } return m; }
  var DTAG = { identita: 1, apparizioni: 1, poteri: 1, abilita: 1, equipaggiamento: 1 };
  function enhanceDossier(c, st) {
    var root = c.body.firstChild; if (!root || !root.querySelector || root.dataset.dEnh) return; var jump = root.querySelector('.a3-jump'), secs = root.querySelectorAll('[id^="a3s-"]'), hd = root.querySelector('.a3-dh'); if (!jump || !secs.length || !hd) return; root.dataset.dEnh = '1'; c.body.classList.add('d-dos');
    var v = c.BY[st.id], have = {}; Array.prototype.forEach.call(secs, function (s) { have[s.id.slice(4)] = s; });
    var bg = c.h('div', 'd-hbg'); bg.style.backgroundImage = img(HEROIMG[v.t] || 'universi'); hd.insertBefore(bg, hd.firstChild);
    var tt = hd.querySelector('.t'), slot = root.querySelector('.a5-slot'), nxb = hd.querySelector('.a4-nxb'), row = c.h('div', 'd-acts');
    if (slot) row.appendChild(slot); if (nxb) row.appendChild(nxb); if (v.t === 'p' || v.t === 'h') row.appendChild(c.btn('a4-nxb d-pth', 'Percorso da qui', function () { go({ v: 'pc', a: st.id, b: '' }); })); if (row.childNodes.length && tt) tt.appendChild(row);
    var isVar = v.t === 'p' && !!v.u, uname = v.u ? c.uniNome(v.u) : '';
    var labels = { identita: isVar ? 'Questa Variante' : 'Scheda', poteri: 'Poteri e abilità', storia: 'Storia editoriale', apparizioni: 'Apparizioni', varianti: 'Tutte le varianti', relazioni: 'Relazioni', fonti: 'Fonti' };
    var PANES = [['pano', 'Panoramica'], ['bio', 'Biografia'], ['pot', 'Poteri ed equipaggiamento'], ['app', 'Apparizioni'], ['rel', 'Relazioni'], ['var', 'Varianti'], ['fon', 'Fonti']];
    var PK = { identita: 'pano', origini: 'bio', storia: 'bio', poteri: 'pot', debolezze: 'pot', trasformazioni: 'pot', equipaggiamento: 'pot', apparizioni: 'app', relazioni: 'rel', varianti: 'var', fonti: 'fon' };
    Object.keys(have).forEach(function (k) { have[k].dataset.pane = PK[k] || 'pano'; });
    var pt = paneTabs(c, root, PANES, { after: function (key, user) { if (user) { var y = jump.offsetTop; if (c.body.scrollTop > y) c.body.scrollTop = Math.max(0, y - 2); } } }); pt.build(); jump.insertBefore(pt.el, jump.firstChild); jump.classList.add('d-jumped'); root.classList.add('d-tabbed');
    Object.keys(have).forEach(function (k) { var s = have[k], h2 = s.querySelector('h2'); if (isVar && DTAG[k] && h2) { s.classList.add('d-var'); h2.setAttribute('data-tag', 'Variante · ' + uname); } });
    if (isVar && have.storia) { var s = have.storia; s.classList.add('d-ed'); var bn = c.h('div', 'd-ban-ed'); bn.appendChild(c.h('b', '', 'Storia editoriale')); bn.appendChild(c.h('span', '', 'Vale per il personaggio in generale (fumetti e pubblicazioni), non per questa Variante.')); s.insertBefore(bn, s.children[1] || null); }
    c.dossier(st.id, function (d) {
      if (!d || !root.isConnected) return; var notes = [], ap = have.apparizioni, now = new Date();
      if (d.app && d.app.length) {
        var TM = titleMap(), cnt = { r: 0, f: 0, q: 0 }, cards = [];
        d.app.forEach(function (a) { var m = TM[+a[0]], s2 = m ? releaseState(m.y, now) : 'q'; cnt[s2]++; if (m) cards.push({ m: m, s: s2 }); });
        cards.sort(function (a, b) { return +a.m.n - +b.m.n; });
        if (ap) { var cf = c.h('div', 'd-conf'); cf.appendChild(c.h('span', '', cnt.r + ' apparizioni confermate (uscita documentata)')); if (cnt.f) cf.appendChild(c.h('span', 'f', cnt.f + ' titoli non ancora usciti o annunciati')); if (cnt.q) cf.appendChild(c.h('span', 'q', cnt.q + ' con uscita non documentata: da verificare')); ap.insertBefore(cf, ap.children[1] || null); }
        if (cards.length && hd.parentNode) { var film = c.h('div', 'd-film'); cards.slice(0, 16).forEach(function (x) { var b = c.btn('d-pst', null, function () { var FV = W.marvelIdDaNumeroVisibile, iid = 'item-' + (FV ? FV(x.m.n) : x.m.n); if (W.tvaIdx && W.tvaIdx.titoli && W.tvaIdx.titoli[iid] && W.tvaGo) W.tvaGo('item', iid); else pt.set('app', true); }, { 'aria-label': 'Apri la scheda di N°' + x.m.n + ' ' + x.m.t }); if (x.m.img) { var im = D.createElement('img'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.src = x.m.img; im.addEventListener('error', function () { im.remove(); }); b.appendChild(im); } else b.appendChild(c.h('span', 'emb', '◈')); b.appendChild(c.h('span', 'n', 'N°' + x.m.n)); if (x.s !== 'r') b.appendChild(c.h('i', x.s === 'q' ? 'q' : '', x.s === 'q' ? 'Da verificare' : 'In arrivo')); b.appendChild(c.h('b', '', x.m.t)); film.appendChild(b); }); film.dataset.pane = 'pano'; hd.parentNode.insertBefore(film, hd.nextSibling); }
        d.app.forEach(function (a) { if (a[2]) notes.push('N°' + a[0] + ' (' + (a[1] || '') + '): ' + a[2]); });   /* AT1.3b: natura/stato dichiarati dall'overlay */
        if (cnt.q) notes.push(cnt.q + ' apparizione/i dell’anno in corso senza data di uscita documentata nel Nastro: non vengono contate come confermate.');
      }
      if (!(d.sec && d.sec.equipaggiamento && d.sec.equipaggiamento.length) && (v.t === 'p')) notes.push('Equipaggiamento: nessun dato presente nei registri; nulla è stato inventato.');
      if (d.storiche && d.storiche.length && v.t === 'p') notes.push('La «storia editoriale» generale (fumetti) è separata dalla biografia della singola Variante: nella scheda di una Variante cinematografica va letta come contesto, non come sua storia.');
      if (v.t === 'h' && d.membri) { var un = d.membri.filter(function (m) { return !c.BY[m]; }).length; if (un) notes.push(un + ' membro/i dell’hub senza scheda ancora disponibile.'); }
      if (v.s) notes.push('Identità in verifica: dati dell’Atlante classico, nessuna unificazione né attribuzione di varianti.'); if (v.db && !v.sv) notes.push('Voce del database esteso: la verifica è dichiarata nella sezione Fonti.');
      var main = root.querySelector('.a3-main') || root;
      (function extra() {
        function sect(title, cls, pane) { var x = c.h('section', 'd-sect ' + (cls || '')); x.dataset.pane = pane; x.appendChild(c.h('h3', '', title)); main.appendChild(x); return x; }
        function empty(x, t) { x.appendChild(c.h('p', 'd-empty', t)); x.classList.add('d-isempty'); }
        var eq = d.sec && d.sec.equipaggiamento, ex = sect('Equipaggiamento', '', 'pot');
        if (eq && eq.length) eq.forEach(function (b) { if (b.t) b.t.forEach(function (t) { ex.appendChild(c.h('p', '', t)); }); }); else empty(ex, 'Nessun dato di equipaggiamento nei registri per questa voce: nulla è stato inventato.');
        var vs = [], seen = {}; (d.var || []).forEach(function (x) { if (x.ruolo === 'hub') { if (!seen[x.id] && c.BY[x.id]) { seen[x.id] = 1; vs.push(x.id); } (x.membri || []).forEach(function (m) { if (!seen[m] && m !== st.id && c.BY[m]) { seen[m] = 1; vs.push(m); } }); } else if (x.id && !seen[x.id] && c.BY[x.id] && x.id !== st.id) { seen[x.id] = 1; vs.push(x.id); } });
        var cs = sect('Costellazione delle varianti', '', 'var');
        if (vs.length) {
          var N = Math.min(vs.length, 12), svg = sv('svg', { viewBox: '0 0 400 260', 'class': 'd-con', role: 'group', 'aria-label': 'Costellazione delle varianti' }, null);
          sv('ellipse', { cx: 200, cy: 130, rx: 150, ry: 92, fill: 'none', stroke: '#ddbb82', 'stroke-opacity': .3 }, svg);
          var cen = sv('circle', { cx: 200, cy: 130, r: 14, fill: '#f59a23' }, svg); sv('title', {}, cen).textContent = c.BY[st.id].n;
          vs.slice(0, N).forEach(function (id, i) { var an = i / N * 2 * Math.PI - Math.PI / 2, x = 200 + 150 * Math.cos(an), y = 130 + 92 * Math.sin(an); sv('line', { x1: 200, y1: 130, x2: x, y2: y, stroke: '#ddbb82', 'stroke-opacity': .25 }, svg); var ci = sv('circle', { cx: x, cy: y, r: 9, fill: '#781f32', stroke: '#ddbb82', tabindex: 0, role: 'button', 'aria-label': c.BY[id].n }, svg); sv('title', {}, ci).textContent = c.BY[id].n; ci.addEventListener('click', function () { c.openId(id); }); ci.addEventListener('keydown', function (e) { if (e.key === 'Enter') c.openId(id); }); var tx = sv('text', { x: x, y: y + (y < 130 ? -14 : 22), 'text-anchor': 'middle' }, svg); tx.textContent = c.BY[id].n.length > 22 ? c.BY[id].n.slice(0, 21) + '…' : c.BY[id].n; });
          cs.appendChild(svg); if (vs.length > N) cs.appendChild(c.h('p', 'd-empty', 'Mostrate ' + N + ' di ' + vs.length + ' voci collegate: le altre sono nella sezione «Tutte le varianti».'));
        } else empty(cs, 'Nessuna variante o controparte documentata per questa voce.');
        if (vs.length && hd.parentNode && !root.querySelector('.d-vsw')) {   /* AT1.3b: navigazione rapida tra varianti e incarnazioni della stessa identità */
          var nv = c.h('nav', 'd-vsw', null, { 'aria-label': 'Varianti e incarnazioni' }); nv.appendChild(c.h('span', 'k', 'Varianti'));
          [st.id].concat(vs).slice(0, 16).forEach(function (id) {
            var m = c.BY[id]; if (!m) return; var lab = m.u ? c.uniNome(m.u).replace(/^Terra-/, 'T-') : m.n, cur = id === st.id;
            var b2 = c.btn('d-vsb' + (cur ? ' on' : ''), lab, function () { if (!cur) c.openId(id); }, { 'aria-label': m.n + (cur ? ' (scheda corrente)' : '') }); if (cur) b2.setAttribute('aria-current', 'true'); nv.appendChild(b2);
          });
          if (nv.childNodes.length > 2) hd.parentNode.insertBefore(nv, hd.nextSibling);
        }
        var rs = sect('Relazioni documentate (TVA Nexus)', '', 'rel'); rs.appendChild(c.h('p', 'd-empty', 'Caricamento…'));
        loadG(c, function () {
          rs.textContent = ''; rs.classList.remove('d-isempty'); rs.appendChild(c.h('h3', '', 'Relazioni documentate (TVA Nexus)')); var ids = ADJ[st.id] || [], by = {}, nC = 0, nE = 0;
          ids.forEach(function (i) { var r = GD.r[i], o = r[0] === st.id ? r[1] : r[0]; if (r[3] === 'e') { nE++; return; } if (r[3] === 'c') nC++; var t = GD.tipi[r[2]]; (by[t] = by[t] || []).push({ o: o, v: r[4] }); });
          var keys = Object.keys(by); if (!keys.length) empty(rs, 'Nessuna relazione narrativa documentata nel Nexus per questa voce.');
          keys.sort(function (a, b) { return by[b].length - by[a].length; }).slice(0, 8).forEach(function (t) { var hh = c.h('h4', '', (TL[t] || t.replace(/_/g, ' ')) + ' · ' + by[t].length); hh.style.color = tcol(t); rs.appendChild(hh); var rl = c.h('div', 'd-rl'); by[t].slice(0, 14).forEach(function (x) { var b = c.btn('', null, function () { c.openId(x.o); }); b.appendChild(D.createTextNode(c.BY[x.o].n)); b.appendChild(c.h('i', '', VL[x.v] || '')); rl.appendChild(b); }); rs.appendChild(rl); });
          rs.appendChild(c.h('p', 'd-empty', 'Controparti multiversali: ' + nC + ' · associazioni editoriali non mostrate: ' + nE + '. Stessa fonte del Nexus.'));
          if (keys.length) rs.appendChild(c.btn('d-btn', 'Apri nel TVA Nexus', function () { go({ v: 'nx', c: st.id }); }));
          pt.build();
        }, true);
      })();
      var fd = c.h('details', 'd-fold d-chk'); fd.appendChild(c.h('summary', '', 'Controllo dei dati')); var dv = c.h('div'); fd.appendChild(dv);
      if (notes.length) { var ul = c.h('ul'); notes.forEach(function (n) { ul.appendChild(c.h('li', '', n)); }); dv.appendChild(ul); } else dv.appendChild(c.h('p', 'soft', 'Nessuna incongruenza rilevata dai controlli automatici.'));
      fd.dataset.pane = 'fon'; main.appendChild(fd); pt.build();
    });
  }


  /* ---------- D2: Progressione come cruscotto (solo presentazione; regole, XP e registro restano di a5) ---------- */
  function enhancePR(c) {
    var b = c.body, root = b.querySelector('.a5-root'); if (!root || root.dataset.d2) return; root.dataset.d2 = '1'; root.classList.add('d-pr'); var h = c.h;
    var cards = root.querySelectorAll('.a5-colcard'), day = cards[0], how = cards[1], big = day && day.querySelector('.a5-big'), m = big && /(\d+)\s*\/\s*(\d+)/.exec(big.textContent);
    if (day && m) { var bar = h('div', 'd-xpbar'), fi = h('i'); fi.style.width = Math.min(100, Math.round(+m[1] / +m[2] * 100)) + '%'; bar.appendChild(fi); bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuenow', m[1]); bar.setAttribute('aria-valuemax', m[2]); bar.setAttribute('aria-label', 'XP di esplorazione di oggi'); big.after(bar); }
    if (how) { var dt = h('details', 'd-fold d-how'); dt.appendChild(h('summary', '', 'Come si guadagnano gli XP')); var kids = Array.prototype.slice.call(how.childNodes).filter(function (n) { return !(n.classList && n.classList.contains('kick')); }); kids.forEach(function (n) { dt.appendChild(n); }); how.textContent = ''; how.classList.add('d-howwrap'); how.appendChild(dt); }
    var bads = Array.prototype.slice.call(root.querySelectorAll('.a5-badge')), got = bads.filter(function (x) { return x.classList.contains('got'); }), nxt = bads.filter(function (x) { return !x.classList.contains('got') && !x.classList.contains('lock'); }).slice(0, 3);
    var tiles = h('div', 'd-prtiles'); var txt = root.textContent, mm = /Hub completati: (\d+) · Universi completati: (\d+) · Relazioni narrative seguite: (\d+)/.exec(txt), me = /Dossier esplorati: (\d+) su (\d+)/.exec(txt);
    [[me ? me[1] : '–', 'dossier esplorati' + (me ? ' su ' + me[2] : '')], [mm ? mm[2] : '–', 'universi completati'], [mm ? mm[1] : '–', 'hub completati'], [got.length + ' / ' + bads.length, 'distintivi ottenuti'], [mm ? mm[3] : '–', 'relazioni seguite']].forEach(function (x) { var d = h('div'); d.appendChild(h('b', '', x[0])); d.appendChild(h('small', '', x[1])); tiles.appendChild(d); });
    (day || root.firstChild).after(tiles);
    if (nxt.length) { var nx = h('div', 'a5-colcard d-next'); nx.appendChild(h('span', 'kick', 'Prossimi traguardi')); nxt.forEach(function (x) { var r = h('div', 'd-nrow'); var t = x.querySelector('.a5-bt'); r.appendChild(h('b', '', t && t.querySelector('b') ? t.querySelector('b').textContent : '')); var sm = t ? t.querySelectorAll('small') : []; r.appendChild(h('small', '', sm.length ? sm[sm.length - 1].textContent : '')); nx.appendChild(r); }); tiles.after(nx); }
    var bh = Array.prototype.slice.call(root.querySelectorAll('h2')).filter(function (x) { return /Badge/.test(x.textContent); })[0];
    if (bh && got.length + nxt.length < bads.length) { var wrap = h('details', 'd-fold'); wrap.open = true; wrap.appendChild(h('summary', '', 'Tutti i distintivi (' + got.length + ' ottenuti)')); bads.forEach(function (x) { wrap.appendChild(x); }); bh.replaceWith(wrap); }
    /* D3: quattro schede (Oggi · Statistiche · Distintivi · Regole). Stessi nodi, stessi dati: cambia solo cosa e' visibile. */
    var kids = Array.prototype.slice.call(root.children), distOn = false;
    kids.forEach(function (e) {
      if (e.tagName === 'H1') return;
      if (e === day || e === tiles || e.classList.contains('d-next')) { e.dataset.pane = 'oggi'; return; }
      if (e.classList.contains('d-howwrap')) { e.dataset.pane = 'regole'; return; }
      if (e.tagName === 'DETAILS' || e.classList.contains('a5-badge') || (e.tagName === 'H2' && /Badge/.test(e.textContent))) distOn = true;
      e.dataset.pane = distOn ? 'dist' : 'stat';
    });
    var pt = paneTabs(c, root, [['oggi', 'Oggi'], ['stat', 'Statistiche'], ['dist', 'Distintivi'], ['regole', 'Regole']]); pt.build(); var h1 = root.querySelector('h1'); if (h1) h1.after(pt.el); else root.insertBefore(pt.el, root.firstChild);
  }
  function enhancePF(c) {
    var root = c.body.querySelector('.a5-root'); if (!root || root.dataset.d3) return; root.dataset.d3 = '1'; root.classList.add('d-pf'); var kids = Array.prototype.slice.call(root.children), hs = kids.filter(function (e) { return e.tagName === 'H2'; });
    if (hs.length < 2) return; var key = 'pre';
    kids.forEach(function (e) { if (e === hs[0]) key = 'pre'; else if (e === hs[1]) key = 'rac'; if (e.tagName === 'H1' || (e.tagName === 'P' && kids.indexOf(e) < kids.indexOf(hs[0]))) return; e.dataset.pane = key; });
    var pt = paneTabs(c, root, [['pre', 'Preferiti'], ['rac', 'Raccolte']]); pt.build(); var anchor = kids.filter(function (e) { return e.tagName === 'H1'; })[0]; var after = kids[kids.indexOf(hs[0]) - 1] || anchor; if (after) after.after(pt.el); else root.insertBefore(pt.el, root.firstChild);
  }

  /* ---------- avvolgimento del render + pelle sulle altre viste ---------- */
  var DV = { home: renderHome, mv: renderMv, nx: renderNx, cls: renderCls, cat0: renderCat0 };
  var origRender = A3.render, origLabel = A3.label;
  A3.render = function () {
    var c = C(), v = c.A3().v; ctxClasses();
    if (!on() || !DV[v]) { if (!on()) c.body.classList.remove('d-on'); return origRender.apply(this, arguments); }
    c.body.className = 'a2-scroll a3 d-on'; c.body.textContent = ''; c.body.appendChild(c.h('div', 'a3-load', 'Caricamento…'));
    A3.ensure(function () { var c2 = C(); if (c2.A3().v !== v) return; DV[v](c2); ensureNav(c2); });
  };
  A3.label = function (s) { var a = s.a3 || {}; if (on() && a.v === 'cls') return 'Come leggere i numeri'; if (on() && a.v === 'cat0') return 'Catalogo'; return origLabel ? origLabel.call(this, s) : 'TVA Atlas'; };
  function sync() {
    var c = C(), b = c.body; if (b) ensureNav(c); if (!b || !b.classList.contains('a3')) return; var v = c.A3().v;
    if (on()) { if (!b.classList.contains('d-on')) b.classList.add('d-on'); if (v === 'dos' || v === 'hub') { if (v === 'dos') enhanceDossier(c, c.A3()); } else b.classList.remove('d-dos'); if (v === 'pr') enhancePR(c); if (v === 'pf') enhancePF(c);
      if ((v === 'pc' || v === 'cp') && !b.querySelector(':scope > .d-seg')) b.insertBefore(segBar(c, v), b.firstChild);
      if (v === 'cat' && !b.querySelector(':scope > .d-c0back')) { var bk = c.h('div', 'd-c0back'); bk.appendChild(c.btn('d-btn ghost d-sm', '‹ Tutte le categorie', function () { tabTo({ v: 'cat0' }); })); b.insertBefore(bk, b.firstChild); } }
    else if (v === 'home' && b.querySelector('.a3-hero') && !b.querySelector('.d-switch')) { var s = c.btn('d-btn d-switch', 'Prova la nuova interfaccia', function () { setOn(true); A3.render(); }, { style: 'margin:10px 16px' }); b.insertBefore(s, b.firstChild); }
  }
  try { var mo = new W.MutationObserver(function () { if (mo.t) return; mo.t = W.requestAnimationFrame(function () { mo.t = 0; try { sync(); } catch (e) { /* ok */ } }); }); var tb0 = C().body; mo.observe(tb0, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } catch (e) { /* ok */ }
  A3.d = { on: on, setOn: setOn, classes: CL, countsByClass: function () { return countsByClass(C()); } };
})();
