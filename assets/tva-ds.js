/* TVA Design System — API runtime minima (Consegna A1, 15/12/2026). Additivo: espone solo window.tvaDS; non tocca altre chiavi né il tema classico (#darkModeToggle).
   Tema DS: 'dark' (predefinito) | 'light' | 'auto'; preferenza locale `tva-ds-theme` (non entra in profilo/backup/sync: è una comodità per dispositivo).
   Toast: testo sempre via textContent (mai HTML). */
(function (W, D) {
  'use strict';
  var KEY = 'tva-ds-theme', OK = { dark: 1, light: 1, auto: 1 };
  function read() { try { var v = W.localStorage.getItem(KEY); return OK[v] ? v : 'dark'; } catch (e) { return 'dark'; } }
  function apply(t) { var v = OK[t] ? t : 'dark'; D.documentElement.setAttribute('data-tva-theme', v); return v; }
  function set(t) { var v = apply(t); try { W.localStorage.setItem(KEY, v); } catch (e) { /* storage non disponibile: il tema vale solo per questa sessione */ } return v; }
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
  apply(read());
  W.tvaDS = { version: '1.0.0-ca1', theme: { get: read, set: set, apply: apply }, toast: toast };
})(window, document);
