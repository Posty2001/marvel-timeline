/* TVA Secret Wars Draft — G1.13b «Cinematic»: sfondi di scenario animati, sequenze VS / Suprema / K.O. e suoni sintetici OPZIONALI.
 * SOLO presentazione: nessuna regola, nessun salvataggio. Tutto originale (DOM/SVG/WebAudio creati da codice, nessuna immagine o audio esterno, nessun innerHTML).
 * Le animazioni usano soltanto transform/opacity; con prefers-reduced-motion restano fotogrammi statici brevi. I suoni sono spenti di default e partono solo dopo un gesto dell'utente. */
(function (W) {
'use strict';
const NS = 'http://www.w3.org/2000/svg';
const sv = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
const dv = (c, x, st) => { const e = document.createElement('div'); if (c) e.className = c; if (x != null) e.textContent = x; if (st) for (const k in st) e.style.setProperty(k, st[k]); return e; };
const clsK = (c) => 'k' + String(c || 'D').replace('+', 'p');
/* ---------- sfondi: strati animati sopra lo sfondo statico, per scenario ---------- */
function layers(scn) {
  const w = dv('cinel cs-' + scn); w.setAttribute('aria-hidden', 'true');
  const s = sv('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'xMidYMid slice' }, w);
  if (scn === 'asgard') {
    /* Bifröst: tre archi luminosi che pulsano, guglie dorate in lento parallasse, scintille che salgono */
    ['#ecd2a2', '#c9923a', '#a8324a'].forEach((c, i) => sv('path', { d: 'M-8 ' + (78 - i * 3) + ' Q50 ' + (10 + i * 5) + ' 108 ' + (78 - i * 3), fill: 'none', stroke: c, 'stroke-width': 1.1 - i * 0.2, class: 'bif', style: '--i:' + i }, s));
    const g1 = sv('g', { class: 'par p1' }, s), g2 = sv('g', { class: 'par p2' }, s);
    for (let i = 0; i < 7; i++) sv('path', { d: 'M' + (i * 17 - 6) + ' 100 V' + (70 - (i * 5) % 14) + ' L' + (i * 17 + 2) + ' ' + (58 - (i * 7) % 12) + ' L' + (i * 17 + 10) + ' ' + (70 - (i * 5) % 14) + ' V100 Z', fill: '#1a1109', stroke: '#ddbb82', 'stroke-width': 0.25, opacity: 0.8 }, i % 2 ? g1 : g2);
    for (let i = 0; i < 14; i++) sv('circle', { cx: (i * 31) % 100, cy: 100, r: 0.45, fill: '#ecd2a2', class: 'ember', style: '--x:' + ((i * 7) % 12 - 6) + 'px;--dl:' + (i * 0.35) + 's;--d:' + (4 + i % 4) + 's' }, s);
  } else if (scn === 'wakanda') {
    /* rete di vibranio: esagoni che si accendono a onda, anelli di energia dal centro, polvere dorata */
    for (let r = 0; r < 7; r++) for (let c = 0; c < 9; c++) { const x = c * 13 + (r % 2) * 6.5, y = r * 14.5; sv('polygon', { points: [0, 1, 2, 3, 4, 5].map((k) => (x + 5 * Math.cos(k * Math.PI / 3)).toFixed(1) + ',' + (y + 5 * Math.sin(k * Math.PI / 3)).toFixed(1)).join(' '), fill: 'none', stroke: '#6fa27b', 'stroke-width': 0.22, class: 'hx', style: '--dl:' + (((r + c) % 9) * 0.28) + 's' }, s); }
    for (let i = 0; i < 3; i++) sv('circle', { cx: 50, cy: 52, r: 8, fill: 'none', stroke: '#ddbb82', 'stroke-width': 0.35, class: 'wring', style: '--dl:' + (i * 1.4) + 's' }, s);
    for (let i = 0; i < 16; i++) sv('circle', { cx: (i * 43) % 100, cy: 100, r: 0.4, fill: '#ddbb82', class: 'ember', style: '--x:' + ((i * 5) % 10 - 5) + 'px;--dl:' + (i * 0.3) + 's;--d:' + (5 + i % 3) + 's' }, s);
  } else if (scn === 'quantum') {
    /* Regno quantico: anelli temporali che ruotano in versi opposti, nastri di tempo che scorrono, punti che pulsano */
    const a = sv('g', { class: 'spin s1' }, s), b = sv('g', { class: 'spin s2' }, s);
    for (let i = 1; i < 6; i++) sv('circle', { cx: 50, cy: 50, r: i * 9, fill: 'none', stroke: i % 2 ? '#d98aa0' : '#ecd2a2', 'stroke-width': 0.3, 'stroke-dasharray': (i * 2) + ' ' + (3 + i), opacity: 0.7 }, i % 2 ? a : b);
    for (let i = 0; i < 4; i++) sv('path', { d: 'M-10 ' + (20 + i * 20) + ' C25 ' + (4 + i * 20) + ' 75 ' + (36 + i * 20) + ' 110 ' + (20 + i * 20), fill: 'none', stroke: '#ecd2a2', 'stroke-width': 0.3, 'stroke-dasharray': '6 10', class: 'ribbon', style: '--i:' + i, opacity: 0.55 }, s);
    for (let i = 0; i < 22; i++) sv('circle', { cx: (i * 37) % 100, cy: (i * 53) % 100, r: 0.5, fill: '#ecd2a2', class: 'tw', style: '--dl:' + ((i % 7) * 0.4) + 's' }, s);
  } else {
    /* Battleworld: frammenti di mondi che fluttuano, crepe incandescenti che pulsano, braci */
    [[10, 22, 18], [62, 16, 26], [28, 60, 22], [74, 66, 18], [46, 38, 12]].forEach((p, i) => { const g = sv('g', { class: 'frag f' + (i % 3), style: '--dl:' + (i * 0.9) + 's' }, s); sv('path', { d: 'M' + p[0] + ' ' + p[1] + ' l' + p[2] + ' ' + (p[2] * 0.3) + ' l-' + (p[2] * 0.2) + ' ' + (p[2] * 0.5) + ' l-' + (p[2] * 0.7) + ' ' + (p[2] * 0.1) + ' Z', fill: '#1c0d0b', stroke: '#c9923a', 'stroke-width': 0.3 }, g); });
    for (let i = 0; i < 6; i++) sv('path', { d: 'M' + (8 + i * 16) + ' 100 l4 -14 l-3 -12 l5 -16', fill: 'none', stroke: '#d46a40', 'stroke-width': 0.45, class: 'crack', style: '--dl:' + (i * 0.5) + 's' }, s);
    for (let i = 0; i < 18; i++) sv('circle', { cx: (i * 29) % 100, cy: 100, r: 0.42, fill: '#e08a4a', class: 'ember', style: '--x:' + ((i * 9) % 14 - 7) + 'px;--dl:' + (i * 0.27) + 's;--d:' + (3.5 + i % 4) + 's' }, s);
  }
  return w;
}
/* ---------- suoni sintetici, spenti di default ---------- */
const SND = { on: false, ctx: null };
function ctx() { if (!SND.ctx) { try { const A = W.AudioContext || W.webkitAudioContext; if (A) SND.ctx = new A(); } catch (e) { SND.ctx = null; } } if (SND.ctx && SND.ctx.state === 'suspended') { try { SND.ctx.resume(); } catch (e) { /* ignorato */ } } return SND.ctx; }
function dest(c) { if (!c.__f3m) { try { const m = c.createGain(); m.gain.value = 0.7; const lim = c.createDynamicsCompressor(); m.connect(lim); lim.connect(c.destination); c.__f3m = m; } catch (e) { return c.destination; } } return c.__f3m; }
function tone(c, t0, f0, f1, dur, type, vol) { const o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t0); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g); g.connect(dest(c)); o.start(t0); o.stop(t0 + dur + 0.02); }
function noise(c, t0, dur, vol, hp) { const n = Math.max(1, Math.floor(c.sampleRate * dur)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 400; const g = c.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(dest(c)); s.start(t0); }
const SOUNDS = {
  hit(c, t, big) { noise(c, t, big ? 0.22 : 0.12, big ? 0.16 : 0.1, 700); tone(c, t, big ? 130 : 160, 55, big ? 0.28 : 0.16, 'triangle', big ? 0.2 : 0.13); },
  ult(c, t) { tone(c, t, 110, 440, 0.7, 'sawtooth', 0.07); tone(c, t + 0.05, 220, 880, 0.65, 'triangle', 0.08); noise(c, t + 0.55, 0.35, 0.14, 300); tone(c, t + 0.6, 90, 40, 0.5, 'sine', 0.22); },
  vs(c, t) { tone(c, t, 70, 110, 0.9, 'sawtooth', 0.05); tone(c, t + 0.7, 330, 330, 0.18, 'square', 0.04); },
  ko(c, t) { tone(c, t, 300, 45, 0.9, 'sawtooth', 0.09); noise(c, t, 0.4, 0.12, 200); },
  heal(c, t) { tone(c, t, 520, 520, 0.18, 'sine', 0.08); tone(c, t + 0.12, 780, 780, 0.28, 'sine', 0.08); },
  shield(c, t) { tone(c, t, 880, 660, 0.3, 'square', 0.04); tone(c, t, 1320, 990, 0.25, 'sine', 0.05); },
  miss(c, t) { noise(c, t, 0.14, 0.05, 2200); },
  win(c, t) { [392, 494, 587, 784].forEach((f, i) => tone(c, t + i * 0.12, f, f, 0.35, 'triangle', 0.09)); },
  select(c, t) { tone(c, t, 660, 990, 0.12, 'triangle', 0.06); tone(c, t + 0.05, 990, 1320, 0.1, 'sine', 0.04); },
  lose(c, t) { [392, 330, 262].forEach((f, i) => tone(c, t + i * 0.2, f, f * 0.98, 0.45, 'triangle', 0.08)); }
};
function play(kind, big) { if (!SND.on || (typeof document !== 'undefined' && document.hidden)) return; const now = Date.now(); SND.t = (SND.t || []).filter((x) => now - x < 450); if (SND.t.length >= 6) return; SND.t.push(now); const c = ctx(); if (!c || !SOUNDS[kind]) return; try { SOUNDS[kind](c, c.currentTime + 0.01, !!big); } catch (e) { /* ignorato */ } }
function pause(h) { const c = SND.ctx; if (!c) return; try { if (h) c.suspend(); else if (SND.on) c.resume(); } catch (e) { /* ignorato */ } }
function setSound(on) { SND.on = !!on; if (on) { const c = ctx(); if (c) { try { SOUNDS.shield(c, c.currentTime + 0.01); } catch (e) { /* ignorato */ } } } }
/* ---------- sequenze (presentazione): ritornano {el, ms} ---------- */
function portrait(url, cls) { const w = dv('cpt ' + cls); const im = document.createElement('img'); im.alt = ''; if (url) im.src = url; im.addEventListener('error', () => { im.remove(); w.classList.add('noimg'); }); w.append(im); return w; }
function vs(A, B, syn, o) {
  /* A, B: {name, cls, url}; syn: elenco di sinergie attive (testo) */
  const e = dv('cvs'); e.append(dv('cbar top'), dv('cbar bot'));
  const l = dv('cside l ' + clsK(A.cls)), r = dv('cside r ' + clsK(B.cls)); l.append(portrait(A.url, clsK(A.cls)), dv('cn', A.name), dv('cclass', 'Classe ' + A.cls)); r.append(portrait(B.url, clsK(B.cls)), dv('cn', B.name), dv('cclass', 'Classe ' + B.cls));
  const m = dv('cmid'); m.append(dv('cv', 'VS')); e.append(l, r, m);
  if (syn && syn.length) e.append(dv('csy', '✦ Sinergia: ' + syn.join(', ')));
  play('vs'); return { el: e, ms: o && o.rm ? 900 : 1900 };
}
function ult(side, who, move, tag, url, cls, o) {
  const e = dv('cult t-' + tag + (side === 0 ? ' mine' : ' foe')); e.append(dv('cstr a'), dv('cstr b'), dv('cstr c'));
  const p = portrait(url, clsK(cls)); const t = dv('ctx'); t.append(dv('cwho', (side === 0 ? '' : 'CPU · ') + who), dv('ctit', 'SUPREMA'), dv('cmv', move)); e.append(p, t);
  play('ult'); return { el: e, ms: o && o.rm ? 800 : 1700 };
}
function ko(side, name, o) { const e = dv('cko ' + (side === 0 ? 'mine' : 'foe')); e.append(dv('cflash')); e.append(dv('ckt', 'K.O.'), dv('cks', name)); play('ko'); return { el: e, ms: o && o.rm ? 700 : 1400 }; }
W.TvaCine = { layers, vs, ult, ko, play, setSound, pause, sound: SND };
})(window);
