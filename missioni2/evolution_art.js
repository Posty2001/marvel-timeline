/* TVA Archives — Evolution (M3.1): EMBLEMI ORIGINALI a medaglia metallica (SVG procedurali costanti; nessun dato utente, nessun logo protetto).
   Quattro specializzazioni = medaglioni con lunetta metallica, quadrante smaltato e figura a rilievo (Cronista: clessidra con anello temporale · Cartografo: rosa dei venti con nodi del Nexus ·
   Analista: cubo isometrico con orbita · Agente: mirino con staffe). Tre SIGILLI distinti per silhouette, metallo e fregi: Provvisorio = bronzo (disco, una barra) · Autorizzato = argento (corona dentata,
   due barre, borchie) · Certificato = oro (stella a 16 punte con nastri, gemma, tre barre). Variante Prima = onorificenza leggendaria: corona dentata di platino e oro, quattro cartigli con i simboli delle
   specializzazioni, quadrante con raggi, cresta sfaccettata con le tre barre TVA, nastro e fermaglio. Palette dell'app (oro #E3C79B, ciano, viola, rosso). Solo transform/opacity nelle animazioni (CSS).
   API: svg(id,{size,got,glow,ribbon}) con id = cronista|cartografo|analista|agente|variante · seal(n,id,{size,got,glow}). `got=false` → versione «da ottenere» (metallo spento, nessun colore). */
