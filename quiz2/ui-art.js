/* TVA Quiz 2.0 · Q7 Final Device Polish — arte originale del Quiz: 8 emblemi dei gradi (medaglioni metallici) e 9 copertine dei mondi (composizioni a strati).
   Grammatica ripresa dalla Centrale TVA (Evolution: lunetta metallica a tre toni, tacche, quadrante smaltato, figura a rilievo, riflesso · Campagne: sfondo sfumato, nebulose, stelle,
   motivo principale con bagliore, dettagli a strati). Solo grafica: nessun dato salvato, nessuna regola; marcatura statica interna (nessun testo dell'utente nell'SVG).
   API: tvaQuizArt.grade(n, px, state) → <svg> (n 1..8, state 'lock' = spento) · tvaQuizArt.cover(worldId, color, state) → <svg> · tvaQuizArt.NAMES.
   `tvaQuizIcons.grade/.cover` delegano qui quando il modulo è presente; altrimenti restano le versioni semplici di Q7 (ripiego). Animazioni solo transform/opacity (ui.css), ferme con movimento ridotto. */
(function (root) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', uid = 0, P = Math.PI;
  function f1(n) { return (Math.round(n * 10) / 10).toString(); }
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function hx(a) { return '#' + a.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function mix(a, b, t) { var x = rgb(a), y = rgb(b); return hx([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]); }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mk(inner, px, vb, cls, label) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', vb); s.setAttribute('focusable', 'false'); s.setAttribute('class', cls);
    if (px) { s.setAttribute('width', px); s.setAttribute('height', px); }
    if (label) { s.setAttribute('role', 'img'); s.setAttribute('aria-label', label); } else s.setAttribute('aria-hidden', 'true');
    s.innerHTML = inner; return s;
  }
  function lg(id, m, vertical) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (vertical ? 0 : 1) + '" y2="1"><stop offset="0" stop-color="' + m[0] + '"/><stop offset=".5" stop-color="' + m[1] + '"/><stop offset="1" stop-color="' + m[2] + '"/></linearGradient>'; }
  function rg(id, a, b, cx, cy, r) { return '<radialGradient id="' + id + '" cx="' + (cx || .5) + '" cy="' + (cy || .5) + '" r="' + (r || .7) + '"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></radialGradient>'; }
  function glowG(id, c, op) { return '<radialGradient id="' + id + '" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="' + c + '" stop-opacity="' + op + '"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>'; }
  function star(n, r1, r2, rot, cx, cy) { var o = [], i, r, a; cx = cx === undefined ? 50 : cx; cy = cy === undefined ? 50 : cy; for (i = 0; i < n * 2; i++) { r = i % 2 ? r2 : r1; a = (rot === undefined ? -P / 2 : rot) + i * P / n; o.push(f1(cx + r * Math.cos(a)) + ',' + f1(cy + r * Math.sin(a))); } return o.join(' '); }
  function ticks(n, r1, r2, c, w, op, big) { var s = '', i, a, b, ra; for (i = 0; i < n; i++) { a = i / n * P * 2; b = big && i % big === 0; ra = b ? r2 - 2 : r2; s += '<line x1="' + f1(50 + r1 * Math.cos(a)) + '" y1="' + f1(50 + r1 * Math.sin(a)) + '" x2="' + f1(50 + ra * Math.cos(a)) + '" y2="' + f1(50 + ra * Math.sin(a)) + '" stroke="' + c + '" stroke-width="' + (b ? w * 1.7 : w) + '" opacity="' + op + '"/>'; } return s; }
  function arcP(r, a0, a1, cx, cy) { cx = cx === undefined ? 50 : cx; cy = cy === undefined ? 50 : cy; return 'M' + f1(cx + r * Math.cos(a0)) + ' ' + f1(cy + r * Math.sin(a0)) + 'A' + r + ' ' + r + ' 0 ' + (a1 - a0 > P ? 1 : 0) + ' 1 ' + f1(cx + r * Math.cos(a1)) + ' ' + f1(cy + r * Math.sin(a1)); }

  /* ================= 8 EMBLEMI DEI GRADI ================= */
  var NAMES = ['Iniziato del Multiverso', 'Apprendista dell’Archivio', 'Custode della Conoscenza', 'Ricercatore dell’Archivio', 'Maestro del Multiverso', 'Erudito Marvel', 'Enciclopedia Vivente', 'Onnisciente'];
  var BRONZE_D = ['#e9b88a', '#a2622c', '#4a260f'], BRONZE = ['#f6cfa6', '#c47c3c', '#5a2f13'], SILVER = ['#ffffff', '#b9c2d2', '#525d72'], GOLD = ['#fff3cc', '#dfb561', '#73491a'], PLAT = ['#ffffff', '#dbe2ee', '#68758b'], OFF = ['#6a604d', '#453d2f', '#26211a'];
  var METAL = [BRONZE_D, BRONZE, SILVER, SILVER, GOLD, GOLD, PLAT, PLAT];
  var DIAL = [['#3d2a17', '#16100a'], ['#43301b', '#170f08'], ['#1f3050', '#0a111f'], ['#223559', '#0a1220'], ['#38235a', '#140b26'], ['#3d2762', '#150a27'], ['#521c27', '#1b090d'], ['#43330e', '#130d02']];
  var HUE = ['#e8a05a', '#e8a05a', '#7db7ff', '#7db7ff', '#c9a3ff', '#c9a3ff', '#ff8f9c', '#ffd36b'];
  function fig(n, L, M, D, A, got) {   /* figura a rilievo (3 toni) nel quadrante: centro 50,50, raggio utile ≈ 26 */
    var o = '', sw = function (c, w) { return ' fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"'; };
    if (n === 1) {   /* varco appena aperto */
      o += '<circle cx="50" cy="50" r="19"' + sw(M, 3) + '/><circle cx="50" cy="50" r="12"' + sw(L, 1.6) + ' opacity=".8"/><circle cx="50" cy="50" r="5.6" fill="' + (got ? A : L) + '"/><circle cx="48.4" cy="48.4" r="1.8" fill="#fff" opacity=".7"/>';
    } else if (n === 2) {   /* libro aperto */
      o += '<path d="M28 38c8-4 15-4 22 1 7-5 14-5 22-1v25c-8-4-15-4-22 1-7-5-14-5-22-1z" fill="' + D + '" stroke="' + M + '" stroke-width="2" stroke-linejoin="round"/><path d="M50 39v25" stroke="' + L + '" stroke-width="2"/><path d="M33 45c5-1.6 9-1.4 13 .4M33 51c5-1.6 9-1.4 13 .4M54 45.4c4-1.8 8-2 13-.4M54 51.4c4-1.8 8-2 13-.4" stroke="' + L + '" stroke-width="1.5" stroke-linecap="round" opacity=".8" fill="none"/><circle cx="50" cy="31" r="3.4" fill="' + (got ? A : L) + '"/>';
    } else if (n === 3) {   /* chiave del custode */
      o += '<circle cx="50" cy="38" r="10" fill="' + D + '" stroke="' + L + '" stroke-width="3.2"/><circle cx="50" cy="38" r="3.6" fill="' + (got ? A : L) + '"/><path d="M50 48v24M50 62h8M50 70h6" stroke="' + L + '" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M50 48v24" stroke="' + M + '" stroke-width="1.2" opacity=".8"/>';
    } else if (n === 4) {   /* lente sull'archivio */
      o += '<path d="M27 30h20M27 38h14M27 46h10" stroke="' + M + '" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".85"/><circle cx="55" cy="49" r="15" fill="' + D + '" fill-opacity=".55" stroke="' + L + '" stroke-width="3.6"/><path d="M66 60l11 11" stroke="' + L + '" stroke-width="5.4" stroke-linecap="round"/><path d="M47 44a9 9 0 0112-3" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".55"/><circle cx="55" cy="49" r="4" fill="' + (got ? A : L) + '"/>';
    } else if (n === 5) {   /* stella in orbita */
      o += '<ellipse cx="50" cy="50" rx="27" ry="10.5" transform="rotate(-24 50 50)"' + sw(M, 1.8) + '/><polygon points="' + star(5, 17, 7.4, -P / 2) + '" fill="' + L + '" stroke="' + D + '" stroke-width="1" stroke-linejoin="round"/><polygon points="' + star(5, 17, 7.4, -P / 2) + '" fill="' + M + '" opacity=".4" transform="translate(1.2 1.6)"/><circle cx="73" cy="38" r="3.2" fill="' + (got ? A : L) + '"/><circle cx="27" cy="62" r="2.6" fill="' + L + '"/>';
    } else if (n === 6) {   /* alloro dell'erudito */
      var leaves = '', i, y, x;
      for (i = 0; i < 6; i++) { y = 66 - i * 7.6; x = 29 + Math.sin(i * .55) * 2.2 - i * .6; leaves += '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="2.6" ry="5" transform="rotate(' + (-34 + i * 8) + ' ' + f1(x) + ' ' + f1(y) + ')" fill="' + L + '" stroke="' + D + '" stroke-width=".7"/><ellipse cx="' + f1(100 - x) + '" cy="' + f1(y) + '" rx="2.6" ry="5" transform="rotate(' + (34 - i * 8) + ' ' + f1(100 - x) + ' ' + f1(y) + ')" fill="' + L + '" stroke="' + D + '" stroke-width=".7"/>'; }
      o += '<path d="M31 68C21 56 21 40 30 30M69 68C79 56 79 40 70 30" stroke="' + M + '" stroke-width="2" fill="none" stroke-linecap="round"/>' + leaves + '<polygon points="' + star(5, 11.5, 5, -P / 2, 50, 49) + '" fill="' + (got ? A : L) + '" stroke="' + D + '" stroke-width=".9" stroke-linejoin="round"/>';
    } else if (n === 7) {   /* sfera armillare */
      o += '<circle cx="50" cy="50" r="22"' + sw(M, 2) + '/><ellipse cx="50" cy="50" rx="22" ry="8.6" transform="rotate(-28 50 50)"' + sw(L, 2.6) + '/><ellipse cx="50" cy="50" rx="22" ry="8.6" transform="rotate(32 50 50)"' + sw(L, 2.6) + ' opacity=".8"/><ellipse cx="50" cy="50" rx="8.6" ry="22"' + sw(M, 1.6) + ' opacity=".75"/><circle cx="50" cy="50" r="5.4" fill="' + (got ? A : L) + '" stroke="' + D + '" stroke-width="1"/><circle cx="71" cy="39" r="2.6" fill="' + L + '"/><circle cx="29" cy="61" r="2.6" fill="' + L + '"/><circle cx="50" cy="28" r="2.2" fill="' + L + '"/>';
    } else {   /* occhio che tutto vede: gemma sfaccettata + corona */
      o += '<path d="M24 52c8-14 18-20 26-20s18 6 26 20c-8 14-18 20-26 20S32 66 24 52z" fill="' + D + '" stroke="' + L + '" stroke-width="2.6" stroke-linejoin="round"/><circle cx="50" cy="52" r="11.4" fill="' + (got ? A : M) + '" stroke="' + L + '" stroke-width="1.6"/><path d="M50 41l9 11-9 11-9-11zM41 52h18M50 41v22" stroke="#fff" stroke-width="1" fill="none" opacity=".6"/><path d="M42 49l4-5 3 4z" fill="#fff" opacity=".7"/><path d="M34 29l4 6M50 24v8M66 29l-4 6" stroke="' + L + '" stroke-width="2.4" stroke-linecap="round"/>';
    }
    return o;
  }
  function outline(n, u) {   /* sagoma esterna per grado: la forma dice il livello */
    var f = 'url(#' + u + 'b)';
    if (n === 1) return '<circle cx="50" cy="50" r="45" fill="' + f + '"/>';
    if (n === 2) return '<circle cx="50" cy="50" r="45" fill="' + f + '"/><circle cx="50" cy="50" r="46.6" fill="none" stroke="url(#' + u + 'r)" stroke-width="2.4" stroke-dasharray="1.2 3.2" stroke-linecap="round"/>';
    if (n === 3) return '<path d="M50 4l37 14v30c0 24-16 40-37 48C29 88 13 72 13 48V18z" fill="' + f + '" stroke="url(#' + u + 'r)" stroke-width="1.2" stroke-linejoin="round"/>';
    if (n === 4) return '<path d="M50 3L89 25v50L50 97 11 75V25z" fill="' + f + '" stroke="url(#' + u + 'r)" stroke-width="1.2" stroke-linejoin="round"/>';
    if (n === 5) return '<polygon points="' + star(8, 49, 44.6, -P / 2 + P / 16) + '" fill="' + f + '" stroke="url(#' + u + 'r)" stroke-width="1" stroke-linejoin="round"/>';
    if (n === 6) return '<polygon points="' + star(14, 49, 43.6, -P / 2) + '" fill="' + f + '" stroke="url(#' + u + 'r)" stroke-width="1" stroke-linejoin="round"/>';
    if (n === 7) return '<path d="M30 70L21 98L36 91L45 99L50 74Z" fill="#7a2a2a"/><path d="M70 70L79 98L64 91L55 99L50 74Z" fill="#5b1d1d"/><polygon points="' + star(16, 49, 42.4, -P / 2) + '" fill="' + f + '" stroke="url(#' + u + 'r)" stroke-width="1" stroke-linejoin="round"/>';
    return '<path d="M28 70L18 99L35 91L45 100L50 74Z" fill="#8a2f2f"/><path d="M72 70L82 99L65 91L55 100L50 74Z" fill="#661f1f"/><polygon points="' + star(24, 49.6, 43.4, -P / 2) + '" fill="' + f + '" stroke="url(#' + u + 'r)" stroke-width="1" stroke-linejoin="round"/>';
  }
  function grade(n, px, state) {
    n = Math.max(1, Math.min(8, n | 0 || 1)); var got = state !== 'lock', M = got ? METAL[n - 1] : OFF, u = 'qa' + (++uid), D = got ? DIAL[n - 1] : ['#2a241a', '#15120d'], A = got ? HUE[n - 1] : '#7a6d56', b = '', d = '';
    d += lg(u + 'b', M) + lg(u + 'r', [M[2], M[1], M[0]]) + rg(u + 'd', D[0], D[1], .4, .35, .85) + lg(u + 'l', [M[0], M[1], M[2]], true);
    if (n === 8 && got) d += glowG(u + 'g', '#ffe9a8', .55);
    if (n === 8 && got) b += '<circle cx="50" cy="50" r="52" fill="url(#' + u + 'g)"/>';
    b += outline(n, u);
    var ri = n >= 5 ? 35.6 : n === 3 || n === 4 ? 33 : 38.6;
    b += '<circle cx="50" cy="' + (n === 3 ? 47 : 50) + '" r="' + ri + '" fill="url(#' + u + 'r)"/>';
    if (n !== 3 && n !== 4) b += ticks(n >= 5 ? 48 : 60, ri - 3.6, ri - .6, M[0], .7, got ? .8 : .5, 6);
    var cy = n === 3 ? 47 : 50;
    b += '<circle cx="50" cy="' + cy + '" r="' + (ri - 4.4) + '" fill="url(#' + u + 'd)" stroke="#000" stroke-opacity=".5" stroke-width="1.4"/>';
    b += '<g class="qv-fig">' + fig(n, got ? M[0] : OFF[0], got ? M[1] : '#6a5f4a', got ? M[2] : OFF[2], A, got) + '</g>';
    var pips = '', i, pn = Math.min(4, Math.ceil(n / 2)), py = n >= 7 ? 77 : 78;
    for (i = 0; i < pn; i++) { var px0 = 50 + (i - (pn - 1) / 2) * 7.4; pips += '<path d="M' + f1(px0 - 2.6) + ' ' + py + 'L' + f1(px0) + ' ' + (py - 3.8) + 'L' + f1(px0 + 2.6) + ' ' + py + 'L' + f1(px0) + ' ' + (py + 3.8) + 'Z" fill="' + M[0] + '" stroke="' + M[2] + '" stroke-width=".5"/>'; }
    if (n !== 3 && n !== 4) b += '<g class="qv-pips">' + pips + '</g>';
    if (got) b += '<path d="' + arcP(ri + 1.4, P * 1.04, P * 1.52, 50, cy) + '" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".3"/><ellipse cx="38" cy="22" rx="16" ry="6" transform="rotate(-24 38 22)" fill="#fff" opacity=".12"/>';
    if (n === 8 && got) b += '<circle cx="50" cy="6.5" r="3.2" fill="#ffe9a8" stroke="' + M[2] + '" stroke-width=".8" class="qv-pulse"/><circle cx="50" cy="94" r="0" />';
    return mk('<defs>' + d + '</defs><g' + (got ? '' : ' opacity=".85"') + '>' + b + '</g>', px || 64, '0 0 100 102', 'qv-grade qv-medal g' + n + (got ? '' : ' lock'), NAMES[n - 1]);
  }

  /* ================= 9 COPERTINE DEI MONDI (viewBox 400×125, composizioni originali a strati) ================= */
  var W = 400, H = 125, GOLDC = '#E3C79B', AMB = '#F59A23';
  function stars(seed, n, col, x0, x1) { var r = rng(seed), o = '', i, big; for (i = 0; i < n; i++) { big = r() > .93; o += '<circle ' + (big ? 'class="qv-tw" ' : '') + 'cx="' + f1(x0 + r() * (x1 - x0)) + '" cy="' + f1(r() * H) + '" r="' + (big ? 1.2 + r() * .9 : .35 + r() * .8).toFixed(2) + '" fill="' + col + '" opacity="' + (.2 + r() * .55).toFixed(2) + '"' + (big ? ' style="animation-delay:' + (r() * 4).toFixed(1) + 's"' : '') + '/>'; } return o; }
  function bgL(u, c, c2, dark) { return '<linearGradient id="' + u + 'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + mix(dark || '#0b0a10', c, .22) + '"/><stop offset=".55" stop-color="' + (dark || '#0b0a10') + '"/><stop offset="1" stop-color="' + mix(dark || '#0b0a10', c2 || c, .2) + '"/></linearGradient>'; }
  function neb(u, id, cx, cy, r, c, op) { return '<radialGradient id="' + u + id + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '"><stop offset="0" stop-color="' + c + '" stop-opacity="' + op + '"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>'; }
  function blur(u, id, sd) { return '<filter id="' + u + id + '" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation="' + sd + '"/></filter>'; }
  function wb(c, k) { return mix(c, '#ffffff', k || .55); }
  var ART = {
    /* L'Eredità degli Eroi: alba su una sala dei monumenti — sole ad archi, raggi, cinque pilastri e una stella in cima */
    w01: function (u, c) {
      var s = '<defs>' + bgL(u, c, AMB) + neb(u, 'n1', .5, 1, .8, c, .55) + neb(u, 'n2', .5, .9, .5, GOLDC, .4) + blur(u, 'f', 3.4) + '</defs>';
      s += '<rect width="400" height="125" fill="url(#' + u + 'b)"/><rect width="400" height="125" fill="url(#' + u + 'n1)"/><rect width="400" height="125" fill="url(#' + u + 'n2)"/>' + stars(3, 46, '#fff', 0, 400);
      s += '<g class="qv-drift">'; var i, a;
      for (i = 0; i < 15; i++) { a = Math.PI + (i + .5) / 15 * Math.PI; s += '<path d="M200 118L' + f1(200 + 260 * Math.cos(a)) + ' ' + f1(118 + 260 * Math.sin(a)) + '" stroke="' + GOLDC + '" stroke-width="' + (i % 2 ? .6 : 1.4) + '" opacity="' + (i % 2 ? .08 : .13) + '"/>'; }
      s += '</g>';
      [[88, .5, ''], [66, .75, ''], [46, 1, '4 4']].forEach(function (r) { s += '<path d="M' + (200 - r[0]) + ' 118A' + r[0] + ' ' + r[0] + ' 0 0 1 ' + (200 + r[0]) + ' 118" fill="none" stroke="' + c + '" stroke-width="' + (r[0] > 60 ? 1.6 : 2.4) + '" opacity="' + r[1] + '"' + (r[2] ? ' stroke-dasharray="' + r[2] + '"' : '') + '/>'; });
      s += '<circle class="qv-pulse" cx="200" cy="40" r="22" fill="' + GOLDC + '" opacity=".3" filter="url(#' + u + 'f)"/><polygon points="' + star(5, 12, 5, -P / 2, 200, 40) + '" fill="' + wb(GOLDC, .6) + '" stroke="#fff" stroke-opacity=".8" stroke-width=".8"/>';
      [[92, 66, 22], [122, 54, 34], [152, 42, 46], [248, 42, 46], [278, 54, 34], [308, 66, 22]].forEach(function (p, k) { var hgt = 118 - p[1] + 3; s += '<g opacity="' + (.95 - Math.abs(k - 2.5) * .08).toFixed(2) + '"><rect x="' + (p[0] - 9) + '" y="' + p[1] + '" width="18" height="' + hgt + '" fill="#0d0b12" stroke="' + c + '" stroke-width="1.3"/><path d="M' + (p[0] - 9) + ' ' + p[1] + 'h18M' + p[0] + ' ' + (p[1] + 2) + 'v' + (hgt - 4) + '" stroke="' + GOLDC + '" stroke-opacity=".5" stroke-width=".7"/><polygon points="' + star(4, 4.6, 1.8, -P / 2, p[0], p[1] - 6) + '" fill="' + GOLDC + '" opacity=".9"/></g>'; });
      return s + '<path d="M0 118h400v7H0z" fill="#07060a"/><path d="M0 118h400" stroke="' + c + '" stroke-width="1.4" opacity=".8"/>';
    },
    /* L'Archivio Proibito: tre pagine di fumetto sovrapposte con retino, lucchetto sigillato, pagine che volano */
    w02: function (u, c) {
      var s = '<defs>' + bgL(u, c, '#e8742c', '#0d0a06') + neb(u, 'n1', .3, .5, .6, c, .35) + blur(u, 'f', 4) + '<pattern id="' + u + 'h" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.1" fill="' + c + '" opacity=".7"/></pattern></defs>';
      s += '<rect width="400" height="125" fill="url(#' + u + 'b)"/><rect width="400" height="125" fill="url(#' + u + 'n1)"/>' + stars(5, 30, '#fff', 0, 400);
      function page(x, y, w, h, rot, op, panels) { var g = '<g transform="rotate(' + rot + ' ' + (x + w / 2) + ' ' + (y + h / 2) + ')" opacity="' + op + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="#120e08" stroke="' + c + '" stroke-width="1.6"/>'; panels.forEach(function (p) { g += '<rect x="' + (x + p[0]) + '" y="' + (y + p[1]) + '" width="' + p[2] + '" height="' + p[3] + '" fill="' + (p[4] ? 'url(#' + u + 'h)' : 'none') + '" stroke="' + c + '" stroke-width="1" opacity=".9"/>'; }); return g + '</g>'; }
      s += '<g class="qv-drift">' + page(70, 22, 70, 92, -9, .55, [[5, 5, 60, 30, 1], [5, 41, 28, 46, 0], [37, 41, 28, 46, 1]]) + page(260, 16, 74, 96, 8, .6, [[5, 5, 28, 40, 0], [37, 5, 32, 40, 1], [5, 49, 64, 42, 0]]) + page(150, 10, 100, 108, -2, .95, [[6, 6, 88, 34, 1], [6, 46, 40, 56, 0], [52, 46, 42, 24, 0], [52, 74, 42, 28, 1]]) + '</g>';
      s += '<g transform="translate(200 62)"><circle class="qv-pulse" r="22" fill="' + c + '" opacity=".35" filter="url(#' + u + 'f)"/><circle r="17" fill="#0d0a06" stroke="' + GOLDC + '" stroke-width="2"/><path d="M-8 -3v-5a8 8 0 0116 0v5" fill="none" stroke="' + GOLDC + '" stroke-width="2.4" stroke-linecap="round"/><rect x="-10" y="-3" width="20" height="14" rx="2.5" fill="' + c + '" stroke="#fff" stroke-opacity=".7" stroke-width=".9"/><circle cy="3.6" r="2" fill="#0d0a06"/><path d="M0 4.6v3.6" stroke="#0d0a06" stroke-width="1.6"/></g>';
      [[44, 30, -18], [352, 88, 22], [378, 36, 12]].forEach(function (p) { s += '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')" opacity=".7"><rect width="16" height="21" rx="1.6" fill="none" stroke="' + c + '" stroke-width="1.3"/><path d="M3 6h10M3 10h10M3 14h6" stroke="' + c + '" stroke-width=".9"/></g>'; });
      return s;
    },
    /* La Tela del Destino: grande ragnatela decentrata, filo del destino luminoso, tetti in basso, gocce di rugiada */
    w03: function (u, c) {
      var s = '<defs>' + bgL(u, c, '#ff5c5f', '#080a12') + neb(u, 'n1', .7, .4, .6, c, .42) + neb(u, 'n2', .15, .8, .5, '#ff5c5f', .25) + blur(u, 'f', 3.4) + '</defs>';
      s += '<rect width="400" height="125" fill="url(#' + u + 'b)"/><rect width="400" height="125" fill="url(#' + u + 'n1)"/><rect width="400" height="125" fill="url(#' + u + 'n2)"/>' + stars(9, 40, '#fff', 0, 400);
      function web(cx, cy, R, col, op, rot) { var g = '', n = 12, k, j, rr, a, a0, a1, am, sag, d; for (k = 0; k < n; k++) { a = rot + k / n * P * 2; g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + f1(cx + R * 1.35 * Math.cos(a)) + '" y2="' + f1(cy + R * 1.35 * Math.sin(a)) + '" stroke="' + col + '" stroke-width=".9" opacity="' + op + '"/>'; } for (j = 1; j <= 6; j++) { rr = R * j / 6; d = ''; for (k = 0; k < n; k++) { a0 = rot + k / n * P * 2; a1 = rot + (k + 1) / n * P * 2; am = (a0 + a1) / 2; sag = rr * (1 - .16 / (1 + j * .3)); d += (k ? 'L' : 'M') + f1(cx + rr * Math.cos(a0)) + ' ' + f1(cy + rr * Math.sin(a0)) + 'Q' + f1(cx + sag * Math.cos(am)) + ' ' + f1(cy + sag * Math.sin(am)) + ' ' + f1(cx + rr * Math.cos(a1)) + ' ' + f1(cy + rr * Math.sin(a1)); } g += '<path d="' + d + 'Z" fill="none" stroke="' + col + '" stroke-width="' + (1.05 - j * .06).toFixed(2) + '" opacity="' + op + '"/>'; } return g; }
      s += '<g class="qv-drift"><g filter="url(#' + u + 'f)" opacity=".55">' + web(270, 58, 80, c, .8, .12) + '</g>' + web(270, 58, 80, c, .75, .12) + web(300, 66, 66, '#ff5c5f', .5, .4) + '</g>';
      s += '<path d="M270 58C230 50 210 74 168 66S92 34 40 48" fill="none" stroke="' + wb(c, .7) + '" stroke-width="2.2" stroke-linecap="round" filter="url(#' + u + 'f)" opacity=".7"/><path d="M270 58C230 50 210 74 168 66S92 34 40 48" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".85"/>';
      [[270, 58, 4], [168, 66, 2.6], [96, 40, 2.4], [40, 48, 3]].forEach(function (p) { s += '<circle class="qv-pulse" cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] * 2.4 + '" fill="' + wb(c, .6) + '" opacity=".4"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="#fff"/>'; });
      var r = rng(13), i, x, hh; s += '<path d="M0 125V104'; for (i = 0; i < 14; i++) { x = i * 30; hh = 90 + r() * 22; s += 'H' + (x + 8) + 'V' + f1(hh) + 'H' + (x + 22) + 'V104'; } s += 'H400V125z" fill="#05060b" stroke="' + c + '" stroke-opacity=".5" stroke-width="1"/>';
      return s;
    },
    /* L'Alba dei Mutanti: doppia elica che sale verso l'alba, raggi, scintille di energia */
    w04: function (u, c) {
      var s = '<defs>' + bgL(u, c, '#b48ae0', '#070b0d') + neb(u, 'n1', .5, 1.05, .75, c, .6) + neb(u, 'n2', .85, .2, .5, '#b48ae0', .3) + blur(u, 'f', 3) + '</defs>';
      s += '<rect width="400" height="125" fill="url(#' + u + 'b)"/><rect width="400" height="125" fill="url(#' + u + 'n1)"/><rect width="400" height="125" fill="url(#' + u + 'n2)"/>' + stars(17, 34, '#fff', 0, 400);
      var i, a; s += '<g class="qv-drift">'; for (i = 0; i < 13; i++) { a = Math.PI + (i + .5) / 13 * Math.PI; s += '<path d="M200 128L' + f1(200 + 280 * Math.cos(a)) + ' ' + f1(128 + 280 * Math.sin(a)) + '" stroke="' + wb(c, .5) + '" stroke-width="1.2" opacity="' + (i % 2 ? .06 : .12) + '"/>'; } s += '</g>';
      var A = [], B = [], N = 44, t, x, y1, y2, d1 = '', d2 = '';
      for (i = 0; i <= N; i++) { t = i / N; x = 40 + t * 320; y1 = 62 + Math.sin(t * P * 4.6) * 40; y2 = 62 - Math.sin(t * P * 4.6) * 40; d1 += (i ? 'L' : 'M') + f1(x) + ' ' + f1(y1); d2 += (i ? 'L' : 'M') + f1(x) + ' ' + f1(y2); A.push([x, y1]); B.push([x, y2]); }
      for (i = 2; i < N; i += 2) { var dep = Math.abs(A[i][1] - B[i][1]) / 80; s += '<line x1="' + f1(A[i][0]) + '" y1="' + f1(A[i][1]) + '" x2="' + f1(B[i][0]) + '" y2="' + f1(B[i][1]) + '" stroke="' + wb(c, .4) + '" stroke-width="' + (.8 + dep * 1.2).toFixed(2) + '" opacity="' + (.25 + dep * .5).toFixed(2) + '"/>'; }
      s += '<g filter="url(#' + u + 'f)" opacity=".75"><path d="' + d1 + '" fill="none" stroke="' + c + '" stroke-width="7"/><path d="' + d2 + '" fill="none" stroke="#b48ae0" stroke-width="7"/></g><path d="' + d2 + '" fill="none" stroke="#b48ae0" stroke-width="3" stroke-linecap="round"/><path d="' + d1 + '" fill="none" stroke="' + wb(c, .35) + '" stroke-width="3.4" stroke-linecap="round"/><path d="' + d1 + '" fill="none" stroke="#fff" stroke-width=".9" opacity=".7"/>';
      var r = rng(21); for (i = 0; i < 20; i++) s += '<circle class="qv-tw" cx="' + f1(30 + r() * 340) + '" cy="' + f1(8 + r() * 110) + '" r="' + (.8 + r() * 1.7).toFixed(1) + '" fill="' + (r() > .5 ? wb(c, .6) : '#d8c0ff') + '" opacity=".85" style="animation-delay:' + (r() * 3).toFixed(1) + 's"/>';
      return s + '<path d="M0 125h400v-5c-90-7-310-7-400 0z" fill="#05090a" opacity=".9"/>';
    },
    /* Il Protocollo Avengers: sei nodi di squadra attorno a un faro, orbite, griglia tattica esagonale */
    w05: function (u, c) {
      var s = '<defs>' + bgL(u, c, '#4fa8ff', '#070a12') + neb(u, 'n1', .5, .5, .55, c, .4) + neb(u, 'n2', .1, .1, .5, '#4fa8ff', .28) + blur(u, 'f', 3.6) + '</defs>';
      s += '<rect width="400" height="125" fill="url(#' + u + 'b)"/><rect width="400" height="125" fill="url(#' + u + 'n1)"/><rect width="400" height="125" fill="url(#' + u + 'n2)"/>' + stars(23, 40, '#fff', 0, 400);
      var hex = '', i, j, hx0, hy0; for (j = 0; j < 4; j++) for (i = 0; i < 17; i++) { hx0 = i * 26 + (j % 2 ? 13 : 0) - 6; hy0 = j * 30 + 4; hex += '<path d="M' + f1(hx0) + ' ' + f1(hy0 - 14) + 'l12 7v14l-12 7-12-7v-14z" opacity="' + (.06 + ((i * 7 + j * 3) % 5) * .012).toFixed(3) + '"/>'; }
      s += '<g fill="none" stroke="' + c + '" stroke-width=".8">' + hex + '</g>';
      s += '<g class="qv-drift"><ellipse cx="200" cy="62" rx="150" ry="46" fill="none" stroke="' + c + '" stroke-width="1" stroke-dasharray="3 6" opacity=".5"/><ellipse cx="200" cy="62" rx="100" ry="30" fill="none" stroke="' + c + '" stroke-width="1.2" opacity=".45" transform="rotate(-8 200 62)"/></g>';
      var nodes = []; for (i = 0; i < 6; i++) { var an = -P / 2 + i * P / 3; nodes.push([200 + 78 * Math.cos(an) * 1.5, 62 + 78 * Math.sin(an) * .55]); }
      nodes.forEach(function (p, k) { s += '<path d="M200 62L' + f1(p[0]) + ' ' + f1(p[1]) + '" stroke="' + wb(c, .4) + '" stroke-width="1.1" opacity=".55"/><path d="M' + f1(p[0]) + ' ' + f1(p[1]) + 'L' + f1(nodes[(k + 1) % 6][0]) + ' ' + f1(nodes[(k + 1) % 6][1]) + '" stroke="' + c + '" stroke-width=".9" stroke-dasharray="2 4" opacity=".6"/>'; });
      nodes.forEach(function (p, k) { s += '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="9" fill="#090c14" stroke="' + (k % 2 ? c : GOLDC) + '" stroke-width="1.8"/><circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="3.2" fill="' + (k % 2 ? wb(c, .5) : GOLDC) + '"/>'; });
      s += '<circle class="qv-pulse" cx="200" cy="62" r="30" fill="' + c + '" opacity=".45" filter="url(#' + u + 'f)"/><circle cx="200" cy="62" r="17" fill="#090c14" stroke="' + GOLDC + '" stroke-width="2.2"/><polygon points="' + star(6, 11, 5, -P / 2, 200, 62) + '" fill="' + wb(c, .55) + '" stroke="#fff" stroke-opacity=".8" stroke-width=".8"/>';
      s += '<circle cx="62" cy="96" r="7" fill="#0e1830" stroke="' + c + '" stroke-opacity=".7"/><circle cx="346" cy="24" r="4.4" fill="#0e1830" stroke="' + c + '" stroke-opacity=".7"/>';
      return s;
    },
    /* Incursione: due mondi che si scontrano, fiamma di collisione, crepe e detriti */
    w06: function (u, c) {
      var s = '<defs>' + bgL(u, c, '#e5584b', '#06100e') + neb(u, 'n1', .5, .5, .55, '#fff6df', .5) + blur(u, 'f', 4) + '<clipPath id="' + u + 'k1"><circle cx="150" cy="62" r="50"/></clipPath><clipPath id="' + u + 'k2"><circle cx="250" cy="62" r="50"/></clipPath>' + rg(u + 'w1', '#6b1a22', '#1a0a0d', .4, .4, .7) + rg(u + 'w2', mix('#0a2a28', c, .5), '#06100e', .6, .4, .7) + '</defs>';
      s += '<rect width="400" height="125" fill="url(#' + u + 'b)"/>' + stars(29, 44, '#fff', 0, 400);
      s += '<circle cx="150" cy="62" r="50" fill="url(#' + u + 'w1)" stroke="#e5584b" stroke-width="1.6"/><circle cx="250" cy="62" r="50" fill="url(#' + u + 'w2)" stroke="' + c + '" stroke-width="1.6"/>';
      s += '<g clip-path="url(#' + u + 'k1)" opacity=".5" fill="none" stroke="#e5584b"><path d="M110 40c12-8 26 2 40-4s24 4 36 0M104 66c16 6 30-6 46 0s30 6 44-2M112 88c10-6 24 0 36-4"/></g><g clip-path="url(#' + u + 'k2)" opacity=".5" fill="none" stroke="' + wb(c, .3) + '"><path d="M210 44c12-6 26 4 40-2s24 2 40-2M206 70c16 6 30-6 46 0s30 6 42-2M214 90c10-6 24 0 36-4"/></g>';
      s += '<ellipse class="qv-pulse" cx="200" cy="62" rx="30" ry="62" fill="url(#' + u + 'n1)"/><path d="M200 6l-9 26 13 8-11 24 14 10-10 22 8 20" fill="none" stroke="#fff6df" stroke-width="2.4" stroke-linejoin="round"/><path d="M200 6l-9 26 13 8-11 24 14 10-10 22 8 20" fill="none" stroke="' + AMB + '" stroke-width="9" opacity=".3" stroke-linejoin="round" filter="url(#' + u + 'f)"/>';
      s += '<path d="M191 32l-20 8M204 40l22-10M193 64l-26 6M207 74l24 4" stroke="#fff6df" stroke-width="1" opacity=".7"/>';
      var r = rng(33), i; for (i = 0; i < 16; i++) s += '<path d="M' + f1(170 + r() * 60) + ' ' + f1(14 + r() * 98) + 'l' + f1(2 + r() * 5) + ' ' + f1(-3 + r() * 6) + 'l' + f1(-3 + r() * 5) + ' ' + f1(2 + r() * 4) + 'z" fill="' + (r() > .5 ? '#e5584b' : c) + '" opacity=".85"/>';
      return s;
    },
    /* Universi Perduti: fotogrammi alla deriva con perforazioni, segnale che si spegne, pianeti spenti */
    w07: function (u, c) {
      var s = '<defs>' + bgL(u, c, '#e8a05a', '#0a0910') + neb(u, 'n1', .3, .6, .6, c, .35) + neb(u, 'n2', .85, .3, .5, '#e8a05a', .2) + blur(u, 'f', 3) + '</defs>';
      s += '<rect width="400" height="125" fill="url(#' + u + 'b)"/><rect width="400" height="125" fill="url(#' + u + 'n1)"/><rect width="400" height="125" fill="url(#' + u + 'n2)"/>' + stars(37, 36, '#fff', 0, 400);
      function frame(x, y, w, h, rot, op, ac) { var g = '<g transform="rotate(' + rot + ' ' + (x + w / 2) + ' ' + (y + h / 2) + ')" opacity="' + op + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="#0c0a12" stroke="' + ac + '" stroke-width="1.5"/><rect x="' + (x + 7) + '" y="' + (y + 9) + '" width="' + (w - 14) + '" height="' + (h - 18) + '" fill="none" stroke="' + ac + '" stroke-width=".9" opacity=".7"/>', i; for (i = 0; i < 5; i++) g += '<rect x="' + (x + 2) + '" y="' + (y + 6 + i * (h - 14) / 5) + '" width="3.4" height="4.4" rx=".8" fill="' + ac + '" opacity=".7"/><rect x="' + (x + w - 5.4) + '" y="' + (y + 6 + i * (h - 14) / 5) + '" width="3.4" height="4.4" rx=".8" fill="' + ac + '" opacity=".7"/>'; return g + '</g>'; }
      s += '<g class="qv-drift">' + frame(28, 26, 64, 76, -12, .5, c) + frame(300, 20, 70, 80, 10, .55, '#e8a05a') + frame(140, 14, 120, 96, 3, .95, c) + '</g>';
      s += '<g transform="translate(200 62)"><circle r="26" fill="none" stroke="' + c + '" stroke-width="1.4" stroke-dasharray="3 5" opacity=".7"/><circle r="14" fill="none" stroke="' + wb(c, .4) + '" stroke-width="1.8"/><circle class="qv-pulse" r="5" fill="' + wb(c, .7) + '"/><path d="M-26 0h-20M26 0h20M0 -26v-14M0 26v14" stroke="' + c + '" stroke-width="1" opacity=".6"/></g>';
      var i; for (i = 0; i < 9; i++) s += '<path d="M' + (150 + i * 12) + ' ' + (22 + (i * 17) % 70) + 'h' + (8 + (i * 5) % 14) + '" stroke="#fff" stroke-width=".8" opacity="' + (.08 + (i % 3) * .05).toFixed(2) + '"/>';
      s += '<circle cx="58" cy="100" r="9" fill="#14111c" stroke="' + c + '" stroke-opacity=".5"/><circle cx="352" cy="102" r="6" fill="#14111c" stroke="#e8a05a" stroke-opacity=".5"/>';
      return s;
    },
    /* Universi Animati: fogli di cel sovrapposti, tratto d'inchiostro, macchie di colore e scia di movimento */
    w08: function (u, c) {
      var s = '<defs>' + bgL(u, c, '#ff6fb1', '#0d0810') + neb(u, 'n1', .65, .5, .6, c, .38) + neb(u, 'n2', .15, .3, .5, '#ff6fb1', .3) + blur(u, 'f', 3.4) + '</defs>';
      s += '<rect width="400" height="125" fill="url(#' + u + 'b)"/><rect width="400" height="125" fill="url(#' + u + 'n1)"/><rect width="400" height="125" fill="url(#' + u + 'n2)"/>' + stars(41, 26, '#fff', 0, 400);
      function cel(x, y, w, h, rot, ac, op) { return '<g transform="rotate(' + rot + ' ' + (x + w / 2) + ' ' + (y + h / 2) + ')" opacity="' + op + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="9" fill="' + ac + '" fill-opacity=".1" stroke="' + ac + '" stroke-width="1.6"/><path d="M' + (x + 8) + ' ' + (y + 8) + 'h8M' + (x + 8) + ' ' + (y + 8) + 'v8" stroke="' + ac + '" stroke-width="1.4"/></g>'; }
      s += '<g class="qv-drift">' + cel(70, 30, 120, 76, -8, '#ff6fb1', .6) + cel(112, 22, 130, 82, -2, c, .75) + cel(160, 14, 140, 90, 6, '#ffd36b', .85) + '</g>';
      s += '<path d="M100 92C150 30 190 112 230 56S300 24 336 52" fill="none" stroke="' + c + '" stroke-width="9" stroke-linecap="round" opacity=".35" filter="url(#' + u + 'f)"/><path d="M100 92C150 30 190 112 230 56S300 24 336 52" fill="none" stroke="#fff6df" stroke-width="3.6" stroke-linecap="round"/><path d="M100 92C150 30 190 112 230 56S300 24 336 52" fill="none" stroke="' + c + '" stroke-width="1.2" stroke-linecap="round" transform="translate(0 4)"/>';
      [[126, 38, 10, '#ff6fb1'], [248, 90, 12, '#ffd36b'], [300, 70, 8, c], [88, 70, 7, c]].forEach(function (b) { s += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="' + b[3] + '" opacity=".8"/><circle cx="' + (b[0] - b[2] * .3) + '" cy="' + (b[1] - b[2] * .3) + '" r="' + b[2] * .32 + '" fill="#fff" opacity=".55"/>'; });
      s += '<path d="M336 52l-18-14v28z" fill="#fff6df" stroke="' + c + '" stroke-width="1.4" stroke-linejoin="round" transform="translate(8 0)"/><path d="M20 40h40M10 54h56M24 68h36" stroke="' + c + '" stroke-width="1.6" stroke-linecap="round" opacity=".5"/><polygon points="' + star(4, 9, 2.6, -P / 2, 372, 30) + '" fill="#fff6df" opacity=".9"/><polygon points="' + star(4, 5, 1.6, -P / 2, 52, 100) + '" fill="#fff6df" opacity=".7"/>';
      return s;
    },
    /* La Fine del Tempo: orologio infranto attorno a una singolarità, anelli temporali, schegge di quadrante */
    w09: function (u, c) {
      var s = '<defs>' + bgL(u, c, '#b48ae0', '#09070d') + neb(u, 'n1', .5, .5, .55, '#b48ae0', .45) + neb(u, 'n2', .5, .5, .35, c, .5) + blur(u, 'f', 4) + '</defs>';
      s += '<rect width="400" height="125" fill="url(#' + u + 'b)"/><rect width="400" height="125" fill="url(#' + u + 'n1)"/>' + stars(47, 54, '#ffe9c4', 0, 400);
      s += '<g class="qv-drift">';
      [[100, .22, '3 5'], [78, .35, ''], [58, .6, '']].forEach(function (r) { s += '<ellipse cx="200" cy="62" rx="' + r[0] * 1.5 + '" ry="' + r[0] * .42 + '" fill="none" stroke="' + c + '" stroke-width="' + (r[0] < 70 ? 2 : 1.2) + '" opacity="' + r[1] + '"' + (r[2] ? ' stroke-dasharray="' + r[2] + '"' : '') + ' transform="rotate(-14 200 62)"/>'; });
      s += '<ellipse cx="200" cy="62" rx="52" ry="14" fill="none" stroke="' + GOLDC + '" stroke-width="3.4" opacity=".9" transform="rotate(-14 200 62)"/><ellipse cx="200" cy="62" rx="52" ry="14" fill="none" stroke="' + AMB + '" stroke-width="9" opacity=".28" filter="url(#' + u + 'f)" transform="rotate(-14 200 62)"/></g>';
      s += '<circle cx="200" cy="62" r="24" fill="url(#' + u + 'n2)"/><circle cx="200" cy="62" r="17" fill="#030204" stroke="' + GOLDC + '" stroke-width="1.4"/><circle class="qv-pulse" cx="200" cy="62" r="17" fill="none" stroke="#fff" stroke-width=".8" opacity=".4"/>';
      var i, a; for (i = 0; i < 12; i++) { a = i / 12 * P * 2; s += '<line x1="' + f1(200 + 34 * Math.cos(a)) + '" y1="' + f1(62 + 34 * Math.sin(a)) + '" x2="' + f1(200 + (i % 3 ? 38 : 42) * Math.cos(a)) + '" y2="' + f1(62 + (i % 3 ? 38 : 42) * Math.sin(a)) + '" stroke="' + GOLDC + '" stroke-width="' + (i % 3 ? 1 : 2) + '" opacity=".7"/>'; }
      s += '<path d="M200 62L216 36" stroke="' + GOLDC + '" stroke-width="2.2" stroke-linecap="round"/><path d="M200 62L176 68" stroke="' + c + '" stroke-width="2.6" stroke-linecap="round"/>';
      var r = rng(53); for (i = 0; i < 14; i++) { var sx = 40 + r() * 320, sy = 10 + r() * 105, sz = 4 + r() * 9, ra = r() * 360; s += '<g transform="rotate(' + f1(ra) + ' ' + f1(sx) + ' ' + f1(sy) + ')"><path d="M' + f1(sx) + ' ' + f1(sy) + 'l' + f1(sz) + ' ' + f1(sz * .2) + 'l' + f1(-sz * .3) + ' ' + f1(sz * .7) + 'z" fill="' + (r() > .5 ? GOLDC : c) + '" opacity="' + (.35 + r() * .5).toFixed(2) + '"/></g>'; }
      return s;
    }
  };
  function cover(wid, color, state) {
    var u = 'qw' + (++uid), c = color || GOLDC, f = ART[wid] || ART.w09, lock = state === 'lock';
    var scrim = '<defs><linearGradient id="' + u + 's" x1="0" y1="0" x2="0" y2="1"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient></defs><rect width="400" height="125" fill="url(#' + u + 's)"/>';
    var sv = mk(f(u, c) + scrim, 0, '0 0 400 125', 'qv-cover qv-art' + (lock ? ' lock' : ''));
    sv.setAttribute('preserveAspectRatio', 'xMidYMid slice'); return sv;
  }
  root.tvaQuizArt = { grade: grade, cover: cover, NAMES: NAMES, WORLDS: Object.keys(ART) };
})(window);
