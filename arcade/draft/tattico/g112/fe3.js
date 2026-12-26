/* TVA Secret Wars Draft — FE.3 «Cinematic Edition»: livello di presentazione additivo.
   Legge soltanto il DOM e i dati pubblici (TvaG112.REC, TvaCombat12.costOf); non scrive salvataggi, RNG, stato di gioco o archivi.
   Tutto ciò che fa è decorare (classi, nodi di sola grafica) e rispondere agli eventi già mostrati dalla regia. */
(function (W) {
'use strict';
const RM = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
const TIER = { D: 1, C: 2, B: 3, A: 4, S: 5, 'S+': 6 };
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
let n = 0, raf = 0;
function rec(id) { try { return W.TvaG112 && W.TvaG112.REC && W.TvaG112.REC()[id]; } catch (e) { return null; } }
function cost(r) { try { return W.TvaCombat12.costOf(r); } catch (e) { return 0; } }
/* ---- carte del reclutamento ---- */
function decorate(b) {
  if (b.dataset.f3) return; const id = b.dataset.id, r = rec(id); if (!r) return; b.dataset.f3 = '1';
  const t = TIER[r.cls] || r.tier || 1; b.classList.add('f3c', 'k' + t); if (!RM) { b.classList.add('f3-new'); b.style.setProperty('--n', String(n++ % 8)); }
  const th = b.querySelector('.th'), nm = b.querySelector(':scope > b'), sm = b.querySelector(':scope > small:not(.drw)');
  const inf = el('div', 'f3-in'); if (nm) inf.append(nm); if (sm) { const pips = el('span', 'f3-pips'); const c = cost(r); pips.setAttribute('aria-hidden', 'true'); for (let i = 0; i < Math.min(8, c); i++) pips.append(el('i')); sm.append(pips); inf.append(sm); }
  const cl = el('span', 'f3-cls', r.cls); cl.setAttribute('aria-hidden', 'true'); const pw = el('span', 'f3-pw', String(r.power)); pw.setAttribute('aria-hidden', 'true'); pw.title = 'Valore'; 
  if (th) b.insertBefore(th, b.firstChild); b.append(inf, cl, pw); const w = b.querySelector('.drw'); if (w) b.append(w);
  b.setAttribute('aria-label', (nm ? nm.textContent : id) + ', classe ' + r.cls + ', valore ' + r.power + (sm ? ', ' + sm.textContent : ''));
}
function scan() { raf = 0; document.querySelectorAll('#market .dro:not([data-f3])').forEach(decorate); soundBtn(); finaleSound(); }
function schedule() { if (!raf) raf = requestAnimationFrame(scan); }
/* ---- reazione dell'arena agli effetti (stessi eventi del motore già resi da TvaFx) ---- */
const TAGC = { fisico: '#ecd2a2', tuono: '#ffe27a', magia: '#d98aa0', tecnologia: '#9fd3e8', magnetismo: '#c4c7ce', cosmico: '#e0bb6c', abisso: '#a8324a' };
function wrapFx() {
  const F = W.TvaFx; if (!F || F.__f3) return; const mk = F.make; F.__f3 = 1;
  F.make = function (tag, kind, big) {
    const o = mk.apply(this, arguments);
    try { if (!RM && (kind === 'hit' || kind === 'cast') && tag) { const ar = document.getElementById('ar'); if (ar) { const f = el('div', 'f3-flash' + (big ? ' big' : '')); f.style.setProperty('--c', TAGC[tag] || '#ecd2a2'); ar.append(f); setTimeout(() => f.remove(), 700); if (big) { ar.classList.remove('f3-punch'); void ar.offsetWidth; ar.classList.add('f3-punch'); setTimeout(() => ar.classList.remove('f3-punch'), 320); } } } } catch (e) { /* senza reazione */ }
    return o;
  };
}
/* ---- suoni: persistenza della scelta, controllo nel menu, suoni di selezione/esito ---- */
const SK = 'tva-fe3-audio-v1';
function pref() { try { return localStorage.getItem(SK) === '1'; } catch (e) { return false; } }
function savePref(v) { try { localStorage.setItem(SK, v ? '1' : '0'); } catch (e) { /* ignorato */ } }
function soundBtn() {
  const C = W.TvaCine; if (!C) return;
  const hero = document.querySelector('.hero'); if (hero && !hero.querySelector('.f3-snd')) {
    const b = el('button', 'f3-snd'); b.type = 'button'; const paint = () => { b.setAttribute('aria-pressed', String(!!C.sound.on)); b.textContent = C.sound.on ? 'Suoni attivi' : 'Suoni spenti'; };
    b.addEventListener('click', () => { C.setSound(!C.sound.on); savePref(C.sound.on); paint(); }); paint(); hero.append(b);
  }
  const bs = document.querySelector('.hd .ic.snd'); if (bs && !bs.dataset.f3) { bs.dataset.f3 = '1'; bs.addEventListener('click', () => savePref(C.sound.on)); }
}
let finSeen = false;
function finaleSound() {
  const C = W.TvaCine; const fin = document.querySelector('.fin'); if (!fin) { finSeen = false; return; } if (finSeen || !C) return; finSeen = true;
  C.play(fin.classList.contains('fwin') ? 'win' : fin.classList.contains('flose') ? 'lose' : 'shield');
}
function init() {
  wrapFx();
  if (W.TvaCine && pref()) W.TvaCine.sound.on = true; /* solo il flag: l'AudioContext nasce al primo gesto (nessun autoplay) */
  document.addEventListener('click', (ev) => { const b = ev.target.closest && ev.target.closest('.dro:not(:disabled)'); if (b && W.TvaCine) W.TvaCine.play('select'); }, true);
  document.addEventListener('visibilitychange', () => { const C = W.TvaCine; if (C && C.pause) C.pause(document.hidden); });
  const app = document.getElementById('app'); if (app) new MutationObserver(schedule).observe(app, { childList: true, subtree: true }); schedule();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
W.TvaFe3 = { v: '1.0', decorate };
})(window);
