/* TVA FX G1.9 — effetti visivi ORIGINALI per tipo di danno e abilità. Solo DOM/SVG creati da codice (nessun innerHTML), nessuna immagine esterna.
   API: TvaFx.make(tag, kind, big) -> { el, ms }   tag: fisico|tuono|magia|tecnologia|magnetismo|cosmico|abisso   kind: hit|cast|heal|shield|status|miss
   Gli stili stanno in immersione.css (solo transform/opacity). Con prefers-reduced-motion le animazioni si riducono a un lampo statico. */
(function (W) {
'use strict';
const NS = 'http://www.w3.org/2000/svg';
const sv = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
const dv = (c, st) => { const e = document.createElement('div'); e.className = c; if (st) for (const k in st) e.style.setProperty(k, st[k]); return e; };
const TAGS = ['fisico', 'tuono', 'magia', 'tecnologia', 'magnetismo', 'cosmico', 'abisso'];
const MS = { fisico: 760, tuono: 700, magia: 1000, tecnologia: 900, magnetismo: 950, cosmico: 1050, abisso: 1100 };
function svgBox(cls) { const s = sv('svg', { viewBox: '0 0 100 100', class: cls, 'aria-hidden': 'true', focusable: 'false' }); return s; }
const FX = {
  fisico(r, big) {
    for (let i = 0; i < (big ? 4 : 3); i++) r.append(dv('sl', { '--i': i, '--r': (-28 + i * 24) + 'deg' }));
    r.append(dv('sw'));
    for (let i = 0; i < (big ? 12 : 8); i++) r.append(dv('sp', { '--a': (i * (360 / (big ? 12 : 8)) + 11) + 'deg', '--d': (30 + (i % 3) * 14) + '%' }));
  },
  tuono(r, big) {
    r.append(dv('fl'));
    const s = svgBox('bolt'); r.append(s);
    const main = 'M58 0 L44 30 L56 32 L38 62 L50 64 L34 100'; const br = ['M44 30 L28 44 L34 50', 'M50 64 L68 74 L62 84'];
    [main].concat(big ? br : [br[0]]).forEach((d, i) => { sv('path', { d, class: 'b' + (i ? ' br' : ''), pathLength: 100 }, s); sv('path', { d, class: 'c' + (i ? ' br' : ''), pathLength: 100 }, s); });
    for (let i = 0; i < 6; i++) r.append(dv('sp', { '--a': (i * 60 + 20) + 'deg', '--d': '38%' }));
  },
  magia(r, big) {
    const s = svgBox('rune'); r.append(s);
    sv('circle', { cx: 50, cy: 50, r: 42, class: 'ring' }, s); sv('circle', { cx: 50, cy: 50, r: 33, class: 'ring2' }, s);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; sv('line', { x1: 50 + Math.cos(a) * 42, y1: 50 + Math.sin(a) * 42, x2: 50 + Math.cos(a) * 36, y2: 50 + Math.sin(a) * 36, class: 'tk' }, s); }
    sv('path', { d: 'M50 22 L58 44 L80 50 L58 56 L50 78 L42 56 L20 50 L42 44 Z', class: 'st' }, s);
    for (let i = 0; i < (big ? 12 : 8); i++) r.append(dv('mo', { '--x': (8 + (i * 83) % 84) + '%', '--dl': (i * 60) + 'ms' }));
  },
  tecnologia(r, big) {
    r.append(dv('gr')); r.append(dv('bm'));
    const s = svgBox('hex'); r.append(s);
    sv('path', { d: 'M50 6 L88 28 L88 72 L50 94 L12 72 L12 28 Z', class: 'h1' }, s); sv('path', { d: 'M50 22 L74 36 L74 64 L50 78 L26 64 L26 36 Z', class: 'h2' }, s);
    if (big) { r.append(dv('bm b2')); }
  },
  magnetismo(r, big) {
    const s = svgBox('arcs'); r.append(s);
    for (let i = 0; i < (big ? 4 : 3); i++) sv('path', { d: 'M12 50 A38 38 0 0 1 88 50', class: 'ar', style: '--i:' + i + ';transform-origin:50px 50px;transform:rotate(' + (i * 70) + 'deg)' }, s);
    for (let i = 0; i < 10; i++) r.append(dv('fi', { '--a': (i * 36) + 'deg', '--dl': (i * 40) + 'ms' }));
    r.append(dv('core'));
  },
  cosmico(r, big) {
    r.append(dv('rays')); r.append(dv('halo'));
    for (let i = 0; i < (big ? 7 : 5); i++) { const s = svgBox('gl'); s.style.setProperty('--x', (14 + (i * 67) % 72) + '%'); s.style.setProperty('--y', (12 + (i * 41) % 70) + '%'); s.style.setProperty('--dl', (i * 90) + 'ms'); sv('path', { d: 'M50 4 L58 42 L96 50 L58 58 L50 96 L42 58 L4 50 L42 42 Z' }, s); r.append(s); }
  },
  abisso(r, big) {
    r.append(dv('vx')); r.append(dv('vx v2'));
    for (let i = 0; i < (big ? 6 : 4); i++) r.append(dv('sm', { '--x': (14 + (i * 79) % 70) + '%', '--dl': (i * 110) + 'ms' }));
  }
};
const KINDS = {
  heal(r) { for (let i = 0; i < 6; i++) { const s = svgBox('plus'); s.style.setProperty('--x', (14 + (i * 71) % 70) + '%'); s.style.setProperty('--dl', (i * 90) + 'ms'); sv('path', { d: 'M40 8h20v32h32v20H60v32H40V60H8V40h32z' }, s); r.append(s); } r.append(dv('hl')); },
  shield(r) { const s = svgBox('dome'); r.append(s); sv('path', { d: 'M50 6 L88 28 L88 72 L50 94 L12 72 L12 28 Z', class: 'd1' }, s); sv('path', { d: 'M50 6 L50 94 M12 28 L88 72 M88 28 L12 72', class: 'd2' }, s); r.append(dv('sw')); },
  status(r) { for (let i = 0; i < 3; i++) r.append(dv('sw', { '--i': i })); const s = svgBox('swirl'); r.append(s); sv('path', { d: 'M50 50 m0 -6 a6 6 0 1 1 -6 6 a14 14 0 1 1 14 14 a24 24 0 1 1 -24 -24', class: 'sw1' }, s); },
  miss(r) { for (let i = 0; i < 4; i++) r.append(dv('ghost', { '--i': i })); r.append(dv('whoosh')); }
};
function make(tag, kind, big) {
  const t = TAGS.includes(tag) ? tag : 'fisico', r = document.createElement('div'); let k = kind || 'hit';
  r.className = 'fxk fk-' + (k === 'hit' || k === 'cast' ? t : k) + (k === 'cast' ? ' cast' : '') + (big ? ' big' : ''); r.setAttribute('aria-hidden', 'true');
  if (k === 'hit' || k === 'cast') FX[t](r, !!big); else if (KINDS[k]) KINDS[k](r); else FX[t](r, !!big);
  return { el: r, ms: (k === 'hit' || k === 'cast' ? MS[t] : 900) * (big ? 1.25 : 1) };
}
W.TvaFx = { make, TAGS };
})(window);