(function (W) {
  'use strict';
  if (W.tvaEvoArt) return;
  var COL = { cronista: '#E3C79B', cartografo: '#4fd0ff', analista: '#b48ae0', agente: '#ff5c5f', variante: '#E3C79B' };
  var NEU = { cronista: '#f1d79a', cartografo: '#cfe3ee', analista: '#ddd2ec', agente: '#f0c1b2', variante: '#f1d79a' };   /* metallo della lunetta: il colore dell'app mescolato a un metallo chiaro */
  var uid = 0, P = Math.PI;
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function hx(a) { return '#' + a.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function mix(a, b, t) { var x = rgb(a), y = rgb(b); return hx([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]); }
  function shade(c, f) { return f >= 1 ? mix(c, '#ffffff', Math.min(1, f - 1)) : mix(c, '#000000', 1 - f); }
  function pal(c) { return [shade(c, 1.62), c, shade(c, .5)]; }
  var BRONZE = ['#f6cfa6', '#c47c3c', '#5a2f13'], SILVER = ['#ffffff', '#b9c2d2', '#525d72'], GOLD = ['#fff3cc', '#dfb561', '#73491a'], PLAT = ['#ffffff', '#dbe2ee', '#68758b'];
  var OFF = ['#5c5240', '#3e3629', '#231e16'];
  function lg(id, m, vertical) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (vertical ? 0 : 1) + '" y2="1"><stop offset="0" stop-color="' + m[0] + '"/><stop offset=".5" stop-color="' + m[1] + '"/><stop offset="1" stop-color="' + m[2] + '"/></linearGradient>'; }
  function rg(id, a, b, cx, cy, r) { return '<radialGradient id="' + id + '" cx="' + (cx || .5) + '" cy="' + (cy || .5) + '" r="' + (r || .7) + '"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></radialGradient>'; }
  function f1(n) { return (Math.round(n * 10) / 10).toString(); }
  function star(n, r1, r2, rot) { var o = []; for (var i = 0; i < n * 2; i++) { var r = i % 2 ? r2 : r1, a = (rot || -P / 2) + i * P / n; o.push(f1(50 + r * Math.cos(a)) + ',' + f1(50 + r * Math.sin(a))); } return o.join(' '); }
  function ticks(n, r1, r2, c, w, op, big) { var s = ''; for (var i = 0; i < n; i++) { var a = i / n * P * 2, b = big && i % big === 0, ra = b ? r2 - 2.2 : r2; s += '<line x1="' + f1(50 + r1 * Math.cos(a)) + '" y1="' + f1(50 + r1 * Math.sin(a)) + '" x2="' + f1(50 + ra * Math.cos(a)) + '" y2="' + f1(50 + ra * Math.sin(a)) + '" stroke="' + c + '" stroke-width="' + (b ? w * 1.5 : w) + '" stroke-linecap="round" opacity="' + op + '"/>'; } return s; }
  function arcP(r, a0, a1, cx, cy) { cx = cx === undefined ? 50 : cx; cy = cy === undefined ? 50 : cy; return 'M' + f1(cx + r * Math.cos(a0)) + ' ' + f1(cy + r * Math.sin(a0)) + 'A' + r + ' ' + r + ' 0 ' + (a1 - a0 > P ? 1 : 0) + ' 1 ' + f1(cx + r * Math.cos(a1)) + ' ' + f1(cy + r * Math.sin(a1)); }
  function arrowArc(r, a0, a1, c, w) {
    var x = 50 + r * Math.cos(a1), y = 50 + r * Math.sin(a1), tx = -Math.sin(a1), ty = Math.cos(a1), nx = Math.cos(a1), ny = Math.sin(a1);
    var p1 = [x + tx * 4.2, y + ty * 4.2], p2 = [x - tx * 1 + nx * 3, y - ty * 1 + ny * 3], p3 = [x - tx * 1 - nx * 3, y - ty * 1 - ny * 3];
    return '<path d="' + arcP(r, a0, a1) + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/><polygon points="' + f1(p1[0]) + ',' + f1(p1[1]) + ' ' + f1(p2[0]) + ',' + f1(p2[1]) + ' ' + f1(p3[0]) + ',' + f1(p3[1]) + '" fill="' + c + '"/>';
  }

  /* ---------- figure a rilievo delle specializzazioni (box 100×100, centro 50,50; L chiaro, M medio, D scuro, A colore dell'app) ---------- */
  function figura(id, L, M, D, A, got) {
    var Ab = shade(A, 1.25), o = '';
    if (id === 'cronista') {
      o += arrowArc(31, -P * .93, -P * .12, M, 1.8) + arrowArc(31, P * .07, P * .88, M, 1.8);
      o += '<rect x="34" y="26" width="32" height="5" rx="2.2" fill="' + L + '"/><rect x="34" y="69" width="32" height="5" rx="2.2" fill="' + M + '"/>';
      o += '<path d="M37.5 31C37.5 43.5 48 46.5 50 50C48 53.5 37.5 56.5 37.5 69H62.5C62.5 56.5 52 53.5 50 50C52 46.5 62.5 43.5 62.5 31Z" fill="rgba(255,255,255,.10)" stroke="' + L + '" stroke-width="1.5" stroke-linejoin="round"/>';
      if (got) o += '<path d="M41 33H59C57.4 40.5 53.4 44.5 50 47C46.6 44.5 42.6 40.5 41 33Z" fill="' + Ab + '"/><path d="M39.6 67C43.4 58.4 47 56.2 50 56.2C53 56.2 56.6 58.4 60.4 67Z" fill="' + A + '"/><path d="M50 47V58" stroke="' + Ab + '" stroke-width="1" stroke-linecap="round"/><circle cx="50" cy="52" r=".9" fill="' + Ab + '"/><circle cx="50" cy="55.5" r=".7" fill="' + Ab + '"/>';
      o += '<path d="M34 28.5H66M34 71.5H66" stroke="' + D + '" stroke-width=".8" opacity=".6"/>';
    } else if (id === 'cartografo') {
      o += '<circle cx="50" cy="50" r="30" fill="none" stroke="' + M + '" stroke-width="1" stroke-dasharray="1 2.4"/><ellipse cx="50" cy="50" rx="11" ry="30" fill="none" stroke="' + M + '" stroke-width=".8" opacity=".7"/><path d="M20 50H80" stroke="' + M + '" stroke-width=".7" opacity=".6"/>';
      [0, 90, 180, 270].forEach(function (a) { o += '<g transform="rotate(' + a + ' 50 50)"><path d="M50 19L55 45L50 50Z" fill="' + L + '"/><path d="M50 19L45 45L50 50Z" fill="' + M + '"/></g>'; });
      [45, 135, 225, 315].forEach(function (a) { o += '<g transform="rotate(' + a + ' 50 50)"><path d="M50 31L53 47L50 50Z" fill="' + M + '"/><path d="M50 31L47 47L50 50Z" fill="' + D + '"/></g>'; });
      o += '<circle cx="50" cy="50" r="3.6" fill="' + D + '" stroke="' + L + '" stroke-width="1"/>';
      if (got) o += '<path d="M27 31L36 38M72 28L65 38M70 72L62 62" stroke="' + A + '" stroke-width="1" opacity=".8"/><circle cx="25" cy="29" r="2.6" fill="' + Ab + '"/><circle cx="74" cy="26" r="2.6" fill="' + Ab + '"/><circle cx="72" cy="74" r="2.6" fill="' + Ab + '"/>';
    } else if (id === 'analista') {
      o += '<path d="M50 23L72.5 36L50 49L27.5 36Z" fill="' + (got ? shade(A, 1.5) : L) + '" stroke="' + L + '" stroke-width="1" stroke-linejoin="round"/><path d="M27.5 36L50 49V76L27.5 63Z" fill="' + (got ? A : M) + '" stroke="' + L + '" stroke-width="1" stroke-linejoin="round"/><path d="M72.5 36L50 49V76L72.5 63Z" fill="' + (got ? shade(A, .5) : D) + '" stroke="' + L + '" stroke-width="1" stroke-linejoin="round"/>';
      o += '<path d="M38.7 29.5L61.3 42.5M61.3 29.5L38.7 42.5" stroke="#fff" stroke-width=".7" opacity=".4"/><path d="M33 47.5V57M38.5 51V60.5" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".35"/>';
      o += '<ellipse cx="50" cy="50" rx="35" ry="11" transform="rotate(-28 50 50)" fill="none" stroke="' + L + '" stroke-width="1" stroke-dasharray="2 2.6" opacity=".9"/>';
      if (got) o += '<path d="M79 33l1.8 4.4 4.4 1.8-4.4 1.8L79 45.4l-1.8-4.4-4.4-1.8 4.4-1.8z" fill="' + Ab + '"/><circle cx="21.5" cy="65" r="1.6" fill="' + Ab + '"/>';
    } else {
      o += '<circle cx="50" cy="50" r="22" fill="none" stroke="' + L + '" stroke-width="2.4"/><circle cx="50" cy="50" r="14.5" fill="none" stroke="' + (got ? A : M) + '" stroke-width="1.3" stroke-dasharray="2.4 2"/>';
      o += '<path d="M50 20V33M50 67V80M20 50H33M67 50H80" stroke="' + L + '" stroke-width="2.8" stroke-linecap="round"/><path d="M29 36V29H36M71 36V29H64M29 64V71H36M71 64V71H64" fill="none" stroke="' + M + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
      o += '<path d="M45.6 16.5L50 12L54.4 16.5" fill="none" stroke="' + M + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
      o += '<circle cx="50" cy="50" r="3.4" fill="' + (got ? Ab : M) + '"/>' + (got ? '<circle cx="50" cy="50" r="6.5" fill="' + A + '" opacity=".25" class="ev-pulse"/>' : '');
    }
    return o;
  }
  function miniFig(id, cx, cy, c) {   /* simboli minuscoli per i cartigli di Variante Prima (box ≈ 9×9 centrato in cx,cy) */
    var t = 'translate(' + cx + ' ' + cy + ') scale(.1) translate(-50 -50)';
    var g = { cronista: '<path d="M30 22H70M30 78H70M33 22C33 46 67 46 67 22M33 78C33 54 67 54 67 78" fill="none" stroke="' + c + '" stroke-width="9" stroke-linecap="round"/>',
      cartografo: '<path d="M50 8L58 42L92 50L58 58L50 92L42 58L8 50L42 42Z" fill="' + c + '"/>',
      analista: '<path d="M50 14L84 33V67L50 86L16 67V33Z" fill="none" stroke="' + c + '" stroke-width="9" stroke-linejoin="round"/><path d="M16 33L50 52L84 33M50 52V86" fill="none" stroke="' + c + '" stroke-width="7" stroke-linejoin="round"/>',
      agente: '<circle cx="50" cy="50" r="26" fill="none" stroke="' + c + '" stroke-width="9"/><path d="M50 8V28M50 72V92M8 50H28M72 50H92" stroke="' + c + '" stroke-width="9" stroke-linecap="round"/>' }[id];
    return '<g transform="' + t + '">' + g + '</g>';
  }

  /* ---------- medaglione di specializzazione ---------- */
  function medal(id, got, o) {
    var u = 'ev' + (++uid), A = got ? COL[id] : '#7a6d56', M = got ? pal(mix(A, NEU[id], .55)) : OFF, d = '', b = '';
    d += lg(u + 'b', M) + lg(u + 'r', [M[2], M[1], M[0]]) + rg(u + 'd', got ? shade(A, .42) : '#2a241a', got ? shade(A, .10) : '#15120d', .4, .35, .85) + lg(u + 'l', [M[0], M[1], M[2]], true);
    b += '<circle cx="50" cy="50" r="48" fill="url(#' + u + 'b)"/><circle cx="50" cy="50" r="48" fill="none" stroke="' + M[2] + '" stroke-width=".8"/>';
    b += '<circle cx="50" cy="50" r="44.4" fill="url(#' + u + 'r)"/><circle cx="50" cy="50" r="44.4" fill="none" stroke="' + M[0] + '" stroke-width=".5" opacity=".5"/>';
    b += ticks(60, 38.7, 42.6, M[0], .75, got ? .85 : .5, 5);
    b += '<circle cx="50" cy="50" r="37" fill="' + M[2] + '"/><circle cx="50" cy="50" r="35.2" fill="url(#' + u + 'd)"/><circle cx="50" cy="50" r="35.2" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="1.6"/>';
    b += '<g class="ev-fig">' + figura(id, got ? M[0] : OFF[0], got ? M[1] : '#6a5f4a', got ? M[2] : OFF[2], A, got) + '</g>';
    if (got) b += '<path d="' + arcP(45.5, P * 1.02, P * 1.55) + '" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".28"/><g clip-path="url(#' + u + 'c)"><g transform="rotate(24 50 50)"><rect class="ev-sweep" x="-30" y="-14" width="15" height="130" fill="#fff" opacity=".16"/></g></g>';
    d += '<clipPath id="' + u + 'c"><circle cx="50" cy="50" r="47"/></clipPath>';
    return [d, b];
  }

  /* ---------- sigilli: tre livelli di prestigio ---------- */
  function seal(n, id, o) {
    o = o || {}; n = n === 2 || n === 3 ? n : 1; var got = o.got !== false, sz = o.size || 64, u = 'ev' + (++uid), A = got ? COL[id] || '#E3C79B' : '#7a6d56';
    var M = !got ? OFF : n === 1 ? BRONZE : n === 2 ? SILVER : GOLD, d = lg(u + 'b', M) + lg(u + 'r', [M[2], M[1], M[0]]) + rg(u + 'd', got ? shade(A, .46) : '#2a241a', got ? shade(A, .12) : '#15120d', .4, .35, .85), b = '';
    if (n === 3) {
      b += '<path d="M30 70L22 98L36 91L44 99L50 74Z" fill="' + (got ? '#5b1d1d' : '#2a241a') + '"/><path d="M70 70L78 98L64 91L56 99L50 74Z" fill="' + (got ? '#7a2a2a' : '#2f281d') + '"/><path d="M30 70L22 98" stroke="' + M[1] + '" stroke-width="1.2"/><path d="M70 70L78 98" stroke="' + M[1] + '" stroke-width="1.2"/>';
      b += '<polygon points="' + star(16, 49, 41, -P / 2) + '" fill="url(#' + u + 'b)" stroke="' + M[2] + '" stroke-width=".7" stroke-linejoin="round"/>';
    } else if (n === 2) b += '<polygon points="' + star(14, 47, 43, -P / 2) + '" fill="url(#' + u + 'b)" stroke="' + M[2] + '" stroke-width=".7" stroke-linejoin="round"/>';
    else b += '<circle cx="50" cy="50" r="44" fill="url(#' + u + 'b)" stroke="' + M[2] + '" stroke-width=".8"/>';
    var ri = n === 3 ? 36 : n === 2 ? 36.5 : 37;
    b += '<circle cx="50" cy="50" r="' + ri + '" fill="url(#' + u + 'r)"/>' + (n >= 2 ? '<circle cx="50" cy="50" r="' + (ri - 3.4) + '" fill="none" stroke="' + M[0] + '" stroke-width=".9" stroke-dasharray="' + (n === 3 ? '1 2.2' : '3 2.4') + '" opacity=".9"/>' : '<circle cx="50" cy="50" r="' + (ri - 3.4) + '" fill="none" stroke="' + M[0] + '" stroke-width=".7" opacity=".6"/>');
    b += '<circle cx="50" cy="50" r="' + (ri - 7) + '" fill="url(#' + u + 'd)" stroke="#000" stroke-opacity=".45" stroke-width="1.4"/>';
    b += '<g transform="translate(50 47) scale(.56) translate(-50 -50)">' + figura(id, got ? M[0] : OFF[0], got ? M[1] : '#6a5f4a', got ? M[2] : OFF[2], A, got) + '</g>';
    var pips = ''; for (var i = 0; i < n; i++) pips += '<path d="M' + f1(50 + (i - (n - 1) / 2) * 8.6 - 3) + ' 70.6L' + f1(50 + (i - (n - 1) / 2) * 8.6) + ' 66.4L' + f1(50 + (i - (n - 1) / 2) * 8.6 + 3) + ' 70.6L' + f1(50 + (i - (n - 1) / 2) * 8.6) + ' 74.6Z" fill="' + M[0] + '"/>';
    b += pips;
    if (n === 2 && got) b += '<circle cx="50" cy="9.6" r="1.7" fill="' + M[0] + '"/><circle cx="14" cy="64" r="1.7" fill="' + M[0] + '"/><circle cx="86" cy="64" r="1.7" fill="' + M[0] + '"/>';
    if (n === 3 && got) b += '<circle cx="50" cy="10.5" r="3.4" fill="' + shade(A, 1.25) + '" stroke="' + M[0] + '" stroke-width=".9" class="ev-pulse"/>';
    if (got && n >= 2) b += '<path d="' + arcP(40, P * 1.05, P * 1.5) + '" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".25"/>';
    return wrap(d, b, sz, 'ev-emb ev-seal n' + n + (got ? ' got' : ' off') + (o.glow ? ' glow' : ''), A, n === 3 ? '0 0 100 100' : '0 0 100 100');
  }

  /* ---------- Variante Prima: onorificenza leggendaria ---------- */
  function variante(got, o) {
    var u = 'ev' + (++uid), G = got ? GOLD : OFF, PL = got ? PLAT : OFF, C = { cronista: COL.cronista, cartografo: COL.cartografo, analista: COL.analista, agente: COL.agente }, d = '', b = '', ribbon = !!o.ribbon;
    d += lg(u + 'g', G) + lg(u + 'p', PL) + lg(u + 'q', [G[2], G[1], G[0]]) + rg(u + 'k', got ? '#33261a' : '#2a241a', '#0b0906', .5, .45, .75) + '<linearGradient id="' + u + 'w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="' + u + 'c"><circle cx="50" cy="50" r="48"/></clipPath>';
    if (ribbon) {
      b += '<path d="M31 -23H47L57 5L40 10Z" fill="' + (got ? '#2a1c10' : '#231e16') + '"/><path d="M69 -23H53L43 5L60 10Z" fill="' + (got ? '#3a2815' : '#2a251c') + '"/>';
      b += '<path d="M36 -23L45 8M41 -23L47 7" stroke="' + G[1] + '" stroke-width="1.1" opacity=".9"/><path d="M64 -23L55 8M59 -23L53 7" stroke="' + G[1] + '" stroke-width="1.1" opacity=".9"/>';
      b += '<rect x="42" y="-2" width="16" height="9" rx="3" fill="url(#' + u + 'g)" stroke="' + G[2] + '" stroke-width=".7"/><rect x="45" y="0.6" width="10" height="3.8" rx="1.4" fill="' + G[2] + '" opacity=".5"/>';
    }
    b += '<g class="ev-rot"><polygon points="' + star(24, 49.5, 45.6, -P / 2) + '" fill="url(#' + u + 'p)" stroke="' + PL[2] + '" stroke-width=".7" stroke-linejoin="round"/></g>';
    b += '<circle cx="50" cy="50" r="44.4" fill="url(#' + u + 'g)" stroke="' + G[2] + '" stroke-width=".8"/><circle cx="50" cy="50" r="41.4" fill="url(#' + u + 'q)"/>';
    b += '<circle cx="50" cy="50" r="40.4" fill="url(#' + u + 'k)"/>' + ticks(72, 34.6, 38.2, G[0], .65, got ? .7 : .4, 6);
    [['cronista', 0, -36.6], ['cartografo', 36.6, 0], ['analista', 0, 36.6], ['agente', -36.6, 0]].forEach(function (c) {
      var x = 50 + c[1], y = 50 + c[2], A = got ? C[c[0]] : '#6a5f4a';
      b += '<circle cx="' + x + '" cy="' + y + '" r="7.4" fill="url(#' + u + 'g)" stroke="' + G[2] + '" stroke-width=".7"/><circle cx="' + x + '" cy="' + y + '" r="5.7" fill="' + (got ? shade(A, .22) : '#1b1610') + '"/>' + miniFig(c[0], x, y, got ? shade(A, 1.18) : '#6a5f4a');
    });
    b += '<circle cx="50" cy="50" r="31" fill="url(#' + u + 'k)" stroke="' + G[1] + '" stroke-width=".9"/>';
    if (got) { var r = ''; for (var i = 0; i < 16; i++) { var a = i * P / 8; r += '<path d="M50 50L' + f1(50 + 29 * Math.cos(a - .09)) + ' ' + f1(50 + 29 * Math.sin(a - .09)) + 'L' + f1(50 + 29 * Math.cos(a + .09)) + ' ' + f1(50 + 29 * Math.sin(a + .09)) + 'Z"/>'; } b += '<g fill="' + G[0] + '" opacity=".14">' + r + '</g>'; }
    b += '<circle cx="50" cy="50" r="26" fill="none" stroke="' + G[1] + '" stroke-width=".6" stroke-dasharray="1 2.4" opacity=".8"/>';
    b += '<path d="M50 23L73 50L50 77L27 50Z" fill="' + G[2] + '"/><path d="M50 23L27 50L50 50Z" fill="' + G[0] + '"/><path d="M50 23L73 50L50 50Z" fill="' + G[1] + '"/><path d="M27 50L50 77L50 50Z" fill="' + shade(G[1], .8) + '"/><path d="M73 50L50 77L50 50Z" fill="' + G[2] + '"/>';
    b += '<path d="M50 23L73 50L50 77L27 50Z" fill="none" stroke="' + G[0] + '" stroke-width=".8" stroke-linejoin="round"/><path d="M50 34L62 50L50 66L38 50Z" fill="' + (got ? '#17110a' : '#1b1610') + '" stroke="' + G[0] + '" stroke-width=".8" stroke-linejoin="round"/>';
    b += '<g fill="' + (got ? G[0] : '#6a5f4a') + '"><rect x="44" y="44" width="2.8" height="12" rx="1"/><rect x="48.6" y="42" width="2.8" height="16" rx="1"/><rect x="53.2" y="44" width="2.8" height="12" rx="1"/></g>';
    if (got) b += '<circle cx="50" cy="23" r="2.5" fill="#fff6d6" class="ev-pulse"/><path d="' + arcP(46, P * 1.02, P * 1.55) + '" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".3"/><g clip-path="url(#' + u + 'c)"><g transform="rotate(22 50 50)"><rect class="ev-sweep" x="-32" y="-16" width="18" height="134" fill="url(#' + u + 'w)" opacity=".42"/></g></g>';
    return wrap(d, b, o.size || 64, 'ev-emb ev-vm' + (got ? ' got' : ' off') + (o.glow ? ' glow' : '') + (ribbon ? ' rb' : ''), got ? COL.variante : '#7a6d56', ribbon ? '0 -24 100 124' : '0 0 100 100', ribbon ? 1.24 : 1);
  }

  function wrap(defs, body, sz, cls, ec, vb, ratio) {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" width="' + sz + '" height="' + Math.round(sz * (ratio || 1)) + '" class="' + cls + '" style="--ec:' + ec + '" role="img" aria-hidden="true" focusable="false"><defs>' + defs + '</defs>' + body + '</svg>';
    try { var d = new DOMParser().parseFromString(s, 'image/svg+xml'); if (d.querySelector('parsererror')) return W.document.createElement('span'); return W.document.importNode(d.documentElement, true); } catch (e) { return W.document.createElement('span'); }
  }
  function svg(id, o) {
    o = o || {}; var got = o.got !== false;
    if (id === 'variante') return variante(got, o);
    var m = medal(id in COL ? id : 'cronista', got, o);
    return wrap(m[0], m[1], o.size || 64, 'ev-emb ev-md' + (got ? ' got' : ' off') + (o.glow ? ' glow' : ''), COL[id] || '#E3C79B', '0 0 100 100');
  }
  W.tvaEvoArt = { svg: svg, seal: seal, COL: COL };
})(window);
