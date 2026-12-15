/* Consegna B — Home: identità dell'agente, Road to Doomsday e sfondo dell'hero. Sola lettura dei dati esistenti (nessuna scrittura, nessuna chiave nuova).
   Road to Doomsday: stessi 16 titoli e stato «visto» del contenuto esistente; classificazione Essenziale/Consigliato/Facoltativo mostrata solo se già calcolata dalla lista esistente. */
(function (W, D) {
  'use strict';
  var RTD = ['015', '016', '041', '051', '084', '089', '095', '097', '099', '102', '108', '112', '117', '121', '123', '125'];
  function $(i) { return D.getElementById(i); }
  function el(tag, cls, txt) { var e = D.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function watched() { try { var o = JSON.parse(W.localStorage.getItem('marvel-ultimate-timeline-watched') || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function title(id) { var li = $('item-' + id), t = li && li.querySelector('.title'); return t ? t.textContent.trim() : 'Scheda ' + id; }
  /* identità */
  var agent = null;
  function mountAgent() {
    var g = D.querySelector('#homeHub .home-hub-greeting'); if (!g) return;
    agent = el('div', 'hb-agent'); var av = el('span', 'hb-av', 'V'); av.setAttribute('aria-hidden', 'true');
    var t = el('div', 'hb-ag-t'), n = el('span', 'hb-ag-n', 'Variante'), m = el('span', 'hb-ag-m', ''), q = el('span', 'hb-ag-q', '');
    t.appendChild(n); t.appendChild(m); t.appendChild(q); agent.appendChild(av); agent.appendChild(t); g.insertBefore(agent, g.firstChild);
    agent._r = { av: av, n: n, m: m, q: q };
  }
  function fillAgent() {
    if (!agent) return; var r = agent._r, i = {}, rk = W.tvaRankInfo || null;
    try { i = (W.tvaIdentity && W.tvaIdentity.get()) || {}; } catch (e) { i = {}; }
    var nm = (i.name || '').trim() || 'Variante'; r.n.textContent = nm; r.av.textContent = nm.charAt(0).toUpperCase();
    var parts = []; if (i.vid) parts.push(i.vid); if (rk && rk.nome) parts.push(rk.nome); r.m.textContent = parts.join(' · ');
    r.q.textContent = i.motto ? '«' + i.motto + '»' : ''; r.q.hidden = !i.motto;
  }
  /* Road to Doomsday */
  var box = null;
  function mountRtd() {
    var inner = D.querySelector('#homeHub .home-hub-inner'); if (!inner || $('hbRtd')) return;
    box = el('button', 'hb-rtd'); box.type = 'button'; box.id = 'hbRtd';
    var h = el('div', 'hb-rtd-h'); h.appendChild(el('span', 'hb-rtd-k', 'Road to Doomsday')); var f = el('span', 'hb-rtd-f', ''); f.id = 'hbRtdF'; h.appendChild(f);
    var n = el('div', 'hb-rtd-n', ''); n.id = 'hbRtdN'; var tr = el('div', 'hb-rtd-tr'); tr.id = 'hbRtdTr'; tr.setAttribute('aria-hidden', 'true');
    for (var k = 0; k < RTD.length; k++) tr.appendChild(el('i'));
    var tx = el('div', 'hb-rtd-t', ''); tx.id = 'hbRtdT';
    box.appendChild(h); box.appendChild(n); box.appendChild(tr); box.appendChild(tx);
    inner.insertBefore(box, D.getElementById('m34Mis') ? D.getElementById('m34Mis').nextSibling : null);
    box.addEventListener('click', function () { var t = $('appTabMissioni'); if (t) t.click(); });
  }
  function fillRtd() {
    if (!box) return; var w = watched(), done = 0, next = -1, tr = $('hbRtdTr').children;
    for (var k = 0; k < RTD.length; k++) { var on = !!w[RTD[k]]; if (on) done++; else if (next < 0) next = k; tr[k].className = on ? 'on' : (k === next ? 'now' : ''); }
    $('hbRtdF').textContent = done + '/' + RTD.length;
    box.classList.toggle('hb-done', done === RTD.length);
    var tier = ''; if (next >= 0) { var it = D.querySelector('#rtdList .rtd-item[data-rtd-id="' + RTD[next] + '"] .rtd-tier'); tier = it ? it.textContent.trim() : ''; }
    $('hbRtdN').textContent = next >= 0 ? 'Prossima tappa: ' + title(RTD[next]) : 'Percorso completato';
    $('hbRtdT').textContent = next >= 0 ? ('N°' + RTD[next] + (tier ? ' · ' + tier : '') + ' — apri il percorso completo nella Centrale TVA') : 'Tutte le 16 opere del percorso sono state viste.';
    box.setAttribute('aria-label', 'Road to Doomsday: ' + done + ' di ' + RTD.length + ' opere. ' + (next >= 0 ? 'Prossima tappa ' + title(RTD[next]) : 'Completata'));
  }
  /* sfondo dell'hero dalla stessa locandina già caricata dal blocco Home (stessa priorità: manifest autorizzato → TMDB; nessuna nuova richiesta) */
  function heroBg() {
    var p = $('m34Poster'), row = $('hhsNextRow'); if (!p || !row) return;
    function sync() { var im = p.querySelector('img'), s = im && (im.currentSrc || im.src); row.style.setProperty('--hb-bd', s && p.classList.contains('m34-has') ? 'url("' + String(s).replace(/"/g, '%22') + '")' : 'none'); }
    try { new MutationObserver(sync).observe(p, { childList: true, attributes: true, subtree: true, attributeFilter: ['class', 'src'] }); } catch (e) { /* senza observer resta lo sfondo neutro */ }
    sync();
  }
  function all() { fillAgent(); fillRtd(); }
  function init() {
    mountAgent(); mountRtd(); heroBg(); all();
    ['tva:homenext', 'tva:missioni', 'tva-identity-changed', 'storage', 'focus'].forEach(function (ev) { (ev === 'storage' || ev === 'focus' ? W : D).addEventListener(ev, all); });
    W.addEventListener('tva-identity-changed', all); setTimeout(all, 600); setTimeout(all, 2000);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})(window, document);
