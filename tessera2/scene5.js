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

  var N = {
    /* ---- Sacra Linea Temporale: il fiume di luce dorata, i rami divergenti, le nebulose dell'eternità ---- */
    'sacra-linea': function (u) {
      var R = rng(11), o = '';
      o += glow(u, 'n1', 70, 40, 130, '', .9) + glow(u, 'n2', 270, 160, 140, '', .8) + glow(u, 'n3', 160, 100, 120, '', .9);
      for (var i = 0; i < 7; i++) o += '<path d="M-10 ' + (30 + i * 24) + ' C90 ' + (10 + i * 26) + ' 210 ' + (60 + i * 18) + ' 330 ' + (26 + i * 24) + '" stroke="#e3c79b" stroke-opacity="' + n1(.05 + i * .008) + '" stroke-width="1" fill="none"/>';
      o += '<path d="M96 96 C140 56 210 36 330 22" stroke="url(#' + u + 'br1)" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M96 96 C150 70 230 60 330 64" stroke="url(#' + u + 'br1)" stroke-width="1.6" fill="none" stroke-opacity=".6"/>';
      o += '<path d="M190 108 C230 150 270 168 330 184" stroke="url(#' + u + 'br2)" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M190 108 C236 128 280 134 330 140" stroke="url(#' + u + 'br2)" stroke-width="1.6" fill="none" stroke-opacity=".6"/>';
      o += '<path d="M-10 100 C90 82 210 120 330 98" stroke="#f59a23" stroke-opacity=".28" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M-10 100 C90 82 210 120 330 98" stroke="#ffd27a" stroke-opacity=".6" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-10 100 C90 82 210 120 330 98" stroke="#fff4d2" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
      o += '<path d="M-10 100 C90 82 210 120 330 98" stroke="#fff" stroke-width="1.6" fill="none" stroke-dasharray="16 150"' + an('t2a-dash', 5, 0) + '/>';
      [[40, 94, 4], [96, 92, 5.5], [190, 108, 5.5], [262, 104, 4]].forEach(function (p, i) { o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (p[2] * 3) + '" fill="url(#' + u + 'nd)"' + an('t2a-pulse', 3.4 + i * .5, i * .5, 'center') + '/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="#fff0c4"/>'; });
      o += '<g' + an('t2a-spin', 90, 0, '160px 100px') + '><circle cx="160" cy="100" r="86" fill="none" stroke="#e3c79b" stroke-opacity=".12" stroke-dasharray="2 7"/><circle cx="160" cy="100" r="64" fill="none" stroke="#f59a23" stroke-opacity=".10"/></g>';
      o += stars(R, 34, 4, 196, ['#ffe9b8', '#f59a23', '#fff'], 1.1, 't2a-twinkle', 3, 7) + sparkle(250, 38, 5, '#d9b6ff', 3.2, .2) + sparkle(296, 172, 5, '#ff8a9a', 3.6, .9) + sparkle(46, 150, 4, '#ffe9b8', 2.8, 1.4);
      return svg(lg(u + 'bg', [[0, '#241508'], [.6, '#120b06'], [1, '#08060a']]) + rg(u + 'n1', [[0, '#6b3fb0', .5], [1, '#6b3fb0', 0]]) + rg(u + 'n2', [[0, '#b0402a', .45], [1, '#b0402a', 0]]) + rg(u + 'n3', [[0, '#f59a23', .38], [1, '#f59a23', 0]]) + rg(u + 'nd', [[0, '#ffd27a', .9], [1, '#ffd27a', 0]]) + lg(u + 'br1', [[0, '#b86bff', 0], [.4, '#c68bff', .9], [1, '#c68bff', .2]], 'x1="0" y1="0" x2="1" y2="0"') + lg(u + 'br2', [[0, '#ff5a6e', 0], [.4, '#ff6d80', .9], [1, '#ff6d80', .2]], 'x1="0" y1="0" x2="1" y2="0"') + vgDef(u), '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + o + vignette(u));
    },
    /* ---- Terminale TVA: la sala dei monitor, griglia prospettica, orologio olografico ---- */
    'terminale-tva': function (u) {
      var R = rng(7), o = '';
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 240, 70, 110, '', .9) + glow(u, 'g2', 60, 150, 100, '', .7);
      /* pavimento in prospettiva */
      for (var i = 0; i < 9; i++) { var yy = 120 + Math.pow(i / 8, 1.8) * 80; o += '<path d="M0 ' + n1(yy) + 'H320" stroke="#2fbfb0" stroke-opacity="' + n1(.1 + i * .02) + '"/>'; }
      for (var j = -8; j <= 8; j++) o += '<path d="M' + n1(160 + j * 8) + ' 120L' + n1(160 + j * 44) + ' 200" stroke="#2fbfb0" stroke-opacity=".14"/>';
      /* monitor */
      [[14, 26, 78, 52], [100, 18, 66, 44], [14, 86, 78, 22]].forEach(function (m, k) {
        o += '<rect x="' + m[0] + '" y="' + m[1] + '" width="' + m[2] + '" height="' + m[3] + '" rx="3" fill="#06161a" stroke="#f59a23" stroke-opacity=".55"/><rect x="' + (m[0] + 3) + '" y="' + (m[1] + 3) + '" width="' + (m[2] - 6) + '" height="' + (m[3] - 6) + '" fill="url(#' + u + 'sc)" fill-opacity=".7"/>';
        for (var r = 0; r < Math.floor((m[3] - 10) / 7); r++) o += '<rect x="' + (m[0] + 7) + '" y="' + (m[1] + 8 + r * 7) + '" width="' + n1(14 + R() * (m[2] - 34)) + '" height="2.4" rx="1.2" fill="' + (r % 3 ? '#6fe0d0' : '#f6c86a') + '" fill-opacity=".8"' + an('t2a-blink', 2.6 + R() * 3, R() * 3) + '/>';
      });
      /* orologio olografico */
      o += '<g' + an('t2a-spin', 60, 0, '230px 90px') + '><circle cx="230" cy="90" r="46" fill="none" stroke="#6fe0d0" stroke-opacity=".6" stroke-dasharray="3 5"/></g><circle cx="230" cy="90" r="36" fill="#6fe0d0" fill-opacity=".06" stroke="#6fe0d0" stroke-opacity=".7"/><g' + an('t2a-spin', 20, 0, '230px 90px') + '><path d="M230 90V62" stroke="#f6c86a" stroke-width="2" stroke-linecap="round"/></g><g' + an('t2a-spin', 240, 0, '230px 90px') + '><path d="M230 90L248 98" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><circle cx="230" cy="90" r="3" fill="#fff"/>';
      for (var t = 0; t < 12; t++) { var a = t * Math.PI / 6; o += '<path d="M' + n1(230 + Math.cos(a) * 32) + ' ' + n1(90 + Math.sin(a) * 32) + 'L' + n1(230 + Math.cos(a) * 36) + ' ' + n1(90 + Math.sin(a) * 36) + '" stroke="#6fe0d0"/>'; }
      for (var c = 0; c < 9; c++) o += '<rect x="' + (186 + c * 13) + '" y="' + (176 - (c % 4) * 9) + '" width="7" height="' + (10 + (c % 4) * 9) + '" fill="#6fe0d0" fill-opacity=".4"' + an('t2a-wave', 2.2 + c * .2, c * .2) + '/>';
      o += '<path d="M8 8h22M8 8v22M312 8h-22M312 8v22M8 192h22M8 192v-22M312 192h-22M312 192v-22" stroke="#6fe0d0" stroke-opacity=".6" stroke-width="1.4" fill="none"/>';
      o += '<g' + an('t2a-scan', 5.5, 0) + '><rect x="0" y="-26" width="320" height="26" fill="url(#' + u + 'sw)"/></g>';
      return svg(lg(u + 'bg', [[0, '#0a1c20'], [1, '#050a0c']]) + rg(u + 'g1', [[0, '#2fbfb0', .35], [1, '#2fbfb0', 0]]) + rg(u + 'g2', [[0, '#f59a23', .25], [1, '#f59a23', 0]]) + lg(u + 'sc', [[0, '#0d3a40'], [1, '#05161a']]) + lg(u + 'sw', [[0, '#6fe0d0', 0], [1, '#6fe0d0', .35]]) + vgDef(u), o + vignette(u));
    },
    /* ---- Multiverso: universi come sfere di vetro collegate da fili luminosi ---- */
    'multiverso': function (u) {
      var R = rng(23), o = '';
      o += glow(u, 'n1', 60, 40, 130, '', 1) + glow(u, 'n2', 270, 170, 140, '', 1) + glow(u, 'n3', 170, 100, 90, '', .8);
      var P = [[60, 120, 26, 'a'], [128, 52, 18, 'b'], [196, 130, 30, 'c'], [268, 56, 22, 'd'], [244, 168, 12, 'e'], [28, 56, 10, 'f'], [150, 170, 9, 'g']];
      for (var i = 0; i < P.length - 1; i++) { var a = P[i], b = P[(i + 2) % P.length]; o += '<path d="M' + a[0] + ' ' + a[1] + ' Q' + n1((a[0] + b[0]) / 2 + 10) + ' ' + n1((a[1] + b[1]) / 2 - 24) + ' ' + b[0] + ' ' + b[1] + '" stroke="#c9a2ff" stroke-opacity=".38" stroke-width="1" fill="none"/>'; }
      o += '<path d="M60 120 Q128 30 196 130 T268 56" stroke="#fff" stroke-width="1.4" fill="none" stroke-dasharray="6 140"' + an('t2a-dash', 6, 0) + '/>';
      P.forEach(function (p, k) { var cols = [['#ff9bd4', '#7a2bd0'], ['#8fe8ff', '#2058d0'], ['#ffd27a', '#c0501e'], ['#b6ffb0', '#1f9a62'], ['#ffb0a0', '#a01e4c'], ['#c9a2ff', '#4a2bd0'], ['#8fe8ff', '#1f5ad0']][k % 7]; o += '<g' + an('t2a-drift', 8 + k * 1.4, k * .7) + '><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (p[2] * 1.7) + '" fill="url(#' + u + 'h' + (k % 3) + ')"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="url(#' + u + 's' + (k % 4) + ')" stroke="#fff" stroke-opacity=".45" stroke-width=".8"/><ellipse cx="' + n1(p[0] - p[2] * .35) + '" cy="' + n1(p[1] - p[2] * .4) + '" rx="' + n1(p[2] * .38) + '" ry="' + n1(p[2] * .22) + '" fill="#fff" fill-opacity=".55" transform="rotate(-30 ' + n1(p[0] - p[2] * .35) + ' ' + n1(p[1] - p[2] * .4) + ')"/></g>'; });
      o += '<g' + an('t2a-spin', 70, 0, '160px 100px') + '><ellipse cx="160" cy="100" rx="150" ry="52" fill="none" stroke="#b79cf0" stroke-opacity=".22" stroke-dasharray="2 8"/></g>';
      o += stars(R, 40, 2, 198, ['#fff', '#b79cf0', '#6fd0e0'], 1.1, 't2a-twinkle', 3, 7);
      return svg(rg(u + 'bgr', [[0, '#2b1a52'], [1, '#06040d']], .5, .5, .85) + rg(u + 'n1', [[0, '#8a5bff', .5], [1, '#8a5bff', 0]]) + rg(u + 'n2', [[0, '#2fd0ff', .42], [1, '#2fd0ff', 0]]) + rg(u + 'n3', [[0, '#ff7ab8', .3], [1, '#ff7ab8', 0]]) +
        [0, 1, 2].map(function (k) { return rg(u + 'h' + k, [[.55, ['#c9a2ff', '#8fe8ff', '#ff9bd4'][k], .3], [1, ['#c9a2ff', '#8fe8ff', '#ff9bd4'][k], 0]]); }).join('') +
        [['#ff9bd4', '#7a2bd0'], ['#8fe8ff', '#2058d0'], ['#ffd27a', '#c0501e'], ['#b6ffb0', '#1f9a62']].map(function (c, k) { return rg(u + 's' + k, [[0, c[0]], [1, c[1]]], .35, .3, .75); }).join('') + vgDef(u, .5), '<rect width="320" height="200" fill="#07050f"/><rect width="320" height="200" fill="url(#' + u + 'bgr)"/>' + o + vignette(u));
    },
    /* ---- Archivio Dorato: la navata infinita degli scaffali, luce dall'alto, polvere d'oro ---- */
    'archivio-dorato': function (u) {
      var R = rng(5), o = '';
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'lt', 160, 70, 130, '', 1);
      /* volta ad arco */
      for (var a = 0; a < 5; a++) o += '<path d="M' + (20 + a * 6) + ' 200V' + (96 - a * 4) + 'Q160 ' + (-20 + a * 14) + ' ' + (300 - a * 6) + ' ' + (96 - a * 4) + 'V200" fill="none" stroke="#e3c79b" stroke-opacity="' + n1(.34 - a * .06) + '" stroke-width="1.4"/>';
      /* scaffali in prospettiva: due pareti */
      for (var s = 0; s < 6; s++) { var x0 = 4 + s * 21, x1 = 10 + s * 21, yt = 20 + s * 8, yb = 196 - s * 12, k = s / 5; o += '<path d="M' + x0 + ' ' + yt + 'L' + (x1 + 12) + ' ' + (yt + 6) + 'V' + (yb - 4) + 'L' + x0 + ' ' + yb + 'Z" fill="#2b1c0b" fill-opacity="' + n1(.9 - k * .2) + '" stroke="#e3c79b" stroke-opacity=".3"/>'; for (var b = 0; b < 5; b++) { var yy = yt + 12 + b * ((yb - yt - 20) / 5); o += '<path d="M' + (x0 + 2) + ' ' + yy + 'L' + (x1 + 10) + ' ' + (yy + 4) + '" stroke="' + ['#b0402a', '#2f7a62', '#c89a3a', '#5a3a8a', '#e3c79b'][(b + s) % 5] + '" stroke-opacity=".7" stroke-width="3.4"/>'; } }
      for (var s2 = 0; s2 < 6; s2++) { var X0 = 316 - s2 * 21, X1 = 310 - s2 * 21, YT = 20 + s2 * 8, YB = 196 - s2 * 12, K = s2 / 5; o += '<path d="M' + X0 + ' ' + YT + 'L' + (X1 - 12) + ' ' + (YT + 6) + 'V' + (YB - 4) + 'L' + X0 + ' ' + YB + 'Z" fill="#2b1c0b" fill-opacity="' + n1(.9 - K * .2) + '" stroke="#e3c79b" stroke-opacity=".3"/>'; for (var b2 = 0; b2 < 5; b2++) { var Y2 = YT + 12 + b2 * ((YB - YT - 20) / 5); o += '<path d="M' + (X0 - 2) + ' ' + Y2 + 'L' + (X1 - 10) + ' ' + (Y2 + 4) + '" stroke="' + ['#c89a3a', '#8a2f2f', '#e3c79b', '#2f6a7a', '#b0402a'][(b2 + s2) % 5] + '" stroke-opacity=".7" stroke-width="3.4"/>'; } }
      /* raggi di luce */
      [[-26, 14], [-8, 8], [10, 10], [28, 14]].forEach(function (r, i) { o += '<path d="M' + (160 + r[0] * .4) + ' 0L' + (160 + r[0] * 4) + ' 200H' + (160 + r[0] * 4 + r[1] * 4) + 'L' + (160 + r[0] * .4 + r[1] * .4) + ' 0Z" fill="url(#' + u + 'ray)"' + an('t2a-shimmer', 6 + i, i * .7) + '/>'; });
      o += '<ellipse cx="160" cy="190" rx="70" ry="9" fill="#f6c86a" fill-opacity=".25"' + an('t2a-pulse', 6, 0, 'center') + '/>';
      o += stars(R, 34, 20, 196, ['#ffe08a', '#f6c86a', '#fff2cf'], 1.4, 't2a-rise', 7, 13);
      return svg(lg(u + 'bg', [[0, '#26180a'], [1, '#0a0705']]) + rg(u + 'lt', [[0, '#f6c86a', .55], [1, '#f6c86a', 0]]) + lg(u + 'ray', [[0, '#ffe7a8', .35], [1, '#ffe7a8', 0]]) + vgDef(u, .62), o + vignette(u));
    },
    /* ---- Yggdrasil: l'Albero del Mondo, chioma luminosa, i nove regni come lanterne ---- */
    'yggdrasil': function (u) {
      var R = rng(31), o = '';
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'ca', 160, 70, 130, '', 1) + glow(u, 'mg', 160, 190, 150, '', .8);
      /* chioma */
      for (var i = 0; i < 46; i++) { var a = R() * Math.PI * 2, rr = Math.sqrt(R()) * 98, x = 160 + Math.cos(a) * rr * 1.25, y = 66 + Math.sin(a) * rr * .72; o += '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(2 + R() * 6) + '" fill="' + ['#7fd46a', '#b6f08a', '#f6c86a', '#4aa86a'][i % 4] + '" fill-opacity="' + n1(.28 + R() * .4) + '"' + an('t2a-drift', 6 + R() * 6, R() * 5) + '/>'; }
      /* tronco e rami */
      o += '<path d="M146 200C150 170 148 150 150 130 C152 112 140 98 118 88 M174 200C170 170 172 150 170 130 C168 112 182 98 206 86 M160 130C158 108 160 84 160 52 M152 122C136 124 112 118 92 124 M170 120C188 122 212 116 232 122" stroke="#6b4a1e" stroke-width="9" stroke-linecap="round" fill="none"/>';
      o += '<path d="M146 200C150 170 148 150 150 130 C152 112 140 98 118 88 M174 200C170 170 172 150 170 130 C168 112 182 98 206 86 M160 130C158 108 160 84 160 52" stroke="#e3c79b" stroke-opacity=".35" stroke-width="1.4" fill="none"/>';
      /* radici */
      o += '<path d="M146 198C120 192 96 196 70 190M146 198C130 200 112 200 96 198M174 198C200 192 224 196 250 190M174 198C190 200 208 200 224 198" stroke="#4a3314" stroke-width="5" stroke-linecap="round" fill="none"/>';
      /* i nove regni */
      [[56, 40], [100, 22], [160, 14], [220, 22], [264, 40], [38, 92], [282, 92], [74, 140], [246, 140]].forEach(function (p, i) { var c = ['#7fe3ff', '#f6c86a', '#ffffff', '#ff8a6a', '#b79cf0', '#8fe8a0', '#ff9bd4', '#6fe0d0', '#ffd27a'][i]; o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="14" fill="' + c + '" fill-opacity=".14"' + an('t2a-pulse', 3.4 + i * .3, i * .4, 'center') + '/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="' + c + '"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="6.4" fill="none" stroke="' + c + '" stroke-opacity=".6" stroke-width=".8"/>'; });
      o += '<ellipse cx="160" cy="196" rx="160" ry="20" fill="#9ad8b0" fill-opacity=".16"' + an('t2a-wave', 8, 0) + '/>';
      o += stars(R, 22, 20, 190, ['#f6e8a8', '#cfffc0'], 1.2, 't2a-rise', 6, 12);
      return svg(lg(u + 'bg', [[0, '#0e2418'], [1, '#050a07']]) + rg(u + 'ca', [[0, '#b6f08a', .5], [1, '#b6f08a', 0]]) + rg(u + 'mg', [[0, '#9ad8b0', .4], [1, '#9ad8b0', 0]]) + vgDef(u, .6), o + vignette(u));
    },
    /* ---- Dimensione Specchio: schegge di vetro, orizzonte riflesso, bagliori che scorrono ---- */
    'dimensione-specchio': function (u) {
      var R = rng(13), o = '';
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 160, 90, 130, '', 1);
      o += '<g' + an('t2a-spin', 120, 0, '160px 100px') + '>';
      for (var i = 0; i < 14; i++) { var a = (i / 14) * Math.PI * 2 + R() * .2, r1 = 14 + R() * 20, r2 = 80 + R() * 70, w = .16 + R() * .12; o += '<polygon points="' + n1(160 + Math.cos(a) * r1) + ',' + n1(100 + Math.sin(a) * r1) + ' ' + n1(160 + Math.cos(a - w) * r2) + ',' + n1(100 + Math.sin(a - w) * r2) + ' ' + n1(160 + Math.cos(a + w) * r2 * .9) + ',' + n1(100 + Math.sin(a + w) * r2 * .9) + '" fill="url(#' + u + 'f' + (i % 3) + ')" fill-opacity="' + n1(.32 + R() * .4) + '" stroke="#e8eeff" stroke-opacity=".5" stroke-width=".7"/>'; }
      o += '</g>';
      /* orizzonte riflesso */
      o += '<rect x="0" y="108" width="320" height="92" fill="#080b22" fill-opacity=".55"/><path d="M0 108H320" stroke="#e8eeff" stroke-opacity=".7"/>';
      for (var k = 0; k < 6; k++) o += '<path d="M' + n1(30 + k * 52) + ' 108L' + n1(60 + k * 40) + ' 200" stroke="#a9baff" stroke-opacity=".18"/>';
      o += '<g' + an('t2a-spin-r', 80, 0, '160px 100px') + '><polygon points="160,52 212,100 160,148 108,100" fill="none" stroke="#fff" stroke-opacity=".55"/><polygon points="160,72 192,100 160,128 128,100" fill="#fff" fill-opacity=".08" stroke="#fff" stroke-opacity=".4"/></g>';
      o += '<rect x="-60" y="0" width="34" height="200" fill="url(#' + u + 'sw)" transform="skewX(-18)"' + an('t2a-sweep', 6.5, 0) + '/><rect x="-60" y="0" width="14" height="200" fill="url(#' + u + 'sw)" transform="skewX(-18)"' + an('t2a-sweep', 6.5, .5) + '/>';
      o += stars(R, 20, 4, 100, ['#fff', '#cfd8ff'], 1, 't2a-twinkle', 2, 5) + sparkle(250, 44, 5, '#fff', 2.4, .2) + sparkle(54, 70, 4, '#fff', 3, 1);
      return svg(lg(u + 'bg', [[0, '#1a2252'], [1, '#07091f']]) + rg(u + 'g1', [[0, '#8fa8ff', .5], [1, '#8fa8ff', 0]]) + [['#8fa8ff', '#e8c7ff'], ['#c9a2ff', '#7fc8ff'], ['#e8eeff', '#9aa8ff']].map(function (c, k) { return lg(u + 'f' + k, [[0, c[0]], [1, c[1]]], 'x1="0" y1="0" x2="1" y2="1"'); }).join('') + lg(u + 'sw', [[0, '#fff', 0], [.5, '#fff', .32], [1, '#fff', 0]], 'x1="0" y1="0" x2="1" y2="0"') + vgDef(u), o + vignette(u));
    },
    /* ---- Dimensione Oscura: vortice cremisi e violetto, cielo fratturato, presenze ---- */
    'dimensione-oscura': function (u) {
      var R = rng(41), o = '';
      o += '<rect width="320" height="200" fill="#05020a"/><rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 160, 100, 120, '', 1);
      o += '<g' + an('t2a-spin', 70, 0, '160px 100px') + '>';
      for (var i = 0; i < 9; i++) o += '<path d="M160 100 m' + (-12 - i * 13) + ' 0 a' + (12 + i * 13) + ' ' + (9 + i * 9) + ' 0 1 1 ' + (24 + i * 26) + ' 0" fill="none" stroke="' + (i % 2 ? '#d02f5a' : '#8a4fe0') + '" stroke-opacity="' + n1(.7 - i * .06) + '" stroke-width="' + n1(2.6 - i * .2) + '" stroke-linecap="round" transform="rotate(' + i * 41 + ' 160 100)"/>';
      o += '</g>';
      o += '<circle cx="160" cy="100" r="30" fill="#000" stroke="#ff2e63" stroke-opacity=".75" stroke-width="1.6"' + an('t2a-pulse', 5, 0, 'center') + '/><circle cx="160" cy="100" r="42" fill="none" stroke="#d02fff" stroke-opacity=".45" stroke-dasharray="3 6"' + an('t2a-spin-r', 40, 0, '160px 100px') + '/>';
      /* cielo fratturato */
      o += '<path d="M38 0L56 44 38 62 70 118 50 140 92 200" stroke="#ff4d7a" stroke-width="2.6" fill="none" stroke-opacity=".9"' + an('t2a-flick', 3.4, 0) + '/><path d="M38 0L56 44 38 62 70 118 50 140 92 200" stroke="#ffd0dc" stroke-width=".8" fill="none"' + an('t2a-flick', 3.4, 0) + '/><path d="M288 0L262 50 280 70 244 122 262 148 224 200" stroke="#ff4d7a" stroke-width="2.4" fill="none" stroke-opacity=".85"' + an('t2a-flick', 4.1, .8) + '/>';
      /* tentacoli d'ombra */
      o += '<path d="M0 200C30 160 20 130 60 120S100 150 120 200" fill="#0c0314" fill-opacity=".85"/><path d="M320 200C290 150 300 128 262 118S224 150 204 200" fill="#0c0314" fill-opacity=".85"/><path d="M0 200Q160 140 320 200Z" fill="#0c0314" fill-opacity=".7"/>';
      o += stars(R, 26, 4, 150, ['#ff5a8a', '#b58bff'], 1.2, 't2a-twinkle', 3, 6);
      return svg(rg(u + 'bg', [[0, '#3a0f4a'], [1, '#05020a']], .5, .5, .85) + rg(u + 'g1', [[0, '#d02f5a', .5], [1, '#d02f5a', 0]]) + vgDef(u, .65), o + vignette(u));
    },
    /* ---- Regno Quantico: reticoli di energia, bolle di probabilità, corde vibranti ---- */
    'regno-quantico': function (u) {
      var R = rng(17), o = '';
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 100, 60, 120, '', 1) + glow(u, 'g2', 240, 150, 120, '', 1);
      for (var i = 0; i < 9; i++) o += '<path d="M0 ' + (20 + i * 20) + ' Q80 ' + (-2 + i * 20) + ' 160 ' + (20 + i * 20) + ' T320 ' + (20 + i * 20) + '" fill="none" stroke="' + (i % 2 ? '#6fe8ff' : '#ff6fe0') + '" stroke-opacity=".2" stroke-width="1.2"' + an('t2a-wave', 6 + i * .6, i * .3) + '/>';
      var pts = []; for (var a = 0; a < 7; a++) for (var b = 0; b < 4; b++) pts.push([24 + a * 46 + (b % 2) * 18, 26 + b * 50]);
      pts.forEach(function (p, k) { var q = pts[(k + 8) % pts.length]; o += '<path d="M' + p[0] + ' ' + p[1] + 'L' + q[0] + ' ' + q[1] + '" stroke="#6fe8ff" stroke-opacity=".12"/>'; });
      [[100, 100, 44], [226, 74, 30], [204, 152, 22], [60, 40, 18], [286, 154, 16]].forEach(function (c, i) { o += '<g' + an('t2a-pulse', 4 + i * .8, i * .5, c[0] + 'px ' + c[1] + 'px') + '><circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="url(#' + u + 'bb)" stroke="#bff6ff" stroke-opacity=".55" stroke-width=".9"/><circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + n1(c[2] * .55) + '" fill="none" stroke="#ff9bf0" stroke-opacity=".5" stroke-dasharray="2 4"/></g>'; });
      o += '<g' + an('t2a-spin', 26, 0, '100px 100px') + '><circle cx="100" cy="100" r="62" fill="none" stroke="#6fe8ff" stroke-opacity=".5" stroke-dasharray="2 8"/><circle cx="162" cy="100" r="4" fill="#fff"/></g><circle cx="100" cy="100" r="7" fill="#fff"' + an('t2a-pulse', 2.6, 0, 'center') + '/>';
      for (var j = 0; j < 56; j++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(R() * 200) + '" r="' + n1(.6 + R() * 1.7) + '" fill="' + (j % 3 ? '#bff6ff' : '#ffb6f2') + '"' + an('t2a-twinkle', 2 + R() * 4, R() * 4) + '/>';
      return svg(lg(u + 'bg', [[0, '#082c38'], [1, '#04101a']]) + rg(u + 'g1', [[0, '#2fd0ff', .35], [1, '#2fd0ff', 0]]) + rg(u + 'g2', [[0, '#ff4fd8', .28], [1, '#ff4fd8', 0]]) + rg(u + 'bb', [[0, '#6fe8ff', .05], [.8, '#6fe8ff', .1], [1, '#bff6ff', .3]]) + vgDef(u), o + vignette(u));
    },
    /* ---- Bifröst: il ponte arcobaleno nel cosmo ---- */
    'bifrost': function (u) {
      var R = rng(3), o = '', cols = ['#ff5a5f', '#ffa24a', '#ffe066', '#6fe0a0', '#58b9ff', '#9d7bff'];
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 260, 40, 110, '', 1) + glow(u, 'g2', 40, 150, 110, '', .9);
      o += stars(R, 60, 2, 130, ['#fff', '#cfe6ff', '#ffe9b8'], 1.2, 't2a-twinkle', 2, 6);
      /* pianeta lontano */
      o += '<circle cx="262" cy="42" r="26" fill="url(#' + u + 'pl)"/><ellipse cx="262" cy="42" rx="40" ry="8" fill="none" stroke="#ffd9a8" stroke-opacity=".5" transform="rotate(-18 262 42)"/>';
      /* ponte in prospettiva */
      o += '<path d="M-30 196 Q160 -10 350 196" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="40" stroke-linecap="round"/>';
      cols.forEach(function (c, i) { o += '<path d="M-30 ' + (196 - i * 4) + ' Q160 ' + (-6 - i * 5) + ' 350 ' + (196 - i * 4) + '" fill="none" stroke="' + c + '" stroke-width="5.2" stroke-opacity=".8"' + an('t2a-shimmer', 3.6 + i * .4, i * .25) + '/>'; });
      o += '<path d="M-30 192 Q160 -10 350 192" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.4" stroke-dasharray="10 180"' + an('t2a-dash', 6, 0) + '/>';
      o += '<path d="M-30 196 Q160 -10 350 196" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="30"/>';
      for (var i = 0; i < 26; i++) { var t = R(), x = -30 + t * 380, y = 196 - 412 * t * (1 - t); o += '<circle cx="' + n1(x) + '" cy="' + n1(y + (R() - .5) * 14) + '" r="' + n1(.8 + R() * 1.6) + '" fill="' + cols[i % 6] + '"' + an('t2a-rise', 3 + R() * 4, R() * 4) + '/>'; }
      o += '<path d="M0 200C60 180 110 190 160 184S270 176 320 196V200Z" fill="#05081a" fill-opacity=".85"/>';
      return svg(lg(u + 'bg', [[0, '#0b1240'], [.7, '#070a22'], [1, '#04061a']]) + rg(u + 'g1', [[0, '#9d7bff', .45], [1, '#9d7bff', 0]]) + rg(u + 'g2', [[0, '#58b9ff', .35], [1, '#58b9ff', 0]]) + rg(u + 'pl', [[0, '#ffe0b0'], [1, '#b0502a']], .35, .3, .8) + vgDef(u, .5), o + vignette(u));
    },
    /* ---- Il Vuoto: il nulla che consuma la luce, frammenti sospesi ---- */
    'il-vuoto': function (u) {
      var R = rng(29), o = '';
      o += '<rect width="320" height="200" fill="#030303"/><rect width="320" height="200" fill="url(#' + u + 'bg)"/>';
      for (var i = 0; i < 6; i++) o += '<circle cx="160" cy="100" r="' + (60 + i * 26) + '" fill="none" stroke="#e3c79b" stroke-opacity="' + n1(.16 - i * .022) + '" stroke-dasharray="' + (2 + i) + ' ' + (8 + i * 2) + '"' + an(i % 2 ? 't2a-spin' : 't2a-spin-r', 100 + i * 30, 0, '160px 100px') + '/>';
      o += '<circle cx="160" cy="100" r="64" fill="url(#' + u + 'h)"/><circle cx="160" cy="100" r="44" fill="#000" stroke="#f1d8a3" stroke-opacity=".75" stroke-width="1.6"' + an('t2a-pulse', 8, 0, 'center') + '/><circle cx="160" cy="100" r="49" fill="none" stroke="#fff2cf" stroke-opacity=".22" stroke-width="5"/>';
      /* frammenti */
      for (var k = 0; k < 18; k++) { var a = R() * Math.PI * 2, rr = 58 + R() * 96, x = 160 + Math.cos(a) * rr * 1.2, y = 100 + Math.sin(a) * rr * .7, s = 3 + R() * 9; o += '<polygon points="' + n1(x) + ',' + n1(y - s) + ' ' + n1(x + s * .8) + ',' + n1(y + s * .5) + ' ' + n1(x - s * .7) + ',' + n1(y + s * .6) + '" fill="#2a2418" stroke="#e3c79b" stroke-opacity=".5" stroke-width=".7"' + an('t2a-drift', 8 + R() * 8, R() * 6) + '/>'; }
      o += '<path d="M160 100L30 18M160 100L304 36M160 100L290 192M160 100L26 176" stroke="#e3c79b" stroke-opacity=".09"/>';
      o += stars(R, 30, 4, 196, ['#8d8472', '#5b5547', '#e3c79b'], 1, 't2a-drift', 8, 14);
      return svg(rg(u + 'bg', [[0, '#1a1710'], [1, '#030303']], .5, .5, .7) + rg(u + 'h', [[0, '#e3c79b', 0], [.7, '#e3c79b', .1], [1, '#e3c79b', 0]]) + vgDef(u, .7), o + vignette(u));
    },
    /* ---- Spider-Verse: ragnatela di dimensioni, mezzetinte da fumetto, glitch neon, grattacieli ---- */
    'spider-verse': function (u) {
      var R = rng(37), o = '';
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 80, 60, 110, '', 1) + glow(u, 'g2', 250, 130, 110, '', 1);
      /* mezzetinte */
      o += '<rect width="320" height="200" fill="url(#' + u + 'ht)" fill-opacity=".5"/>';
      var cx = 160, cy = 96;
      for (var i = 0; i < 18; i++) { var a = (i / 18) * Math.PI * 2; o += '<path d="M' + cx + ' ' + cy + ' L' + n1(cx + Math.cos(a) * 260) + ' ' + n1(cy + Math.sin(a) * 260) + '" stroke="#fff" stroke-opacity=".2"/>'; }
      for (var r = 1; r < 7; r++) { var p = ''; for (var k = 0; k < 18; k++) { var b = (k / 18) * Math.PI * 2, rr = r * 24 + (k % 2 ? -4 : 2); p += (k ? 'Q' : 'M') + n1(cx + Math.cos(b - .17) * (rr * .93)) + ' ' + n1(cy + Math.sin(b - .17) * (rr * .93) * .82) + ' ' + n1(cx + Math.cos(b) * rr) + ' ' + n1(cy + Math.sin(b) * rr * .82) + ' '; } o += '<path d="' + p + 'Z" fill="none" stroke="#fff" stroke-opacity="' + n1(.34 - r * .035) + '"/>'; }
      o += '<g' + an('t2a-glitch', 4, 0) + '><path d="M0 200L40 120 30 120 70 60" stroke="#2fd5ff" stroke-width="3" fill="none" stroke-opacity=".8"/><path d="M0 200L40 120 30 120 70 60" stroke="#ff2f78" stroke-width="3" fill="none" stroke-opacity=".7" transform="translate(3 0)"/></g>';
      /* grattacieli */
      o += '<path d="M0 200V150H20V130H40V160H58V120H78V170H100V140H122V176H150V200ZM200 200V164H222V134H244V156H266V118H288V150H306V132H320V200Z" fill="#06030f" fill-opacity=".92"/>';
      for (var w = 0; w < 24; w++) o += '<rect x="' + n1(R() * 320) + '" y="' + n1(120 + R() * 70) + '" width="2.4" height="2.4" fill="' + (w % 3 ? '#ffd27a' : '#2fd5ff') + '"' + an('t2a-blink', 2 + R() * 3, R() * 3) + '/>';
      /* gocce di luce sulla ragnatela */
      for (var d = 0; d < 14; d++) { var aa = R() * Math.PI * 2, r2 = 24 + R() * 130; o += '<circle cx="' + n1(cx + Math.cos(aa) * r2) + '" cy="' + n1(cy + Math.sin(aa) * r2 * .82) + '" r="' + n1(1.4 + R() * 1.8) + '" fill="' + (d % 2 ? '#ff2f78' : '#2fd5ff') + '"' + an('t2a-twinkle', 2 + R() * 3, R() * 3) + '/>'; }
      return svg(lg(u + 'bg', [[0, '#240c3c'], [.55, '#0a0420'], [1, '#08183c']]) + rg(u + 'g1', [[0, '#ff2f78', .38], [1, '#ff2f78', 0]]) + rg(u + 'g2', [[0, '#2fd5ff', .34], [1, '#2fd5ff', 0]]) + '<pattern id="' + u + 'ht" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" fill="#ff2f78" fill-opacity=".35"/></pattern>' + vgDef(u, .5), o + vignette(u));
    },
    /* ---- Infinito: le sei gemme attorno al ciclo dell'eternità ---- */
    'infinito': function (u) {
      var R = rng(43), o = '', cols = ['#a66bff', '#4aa8ff', '#ff4a5a', '#ffc94a', '#4ad98a', '#ff8a2a'];
      o += '<rect width="320" height="200" fill="#050308"/><rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 80, 80, 120, '', .9) + glow(u, 'g2', 250, 120, 120, '', .9);
      o += stars(R, 70, 2, 198, ['#fff', '#ffe9b8', '#cfe0ff'], 1, 't2a-twinkle', 2, 6);
      var path = 'M160 100 C204 36 276 36 276 100 C276 164 204 164 160 100 C116 36 44 36 44 100 C44 164 116 164 160 100Z';
      o += '<path d="' + path + '" fill="none" stroke="url(#' + u + 'g)" stroke-opacity=".3" stroke-width="22" stroke-linecap="round"/><path d="' + path + '" fill="none" stroke="url(#' + u + 'g)" stroke-width="6" stroke-linecap="round"/><path d="' + path + '" fill="none" stroke="#fff6dc" stroke-width="1.6" stroke-linecap="round"/>';
      o += '<path d="' + path + '" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="14 190"' + an('t2a-dash', 6, 0) + '/>';
      cols.forEach(function (c, i) { var a = i * Math.PI / 3 - Math.PI / 2, x = 160 + Math.cos(a) * 112, y = 100 + Math.sin(a) * 74; o += '<g' + an('t2a-drift', 7 + i, i * .6) + '><circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="22" fill="' + c + '" fill-opacity=".16"' + an('t2a-pulse', 3 + i * .4, i * .4, 'center') + '/><polygon points="' + n1(x) + ',' + n1(y - 9) + ' ' + n1(x + 8) + ',' + n1(y - 3) + ' ' + n1(x + 5) + ',' + n1(y + 8) + ' ' + n1(x - 5) + ',' + n1(y + 8) + ' ' + n1(x - 8) + ',' + n1(y - 3) + '" fill="' + c + '" stroke="#fff" stroke-opacity=".7" stroke-width=".8"/><polygon points="' + n1(x) + ',' + n1(y - 9) + ' ' + n1(x + 3) + ',' + n1(y) + ' ' + n1(x - 3) + ',' + n1(y) + '" fill="#fff" fill-opacity=".55"/></g>'; });
      o += '<g' + an('t2a-spin', 60, 0, '160px 100px') + '><ellipse cx="160" cy="100" rx="150" ry="94" fill="none" stroke="#ffc94a" stroke-opacity=".14" stroke-dasharray="2 9"/></g>';
      o += sparkle(160, 100, 7, '#fff', 2.4, 0);
      return svg(rg(u + 'bg', [[0, '#2a1a40'], [1, '#050308']], .5, .5, .85) + rg(u + 'g1', [[0, '#a66bff', .4], [1, '#a66bff', 0]]) + rg(u + 'g2', [[0, '#ffc94a', .3], [1, '#ffc94a', 0]]) + lg(u + 'g', [[0, '#a66bff'], [.5, '#ffc94a'], [1, '#4aa8ff']], 'x1="0" y1="0" x2="1" y2="0"') + vgDef(u, .55), o + vignette(u));
    }
  };
  W.tvaT2Scenes5 = { scene: function (id, uid) { var f = N[id]; return f ? f('t2s' + (uid || '') + id.replace(/[^a-z]/g, '').slice(0, 6)) : ''; }, ids: Object.keys(N) };
})(window);
