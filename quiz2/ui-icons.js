/* TVA Quiz 2.0 · Q7 — set di icone SVG, emblemi dei gradi, grammatica dei trofei e copertine dei mondi.
   Solo grafica (nessuna logica di gioco, nessun dato salvato). Marcature statiche: nessun input utente entra nel markup.
   API: tvaQuizIcons.ic(nome, px) → <svg>; .grade(n, px, stato) → emblema 1..8; .trophy(gruppo, indice, stato, px); .cover(mondoId, cat, colore, stato); .NAMES */
(function (root) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  /* griglia 24, tratto 1.75, nessun riempimento: stessa famiglia grafica per tutta l'interfaccia */
  var P = {
    play: 'M8 5.5v13l11-6.5z',
    camp: 'M4 20V5m0 0h11l-1.6 3.5L15 12H4M9 20h11',
    coll: 'M5 8l7-4 7 4-7 4zM5 12l7 4 7-4M5 16l7 4 7-4',
    stats: 'M5 20V11m5 9V5m5 15v-7m5 7H3',
    settings: 'M4 7h9m4 0h3M4 17h3m4 0h9M15 4v6M9 14v6',
    sfida: 'M5 19L19 5M14 5h5v5M5 5l14 14',
    misto: 'M4 7h3c4 0 6 10 10 10h3M4 17h3c1.6 0 2.8-1.4 3.8-3M14 8c.8-.6 1.7-1 3-1h3M18 4l3 3-3 3M18 14l3 3-3 3',
    categoria: 'M4 6h6v6H4zM14 6h6v6h-6zM4 15h6v4H4zM14 15h6v4h-6z',
    allenamento: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 8a4 4 0 100 8 4 4 0 000-8zM12 12h.01',
    codice: 'M9.5 14.5l5-5M8 11l-2 2a3.5 3.5 0 005 5l2-2M16 13l2-2a3.5 3.5 0 00-5-5l-2 2',
    rapida: 'M13 3L5 13h6l-1 8 8-10h-6z',
    ascesa: 'M4 19h5v-5h5V9h6M4 19h16',
    sopravvivenza: 'M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z',
    ruota: 'M20 12a8 8 0 11-2.4-5.7M20 4v4h-4',
    daily: 'M5 6h14v14H5zM5 10h14M9 4v4M15 4v4M9 14h2',
    duello: 'M7 8a3 3 0 100-6 3 3 0 000 6zM17 22a3 3 0 100-6 3 3 0 000 6zM7 8v3a4 4 0 004 4h2M17 16v-3a4 4 0 00-4-4h-2',
    lock: 'M7 11V8a5 5 0 0110 0v3M5 11h14v9H5z',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9L3.5 9.7l5.9-.8z',
    trophy: 'M8 4h8v5a4 4 0 01-8 0zM8 6H4v1a3 3 0 003 3M16 6h4v1a3 3 0 01-3 3M12 13v4M8 20h8M10 17h4',
    shield: 'M12 3l7 3v5c0 4.6-3 8-7 10-4-2-7-5.4-7-10V6z',
    book: 'M5 5a2 2 0 012-2h12v15H7a2 2 0 00-2 2zM5 20a2 2 0 002 2h12M9 8h6',
    back: 'M15 5l-7 7 7 7',
    chevron: 'M9 5l7 7-7 7',
    sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
    moon: 'M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z',
    auto: 'M4 5h16v11H4zM9 20h6M12 16v4',
    soundOn: 'M5 9v6h3l5 4V5L8 9zM16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12',
    soundOff: 'M5 9v6h3l5 4V5L8 9zM17 9l4 6M21 9l-4 6',
    motion: 'M4 12h4l2-6 4 12 2-6h4',
    spoiler: 'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM4 4l16 16',
    flag: 'M5 21V4m0 0h12l-2 4 2 4H5',
    reset: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v6M14 11v6',
    rules: 'M6 3h9l4 4v14H6zM14 3v5h5M9 12h6M9 16h6',
    alert: 'M12 3l10 18H2zM12 10v5M12 18h.01',
    mastery: 'M12 3l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16l-5.1 2.7 1-5.7-4.1-4 5.7-.8z',
    orbit: 'M12 12m-2 0a2 2 0 104 0 2 2 0 10-4 0M12 12c0-6 9-6 9 0s-12 8-12 0 7-10 12-4',
    compass: 'M12 3a9 9 0 100 18 9 9 0 000-18zM15.5 8.5l-2 5-5 2 2-5z',
    flame: 'M12 3c1 3.5 5 5.5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 .3 1.5 1 2 1.6 2C10.5 8 11 5.5 12 3z',
    target: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7a5 5 0 100 10 5 5 0 000-10zM12 11.2a.8.8 0 100 1.6.8.8 0 000-1.6z',
    hex: 'M12 2.5l8 4.5v10l-8 4.5-8-4.5V7z',
    info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7.5h.01',
    close: 'M6 6l12 12M18 6L6 18',
    link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
    pause: 'M8 5v14M16 5v14',
    medal: 'M12 14a5 5 0 100-10 5 5 0 000 10zM8.5 13.2L7 21l5-3 5 3-1.5-7.8',
    bolt: 'M13 3L5 13h6l-1 8 8-10h-6z',
    timer: 'M12 9v4.5l3 2M9.5 2.5h5M12 5a8 8 0 100 16 8 8 0 000-16z',
    sliders: 'M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1M15 5v4M9 10v4M17 15v4',
    gauge: 'M4.5 17a8 8 0 0115 0M12 17l4.5-5.5',
    gem: 'M6 9l3-4h6l3 4-6 10zM6 9h12'
  };
  function svg(inner, px, vb, cls, label) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', vb || '0 0 24 24'); s.setAttribute('width', px || 24); s.setAttribute('height', px || 24); s.setAttribute('focusable', 'false');
    if (cls) s.setAttribute('class', cls);
    if (label) { s.setAttribute('role', 'img'); s.setAttribute('aria-label', label); } else s.setAttribute('aria-hidden', 'true');
    s.innerHTML = inner; return s;   /* marcatura statica interna: mai testo dell'utente */
  }
  function ic(name, px, cls) {
    var d = P[name] || P.info;
    return svg('<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>', px || 22, '0 0 24 24', 'qv-ic' + (cls ? ' ' + cls : ''));
  }
  /* ---- 8 emblemi dei gradi: cornice comune, ornamento crescente (stessi 8 nomi dei gradi, nessun grado nuovo) ---- */
  var NAMES = ['Iniziato del Multiverso', 'Apprendista dell’Archivio', 'Custode della Conoscenza', 'Ricercatore dell’Archivio', 'Maestro del Multiverso', 'Erudito Marvel', 'Enciclopedia Vivente', 'Onnisciente'];
  function ring(r, w, op) { return '<circle cx="50" cy="50" r="' + r + '" fill="none" stroke="var(--qv-gold)" stroke-width="' + w + '"' + (op ? ' stroke-opacity="' + op + '"' : '') + '/>'; }
  function dots(n, r, rad, fill) { var o = '', i, a; for (i = 0; i < n; i++) { a = i * 2 * Math.PI / n - Math.PI / 2; o += '<circle cx="' + (50 + rad * Math.cos(a)).toFixed(1) + '" cy="' + (50 + rad * Math.sin(a)).toFixed(1) + '" r="' + r + '" fill="' + (fill || 'var(--qv-gold)') + '"/>'; } return o; }
  function gradeBase(n, px, state) {
    n = Math.max(1, Math.min(8, n | 0 || 1));
    var body = '', hex = '<path d="M50 6l38 22v44L50 94 12 72V28z" fill="var(--qv-s2)" stroke="var(--qv-gold)" stroke-width="2.4" stroke-linejoin="round"/>';
    var shield = '<path d="M50 7l34 13v26c0 22-14 38-34 47C30 84 16 68 16 46V20z" fill="var(--qv-s2)" stroke="var(--qv-gold)" stroke-width="2.4" stroke-linejoin="round"/>';
    var core = '<circle cx="50" cy="50" r="7" fill="var(--qv-amb)"/>';
    if (n === 1) body = '<circle cx="50" cy="50" r="40" fill="var(--qv-s2)" stroke="var(--qv-gold)" stroke-width="2.4"/>' + ring(30, 1.2, .5) + core;
    else if (n === 2) body = '<circle cx="50" cy="50" r="40" fill="var(--qv-s2)" stroke="var(--qv-gold)" stroke-width="2.4"/>' + ring(30, 1.2, .5) + '<path d="M50 28l16 22-16 22-16-22z" fill="none" stroke="var(--qv-gold)" stroke-width="2.2" stroke-linejoin="round"/>' + core;
    else if (n === 3) body = shield + '<path d="M32 46l18-14 18 14M32 60l18-14 18 14" fill="none" stroke="var(--qv-gold)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' + '<circle cx="50" cy="72" r="4" fill="var(--qv-amb)"/>';
    else if (n === 4) body = shield + '<circle cx="46" cy="44" r="15" fill="none" stroke="var(--qv-gold)" stroke-width="3"/><path d="M57 55l14 14" stroke="var(--qv-gold)" stroke-width="4" stroke-linecap="round"/>' + '<circle cx="46" cy="44" r="4" fill="var(--qv-amb)"/>';
    else if (n === 5) body = hex + ring(24, 1.4, .55) + '<path d="M50 30l5.6 12 13 1.4-9.7 8.8 2.8 12.8L50 58l-11.7 7 2.8-12.8-9.7-8.8 13-1.4z" fill="var(--qv-gold)"/>';
    else if (n === 6) body = hex + '<path d="M26 66c-8-10-8-26 0-36M74 66c8-10 8-26 0-36" fill="none" stroke="var(--qv-gold)" stroke-width="2.6" stroke-linecap="round"/>' + '<path d="M50 31l5 11 12 1.3-9 8 2.6 11.7L50 56l-10.6 7 2.6-11.7-9-8L45 42z" fill="var(--qv-gold)"/>';
    else if (n === 7) body = '<circle cx="50" cy="50" r="42" fill="var(--qv-s2)" stroke="var(--qv-gold)" stroke-width="2.4"/>' + ring(33, 1.2, .5) + '<ellipse cx="50" cy="50" rx="30" ry="12" fill="none" stroke="var(--qv-gold)" stroke-width="2.2" transform="rotate(-28 50 50)"/><ellipse cx="50" cy="50" rx="30" ry="12" fill="none" stroke="var(--qv-gold)" stroke-width="2.2" stroke-opacity=".6" transform="rotate(32 50 50)"/>' + core;
    else body = '<circle cx="50" cy="50" r="43" fill="var(--qv-s2)" stroke="var(--qv-gold)" stroke-width="2.6"/>' + ring(33, 1.2, .5) + dots(8, 3.6, 38, 'var(--qv-gold)') + '<path d="M50 24l7 15 16 2-12 11 3.4 16L50 60l-14.4 8L39 52 27 41l16-2z" fill="var(--qv-gold)"/>' + '<circle cx="50" cy="50" r="5" fill="var(--qv-amb)"/>';
    var locked = state === 'lock';
    var s = svg('<g' + (locked ? ' opacity=".38"' : '') + '>' + body + '</g>', px || 64, '0 0 100 100', 'qv-grade g' + n + (locked ? ' lock' : ''), NAMES[n - 1]);
    return s;
  }
  /* ---- trofei: medaglia comune + glifo del gruppo + 1..3 anelli di rango (indice nel gruppo) ---- */
  var TG = { conoscenza: 'book', precisione: 'target', campagna: 'flag', specializzazioni: 'orbit', combo: 'flame', prove: 'hex', duelli: 'duello', esplorazione: 'compass' };
  function trophy(group, idx, state, px) {
    var g = TG[group] || 'star', tier = 1 + Math.min(2, (idx | 0) % 3), earned = state === 'on', na = state === 'na';
    var tone = earned ? 'var(--qv-gold)' : 'var(--qv-mute)', fill = earned ? 'var(--qv-s2)' : 'var(--qv-s1)';
    var rings = '<circle cx="32" cy="30" r="22" fill="' + fill + '" stroke="' + tone + '" stroke-width="2.4"/>';
    if (tier >= 2) rings += '<circle cx="32" cy="30" r="17.5" fill="none" stroke="' + tone + '" stroke-width="1" stroke-opacity=".7"/>';
    if (tier >= 3) rings += '<circle cx="32" cy="30" r="26" fill="none" stroke="' + tone + '" stroke-width="1" stroke-dasharray="2 3" stroke-opacity=".8"/>';
    var rib = '<path d="M22 49l-5 13 8-3 4 6 3-14zM42 49l5 13-8-3-4 6-3-14z" fill="' + (earned ? 'var(--qv-amb)' : 'var(--qv-s2)') + '" stroke="' + tone + '" stroke-width="1.6" stroke-linejoin="round"' + (earned ? '' : ' stroke-opacity=".7"') + '/>';
    var glyph = '<g transform="translate(20 18) scale(1)" color="' + tone + '"><path d="' + P[g] + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></g>';
    return svg('<g' + (na ? ' opacity=".5"' : '') + '>' + rib + rings + glyph + '</g>', px || 44, '0 0 64 72', 'qv-trophy ' + (earned ? 'on' : 'off'));
  }
  /* ---- copertine dei 9 mondi reali (id mondo → composizione originale; colore = categoria del mondo) ---- */
  var WORLD_ART = {
    w01: function (c) { return '<circle cx="80" cy="50" r="30" fill="none" stroke="' + c + '" stroke-width="2"/><circle cx="80" cy="50" r="18" fill="none" stroke="' + c + '" stroke-opacity=".5"/><path d="M80 14l-6 22 10 4-8 20 12 6-6 22" fill="none" stroke="var(--qv-amb)" stroke-width="2.4" stroke-linejoin="round"/>'; },
    w02: function (c) { return '<rect x="26" y="16" width="50" height="38" rx="3" fill="none" stroke="' + c + '" stroke-width="2"/><rect x="82" y="16" width="52" height="24" rx="3" fill="none" stroke="' + c + '" stroke-width="2"/><rect x="82" y="46" width="52" height="38" rx="3" fill="none" stroke="' + c + '" stroke-opacity=".6" stroke-width="2"/><rect x="26" y="60" width="50" height="24" rx="3" fill="none" stroke="' + c + '" stroke-opacity=".6" stroke-width="2"/><path d="M34 44l12-16 10 12 8-8" fill="none" stroke="var(--qv-amb)" stroke-width="2.2" stroke-linecap="round"/>'; },
    w03: function (c) { var o = '', i, a; for (i = 0; i < 8; i++) { a = i * Math.PI / 4; o += '<path d="M80 50L' + (80 + 46 * Math.cos(a)).toFixed(1) + ' ' + (50 + 46 * Math.sin(a)).toFixed(1) + '" stroke="' + c + '" stroke-opacity=".7"/>'; } return '<g fill="none" stroke-width="1.6">' + o + '<circle cx="80" cy="50" r="14" stroke="' + c + '"/><circle cx="80" cy="50" r="28" stroke="' + c + '" stroke-opacity=".6"/><circle cx="80" cy="50" r="42" stroke="' + c + '" stroke-opacity=".4"/></g><circle cx="80" cy="50" r="4" fill="var(--qv-amb)"/>'; },
    w04: function (c) { return '<path d="M52 18l56 64M108 18L52 82" stroke="' + c + '" stroke-width="3.4" stroke-linecap="round"/><path d="M40 50a40 40 0 0180 0" fill="none" stroke="' + c + '" stroke-opacity=".5" stroke-width="2"/><circle cx="80" cy="50" r="5" fill="var(--qv-amb)"/>'; },
    w05: function (c) { return '<circle cx="80" cy="50" r="34" fill="none" stroke="' + c + '" stroke-width="2.2"/><path d="M80 22l8 22h-16zM66 74l14-34 14 34M70 62h20" fill="none" stroke="var(--qv-amb)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>'; },
    w06: function (c) { return '<g fill="none" stroke="' + c + '" stroke-width="2"><circle cx="64" cy="50" r="26"/><circle cx="96" cy="50" r="26" stroke-opacity=".7"/><ellipse cx="80" cy="50" rx="12" ry="26" stroke="var(--qv-amb)"/></g>'; },
    w07: function (c) { return '<g fill="none" stroke="' + c + '" stroke-width="2"><rect x="34" y="22" width="56" height="52" rx="4"/><rect x="58" y="14" width="56" height="52" rx="4" stroke-opacity=".6"/><rect x="82" y="30" width="46" height="46" rx="4" stroke="var(--qv-amb)" stroke-opacity=".9"/></g>'; },
    w08: function (c) { return '<path d="M28 70c14-40 30-40 40-8s26 28 40-8" fill="none" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/><path d="M70 32l24 14-24 14z" fill="none" stroke="var(--qv-amb)" stroke-width="2.4" stroke-linejoin="round"/><circle cx="34" cy="26" r="4" fill="' + c + '" fill-opacity=".7"/><circle cx="130" cy="74" r="5" fill="' + c + '" fill-opacity=".5"/>'; },
    w09: function (c) { return dots(8, 3.4, 34, c).replace(/cx="(\d+(?:\.\d+)?)"/g, function (m, v) { return 'cx="' + (+v + 30) + '"'; }) + '<path d="M70 28h20M70 72h20M72 28c0 14 16 14 16 22s-16 8-16 22M88 28c0 14-16 14-16 22s16 8 16 22" fill="none" stroke="var(--qv-amb)" stroke-width="2.2" stroke-linejoin="round"/>'; }
  };
  function coverBase(wid, cat, color, state) {
    var c = color || 'var(--qv-gold)', art = (WORLD_ART[wid] || WORLD_ART.w09)(c), lock = state === 'lock';
    var bg = '<defs><linearGradient id="qvg-' + wid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c + '" stop-opacity=".26"/><stop offset="1" stop-color="var(--qv-s1)" stop-opacity="1"/></linearGradient></defs><rect x="-80" width="320" height="100" fill="url(#qvg-' + wid + ')"/>';
    var sv = svg(bg + '<g' + (lock ? ' opacity=".4"' : '') + '>' + art + '</g>', 160, '-80 0 320 100', 'qv-cover' + (lock ? ' lock' : ''));
    sv.setAttribute('preserveAspectRatio', 'xMidYMid slice'); sv.removeAttribute('width'); sv.removeAttribute('height'); return sv;
  }
  /* Final Device Polish: se `ui-art.js` è presente, emblemi e copertine ricchi; altrimenti le versioni semplici di Q7 (ripiego) */
  function grade(n, px, state) { var A = root.tvaQuizArt; try { if (A && A.grade) return A.grade(n, px, state); } catch (e) { } return gradeBase(n, px, state); }
  function cover(wid, cat, color, state) { var A = root.tvaQuizArt; try { if (A && A.cover) return A.cover(wid, color, state); } catch (e) { } return coverBase(wid, cat, color, state); }
  root.tvaQuizIcons = { ic: ic, grade: grade, trophy: trophy, cover: cover, NAMES: NAMES, PATHS: P, TG: TG, WORLDS: Object.keys(WORLD_ART) };
})(window);
