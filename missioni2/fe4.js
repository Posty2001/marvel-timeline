/* TVA Archives — Missioni ed Evoluzione, livello di presentazione FE.4 (26/12/2026). SOLO PRESENTAZIONE, sola lettura.
   - «Carriera» in testa alla Centrale (Missioni): grado, avanzamento verso il prossimo grado, sigilli della Stagione e di Evoluzione, SOLO da fonti già presenti
     (window.tvaRankInfo, tvaStag.vista, tvaEvo.vista); se una fonte non è pronta il dato non compare (mai inventato);
   - riduzione dell'effetto «listone»: i pannelli di spiegazione della Stagione («Cosa genera un sigillo») sono richiudibili (chiusi di default, apribili da tastiera);
   - nessuna soglia, XP, ricompensa o meccanica nuova; nessuna scrittura (né profilo, né registri, né chiavi); nessuna modifica ai moduli congelati. */
(function (W) {
  'use strict';
  var D = W.document; if (W.TvaFe4M) return;
  var ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  var MAT = [['#6b645b', '#463f38', '#2b2621'], ['#d79a5e', '#a5642f', '#5f3516'], ['#e4a86b', '#b36d33', '#6a3b18'], ['#f1f3f5', '#9aa1aa', '#565c64'], ['#fdfdfe', '#aeb5bf', '#5d636c'], ['#fbe7b0', '#d9a83f', '#7e5a17'], ['#fff0c4', '#e6b94d', '#8a5f12'], ['#fff6d6', '#f0c65a', '#8f6516']];
  var CSS = [
    '/* ===== FE.4 Missioni/Evoluzione (additivo) ===== */',
    '.fe4m-car{display:grid;grid-template-columns:auto 1fr;gap:.4rem .9rem;align-items:center;margin:0 0 .8rem;padding:.8rem .95rem;border-radius:16px;border:1px solid rgba(227,199,155,.22);background:linear-gradient(160deg,rgba(255,255,255,.05),rgba(255,255,255,0) 55%),#14100d;box-shadow:inset 0 1px 0 rgba(255,246,222,.07),0 8px 22px rgba(0,0,0,.3)}',
    '.fe4m-car .md{width:54px;height:54px;display:block}',
    '.fe4m-car .tx{min-width:0;display:grid;gap:.12rem}',
    '.fe4m-car .ey{font-size:.72rem;color:#b9a98a}',
    '.fe4m-car .gr{font:600 1.08rem/1.15 "Spectral",Georgia,serif;color:#f3e6cc;overflow-wrap:anywhere}',
    '.fe4m-car .sb{font-size:.78rem;line-height:1.3;color:#cdbd9c}',
    '.fe4m-car .br{height:6px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:.3rem}',
    '.fe4m-car .br i{display:block;height:100%;width:var(--p,0%);border-radius:inherit;background:linear-gradient(90deg,var(--b,#d9a83f),var(--a,#fbe7b0))}',
    '.fe4m-car .ch{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:.45rem;margin-top:.25rem}',
    '.fe4m-car .ch span{display:inline-flex;align-items:baseline;gap:.4rem;padding:.38rem .7rem;border-radius:99px;border:1px solid rgba(227,199,155,.2);background:rgba(255,255,255,.035);font-size:.76rem;color:#cdbd9c;min-height:32px}',
    '.fe4m-car .ch b{font:600 .95rem/1 "Spectral",Georgia,serif;color:#f3e6cc}',
    '.fe4m-fold>h4{cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:.6rem;min-height:44px;margin:0!important;-webkit-tap-highlight-color:transparent}',
    '.fe4m-fold>h4::after{content:"";width:9px;height:9px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg) translateY(-2px);transition:transform .2s;flex:none}',
    '.fe4m-fold.fe4m-open>h4::after{transform:rotate(-135deg) translateY(-2px)}',
    '.fe4m-fold:not(.fe4m-open)>*:not(h4){display:none!important}',
    '.fe4m-fold.fe4m-open>h4{margin-bottom:10px!important}',
    '.fe4m-fold>h4:focus-visible{outline:2px solid #f6d680;outline-offset:3px;border-radius:8px}',
    '.sg-tit{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:8px!important}',
    '@media (max-width:420px){.fe4m-car{padding:.7rem .75rem}.fe4m-car .md{width:46px;height:46px}.fe4m-car .gr{font-size:1rem}}',
    '@media (prefers-reduced-motion:reduce){.fe4m-fold>h4::after{transition:none}}'
  ].join('\n');
  var st = D.createElement('style'); st.id = 'fe4mCss'; st.textContent = CSS; D.head.appendChild(st);
  var NS = 'http://www.w3.org/2000/svg';
  function medal(i) {
    var m = MAT[i], id = 'fe4mm' + i;
    var s = D.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('class', 'md'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    var df = D.createElementNS(NS, 'defs'), lg = D.createElementNS(NS, 'linearGradient'); lg.setAttribute('id', id); lg.setAttribute('x1', '0'); lg.setAttribute('y1', '0'); lg.setAttribute('x2', '1'); lg.setAttribute('y2', '1');
    [[0, m[0]], [.5, m[1]], [1, m[2]]].forEach(function (p) { var e = D.createElementNS(NS, 'stop'); e.setAttribute('offset', p[0]); e.setAttribute('stop-color', p[1]); lg.appendChild(e); }); df.appendChild(lg); s.appendChild(df);
    function c(r, f, sw, sc) { var e = D.createElementNS(NS, 'circle'); e.setAttribute('cx', 50); e.setAttribute('cy', 50); e.setAttribute('r', r); e.setAttribute('fill', f); if (sw) { e.setAttribute('stroke', sc); e.setAttribute('stroke-width', sw); } s.appendChild(e); }
    c(47, 'url(#' + id + ')'); c(40, '#17110d', 1.5, 'rgba(255,240,200,.35)'); c(34, 'none', 1, m[0]);
    var t = D.createElementNS(NS, 'text'); t.setAttribute('x', 50); t.setAttribute('y', 50); t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'central'); t.setAttribute('font-family', 'Spectral,Georgia,serif'); t.setAttribute('font-weight', '600');
    t.setAttribute('font-size', ROM[i].length > 3 ? 20 : ROM[i].length > 2 ? 24 : 30); t.setAttribute('fill', m[0]); t.textContent = ROM[i]; s.appendChild(t); return s;
  }
  function rankIdx() { var R = W.tvaRankInfo; if (!R || !R.tiers || typeof R.pct !== 'number') return -1; var k = 0; for (var i = 0; i < R.tiers.length; i++) if (R.pct >= R.tiers[i].min) k = i; return k; }
  function stag() { try { var M = W.tvaM0, S = W.tvaStag; if (!M || !S || !S.vista) return null; var V = S.vista(M, M.load()); return V && V.pronto && typeof V.sigilli === 'number' ? V : null; } catch (e) { return null; } }
  function evo() { try { var M = W.tvaM0, E = W.tvaEvo; if (!M || !E || !E.vista) return null; var V = E.vista(M, M.load(), {}); return V && V.pronto && typeof V.sigilli === 'number' ? V : null; } catch (e) { return null; } }
  function chip(parent, lab, val) { var s = D.createElement('span'); s.appendChild(D.createTextNode(lab + ' ')); var b = D.createElement('b'); b.textContent = val; s.appendChild(b); parent.appendChild(s); }
  function carriera(panel) {
    var i = rankIdx(), R = W.tvaRankInfo; if (i < 0 || !R) return;
    var S = stag(), E = evo(), nx = R.tiers[i + 1];
    var on = panel.querySelector('.cen-stab.cen-on'), tab = on ? (on.textContent || '').trim().toLowerCase() : '';
    if (tab === 'stagione') S = null; if (tab === 'evoluzione') E = null;   /* niente ripetizione: la scheda mostra già quel dato */
    var key = [i, Math.round(R.pct), S ? S.sigilli + '/' + S.size + '/' + S.num : '', E ? E.sigilli : ''].join('|');
    var el = panel.querySelector(':scope > .fe4m-car');
    if (el && el.getAttribute('data-k') === key) return;
    if (!el) { el = D.createElement('section'); el.className = 'fe4m-car'; el.setAttribute('aria-label', 'La tua carriera'); panel.insertBefore(el, panel.firstChild); }
    el.setAttribute('data-k', key); el.textContent = ''; el.appendChild(medal(i));
    var m = MAT[i]; el.style.setProperty('--a', m[0]); el.style.setProperty('--b', m[1]);
    var tx = D.createElement('div'); tx.className = 'tx'; var ey = D.createElement('div'); ey.className = 'ey'; ey.textContent = 'La tua carriera'; tx.appendChild(ey);
    var gr = D.createElement('div'); gr.className = 'gr'; gr.textContent = R.tiers[i].nome; tx.appendChild(gr);
    var sb = D.createElement('div'); sb.className = 'sb'; sb.textContent = nx ? 'Guida al ' + Math.round(R.pct) + '% · prossimo grado: ' + nx.nome + ' al ' + nx.min + '%' : 'Guida al ' + Math.round(R.pct) + '% · grado massimo raggiunto'; tx.appendChild(sb);
    if (nx) { var br = D.createElement('div'); br.className = 'br'; var b = D.createElement('i'); br.style.setProperty('--p', Math.max(0, Math.min(100, ((R.pct - R.tiers[i].min) / (nx.min - R.tiers[i].min)) * 100)).toFixed(1) + '%'); br.appendChild(b); tx.appendChild(br); }
    el.appendChild(tx);
    if (S || E) { var ch = D.createElement('div'); ch.className = 'ch'; if (S) chip(ch, 'Stagione ' + S.num + ' · sigilli', S.sigilli + '/' + S.size); if (E) chip(ch, 'Evoluzione · sigilli', E.sigilli + '/12'); el.appendChild(ch); }
  }
  function folds(root) {
    Array.prototype.forEach.call(root.querySelectorAll('.sg-panel'), function (p) {
      if (p.getAttribute('data-fe4m') || !p.querySelector(':scope > ul.sg-rules')) return; p.setAttribute('data-fe4m', '1');
      var h = p.querySelector(':scope > h4'); if (!h) return; p.classList.add('fe4m-fold');
      h.setAttribute('role', 'button'); h.tabIndex = 0; h.setAttribute('aria-expanded', 'false');
      function tg() { var o = !p.classList.contains('fe4m-open'); p.classList.toggle('fe4m-open', o); h.setAttribute('aria-expanded', o ? 'true' : 'false'); }
      h.addEventListener('click', tg); h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tg(); } });
    });
  }
  function tick() {
    if (D.hidden) return; var p = D.getElementById('cenPan-missioni'); if (!p || !p.offsetParent) return;
    try { carriera(p); folds(p); } catch (e) {}
  }
  W.TvaFe4M = { version: 1, tick: tick };
  W.setInterval(tick, 1200); W.setTimeout(tick, 400);
  D.addEventListener('click', function () { W.setTimeout(tick, 120); }, true);
})(window);
