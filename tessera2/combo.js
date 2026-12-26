/* TVA Archives — Tessera: scheda «Combinazioni» dell'Atelier (C1c, 16/12/2026). Fino a 12 combinazioni salvate della composizione estetica.
   Anteprima = riempie la BOZZA dell'Atelier (mai equipaggia, mai salva; i valori bloccati restano quelli attuali); Applica = scrittura unica tramite tvaT2Svc. Testi sempre via textContent. */
(function (W) {
  'use strict';
  var C = W.tvaT2Comp, S = W.tvaT2Svc, last = null;
  /* Stile della scheda (iniettato qui: tessera2.css resta identico alla baseline congelata, guardia T0 G4) */
  var CSS = [
    '/* ===== C2 Atelier: livelli indipendenti, carte combinazione, contatore (16/12/2026, additivo; solo token esistenti) ===== */',
    '.t2-layers { border: 1px solid var(--t2-line); background: var(--t2-pan); border-radius: var(--t2-r, 14px); padding: .7rem .8rem; margin: .4rem 0 .9rem; }',
    '.t2-ly-list { list-style: none; margin: .4rem 0 0; padding: 0; display: grid; gap: 2px; grid-template-columns: 1fr; }',
    '.t2-ly { display: grid; grid-template-columns: 5.6rem minmax(0, 1fr) auto; gap: .5rem; align-items: center; min-height: 44px; border-top: 1px solid var(--t2-line); }',
    '.t2-ly:first-child { border-top: 0; }',
    '.t2-ly-n { font-size: .78rem; color: var(--t2-dim); }',
    '.t2-ly-v { font-size: .86rem; color: var(--t2-fg); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }',
    '.t2-ly-b { min-height: 44px; min-width: 44px; padding: 0 .7rem; }',
    '.t2-count { margin-left: .5rem; font-size: .72rem; padding: .08rem .5rem; border: 1px solid var(--t2-line); border-radius: 99px; color: var(--t2-gold); font-weight: 600; letter-spacing: .02em; }',
    '.t2-combos { grid-template-columns: 1fr; }',
    '.t2-combo { position: relative; border: 1px solid var(--t2-line); background: var(--t2-pan); border-radius: var(--t2-r, 14px); padding: .7rem .8rem; display: grid; gap: .35rem; }',
    '.t2-combo.on { border-color: var(--t2-gold); }',
    '.t2-dots { display: inline-flex; gap: 4px; }',
    '.t2-dots i { width: 9px; height: 9px; border-radius: 50%; border: 1px solid var(--t2-line); background: transparent; display: inline-block; }',
    '.t2-dots i.on { background: var(--t2-gold); border-color: var(--t2-gold); }',
    '.t2-badge-on { position: absolute; top: .6rem; right: .7rem; font-size: .7rem; color: var(--t2-gold); border: 1px solid var(--t2-gold); border-radius: 99px; padding: 0 .5rem; }',
    '.t2-combo .t2-in { min-height: 40px; }',
    '@media (min-width: 768px) and (min-height: 600px) { .t2-combos { grid-template-columns: repeat(2, minmax(0, 1fr)); } .t2-ly-list { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 1.2rem; } .t2-ly:nth-child(2) { border-top: 0; } }',
    '@media (min-width: 1180px) and (min-height: 600px) { .t2-combos { grid-template-columns: 1fr; } .t2-ly-list { grid-template-columns: 1fr; } }',
    '/* ===== C3 Atelier a tre colonne (≥1180×600): carta + livelli | catalogo | combinazioni + compatibilità. Solo CSS iniettato: tessera2.css resta identico alla baseline (guardia T0 G4) ===== */',
    '.t2-cthumb { display: block; border-radius: 10px; overflow: hidden; border: 1px solid var(--t2-line); background: #0b0b0e; line-height: 0; } .t2-cthumb svg { display: block; width: 100%; height: auto; }',
    '.t2-combo-h { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: .5rem; align-items: center; }',
    '.t2-st { display: inline-flex; align-items: center; gap: .3rem; font-size: .74rem; border: 1px solid var(--t2-line); border-radius: 99px; padding: .1rem .55rem; color: var(--t2-fg); white-space: nowrap; }',
    '.t2-st b { font-weight: 700; font-size: .85rem; } .t2-st-ok b { color: #7fd6a0; } .t2-st-part b { color: var(--t2-gold); } .t2-st-no b { color: #ef8a8a; }',
    '.t2-mx { border: 1px solid var(--t2-line); background: var(--t2-pan); border-radius: var(--t2-r, 14px); padding: .6rem .7rem; margin: .8rem 0; }',
    '.t2-mx > summary { cursor: pointer; font-weight: 600; min-height: 44px; display: flex; align-items: center; gap: .5rem; }',
    '.t2-mx-w { overflow-x: auto; } .t2-mx table { border-collapse: collapse; width: 100%; font-size: .76rem; min-width: 300px; }',
    '.t2-mx th, .t2-mx td { text-align: center; padding: .35rem .25rem; border-top: 1px solid var(--t2-line); } .t2-mx th { color: var(--t2-dim); font-weight: 500; } .t2-mx td:first-child, .t2-mx th:first-child { text-align: left; max-width: 7.5rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '/* C5: la tabella sta SEMPRE nella larghezza disponibile (prima l\'ultima colonna «Effetto» finiva tagliata nella colonna destra a 1440×900) */',
    '.t2-mx table { table-layout: fixed; min-width: 0; } .t2-mx th, .t2-mx td { padding-left: .1rem; padding-right: .1rem; font-size: .72rem; } .t2-mx th:first-child, .t2-mx td:first-child { width: 27%; max-width: none; padding-left: .25rem; } .t2-mx thead th { font-size: .68rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.t2-mx .g-ok { color: #7fd6a0; } .t2-mx .g-no { color: #ef8a8a; } .t2-mx .g-na { color: var(--t2-dim); }',
    '.t2-mx-leg { display: flex; flex-wrap: wrap; gap: .3rem 1rem; margin: .5rem 0 0; padding: 0; list-style: none; font-size: .74rem; color: var(--t2-dim); }',
    '@media (min-width: 1180px) and (min-height: 600px) {',
    '  .t2:has(.t2-body[data-sec="atelier"]) { max-width: 1400px; }',
    '  .t2:has(.t2-body[data-sec="atelier"]) .t2-tabs { max-width: none; }',
    '  .t2-body[data-sec="atelier"] { grid-template-columns: minmax(290px, 26%) minmax(0, 1fr) minmax(300px, 28%); gap: 1.4rem; }',
    '  .t2-body[data-sec="atelier"] .t2-stage { align-self: start; max-height: calc(100vh - 90px); overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }',
    '  .t2-body[data-sec="atelier"] .t2-card { max-width: 100%; }',
    '  #t2Aside { align-self: start; position: sticky; top: 70px; max-height: calc(100vh - 90px); overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; border: 1px solid var(--t2-line); border-radius: var(--t2-r, 14px); padding: .8rem .9rem; background: var(--t2-pan); }',
    '  .t2-cat[data-k="combo"] { display: none; }',
    '  #t2Aside .t2-badge-on { top: .55rem; right: .55rem; background: var(--t2-bg); }',
    '  .t2-body[data-sec="atelier"] .t2-cats { flex-wrap: wrap; overflow: visible; }',
    '  .t2-body[data-sec="atelier"] .t2-cat { flex: 0 1 auto; }',
    '}',
    '/* C5.2: le tessere con icona valgono da 768 px di larghezza, senza soglia di altezza (prima ≥1180×600: con la scala del sistema al 125–150 % il desktop restava alle categorie testuali) */',
    '@media (min-width: 768px) {',
    '  /* categorie come tessere con icona (come le anteprime rev.3) */',
    '  .t2-body[data-sec="atelier"] .t2-cats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }',
    '  .t2-body[data-sec="atelier"] .t2-cat { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .35rem; min-height: 78px; padding: .55rem .4rem; border-radius: 14px; font-size: .8rem; line-height: 1.15; text-align: center; white-space: normal; }',
    '  .t2-body[data-sec="atelier"] .t2-cat .t2-ci { display: inline-flex; width: 30px; height: 30px; align-items: center; justify-content: center; border-radius: 9px; background: rgba(255,255,255,.05); color: var(--t2-gold); }',
    '  .t2-body[data-sec="atelier"] .t2-cat .t2-ci svg { width: 18px; height: 18px; display: block; }',
    '  .t2-body[data-sec="atelier"] .t2-cat.on .t2-ci { background: rgba(26,18,8,.14); color: #1a1208; }',
    '  .t2-body[data-sec="atelier"] .t2-cat[data-k="combo"] { display: none; }',
    '}'
  ].join('\n');
  /* C4: icone originali (tratto, 24×24) delle categorie dell'Atelier; costruite con createElementNS, mai HTML da stringhe */
  var CAT_IC = { Combinazioni: 'M4 7h12v12H4zM8 3h12v12',  Avatar: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.4 3.6-7 8-7s8 2.6 8 7', Stile: 'M4 20l9-9M13 11l3-7 4 4-7 3M4 20l2-5 3 3z', Titoli: 'M5 6h14M12 6v13M9 19h6', Cornici: 'M4 4h16v16H4zM8 8h8v8H8z', Temi: 'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2-.6-1.2 0-2.5 1.5-2.5H17a4 4 0 0 0 4-4c0-5-4-9.5-9-9.5zM8 11h.01M12 8h.01M16 11h.01', Effetti: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 1.8L21.5 18.5l-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z', Sfondi: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M16 9h.01', Copie: 'M8 8h12v12H8zM4 16V4h12' };
  function tiles() {
    Array.prototype.forEach.call(document.querySelectorAll('#t2Cats .t2-cat'), function (b) {
      if (b.querySelector('.t2-ci')) return; var d = CAT_IC[b.textContent]; if (!d) return;
      var NS = 'http://www.w3.org/2000/svg', sp = document.createElement('span'), sv = document.createElementNS(NS, 'svg'), pa = document.createElementNS(NS, 'path'), tx = document.createElement('span');
      sp.className = 't2-ci'; sp.setAttribute('aria-hidden', 'true'); sv.setAttribute('viewBox', '0 0 24 24'); sv.setAttribute('fill', 'none'); sv.setAttribute('stroke', 'currentColor'); sv.setAttribute('stroke-width', '1.7'); sv.setAttribute('stroke-linecap', 'round'); sv.setAttribute('stroke-linejoin', 'round'); sv.setAttribute('focusable', 'false');
      pa.setAttribute('d', d); sv.appendChild(pa); sp.appendChild(sv); tx.textContent = b.textContent; b.textContent = ''; b.appendChild(sp); b.appendChild(tx);
    });
  }
  var mo = null;
  function watchTiles(on) {
    if (!on) { if (mo) { mo.disconnect(); mo = null; } return; }
    tiles(); var bd = document.getElementById('t2Body'); if (!bd || mo || !W.MutationObserver) return;
    mo = new W.MutationObserver(function () { if (!document.getElementById('t2Body')) { watchTiles(false); return; } tiles(); }); mo.observe(bd, { childList: true, subtree: true });
  }
  function ensureCss() { if (document.getElementById('t2-c2-css')) return; var st = document.createElement('style'); st.id = 't2-c2-css'; st.textContent = CSS; document.head.appendChild(st); }
   /* last: livelli prima dell'ultima applicazione (solo in memoria: «Ripristina») */
  function summary(L) {
    var p = [];
    if (L.sfondo && (L.sfondo.a || L.sfondo.b)) p.push('sfondo ' + (L.sfondo.a || L.sfondo.b));
    if (L.cornice && (L.cornice.r || L.cornice.f)) p.push('cornice ' + (L.cornice.r || L.cornice.f));
    if (L.titolo && L.titolo.modo === 'personale' && L.titolo.testo) p.push('titolo «' + L.titolo.testo + '»'); else if (L.titolo && L.titolo.r) p.push('titolo ' + L.titolo.r);
    if (L.effetti && (L.effetti.r || L.effetti.x)) p.push('effetto ' + (L.effetti.r || L.effetti.x));
    if (L.emblema && L.emblema.emx !== null && L.emblema.emx !== undefined) p.push('emblema ' + L.emblema.emx);
    return p.join(' · ') || 'composizione predefinita';
  }
  /* Livelli indipendenti (rev.3): ogni livello della composizione con il suo valore e il salto alla scheda che lo modifica. Sola lettura della composizione salvata. */
  var LV = [['sfondo', 'Sfondo', 'sfondo'], ['cornice', 'Cornice', 'cornice'], ['colori', 'Colori', 'tema'], ['titolo', 'Titolo', 'titolo'], ['emblema', 'Emblema', 'stile'], ['effetti', 'Effetti', 'effetto'], ['animazioni', 'Animazioni', 'sfondo'], ['vetrina', 'Vetrina', 'stile']];
  function nice(t) { t = String(t || '').replace(/^(titolo|cornice|sfondo|effetto|tema)-/, '').replace(/[-_]+/g, ' ').trim(); return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
  function lvText(L, k) {
    var r = lvRaw(L, k); return /^Predefinit|^Nessun|^Automatic|^Ufficiale|^Personalizzat|slot$|^«/.test(r) ? r : nice(r);
  }
  function lvRaw(L, k) {
    var v = L && L[k]; if (!v) return 'Predefinito';
    if (k === 'sfondo') return v.a || v.b || 'Predefinito'; if (k === 'cornice') return v.r || v.f || 'Predefinita';
    if (k === 'titolo') return v.modo === 'personale' && v.testo ? '«' + v.testo + '»' : (v.r || 'Ufficiale');
    if (k === 'effetti') return v.r || v.x || 'Nessuno'; if (k === 'emblema') return v.emx !== null && v.emx !== undefined ? String(v.emx) : 'Predefinito';
    if (k === 'animazioni') return v.m || v.a || 'Automatiche'; if (k === 'colori') return v.t || v.r || (v.p ? 'Personalizzati' : 'Predefiniti'); if (k === 'vetrina') return Array.isArray(v.s) ? (v.s.filter(Boolean).length + '/6 slot') : 'Predefinita';
    return 'Predefinito';
  }
  function dots(L) { var d = document.createElement('span'); d.className = 't2-dots'; d.setAttribute('aria-hidden', 'true'); LV.forEach(function (l) { var i = document.createElement('i'); var v = L && L[l[0]]; i.className = v && lvText(L, l[0]) !== 'Predefinito' && lvText(L, l[0]) !== 'Predefinita' ? 'on' : ''; d.appendChild(i); }); return d; }
  function layersPanel(body, x, comp) {
    var el = x.el, box = el('section', 't2-layers'); box.setAttribute('aria-label', 'Livelli della composizione');
    box.appendChild(el('h4', 't2-h4 t2-h4n', 'Livelli attivi'));
    var ul = el('ul', 't2-ly-list'); LV.forEach(function (l) {
      var li = el('li', 't2-ly'), t = el('span', 't2-ly-n', l[1]), v = el('span', 't2-ly-v', lvText(comp.layers, l[0]));
      var b = x.button('Modifica', 't2-ghost t2-ly-b', function () { if (x.go) x.go(l[2]); }); b.setAttribute('aria-label', 'Modifica ' + l[1].toLowerCase());
      li.appendChild(t); li.appendChild(v); li.appendChild(b); ul.appendChild(li); });
    box.appendChild(ul); body.appendChild(box);
  }
  /* Compatibilità REALE di una combinazione con ciò che l'utente ha sbloccato oggi (dry-run di constrain/realOk, nessuna scrittura):
     ✓ = tutti gli elementi usabili · ◐ = applicabile in parte (gli elementi non sbloccati restano come prima, mai equipaggiati) · ✕ = nessun elemento impostato è applicabile. */
  var MX = [['sfondo.a', 'Sfondo'], ['sfondo.t', 'Tema'], ['cornice.r', 'Cornice'], ['titolo.r', 'Titolo'], ['effetti.r', 'Effetto']];
  function pick(L, k) { var p = k.split('.'); return L[p[0]] ? L[p[0]][p[1]] : null; }
  function compat(layers) {
    var cur = S.load().layers, k = C.constrain(layers, cur, S.realOk), L = C.saneLayers(layers), set = 0, ok = 0, cells = [];
    MX.forEach(function (m) { var v = pick(L, m[0]); if (v === null || v === undefined) { cells.push('na'); return; } set++; if (k.dropped.indexOf(m[0]) >= 0) cells.push('no'); else { ok++; cells.push('ok'); } });
    var st = !set || ok === set ? 'ok' : ok ? 'part' : 'no';
    return { st: st, cells: cells, set: set, ok: ok, txt: st === 'ok' ? 'Applicabile per intero' : st === 'part' ? 'Applicabile in parte: gli elementi non ancora sbloccati restano come prima' : 'Nessun elemento della combinazione è ancora sbloccato' };
  }
  var GL = { ok: '✓', part: '◐', no: '✕', na: '–' };
  function chip(x, cp) { var c = x.el('span', 't2-st t2-st-' + cp.st), g = x.el('b', '', GL[cp.st]); g.setAttribute('aria-hidden', 'true'); c.appendChild(g); c.appendChild(document.createTextNode(cp.st === 'ok' ? 'Completa' : cp.st === 'part' ? 'Parziale' : 'Bloccata')); c.title = cp.txt; c.setAttribute('aria-label', cp.txt); return c; }
  function matrix(body, x, combos) {
    if (!combos.length) return; var el = x.el, d = el('details', 't2-mx'); d.open = true; var sm = el('summary', '', 'Matrice di compatibilità'); d.appendChild(sm);
    var w = el('div', 't2-mx-w'), t = document.createElement('table'), cap = document.createElement('caption'); cap.className = 't2-dim'; cap.style.cssText = 'text-align:left;font-size:.74rem;padding:.2rem 0'; cap.textContent = 'Ogni combinazione confrontata con gli elementi che hai sbloccato adesso'; t.appendChild(cap);
    var hr = document.createElement('tr'); ['Combinazione'].concat(MX.map(function (m) { return m[1]; })).forEach(function (h) { var th = document.createElement('th'); th.scope = 'col'; th.textContent = h; hr.appendChild(th); }); var th0 = document.createElement('thead'); th0.appendChild(hr); t.appendChild(th0);
    var tb = document.createElement('tbody'); combos.forEach(function (c) { var cp = compat(c.layers), tr = document.createElement('tr'), n = document.createElement('th'); n.scope = 'row'; n.textContent = c.nome; n.title = c.nome; tr.appendChild(n);
      cp.cells.forEach(function (k, i) { var td = document.createElement('td'); td.className = 'g-' + k; td.textContent = GL[k]; td.setAttribute('aria-label', MX[i][1] + ': ' + (k === 'ok' ? 'usabile' : k === 'no' ? 'non ancora sbloccato, resta come prima' : 'non impostato')); tr.appendChild(td); }); tb.appendChild(tr); }); t.appendChild(tb); w.appendChild(t); d.appendChild(w);
    var lg = document.createElement('ul'); lg.className = 't2-mx-leg'; [['✓', 'usabile'], ['◐', 'applicabile in parte (gli elementi bloccati restano come prima)'], ['✕', 'non ancora sbloccato'], ['–', 'non impostato']].forEach(function (a) { var li = document.createElement('li'); li.textContent = a[0] + ' ' + a[1]; lg.appendChild(li); }); d.appendChild(lg);
    var nt = el('p', 't2-dim t2-note', 'La leggibilità del testo è garantita dal pannello della carta: nessuna combinazione la peggiora. Qui conta solo ciò che hai già ottenuto.'); d.appendChild(nt); body.appendChild(d);
  }
  function wide() { try { return W.matchMedia('(min-width:1180px) and (min-height:600px)').matches; } catch (e) { return false; } }
  /* Colonna destra dell'Atelier su iPad orizzontale e desktop: livelli sotto la carta, combinazioni e matrice a destra. Altrove resta la scheda «Combinazioni». */
  var mqL = null, lastX = null;
  function side(on, stage, body, x) {
    lastX = x; if (!mqL) { try { var mq = W.matchMedia('(min-width:1180px) and (min-height:600px)'); mqL = function () { if (document.getElementById('t2Body') && document.getElementById('t2Body').getAttribute('data-sec') === 'atelier' && lastX) lastX.rerender(); }; if (mq.addEventListener) mq.addEventListener('change', mqL); } catch (e) {} }
    var lay = document.getElementById('t2Lay'), as = document.getElementById('t2Aside');
    if (!on || !wide() || !C || !S || !stage || !body) { if (lay) lay.remove(); if (as) as.remove(); if (on && W.innerWidth >= 768) { ensureCss(); watchTiles(true); } else watchTiles(false); return; }
    ensureCss(); S.reconcile(); watchTiles(true);
    Array.prototype.forEach.call(document.querySelectorAll('.t2-cat'), function (b) { if (b.textContent === 'Combinazioni') { b.setAttribute('data-k', 'combo'); if (b.classList.contains('on')) { x.go('avatar'); } } });   /* in 3 colonne le combinazioni stanno a destra: la scheda omonima non serve */
    if (!lay) { lay = document.createElement('div'); lay.id = 't2Lay'; stage.appendChild(lay); } lay.textContent = '';
    if (!as) { as = document.createElement('aside'); as.id = 't2Aside'; as.setAttribute('aria-label', 'Combinazioni e compatibilità'); body.appendChild(as); } as.textContent = '';
    layersPanel(lay, x, S.load()); render(as, x, { noLayers: true });
  }
  function render(body, x, opts) {
    ensureCss();
    if (!C || !S) { body.appendChild(x.el('p', 't2-dim', 'Il servizio delle combinazioni non è ancora pronto: riprova tra un istante.')); return; }
    S.reconcile(); var comp = S.load(), el = x.el;
    if (!(opts && opts.noLayers)) layersPanel(body, x, comp);
    var hh = el('h4', 't2-h4 t2-h4n', 'Combinazioni salvate'); var cn = el('span', 't2-count', comp.combos.length + '/' + C.MAX_COMBOS); cn.setAttribute('aria-label', comp.combos.length + ' combinazioni su ' + C.MAX_COMBOS); hh.appendChild(cn); body.appendChild(hh);
    body.appendChild(el('p', 't2-dim t2-note', 'Una combinazione conserva sfondo, cornice, colori, titolo, emblema, effetti, animazioni e vetrina. L’anteprima non salva nulla; gli elementi non ancora sbloccati non vengono mai applicati.'));
    var row = el('div', 't2-row'), nm = el('input', 't2-in'); nm.type = 'text'; nm.maxLength = 60; nm.placeholder = 'Nome (facoltativo)'; nm.setAttribute('aria-label', 'Nome della combinazione');
    var sv = x.button('Salva composizione attuale', 't2-primary', function () { var r = S.saveCombo(nm.value); if (!r.ok) { x.toast('Hai già ' + C.MAX_COMBOS + ' combinazioni: eliminane una per salvarne un’altra.'); return; } x.toast('Combinazione salvata'); x.rerender(); });
    if (comp.combos.length >= C.MAX_COMBOS) { sv.disabled = true; sv.setAttribute('aria-disabled', 'true'); }
    row.appendChild(nm); row.appendChild(sv); body.appendChild(row);
    if (last) body.appendChild(x.button('Ripristina com’era prima dell’ultima applicazione', 't2-ghost', function () { var L = last; last = null; var r = S.apply(L); x.toast(r.ok ? 'Ripristinato' : 'Ripristino non riuscito'); x.reload(); }));
    if (!comp.combos.length) { body.appendChild(el('p', 't2-dim', 'Nessuna combinazione salvata: personalizza la Tessera e salvala qui per ritrovarla.')); return; }
    var list = el('ul', 't2-combos'); list.style.cssText = 'list-style:none;padding:0;margin:8px 0;display:grid;gap:10px';
    comp.combos.forEach(function (c) {
      var act = W.tvaT2Comp.hash(c.layers) === W.tvaT2Comp.hash(comp.layers), li = el('li', 't2-combo' + (act ? ' on' : '')), t = el('strong', '', c.nome); var th = x.thumb ? x.thumb(c.layers, 'cb' + c.id) : ''; if (th) { var tw = x.el('span', 't2-cthumb'); tw.innerHTML = th; tw.setAttribute('aria-hidden', 'true'); li.appendChild(tw); }   /* SVG generato dall'app dalla carta dell'utente, mai markup da dati */
      var hd = x.el('div', 't2-combo-h'); hd.appendChild(t); hd.appendChild(chip(x, compat(c.layers))); li.appendChild(hd); li.appendChild(dots(c.layers)); if (act) li.appendChild(el('span', 't2-badge-on', 'Attiva')); li.appendChild(el('small', 't2-dim', summary(c.layers)));
      var acts = el('div', 't2-row');
      acts.appendChild(x.button('Anteprima', 't2-ghost', function () { x.preview(c.layers); x.toast('Anteprima sulla Tessera: nulla è stato salvato'); }));
      acts.appendChild(x.button('Applica', 't2-primary', function () { last = S.load().layers; var r = S.apply(c.layers); x.toast(r.ok ? (r.dropped.length || r.skipped.length ? 'Applicata: alcuni elementi non sbloccati sono stati lasciati come prima' : 'Combinazione applicata') : 'Applicazione non riuscita'); x.reload(); }));
      var ren = el('input', 't2-in'); ren.type = 'text'; ren.maxLength = 60; ren.value = c.nome; ren.setAttribute('aria-label', 'Rinomina ' + c.nome);
      acts.appendChild(x.button('Rinomina', 't2-ghost', function () { S.renameCombo(c.id, ren.value); x.rerender(); }));
      acts.appendChild(x.button('Elimina', 't2-ghost', function () { S.removeCombo(c.id); x.toast('Combinazione eliminata'); x.rerender(); }));
      li.appendChild(ren); li.appendChild(acts); list.appendChild(li);
    });
    body.appendChild(list); matrix(body, x, comp.combos);
  }
  W.tvaT2Combo = { render: render, summary: summary, side: side, compat: compat };
})(window);

/* FE.4 (26/12/2026): carica il livello premium della Tessera (sola presentazione). Non modifica tessera2.css/core/sfondi/scene5 né il loader di index.html. */
(function (W) { 'use strict'; try { var D = W.document; if (W.TvaFe4 || D.getElementById('t4Js')) return; var B = (D.querySelector('meta[name="tva-build"]') || {}).content || 'x'; var s = D.createElement('script'); s.id = 't4Js'; s.src = 'tessera2/fe4.js'; s.async = true; D.body.appendChild(s); } catch (e) {} })(window);
