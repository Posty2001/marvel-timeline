/* Tessera TVA 3.0 — build t5: 12 ambientazioni ORIGINALI ridisegnate (SVG vettoriale + CSS, nessuna immagine esterna, nessuna risorsa di rete).
   Ogni scena è composta a strati (sfondo atmosferico → profondità/lontananza → elemento caratteristico → luci → particelle) nel viewBox 320×200.
   Animazioni solo transform/opacity (classi t2a-* in tessera2.css), sospese da «statico»/«off», da prefers-reduced-motion e fuori vista (gestito da tessera2.js).
   Nessun dato utente entra nel markup. Nomi e ID delle 12 scene = quelli del catalogo (core.js). */
(function (W) {
  'use strict';
  function rng(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var x = s; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  function n1(x) { return Math.round(x * 10) / 10; }
  function an(cls, dur, delay, origin) { return ' class="' + cls + '" style="animation-duration:' + dur + 's;animation-delay:' + n1(delay) + 's' + (origin ? ';transform-origin:' + origin : '') + '"'; }
  function svg(defs, body) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>' + defs + '</defs>' + body + '</svg>'; }
  function lg(id, stops, dir) { return '<linearGradient id="' + id + '" ' + (dir || 'x1="0" y1="0" x2="0" y2="1"') + '>' + stops.map(function (s, i) { return '<stop offset="' + n1(s[0]) + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>'; }).join('') + '</linearGradient>'; }
  function rg(id, stops, cx, cy, r) { return '<radialGradient id="' + id + '" cx="' + (cx == null ? .5 : cx) + '" cy="' + (cy == null ? .5 : cy) + '" r="' + (r == null ? .5 : r) + '">' + stops.map(function (s) { return '<stop offset="' + n1(s[0]) + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>'; }).join('') + '</radialGradient>'; }
  function glow(u, id, cx, cy, r, col, a) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#' + u + id + ')" fill-opacity="' + (a == null ? 1 : a) + '"/>'; }
  function stars(R, n, y0, y1, cols, rmax, cls, dmin, dmax) { var o = ''; for (var i = 0; i < n; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(y0 + R() * (y1 - y0)) + '" r="' + n1(.4 + R() * rmax) + '" fill="' + cols[i % cols.length] + '"' + an(cls || 't2a-twinkle', n1(dmin + R() * (dmax - dmin)), n1(R() * 5)) + '/>'; return o; }
  function sparkle(x, y, r, col, dur, dl) { return '<path d="M' + x + ' ' + (y - r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + 'Z" fill="' + col + '"' + an('t2a-twinkle', dur, dl, 'center') + '/>'; }
  function vignette(u) { return '<rect width="320" height="200" fill="url(#' + u + 'vg)"/>'; }
  function vgDef(u, a) { return rg(u + 'vg', [[.55, '#000', 0], [1, '#000', a == null ? .55 : a]], .5, .5, .75); }


  function orb(u, k, cx, cy, r, c1, c2, R) {
    var arms = '', i, j;
    for (i = 0; i < 3; i++) { var pts = ''; for (j = 0; j < 14; j++) { var t = j / 13, a = i * 2.094 + t * 4.4, rr = t * r * .92; pts += (j ? 'L' : 'M') + n1(cx + Math.cos(a) * rr) + ' ' + n1(cy + Math.sin(a) * rr * .8) + ' '; } arms += '<path d="' + pts + '" stroke="' + (i % 2 ? c1 : '#fff') + '" stroke-opacity=".55" stroke-width="' + n1(Math.max(.8, r * .09)) + '" fill="none" stroke-linecap="round"/>'; }
    var st = ''; for (i = 0; i < 9; i++) st += '<circle cx="' + n1(cx + (R() - .5) * r * 1.6) + '" cy="' + n1(cy + (R() - .5) * r * 1.6) + '" r="' + n1(.4 + R() * .7) + '" fill="#fff" fill-opacity=".8"/>';
    return '<g><clipPath id="' + u + 'cp' + k + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/></clipPath><circle cx="' + cx + '" cy="' + cy + '" r="' + n1(r * 1.9) + '" fill="url(#' + u + 'hl' + k + ')"/>' +
      '<g clip-path="url(#' + u + 'cp' + k + ')"><rect x="' + (cx - r) + '" y="' + (cy - r) + '" width="' + r * 2 + '" height="' + r * 2 + '" fill="url(#' + u + 'ob' + k + ')"/><g' + an('t2a-spin', 40 + k * 9, 0, cx + 'px ' + cy + 'px') + '>' + arms + st + '</g></g>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="url(#' + u + 'rm' + k + ')" stroke-width="1.2"/><path d="M' + n1(cx - r * .7) + ' ' + n1(cy - r * .35) + ' A' + n1(r * .78) + ' ' + n1(r * .78) + ' 0 0 1 ' + n1(cx - r * .1) + ' ' + n1(cy - r * .76) + '" stroke="#fff" stroke-opacity=".7" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>';
  }
  function orbDefs(u, k, c1, c2) { return rg(u + 'ob' + k, [[0, c1, .55], [.55, c2, .85], [1, '#05030c', 1]], .38, .34, .8) + rg(u + 'hl' + k, [[.5, c1, .28], [1, c1, 0]]) + lg(u + 'rm' + k, [[0, '#fff', .95], [.5, c1, .5], [1, c2, .15]], 'x1="0" y1="0" x2="1" y2="1"'); }
  function limbs(R, o, x, y, a, len, w, d, tips, c1, c2) {
    var x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len, bend = (R() - .5) * len * .5, mx = (x + x2) / 2 - Math.sin(a) * bend, my = (y + y2) / 2 + Math.cos(a) * bend;
    var dd = 'M' + n1(x) + ' ' + n1(y) + 'Q' + n1(mx) + ' ' + n1(my) + ' ' + n1(x2) + ' ' + n1(y2);
    o.glow += '<path d="' + dd + '" stroke="' + c1 + '" stroke-opacity=".16" stroke-width="' + n1(w * 3.2) + '" fill="none" stroke-linecap="round"/>';
    o.core += '<path d="' + dd + '" stroke="' + (d < 2 ? c2 : c1) + '" stroke-width="' + n1(w) + '" fill="none" stroke-linecap="round" stroke-opacity="' + n1(.55 + d * .06) + '"/>';
    if (d <= 0 || len < 5) { tips.push([x2, y2]); return; }
    var kids = R() > .72 ? 3 : 2;
    for (var k = 0; k < kids; k++) limbs(R, o, x2, y2, a + (k - (kids - 1) / 2) * (.6 + R() * .5) + (R() - .5) * .25, len * (.7 + R() * .1), Math.max(.5, w * .7), d - 1, tips, c1, c2);
  }

  var N = {
    /* ---- Sacra Linea Temporale: fiumi di tempo luminosi, ramificazioni, particelle di energia ---- */
    'sacra-linea': function (u) {
      var R = rng(11), o = '', i;
      o += glow(u, 'n1', 60, 40, 130, '', .9) + glow(u, 'n2', 275, 165, 140, '', .8) + glow(u, 'n3', 160, 100, 120, '', .9);
      for (i = 0; i < 9; i++) o += '<path d="M-10 ' + (22 + i * 20) + ' C90 ' + (4 + i * 22) + ' 210 ' + (52 + i * 15) + ' 330 ' + (20 + i * 20) + '" stroke="#e3c79b" stroke-opacity="' + n1(.04 + i * .006) + '" stroke-width="1" fill="none"/>';
      var main = 'M-10 102 C80 84 150 118 210 104 C260 94 300 96 330 98';
      var br = ['M96 96 C140 58 210 38 330 22', 'M96 96 C150 72 230 62 330 66', 'M96 96 C130 80 170 74 210 40 S290 14 330 8'], bb = ['M200 106 C236 146 272 166 330 184', 'M200 106 C240 130 282 136 330 142', 'M200 106 C226 124 244 160 270 200'];
      br.forEach(function (d, k) { o += '<path d="' + d + '" stroke="url(#' + u + 'br1)" stroke-width="' + (k ? 1.4 : 3.2) + '" fill="none" stroke-linecap="round" stroke-opacity="' + (k ? .55 : .95) + '"/><path d="' + d + '" stroke="#fff" stroke-width="1.2" fill="none" stroke-dasharray="3 170" stroke-opacity=".8"' + an('t2a-dash', 4.5 + k * 1.3, k * .8) + '/>'; });
      bb.forEach(function (d, k) { o += '<path d="' + d + '" stroke="url(#' + u + 'br2)" stroke-width="' + (k ? 1.4 : 3.2) + '" fill="none" stroke-linecap="round" stroke-opacity="' + (k ? .55 : .95) + '"/><path d="' + d + '" stroke="#fff" stroke-width="1.2" fill="none" stroke-dasharray="3 170" stroke-opacity=".8"' + an('t2a-dash', 5 + k * 1.1, k * .6 + .4) + '/>'; });
      o += '<path d="' + main + '" stroke="#f59a23" stroke-opacity=".26" stroke-width="26" fill="none" stroke-linecap="round"/><path d="' + main + '" stroke="#ffb94a" stroke-opacity=".5" stroke-width="12" fill="none" stroke-linecap="round"/><path d="' + main + '" stroke="#ffe3a0" stroke-width="5" fill="none" stroke-linecap="round"/><path d="' + main + '" stroke="#fffaf0" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
      [[5, 6.5], [3.6, 11], [2.4, 16]].forEach(function (p, k) { o += '<path d="' + main + '" stroke="#fff" stroke-width="' + p[0] + '" fill="none" stroke-linecap="round" stroke-dasharray="1.5 ' + (60 + k * 40) + '"' + an('t2a-dash', p[1], k * 1.4) + '/>'; });
      [[96, 94, 5.5], [200, 106, 5.5], [40, 93, 3.5], [262, 99, 3.5]].forEach(function (p, k) { o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + n1(p[2] * 3.4) + '" fill="url(#' + u + 'nd)"' + an('t2a-pulse', 3.2 + k * .5, k * .5, 'center') + '/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + n1(p[2] * 1.8) + '" fill="none" stroke="#ffd98a" stroke-opacity=".7"' + an('t2a-ripple', 3.2 + k * .5, k * .5, p[0] + 'px ' + p[1] + 'px') + '/><polygon points="' + p[0] + ',' + (p[1] - p[2]) + ' ' + (p[0] + p[2]) + ',' + p[1] + ' ' + p[0] + ',' + (p[1] + p[2]) + ' ' + (p[0] - p[2]) + ',' + p[1] + '" fill="#fff4d2"/>'; });
      o += '<g' + an('t2a-spin', 90, 0, '160px 100px') + '><circle cx="160" cy="100" r="90" fill="none" stroke="#e3c79b" stroke-opacity=".12" stroke-dasharray="2 7"/><circle cx="160" cy="100" r="66" fill="none" stroke="#f59a23" stroke-opacity=".1"/></g>';
      for (i = 0; i < 44; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(R() * 200) + '" r="' + n1(.4 + R() * 1.3) + '" fill="' + ['#ffe9b8', '#f59a23', '#fff', '#d9b6ff'][i % 4] + '"' + an(i % 3 ? 't2a-twinkle' : 't2a-rise', n1(3 + R() * 5), n1(R() * 5)) + '/>';
      return svg(lg(u + 'bg', [[0, '#241508'], [.6, '#120b06'], [1, '#08060a']]) + rg(u + 'n1', [[0, '#6b3fb0', .5], [1, '#6b3fb0', 0]]) + rg(u + 'n2', [[0, '#b0402a', .45], [1, '#b0402a', 0]]) + rg(u + 'n3', [[0, '#f59a23', .4], [1, '#f59a23', 0]]) + rg(u + 'nd', [[0, '#ffd27a', .9], [1, '#ffd27a', 0]]) + lg(u + 'br1', [[0, '#b86bff', 0], [.4, '#c68bff', .95], [1, '#c68bff', .25]], 'x1="0" y1="0" x2="1" y2="0"') + lg(u + 'br2', [[0, '#ff5a6e', 0], [.4, '#ff6d80', .95], [1, '#ff6d80', .25]], 'x1="0" y1="0" x2="1" y2="0"') + vgDef(u), '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + o + vignette(u));
    },
    /* ---- Terminale TVA: console retrofuturistica, schermo CRT, quadranti analogici, scansione ---- */
    'terminale-tva': function (u) {
      var R = rng(7), o = '', i;
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 230, 70, 120, '', .9) + glow(u, 'g2', 70, 160, 110, '', .7);
      /* volta della sala: nervature */
      for (i = 0; i < 7; i++) o += '<path d="M' + (i * 54 - 20) + ' 0L' + (160 + (i - 3) * 14) + ' 70" stroke="#2fbfb0" stroke-opacity=".1"/>';
      /* pavimento prospettico riflettente */
      for (i = 0; i < 8; i++) o += '<path d="M0 ' + n1(124 + Math.pow(i / 7, 1.8) * 76) + 'H320" stroke="#2fbfb0" stroke-opacity="' + n1(.1 + i * .02) + '"/>';
      for (i = -9; i <= 9; i++) o += '<path d="M' + n1(160 + i * 7) + ' 124L' + n1(160 + i * 42) + ' 200" stroke="#2fbfb0" stroke-opacity=".12"/>';
      /* schermo CRT principale con bombatura e scanlines */
      o += '<rect x="14" y="14" width="150" height="104" rx="14" fill="#04100f" stroke="#f59a23" stroke-opacity=".6" stroke-width="2"/><rect x="20" y="20" width="138" height="92" rx="10" fill="url(#' + u + 'sc)" stroke="#0a2a2a"/>';
      for (i = 0; i < 18; i++) o += '<path d="M22 ' + (24 + i * 5) + 'H156" stroke="#000" stroke-opacity=".28"/>';
      o += '<polyline points="26,92 40,80 52,86 66,62 80,70 94,46 108,58 122,40 136,52 152,34" fill="none" stroke="#6fe0d0" stroke-width="1.6" stroke-linejoin="round"/><polyline points="26,92 40,80 52,86 66,62 80,70 94,46 108,58 122,40 136,52 152,34" fill="none" stroke="#6fe0d0" stroke-opacity=".3" stroke-width="5"/>';
      for (i = 0; i < 5; i++) o += '<rect x="28" y="' + (28 + i * 5.4) + '" width="' + n1(18 + R() * 40) + '" height="2" rx="1" fill="' + (i % 2 ? '#f6c86a' : '#6fe0d0') + '" fill-opacity=".85"' + an('t2a-blink', 2 + R() * 3, R() * 2) + '/>';
      o += '<g' + an('t2a-scan', 4.8, 0) + '><rect x="20" y="-22" width="138" height="22" fill="url(#' + u + 'sw)"/></g>';
      /* terminale laterale piccolo */
      o += '<rect x="176" y="14" width="64" height="48" rx="7" fill="#04100f" stroke="#6fe0d0" stroke-opacity=".5"/>';
      for (i = 0; i < 6; i++) o += '<rect x="182" y="' + (20 + i * 6.5) + '" width="' + n1(12 + R() * 40) + '" height="2.6" rx="1.3" fill="#6fe0d0" fill-opacity=".75"' + an('t2a-blink', 2 + R() * 3, R() * 3) + '/>';
      /* quadranti analogici con lancette */
      [[262, 40, 24], [290, 84, 18], [236, 92, 20]].forEach(function (g, k) {
        var cx = g[0], cy = g[1], r = g[2];
        o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 3) + '" fill="#0a1a1a" stroke="#f59a23" stroke-opacity=".7" stroke-width="1.6"/><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#06161a" stroke="#6fe0d0" stroke-opacity=".5"/>';
        for (var t = 0; t <= 10; t++) { var a = Math.PI * (.75 + t * .15), x1 = cx + Math.cos(a) * (r - 1), y1 = cy + Math.sin(a) * (r - 1), x2 = cx + Math.cos(a) * (r - (t % 5 ? 3 : 5.5)), y2 = cy + Math.sin(a) * (r - (t % 5 ? 3 : 5.5)); o += '<path d="M' + n1(x1) + ' ' + n1(y1) + 'L' + n1(x2) + ' ' + n1(y2) + '" stroke="' + (t > 8 ? '#ff6a5a' : '#f6c86a') + '"/>'; }
        o += '<g' + an('t2a-swing', 3.4 + k * .9, k * .5, cx + 'px ' + cy + 'px') + '><path d="M' + cx + ' ' + cy + 'L' + cx + ' ' + (cy - r + 5) + '" stroke="#ff7a5a" stroke-width="1.6" stroke-linecap="round"/></g><circle cx="' + cx + '" cy="' + cy + '" r="2.4" fill="#f6c86a"/>';
      });
      /* console e pulsanti */
      o += '<path d="M0 200V156L50 146H270L320 156V200Z" fill="#071417" stroke="#6fe0d0" stroke-opacity=".35"/>';
      for (i = 0; i < 14; i++) o += '<circle cx="' + (40 + i * 18) + '" cy="' + (166 + (i % 3) * 8) + '" r="2.6" fill="' + (i % 4 ? '#6fe0d0' : '#f59a23') + '"' + an('t2a-blink', 1.6 + R() * 3, R() * 3) + '/>';
      for (i = 0; i < 8; i++) o += '<rect x="' + (186 + i * 11) + '" y="' + (136 - (i % 4) * 7) + '" width="6" height="' + (8 + (i % 4) * 7) + '" fill="#6fe0d0" fill-opacity=".45"' + an('t2a-wave', 2 + i * .25, i * .2) + '/>';
      o += '<path d="M8 8h22M8 8v22M312 8h-22M312 8v22M8 192h22M8 192v-22M312 192h-22M312 192v-22" stroke="#6fe0d0" stroke-opacity=".55" stroke-width="1.4" fill="none"/>';
      return svg(lg(u + 'bg', [[0, '#0a1c20'], [1, '#050a0c']]) + rg(u + 'g1', [[0, '#2fbfb0', .35], [1, '#2fbfb0', 0]]) + rg(u + 'g2', [[0, '#f59a23', .28], [1, '#f59a23', 0]]) + rg(u + 'sc', [[0, '#0f4a4a'], [1, '#04191c']], .5, .5, .8) + lg(u + 'sw', [[0, '#6fe0d0', 0], [1, '#6fe0d0', .4]]) + vgDef(u), o + vignette(u));
    },
    /* ---- Multiverso: finestre-portale su nebulose diverse, lente gravitazionale, galassie lontane, profondità stellare ---- */
    'multiverso': function (u) {
      var R = rng(23), o = '', d = '', i, k;
      var NB = [[40, 40, 120, 52, -20, '#8a5bff', .55], [262, 150, 130, 54, 18, '#2fd0ff', .45], [170, 96, 100, 38, 70, '#ff7ab8', .34], [280, 36, 80, 30, -40, '#7affc8', .24], [50, 168, 90, 32, 30, '#ffb86b', .24], [150, 20, 90, 24, 8, '#c9a2ff', .3]];
      NB.forEach(function (n, j) { d += rg(u + 'nb' + j, [[0, n[5], n[6]], [.6, n[5], n[6] * .35], [1, n[5], 0]]); o += '<ellipse cx="' + n[0] + '" cy="' + n[1] + '" rx="' + n[2] + '" ry="' + n[3] + '" transform="rotate(' + n[4] + ' ' + n[0] + ' ' + n[1] + ')" fill="url(#' + u + 'nb' + j + ')"' + an('t2a-fog', 16 + j * 3, j * 1.3) + '/>'; });
      for (i = 0; i < 110; i++) { var t = R(), x = t * 340 - 10, y = 160 - t * 120 + (R() - .5) * 46 * Math.sin(t * 3); o += '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(.25 + R() * .8) + '" fill="#fff" fill-opacity="' + n1(.2 + R() * .6) + '"/>'; }
      /* galassie lontane: ellissi a nucleo luminoso, non sfere */
      [[110, 36, 16, -25], [226, 40, 12, 30], [30, 120, 14, 12], [290, 100, 10, -40], [150, 170, 11, 20]].forEach(function (g, j) { d += rg(u + 'ga' + j, [[0, '#fff4d8', .95], [.25, '#ffd9a0', .5], [1, '#8a6bff', 0]]); o += '<g transform="rotate(' + g[3] + ' ' + g[0] + ' ' + g[1] + ')"><ellipse cx="' + g[0] + '" cy="' + g[1] + '" rx="' + g[2] + '" ry="' + n1(g[2] * .34) + '" fill="url(#' + u + 'ga' + j + ')"' + an('t2a-pulse', 6 + j, j, 'center') + '/><ellipse cx="' + g[0] + '" cy="' + g[1] + '" rx="' + n1(g[2] * 1.4) + '" ry="' + n1(g[2] * .12) + '" fill="#fff" fill-opacity=".14"/></g>'; });
      /* lente gravitazionale: anelli e archi di luce distorta */
      o += '<g' + an('t2a-spin', 120, 0, '160px 100px') + '><ellipse cx="160" cy="100" rx="64" ry="28" fill="none" stroke="#ffe9c0" stroke-opacity=".5" stroke-width="1.2" stroke-dasharray="60 10 6 14"/><ellipse cx="160" cy="100" rx="78" ry="34" fill="none" stroke="#c9a2ff" stroke-opacity=".28" stroke-dasharray="2 6"/></g>';
      /* finestre-portale: ognuna mostra un'altra realtà cosmica */
      var PT = [[84, 112, 40, 'hsl(320,80%,60%)', '#3a0a4a', '#ff9bd4'], [236, 82, 32, '#2fd0ff', '#0a2a5a', '#8fe8ff'], [168, 46, 20, '#ffd27a', '#5a1a0a', '#ffe9b0']];
      PT.forEach(function (p, j) {
        var cx = p[0], cy = p[1], r = p[2];
        d += rg(u + 'pi' + j, [[0, p[5], .95], [.4, p[3], .7], [1, p[4], 1]], .4, .4, .8) + lg(u + 'pr' + j, [[0, '#fff', .95], [.5, p[3], .8], [1, p[5], .3]], 'x1="0" y1="0" x2="1" y2="1"');
        o += '<g' + an('t2a-drift', 9 + j * 2, j * 1.1) + '><clipPath id="' + u + 'pc' + j + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/></clipPath><circle cx="' + cx + '" cy="' + cy + '" r="' + n1(r * 1.7) + '" fill="' + p[3] + '" fill-opacity=".1"/>' +
          '<g clip-path="url(#' + u + 'pc' + j + ')"><rect x="' + (cx - r) + '" y="' + (cy - r) + '" width="' + r * 2 + '" height="' + r * 2 + '" fill="url(#' + u + 'pi' + j + ')"/><g' + an('t2a-spin', 50 + j * 15, 0, cx + 'px ' + cy + 'px') + '>';
        for (i = 0; i < 4; i++) o += '<path d="M' + cx + ' ' + cy + ' Q' + n1(cx + Math.cos(i * 1.57) * r * .8) + ' ' + n1(cy + Math.sin(i * 1.57) * r * .8) + ' ' + n1(cx + Math.cos(i * 1.57 + 1.2) * r * 1.2) + ' ' + n1(cy + Math.sin(i * 1.57 + 1.2) * r * 1.2) + '" stroke="#fff" stroke-opacity=".4" fill="none" stroke-width="' + n1(r * .08) + '"/>';
        for (i = 0; i < 12; i++) o += '<circle cx="' + n1(cx + (R() - .5) * r * 1.7) + '" cy="' + n1(cy + (R() - .5) * r * 1.7) + '" r="' + n1(.4 + R() * .8) + '" fill="#fff" fill-opacity=".85"/>';
        o += '</g><circle cx="' + cx + '" cy="' + cy + '" r="' + n1(r * .16) + '" fill="#fff"/></g><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="url(#' + u + 'pr' + j + ')" stroke-width="2.6"' + an('t2a-pulse', 4 + j, j * .6, cx + 'px ' + cy + 'px') + '/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 5) + '" fill="none" stroke="' + p[5] + '" stroke-opacity=".5" stroke-dasharray="2 5"' + an('t2a-spin-r', 24 + j * 6, 0, cx + 'px ' + cy + 'px') + '/></g>';
      });
      /* fili di spaziotempo tra i portali */
      o += '<path d="M84 112 Q130 40 168 46 T236 82" stroke="#fff" stroke-width="1.2" fill="none" stroke-dasharray="3 90" stroke-opacity=".9"' + an('t2a-dash', 6, 0) + '/><path d="M84 112 Q150 170 236 82" stroke="#c9a2ff" stroke-opacity=".3" fill="none"/>';
      for (i = 0; i < 40; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(R() * 200) + '" r="' + n1(.4 + R() * 1) + '" fill="' + ['#fff', '#b79cf0', '#6fd0e0'][i % 3] + '"' + an('t2a-twinkle', n1(3 + R() * 4), n1(R() * 5)) + '/>';
      return svg(rg(u + 'bgr', [[0, '#2b1a52'], [1, '#06040d']], .5, .5, .85) + d + vgDef(u, .5), '<rect width="320" height="200" fill="#07050f"/><rect width="320" height="200" fill="url(#' + u + 'bgr)"/>' + o + vignette(u));
    },
    /* ---- Archivio Dorato: navata monumentale, arcate in prospettiva, scaffali, lampade ambrate ---- */
    'archivio-dorato': function (u) {
      var R = rng(5), o = '', i, k;
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'lt', 160, 84, 120, '', 1);
      /* pavimento a scacchi con riflesso */
      o += '<path d="M0 200L130 116H190L320 200Z" fill="#1a1006"/>';
      for (i = 0; i < 7; i++) { var y = 116 + Math.pow(i / 6, 1.6) * 84; o += '<path d="M' + n1(130 - (y - 116) * 1.5) + ' ' + n1(y) + 'H' + n1(190 + (y - 116) * 1.5) + '" stroke="#e3c79b" stroke-opacity=".22"/>'; }
      for (i = -5; i <= 5; i++) o += '<path d="M' + (160 + i * 6) + ' 116L' + (160 + i * 40) + ' 200" stroke="#e3c79b" stroke-opacity=".16"/>';
      o += '<ellipse cx="160" cy="150" rx="40" ry="10" fill="#f6c86a" fill-opacity=".2"' + an('t2a-pulse', 6, 0, 'center') + '/>';
      /* arcate nidificate verso il punto di fuga */
      for (k = 0; k < 6; k++) { var w = 150 - k * 22, top = 40 + k * 14, bot = 190 - k * 12, cx = 160, hh = top; o += '<path d="M' + (cx - w) + ' ' + bot + 'V' + (hh + 50) + 'A' + w + ' ' + (50 + k * 2) + ' 0 0 1 ' + (cx + w) + ' ' + (hh + 50) + 'V' + bot + '" fill="none" stroke="#e3c79b" stroke-opacity="' + n1(.5 - k * .06) + '" stroke-width="' + n1(3 - k * .35) + '"/>'; }
      /* colonne laterali */
      [[16, 200, 18], [304, 200, 18], [46, 170, 12], [274, 170, 12]].forEach(function (c) { o += '<rect x="' + (c[0] - c[2] / 2) + '" y="0" width="' + c[2] + '" height="' + c[1] + '" fill="url(#' + u + 'col)" stroke="#e3c79b" stroke-opacity=".3"/>'; });
      /* scaffali con dorsi di libri */
      for (k = 0; k < 4; k++) { var xs = 66 + k * 14, ys = 34 + k * 10, xe = xs + 12, ye = 176 - k * 10; o += '<path d="M' + xs + ' ' + ys + 'L' + xe + ' ' + (ys + 5) + 'V' + (ye - 3) + 'L' + xs + ' ' + ye + 'Z" fill="#2b1c0b" stroke="#e3c79b" stroke-opacity=".25"/>'; for (i = 0; i < 6; i++) { var yy = ys + 10 + i * ((ye - ys - 16) / 6); o += '<path d="M' + (xs + 1) + ' ' + yy + 'L' + (xe - 1) + ' ' + (yy + 3.6) + '" stroke="' + ['#b0402a', '#2f7a62', '#c89a3a', '#5a3a8a', '#e3c79b'][(i + k) % 5] + '" stroke-opacity=".75" stroke-width="3"/>'; }
        var xs2 = 320 - xs, xe2 = 320 - xe; o += '<path d="M' + xs2 + ' ' + ys + 'L' + xe2 + ' ' + (ys + 5) + 'V' + (ye - 3) + 'L' + xs2 + ' ' + ye + 'Z" fill="#2b1c0b" stroke="#e3c79b" stroke-opacity=".25"/>'; for (i = 0; i < 6; i++) { var y3 = ys + 10 + i * ((ye - ys - 16) / 6); o += '<path d="M' + (xs2 - 1) + ' ' + y3 + 'L' + (xe2 + 1) + ' ' + (y3 + 3.6) + '" stroke="' + ['#c89a3a', '#8a2f2f', '#e3c79b', '#2f6a7a', '#b0402a'][(i + k) % 5] + '" stroke-opacity=".75" stroke-width="3"/>'; } }
      /* raggi dall'alto */
      [[-30, 14], [-10, 8], [10, 10], [30, 14]].forEach(function (r, j) { o += '<path d="M' + (160 + r[0] * .3) + ' 0L' + (160 + r[0] * 3.6) + ' 190H' + (160 + r[0] * 3.6 + r[1] * 4) + 'L' + (160 + r[0] * .3 + r[1] * .3) + ' 0Z" fill="url(#' + u + 'ray)"' + an('t2a-shimmer', 6 + j, j * .7) + '/>'; });
      /* lampade appese */
      [[88, 20], [232, 20], [160, 14]].forEach(function (l, j) { o += '<path d="M' + l[0] + ' 0V' + l[1] + '" stroke="#e3c79b" stroke-opacity=".6"/><circle cx="' + l[0] + '" cy="' + (l[1] + 6) + '" r="16" fill="url(#' + u + 'lt)" fill-opacity=".7"' + an('t2a-pulse', 4 + j, j, 'center') + '/><ellipse cx="' + l[0] + '" cy="' + (l[1] + 5) + '" rx="5" ry="3.4" fill="#ffe3a0"/>'; });
      for (i = 0; i < 40; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(24 + R() * 170) + '" r="' + n1(.4 + R() * 1.1) + '" fill="' + ['#ffe08a', '#f6c86a', '#fff2cf'][i % 3] + '"' + an('t2a-rise', n1(7 + R() * 7), n1(R() * 8)) + '/>';
      return svg(lg(u + 'bg', [[0, '#26180a'], [1, '#0a0705']]) + rg(u + 'lt', [[0, '#f6c86a', .6], [1, '#f6c86a', 0]]) + lg(u + 'ray', [[0, '#ffe7a8', .32], [1, '#ffe7a8', 0]]) + lg(u + 'col', [[0, '#1a1006'], [.5, '#4a3216'], [1, '#1a1006']], 'x1="0" y1="0" x2="1" y2="0"') + vgDef(u, .62), o + vignette(u));
    },
    /* ---- Yggdrasil: albero cosmico di fili temporali intrecciati, verdi e dorati ---- */
    'yggdrasil': function (u) {
      var R = rng(31), o = '', i, s2, up = { glow: '', core: '' }, up2 = { glow: '', core: '' }, dn = { glow: '', core: '' }, tipsU = [], tipsU2 = [], tipsD = [];
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'ca', 160, 66, 130, '', 1) + glow(u, 'gd', 160, 120, 90, '', .8) + glow(u, 'mg', 160, 196, 160, '', .8);
      limbs(R, up, 160, 150, -Math.PI / 2, 40, 3.4, 5, tipsU, '#7fe0a0', '#b6f08a');
      limbs(rng(77), up2, 160, 150, -Math.PI / 2, 40, 2.4, 4, tipsU2, '#ffd27a', '#ffe9a8');
      limbs(R, dn, 160, 152, Math.PI / 2, 22, 3.2, 3, tipsD, '#6ac88a', '#b8e8a0');
      /* tronco = fascio di fili che si intrecciano */
      var tr = '';
      for (s2 = 0; s2 < 6; s2++) { var dd = 'M' + (160 + (s2 - 2.5) * 3) + ' 200'; for (i = 1; i <= 8; i++) { var y = 200 - i * 6.6; dd += 'L' + n1(160 + Math.sin(i * 1.25 + s2 * 1.05) * 6.5 * (1 - i * .04)) + ' ' + n1(y); } tr += '<path d="' + dd + '" stroke="' + (s2 % 2 ? '#ffd27a' : '#7fe0a0') + '" stroke-width="' + (s2 % 2 ? 1.6 : 2.2) + '" fill="none" stroke-linejoin="round" stroke-opacity=".92"/>'; }
      o += '<path d="M160 200V146" stroke="#7fe0a0" stroke-opacity=".18" stroke-width="26" stroke-linecap="round"/>' + dn.glow + dn.core + up.glow + up2.glow + up.core + up2.core + tr;
      o += '<path d="M160 200V70" stroke="#fff" stroke-width="2" fill="none" stroke-dasharray="3 60" stroke-linecap="round"' + an('t2a-dash', 3.4, 0) + '/><path d="M154 200V90" stroke="#ffe9a8" stroke-width="1.2" fill="none" stroke-dasharray="2 44" stroke-linecap="round"' + an('t2a-dash', 4.4, 1) + '/>';
      tipsU.concat(tipsU2).forEach(function (t, k) { var c = k % 3 ? '#b6f08a' : '#ffd27a'; o += '<circle cx="' + n1(t[0]) + '" cy="' + n1(t[1]) + '" r="' + n1(2.4 + (k % 4)) + '" fill="' + c + '" fill-opacity=".2"' + (k % 2 ? an('t2a-pulse', n1(3 + R() * 3), n1(R() * 3), 'center') : '') + '/><circle cx="' + n1(t[0]) + '" cy="' + n1(t[1]) + '" r="' + n1(.7 + R() * .8) + '" fill="#fff8d6"/>'; });
      [[58, 46], [104, 24], [160, 14], [216, 24], [262, 46], [36, 98], [284, 98], [78, 150], [242, 150]].forEach(function (p, k) { var c = ['#7fe3ff', '#f6c86a', '#ffffff', '#ff8a6a', '#b79cf0', '#8fe8a0', '#ff9bd4', '#6fe0d0', '#ffd27a'][k]; o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="12" fill="' + c + '" fill-opacity=".12"' + an('t2a-pulse', 3.4 + k * .3, k * .4, 'center') + '/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.6" fill="' + c + '"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="none" stroke="' + c + '" stroke-opacity=".55" stroke-width=".7"/>'; });
      o += '<ellipse cx="160" cy="190" rx="170" ry="22" fill="#9ad8b0" fill-opacity=".18"' + an('t2a-fog', 11, 0) + '/><ellipse cx="90" cy="198" rx="110" ry="14" fill="#cfffe0" fill-opacity=".1"' + an('t2a-fog', 14, 3) + '/>';
      for (i = 0; i < 34; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(10 + R() * 185) + '" r="' + n1(.5 + R() * 1.2) + '" fill="' + ['#f6e8a8', '#cfffc0', '#fff'][i % 3] + '"' + an('t2a-rise', n1(6 + R() * 7), n1(R() * 8)) + '/>';
      return svg(lg(u + 'bg', [[0, '#0b2216'], [1, '#040806']]) + rg(u + 'ca', [[0, '#b6f08a', .5], [1, '#b6f08a', 0]]) + rg(u + 'gd', [[0, '#ffd27a', .3], [1, '#ffd27a', 0]]) + rg(u + 'mg', [[0, '#9ad8b0', .4], [1, '#9ad8b0', 0]]) + vgDef(u, .62), o + vignette(u));
    },
    /* ---- Dimensione Specchio: sala di monoliti di vetro in prospettiva, pavimento riflettente, schegge rifrangenti ---- */
    'dimensione-specchio': function (u) {
      var R = rng(13), o = '', i, d = '', VX = 160, VY = 94;
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', VX, VY, 120, '', 1);
      function P(x, y) { return n1(x) + ',' + n1(y); }
      function sc(z) { return 1 / (1 + z * 1.6); }
      var walls = '', Z = [0, .35, .75, 1.3, 2, 3, 4.4], j;
      for (j = 0; j < Z.length - 1; j++) {
        [-1, 1].forEach(function (sd) {
          var a = sc(Z[j]), b = sc(Z[j + 1]), xa = VX + sd * 190 * a, xb = VX + sd * 190 * b, ha = 120 * a, hb = 120 * b, g = (j % 2 ? 'wa' : 'wb');
          walls += '<polygon points="' + P(xa, VY - ha) + ' ' + P(xb, VY - hb) + ' ' + P(xb, VY + hb) + ' ' + P(xa, VY + ha) + '" fill="url(#' + u + g + ')" stroke="#e8eeff" stroke-opacity="' + n1(.35 + b * .4) + '" stroke-width=".7"/>';
          walls += '<path d="M' + P(xa + (xb - xa) * .35, VY - ha + (ha - hb) * .35 - ha * .02) + 'L' + P(xa + (xb - xa) * .35, VY + ha - (ha - hb) * .35) + '" stroke="#fff" stroke-opacity=".28"/><path d="M' + P(xa, VY - ha * .2) + 'L' + P(xb, VY - hb * .2) + '" stroke="#a9baff" stroke-opacity=".25"/>';
        });
        var a2 = sc(Z[j]), b2 = sc(Z[j + 1]);
        walls += '<polygon points="' + P(VX - 190 * a2, VY - 120 * a2) + ' ' + P(VX + 190 * a2, VY - 120 * a2) + ' ' + P(VX + 190 * b2, VY - 120 * b2) + ' ' + P(VX - 190 * b2, VY - 120 * b2) + '" fill="#2a3a8a" fill-opacity="' + n1(.1 + b2 * .15) + '" stroke="#e8eeff" stroke-opacity=".25" stroke-width=".6"/>';
      }
      o += walls;
      /* pavimento: lastra riflettente con il riflesso capovolto dei pannelli */
      o += '<polygon points="0,' + (VY + 120) + ' ' + P(VX - 190 * sc(0), VY + 120 * sc(0)) + ' ' + P(VX + 190 * sc(0), VY + 120 * sc(0)) + ' 320,' + (VY + 120) + ' 320,200 0,200" fill="#0a1030" fill-opacity=".55"/>';
      for (i = 0; i < 6; i++) o += '<path d="M' + P(VX - 190 * sc(i * .8), VY + 120 * sc(i * .8)) + 'L' + P(VX + 190 * sc(i * .8), VY + 120 * sc(i * .8)) + '" stroke="#a9baff" stroke-opacity="' + n1(.12 + (6 - i) * .03) + '"/>';
      o += '<ellipse cx="' + VX + '" cy="' + (VY + 52) + '" rx="26" ry="7" fill="#e8eeff" fill-opacity=".25"' + an('t2a-pulse', 5, 0, 'center') + '/><path d="M' + VX + ' ' + (VY + 8) + 'V' + (VY + 100) + '" stroke="#fff" stroke-opacity=".18" stroke-width="8"/>';
      /* fascio luminoso di fondo */
      o += '<circle cx="' + VX + '" cy="' + VY + '" r="9" fill="#fff"' + an('t2a-pulse', 4, 0, 'center') + '/><circle cx="' + VX + '" cy="' + VY + '" r="22" fill="#cfe0ff" fill-opacity=".35"/>';
      /* schegge di vetro in primo piano con frange cromatiche */
      var SH = [[40, 40, 22, -20], [270, 56, 28, 24], [60, 150, 18, 40], [262, 150, 24, -30], [118, 24, 12, 10], [214, 30, 14, -50]];
      SH.forEach(function (s, k) { var x = s[0], y = s[1], r = s[2], a = s[3]; o += '<g' + an('t2a-drift', 7 + k * 1.1, k * .6) + '><g transform="rotate(' + a + ' ' + x + ' ' + y + ')"><polygon points="' + P(x - r * .2, y - r) + ' ' + P(x + r * .7, y + r * .3) + ' ' + P(x - r * .5, y + r * .8) + '" fill="#ff5ad0" fill-opacity=".22" transform="translate(-1.6 0)"/><polygon points="' + P(x - r * .2, y - r) + ' ' + P(x + r * .7, y + r * .3) + ' ' + P(x - r * .5, y + r * .8) + '" fill="#4ad8ff" fill-opacity=".22" transform="translate(1.6 0)"/><polygon points="' + P(x - r * .2, y - r) + ' ' + P(x + r * .7, y + r * .3) + ' ' + P(x - r * .5, y + r * .8) + '" fill="url(#' + u + 'sh)" stroke="#fff" stroke-opacity=".8" stroke-width=".8"/><path d="M' + P(x - r * .2, y - r) + 'L' + P(x + r * .1, y + r * .35) + 'M' + P(x + r * .1, y + r * .35) + 'L' + P(x - r * .5, y + r * .8) + '" stroke="#fff" stroke-opacity=".55" stroke-width=".6"/></g></g>'; });
      o += '<rect x="-60" y="0" width="26" height="200" fill="url(#' + u + 'sw)" transform="skewX(-18)"' + an('t2a-sweep', 7, 0) + '/>';
      for (i = 0; i < 20; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(R() * 200) + '" r="' + n1(.4 + R() * .9) + '" fill="#fff"' + an('t2a-twinkle', n1(2 + R() * 3), n1(R() * 3)) + '/>';
      o += sparkle(256, 36, 5, '#fff', 2.4, .2) + sparkle(56, 100, 4, '#fff', 3, 1);
      return svg(lg(u + 'bg', [[0, '#1a2252'], [1, '#07091f']]) + rg(u + 'g1', [[0, '#8fa8ff', .6], [1, '#8fa8ff', 0]]) + lg(u + 'wa', [[0, '#7f9bff', .32], [1, '#c9a2ff', .12]], 'x1="0" y1="0" x2="1" y2="1"') + lg(u + 'wb', [[0, '#e8f0ff', .22], [1, '#7fc8ff', .08]], 'x1="1" y1="0" x2="0" y2="1"') + lg(u + 'sh', [[0, '#e8f0ff', .6], [1, '#7f9bff', .18]], 'x1="0" y1="0" x2="1" y2="1"') + lg(u + 'sw', [[0, '#fff', 0], [.5, '#fff', .28], [1, '#fff', 0]], 'x1="0" y1="0" x2="1" y2="0"') + vgDef(u), o + vignette(u));
    },
    /* ---- Dimensione Oscura: paesaggio alieno con squarcio cremisi, isole sospese, tentacoli, luna morta ---- */
    'dimensione-oscura': function (u) {
      var R = rng(41), o = '', i;
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 160, 70, 130, '', 1);
      /* luna morta con anello spezzato */
      o += '<circle cx="258" cy="40" r="26" fill="url(#' + u + 'mn)"/><circle cx="250" cy="34" r="5" fill="#000" fill-opacity=".35"/><circle cx="266" cy="48" r="3.4" fill="#000" fill-opacity=".3"/><ellipse cx="258" cy="40" rx="46" ry="8" fill="none" stroke="#b05fe0" stroke-opacity=".4" stroke-dasharray="26 6 10 8" transform="rotate(-22 258 40)"/>';
      /* squarcio dimensionale */
      var rift = 'M160 -4L150 28 166 52 148 84 170 112 156 150 164 164 172 150 178 112 160 84 182 52 168 28 170 -4Z';
      o += '<path d="' + rift + '" fill="#ff2e63" fill-opacity=".28" stroke="#ff2e63" stroke-opacity=".3" stroke-width="16" stroke-linejoin="round"' + an('t2a-pulse', 5, 0, '160px 80px') + '/><path d="' + rift + '" fill="url(#' + u + 'rf)" stroke="#ffd0dc" stroke-width="1.2" stroke-linejoin="round"/>';
      ['M163 40L120 62 98 40 64 56', 'M165 90L212 104 236 80 270 92', 'M160 130L124 146 100 134', 'M168 60L210 36 232 18'].forEach(function (dd, k) { o += '<path d="' + dd + '" stroke="#ff4d7a" stroke-width="2" fill="none" stroke-opacity=".8"' + an('t2a-flick', 2.8 + k * .7, k * .5) + '/><path d="' + dd + '" stroke="#ffd0dc" stroke-width=".6" fill="none"' + an('t2a-flick', 2.8 + k * .7, k * .5) + '/>'; });
      /* isole di roccia sospese con radici che pendono */
      [[60, 96, 34], [250, 112, 38], [118, 62, 18], [212, 66, 16]].forEach(function (b, k) {
        var x = b[0], y = b[1], w = b[2]; o += '<g' + an('t2a-drift', 8 + k * 1.5, k) + '><path d="M' + (x - w) + ' ' + y + 'Q' + x + ' ' + (y - w * .3) + ' ' + (x + w) + ' ' + y + 'L' + (x + w * .5) + ' ' + (y + w * .35) + 'L' + (x + w * .15) + ' ' + (y + w * .9) + 'L' + (x - w * .1) + ' ' + (y + w * .4) + 'L' + (x - w * .6) + ' ' + (y + w * .3) + 'Z" fill="#0b0414" stroke="#b05fe0" stroke-opacity=".5" stroke-width=".8"/><path d="M' + (x - w * .7) + ' ' + y + 'Q' + x + ' ' + (y - w * .2) + ' ' + (x + w * .7) + ' ' + y + '" stroke="#ff4d7a" stroke-opacity=".5" fill="none" stroke-width=".8"/>';
        for (i = 0; i < 4; i++) o += '<path d="M' + n1(x - w * .5 + i * w * .33) + ' ' + (y + w * .2) + 'q' + n1((R() - .5) * 8) + ' ' + n1(w * .5) + ' ' + n1((R() - .5) * 6) + ' ' + n1(w * .8) + '" stroke="#6a2fb0" stroke-opacity=".6" fill="none" stroke-width=".9"/>';
        o += '</g>';
      });
      /* tentacoli e guglie in primo piano */
      o += '<path d="M0 200V150Q8 120 6 96 14 130 24 150 30 126 40 110 42 140 54 160 66 150 84 200ZM320 200V140Q312 110 316 80 304 118 296 142 290 118 278 100 276 134 262 156 246 170 232 200Z" fill="#06020c"/>';
      [[30, 200, 14], [96, 200, 8], [230, 200, 10], [292, 200, 16]].forEach(function (t, k) { o += '<path d="M' + t[0] + ' 200C' + (t[0] + 10) + ' 170 ' + (t[0] - 12) + ' 156 ' + (t[0] + 6) + ' ' + (140 - t[2]) + '" stroke="#12061f" stroke-width="' + (t[2] / 3 + 2) + '" fill="none" stroke-linecap="round"' + an('t2a-swing', 6 + k, k, t[0] + 'px 200px') + '/>'; });
      o += '<path d="M0 200Q80 170 160 188T320 196V200Z" fill="#05010a"/><ellipse cx="160" cy="194" rx="170" ry="16" fill="#6a2fb0" fill-opacity=".3"' + an('t2a-fog', 10, 0) + '/><ellipse cx="90" cy="178" rx="100" ry="10" fill="#ff2e63" fill-opacity=".1"' + an('t2a-fog', 13, 2) + '/>';
      for (i = 0; i < 36; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(R() * 170) + '" r="' + n1(.4 + R() * 1) + '" fill="' + (i % 2 ? '#ff5a8a' : '#b58bff') + '"' + an(i % 3 ? 't2a-twinkle' : 't2a-rise', n1(3 + R() * 4), n1(R() * 4)) + '/>';
      return svg(lg(u + 'bg', [[0, '#2a0a3a'], [.55, '#12041c'], [1, '#05020a']]) + rg(u + 'g1', [[0, '#d02f5a', .5], [1, '#d02f5a', 0]]) + rg(u + 'mn', [[0, '#7a4a8a'], [1, '#1a0a24']], .35, .3, .8) + lg(u + 'rf', [[0, '#fff0f4'], [.5, '#ff6d90'], [1, '#c01850']]) + vgDef(u, .7), o + vignette(u));
    },
    /* ---- Regno Quantico: mondo microscopico organico, cellule bioluminescenti, filamenti, bokeh di profondità ---- */
    'regno-quantico': function (u) {
      var R = rng(17), o = '', d = '', i, j;
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 80, 60, 130, '', 1) + glow(u, 'g2', 250, 140, 130, '', 1);
      /* reticolo di fondo deformato dalle cellule (lente) */
      for (i = 0; i < 11; i++) { var p = ''; for (j = 0; j <= 16; j++) { var x = j * 20, y = 8 + i * 18, dx = x - 96, dy = y - 100, d2 = dx * dx + dy * dy + 900, ex = x - 244, ey = y - 120, e2 = ex * ex + ey * ey + 900; p += (j ? 'L' : 'M') + x + ' ' + n1(y - 3200 * dy / d2 / 4 - 2600 * ey / e2 / 4); } o += '<path d="' + p + '" fill="none" stroke="#6fe8ff" stroke-opacity=".12" stroke-width=".7"/>'; }
      /* bokeh di fondo sfocato */
      for (i = 0; i < 16; i++) { var bx = R() * 320, by = R() * 200, br = 6 + R() * 14; o += '<circle cx="' + n1(bx) + '" cy="' + n1(by) + '" r="' + n1(br) + '" fill="url(#' + u + 'bk' + (i % 2) + ')"' + an('t2a-drift', n1(9 + R() * 8), n1(R() * 6)) + '/>'; }
      /* filamenti con perle (assoni / fibre) */
      [['M-10 160 C60 120 90 150 130 100 S210 60 330 40', '#ff8ae8'], ['M-10 40 C50 70 110 40 160 90 S260 150 330 130', '#6fe8ff'], ['M120 -10 C110 40 150 70 140 120 S190 180 200 210', '#ffd27a']].forEach(function (f, k) {
        o += '<path d="' + f[0] + '" stroke="' + f[1] + '" stroke-opacity=".22" stroke-width="5" fill="none"/><path d="' + f[0] + '" stroke="' + f[1] + '" stroke-opacity=".8" stroke-width="1.1" fill="none"/><path d="' + f[0] + '" stroke="#fff" stroke-width="1.6" fill="none" stroke-dasharray="1.5 40" stroke-linecap="round"' + an('t2a-dash', 3 + k, k * .8) + '/>';
      });
      /* cellule: membrana traslucida, nucleo, organelli */
      var CE = [[96, 100, 40, '#6fe8ff', '#0a3a4a'], [244, 124, 34, '#ff8ae8', '#3a0a3a'], [180, 44, 20, '#ffd27a', '#3a2a0a'], [40, 168, 22, '#9aff9a', '#0a3a1a'], [290, 40, 18, '#c9a2ff', '#1a0a3a'], [150, 168, 14, '#6fe8ff', '#0a2a3a']];
      CE.forEach(function (c, k) {
        var cx = c[0], cy = c[1], r = c[2]; d += rg(u + 'ce' + k, [[0, c[3], .08], [.7, c[3], .22], [1, c[3], .7]], .5, .5, .5) + rg(u + 'nu' + k, [[0, '#fff', .95], [.4, c[3], .9], [1, c[4], .9]], .4, .4, .7);
        o += '<g' + an('t2a-drift', 8 + k * 1.4, k * .8) + '><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#' + u + 'ce' + k + ')" stroke="' + c[3] + '" stroke-opacity=".85" stroke-width="1.2"' + an('t2a-pulse', 5 + k, k * .5, cx + 'px ' + cy + 'px') + '/><path d="M' + n1(cx - r * .7) + ' ' + n1(cy - r * .4) + 'A' + n1(r * .8) + ' ' + n1(r * .8) + ' 0 0 1 ' + n1(cx - r * .1) + ' ' + n1(cy - r * .78) + '" stroke="#fff" stroke-opacity=".6" fill="none" stroke-width="1.2"/><circle cx="' + n1(cx + r * .08) + '" cy="' + n1(cy + r * .05) + '" r="' + n1(r * .3) + '" fill="url(#' + u + 'nu' + k + ')"/><circle cx="' + n1(cx + r * .1) + '" cy="' + n1(cy) + '" r="' + n1(r * .1) + '" fill="#fff"/>';
        for (i = 0; i < 6; i++) { var a = i * 1.05 + k, rr = r * (.5 + R() * .3); o += '<circle cx="' + n1(cx + Math.cos(a) * rr) + '" cy="' + n1(cy + Math.sin(a) * rr) + '" r="' + n1(r * (.05 + R() * .05)) + '" fill="' + c[3] + '" fill-opacity=".85"/><path d="M' + n1(cx + Math.cos(a) * rr) + ' ' + n1(cy + Math.sin(a) * rr) + 'L' + n1(cx + r * .08) + ' ' + n1(cy + r * .05) + '" stroke="' + c[3] + '" stroke-opacity=".3" stroke-width=".6"/>'; }
        o += '</g>';
      });
      for (i = 0; i < 70; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(R() * 200) + '" r="' + n1(.4 + R() * 1.3) + '" fill="' + ['#bff6ff', '#ffb6f2', '#fff2b0'][i % 3] + '"' + an(i % 3 ? 't2a-twinkle' : 't2a-rise', n1(2 + R() * 5), n1(R() * 4)) + '/>';
      return svg(lg(u + 'bg', [[0, '#062a34'], [1, '#04101a']]) + rg(u + 'g1', [[0, '#2fd0ff', .35], [1, '#2fd0ff', 0]]) + rg(u + 'g2', [[0, '#ff4fd8', .3], [1, '#ff4fd8', 0]]) + rg(u + 'bk0', [[0, '#6fe8ff', .22], [1, '#6fe8ff', 0]]) + rg(u + 'bk1', [[0, '#ff8ae8', .2], [1, '#ff8ae8', 0]]) + d + vgDef(u), o + vignette(u));
    },
    /* ---- Bifröst: strada di energia iridescente verso la porta dei mondi, flussi convergenti, aurore e stelle ---- */
    'bifrost': function (u) {
      var R = rng(3), o = '', i, cols = ['#ff5a8a', '#ffa24a', '#ffe066', '#6fe0a0', '#58d0ff', '#9d7bff', '#ff7ae0'], VX = 160, VY = 96;
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 250, 36, 120, '', 1) + glow(u, 'g2', 50, 150, 120, '', .9) + glow(u, 'gt', VX, VY, 80, '', 1);
      for (i = 0; i < 80; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(R() * 120) + '" r="' + n1(.3 + R() * 1.1) + '" fill="' + ['#fff', '#cfe6ff', '#ffe9b8'][i % 3] + '"' + an('t2a-twinkle', n1(2 + R() * 4), n1(R() * 5)) + '/>';
      for (i = 0; i < 4; i++) o += '<path d="M-20 ' + (70 - i * 12) + ' C80 ' + (10 + i * 10) + ' 220 ' + (80 - i * 10) + ' 340 ' + (20 + i * 8) + '" fill="none" stroke="' + cols[(i * 2 + 1) % 7] + '" stroke-opacity=".14" stroke-width="14"' + an('t2a-shimmer', 6 + i, i * .6) + '/>';
      /* mondi lontani ai lati */
      o += '<circle cx="268" cy="44" r="24" fill="url(#' + u + 'pl)"/><ellipse cx="268" cy="44" rx="40" ry="8" fill="none" stroke="#ffd9a8" stroke-opacity=".4" transform="rotate(-18 268 44)"/><circle cx="46" cy="52" r="10" fill="url(#' + u + 'p2)"/>';
      /* porta dei mondi all'orizzonte */
      o += '<circle cx="' + VX + '" cy="' + VY + '" r="22" fill="#fff" fill-opacity=".28"' + an('t2a-pulse', 4, 0, 'center') + '/><path d="M148 ' + (VY + 6) + 'V' + (VY - 12) + 'Q' + VX + ' ' + (VY - 30) + ' 172 ' + (VY - 12) + 'V' + (VY + 6) + '" fill="url(#' + u + 'gl)" stroke="#fff4d2" stroke-width="1.2"/><path d="M' + VX + ' ' + (VY - 24) + 'V' + (VY - 34) + '" stroke="#fff4d2"/><circle cx="' + VX + '" cy="' + (VY - 36) + '" r="2.4" fill="#fff"' + an('t2a-twinkle', 2, 0) + '/>';
      for (i = 0; i < 12; i++) { var a = (i / 12) * Math.PI * 2; o += '<path d="M' + n1(VX + Math.cos(a) * 24) + ' ' + n1(VY - 6 + Math.sin(a) * 24) + 'L' + n1(VX + Math.cos(a) * 52) + ' ' + n1(VY - 6 + Math.sin(a) * 52) + '" stroke="#fff4d2" stroke-opacity=".18"/>'; }
      /* il ponte: nastro in prospettiva con fibre iridescenti che convergono */
      o += '<polygon points="' + VX + ',' + VY + ' -60,200 380,200" fill="url(#' + u + 'br)" fill-opacity=".34"/>';
      for (i = -7; i <= 7; i++) { var ex = VX + i * 52, c = cols[(i + 7) % 7]; o += '<path d="M' + n1(VX + i * 2.4) + ' ' + VY + 'L' + ex + ' 204" stroke="' + c + '" stroke-width="' + n1(.9 + Math.abs(i) * .12) + '" stroke-opacity=".75"/><path d="M' + n1(VX + i * 2.4) + ' ' + VY + 'L' + ex + ' 204" stroke="#fff" stroke-width="1.2" stroke-dasharray="2 54" stroke-linecap="round"' + an('t2a-dash', n1(2.4 + (i + 7) % 5 * .5), n1((i + 7) * .2)) + '/>'; }
      for (i = 1; i < 7; i++) { var yy = VY + Math.pow(i / 6, 1.7) * (200 - VY), wd = (yy - VY) / (200 - VY) * 440; o += '<path d="M' + n1(VX - wd) + ' ' + n1(yy) + 'H' + n1(VX + wd) + '" stroke="#fff" stroke-opacity="' + n1(.08 + i * .03) + '"/>'; }
      o += '<path d="M' + VX + ' ' + VY + 'L-60 200M' + VX + ' ' + VY + 'L380 200" stroke="#fff" stroke-width="1.6" stroke-opacity=".8"/><path d="M' + VX + ' ' + VY + 'L-60 200M' + VX + ' ' + VY + 'L380 200" stroke="#fff" stroke-opacity=".22" stroke-width="8"/>';
      for (i = 0; i < 40; i++) { var t = R(), side = R() < .5 ? -1 : 1, px = VX + side * t * 190 * R(), py = VY + t * 108; o += '<circle cx="' + n1(px) + '" cy="' + n1(py) + '" r="' + n1(.5 + t * 1.8) + '" fill="' + cols[i % 7] + '"' + an('t2a-rise', n1(3 + R() * 4), n1(R() * 4)) + '/>'; }
      return svg(lg(u + 'bg', [[0, '#0b1240'], [.7, '#070a22'], [1, '#04061a']]) + rg(u + 'g1', [[0, '#9d7bff', .45], [1, '#9d7bff', 0]]) + rg(u + 'g2', [[0, '#58d0ff', .35], [1, '#58d0ff', 0]]) + rg(u + 'gt', [[0, '#fff', .8], [1, '#ffd9a8', 0]]) + rg(u + 'pl', [[0, '#ffe0b0'], [1, '#b0502a']], .35, .3, .8) + rg(u + 'p2', [[0, '#cfe6ff'], [1, '#2a3a8a']], .35, .3, .8) + lg(u + 'gl', [[0, '#fff4d2', .9], [1, '#ffd27a', .3]]) + lg(u + 'br', [[0, '#ff7ae0'], [.2, '#ffa24a'], [.4, '#ffe066'], [.6, '#6fe0a0'], [.8, '#58d0ff'], [1, '#9d7bff']], 'x1="0" y1="0" x2="1" y2="0"') + vgDef(u, .5), o + vignette(u));
    },
    /* ---- Il Vuoto: paesaggio desolato, nebbia, rovine, atmosfera apocalittica ---- */
    'il-vuoto': function (u) {
      var R = rng(29), o = '', i;
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'hz', 200, 118, 110, '', 1);
      /* sole nero eclissato con corona sbiadita */
      o += '<circle cx="214" cy="64" r="44" fill="url(#' + u + 'co)"/><circle cx="214" cy="64" r="21" fill="#050404"/><circle cx="214" cy="64" r="21" fill="none" stroke="#f1d8a3" stroke-opacity=".75" stroke-width="1.2"' + an('t2a-pulse', 8, 0, 'center') + '/>';
      for (i = 0; i < 16; i++) { var a = i * Math.PI / 8; o += '<path d="M' + n1(214 + Math.cos(a) * 24) + ' ' + n1(64 + Math.sin(a) * 24) + 'L' + n1(214 + Math.cos(a) * (36 + (i % 3) * 8)) + ' ' + n1(64 + Math.sin(a) * (36 + (i % 3) * 8)) + '" stroke="#f1d8a3" stroke-opacity=".28"/>'; }
      /* montagne lontane e rovine su due piani */
      o += '<path d="M0 138L30 118 58 132 92 104 130 130 160 112 200 136 246 108 290 130 320 116V200H0Z" fill="#14110c"/>';
      o += '<path d="M0 156L40 146 70 152 110 140 150 154 190 144 230 156 270 146 320 154V200H0Z" fill="#0c0a07"/>';
      /* colonne spezzate, arco crollato, monolito */
      o += '<path d="M40 156V120L44 114 48 122 52 118V156Z" fill="#0a0806" stroke="#8d8472" stroke-opacity=".4"/><path d="M92 154V108H98V154ZM118 154V120H124V154Z" fill="#0a0806" stroke="#8d8472" stroke-opacity=".4"/><path d="M90 108Q108 92 126 118" fill="none" stroke="#8d8472" stroke-opacity=".5" stroke-width="3"/><path d="M262 156V96L270 84 276 100 280 156Z" fill="#0a0806" stroke="#8d8472" stroke-opacity=".4"/><polygon points="170,156 176,128 188,126 194,156" fill="#0a0806" stroke="#8d8472" stroke-opacity=".35"/>';
      /* senso di scala: colosso spezzato in lontananza, torri in rovina e una minuscola figura in primo piano */
      o += '<path d="M128 140L132 70 140 52 146 60 150 44 156 70 160 140Z" fill="#0f0c08" fill-opacity=".85"/><path d="M300 150L306 110 312 96 316 150Z" fill="#0f0c08"/><path d="M136 100H158M138 120H156" stroke="#b0892a" stroke-opacity=".3"/><g fill="#020201"><circle cx="212" cy="164" r="1.7"/><path d="M210.4 165.6h3.2l.8 6.4h-1.2l-.6-3.6-.6 3.6h-1.2l-.6-3.6-.6 3.6h-1.2z"/></g>';
      /* terreno incrinato */
      o += '<path d="M0 200L60 168 120 178 200 164 260 174 320 166V200Z" fill="#050403"/><path d="M60 200L90 170M150 200L172 176M220 200L238 170M10 200L40 176" stroke="#c9a23a" stroke-opacity=".28" stroke-width="1.2"/>';
      /* bande di nebbia che scorrono */
      [[150, 150, 170, 18, .22, 12, 0], [60, 168, 150, 14, .2, 16, 3], [250, 140, 120, 12, .16, 10, 6], [160, 188, 190, 12, .26, 14, 2]].forEach(function (f) { o += '<ellipse cx="' + f[0] + '" cy="' + f[1] + '" rx="' + f[2] + '" ry="' + f[3] + '" fill="#9a907a" fill-opacity="' + f[4] + '"' + an('t2a-fog', f[5], f[6]) + '/>'; });
      /* cenere che cade lentamente */
      for (i = 0; i < 40; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(R() * 190) + '" r="' + n1(.4 + R() * 1) + '" fill="' + ['#8d8472', '#c9b890', '#5b5547'][i % 3] + '"' + an('t2a-ash', n1(7 + R() * 8), n1(R() * 8)) + '/>';
      return svg(lg(u + 'bg', [[0, '#1c1710'], [.55, '#0d0b08'], [1, '#050403']]) + rg(u + 'hz', [[0, '#b0892a', .35], [1, '#b0892a', 0]]) + rg(u + 'co', [[.3, '#f1d8a3', .0], [.6, '#f1d8a3', .22], [1, '#f1d8a3', 0]]) + vgDef(u, .7), o + vignette(u));
    },
    /* ---- Spider-Verse: ragnatela di dimensioni, mezzetinte da fumetto, glitch neon, skyline ---- */
    'spider-verse': function (u) {
      var R = rng(37), o = '', i, r, k;
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 80, 60, 110, '', 1) + glow(u, 'g2', 250, 130, 110, '', 1);
      o += '<rect width="320" height="200" fill="url(#' + u + 'ht)" fill-opacity=".5"/>';
      var cx = 160, cy = 96;
      for (i = 0; i < 18; i++) { var a = (i / 18) * Math.PI * 2; o += '<path d="M' + cx + ' ' + cy + ' L' + n1(cx + Math.cos(a) * 260) + ' ' + n1(cy + Math.sin(a) * 260) + '" stroke="#fff" stroke-opacity=".22"/>'; }
      for (r = 1; r < 7; r++) { var p = ''; for (k = 0; k < 18; k++) { var b = (k / 18) * Math.PI * 2, rr = r * 24 + (k % 2 ? -4 : 2); p += (k ? 'Q' : 'M') + n1(cx + Math.cos(b - .17) * rr * .93) + ' ' + n1(cy + Math.sin(b - .17) * rr * .93 * .82) + ' ' + n1(cx + Math.cos(b) * rr) + ' ' + n1(cy + Math.sin(b) * rr * .82) + ' '; } o += '<path d="' + p + 'Z" fill="none" stroke="#fff" stroke-opacity="' + n1(.36 - r * .035) + '"/>'; }
      /* portali-dimensione sovrapposti con bordi netti e colori sfalsati (stile fumetto) */
      [[70, 62, 26, '#2fd5ff', '#ff2f78'], [248, 70, 22, '#ff2f78', '#ffd02f'], [226, 142, 18, '#ffd02f', '#2fd5ff']].forEach(function (c, j) { o += '<g' + an('t2a-glitch', 4 + j, j * .6) + '><circle cx="' + (c[0] + 3) + '" cy="' + (c[1] + 2) + '" r="' + c[2] + '" fill="' + c[4] + '" fill-opacity=".5"/><circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#0a0420" stroke="' + c[3] + '" stroke-width="2.4"/><circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + n1(c[2] * .55) + '" fill="url(#' + u + 'ht)" stroke="' + c[4] + '" stroke-opacity=".8"/></g>'; });
      o += '<g' + an('t2a-glitch', 4, 0) + '><path d="M0 200L40 120 30 120 70 60" stroke="#2fd5ff" stroke-width="3" fill="none" stroke-opacity=".85"/><path d="M0 200L40 120 30 120 70 60" stroke="#ff2f78" stroke-width="3" fill="none" stroke-opacity=".7" transform="translate(3 0)"/></g>';
      o += '<path d="M0 200V150H20V130H40V160H58V120H78V170H100V140H122V176H150V200ZM200 200V164H222V134H244V156H266V118H288V150H306V132H320V200Z" fill="#06030f" fill-opacity=".94"/>';
      for (i = 0; i < 26; i++) o += '<rect x="' + n1(R() * 320) + '" y="' + n1(124 + R() * 66) + '" width="2.4" height="2.4" fill="' + (i % 3 ? '#ffd27a' : '#2fd5ff') + '"' + an('t2a-blink', n1(2 + R() * 3), n1(R() * 3)) + '/>';
      for (i = 0; i < 14; i++) { var aa = R() * Math.PI * 2, r2 = 24 + R() * 130; o += '<circle cx="' + n1(cx + Math.cos(aa) * r2) + '" cy="' + n1(cy + Math.sin(aa) * r2 * .82) + '" r="' + n1(1.4 + R() * 1.8) + '" fill="' + (i % 2 ? '#ff2f78' : '#2fd5ff') + '"' + an('t2a-twinkle', n1(2 + R() * 3), n1(R() * 3)) + '/>'; }
      return svg(lg(u + 'bg', [[0, '#240c3c'], [.55, '#0a0420'], [1, '#08183c']]) + rg(u + 'g1', [[0, '#ff2f78', .38], [1, '#ff2f78', 0]]) + rg(u + 'g2', [[0, '#2fd5ff', .34], [1, '#2fd5ff', 0]]) + '<pattern id="' + u + 'ht" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" fill="#ff2f78" fill-opacity=".35"/></pattern>' + vgDef(u, .5), o + vignette(u));
    },
    /* ---- Infinito: vortice cosmico da cui nascono sei flussi di energia, rifrazioni e profondità; il simbolo è solo un segno discreto ---- */
    'infinito': function (u) {
      var R = rng(43), o = '', i, cols = ['#a66bff', '#4aa8ff', '#ff4a5a', '#ffc94a', '#4ad98a', '#ff8a2a'], cx = 160, cy = 100;
      o += '<rect width="320" height="200" fill="#050308"/><rect width="320" height="200" fill="url(#' + u + 'bg)"/>';
      for (i = 0; i < 6; i++) o += '<ellipse cx="' + (40 + i * 48) + '" cy="' + (40 + (i % 2) * 120) + '" rx="80" ry="24" transform="rotate(' + (i * 36 - 40) + ' ' + (40 + i * 48) + ' ' + (40 + (i % 2) * 120) + ')" fill="' + cols[i] + '" fill-opacity=".07"' + an('t2a-fog', 14 + i * 2, i) + '/>';
      for (i = 0; i < 90; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(R() * 200) + '" r="' + n1(.3 + R() * 1.1) + '" fill="' + ['#fff', '#ffe9b8', '#cfe0ff'][i % 3] + '"' + an('t2a-twinkle', n1(2 + R() * 4), n1(R() * 5)) + '/>';
      /* sei flussi a spirale dal nucleo */
      cols.forEach(function (c, k) {
        var a0 = k * Math.PI / 3 - Math.PI / 2, pts = '', j, steps = 16;
        for (j = 0; j <= steps; j++) { var t = j / steps, a = a0 + t * 2.1, r = 8 + t * 150; pts += (j ? 'L' : 'M') + n1(cx + Math.cos(a) * r * 1.15) + ' ' + n1(cy + Math.sin(a) * r * .72) + ' '; }
        o += '<path d="' + pts + '" stroke="' + c + '" stroke-opacity=".16" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="' + pts + '" stroke="' + c + '" stroke-opacity=".5" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="' + pts + '" stroke="#fff" stroke-opacity=".85" stroke-width="1.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="' + pts + '" stroke="#fff" stroke-width="2.4" fill="none" stroke-dasharray="2 80" stroke-linecap="round"' + an('t2a-dash', n1(5 + k * .7), n1(k * .6)) + '/>';
        var ex = cx + Math.cos(a0 + 2.1) * 158 * 1.15, ey = cy + Math.sin(a0 + 2.1) * 158 * .72;
        o += '<circle cx="' + n1(ex) + '" cy="' + n1(ey) + '" r="12" fill="' + c + '" fill-opacity=".22"' + an('t2a-pulse', 3 + k * .4, k * .4, 'center') + '/><circle cx="' + n1(ex) + '" cy="' + n1(ey) + '" r="2.4" fill="#fff"/>';
      });
      /* anelli di rifrazione attorno al nucleo */
      o += '<g' + an('t2a-spin', 70, 0, cx + 'px ' + cy + 'px') + '><ellipse cx="' + cx + '" cy="' + cy + '" rx="46" ry="30" fill="none" stroke="#fff4d2" stroke-opacity=".5" stroke-dasharray="16 6 3 6"/><ellipse cx="' + cx + '" cy="' + cy + '" rx="70" ry="44" fill="none" stroke="#ffc94a" stroke-opacity=".28" stroke-dasharray="2 8"/></g><g' + an('t2a-spin-r', 110, 0, cx + 'px ' + cy + 'px') + '><ellipse cx="' + cx + '" cy="' + cy + '" rx="104" ry="64" fill="none" stroke="#a66bff" stroke-opacity=".25" stroke-dasharray="1 7"/></g>';
      o += '<circle cx="' + cx + '" cy="' + cy + '" r="26" fill="url(#' + u + 'co)"' + an('t2a-pulse', 4, 0, 'center') + '/><circle cx="' + cx + '" cy="' + cy + '" r="7" fill="#fff"/>';
      /* simbolo dell'infinito: segno sottile, non protagonista */
      var path = 'M160 100 C196 58 252 58 252 100 C252 142 196 142 160 100 C124 58 68 58 68 100 C68 142 124 142 160 100Z';
      o += '<path d="' + path + '" fill="none" stroke="#fff6dc" stroke-opacity=".5" stroke-width="1"/><path d="' + path + '" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="6 150" stroke-linecap="round"' + an('t2a-dash', 8, 0) + '/>';
      o += sparkle(cx, cy, 9, '#fff', 2.4, 0);
      return svg(rg(u + 'bg', [[0, '#2a1a40'], [1, '#050308']], .5, .5, .85) + rg(u + 'co', [[0, '#fff', .95], [.3, '#ffe9b8', .5], [1, '#ffc94a', 0]]) + vgDef(u, .55), o + vignette(u));
    },

    /* ---- M2 · Rete di Ragnatele (ricompensa «Operazione Spider-Verse»): due ragnatele d'angolo con rugiada, filo di seta in discesa, polvere di luce ---- */
    'rete-di-ragnatele': function (u) {
      var R = rng(56), o = '', i, r, k;
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 40, 30, 130, '', 1) + glow(u, 'g2', 290, 175, 120, '', 1);
      function web(cx, cy, dir, sc, op) {
        var g = '', n = 9, a0 = dir === 0 ? 0 : Math.PI, a1 = a0 + Math.PI / 2;
        for (i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; g += '<path d="M' + cx + ' ' + cy + 'L' + n1(cx + Math.cos(a) * 250 * sc) + ' ' + n1(cy + Math.sin(a) * 250 * sc) + '" stroke="#ffd9dc" stroke-opacity="' + n1(op * .55) + '" stroke-width=".6"/>'; }
        for (r = 1; r <= 8; r++) { var d = ''; for (k = 0; k <= n; k++) { var b = a0 + (a1 - a0) * k / n, rr = r * 27 * sc * (1 - .05 * Math.sin(k * 2.3 + r)); d += (k ? 'Q' : 'M') + n1(cx + Math.cos(b - (a1 - a0) / n / 2) * rr * .94) + ' ' + n1(cy + Math.sin(b - (a1 - a0) / n / 2) * rr * .94 + 3) + ' ' + n1(cx + Math.cos(b) * rr) + ' ' + n1(cy + Math.sin(b) * rr); } g += '<path d="' + d + '" fill="none" stroke="#ffd9dc" stroke-opacity="' + n1(op * (.62 - r * .04)) + '" stroke-width=".7"/>'; }
        return g;
      }
      o += web(0, 0, 0, 1, .9) + web(320, 200, 1, 1, .8);
      /* gocce di rugiada sui nodi: brillano a turno */
      for (i = 0; i < 26; i++) { var rx = R() * 150 + (i % 2 ? 0 : 0), ry = R() * 120, px = i % 2 ? 320 - rx : rx, py = i % 2 ? 200 - ry : ry; o += '<circle cx="' + n1(px) + '" cy="' + n1(py) + '" r="' + n1(.9 + R() * 1.6) + '" fill="#fff" fill-opacity=".85"' + an('t2a-twinkle', 2.6 + R() * 2.4, R() * 3, 'center') + '/>'; }
      /* filo di seta con ragno minimo: piccolo, non protagonista */
      o += '<path d="M232 0 L232 88" stroke="#fff" stroke-opacity=".5" stroke-width=".7"/><g' + an('t2a-swing', 6, 0, '232px 0px') + '><path d="M232 88 L232 96" stroke="#fff" stroke-opacity=".4" stroke-width=".7"/><circle cx="232" cy="100" r="4.2" fill="#14070b" stroke="#ff5c5f" stroke-width="1"/><circle cx="232" cy="100" r="1.6" fill="#ff5c5f"/></g>';
      for (i = 0; i < 18; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(R() * 200) + '" r="' + n1(.4 + R() * .9) + '" fill="#ffb3b6" fill-opacity="' + n1(.3 + R() * .4) + '"' + an('t2a-rise', 8 + R() * 8, R() * 8, 'center') + '/>';
      return svg(rg(u + 'bg', [[0, '#2a0b14'], [.6, '#12060b'], [1, '#050205']], .5, .5, .9) + rg(u + 'g1', [[0, '#ff5c5f', .34], [1, '#ff5c5f', 0]]) + rg(u + 'g2', [[0, '#b48ae0', .26], [1, '#b48ae0', 0]]) + vgDef(u, .6), o + vignette(u));
    },
    /* ---- M2 · Orologio Spezzato (ricompensa «Operazione Oltre il Tempo»): quadrante in due metà sfalsate, frammenti sospesi, onde di tempo ---- */
    'orologio-spezzato': function (u) {
      var R = rng(59), o = '', i, cx = 160, cy = 100;
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 160, 100, 140, '', 1);
      for (i = 0; i < 3; i++) o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (58 + i * 22) + '" fill="none" stroke="#4fd0ff" stroke-opacity=".35" stroke-width=".8"' + an('t2a-ripple', 5 + i, i * 1.4, 'center') + '/>';
      function face(dx, dy, clip) {
        var g = '<g clip-path="url(#' + u + clip + ')"><g transform="translate(' + dx + ' ' + dy + ')"><circle cx="' + cx + '" cy="' + cy + '" r="54" fill="#0b141a" stroke="#E3C79B" stroke-width="2.4"/><circle cx="' + cx + '" cy="' + cy + '" r="47" fill="none" stroke="#4fd0ff" stroke-opacity=".5" stroke-width=".8"/>';
        for (var t = 0; t < 12; t++) { var a = t * Math.PI / 6; g += '<path d="M' + n1(cx + Math.cos(a) * 41) + ' ' + n1(cy + Math.sin(a) * 41) + 'L' + n1(cx + Math.cos(a) * 47) + ' ' + n1(cy + Math.sin(a) * 47) + '" stroke="#E3C79B" stroke-width="' + (t % 3 ? 1.1 : 2) + '"/>'; }
        return g + '</g></g>';
      }
      o += '<clipPath id="' + u + 'ca"><path d="M0 0H' + (cx + 8) + 'L' + (cx - 8) + ' 62L' + (cx + 6) + ' 100L' + (cx - 10) + ' 150L' + (cx + 4) + ' 200H0Z"/></clipPath><clipPath id="' + u + 'cb"><path d="M320 0H' + (cx + 8) + 'L' + (cx - 8) + ' 62L' + (cx + 6) + ' 100L' + (cx - 10) + ' 150L' + (cx + 4) + ' 200H320Z"/></clipPath>';
      o += face(-4, -2, 'ca') + face(5, 4, 'cb');
      o += '<path d="M' + (cx + 8) + ' 46L' + (cx - 8) + ' 62L' + (cx + 6) + ' 100L' + (cx - 10) + ' 150" stroke="#4fd0ff" stroke-width="1.4" fill="none" stroke-opacity=".9"/>';
      o += '<g' + an('t2a-spin', 60, 0, cx + 'px ' + cy + 'px') + '><path d="M' + cx + ' ' + cy + 'L' + cx + ' ' + (cy - 36) + '" stroke="#f1e8d8" stroke-width="2.4" stroke-linecap="round"/></g><g' + an('t2a-spin', 14, 0, cx + 'px ' + cy + 'px') + '><path d="M' + cx + ' ' + cy + 'L' + (cx + 26) + ' ' + (cy + 12) + '" stroke="#E3C79B" stroke-width="1.8" stroke-linecap="round"/></g><circle cx="' + cx + '" cy="' + cy + '" r="3.4" fill="#4fd0ff"/>';
      for (i = 0; i < 9; i++) { var sa = R() * 6.28, sr = 62 + R() * 34, sx = cx + Math.cos(sa) * sr, sy = cy + Math.sin(sa) * sr * .8; o += '<path d="M' + n1(sx) + ' ' + n1(sy) + 'l' + n1(3 + R() * 6) + ' ' + n1(-2 - R() * 4) + 'l' + n1(-1 - R() * 3) + ' ' + n1(5 + R() * 4) + 'Z" fill="#E3C79B" fill-opacity=".7"' + an('t2a-drift', 6 + R() * 6, R() * 5, 'center') + '/>'; }
      o += sparkle(cx - 8, 62, 7, '#fff', 3, 0) + sparkle(cx + 6, 150, 6, '#4fd0ff', 3.6, 1.2);
      return svg(rg(u + 'bg', [[0, '#0e2430'], [.6, '#081018'], [1, '#030609']], .5, .5, .9) + rg(u + 'g1', [[0, '#4fd0ff', .3], [1, '#4fd0ff', 0]]) + vgDef(u, .6), o + vignette(u));
    },

    /* ---- M3 · Variante Prima (ricompensa esclusiva del mandato leggendario): anello a quattro archi con i colori delle specializzazioni, rombo d'oro, onde e polvere di luce ---- */
    'variante-prima': function (u) {
      var R = rng(64), o = '', i, cx = 160, cy = 100, cols = ['#E3C79B', '#4fd0ff', '#b48ae0', '#ff5c5f'];
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 160, 100, 130, '', 1);
      for (i = 0; i < 3; i++) o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (52 + i * 26) + '" fill="none" stroke="#E3C79B" stroke-opacity=".28" stroke-width=".8"' + an('t2a-ripple', 5.5 + i, i * 1.5, 'center') + '/>';
      var ring = '';
      for (i = 0; i < 4; i++) { var a0 = -Math.PI / 2 + i * Math.PI / 2 + .13, a1 = -Math.PI / 2 + (i + 1) * Math.PI / 2 - .13, r = 46; ring += '<path d="M' + n1(cx + r * Math.cos(a0)) + ' ' + n1(cy + r * Math.sin(a0)) + 'A' + r + ' ' + r + ' 0 0 1 ' + n1(cx + r * Math.cos(a1)) + ' ' + n1(cy + r * Math.sin(a1)) + '" fill="none" stroke="' + cols[i] + '" stroke-width="9" stroke-linecap="round" stroke-opacity=".92"/>'; }
      o += '<g' + an('t2a-spin', 90, 0, cx + 'px ' + cy + 'px') + '>' + ring + '</g>';
      o += '<circle cx="' + cx + '" cy="' + cy + '" r="64" fill="none" stroke="#f6dc9c" stroke-opacity=".5" stroke-width="1" stroke-dasharray="1.5 5" stroke-linecap="round"/>';
      o += '<g' + an('t2a-pulse', 4.5, 0, cx + 'px ' + cy + 'px') + '><path d="M' + cx + ' ' + (cy - 20) + 'L' + (cx + 17) + ' ' + cy + 'L' + cx + ' ' + (cy + 20) + 'L' + (cx - 17) + ' ' + cy + 'Z" fill="#E3C79B" stroke="#f6dc9c" stroke-width="1.6" stroke-linejoin="round"/><path d="M' + cx + ' ' + (cy - 11) + 'L' + (cx + 8) + ' ' + cy + 'L' + cx + ' ' + (cy + 11) + 'L' + (cx - 8) + ' ' + cy + 'Z" fill="#fff" fill-opacity=".55"/></g>';
      for (i = 0; i < 20; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(R() * 200) + '" r="' + n1(.5 + R() * 1) + '" fill="' + cols[i % 4] + '" fill-opacity="' + n1(.35 + R() * .45) + '"' + an('t2a-rise', 6 + R() * 5, R() * 6) + '/>';
      o += sparkle(cx, cy - 46, 7, '#fff', 3.2, 0) + sparkle(cx + 46, cy, 6, '#4fd0ff', 3.8, 1) + sparkle(cx, cy + 46, 6, '#b48ae0', 3.4, 2) + sparkle(cx - 46, cy, 6, '#ff5c5f', 4, .6);
      return svg(rg(u + 'bg', [[0, '#241a0c'], [.6, '#100b06'], [1, '#040302']], .5, .5, .9) + rg(u + 'g1', [[0, '#E3C79B', .28], [1, '#E3C79B', 0]]) + vgDef(u, .6), o + vignette(u));
    },
  };
  W.tvaT2Scenes5 = { scene: function (id, uid) { var f = N[id]; return f ? f('t2s' + (uid || '') + id.replace(/[^a-z]/g, '').slice(0, 6)) : ''; }, ids: Object.keys(N) };
})(window);
