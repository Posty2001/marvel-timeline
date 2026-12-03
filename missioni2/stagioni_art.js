/* TVA Archives — Stagioni (M4): grafica originale in SVG procedurale (nessun dato utente, nessun logo protetto). Palette dell'app: ambra #F59A23 e oro #E3C79B su nero #0b0a08.
   `seal(tipo,{size,got,next})`: medaglia di sigillo di Stagione con il simbolo dell'origine (rapporto, ordine, sostitutiva, classica, capitolo, campagna).
   `ring({size,done,cur,got})`: anello dei dieci sigilli attorno al numero di Stagione (segmenti pieni = sigilli ottenuti). `crown`: medaglione di Stagione completata. Solo transform/opacity (CSS). */
(function (W) {
  'use strict';
  if (W.tvaStagArt) return;
  var uid = 0, P = Math.PI;
  function f1(n) { return Math.round(n * 10) / 10; }
  function wrap(vb, defs, body, sz, cls, ratio) {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" width="' + sz + '" height="' + Math.round(sz * (ratio || 1)) + '" class="' + cls + '" role="img" aria-hidden="true" focusable="false"><defs>' + defs + '</defs>' + body + '</svg>';
    try { var d = new DOMParser().parseFromString(s, 'image/svg+xml'); if (d.querySelector('parsererror')) return W.document.createElement('span'); return W.document.importNode(d.documentElement, true); } catch (e) { return W.document.createElement('span'); }
  }
  function lg(id, a, b, c) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset=".55" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></linearGradient>'; }
  var GL = {
    rap: '<circle cx="50" cy="50" r="9" fill="F"/><path d="M50 27V35M50 65V73M27 50H35M65 50H73M34 34l5.5 5.5M60.5 60.5L66 66M66 34l-5.5 5.5M39.5 60.5L34 66" stroke="F" stroke-width="3.4" stroke-linecap="round"/>',
    ord: '<path d="M34 26h24l8 8v40H34z" fill="none" stroke="F" stroke-width="3.6" stroke-linejoin="round"/><path d="M58 26v8h8M41 46h18M41 55h18" fill="none" stroke="F" stroke-width="3" stroke-linecap="round"/><circle cx="58" cy="64" r="6" fill="F"/>',
    sost: '<path d="M30 42h34l-8-9M70 58H36l8 9" fill="none" stroke="F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    cls: '<path d="M50 24l7.4 15 16.6 2.4-12 11.7 2.8 16.5L50 61.8 35.2 69.6 38 53.1 26 41.4 42.6 39z" fill="F"/>',
    cap: '<path d="M36 26h28v50L50 65 36 76z" fill="none" stroke="F" stroke-width="4" stroke-linejoin="round"/><path d="M44 38h12" stroke="F" stroke-width="3.4" stroke-linecap="round"/>',
    camp: '<path d="M32 74V28M32 30h34l-7 11 7 11H32" fill="none" stroke="F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  function seal(t, o) {
    o = o || {}; var got = o.got !== false && !o.empty, u = 'sg' + (++uid), c = got ? ['#fff0c2', '#F59A23', '#6b3b06'] : ['#4a4234', '#2b251b', '#17130d'], F = got ? '#1d1204' : '#6b5f4a', d = lg(u, c[0], c[1], c[2]), b = '';
    var pts = []; for (var i = 0; i < 20; i++) { var r = i % 2 ? 41 : 47, a = -P / 2 + i * P / 10; pts.push(f1(50 + r * Math.cos(a)) + ',' + f1(50 + r * Math.sin(a))); }
    b += '<polygon points="' + pts.join(' ') + '" fill="url(#' + u + ')" stroke="' + (got ? '#3b2204' : '#0f0c08') + '" stroke-width=".8" stroke-linejoin="round"/>';
    b += '<circle cx="50" cy="50" r="34" fill="' + (got ? '#f6c66a' : '#1d1810') + '" stroke="' + (got ? '#fff0c2' : '#4a4234') + '" stroke-width="1.2"/>';
    if (got) b += '<circle cx="50" cy="50" r="30.5" fill="none" stroke="#7b4709" stroke-width=".8" stroke-dasharray="1.2 2.4"/><path d="M26 34A28 28 0 0 1 50 21" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".45"/>';
    b += (GL[t] || GL.rap).replace(/F"/g, F + '"').replace(/fill="F"/g, 'fill="' + F + '"');
    if (o.next) b += '<circle cx="50" cy="50" r="46" fill="none" stroke="#F59A23" stroke-width="2" stroke-dasharray="5 5" class="sg-next"/>';
    return wrap('0 0 100 100', d, b, o.size || 48, 'sg-seal' + (got ? ' got' : ' off'));
  }
  function arc(r, a0, a1) { return 'M' + f1(60 + r * Math.cos(a0)) + ' ' + f1(60 + r * Math.sin(a0)) + 'A' + r + ' ' + r + ' 0 0 1 ' + f1(60 + r * Math.cos(a1)) + ' ' + f1(60 + r * Math.sin(a1)); }
  function ring(o) {
    o = o || {}; var cur = Math.max(0, Math.min(10, o.cur | 0)), got = !!o.got, u = 'sg' + (++uid), d = lg(u, '#fff0c2', '#F59A23', '#6b3b06') + '<radialGradient id="' + u + 'c" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#2a1d0c"/><stop offset="1" stop-color="#0b0906"/></radialGradient>', b = '';
    b += '<circle cx="60" cy="60" r="57" fill="none" stroke="#E3C79B" stroke-width=".7" opacity=".35"/>';
    for (var i = 0; i < 10; i++) {
      var a0 = -P / 2 + i * P / 5 + .09, a1 = -P / 2 + (i + 1) * P / 5 - .09, on = i < cur || got;
      b += '<path d="' + arc(50, a0, a1) + '" fill="none" stroke="' + (on ? 'url(#' + u + ')' : '#3a3022') + '" stroke-width="7.5" stroke-linecap="round" class="' + (on ? 'sg-seg on' : 'sg-seg') + '" style="--i:' + i + '"/>';
      if (!on && i === cur) b += '<path d="' + arc(50, a0, a1) + '" fill="none" stroke="#F59A23" stroke-width="2" stroke-dasharray="3 4" class="sg-next"/>';
    }
    b += '<circle cx="60" cy="60" r="38" fill="url(#' + u + 'c)" stroke="#E3C79B" stroke-width="1"/><circle cx="60" cy="60" r="34.5" fill="none" stroke="#E3C79B" stroke-width=".6" stroke-dasharray="1 3" opacity=".7"/>';
    for (var k = 0; k < 40; k++) { var a = k * P / 20, big = k % 4 === 0; b += '<line x1="' + f1(60 + 40.5 * Math.cos(a)) + '" y1="' + f1(60 + 40.5 * Math.sin(a)) + '" x2="' + f1(60 + (big ? 44.5 : 43) * Math.cos(a)) + '" y2="' + f1(60 + (big ? 44.5 : 43) * Math.sin(a)) + '" stroke="#E3C79B" stroke-width=".8" opacity=".5"/>'; }
    if (got) b += '<circle cx="60" cy="60" r="40" fill="none" stroke="#fff0c2" stroke-width="1.4" class="sg-glow"/>';
    return wrap('0 0 120 120', d, b, o.size || 160, 'sg-ring' + (got ? ' got' : ''));
  }
  W.tvaStagArt = { seal: seal, ring: ring };
})(window);
