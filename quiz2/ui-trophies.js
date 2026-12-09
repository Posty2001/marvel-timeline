/* TVA Quiz 2.0 · Q7 Final Polish — Sala dei trofei: 60 composizioni SVG individuali.
   Grammatica comune per gruppo (8 cornici: la forma dice il gruppo), motivo centrale unico per trofeo (dice la condizione).
   Solo presentazione: ID, nomi, condizioni e progressi vengono dal motore Carriera (quiz2/carriera.js), qui non si calcola nulla.
   Marcatura statica interna (nessun testo dell'utente entra nell'SVG). Stati: on (ottenuto) · off (bloccato, con avanzamento) · na (non ottenibile). */
(function (root) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  /* ---- cornici dei gruppi (centro 32,30) ---- */
  var FRAME = {
    conoscenza: 'M14 8h36a6 6 0 016 6v32a6 6 0 01-6 6H14a6 6 0 01-6-6V14a6 6 0 016-6z',                                  /* tavola d'archivio */
    precisione: 'M32 6a24 24 0 110 48 24 24 0 010-48z',                                                                   /* mirino */
    campagna: 'M9 54V30a23 23 0 0146 0v24z',                                                                               /* varco ad arco */
    specializzazioni: 'M32 4l26 26-26 26L6 30z',                                                                           /* sfaccettatura */
    combo: 'M22 6h20l14 14v20L42 54H22L8 40V20z',                                                                          /* ottagono della serie */
    prove: 'M32 4l23 13v26L32 56 9 43V17z',                                                                                /* esagono delle Prove Supreme */
    duelli: 'M32 6a24 24 0 110 48 24 24 0 010-48zM12 12l6 6M52 12l-6 6',                                                  /* stemma del duello */
    esplorazione: 'M32 3l6 17 17 4-13 10 4 18-14-9-14 9 4-18L9 24l17-4z'                                                   /* rosa dei venti */
  };
  var INNER = { precisione: 'M32 11a19 19 0 110 38 19 19 0 010-38z', prove: 'M32 11l17 10v18L32 49 15 39V21z', duelli: '', conoscenza: 'M13 13h38v34H13z' };
  /* ---- primitive dei motivi ---- */
  function t(x, y, s, size) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="' + (size || 8) + '" fill="currentColor" stroke="none">' + s + '</text>'; }
  function p(d, extra) { return '<path d="' + d + '"' + (extra || '') + '/>'; }
  function c(x, y, r, fill) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + (fill ? ' fill="currentColor" stroke="none"' : '') + '/>'; }
  function poly(n, r, cx, cy, rot) { var o = [], i, a; for (i = 0; i < n; i++) { a = (rot || -90) * Math.PI / 180 + i * 2 * Math.PI / n; o.push((cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1)); } return o; }
  function net(n, r) { var v = poly(n, r, 32, 27), o = '', i; for (i = 0; i < n; i++) { o += p('M' + v[i] + 'L' + v[(i + 1) % n]); if (i % 2 === 0) o += p('M32 27L' + v[i]); } v.forEach(function (q) { var s = q.split(' '); o += c(s[0], s[1], 1.8, 1); }); return o + c(32, 27, 2.2, 1); }
  function dotsRing(n, r, cy, rad) { return poly(n, rad || 10, 32, cy || 27).map(function (q) { var s = q.split(' '); return c(s[0], s[1], r || 1.8, 1); }).join(''); }
  var BOOK = 'M21 22c4-2 7-2 11 0 4-2 7-2 11 0v13c-4-2-7-2-11 0-4-2-7-2-11 0zM32 22v13';
  var TARGET = c(32, 27, 10) + c(32, 27, 5.5) + c(32, 27, 1.8, 1);
  var FLAME = function (s) { return '<g transform="translate(32 28) scale(' + s + ') translate(-32 -28)">' + p('M32 14c6 7 9 11 9 16a9 9 0 01-18 0c0-4 2-6 4-8 0 3 1 5 3 5 0-5-1-8 2-13z') + '</g>'; };
  var SWORD = function (rot) { return '<g transform="rotate(' + rot + ' 32 28)">' + p('M32 12v24M28 34h8M32 36v5') + '</g>'; };
  var CROWN = p('M21 35l-2-12 7 5 6-8 6 8 7-5-2 12z');
  var CAT = {   /* glifi delle 8 categorie della Ruota (originali) */
    mcu: c(32, 27, 9) + c(32, 27, 4, 1),
    fumetti: p('M20 18h24v14H31l-6 5v-5h-5z'),
    spider: p('M32 15v24M20 27h24M23.5 18.5l17 17M40.5 18.5l-17 17') + p('M32 20l5 2 2 5-2 5-5 2-5-2-2-5 2-5z'),
    xmen: p('M22 17l20 20M42 17L22 37', ' stroke-width="3"'),
    avengers: p('M32 15l3.5 7.6 8.3.9-6.2 5.6 1.7 8.2L32 33.2l-7.3 4.1 1.7-8.2-6.2-5.6 8.3-.9z'),
    multiverso: c(27, 27, 8) + c(37, 27, 8) + c(32, 27, 2, 1),
    nonmcu: c(32, 27, 10) + c(28, 23, 2.2) + c(36, 23, 2.2) + c(28, 31, 2.2) + c(36, 31, 2.2),
    animazione: p('M21 18h22v18H21z') + p('M29 22l7 5-7 5z', ' fill="currentColor"')
  };
  /* ---- 60 motivi (id → marcatura). La cifra, quando c'è, è la soglia della condizione. ---- */
  var M = {
    K01: p(BOOK) + t(32, 48, '250'),
    K02: p(BOOK) + p('M21 37c4-2 7-2 11 0 4-2 7-2 11 0') + t(32, 48, '500'),
    K03: p('M19 20h6v18h-6zM27 18h6v20h-6zM35 21h5v17h-5zM41 19l4 1-3 18-4-1z') + t(32, 48, '1000'),
    K04: p('M18 38h28M20 38V20l12-6 12 6v18M24 22v14M29 22v14M35 22v14M40 22v14') + t(32, 48, '2500'),
    K05: net(3, 9) + t(32, 48, '100'),
    K06: net(5, 10) + t(32, 48, '500'),
    K07: net(7, 11) + t(32, 48, '1000'),
    K08: net(9, 12) + t(32, 48, '2500'),
    K09: p('M23 23l4-6h10l4 6-9 14zM23 23h18M27 17l5 6 5-6M32 23v14') + t(32, 48, 'ESPERTO', 5.5),
    K10: CROWN + c(32, 21, 1.6, 1) + t(32, 48, 'LEGGENDA', 5.2),
    K11: dotsRing(8, 2.2, 27, 11) + c(32, 27, 4),
    K12: p('M25 16h14M25 38h14M26 16c0 8 12 8 12 11s-12 3-12 11M38 16c0 8-12 8-12 11s12 3 12 11') + p('M30 35h4', ' stroke-width="2.4"'),
    P01: TARGET + t(32, 48, '10/10', 7),
    P02: TARGET + dotsRing(5, 1.5, 27, 15) + t(32, 48, '×5', 7.5),
    P03: TARGET + p('M17 33c-3-6-2-13 3-17M47 33c3-6 2-13-3-17M18 26l-3-2M46 26l3-2M19 20l-3-3M45 20l3-3') + t(32, 48, '×25', 7.5),
    P04: TARGET + p('M47 12L34 25M47 12l-5 1M47 12l-1 5') + t(32, 48, '90%', 7),
    P05: TARGET + p('M47 12L34 25M47 12l-5 1M47 12l-1 5M17 12l13 13M17 12l5 1M17 12l1 5') + t(32, 48, '90%', 7),
    P06: p('M19 38h7v-6h6v-6h6v-6h7') + p('M37 15l3 3 6-6'),
    P07: p('M32 38s-11-6-11-13a5.5 5.5 0 0111-2 5.5 5.5 0 0111 2c0 7-11 13-11 13z') + t(32, 48, '30/30', 7),
    P08: '<g transform="translate(0 -6) scale(1)">' + CROWN + '</g>' + c(32, 36, 5) + c(32, 36, 1.6, 1),
    C01: p('M25 38V25a7 7 0 0114 0v13') + c(32, 31, 1.4, 1) + t(32, 48, '1'),
    C02: p('M21 38V26a6 6 0 0112 0v12M31 38V24a7 7 0 0114 0v14') + t(32, 48, '10'),
    C03: p('M17 38V28a5 5 0 0110 0v10M27 38V24a5 5 0 0110 0v14M37 38V28a5 5 0 0110 0v10') + t(32, 48, '25'),
    C04: p('M18 38c6-2 4-10 12-10s6-10 14-12') + c(18, 38, 2, 1) + c(30, 28, 2, 1) + c(44, 16, 2, 1),
    C05: p('M18 38c6-2 4-10 12-10s6-10 14-12', ' stroke-dasharray="2 3"') + p('M30 28c4 2 8 6 14 6', ' stroke-dasharray="2 3"') + c(44, 16, 2, 1) + c(44, 34, 2, 1),
    C06: t(32, 34, '90', 16),
    C07: p('M18 38c5-8 10-10 14-10s9 2 14 10M32 28V15l8 3-8 3'),
    C08: [19, 26, 33].map(function (y) { return [24, 32, 40].map(function (x) { return c(x, y, 2.3, 1); }).join(''); }).join(''),
    C09: p('M32 14l3.3 7 7.7.8-5.8 5.2 1.6 7.6L32 30.8l-6.8 3.8 1.6-7.6-5.8-5.2 7.7-.8z') + t(32, 48, '100'),
    C10: [[22, 30], [32, 22], [42, 30]].map(function (q) { return p('M' + q[0] + ' ' + (q[1] - 6) + 'l2 4.2 4.6.5-3.4 3.1 1 4.5-4.2-2.4-4.2 2.4 1-4.5-3.4-3.1 4.6-.5z'); }).join('') + t(32, 48, '270', 7),
    S01: CAT.mcu, S02: CAT.fumetti, S03: CAT.spider, S04: CAT.xmen, S05: CAT.avengers, S06: CAT.multiverso, S07: CAT.nonmcu, S08: CAT.animazione,
    S09: p(poly(8, 11, 32, 27, -67.5).map(function (q, i) { return (i ? 'L' : 'M') + q; }).join('') + 'z') + dotsRing(8, 1.6, 27, 6) + c(32, 27, 1.6, 1),
    B01: FLAME(0.8) + t(32, 48, '15'),
    B02: FLAME(0.95) + t(32, 48, '20'),
    B03: FLAME(1.1) + t(32, 48, '30'),
    B04: '<g transform="translate(-10 4) scale(.75)">' + FLAME(1) + '</g><g transform="translate(26 4) scale(.75)">' + FLAME(1) + '</g><g transform="translate(8 -2) scale(.75)">' + FLAME(1) + '</g>' + t(32, 48, '3×30', 7),
    B05: c(32, 27, 11) + c(32, 27, 3) + poly(8, 11, 32, 27).map(function (q) { return p('M32 27L' + q); }).join('') + p('M32 12l-2.5-4h5z', ' fill="currentColor"') + t(32, 48, '50', 7),
    B06: p('M34 14L24 29h7l-2 11 11-16h-7z') + t(32, 48, '30', 7),
    V01: p('M32 17l9 5v10l-9 5-9-5V22z'),
    V02: p('M32 15l11 6.5v13L32 41l-11-6.5v-13z') + dotsRing(5, 1.8, 28, 6),
    V03: p('M32 14l12 7v14l-12 7-12-7V21z') + [22, 28, 34].map(function (y) { return [27, 32, 37].map(function (x) { return c(x, y, 1.5, 1); }).join(''); }).join(''),
    V04: p('M32 14l12 7v14l-12 7-12-7V21z') + '<g transform="translate(9.6 4) scale(.7)">' + CROWN + '</g>' + t(32, 48, '85', 7),
    V05: c(32, 26, 10) + c(32, 26, 6.5) + c(32, 26, 3, 1) + p('M26 35l-3 8 5-2 3 4M38 35l3 8-5-2-3 4') + t(32, 48, '95', 7),
    D01: SWORD(0) + t(32, 48, '1'),
    D02: SWORD(-35) + SWORD(35) + t(32, 48, '10'),
    D03: SWORD(-35) + SWORD(35) + p('M32 22l6 2v6c0 4-3 6-6 7-3-1-6-3-6-7v-6z') + t(32, 48, '25'),
    D04: p('M23 18h18v18H23zM27 15v3M32 15v3M37 15v3M27 36v3M32 36v3M37 36v3M20 22h3M20 27h3M20 32h3M41 22h3M41 27h3M41 32h3') + t(32, 31, '3', 10),
    D05: p('M23 20h18v18H23zM20 24h3M20 29h3M20 34h3M41 24h3M41 29h3M41 34h3') + '<g transform="translate(13.4 -9) scale(.58)">' + CROWN + '</g>' + t(32, 34, '4', 10),
    E01: c(32, 28, 10) + p('M32 19l3 9-3 9-3-9z', ' fill="currentColor"') + dotsRing(5, 1.4, 28, 14),
    E03: c(23, 20, 3.2) + p('M29 17h6v6h-6z') + p('M41 23l3.2-6 3.2 6z', ' transform="translate(-3 0)"') + p('M19 34h8M23 30v8') + p('M30 31l5 5M35 31l-5 5') + p('M38 34a3 3 0 106 0 3 3 0 10-6 0', ' stroke-dasharray="2 1.6"') + t(32, 48, '6', 8),
    E04: p('M18 38h6v-4h-6zM26 38h6v-8h-6zM34 38h6v-12h-6zM42 38h4v-16h-4z') + p('M19 26l10-8M29 18l-4 .4M29 18l-.6 4') + t(32, 48, '10', 7.5),
    E05: p('M19 18h26v20H19zM19 23h26M25 15v5M39 15v5') + [[23, 28], [29, 28], [35, 28], [41, 28], [23, 33], [29, 33], [35, 33]].map(function (q) { return c(q[0], q[1], 1.5, 1); }).join('') + t(32, 48, '7', 8),
    E02: p('M18 18l9-3 10 3 9-3v21l-9 3-10-3-9 3zM27 15v21M37 18v21') + [[22, 24], [24, 31], [31, 21], [33, 29], [40, 24], [42, 31], [29, 34], [36, 35]].map(function (q) { return c(q[0], q[1], 1.3, 1); }).join('')
  };
  function arc(fr) { /* arco di avanzamento attorno alla cornice (0..1) */
    fr = Math.max(0, Math.min(1, fr)); if (fr <= 0) return ''; if (fr >= 1) fr = 0.9999;
    var a = -Math.PI / 2 + fr * 2 * Math.PI, x = 32 + 28 * Math.cos(a), y = 30 + 28 * Math.sin(a);
    return '<path class="qv-tr-arc" d="M32 2A28 28 0 ' + (fr > 0.5 ? 1 : 0) + ' 1 ' + x.toFixed(2) + ' ' + y.toFixed(2) + '" fill="none" stroke="var(--qv-amb)" stroke-width="2.6" stroke-linecap="round"/>';
  }
  var CNT = 0;
  function art(tr, px) {
    var id = tr.id, g = tr.g, earned = !!tr.earned, na = tr.reachable === false && !earned, uid = 'qvt' + (++CNT);
    var tone = earned ? 'var(--qv-gold)' : na ? 'var(--qv-mute)' : 'var(--qv-soft)', ink = earned ? 'var(--qv-gold-ink)' : 'var(--qv-soft)', fp = FRAME[g] || FRAME.precisione;
    var defs = '<defs><linearGradient id="' + uid + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="' + (earned ? '.3' : '.09') + '"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="' + (earned ? '.16' : '.1') + '"/></linearGradient></defs>';
    var shadow = '<ellipse cx="32" cy="69.5" rx="' + (earned ? 14 : 9) + '" ry="2.2" fill="#000" opacity="' + (earned ? '.38' : '.2') + '"/>';
    var frame = '<path d="' + fp + '" fill="' + (earned ? 'color-mix(in srgb,var(--qv-gold) 20%,var(--qv-s2))' : 'var(--qv-s1)') + '" stroke="' + tone + '" stroke-width="2.2" stroke-linejoin="round"' + (na ? ' stroke-dasharray="3 3"' : '') + '/><path d="' + fp + '" fill="url(#' + uid + 'g)" stroke="none"/>';
    if (INNER[g]) frame += '<path d="' + INNER[g] + '" fill="none" stroke="' + tone + '" stroke-width=".9" stroke-opacity=".6"/>';
    var mot = '<g fill="none" stroke="' + ink + '" color="' + ink + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (M[id] || TARGET) + '</g>';
    var plinth = earned ? '<path d="M20 60h24l-3 8H23z" fill="var(--qv-amb)" stroke="' + tone + '" stroke-width="1.2"/><path d="M22 61.4h20" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/>' : '<path d="M22 61h20" stroke="' + tone + '" stroke-width="1.4" stroke-linecap="round" stroke-opacity=".7"/>';
    var prog = !earned && !na && tr.need > 0 ? arc((tr.have || 0) / tr.need) : '';
    var mark = earned ? '<g transform="translate(46 2)"><circle cx="7" cy="7" r="7" fill="var(--qv-gold)" stroke="var(--qv-bg)" stroke-width="1"/><path d="M3.8 7.2l2.1 2.1 4.2-4.4" fill="none" stroke="var(--qv-on-gold)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g>'
      : na ? '<g transform="translate(46 2)"><circle cx="7" cy="7" r="7" fill="var(--qv-bg)" stroke="' + tone + '" stroke-width="1.2"/><path d="M4.5 7.2h5v4h-5zM5.6 7.2V5.6a1.4 1.4 0 012.8 0v1.6" fill="none" stroke="' + ink + '" stroke-width="1.1"/></g>' : '';
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 64 72'); s.setAttribute('width', px || 56); s.setAttribute('height', Math.round((px || 56) * 72 / 64)); s.setAttribute('focusable', 'false'); s.setAttribute('aria-hidden', 'true');
    s.setAttribute('class', 'qv-trophy qv-tr-' + g + ' ' + (earned ? 'on' : na ? 'na' : 'off')); s.setAttribute('data-tr', id);
    s.innerHTML = defs + shadow + '<g' + (na ? ' opacity=".7"' : '') + '>' + plinth + frame + mot + prog + mark + '</g>';
    return s;
  }
  root.tvaQuizTrophies = { art: art, IDS: Object.keys(M), GROUPS: Object.keys(FRAME), motif: function (id) { return M[id] || ''; } };
})(window);
