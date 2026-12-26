/* TVA Archives — Tessera Premium (FE.4, 26/12/2026). SOLO PRESENTAZIONE, additivo, sola lettura.
   - cornice e materiali della carta per rango (8 gradi esistenti, TESSERA_TIERS via window.tvaRankInfo): nessuna soglia, nessun XP, nessuna ricompensa nuova;
   - riflesso/olografico legato al tocco (--t4x), con deriva lenta solo ai gradi alti; si disattiva (interruttore «Luce») e con prefers-reduced-motion;
   - targhetta «Prestigio» sotto la carta (medaglia, grado, avanzamento verso il prossimo grado, livello/XP, sigilli se i moduli sono caricati);
   - presentazione di una promozione di grado SOLO quando il grado salvato in questo browser è inferiore a quello attuale (una volta; la prima visita non festeggia nulla);
   - nessuna scrittura nel profilo, nessuna chiave esistente toccata: preferenze locali `tva-fe4-fx` e `tva-fe4-rk` (fuori da backup/sync).
   Il file non modifica tessera2.css/core/sfondi/scene5 (guardia T0): lo stile è iniettato qui, come in combo.js. */
(function (W) {
  'use strict';
  var D = W.document, API = null;
  if (W.TvaFe4) return;
  var ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  /* Materiali: [chiaro, medio, scuro, bagliore]. Derivati dall'ambra/oro della palette attuale (+ metalli neutri). */
  var MAT = [
    ['#6b645b', '#463f38', '#2b2621', 'rgba(120,110,98,.18)'],
    ['#d79a5e', '#a5642f', '#5f3516', 'rgba(205,130,70,.30)'],
    ['#e4a86b', '#b36d33', '#6a3b18', 'rgba(224,150,80,.34)'],
    ['#f1f3f5', '#9aa1aa', '#565c64', 'rgba(205,215,228,.30)'],
    ['#fdfdfe', '#aeb5bf', '#5d636c', 'rgba(220,228,240,.36)'],
    ['#fbe7b0', '#d9a83f', '#7e5a17', 'rgba(246,200,10,.34)'],
    ['#fff0c4', '#e6b94d', '#8a5f12', 'rgba(255,214,90,.42)'],
    ['#fff6d6', '#f0c65a', '#8f6516', 'rgba(255,224,130,.5)']
  ];
  var CSS = [
    '/* ===== FE.4 Tessera Premium (additivo) ===== */',
    '.t2-stage{--t4x:0}',
    '.t2-card .t4-fr{position:absolute;inset:0;z-index:4;pointer-events:none;border-radius:inherit;overflow:hidden}',
    '.t4-fr .rg{position:absolute;inset:0;border-radius:inherit;padding:var(--t4w,2px);background:var(--t4m);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}',
    '.t4-fr .in{position:absolute;inset:calc(var(--t4w,2px) + 3px);border-radius:calc(20px - var(--t4w,2px) - 3px);border:1px solid var(--t4il,transparent);opacity:var(--t4in,0)}',
    '.t4-fr .cn{position:absolute;width:var(--t4cs,0px);height:var(--t4cs,0px);opacity:var(--t4co,0)}',
    '.t4-fr .cn::before{content:"";position:absolute;inset:0;border:2px solid var(--t4cc,#e3c79b);border-radius:6px}',
    '.t4-fr .cn::after{content:"";position:absolute;width:5px;height:5px;transform:rotate(45deg);background:var(--t4cc,#e3c79b);box-shadow:0 0 6px var(--t4g,transparent)}',
    '.t4-fr .cn.a{left:calc(var(--t4w,2px) + 5px);top:calc(var(--t4w,2px) + 5px)} .t4-fr .cn.a::before{border-right:0;border-bottom:0} .t4-fr .cn.a::after{left:-1px;top:-1px;margin:-1px 0 0 -1px}',
    '.t4-fr .cn.b{right:calc(var(--t4w,2px) + 5px);top:calc(var(--t4w,2px) + 5px)} .t4-fr .cn.b::before{border-left:0;border-bottom:0} .t4-fr .cn.b::after{right:-1px;top:-1px;margin:-1px -1px 0 0}',
    '.t4-fr .cn.c{left:calc(var(--t4w,2px) + 5px);bottom:calc(var(--t4w,2px) + 5px)} .t4-fr .cn.c::before{border-right:0;border-top:0} .t4-fr .cn.c::after{left:-1px;bottom:-1px;margin:0 0 -1px -1px}',
    '.t4-fr .cn.d{right:calc(var(--t4w,2px) + 5px);bottom:calc(var(--t4w,2px) + 5px)} .t4-fr .cn.d::before{border-left:0;border-top:0} .t4-fr .cn.d::after{right:-1px;bottom:-1px;margin:0 -1px -1px 0}',
    '.t4-fr .crest{position:absolute;right:calc(var(--t4w,2px) + 12px);top:calc(var(--t4w,2px) + 9px);width:34px;height:34px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}.t4-fr .crest .md{width:34px;height:34px;display:block}',
    '.t4-fr .sh{position:absolute;inset:-20% -45%;opacity:var(--t4so,0);background:linear-gradient(112deg,transparent 40%,rgba(255,246,222,0) 45%,rgba(255,244,214,.34) 50%,rgba(255,244,214,0) 55%,transparent 60%);transform:translateX(calc(-18% + var(--t4x,0)*34%));transition:transform .28s ease-out}',
    '.t4-fr .hl{position:absolute;inset:0;border-radius:inherit;opacity:var(--t4ho,0);background:linear-gradient(118deg,rgba(255,120,160,.0) 30%,rgba(255,196,112,.16) 42%,rgba(120,236,200,.14) 52%,rgba(130,160,255,.16) 60%,rgba(255,120,160,0) 72%);transform:translateX(calc(var(--t4x,0)*22%))}',
    /* alone sotto la carta (statico, non animato) */
    '.t2-stage[data-t4r] .t2-card::before{content:"";position:absolute;inset:-5% -3% -9%;z-index:0;pointer-events:none;background:radial-gradient(62% 58% at 50% 62%,var(--t4g,transparent),transparent 72%);filter:blur(12px)}',
    /* gradi */
    '.t2-stage[data-t4r] {--t4m:conic-gradient(from 205deg at 50% 50%,var(--t4a),var(--t4b) 11%,var(--t4c) 24%,var(--t4b) 37%,var(--t4a) 50%,var(--t4b) 63%,var(--t4c) 76%,var(--t4b) 89%,var(--t4a))}',
    '.t2-stage[data-t4r="0"]{--t4w:2px;--t4in:0;--t4co:0;--t4cs:0px;--t4so:.0;--t4ho:0}',
    '.t2-stage[data-t4r="1"]{--t4w:3px;--t4in:0;--t4co:0;--t4cs:0px;--t4so:.30;--t4ho:0}',
    '.t2-stage[data-t4r="2"]{--t4w:3px;--t4in:.35;--t4co:.8;--t4cs:20px;--t4so:.42;--t4ho:0}',
    '.t2-stage[data-t4r="3"]{--t4w:3px;--t4in:.4;--t4co:.9;--t4cs:22px;--t4so:.55;--t4ho:0}',
    '.t2-stage[data-t4r="4"]{--t4w:3.5px;--t4in:.65;--t4il:rgba(246,214,128,.7);--t4co:1;--t4cs:24px;--t4so:.62;--t4ho:0}',
    '.t2-stage[data-t4r="5"]{--t4w:4px;--t4in:.7;--t4il:rgba(255,240,196,.75);--t4co:1;--t4cs:26px;--t4so:.74;--t4ho:.0}',
    '.t2-stage[data-t4r="6"]{--t4w:4.5px;--t4in:.85;--t4il:rgba(255,240,196,.85);--t4co:1;--t4cs:28px;--t4so:.82;--t4ho:.55}',
    '.t2-stage[data-t4r="7"]{--t4w:5px;--t4in:1;--t4il:rgba(255,246,214,.95);--t4co:1;--t4cs:30px;--t4so:.92;--t4ho:1}',
    '.t2-stage[data-t4fx="0"] .t4-fr .sh,.t2-stage[data-t4fx="0"] .t4-fr .hl{display:none}',
    '.t2-stage[data-t4fx="0"] .t2-card::before{display:none}',
    '.t2-tilting .t4-fr .sh{transition:transform .08s linear}',
    '@media (prefers-reduced-motion:no-preference){',
    '  .t2-stage[data-t4r="6"] .t4-fr .sh,.t2-stage[data-t4r="7"] .t4-fr .sh{animation:t4sweep 9s ease-in-out infinite}',
    '  .t2-stage[data-t4r="7"] .t4-fr .hl{animation:t4holo 11s ease-in-out infinite alternate}',
    '}',
    '@keyframes t4sweep{0%,55%{transform:translateX(-34%)}85%,100%{transform:translateX(34%)}}',
    '@keyframes t4holo{from{transform:translateX(-14%)}to{transform:translateX(14%)}}',
    '.t2-offscreen .t4-fr .sh,.t2-offscreen .t4-fr .hl,.t2-paused .t4-fr .sh,.t2-paused .t4-fr .hl,.t2-static .t4-fr .sh,.t2-static .t4-fr .hl,.t2-noanim .t4-fr .sh,.t2-noanim .t4-fr .hl{animation:none!important}',
    '@media (prefers-reduced-motion:reduce){.t4-fr .sh,.t4-fr .hl{transition:none!important;animation:none!important}.t4-fr .sh{transform:translateX(-18%)!important}.t4-fr .hl{transform:none!important}}',
    /* targhetta Prestigio */
    '.t4-pl{display:grid;grid-template-columns:auto 1fr auto;gap:.2rem .85rem;align-items:center;margin:.85rem auto 0;max-width:440px;padding:.7rem .9rem;border-radius:16px;border:1px solid var(--t4line,rgba(227,199,155,.22));background:linear-gradient(160deg,rgba(255,255,255,.045),rgba(255,255,255,0) 55%),var(--t2-pan,#14100d);box-shadow:inset 0 1px 0 rgba(255,246,222,.07),0 8px 22px rgba(0,0,0,.35);position:relative;text-align:left}',
    '.t4-pl .md{width:52px;height:52px;display:block}',
    '.t4-pl .tx{min-width:0;display:grid;gap:.12rem}',
    '.t4-pl .gr{font:600 1.02rem/1.15 "Spectral",Georgia,serif;color:var(--t2-ink,#f3e6cc);overflow-wrap:anywhere}',
    '.t4-pl .sb{font-size:.76rem;line-height:1.3;color:var(--t2-mut,#b9a98a)}',
    '.t4-pl .br{height:6px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:.3rem}',
    '.t4-pl .br i{display:block;height:100%;width:var(--p,0%);border-radius:inherit;background:linear-gradient(90deg,var(--t4b),var(--t4a))}',
    '.t4-pl .st{display:grid;gap:.1rem;justify-items:end;font-size:.72rem;color:var(--t2-mut,#b9a98a);white-space:nowrap}',
    '.t4-pl .st b{font:600 .95rem/1 "Spectral",Georgia,serif;color:var(--t2-ink,#f3e6cc)}',
    '.t4-pl .fx{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:.6rem;margin-top:.35rem;padding-top:.45rem;border-top:1px solid rgba(255,255,255,.07);font-size:.74rem;color:var(--t2-mut,#b9a98a)}',
    '.t4-pl .sw{appearance:none;-webkit-appearance:none;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:inherit;border-radius:99px;min-height:44px;min-width:44px;padding:0 .9rem;font:inherit;font-size:.76rem;cursor:pointer;display:inline-flex;align-items:center;gap:.45rem}',
    '.t4-pl .sw::before{content:"";width:26px;height:14px;border-radius:99px;background:rgba(255,255,255,.18);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);background-image:radial-gradient(circle at 7px 50%,#cfc6b4 5px,transparent 5.5px)}',
    '.t4-pl .sw[aria-checked="true"]::before{background-color:var(--t4b,#d9a83f);background-image:radial-gradient(circle at 19px 50%,#fff6d6 5px,transparent 5.5px)}',
    '.t4-pl .sw:focus-visible{outline:2px solid #f6d680;outline-offset:2px}',
    '@media (max-width:420px){.t4-pl{padding:.6rem .7rem;gap:.15rem .65rem}.t4-pl .md{width:46px;height:46px}.t4-pl .gr{font-size:.95rem}}',
    /* promozione */
    '.t4-up{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));background:rgba(6,4,3,.72)}',
    '.t4-up .cd{width:min(380px,100%);border-radius:22px;padding:1.6rem 1.3rem 1.2rem;text-align:center;background:radial-gradient(90% 60% at 50% 0%,var(--t4g,rgba(246,200,10,.25)),transparent 70%),#15100d;border:1px solid rgba(255,236,196,.28);box-shadow:0 24px 60px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,246,222,.12);color:#f3e6cc;display:grid;gap:.5rem;justify-items:center}',
    '.t4-up .md{width:104px;height:104px}',
    '.t4-up .ey{font-size:.78rem;color:#c8b690}',
    '.t4-up h3{margin:0;font:600 1.45rem/1.15 "Spectral",Georgia,serif;color:#fff2cf;overflow-wrap:anywhere}',
    '.t4-up p{margin:0;font-size:.9rem;line-height:1.45;color:#d6c7a6}',
    '.t4-up button{min-height:44px;padding:0 1.4rem;margin-top:.5rem;border-radius:12px;border:1px solid rgba(255,236,196,.4);background:linear-gradient(180deg,#f0d79b,#c99a3e);color:#2b1b05;font:600 .95rem/1 inherit;cursor:pointer}',
    '.t4-up button:focus-visible{outline:2px solid #fff;outline-offset:3px}',
    '@media (prefers-reduced-motion:no-preference){.t4-up .cd{animation:t4in .45s cubic-bezier(.2,.8,.2,1) both}.t4-up .md{animation:t4pop .7s cubic-bezier(.2,.9,.2,1.1) .1s both}}',
    '@keyframes t4in{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}',
    '@keyframes t4pop{from{opacity:0;transform:scale(.6) rotate(-8deg)}to{opacity:1;transform:none}}'
  ].join('\n');
  var st = D.createElement('style'); st.id = 't4Css'; st.textContent = CSS; D.head.appendChild(st);

  function ls(k, v) { try { if (v === undefined) return W.localStorage.getItem(k); W.localStorage.setItem(k, v); } catch (e) {} return null; }
  function rankIdx() {   /* grado dal contratto di sola lettura esposto dall'app (stessa fonte della Tessera) */
    var R = W.tvaRankInfo; if (!R || !R.tiers || typeof R.pct !== 'number') return -1;
    var idx = 0; for (var i = 0; i < R.tiers.length; i++) if (R.pct >= R.tiers[i].min) idx = i; return idx;
  }
  function txt(id) { var e = D.getElementById(id); return e ? (e.textContent || '').trim() : ''; }
  var NS = 'http://www.w3.org/2000/svg';
  function medal(i, big, tag) {
    var m = MAT[i], id = 't4m' + i + (big ? 'b' : tag || 'a');
    var s = D.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('class', 'md'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    var df = D.createElementNS(NS, 'defs'); var lg = D.createElementNS(NS, 'linearGradient'); lg.setAttribute('id', id); lg.setAttribute('x1', '0'); lg.setAttribute('y1', '0'); lg.setAttribute('x2', '1'); lg.setAttribute('y2', '1');
    [[0, m[0]], [.5, m[1]], [1, m[2]]].forEach(function (p) { var st = D.createElementNS(NS, 'stop'); st.setAttribute('offset', p[0]); st.setAttribute('stop-color', p[1]); lg.appendChild(st); });
    df.appendChild(lg); s.appendChild(df);
    function c(r, f, sw, sc) { var e = D.createElementNS(NS, 'circle'); e.setAttribute('cx', 50); e.setAttribute('cy', 50); e.setAttribute('r', r); e.setAttribute('fill', f); if (sw) { e.setAttribute('stroke', sc); e.setAttribute('stroke-width', sw); } s.appendChild(e); }
    c(47, 'url(#' + id + ')'); c(40, '#17110d', 1.5, 'rgba(255,240,200,.35)'); c(34, 'none', 1, m[0]);
    var t = D.createElementNS(NS, 'text'); t.setAttribute('x', 50); t.setAttribute('y', 50); t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'central');
    t.setAttribute('font-family', 'Spectral,Georgia,serif'); t.setAttribute('font-weight', '600'); t.setAttribute('font-size', ROM[i].length > 3 ? 20 : ROM[i].length > 2 ? 24 : 30); t.setAttribute('fill', m[0]); t.textContent = ROM[i]; s.appendChild(t);
    return s;
  }
  function tokens(i) {
    var m = MAT[i];
    return { '--t4a': m[0], '--t4b': m[1], '--t4c': m[2], '--t4g': m[3], '--t4cc': m[0] };
  }
  var forced = -1, stage = null, card = null, pl = null;
  function cur() { return forced >= 0 ? forced : rankIdx(); }
  function frame(front) {
    var f = D.createElement('div'); f.className = 't4-fr'; f.setAttribute('aria-hidden', 'true');
    ['rg', 'in', 'hl', 'sh'].forEach(function (c) { var e = D.createElement('span'); e.className = c; f.appendChild(e); });
    ['a', 'b', 'c', 'd'].forEach(function (c) { var e = D.createElement('span'); e.className = 'cn ' + c; f.appendChild(e); });
    if (front) { var cr = D.createElement('span'); cr.className = 'crest'; cr.appendChild(medal(cur(), false, 'c')); f.appendChild(cr); }
    return f;
  }
  function decorate() {
    stage = D.getElementById('t2Stage'); card = D.getElementById('t2Card'); if (!stage || !card) return;
    var i = cur(); if (i < 0) return;
    var tk = tokens(i); Object.keys(tk).forEach(function (k) { stage.style.setProperty(k, tk[k]); });
    stage.setAttribute('data-t4r', String(i));
    if (!stage.getAttribute('data-t4fx')) stage.setAttribute('data-t4fx', ls('tva-fe4-fx') === '0' ? '0' : '1');
    Array.prototype.forEach.call(card.querySelectorAll('.t2-front,.t2-bk'), function (face) { var fr = face.querySelector(':scope > .t4-fr'); if (!fr) face.appendChild(frame(face.classList.contains('t2-front'))); else if (face.classList.contains('t2-front')) { var cr = fr.querySelector('.crest'); if (cr) { cr.textContent = ''; cr.appendChild(medal(cur(), false, 'c')); } } });
    plaque(i);
  }
  function nextInfo(i) {
    var R = W.tvaRankInfo; if (!R || !R.tiers) return null;
    var nx = R.tiers[i + 1]; if (!nx) return { top: true };
    var lo = R.tiers[i].min, hi = nx.min, p = Math.max(0, Math.min(100, ((R.pct - lo) / (hi - lo)) * 100));
    return { nome: nx.nome, min: nx.min, p: p };
  }
  function plaque(i) {
    if (!stage) return; var R = W.tvaRankInfo; if (!R) return;
    var acts = stage.querySelector('.t2-acts'); if (!acts) return;
    if (!pl || !pl.isConnected) { pl = D.createElement('section'); pl.className = 't4-pl'; pl.setAttribute('aria-label', 'Prestigio: grado e avanzamento'); stage.insertBefore(pl, acts); }
    var tk = tokens(i); Object.keys(tk).forEach(function (k) { pl.style.setProperty(k, tk[k]); });
    var sig = '', nx = nextInfo(i), nome = R.tiers[i] ? R.tiers[i].nome : '';
    var key = [i, R.pct, stage.getAttribute('data-t4fx'), JSON.stringify(sigObj())].join('|');
    if (pl.getAttribute('data-k') === key) return; pl.setAttribute('data-k', key); pl.textContent = '';
    pl.appendChild(medal(i, false));
    var tx = D.createElement('div'); tx.className = 'tx'; var g = D.createElement('div'); g.className = 'gr'; g.textContent = nome; tx.appendChild(g);
    var sb = D.createElement('div'); sb.className = 'sb';
    sb.textContent = nx && !nx.top ? 'Guida al ' + Math.round(R.pct) + '% · prossimo grado: ' + nx.nome + ' al ' + nx.min + '%' : 'Guida al ' + Math.round(R.pct) + '% · grado massimo raggiunto';
    tx.appendChild(sb);
    if (nx && !nx.top) { var br = D.createElement('div'); br.className = 'br'; var b = D.createElement('i'); br.style.setProperty('--p', nx.p.toFixed(1) + '%'); br.appendChild(b); tx.appendChild(br); }
    pl.appendChild(tx);
    var s = D.createElement('div'); s.className = 'st'; var sg0 = sigObj();
    if (sg0) { var l1 = D.createElement('span'); l1.textContent = 'Sigilli · Stagione ' + sg0.num; s.appendChild(l1); var b1 = D.createElement('b'); b1.textContent = sg0.n + '/' + sg0.size; s.appendChild(b1); }
    pl.appendChild(s);
    var fx = D.createElement('div'); fx.className = 'fx'; var lab = D.createElement('span'); lab.textContent = 'Riflessi e luce della carta';
    fx.appendChild(lab);
    var sw = D.createElement('button'); sw.type = 'button'; sw.className = 'sw'; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-checked', stage.getAttribute('data-t4fx') === '0' ? 'false' : 'true'); sw.setAttribute('aria-label', 'Riflessi e luce della carta'); sw.appendChild(D.createTextNode('Luce'));
    sw.addEventListener('click', function () { var on = stage.getAttribute('data-t4fx') === '0'; stage.setAttribute('data-t4fx', on ? '1' : '0'); ls('tva-fe4-fx', on ? '1' : '0'); sw.setAttribute('aria-checked', on ? 'true' : 'false'); pl.setAttribute('data-k', ''); });
    fx.appendChild(sw); pl.appendChild(fx);
  }
  function sigObj() {   /* solo se i moduli Missioni sono già caricati; mai valori inventati */
    try {
      var M = W.tvaM0, S = W.tvaStag; if (!M || !S || !S.vista) return null;
      var V = S.vista(M, M.load()); if (!V || !V.pronto || typeof V.sigilli !== 'number') return null;
      return { n: V.sigilli, size: V.size, num: V.num };
    } catch (e) { return null; }
  }
  /* inclinazione → riflesso (pointer, nessuna animazione autonoma ai gradi bassi) */
  function bindTilt() {
    var box = D.getElementById('t2Card'); if (!box || box._t4) return; box._t4 = 1;
    function mv(e) { var st = D.getElementById('t2Stage'); if (!st) return; var r = box.getBoundingClientRect(); var px = ((e.clientX - r.left) / r.width) * 2 - 1; st.style.setProperty('--t4x', Math.max(-1, Math.min(1, px)).toFixed(3)); }
    box.addEventListener('pointermove', mv); box.addEventListener('pointerdown', mv);
    box.addEventListener('pointerleave', function () { var st = D.getElementById('t2Stage'); if (st) st.style.setProperty('--t4x', '0'); });
  }
  /* promozione di grado */
  function promo(i) {
    var R = W.tvaRankInfo; if (!R || !R.tiers[i] || D.getElementById('t4Up')) return;
    var ov = D.createElement('div'); ov.className = 't4-up'; ov.id = 't4Up'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 't4UpT');
    var cd = D.createElement('div'); cd.className = 'cd'; var tk = tokens(i); Object.keys(tk).forEach(function (k) { cd.style.setProperty(k, tk[k]); ov.style.setProperty(k, tk[k]); });
    cd.appendChild(medal(i, true));
    var ey = D.createElement('div'); ey.className = 'ey'; ey.textContent = 'Promozione di grado'; cd.appendChild(ey);
    var h = D.createElement('h3'); h.id = 't4UpT'; h.textContent = R.tiers[i].nome; cd.appendChild(h);
    var p = D.createElement('p'); p.textContent = 'La tua Guida ha superato il ' + R.tiers[i].min + '%. Il nuovo grado è ora sulla tua Tessera.'; cd.appendChild(p);
    var b = D.createElement('button'); b.type = 'button'; b.textContent = 'Continua'; cd.appendChild(b); ov.appendChild(cd);
    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); D.removeEventListener('keydown', key); }
    function key(e) { if (e.key === 'Escape') close(); }
    b.addEventListener('click', close); ov.addEventListener('click', function (e) { if (e.target === ov) close(); }); D.addEventListener('keydown', key);
    D.body.appendChild(ov); try { b.focus(); } catch (e) {}
  }
  function checkPromo() {
    var i = rankIdx(); if (i < 0 || forced >= 0) return;
    var raw = ls('tva-fe4-rk'), seen = -1; try { seen = raw ? JSON.parse(raw).i : -1; } catch (e) { seen = -1; }
    if (typeof seen !== 'number') seen = -1;
    if (seen < 0) { ls('tva-fe4-rk', JSON.stringify({ i: i })); return; }      /* prima visita: nessuna celebrazione retroattiva */
    if (i > seen) { ls('tva-fe4-rk', JSON.stringify({ i: i })); promo(i); }
  }
  var pend = 0;
  function sched() { if (pend) return; pend = W.requestAnimationFrame(function () { pend = 0; decorate(); bindTilt(); }); }
  function start() {
    var card0 = D.getElementById('t2Card'); if (!card0) { W.setTimeout(start, 300); return; }
    new W.MutationObserver(sched).observe(card0, { childList: true });
    D.addEventListener('visibilitychange', function () { if (!D.hidden) { sched(); checkPromo(); } });
    var ov = D.getElementById('tesseraOverlayEl'); if (ov) new W.MutationObserver(function () { sched(); W.setTimeout(checkPromo, 600); }).observe(ov, { attributes: true, attributeFilter: ['class'] });
    sched(); W.setTimeout(checkPromo, 900); W.setInterval(function () { if (!D.hidden && D.getElementById('t2Root') && D.getElementById('t2Stage') && D.getElementById('t2Stage').offsetParent) { decorate(); } }, 2500);
  }
  API = W.TvaFe4 = { version: 1, force: function (i) { forced = (i >= 0 && i < 8) ? i | 0 : -1; var pk = pl; if (pk) pk.setAttribute('data-k', ''); decorate(); }, rank: rankIdx, refresh: sched, check: checkPromo };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})(window);
