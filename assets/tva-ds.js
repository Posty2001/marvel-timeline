/* TVA Design System — API runtime (Consegna A1 15/12/2026; B1 15/12/2026: tema unico con adattatori).
   Fonte autorevole del tema: `tva-ds-theme` = dark (predefinito) | light | auto. Preferenza locale per dispositivo (non entra in profilo/backup/sync).
   Migrazione in sola lettura al primo avvio: se `tva-ds-theme` manca si deriva dalle preferenze storiche (classica `marvel-skin-v2-dark`, poi Quiz `tva-quiz-theme`), senza mai cancellarle.
   Adattatori (scritture mirate, mai oltre il solo campo tema): classica (#darkModeToggle, classe marvel-dark-mode, chiavi storiche), Quiz (`tva-quiz-theme`), Friends (campo `theme` degli store).
   Toast: testo sempre via textContent (mai HTML). */
(function (W, D) {
  'use strict';
  var KEY = 'tva-ds-theme', OK = { dark: 1, light: 1, auto: 1 }, subs = [], mq = null;
  function ls(k) { try { return W.localStorage.getItem(k); } catch (e) { return null; } }
  function lw(k, v) { try { W.localStorage.setItem(k, v); } catch (e) { /* storage non disponibile: vale per la sessione */ } }
  function migrated() {
    var c = ls('marvel-skin-v2-dark'), q = ls('tva-quiz-theme');
    return c === '0' ? 'light' : c === '1' ? 'dark' : (q === 'light' || q === 'auto' ? q : 'dark');
  }
  function read() { var v = ls(KEY); return OK[v] ? v : migrated(); }
  function resolved(t) {
    var v = OK[t] ? t : read();
    if (v !== 'auto') return v;
    try { return W.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'; } catch (e) { return 'dark'; }
  }
  function patchJson(key, field, val) {
    try { var raw = ls(key); if (!raw) return; var o = JSON.parse(raw); if (o && typeof o === 'object' && !Array.isArray(o) && o[field] !== val) { o[field] = val; lw(key, JSON.stringify(o)); } } catch (e) { /* store non valido: non si tocca */ }
  }
  function adapters(pref, res) {
    var de = D.documentElement;
    de.classList.toggle('marvel-dark-mode', res === 'dark');
    var cb = D.getElementById('darkModeToggle'); if (cb) cb.checked = res === 'dark';
    var v = res === 'dark' ? '1' : '0'; lw('marvel-skin-v2-dark', v); lw('marvel-ultimate-timeline-dark-mode', v);
    lw('tva-quiz-theme', pref);
    patchJson('marvel-ultimate-timeline-friends3-nexus-v1', 'theme', pref);
    patchJson('marvel-ultimate-timeline-friends3-bk-v1', 'th', pref);
  }
  function apply(t, quiet) {
    var v = OK[t] ? t : 'dark', r = resolved(v), de = D.documentElement;
    de.setAttribute('data-tva-theme', v); de.setAttribute('data-tva-resolved', r);
    de.classList.toggle('marvel-dark-mode', r === 'dark');
    if (!quiet) for (var i = 0; i < subs.length; i++) { try { subs[i](v, r); } catch (e) { /* un ascoltatore non blocca gli altri */ } }
    return v;
  }
  function set(t) { var v = OK[t] ? t : 'dark'; lw(KEY, v); apply(v); adapters(v, resolved(v)); return v; }
  function onChange(fn) { if (typeof fn === 'function') subs.push(fn); return function () { var i = subs.indexOf(fn); if (i >= 0) subs.splice(i, 1); }; }
  try { mq = W.matchMedia('(prefers-color-scheme: light)'); var h = function () { if (read() === 'auto') { apply('auto'); adapters('auto', resolved('auto')); } }; if (mq.addEventListener) mq.addEventListener('change', h); else if (mq.addListener) mq.addListener(h); } catch (e) { /* senza matchMedia il tema automatico resta scuro */ }
  var cur = read(); if (!OK[ls(KEY)]) lw(KEY, cur);  /* migrazione: scrive SOLO la chiave nuova */
  apply(cur, true);
  var host = null;
  function toast(msg, kind, ms) {
    if (!D.body) return null;
    if (!host) { host = D.createElement('div'); host.className = 'ds-toasts ds-scope'; host.setAttribute('role', 'status'); host.setAttribute('aria-live', 'polite'); host.style.background = 'transparent'; D.body.appendChild(host); }
    var el = D.createElement('div'); el.className = 'ds-toast' + (kind === 'ok' || kind === 'warn' || kind === 'err' ? ' ds-toast--' + kind : '');
    el.textContent = String(msg == null ? '' : msg);
    host.appendChild(el);
    while (host.children.length > 3) host.removeChild(host.firstChild);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, Math.max(1500, Math.min(10000, ms || 3500)));
    return el;
  }
  W.tvaDS = { version: '1.1.0-b1', theme: { get: read, set: set, apply: apply, resolved: resolved, onChange: onChange }, toast: toast };
})(window, document);

/* FE.2 (26/12/2026) — Timeline: stato di visione per sezione. Solo LETTURA dello stato esistente (classe .watched delle schede); scrive soltanto data-fe2-p / --fe2-p sul titolo di sezione (nessun dato, nessuna chiave di salvataggio). */
(function (W, D) {
  'use strict';
  var T = null;
  function calc() {
    T = null;
    var hs = D.querySelectorAll('h3.sec-h'), i, j, h, ul, cards, tot, seen, p;
    for (i = 0; i < hs.length; i++) {
      h = hs[i]; if (h.closest && h.closest('.tva-archives-overlay')) continue;
      ul = h.nextElementSibling; while (ul && ul.tagName !== 'UL' && ul.tagName !== 'H3') ul = ul.nextElementSibling;
      if (!ul || ul.tagName !== 'UL') continue;
      cards = ul.querySelectorAll(':scope > li.card-wrap:not(.card-variant)'); tot = cards.length; if (!tot) continue;
      for (seen = 0, j = 0; j < tot; j++) if (cards[j].classList.contains('watched')) seen++;
      p = Math.round(seen * 100 / tot);
      h.setAttribute('data-fe2-p', seen + ' / ' + tot + ' visti'); h.style.setProperty('--fe2-p', p + '%');
      if (seen === tot) h.setAttribute('data-fe2-done', '1'); else h.removeAttribute('data-fe2-done');
    }
  }
  function soon() { if (T) return; T = setTimeout(calc, 120); }
  function init() {
    calc(); setTimeout(calc, 1500); setTimeout(calc, 4000);
    D.addEventListener('change', function (e) { var t = e.target; if (t && t.classList && (t.classList.contains('watch-check') || t.classList.contains('anim-watch-check'))) soon(); }, true);
    D.addEventListener('click', function (e) { var t = e.target; if (t && t.closest && t.closest('#appTabTimeline,.app-tab,[data-tab]')) soon(); }, true);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})(window, document);
