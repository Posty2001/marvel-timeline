/* Quiz Marvel — FE.3 «Cinematic Edition»: celebrazione dei risultati (solo presentazione).
   Aggancia tvaQuizUI.after in sola lettura del DOM: non scrive salvataggi, punteggi o ricompense e non rallenta timer o risposte. */
(function (W) {
'use strict';
const RM = () => !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.getAttribute('data-rm') === 'on';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
function result(app) {
  const hero = app.querySelector('.qv-res-hero'); if (!hero || hero.dataset.f3) return;
  const win = !!hero.querySelector('.medalbox.win'), lose = !!hero.querySelector('.medalbox.lose');
  hero.dataset.f3 = win ? 'win' : lose ? 'lose' : 'neutral';
  const rec = hero.querySelector('#records'); const hasRec = !!(rec && rec.textContent.trim() && /record|migliore/i.test(rec.textContent)); const isRec = !!(rec && /record/i.test(rec.textContent));
  if (hasRec) { const b = el('div', 'f3q-rec', isRec ? '★ NUOVO RECORD' : '★ NUOVO TRAGUARDO'); b.setAttribute('role', 'status'); const head = hero.querySelector('.rhead'); if (head && head.parentNode) head.parentNode.insertBefore(b, head.nextSibling); }
  if ((win || hasRec) && !RM()) {
    const bs = el('div', 'f3q-burst'); bs.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, d = 70 + (i % 4) * 28, s = el('i'); s.style.setProperty('--x', Math.round(Math.cos(a) * d) + 'px'); s.style.setProperty('--y', Math.round(Math.sin(a) * d * 0.8) + 'px'); s.style.setProperty('--r', (i * 40) + 'deg'); s.style.setProperty('--d', (i % 6) * 0.03 + 's'); bs.append(s); }
    hero.append(bs); setTimeout(() => bs.remove(), 1800);
  }
}
function hook() {
  const U = W.tvaQuizUI; if (!U || U.__f3 || typeof U.after !== 'function') return false; U.__f3 = 1; const orig = U.after;
  U.after = function (screen, app) { const r = orig.apply(this, arguments); try { if (screen === 'result' && app) result(app); } catch (e) { /* senza celebrazione */ } return r; };
  return true;
}
if (!hook()) document.addEventListener('DOMContentLoaded', hook);
})(window);
