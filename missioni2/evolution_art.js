/* TVA Archives — Evolution 2.0 (M3): EMBLEMI ORIGINALI delle quattro specializzazioni, del sigillo e di Variante Prima (SVG procedurali costanti; nessun dato utente, nessun logo protetto).
   Cronista = clessidra in corona di tacche · Cartografo = rosa dei venti con nodi · Analista = cubo con stella · Agente = mirino in cornice. Variante Prima = anello a quattro archi (i colori delle specializzazioni) con rombo.
   `svg(id, {size, got, glow})`: got=false → versione «da ottenere» (tratto tenue, tratteggiato). Solo transform/opacity nelle animazioni (CSS). */
(function (W) {
  'use strict';
  if (W.tvaEvoArt) return;
  var COL = { cronista: '#E3C79B', cartografo: '#4fd0ff', analista: '#b48ae0', agente: '#ff5c5f', variante: '#E3C79B' };
  function tick(n, r1, r2, c, w) { var s = ''; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, big = i % 5 === 0, ra = big ? r2 - 3 : r2; s += '<line x1="' + (50 + r1 * Math.cos(a)).toFixed(1) + '" y1="' + (50 + r1 * Math.sin(a)).toFixed(1) + '" x2="' + (50 + ra * Math.cos(a)).toFixed(1) + '" y2="' + (50 + ra * Math.sin(a)).toFixed(1) + '" stroke="' + c + '" stroke-width="' + (big ? w * 1.4 : w) + '" stroke-linecap="round"/>'; } return s; }
  function arc(r, a0, a1, c, w) { var x0 = 50 + r * Math.cos(a0), y0 = 50 + r * Math.sin(a0), x1 = 50 + r * Math.cos(a1), y1 = 50 + r * Math.sin(a1); return '<path d="M' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ' A' + r + ' ' + r + ' 0 0 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/>'; }
  function body(id, c, got) {
    var d = got ? '' : ' stroke-dasharray="2 4"';
    if (id === 'cronista') return tick(60, 44, 48, c, 1.1) + '<path d="M34 28H66M34 72H66M37 28C37 44 63 44 63 28M37 72C37 56 63 56 63 72" fill="none" stroke="' + c + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' + (got ? '<path d="M43 69C46 61 54 61 57 69Z" fill="' + c + '" opacity=".85"/><path d="M50 47V57" stroke="' + c + '" stroke-width="1.6" stroke-linecap="round"/>' : '');
    if (id === 'cartografo') return '<circle cx="50" cy="50" r="46" fill="none" stroke="' + c + '" stroke-width="1.8"' + (got ? ' stroke-dasharray="1.5 4.5" stroke-linecap="round"' : d) + '/><path d="M50 12L57 43L88 50L57 57L50 88L43 57L12 50L43 43Z" fill="none" stroke="' + c + '" stroke-width="3" stroke-linejoin="round"/><path d="M27 27L42 42M73 27L58 42M27 73L42 58M73 73L58 58" stroke="' + c + '" stroke-width="1.6" stroke-linecap="round"/><circle cx="50" cy="50" r="3.6" fill="' + c + '"/>' + (got ? '<circle cx="25" cy="25" r="2.4" fill="' + c + '"/><circle cx="75" cy="25" r="2.4" fill="' + c + '"/><circle cx="75" cy="75" r="2.4" fill="' + c + '"/>' : '');
    if (id === 'analista') return '<circle cx="50" cy="50" r="46" fill="none" stroke="' + c + '" stroke-width="1.6" stroke-dasharray="1.5 4.5" stroke-linecap="round"/><path d="M50 24L72 36V62L50 74L28 62V36Z" fill="none" stroke="' + c + '" stroke-width="3" stroke-linejoin="round"' + (got ? '' : d) + '/><path d="M28 36L50 48L72 36M50 48V74" fill="none" stroke="' + c + '" stroke-width="2.2" stroke-linejoin="round"/>' + (got ? '<path d="M72 20l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="' + c + '"/>' : '');
    if (id === 'agente') return '<circle cx="50" cy="50" r="46" fill="none" stroke="' + c + '" stroke-width="1.6" stroke-dasharray="1.5 4.5" stroke-linecap="round"/><path d="M22 36V24H34M66 24H78V36M78 64V76H66M34 76H22V64" fill="none" stroke="' + c + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="50" r="15" fill="none" stroke="' + c + '" stroke-width="2.4"' + (got ? '' : d) + '/><path d="M50 28V38M50 62V72M28 50H38M62 50H72" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/><circle cx="50" cy="50" r="3" fill="' + c + '"/>';
    /* variante: quattro archi (oro, ciano, viola, rosso) + rombo centrale */
    var P = Math.PI, o = '', cs = [COL.cronista, COL.cartografo, COL.analista, COL.agente];
    for (var i = 0; i < 4; i++) { var a0 = -P / 2 + i * P / 2 + .12, a1 = -P / 2 + (i + 1) * P / 2 - .12; o += arc(32, a0, a1, got ? cs[i] : '#5a4d38', 9); }
    o += '<circle cx="50" cy="50" r="46" fill="none" stroke="' + (got ? '#E3C79B' : '#5a4d38') + '" stroke-width="1.4" stroke-dasharray="1.5 4.5" stroke-linecap="round" opacity=".8"/>';
    o += '<path d="M50 36L62 50L50 64L38 50Z" fill="' + (got ? '#E3C79B' : 'none') + '" stroke="' + (got ? '#f6dc9c' : '#5a4d38') + '" stroke-width="2" stroke-linejoin="round"/>';
    return o;
  }
  function svg(id, o) {
    o = o || {}; var got = o.got !== false, c = got ? (COL[id] || '#E3C79B') : '#7a6d56', sz = o.size || 64;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="' + sz + '" height="' + sz + '" class="ev-emb' + (got ? ' got' : ' off') + (o.glow ? ' glow' : '') + '" style="--ec:' + (COL[id] || '#E3C79B') + '" role="img" aria-hidden="true" focusable="false">' + (got && o.glow ? '<circle cx="50" cy="50" r="38" fill="' + c + '" opacity=".08"/>' : '') + body(id, c, got) + '</svg>';
    try { var d = new DOMParser().parseFromString(s, 'image/svg+xml'); return W.document.importNode(d.documentElement, true); } catch (e) { return W.document.createElement('span'); }
  }
  W.tvaEvoArt = { svg: svg, COL: COL };
})(window);
