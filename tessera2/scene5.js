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
    /* ---- Multiverso: orbe-universo a galassia, portali, nebulose, profondità cosmica ---- */
    'multiverso': function (u) {
      var R = rng(23), o = '', d = '', i;
      var NB = [[40, 40, 110, 46, -20, '#8a5bff', .5], [250, 150, 120, 50, 18, '#2fd0ff', .42], [170, 96, 90, 34, 70, '#ff7ab8', .32], [270, 40, 70, 28, -40, '#7affc8', .22], [60, 160, 80, 30, 30, '#ffb86b', .2]];
      NB.forEach(function (n, k) { d += rg(u + 'nb' + k, [[0, n[5], n[6]], [1, n[5], 0]]); o += '<ellipse cx="' + n[0] + '" cy="' + n[1] + '" rx="' + n[2] + '" ry="' + n[3] + '" transform="rotate(' + n[4] + ' ' + n[0] + ' ' + n[1] + ')" fill="url(#' + u + 'nb' + k + ')"/>'; });
      /* banda di stelle (via lattea) */
      for (i = 0; i < 90; i++) { var t = R(), x = t * 340 - 10, y = 150 - t * 110 + (R() - .5) * 40 * Math.sin(t * 3); o += '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(.3 + R() * .9) + '" fill="#fff" fill-opacity="' + n1(.25 + R() * .6) + '"/>'; }
      /* portali (anelli ellittici con interno scuro) */
      [[250, 62, 34, 12, -28], [66, 148, 28, 10, 20]].forEach(function (p, k) { d += rg(u + 'pt' + k, [[0, '#050210', 1], [.7, '#1a0a40', .9], [1, '#7a4bff', .5]]); o += '<g transform="rotate(' + p[4] + ' ' + p[0] + ' ' + p[1] + ')"><ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + p[2] + '" ry="' + p[3] + '" fill="url(#' + u + 'pt' + k + ')"/><ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + p[2] + '" ry="' + p[3] + '" fill="none" stroke="#c9a2ff" stroke-width="2.4" stroke-opacity=".9"' + an('t2a-pulse', 3.4 + k, k, p[0] + 'px ' + p[1] + 'px') + '/><ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + (p[2] + 5) + '" ry="' + (p[3] + 3) + '" fill="none" stroke="#8fe8ff" stroke-opacity=".4" stroke-dasharray="3 5"' + an('t2a-spin', 20, 0, p[0] + 'px ' + p[1] + 'px') + '/></g>'; });
      /* fili tra gli universi */
      var OB = [[64, 112, 24, '#ff9bd4', '#4a1a8a'], [132, 56, 14, '#8fe8ff', '#12408a'], [196, 134, 28, '#ffd27a', '#7a2a12'], [276, 108, 16, '#b6ffb0', '#0f6a4a'], [28, 52, 10, '#c9a2ff', '#2a1a8a'], [160, 176, 11, '#ffb0a0', '#6a123a']];
      for (i = 0; i < OB.length; i++) { var a = OB[i], b = OB[(i + 2) % OB.length]; o += '<path d="M' + a[0] + ' ' + a[1] + ' Q' + n1((a[0] + b[0]) / 2 + 8) + ' ' + n1((a[1] + b[1]) / 2 - 22) + ' ' + b[0] + ' ' + b[1] + '" stroke="#c9a2ff" stroke-opacity=".3" fill="none"/>'; }
      o += '<path d="M64 112 Q130 20 196 134 T276 108" stroke="#fff" stroke-width="1.4" fill="none" stroke-dasharray="5 150"' + an('t2a-dash', 6, 0) + '/>';
      OB.forEach(function (p, k) { d += orbDefs(u, k, p[3], p[4]); o += '<g' + an('t2a-drift', 8 + k * 1.3, k * .7) + '>' + orb(u, k, p[0], p[1], p[2], p[3], p[4], R) + '</g>'; });
      for (i = 0; i < 46; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(R() * 200) + '" r="' + n1(.4 + R() * 1) + '" fill="' + ['#fff', '#b79cf0', '#6fd0e0'][i % 3] + '"' + an('t2a-twinkle', n1(3 + R() * 4), n1(R() * 5)) + '/>';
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
    /* ---- Yggdrasil: albero cosmico di ramificazioni luminose verdi e dorate ---- */
    'yggdrasil': function (u) {
      var R = rng(31), o = '', i, up = { glow: '', core: '' }, dn = { glow: '', core: '' }, tipsU = [], tipsD = [];
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'ca', 160, 66, 130, '', 1) + glow(u, 'gd', 160, 120, 90, '', .8) + glow(u, 'mg', 160, 196, 160, '', .8);
      limbs(R, up, 160, 156, -Math.PI / 2, 40, 6.2, 6, tipsU, '#7fe0a0', '#ffd27a');
      limbs(R, dn, 160, 158, Math.PI / 2, 22, 4.4, 4, tipsD, '#6ac88a', '#b8e8a0');
      o += '<path d="M160 200V156" stroke="#7fe0a0" stroke-opacity=".2" stroke-width="22" stroke-linecap="round"/><path d="M160 200V156" stroke="#d4b86a" stroke-width="6.4" stroke-linecap="round" stroke-opacity=".9"/>' + dn.glow + dn.core + up.glow + up.core;
      /* energia che sale lungo il tronco */
      o += '<path d="M160 200V70" stroke="#fff" stroke-width="2.2" fill="none" stroke-dasharray="3 60" stroke-linecap="round"' + an('t2a-dash', 3.6, 0) + '/>';
      tipsU.forEach(function (t, k) { var c = k % 3 ? '#b6f08a' : '#ffd27a'; o += '<circle cx="' + n1(t[0]) + '" cy="' + n1(t[1]) + '" r="' + n1(3 + (k % 4)) + '" fill="' + c + '" fill-opacity=".22"' + an('t2a-pulse', n1(3 + R() * 3), n1(R() * 3), 'center') + '/><circle cx="' + n1(t[0]) + '" cy="' + n1(t[1]) + '" r="' + n1(.9 + R() * .9) + '" fill="#fff8d6"/>'; });
      /* i nove regni come lanterne tra la chioma */
      [[58, 46], [104, 24], [160, 14], [216, 24], [262, 46], [36, 98], [284, 98], [78, 150], [242, 150]].forEach(function (p, k) { var c = ['#7fe3ff', '#f6c86a', '#ffffff', '#ff8a6a', '#b79cf0', '#8fe8a0', '#ff9bd4', '#6fe0d0', '#ffd27a'][k]; o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="12" fill="' + c + '" fill-opacity=".12"' + an('t2a-pulse', 3.4 + k * .3, k * .4, 'center') + '/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.6" fill="' + c + '"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="none" stroke="' + c + '" stroke-opacity=".55" stroke-width=".7"/>'; });
      /* nebbia alla base */
      o += '<ellipse cx="160" cy="190" rx="170" ry="22" fill="#9ad8b0" fill-opacity=".18"' + an('t2a-fog', 11, 0) + '/><ellipse cx="90" cy="198" rx="110" ry="14" fill="#cfffe0" fill-opacity=".1"' + an('t2a-fog', 14, 3) + '/>';
      for (i = 0; i < 34; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(10 + R() * 185) + '" r="' + n1(.5 + R() * 1.2) + '" fill="' + ['#f6e8a8', '#cfffc0', '#fff'][i % 3] + '"' + an('t2a-rise', n1(6 + R() * 7), n1(R() * 8)) + '/>';
      return svg(lg(u + 'bg', [[0, '#0b2216'], [1, '#040806']]) + rg(u + 'ca', [[0, '#b6f08a', .5], [1, '#b6f08a', 0]]) + rg(u + 'gd', [[0, '#ffd27a', .3], [1, '#ffd27a', 0]]) + rg(u + 'mg', [[0, '#9ad8b0', .4], [1, '#9ad8b0', 0]]) + vgDef(u, .62), o + vignette(u));
    },
    /* ---- Dimensione Specchio: spazio frammentato, cristalli isometrici, riflessi e glints ---- */
    'dimensione-specchio': function (u) {
      var R = rng(13), o = '', i, d = '', cubes = '';
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 160, 84, 130, '', 1);
      /* grandi piani frammentati sullo sfondo */
      var tone = ['#7f9bff', '#c9a2ff', '#9ad8ff'];
      o += '<g' + an('t2a-spin', 140, 0, '160px 100px') + '>';
      for (i = 0; i < 12; i++) { var a = (i / 12) * Math.PI * 2 + R() * .3, r1 = 20 + R() * 26, r2 = 90 + R() * 70, w = .15 + R() * .1; o += '<polygon points="' + n1(160 + Math.cos(a) * r1) + ',' + n1(96 + Math.sin(a) * r1) + ' ' + n1(160 + Math.cos(a - w) * r2) + ',' + n1(96 + Math.sin(a - w) * r2) + ' ' + n1(160 + Math.cos(a + w) * r2 * .9) + ',' + n1(96 + Math.sin(a + w) * r2 * .9) + '" fill="url(#' + u + 'f' + (i % 3) + ')" fill-opacity="' + n1(.18 + R() * .26) + '" stroke="#e8eeff" stroke-opacity=".4" stroke-width=".6"/>'; }
      o += '</g>';
      function cube(cx, cy, s, k) { var h = s * .5, t = [cx, cy - s], r = [cx + s * .87, cy - h], b = [cx + s * .87, cy + h], bt = [cx, cy + s], l = [cx - s * .87, cy + h], tl = [cx - s * .87, cy - h], c = [cx, cy]; function P(a) { return n1(a[0]) + ',' + n1(a[1]); } return '<g' + an('t2a-drift', 7 + k * 1.2, k * .6) + '><polygon points="' + P(t) + ' ' + P(r) + ' ' + P(c) + ' ' + P(tl) + '" fill="#e8f0ff" fill-opacity=".38" stroke="#fff" stroke-opacity=".8" stroke-width=".8"/><polygon points="' + P(tl) + ' ' + P(c) + ' ' + P(bt) + ' ' + P(l) + '" fill="#7f9bff" fill-opacity=".34" stroke="#fff" stroke-opacity=".6" stroke-width=".8"/><polygon points="' + P(c) + ' ' + P(r) + ' ' + P(b) + ' ' + P(bt) + '" fill="#c9a2ff" fill-opacity=".3" stroke="#fff" stroke-opacity=".6" stroke-width=".8"/></g>'; }
      [[70, 56, 22], [250, 46, 16], [214, 96, 26], [34, 92, 11], [284, 92, 12], [124, 34, 10]].forEach(function (c, k) { cubes += cube(c[0], c[1], c[2], k); });
      /* orizzonte a specchio: la scena viene riflessa capovolta */
      o += cubes + '<rect x="0" y="118" width="320" height="82" fill="#070a24" fill-opacity=".62"/><g opacity=".38" transform="translate(0 236) scale(1 -1)">' + cubes + '</g><path d="M0 118H320" stroke="#e8eeff" stroke-opacity=".8"/>';
      for (i = 0; i < 6; i++) o += '<path d="M' + n1(20 + i * 56) + ' 118L' + n1(50 + i * 44) + ' 200" stroke="#a9baff" stroke-opacity=".16"/>';
      o += '<g' + an('t2a-spin-r', 90, 0, '160px 96px') + '><polygon points="160,44 214,96 160,148 106,96" fill="none" stroke="#fff" stroke-opacity=".5"/><polygon points="160,66 192,96 160,126 128,96" fill="#fff" fill-opacity=".07" stroke="#fff" stroke-opacity=".38"/></g>';
      o += '<rect x="-60" y="0" width="30" height="200" fill="url(#' + u + 'sw)" transform="skewX(-18)"' + an('t2a-sweep', 6.5, 0) + '/><rect x="-60" y="0" width="12" height="200" fill="url(#' + u + 'sw)" transform="skewX(-18)"' + an('t2a-sweep', 6.5, .5) + '/>';
      for (i = 0; i < 24; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(R() * 112) + '" r="' + n1(.4 + R() * 1) + '" fill="#fff"' + an('t2a-twinkle', n1(2 + R() * 3), n1(R() * 3)) + '/>';
      o += sparkle(250, 30, 5, '#fff', 2.4, .2) + sparkle(54, 80, 4, '#fff', 3, 1);
      tone.forEach(function (c, k) { d += lg(u + 'f' + k, [[0, c], [1, ['#e8c7ff', '#7fc8ff', '#9aa8ff'][k]]], 'x1="0" y1="0" x2="1" y2="1"'); });
      return svg(lg(u + 'bg', [[0, '#1a2252'], [1, '#07091f']]) + rg(u + 'g1', [[0, '#8fa8ff', .5], [1, '#8fa8ff', 0]]) + d + lg(u + 'sw', [[0, '#fff', 0], [.5, '#fff', .3], [1, '#fff', 0]], 'x1="0" y1="0" x2="1" y2="0"') + vgDef(u), o + vignette(u));
    },
    /* ---- Dimensione Oscura: tunnel interdimensionale, energia viola e cremisi, guglie minacciose ---- */
    'dimensione-oscura': function (u) {
      var R = rng(41), o = '', i, j;
      o += '<rect width="320" height="200" fill="#04020a"/><rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 160, 96, 120, '', 1);
      /* tunnel: anelli irregolari che si restringono verso il centro */
      for (i = 0; i < 11; i++) { var r = 110 - i * 9.5, p = '', n = 14; for (j = 0; j < n; j++) { var a = (j / n) * Math.PI * 2, rr = r * (.88 + .22 * Math.sin(j * 2.3 + i)); p += (j ? 'L' : 'M') + n1(160 + Math.cos(a) * rr * 1.25) + ' ' + n1(96 + Math.sin(a) * rr * .85) + ' '; } o += '<path d="' + p + 'Z" fill="none" stroke="' + (i % 2 ? '#d02f5a' : '#8a4fe0') + '" stroke-opacity="' + n1(.12 + i * .06) + '" stroke-width="' + n1(.8 + i * .12) + '"' + an(i % 2 ? 't2a-spin' : 't2a-spin-r', 80 + i * 10, 0, '160px 96px') + '/>'; }
      o += '<circle cx="160" cy="96" r="22" fill="#000"/><circle cx="160" cy="96" r="22" fill="none" stroke="#ff2e63" stroke-width="1.8" stroke-opacity=".9"' + an('t2a-pulse', 4.6, 0, 'center') + '/><circle cx="160" cy="96" r="32" fill="none" stroke="#d02fff" stroke-opacity=".5" stroke-dasharray="3 6"' + an('t2a-spin-r', 36, 0, '160px 96px') + '/>';
      /* fulmini cremisi */
      ['M160 96L120 70 128 56 92 30 98 8', 'M160 96L210 62 202 50 244 24', 'M160 96L132 134 146 148 118 190', 'M160 96L204 138 192 154 226 192'].forEach(function (d, k) { o += '<path d="' + d + '" stroke="#ff4d7a" stroke-width="2.4" fill="none" stroke-opacity=".85"' + an('t2a-flick', 2.8 + k * .7, k * .5) + '/><path d="' + d + '" stroke="#ffd0dc" stroke-width=".7" fill="none"' + an('t2a-flick', 2.8 + k * .7, k * .5) + '/>'; });
      /* rocce sospese */
      for (i = 0; i < 9; i++) { var x = R() * 320, y = 20 + R() * 100, s = 3 + R() * 8; o += '<polygon points="' + n1(x) + ',' + n1(y - s) + ' ' + n1(x + s) + ',' + n1(y) + ' ' + n1(x + s * .3) + ',' + n1(y + s) + ' ' + n1(x - s) + ',' + n1(y + s * .2) + '" fill="#0d0418" stroke="#b05fe0" stroke-opacity=".5" stroke-width=".7"' + an('t2a-drift', n1(7 + R() * 6), n1(R() * 5)) + '/>'; }
      /* guglie e artigli in controluce */
      o += '<path d="M0 200V150L10 96 20 150 34 126 44 176 62 140 76 200ZM320 200V146L312 84 302 142 290 112 280 170 262 132 246 200Z" fill="#0a0314"/><path d="M0 200Q80 164 160 184T320 200Z" fill="#08020f"/>';
      o += '<ellipse cx="160" cy="196" rx="170" ry="16" fill="#6a2fb0" fill-opacity=".25"' + an('t2a-fog', 10, 0) + '/>';
      for (i = 0; i < 24; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(R() * 160) + '" r="' + n1(.4 + R() * 1.1) + '" fill="' + (i % 2 ? '#ff5a8a' : '#b58bff') + '"' + an('t2a-twinkle', n1(3 + R() * 3), n1(R() * 4)) + '/>';
      return svg(rg(u + 'bg', [[0, '#3a0f4a'], [1, '#05020a']], .5, .5, .85) + rg(u + 'g1', [[0, '#d02f5a', .5], [1, '#d02f5a', 0]]) + vgDef(u, .7), o + vignette(u));
    },
    /* ---- Regno Quantico: atomi e orbitali, reticoli, interferenze d'onda, spazio distorto ---- */
    'regno-quantico': function (u) {
      var R = rng(17), o = '', i, j;
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 90, 70, 120, '', 1) + glow(u, 'g2', 245, 140, 120, '', 1);
      /* griglia dello spazio distorta da due pozzi di gravità */
      for (i = 0; i < 12; i++) { var p = ''; for (j = 0; j <= 16; j++) { var x = j * 20, y = 8 + i * 17, dx = x - 100, dy = y - 100, d2 = dx * dx + dy * dy + 700, ex = x - 250, ey = y - 140, e2 = ex * ex + ey * ey + 700; var off = -2600 * dy / d2 / 3 - 1800 * ey / e2 / 3; p += (j ? 'L' : 'M') + x + ' ' + n1(y + off); } o += '<path d="' + p + '" fill="none" stroke="#6fe8ff" stroke-opacity=".17" stroke-width=".8"/>'; }
      /* interferenza: onde concentriche da due sorgenti */
      [[100, 100], [250, 140]].forEach(function (c, k) { for (i = 1; i < 6; i++) o += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (i * 16) + '" fill="none" stroke="' + (k ? '#ff6fe0' : '#6fe8ff') + '" stroke-opacity="' + n1(.3 - i * .04) + '"' + an('t2a-ripple', 4 + i * .6, i * .5, c[0] + 'px ' + c[1] + 'px') + '/>'; });
      /* atomo grande con orbitali ellittici ed elettroni */
      [0, 60, 120].forEach(function (a, k) { o += '<ellipse cx="100" cy="100" rx="64" ry="22" transform="rotate(' + a + ' 100 100)" fill="none" stroke="#bff6ff" stroke-opacity=".6" stroke-width="1"/><g' + an('t2a-spin', 7 + k * 2.4, 0, '100px 100px') + '><g transform="rotate(' + a + ' 100 100)"><circle cx="164" cy="100" r="3.2" fill="#fff"/><circle cx="164" cy="100" r="7" fill="#6fe8ff" fill-opacity=".3"/></g></g>'; });
      o += '<circle cx="100" cy="100" r="13" fill="url(#' + u + 'nc)"' + an('t2a-pulse', 2.8, 0, 'center') + '/><circle cx="94" cy="96" r="4.4" fill="#ff8ae8"/><circle cx="106" cy="98" r="4.4" fill="#6fe8ff"/><circle cx="100" cy="106" r="4.4" fill="#ffd27a"/>';
      /* secondo atomo e cristallo esagonale */
      [0, 90].forEach(function (a, k) { o += '<ellipse cx="250" cy="140" rx="34" ry="12" transform="rotate(' + a + ' 250 140)" fill="none" stroke="#ffb6f2" stroke-opacity=".6"/><g' + an('t2a-spin-r', 5 + k * 2, 0, '250px 140px') + '><g transform="rotate(' + a + ' 250 140)"><circle cx="284" cy="140" r="2.4" fill="#fff"/></g></g>'; });
      o += '<circle cx="250" cy="140" r="7" fill="#ffd2f6"/>';
      for (i = 0; i < 3; i++) for (j = 0; j < 4; j++) { var hx = 246 + j * 22 + (i % 2) * 11, hy = 24 + i * 19, pp = ''; for (var q = 0; q < 6; q++) { var aa = q * Math.PI / 3 + .52; pp += (q ? 'L' : 'M') + n1(hx + Math.cos(aa) * 9) + ' ' + n1(hy + Math.sin(aa) * 9) + ' '; } o += '<path d="' + pp + 'Z" fill="#6fe8ff" fill-opacity=".07" stroke="#6fe8ff" stroke-opacity=".5"/>'; }
      for (i = 0; i < 60; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(R() * 200) + '" r="' + n1(.5 + R() * 1.5) + '" fill="' + (i % 3 ? '#bff6ff' : '#ffb6f2') + '"' + an('t2a-twinkle', n1(2 + R() * 4), n1(R() * 4)) + '/>';
      return svg(lg(u + 'bg', [[0, '#082c38'], [1, '#04101a']]) + rg(u + 'g1', [[0, '#2fd0ff', .35], [1, '#2fd0ff', 0]]) + rg(u + 'g2', [[0, '#ff4fd8', .28], [1, '#ff4fd8', 0]]) + rg(u + 'nc', [[0, '#fff', .9], [1, '#6fe8ff', 0]]) + vgDef(u), o + vignette(u));
    },
    /* ---- Bifröst: ponte cosmico iridescente, flussi energetici, osservatorio e profondità stellare ---- */
    'bifrost': function (u) {
      var R = rng(3), o = '', i, cols = ['#ff5a8a', '#ffa24a', '#ffe066', '#6fe0a0', '#58d0ff', '#9d7bff', '#ff7ae0'];
      o += '<rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 250, 36, 120, '', 1) + glow(u, 'g2', 50, 150, 120, '', .9) + glow(u, 'g3', 160, 110, 100, '', .6);
      for (i = 0; i < 70; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(R() * 150) + '" r="' + n1(.3 + R() * 1.1) + '" fill="' + ['#fff', '#cfe6ff', '#ffe9b8'][i % 3] + '"' + an('t2a-twinkle', n1(2 + R() * 4), n1(R() * 5)) + '/>';
      o += '<circle cx="262" cy="40" r="28" fill="url(#' + u + 'pl)"/><ellipse cx="262" cy="40" rx="44" ry="9" fill="none" stroke="#ffd9a8" stroke-opacity=".45" transform="rotate(-18 262 40)"/>';
      /* aurore iridescenti dietro il ponte */
      for (i = 0; i < 5; i++) o += '<path d="M-20 ' + (150 - i * 14) + ' C80 ' + (60 - i * 8) + ' 220 ' + (120 - i * 12) + ' 340 ' + (40 - i * 6) + '" fill="none" stroke="' + cols[(i * 2) % 7] + '" stroke-opacity=".12" stroke-width="12"' + an('t2a-shimmer', 6 + i, i * .6) + '/>';
      /* il ponte in prospettiva: nastro che si assottiglia verso l'orizzonte */
      cols.forEach(function (c, k) { var off = (k - 3) * 5; o += '<path d="M-30 ' + (206 + off) + ' Q160 ' + (-16 + off * .4) + ' 350 ' + (206 + off) + '" fill="none" stroke="' + c + '" stroke-width="' + n1(5.4 - Math.abs(k - 3) * .3) + '" stroke-opacity=".85"' + an('t2a-shimmer', 3.6 + k * .4, k * .25) + '/>'; });
      o += '<path d="M-30 206 Q160 -16 350 206" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="34"/><path d="M-30 206 Q160 -16 350 206" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.6" stroke-dasharray="8 170"' + an('t2a-dash', 5, 0) + '/><path d="M-30 200 Q160 -22 350 200" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1" stroke-dasharray="3 90"' + an('t2a-dash', 3.4, 1) + '/>';
      for (i = 0; i < 34; i++) { var t = R(), x = -30 + t * 380, y = 206 - 444 * t * (1 - t); o += '<circle cx="' + n1(x) + '" cy="' + n1(y + (R() - .5) * 16) + '" r="' + n1(.8 + R() * 1.8) + '" fill="' + cols[i % 7] + '"' + an('t2a-rise', n1(3 + R() * 4), n1(R() * 4)) + '/>'; }
      /* osservatorio sull'orizzonte */
      o += '<path d="M150 62Q160 40 170 62Z" fill="#ffe9b8" fill-opacity=".9"/><rect x="154" y="62" width="12" height="10" fill="#d9b66a"/><path d="M160 40V30" stroke="#ffe9b8"/><circle cx="160" cy="28" r="3" fill="#fff"' + an('t2a-pulse', 2.4, 0, 'center') + '/>';
      o += '<path d="M0 200C60 184 110 192 160 186S270 178 320 198V200Z" fill="#05081a" fill-opacity=".9"/>';
      return svg(lg(u + 'bg', [[0, '#0b1240'], [.7, '#070a22'], [1, '#04061a']]) + rg(u + 'g1', [[0, '#9d7bff', .45], [1, '#9d7bff', 0]]) + rg(u + 'g2', [[0, '#58d0ff', .35], [1, '#58d0ff', 0]]) + rg(u + 'g3', [[0, '#ff7ae0', .22], [1, '#ff7ae0', 0]]) + rg(u + 'pl', [[0, '#ffe0b0'], [1, '#b0502a']], .35, .3, .8) + vgDef(u, .5), o + vignette(u));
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
    /* ---- Infinito: le sei gemme attorno al ciclo dell'eternità, cosmo profondo ---- */
    'infinito': function (u) {
      var R = rng(43), o = '', i, cols = ['#a66bff', '#4aa8ff', '#ff4a5a', '#ffc94a', '#4ad98a', '#ff8a2a'];
      o += '<rect width="320" height="200" fill="#050308"/><rect width="320" height="200" fill="url(#' + u + 'bg)"/>' + glow(u, 'g1', 80, 80, 120, '', .9) + glow(u, 'g2', 250, 120, 120, '', .9);
      for (i = 0; i < 4; i++) o += '<ellipse cx="' + (60 + i * 70) + '" cy="' + (50 + (i % 2) * 90) + '" rx="70" ry="22" transform="rotate(' + (i * 40 - 30) + ' ' + (60 + i * 70) + ' ' + (50 + (i % 2) * 90) + ')" fill="' + cols[(i * 2) % 6] + '" fill-opacity=".06"/>';
      for (i = 0; i < 80; i++) o += '<circle cx="' + n1(R() * 320) + '" cy="' + n1(R() * 200) + '" r="' + n1(.3 + R() * 1.1) + '" fill="' + ['#fff', '#ffe9b8', '#cfe0ff'][i % 3] + '"' + an('t2a-twinkle', n1(2 + R() * 4), n1(R() * 5)) + '/>';
      var path = 'M160 100 C204 36 276 36 276 100 C276 164 204 164 160 100 C116 36 44 36 44 100 C44 164 116 164 160 100Z';
      o += '<path d="' + path + '" fill="none" stroke="url(#' + u + 'g)" stroke-opacity=".28" stroke-width="24" stroke-linecap="round"/><path d="' + path + '" fill="none" stroke="url(#' + u + 'g)" stroke-width="6.4" stroke-linecap="round"/><path d="' + path + '" fill="none" stroke="#fff6dc" stroke-width="1.6" stroke-linecap="round"/>';
      [[2.6, 6], [1.8, 9]].forEach(function (p, k) { o += '<path d="' + path + '" fill="none" stroke="#fff" stroke-width="' + p[0] + '" stroke-dasharray="14 190" stroke-linecap="round"' + an('t2a-dash', p[1], k * 2) + '/>'; });
      cols.forEach(function (c, k) { var a = k * Math.PI / 3 - Math.PI / 2, x = 160 + Math.cos(a) * 112, y = 100 + Math.sin(a) * 74; o += '<g' + an('t2a-drift', 7 + k, k * .6) + '><circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="24" fill="' + c + '" fill-opacity=".16"' + an('t2a-pulse', 3 + k * .4, k * .4, 'center') + '/><polygon points="' + n1(x) + ',' + n1(y - 9) + ' ' + n1(x + 8) + ',' + n1(y - 3) + ' ' + n1(x + 5) + ',' + n1(y + 8) + ' ' + n1(x - 5) + ',' + n1(y + 8) + ' ' + n1(x - 8) + ',' + n1(y - 3) + '" fill="' + c + '" stroke="#fff" stroke-opacity=".75" stroke-width=".8"/><polygon points="' + n1(x) + ',' + n1(y - 9) + ' ' + n1(x + 3) + ',' + n1(y) + ' ' + n1(x - 3) + ',' + n1(y) + '" fill="#fff" fill-opacity=".55"/></g>'; });
      o += '<g' + an('t2a-spin', 60, 0, '160px 100px') + '><ellipse cx="160" cy="100" rx="152" ry="94" fill="none" stroke="#ffc94a" stroke-opacity=".14" stroke-dasharray="2 9"/></g><g' + an('t2a-spin-r', 110, 0, '160px 100px') + '><ellipse cx="160" cy="100" rx="120" ry="70" fill="none" stroke="#a66bff" stroke-opacity=".14" stroke-dasharray="1 7"/></g>';
      o += sparkle(160, 100, 8, '#fff', 2.4, 0);
      return svg(rg(u + 'bg', [[0, '#2a1a40'], [1, '#050308']], .5, .5, .85) + rg(u + 'g1', [[0, '#a66bff', .4], [1, '#a66bff', 0]]) + rg(u + 'g2', [[0, '#ffc94a', .3], [1, '#ffc94a', 0]]) + lg(u + 'g', [[0, '#a66bff'], [.5, '#ffc94a'], [1, '#4aa8ff']], 'x1="0" y1="0" x2="1" y2="0"') + vgDef(u, .55), o + vignette(u));
    }
  };
  W.tvaT2Scenes5 = { scene: function (id, uid) { var f = N[id]; return f ? f('t2s' + (uid || '') + id.replace(/[^a-z]/g, '').slice(0, 6)) : ''; }, ids: Object.keys(N) };
})(window);
