/* TVA Archives — Centrale Operazioni · M2 «Campagne»: copertine immersive ORIGINALI (SVG procedurale; nessun logo, marchio o personaggio protetto).
   `window.tvaCampArt.svg(id, { p, mode })` → elemento <svg> (costruito da codice costante via DOMParser: nessun dato utente nel markup).
   p = avanzamento 0..1 (Infinito: le gemme si accendono); mode: 'card' | 'hero' | 'cap' (inquadratura capitolo) | 'thumb'. Animazioni solo transform/opacity (vedi campagne.css), ferme con reduced-motion. */
(function (W) {
  'use strict';
  if (W.tvaCampArt) return;
  var seq = 0;
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function stars(seed, n, col, W_, H_) { var r = rng(seed), o = ''; for (var i = 0; i < n; i++) { var big = r() > .93; o += '<circle class="' + (big ? 'cm-tw' : '') + '" cx="' + (r() * W_).toFixed(1) + '" cy="' + (r() * H_).toFixed(1) + '" r="' + (big ? 1.5 + r() : .4 + r() * 1.0).toFixed(2) + '" fill="' + col + '" opacity="' + (.18 + r() * .55).toFixed(2) + '"' + (big ? ' style="animation-delay:' + (r() * 4).toFixed(1) + 's"' : '') + '/>'; } return o; }
  function P(a, b) { return a.toFixed(1) + ' ' + b.toFixed(1); }
  function lem(cx, cy, a, k) { var pts = [], t, d; for (var i = 0; i <= 80; i++) { t = i / 80 * Math.PI * 2; d = 1 + Math.sin(t) * Math.sin(t); pts.push([cx + a * Math.cos(t) / d, cy + a * k * Math.sin(t) * Math.cos(t) / d]); } return pts; }

  /* ---------- Infinito: energia cosmica, sei Gemme, profondità e luce ---------- */
  function infinito(u, o) {
    var pts = lem(200, 118, 150, 1.05), d = 'M' + pts.map(function (q) { return P(q[0], q[1]); }).join('L') + 'Z';
    var lit = Math.max(0, Math.min(6, Math.round((o.p || 0) * 6))), gem = [['#4fa8ff', 8], ['#ffd45c', 19], ['#ff5c5f', 31], ['#b48ae0', 49], ['#6fe08a', 62], ['#F59A23', 73]];
    var s = '<defs><radialGradient id="' + u + 'b" cx=".5" cy=".5" r=".85"><stop offset="0" stop-color="#15101f"/><stop offset=".6" stop-color="#09080e"/><stop offset="1" stop-color="#050407"/></radialGradient>' +
      '<radialGradient id="' + u + 'n1" cx=".25" cy=".3" r=".6"><stop offset="0" stop-color="#b48ae0" stop-opacity=".42"/><stop offset="1" stop-color="#b48ae0" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + u + 'n2" cx=".8" cy=".7" r=".55"><stop offset="0" stop-color="#4fd0ff" stop-opacity=".32"/><stop offset="1" stop-color="#4fd0ff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + u + 'n3" cx=".55" cy=".15" r=".5"><stop offset="0" stop-color="#F59A23" stop-opacity=".26"/><stop offset="1" stop-color="#F59A23" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + u + 'c" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".25" stop-color="#cfe9ff" stop-opacity=".5"/><stop offset="1" stop-color="#4fd0ff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + u + 'g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E3C79B"/><stop offset=".35" stop-color="#4fd0ff"/><stop offset=".7" stop-color="#b48ae0"/><stop offset="1" stop-color="#ff8fa0"/></linearGradient>' +
      '<filter id="' + u + 'f" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="7"/></filter><filter id="' + u + 'h" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5"/></filter></defs>';
    s += '<rect width="400" height="240" fill="url(#' + u + 'b)"/><rect width="400" height="240" fill="url(#' + u + 'n1)"/><rect width="400" height="240" fill="url(#' + u + 'n2)"/><rect width="400" height="240" fill="url(#' + u + 'n3)"/>' + stars(7, 90, '#fff', 400, 240);
    s += '<g class="cm-drift">';
    for (var r = 0; r < 9; r++) { var an = r / 9 * Math.PI * 2; s += '<line x1="200" y1="118" x2="' + (200 + 260 * Math.cos(an)).toFixed(1) + '" y2="' + (118 + 260 * Math.sin(an)).toFixed(1) + '" stroke="#cfe9ff" stroke-width=".6" opacity=".07"/>'; }
    s += '<path d="' + d + '" fill="none" stroke="url(#' + u + 'g)" stroke-width="18" opacity=".55" filter="url(#' + u + 'f)"/>';
    s += '<path d="' + d + '" fill="none" stroke="url(#' + u + 'g)" stroke-width="10" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#fff6df" stroke-width="1.6" opacity=".7"/><path d="' + d + '" fill="none" stroke="#0a0814" stroke-width="3" opacity=".35" transform="translate(0 2.4)"/>';
    s += '<circle class="cm-pulse" cx="200" cy="118" r="46" fill="url(#' + u + 'c)"/>';
    gem.forEach(function (g, i) {
      var q = pts[Math.round(g[1] / 80 * 80) % 80], on = i < lit || (o.p == null), x = q[0], y = q[1], c = g[0];
      s += '<g opacity="' + (on ? 1 : .5) + '">' + (on ? '<circle class="cm-pulse" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="19" fill="' + c + '" opacity=".5" filter="url(#' + u + 'h)" style="animation-delay:' + (i * .45) + 's"/>' : '') +
        '<path d="M' + P(x, y - 11.5) + 'L' + P(x + 9, y - 3) + 'L' + P(x + 6.5, y + 9) + 'L' + P(x - 6.5, y + 9) + 'L' + P(x - 9, y - 3) + 'Z" fill="' + c + '" stroke="#fff" stroke-width=".9" stroke-opacity=".75"/>' +
        '<path d="M' + P(x, y - 11.5) + 'L' + P(x + 2.5, y + 9) + 'M' + P(x - 9, y - 3) + 'L' + P(x + 9, y - 3) + '" stroke="#fff" stroke-width=".7" opacity=".5" fill="none"/>' +
        '<path d="M' + P(x - 6, y - 3) + 'L' + P(x - 1, y - 9) + 'L' + P(x + 1, y - 3) + 'Z" fill="#fff" opacity=".55"/>' +
        (on ? '<path d="M' + P(x - 17, y) + 'L' + P(x + 17, y) + 'M' + P(x, y - 17) + 'L' + P(x, y + 17) + '" stroke="#fff" stroke-width=".8" opacity=".6"/>' : '') + '</g>';
    });
    return s + '</g>';
  }

  /* ---------- Spider-Verse: ragnatele multidimensionali, portali, universi sovrapposti, rosso e blu ---------- */
  function spider(u, o) {
    function web(cx, cy, col, R, rot, op) {
      var g = '', n = 10, k, j, rr, a;
      for (k = 0; k < n; k++) { a = rot + k / n * Math.PI * 2; g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + R * 1.5 * Math.cos(a)).toFixed(1) + '" y2="' + (cy + R * 1.5 * Math.sin(a)).toFixed(1) + '" stroke="' + col + '" stroke-width="1" opacity="' + op + '"/>'; }
      for (j = 1; j <= 7; j++) { rr = R * j / 7; var d = ''; for (k = 0; k < n; k++) { var a0 = rot + k / n * Math.PI * 2, a1 = rot + (k + 1) / n * Math.PI * 2, am = (a0 + a1) / 2, sag = rr * (1 - .18 / (1 + j * .25)); d += (k ? 'L' : 'M') + P(cx + rr * Math.cos(a0), cy + rr * Math.sin(a0)) + 'Q' + P(cx + sag * Math.cos(am), cy + sag * Math.sin(am)) + ' ' + P(cx + rr * Math.cos(a1), cy + rr * Math.sin(a1)); } g += '<path d="' + d + 'Z" fill="none" stroke="' + col + '" stroke-width="' + (1.1 - j * .05).toFixed(2) + '" opacity="' + op + '"/>'; }
      return g;
    }
    var s = '<defs><linearGradient id="' + u + 'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2d0a10"/><stop offset=".5" stop-color="#0b0d15"/><stop offset="1" stop-color="#062634"/></linearGradient>' +
      '<radialGradient id="' + u + 'p" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".3" stop-color="#ff8fa0" stop-opacity=".35"/><stop offset="1" stop-color="#4fd0ff" stop-opacity="0"/></radialGradient>' +
      '<filter id="' + u + 'f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter></defs>';
    s += '<rect width="400" height="240" fill="url(#' + u + 'b)"/>' + stars(11, 55, '#fff', 400, 240) + '<g class="cm-drift">';
    s += '<g filter="url(#' + u + 'f)" opacity=".55">' + web(262, 112, '#ff5c5f', 120, .1, .8) + '</g>' + web(262, 112, '#ff5c5f', 120, .1, .62) + web(278, 112, '#4fd0ff', 120, .31, .62);
    [[58, 38, 92, 124, -9, '#ff5c5f'], [124, 84, 92, 124, 6, '#4fd0ff'], [196, 14, 92, 124, -3, '#E3C79B']].forEach(function (f) { s += '<g transform="rotate(' + f[4] + ' ' + (f[0] + 46) + ' ' + (f[1] + 62) + ')"><rect x="' + f[0] + '" y="' + f[1] + '" width="' + f[2] + '" height="' + f[3] + '" rx="7" fill="#0a0a10" fill-opacity=".45" stroke="' + f[5] + '" stroke-width="1.3" opacity=".6"/><rect x="' + (f[0] + 5) + '" y="' + (f[1] + 5) + '" width="' + (f[2] - 10) + '" height="' + (f[3] - 10) + '" rx="4" fill="none" stroke="' + f[5] + '" stroke-width=".6" opacity=".4"/></g>'; });
    [[262, 112, 54, 20, '#ff5c5f', -22], [278, 112, 64, 24, '#4fd0ff', 28]].forEach(function (p, i) { s += '<g transform="rotate(' + p[5] + ' ' + p[0] + ' ' + p[1] + ')"><ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + p[2] + '" ry="' + p[3] + '" fill="none" stroke="' + p[4] + '" stroke-width="2.2" opacity=".85"/><ellipse class="cm-pulse" cx="' + p[0] + '" cy="' + p[1] + '" rx="' + (p[2] - 8) + '" ry="' + (p[3] - 6) + '" fill="none" stroke="#fff" stroke-width=".8" opacity=".5" style="animation-delay:' + i * .8 + 's"/></g>'; });
    s += '<circle class="cm-pulse" cx="270" cy="112" r="34" fill="url(#' + u + 'p)"/><circle cx="270" cy="112" r="3.4" fill="#fff"/>';
    for (var q = 0; q < 14; q++) { var a = q * 2.1, rr = 30 + q * 9; s += '<circle cx="' + (270 + rr * Math.cos(a)).toFixed(1) + '" cy="' + (112 + rr * .72 * Math.sin(a)).toFixed(1) + '" r="1.6" fill="' + (q % 2 ? '#4fd0ff' : '#ff5c5f') + '" opacity=".85"/>'; }
    s += '<path d="M2 168L120 176M0 176L96 170" stroke="#ff5c5f" stroke-width=".8" opacity=".45"/><path d="M4 172L118 181" stroke="#4fd0ff" stroke-width=".8" opacity=".45"/>';
    return s + '</g>';
  }

  /* ---------- Genesi Mutante: doppia elica, energia mutante, viola e oro ---------- */
  function genesi(u, o) {
    var s = '<defs><linearGradient id="' + u + 'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#241240"/><stop offset=".55" stop-color="#0c0913"/><stop offset="1" stop-color="#2b1708"/></linearGradient>' +
      '<radialGradient id="' + u + 'a" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#E3C79B" stop-opacity=".6"/><stop offset=".45" stop-color="#b48ae0" stop-opacity=".28"/><stop offset="1" stop-color="#b48ae0" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + u + 's1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d5fd0"/><stop offset=".5" stop-color="#c9a8f0"/><stop offset="1" stop-color="#E3C79B"/></linearGradient>' +
      '<linearGradient id="' + u + 's2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E3C79B"/><stop offset=".5" stop-color="#F59A23"/><stop offset="1" stop-color="#b48ae0"/></linearGradient>' +
      '<filter id="' + u + 'f" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="6"/></filter></defs>';
    s += '<rect width="400" height="240" fill="url(#' + u + 'b)"/>' + stars(23, 60, '#e8d9ff', 400, 240);
    s += '<path d="M-20 10L420 230M420 10L-20 230" stroke="#E3C79B" stroke-width="22" opacity=".05"/><path d="M-20 10L420 230M420 10L-20 230" stroke="#E3C79B" stroke-width="1" opacity=".18"/><circle class="cm-pulse" cx="290" cy="112" r="120" fill="url(#' + u + 'a)"/><g class="cm-drift">';
    var A = [], B = [], i, x, ph, y1, y2; for (i = 0; i <= 100; i++) { x = -10 + i * 4.2; ph = x / 22 + .6; y1 = 120 + 52 * Math.sin(ph); y2 = 120 - 52 * Math.sin(ph); A.push([x, y1, Math.cos(ph)]); B.push([x, y2, -Math.cos(ph)]); }
    for (i = 4; i < 100; i += 3) { var q = A[i], z = B[i], dp = (q[2] + 1) / 2; s += '<line x1="' + q[0].toFixed(1) + '" y1="' + q[1].toFixed(1) + '" x2="' + z[0].toFixed(1) + '" y2="' + z[1].toFixed(1) + '" stroke="#f1e8d8" stroke-width="' + (.7 + dp * .7).toFixed(2) + '" opacity="' + (.18 + dp * .3).toFixed(2) + '"/><circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="' + (1.8 + dp * 1.6).toFixed(1) + '" fill="#E3C79B" opacity=".8"/><circle cx="' + z[0].toFixed(1) + '" cy="' + z[1].toFixed(1) + '" r="' + (1.8 + (1 - dp) * 1.6).toFixed(1) + '" fill="#c9a8f0" opacity=".8"/>'; }
    function strand(arr, g, back) { var d = 'M' + arr.map(function (q) { return P(q[0], q[1]); }).join('L'); return '<path d="' + d + '" fill="none" stroke="url(#' + u + g + ')" stroke-width="' + (back ? 5 : 7) + '" stroke-linecap="round" opacity="' + (back ? .5 : .95) + '"/>'; }
    s += '<g filter="url(#' + u + 'f)" opacity=".7">' + strand(A, 's1', 0) + strand(B, 's2', 0) + '</g>' + strand(B, 's2', 1) + strand(A, 's1', 0) + '<path d="M' + A.map(function (q) { return P(q[0], q[1]); }).join('L') + '" fill="none" stroke="#fff" stroke-width="1" opacity=".5"/>';
    var r = rng(5); for (i = 0; i < 22; i++) { s += '<circle class="cm-tw" cx="' + (200 + r() * 200).toFixed(1) + '" cy="' + (30 + r() * 180).toFixed(1) + '" r="' + (1 + r() * 2.2).toFixed(1) + '" fill="' + (r() > .5 ? '#E3C79B' : '#c9a8f0') + '" opacity=".8" style="animation-delay:' + (r() * 3).toFixed(1) + 's"/>'; }
    return s + '</g>';
  }

  /* ---------- Oltre il Tempo: orologi, ramificazioni temporali, estetica TVA ---------- */
  function oltre(u, o) {
    var cx = 276, cy = 112, s = '<defs><radialGradient id="' + u + 'b" cx=".7" cy=".42" r=".95"><stop offset="0" stop-color="#43290a"/><stop offset=".5" stop-color="#17100a"/><stop offset="1" stop-color="#080705"/></radialGradient>' +
      '<radialGradient id="' + u + 'g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#F59A23" stop-opacity=".5"/><stop offset="1" stop-color="#F59A23" stop-opacity="0"/></radialGradient>' +
      '<filter id="' + u + 'f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter></defs>';
    s += '<rect width="400" height="240" fill="url(#' + u + 'b)"/>' + stars(31, 50, '#ffe2b0', 400, 240) + '<circle class="cm-pulse" cx="' + cx + '" cy="' + cy + '" r="130" fill="url(#' + u + 'g)"/><g class="cm-drift">';
    [[118, .26, '6 5'], [88, .4, '6 5'], [58, .65, ''], [34, .95, '']].forEach(function (r) { s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r[0] + '" fill="none" stroke="#F59A23" stroke-width="' + (r[0] < 60 ? 2.2 : 1.2) + '" opacity="' + r[1] + '"' + (r[2] ? ' stroke-dasharray="' + r[2] + '"' : '') + '/>'; });
    for (var i = 0; i < 60; i++) { var a = i / 60 * Math.PI * 2, big = i % 5 === 0, r1 = 58, r2 = big ? 50 : 54; s += '<line x1="' + (cx + r1 * Math.cos(a)).toFixed(1) + '" y1="' + (cy + r1 * Math.sin(a)).toFixed(1) + '" x2="' + (cx + r2 * Math.cos(a)).toFixed(1) + '" y2="' + (cy + r2 * Math.sin(a)).toFixed(1) + '" stroke="#E3C79B" stroke-width="' + (big ? 2 : .8) + '" opacity=".75"/>'; }
    s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + 38) + '" y2="' + (cy - 36) + '" stroke="#E3C79B" stroke-width="3.4" stroke-linecap="round"/><line x1="' + cx + '" y1="' + cy + '" x2="' + (cx - 28) + '" y2="' + (cy - 14) + '" stroke="#F59A23" stroke-width="4.4" stroke-linecap="round"/><circle cx="' + cx + '" cy="' + cy + '" r="4.5" fill="#F59A23" stroke="#fff6df"/>';
    var cr = [[cx - 8, cy - 70], [cx + 20, cy - 24], [cx - 10, cy + 6], [cx + 24, cy + 40], [cx + 4, cy + 84]], d = 'M' + cr.map(function (q) { return P(q[0], q[1]); }).join('L');
    s += '<path d="' + d + '" fill="none" stroke="#fff3d6" stroke-width="2.2" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="#F59A23" stroke-width="8" opacity=".3" stroke-linejoin="round" filter="url(#' + u + 'f)"/>';
    [[cx + 20, cy - 24, cx + 62, cy - 50, cx + 96, cy - 44], [cx - 10, cy + 6, cx - 44, cy + 22, cx - 70, cy + 14], [cx + 24, cy + 40, cx + 60, cy + 62, cx + 98, cy + 56]].forEach(function (c) { s += '<path d="M' + P(c[0], c[1]) + 'L' + P(c[2], c[3]) + 'L' + P(c[4], c[5]) + '" fill="none" stroke="#fff3d6" stroke-width="1.2" opacity=".6"/>'; });
    s += '<path d="M' + P(cx + 20, cy - 24) + 'L' + P(cx + 46, cy - 18) + 'L' + P(cx + 34, cy + 8) + 'Z" fill="#E3C79B" opacity=".14" stroke="#E3C79B" stroke-width=".7" stroke-opacity=".5"/><path d="M' + P(cx - 10, cy + 6) + 'L' + P(cx - 40, cy - 6) + 'L' + P(cx - 30, cy + 26) + 'Z" fill="#F59A23" opacity=".14" stroke="#F59A23" stroke-width=".7" stroke-opacity=".5"/>';
    /* linee temporali ramificate (stile TVA) */
    var by = 206, nodes = [[0, by], [70, by], [120, by - 22], [180, by - 22], [215, by - 6], [215, by + 14]]; s += '<path d="M0 ' + by + 'L70 ' + by + 'L110 ' + (by - 24) + 'L190 ' + (by - 24) + '" fill="none" stroke="#F59A23" stroke-width="2.4" opacity=".85"/><path d="M70 ' + by + 'L110 ' + (by + 12) + 'L230 ' + (by + 12) + '" fill="none" stroke="#E3C79B" stroke-width="1.6" opacity=".6"/><path d="M110 ' + (by - 24) + 'L140 ' + (by - 40) + 'L200 ' + (by - 40) + '" fill="none" stroke="#E3C79B" stroke-width="1.2" opacity=".5" stroke-dasharray="4 4"/>';
    [[70, by], [110, by - 24], [110, by + 12], [140, by - 40]].forEach(function (n) { s += '<circle cx="' + n[0] + '" cy="' + n[1] + '" r="3.4" fill="#0e0b07" stroke="#F59A23" stroke-width="1.6"/>'; });
    return s + '</g>';
  }

  /* ---------- Incursione: collisione di universi, fratture dimensionali, energia contrastante ---------- */
  function incursione(u, o) {
    var s = '<defs><linearGradient id="' + u + 'b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#32090d"/><stop offset=".5" stop-color="#0b0a0c"/><stop offset="1" stop-color="#05242f"/></linearGradient>' +
      '<radialGradient id="' + u + 'r" cx=".4" cy=".4" r=".7"><stop offset="0" stop-color="#6b1a22"/><stop offset="1" stop-color="#1a0a0d"/></radialGradient><radialGradient id="' + u + 'c" cx=".6" cy=".4" r=".7"><stop offset="0" stop-color="#0d4a5e"/><stop offset="1" stop-color="#08161d"/></radialGradient>' +
      '<radialGradient id="' + u + 'l" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6df" stop-opacity=".95"/><stop offset=".4" stop-color="#E3C79B" stop-opacity=".5"/><stop offset="1" stop-color="#E3C79B" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="' + u + 'k"><circle cx="156" cy="118" r="92"/></clipPath><filter id="' + u + 'f" x="-40%" y="-20%" width="180%" height="140%"><feGaussianBlur stdDeviation="5"/></filter></defs>';
    s += '<rect width="400" height="240" fill="url(#' + u + 'b)"/>' + stars(41, 55, '#fff', 400, 240) + '<g class="cm-drift">';
    s += '<circle cx="156" cy="118" r="92" fill="url(#' + u + 'r)" stroke="#ff5c5f" stroke-width="2.6"/><circle cx="246" cy="118" r="92" fill="url(#' + u + 'c)" stroke="#4fd0ff" stroke-width="2.6"/>';
    s += '<g opacity=".3">' + [30, 54, 78].map(function (r) { return '<circle cx="156" cy="118" r="' + r + '" fill="none" stroke="#ff5c5f" stroke-width=".8"/>'; }).join('') + [30, 54, 78].map(function (r) { return '<circle cx="246" cy="118" r="' + r + '" fill="none" stroke="#4fd0ff" stroke-width=".8"/>'; }).join('') + '</g>';
    s += '<circle cx="246" cy="118" r="92" fill="#E3C79B" opacity=".2" clip-path="url(#' + u + 'k)"/><ellipse class="cm-pulse" cx="201" cy="118" rx="26" ry="92" fill="url(#' + u + 'l)"/>';
    var f = [[204, 22], [190, 62], [212, 92], [192, 124], [214, 156], [198, 218]], d = 'M' + f.map(function (q) { return P(q[0], q[1]); }).join('L');
    s += '<path d="' + d + '" fill="none" stroke="#F59A23" stroke-width="12" opacity=".4" filter="url(#' + u + 'f)" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="#fff6df" stroke-width="2.6" stroke-linejoin="round"/><path d="M190 62L170 74M212 92L236 86M192 124L170 134M214 156L240 166" stroke="#fff6df" stroke-width="1.2" opacity=".7"/>';
    var r = rng(9), i; for (i = 0; i < 16; i++) { var x = 160 + r() * 90, y = 14 + r() * 212, z = 3 + r() * 6, an = r() * 6.28; s += '<path d="M' + P(x, y) + 'L' + P(x + z * Math.cos(an), y + z * Math.sin(an)) + 'L' + P(x + z * Math.cos(an + 2), y + z * Math.sin(an + 2)) + 'Z" fill="' + (x < 205 ? '#ff8f8f' : '#8fe4ff') + '" opacity="' + (.35 + r() * .5).toFixed(2) + '"/>'; }
    s += '<circle cx="201" cy="118" r="108" fill="none" stroke="#E3C79B" stroke-width=".8" stroke-dasharray="3 6" opacity=".4"/><circle cx="201" cy="118" r="128" fill="none" stroke="#E3C79B" stroke-width=".6" stroke-dasharray="2 8" opacity=".25"/>';
    return s + '</g>';
  }

  var GEN = { 'infinito': infinito, 'spider-verse': spider, 'genesi-mutante': genesi, 'oltre-il-tempo': oltre, 'incursione': incursione };
  /* mode → inquadratura (viewBox) */
  var VB = { card: '0 0 400 240', hero: '0 0 400 240', thumb: '60 20 300 180', cap: '40 30 320 150', fin: '0 0 400 240' };
  function svg(id, o) {
    o = o || {}; var f = GEN[id] || infinito, u = 'ca' + (++seq), mode = o.mode || 'card';
    var src = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (VB[mode] || VB.card) + '" preserveAspectRatio="xMidYMid slice" class="cm-art cm-m-' + mode + '" aria-hidden="true" focusable="false">' + f(u, o) + '</svg>';
    var doc = new DOMParser().parseFromString(src, 'image/svg+xml'); return W.document.importNode(doc.documentElement, true);
  }
  W.tvaCampArt = { svg: svg, ids: Object.keys(GEN) };
})(window);
