/* TVA Quiz 2.0 · Q7 — «Varco TVA»: livello di presentazione (strangler). Nessuna regola di gioco, nessun XP/PC, nessuna scrittura nel registro v2.
   Il motore disegna le schermate come sempre; dopo ogni disegno `after()` le rifinisce (icone, emblemi, copertine, navigazione, sezioni).
   Se questo file non si carica, il Quiz resta quello di Q6 (la navigazione torna a 4 voci per via di TAB, il resto è identico).
   Unica scrittura: preferenza locale del tema `tva-quiz-theme` (auto|light|dark), mai nel profilo, nel backup o nella sincronizzazione. */
(function (root) {
  'use strict';
  var KEY = 'tva-quiz-theme', X = null, I = root.tvaQuizIcons, mq = null;
  /* Final Device Polish — DECISIONE DEFINITIVA: la prima apertura è SCURA, indipendentemente dal tema del dispositivo. Una scelta esplicita (auto|light|dark) già salvata non viene mai
     cancellata né riscritta; un valore assente o non valido vale «dark» ma NON viene scritto (così «nessuna scelta» resta distinguibile da «Automatico scelto»). */
  function lsGet() { try { var d = root.localStorage.getItem('tva-ds-theme'); var v = (d === 'auto' || d === 'light' || d === 'dark') ? d : root.localStorage.getItem(KEY); return v === 'auto' || v === 'light' || v === 'dark' ? v : 'dark'; } catch (e) { return 'dark'; } }
  function lsSet(v) { try { root.localStorage.setItem(KEY, v); root.localStorage.setItem('tva-ds-theme', v); } catch (e) { } }
  function resolved(pref) { return pref === 'light' || pref === 'dark' ? pref : (root.matchMedia && root.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'); }
  function applyTheme(pref) {
    var r = resolved(pref || lsGet()), d = document.documentElement;
    d.setAttribute('data-qv', '1'); d.setAttribute('data-qv-theme', r);
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', r === 'light' ? '#efe4c9' : '#101014');
    var c = document.querySelector('meta[name=color-scheme]'); if (c) c.setAttribute('content', 'dark light');
    return r;
  }
  function watchSystem() { if (!root.matchMedia || mq) return; mq = root.matchMedia('(prefers-color-scheme: light)'); var f = function () { if (lsGet() === 'auto') applyTheme('auto'); }; if (mq.addEventListener) mq.addEventListener('change', f); else if (mq.addListener) mq.addListener(f); }
  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function swapFirst(btn, node) { var f = btn.firstElementChild; if (f && f.getAttribute('aria-hidden') === 'true') btn.replaceChild(node, f); else btn.insertBefore(node, btn.firstChild); }
  function ic(n, px) { return I.ic(n, px); }
  function gradeNow() { try { var H = root.TVACarr; return H ? H.state() : null; } catch (e) { return null; } }

  /* ---- intestazione comune: marchio + titolo + Impostazioni ---- */
  function head(title, extra) {
    var h = X.h, b = h('button', { type: 'button', class: 'iconbtn', id: 'btnSettings', 'aria-label': 'Impostazioni', onclick: function () { X.go('settings'); } }, [ic('settings', 22)]);
    var mark = I.grade(8, 32); mark.setAttribute('class', 'qv-mark qv-grade'); mark.removeAttribute('role'); mark.setAttribute('aria-hidden', 'true');
    return h('div', { class: 'qv-head' }, [mark, h('span', { class: 'qv-ttl' }, [title || 'TVA Quiz Marvel'])].concat(extra || [], [b]));
  }
  function seg(items, active, onpick, label) {
    var h = X.h, row = h('div', { class: 'qv-seg' + (items.length >= 4 ? ' qv-seg-grid' : ''), role: 'group', 'aria-label': label || 'Sezioni' });
    items.forEach(function (it) { row.appendChild(h('button', { type: 'button', 'data-sec': it[0], 'aria-pressed': it[0] === active ? 'true' : 'false', onclick: function () { onpick(it[0], row); } }, [it[1]])); });
    return row;
  }
  function setPressed(row, key) { $$('button', row).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-sec') === key ? 'true' : 'false'); }); }

  /* ---- navigazione ---- */
  var NAVIC = { home: 'play', camp: 'camp', coll: 'coll', stats: 'stats' };
  function nav(app) {
    $$('.tabs button', app).forEach(function (b) { var k = (b.id || '').replace('tab-', ''), l = b.textContent; if (!NAVIC[k] || $('.qv-ic', b)) return; b.textContent = ''; b.appendChild(ic(NAVIC[k], 24)); b.appendChild(document.createTextNode(l)); });
  }

  /* ---- singole schermate ---- */
  var MODEIC = { 'mode-sfida': 'sfida', 'mode-misto': 'misto', 'mode-categoria': 'categoria', 'mode-allenamento': 'allenamento', 'btnDuel': 'codice', 'mode-rapida': 'rapida', 'mode-ascesa': 'ascesa', 'mode-sopravvivenza': 'sopravvivenza' };
  var TILEIC = { btnCamp: 'camp', btnDaily: 'daily', 'mode-cpu': 'duello', missionTile: 'flag' };
  function home(app, main) {
    var h = X.h, first = main.firstElementChild, sndBtn = $('#btnSnd', main), g = gradeNow();
    if (sndBtn) { var on = sndBtn.getAttribute('aria-pressed') === 'true'; sndBtn.textContent = ''; sndBtn.appendChild(ic(on ? 'soundOn' : 'soundOff', 22)); }
    var hd = head('TVA Quiz Marvel', sndBtn ? [sndBtn] : []); main.insertBefore(hd, main.firstChild);
    if (first && first.classList.contains('topbar')) { var ct = $('#chipTitle', first); if (ct) ct.textContent = ct.textContent.replace(/^🏅\s*/, ''); var cs = $('#chipSeals', first); if (cs) { var n = cs.textContent.replace(/[^\d]/g, ''); cs.textContent = ''; cs.appendChild(ic('shield', 14)); cs.appendChild(document.createTextNode(' ' + n)); cs.setAttribute('aria-label', 'Sigilli giornalieri: ' + n); } first.style.flexWrap = 'wrap'; }
    if (g) {
      var gc = h('button', { type: 'button', class: 'qv-grade-chip', id: 'qvGradeChip', 'aria-label': 'Grado ' + g.grade.n + ' di 8: ' + g.grade.name + ', ' + g.pc.total + ' Punti Carriera. Apri La mia Carriera', onclick: function () { X.go('carriera'); } }, [I.grade(g.grade.n, 34), h('span', {}, [h('b', {}, [g.grade.name]), h('small', {}, [g.pc.total + ' Punti Carriera'])])]);
      main.insertBefore(gc, hd.nextSibling);
    }
    var hero = $('.hero', main); if (hero) hero.classList.add('qv-hero-col');
    var rs = $('#btnResume', main); if (rs) { var tn = rs.firstChild; if (tn && tn.nodeType === 3) tn.nodeValue = tn.nodeValue.replace(/^▶\s*/, ''); rs.insertBefore(ic('play', 20), rs.firstChild); }
    var wh = $('#btnWheel', main); if (wh) swapFirst(wh, ic('ruota', 24));
    Object.keys(MODEIC).forEach(function (id) { var b = $('#' + id, main); if (b) swapFirst(b, ic(MODEIC[id], 24)); });
    Object.keys(TILEIC).forEach(function (id) { var b = $('#' + id, main); if (b && !$('.qv-ic', b)) { var s = ic(TILEIC[id], 20); s.style.cssText = 'position:absolute;right:10px;top:10px;opacity:.9'; b.style.position = 'relative'; b.appendChild(s); } });
    /* Final Device Polish: tutte le modalità in UNA griglia adattiva di pulsanti uniformi (prima: 5 + 3 in due blocchi di dimensioni diverse); nessuna modalità eliminata */
    var mods = $$('.modes', main); if (mods.length) {
      var mg = h('div', { class: 'qv-modegrid', id: 'qvModes', role: 'group', 'aria-label': 'Modalità di gioco' });
      mods.forEach(function (m) { [].slice.call(m.children).forEach(function (b) { b.classList.add('qv-modebtn'); var lab = b.lastChild; if (lab && lab.nodeType === 3) { var sp = h('span', { class: 'qv-modelab' }, [lab.nodeValue]); b.replaceChild(sp, lab); } var mid = (b.id || '').replace('mode-', ''); if (MODEC[mid]) b.style.setProperty('--mc', MODEC[mid]); mg.appendChild(b); }); });
      main.insertBefore(h('h3', { class: 'qv-sec-t', id: 'qvModesT' }, ['Modalità di gioco']), mods[0]); main.insertBefore(mg, mods[0]); mods.forEach(function (m) { m.remove(); });
    }
    if (rs) rs.classList.add('qv-resume'); if (wh) wh.classList.add('qv-wheel');
  }
  function camp(app, main) {
    main.classList.add('camp-s'); main.insertBefore(head(), main.firstChild);
    $$('.wcard', main).forEach(function (b) {
      var wid = (b.id || '').replace('world-', ''), c = b.style.getPropertyValue('--c') || '#d2b184', lock = b.classList.contains('lock'), sp = $('.sp', b);
      b.insertBefore(I.cover(wid, null, c.trim(), lock ? 'lock' : ''), b.firstChild);
      if (lock && sp) { var st = sp.lastElementChild; if (st) st.textContent = st.textContent.replace(/^🔒\s*/, 'Bloccato · '); }
    });
  }
  /* Etichette dei nodi: posizione scelta senza collisioni con nodi, altre etichette e bordi della mappa (candidati in ordine di preferenza; se nessuno è perfetto, il meno sovrapposto) */
  var PLK = { boss: ['b', 'r', 'l', 't'], optL: ['ob', 'r', 't', 'ot', 'b', 'l'], optR: ['obr', 'l', 't', 'otr', 'b', 'r'], chL: ['r', 'b', 't', 'l', 'ob', 'obr', 'ot', 'otr'], chR: ['l', 'b', 't', 'r', 'obr', 'ob', 'otr', 'ot'] };
  function placeLabels(main) {
    var map = $('#map', main); if (!map || !map.isConnected) return;
    var nodes = $$('.node', map), W = [132, 100, 76, 60, 46], done = [], rm = map.getBoundingClientRect();
    function ov(a, b) { var w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return w > 2 && h > 2 ? w * h : 0; }
    function score(n, nl) { var a = nl.getBoundingClientRect(), sc = 0; if (a.left < rm.left || a.right > rm.right) sc += 5000 + Math.abs(Math.min(0, a.left - rm.left)) * 50 + Math.max(0, a.right - rm.right) * 50;
      nodes.forEach(function (k) { if (k !== n) sc += ov(a, k.getBoundingClientRect()); }); done.forEach(function (d) { sc += ov(a, d.getBoundingClientRect()); }); return sc; }
    var order = nodes.slice().sort(function (a, b) { return (a.id === 'node-boss' ? -1 : 0) - (b.id === 'node-boss' ? -1 : 0); });
    order.forEach(function (n) {
      var nl = $('.nl', n); if (!nl) return; var best = null, kinds = PLK[nl.getAttribute('data-k')] || PLK.chL;
      outer: for (var wi = 0; wi < W.length; wi++) for (var ki = 0; ki < kinds.length; ki++) {
        nl.className = 'nl qv-nl-' + kinds[ki]; nl.style.setProperty('--nlw', W[wi] + 'px'); var sc = score(n, nl) + wi * 3 + ki;
        if (!best || sc < best.sc) best = { sc: sc, k: kinds[ki], w: W[wi] }; if (sc < 4) break outer;
      }
      nl.className = 'nl qv-nl-' + best.k; nl.style.setProperty('--nlw', best.w + 'px'); done.push(nl);
    });
    if (!map.__qvLay) { map.__qvLay = 1; var again = function () { if (map.isConnected) placeLabels(main); else window.removeEventListener('resize', again); }; window.addEventListener('resize', again); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (map.isConnected) placeLabels(main); }); }
  }
  function world(app, main) {
    var wid = X.cur().w; if (!wid || $('.qv-cover', main)) return;
    $$('.node .ni', main).forEach(function (e) { if (/🔒/.test(e.textContent)) { e.textContent = ''; e.appendChild(ic('lock', 20)); } });
    var v = null, c = '#d2b184'; try { v = X.E.campaignView().filter(function (w) { return w.id === wid; })[0]; if (v) c = v.cat === 'mix' ? '#d2b184' : X.color(v.cat); } catch (e) { }
    /* Final Device Polish — mappa: nomi COMPLETI (l'engine li tronca a 10/14 caratteri), etichetta accanto al nodo verso il centro, mai sopra i nodi vicini */
    var byId = {}; if (v) { v.levels.forEach(function (l) { byId[l.id] = l; }); }
    $$('.node', main).forEach(function (n) {
      var nl = $('.nl', n); if (!nl) return; var id = n.getAttribute('data-id'), l = id ? byId[id] : null, isBoss = n.id === 'node-boss', left = parseFloat(n.style.left) || 50;
      var nm = isBoss ? (v && v.boss ? v.boss.name : '') : (l ? l.name : txt(nl)), stars = l && l.stars ? '★★★'.slice(0, l.stars) : '', hold = isBoss ? (v && v.boss && v.boss.defeated ? 'superata' : v && v.boss && v.boss.unlocked ? 'pronta' : 'bloccata') : '';
      nl.textContent = ''; nl.appendChild(X.h('span', { class: 'qv-nm' }, [nm])); if (stars) nl.appendChild(X.h('span', { class: 'qv-ns' }, [stars])); else if (hold) nl.appendChild(X.h('span', { class: 'qv-ns' }, [hold]));
      nl.setAttribute('data-k', isBoss ? 'boss' : n.classList.contains('opt') ? 'opt' + (left < 50 ? 'L' : 'R') : left < 50 ? 'chL' : 'chR');
    });
    placeLabels(main);
    /* scheda livello: compatta, richiudibile, non copre l'esplorazione (si trasforma in una barra bassa; i dettagli si aprono a richiesta) */
    var sheet = $('#sheet', main);
    if (sheet && !$('.qv-sheetdock', main)) {
      var open = X.cur().sheetOpen === true, dock = X.h('div', { class: 'qv-sheetdock', 'data-open': open ? 'true' : 'false' });
      var tg = X.h('button', { type: 'button', class: 'qv-sheet-tg', id: 'qvSheetTg', 'aria-expanded': open ? 'true' : 'false', 'aria-controls': 'sheet', 'aria-label': 'Dettagli del livello', onclick: function () { var o = dock.getAttribute('data-open') !== 'true'; dock.setAttribute('data-open', o ? 'true' : 'false'); tg.setAttribute('aria-expanded', o ? 'true' : 'false'); X.cur().sheetOpen = o; tg.lastChild.nodeValue = o ? 'Riduci' : 'Dettagli'; } }, [ic('chevron', 16), open ? 'Riduci' : 'Dettagli']);
      sheet.parentNode.insertBefore(dock, sheet); dock.appendChild(tg); dock.appendChild(sheet);
    }
    var cv = I.cover(wid, null, c, ''); cv.classList.add('qv-cover-w'); var k = main.firstElementChild; main.insertBefore(cv, k);
  }
  function stats(app, main) {
    var h = X.h; main.classList.add('stat-s'); main.insertBefore(head(), main.firstChild);
    ['#spoilCard', '#reportCard', '#btnReset'].forEach(function (s) { var e = $(s, main); if (e) e.remove(); });
    var sb = $('#btnSound', main); if (sb && sb.parentNode) sb.parentNode.remove();
    var ce = $('#carEntry', main), g = gradeNow();
    if (ce && g) {
      ce.textContent = '';
      ce.appendChild(h('div', { class: 'qv-carhero' }, [I.grade(g.grade.n, 72), h('div', { class: 'sp' }, [h('div', { class: 'kicker' }, ['Carriera Quiz · Grado ' + g.grade.n + ' di 8']), h('b', { style: 'font:700 18px Georgia,serif' }, [g.grade.name]), h('div', { class: 'srcl' }, [g.pc.total + ' Punti Carriera'])])]));
      ce.appendChild(h('button', { type: 'button', class: 'btn pri', id: 'btnCarriera', style: 'margin-top:10px', onclick: function () { X.go('carriera'); } }, ['Apri La mia Carriera']));
    }
  }
  function coll(app, main) {
    var h = X.h; main.insertBefore(head(), main.firstChild);
    $$('.ach .ic', main).forEach(function (e) { var lock = e.parentNode.classList.contains('lock'); e.textContent = ''; e.appendChild(ic(lock ? 'lock' : 'medal', 26)); });
    var h2 = $('h2', main);
    var card = h('div', { class: 'card', id: 'qvSala' }, [h('div', { class: 'qv-cont' }, [I.trophy('conoscenza', 2, 'on', 44), h('div', { class: 'sp' }, [h('b', {}, ['Sala dei trofei']), h('div', { class: 'srcl' }, ['I 60 trofei della Carriera Quiz, con condizioni e stato.'])])]), h('button', { type: 'button', class: 'btn', id: 'btnSala', style: 'margin-top:10px', onclick: function () { X.go('carriera', { sec: 'trofei' }); } }, ['Apri la Sala dei trofei'])]);
    var p = $('p.srcl', main); (p || h2).insertAdjacentElement('afterend', card);
  }
  var GN = { conoscenza: 'Conoscenza', precisione: 'Precisione', campagna: 'Campagna', specializzazioni: 'Specializzazioni', combo: 'Serie e Ruota', prove: 'Prove Supreme', duelli: 'Duelli', esplorazione: 'Esplorazione' };
  var CATG = ['S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08'];
  function carState() { try { return root.TVACarr ? root.TVACarr.state() : null; } catch (e) { return null; } }
  function trArt(t, px) { var T = root.tvaQuizTrophies; return T ? T.art(t, px) : I.trophy(t.g, 0, t.earned ? 'on' : t.reachable === false ? 'na' : 'off', px); }
  function ringSvg(fr, px, label) {   /* anello di avanzamento (decorativo: il valore è anche in testo) */
    var r = 15.5, L = 2 * Math.PI * r, d = (Math.max(0, Math.min(1, fr)) * L).toFixed(2);
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 36 36'); s.setAttribute('width', px); s.setAttribute('height', px); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'qv-ring');
    s.innerHTML = '<circle cx="18" cy="18" r="' + r + '" fill="none" stroke="var(--qv-line2)" stroke-width="3"/>' + (fr > 0 ? '<circle cx="18" cy="18" r="' + r + '" fill="none" stroke="var(--qv-gold)" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + d + ' ' + L.toFixed(2) + '" transform="rotate(-90 18 18)"/>' : '');
    return s;
  }
  function carriera(app, main) {
    var hero = $('#carHero', main); if (!hero) { if (!$('.qv-head', main)) main.insertBefore(head(), main.firstChild); return; }
    if ($('.qv-head', main) || $('.qv-seg', main)) return;
    var h = X.h, S = carState(); main.classList.add('car-s');
    /* --- Grado: emblema, PC, prossimo obiettivo --- */
    var kn = $('.kicker', hero), n = kn ? (/Grado (\d)/.exec(kn.textContent) || [0, 1])[1] | 0 : 1;
    hero.classList.add('qv-carhero'); var box = h('div', { class: 'sp' }); while (hero.firstChild) box.appendChild(hero.firstChild); hero.appendChild(I.grade(n, 96)); hero.appendChild(box);
    if (S && S.trophies) {
      var near = S.trophies.filter(function (t) { return !t.earned && t.reachable !== false && t.need > 0 && t.have < t.need; }).sort(function (a, b) { return b.have / b.need - a.have / a.need; })[0];
      if (near) box.appendChild(h('div', { class: 'qv-next', id: 'qvNextGoal' }, [h('div', { class: 'qv-fs-l' }, ['Trofeo più vicino']), h('div', { class: 'qv-next-r' }, [trArt(near, 40), h('div', { class: 'sp' }, [h('b', {}, [near.name]), h('small', {}, [near.cond]), h('span', { class: 'bar', 'aria-hidden': 'true' }, [h('i', { style: 'width:' + Math.round(100 * Math.min(1, near.have / near.need)) + '%' })])]), h('b', { class: 'qv-next-n' }, [near.have + '/' + near.need])])]));
    }
    var onnSum = null, WN0 = root.tvaCarriera && root.tvaCarriera.WNAME || {}, onn = $('#carOnn', main); if (onn) { onn.classList.add('qv-onn'); var ok = 0, all = 0; $$('.car-req', onn).forEach(function (r) { all++; var d = r.classList.contains('ok'); if (d) ok++; var m = r.firstElementChild; if (m) { m.textContent = ''; m.appendChild(ic(d ? 'check' : 'lock', 18)); } var v = /(\d+) \/ (\d+)/.exec(txt(r.lastElementChild)); if (v) r.appendChild(h('span', { class: 'bar', 'aria-hidden': 'true' }, [h('i', { style: 'width:' + Math.round(100 * Math.min(1, v[1] / Math.max(1, v[2]))) + '%' })])); }); var k = $('.kicker', onn); if (k) k.textContent = 'Requisiti dell’Onnisciente · ' + ok + ' di ' + all; onnSum = { ok: ok, all: all };
      var rule = null, cg = h('div', { class: 'qv-onn-cats', role: 'list' }), its = S && S.onn && S.onn.items ? S.onn.items.filter(function (i) { return /^cat-/.test(i.id); }) : [];
      var ROWS = {}; $$('.car-req', onn).forEach(function (r) { var lab = r.children[1], m = lab && /^([^:]+): (\d+ concetti padroneggiati.*)$/.exec(txt(lab)); if (!m) return; rule = rule || m[2]; lab.textContent = m[1]; r.classList.add('qv-onn-cat'); ROWS[m[1]] = r; r.remove(); });
      if (rule && its.length) {
        var tm = /(\d+) concetti.*?(\d+) % su .*?(\d+) risposte/.exec(rule) || [0, 25, 75, 50], TM = +tm[1], TP = +tm[2], TA = +tm[3];
        its.forEach(function (it) {
          var cat = it.id.replace('cat-', ''), nm = WN0[cat] || cat, a = it.answers || 0, pr = it.precision, okM = it.have >= TM, okA = a >= TA, okP = pr != null && pr >= TP;
          function metric(l, val, fr, ok) { return h('div', { class: 'qv-onm' + (ok ? ' ok' : '') }, [h('span', { class: 'qv-onl' }, [ic(ok ? 'check' : 'lock', 14), l]), h('b', { class: 'qv-onv' }, [val]), h('span', { class: 'bar', 'aria-hidden': 'true' }, [h('i', { style: 'width:' + Math.round(100 * Math.max(0, Math.min(1, fr))) + '%' })])]); }
          var card = h('div', { class: 'qv-onc' + (it.done ? ' ok' : ''), role: 'listitem', 'data-cat': cat, 'aria-label': nm + ': ' + (it.done ? 'requisito soddisfatto' : 'requisito in corso') + '. Concetti padroneggiati ' + it.have + ' su ' + TM + ', risposte valide ' + a + ' su ' + TA + ', precisione ' + (pr == null ? 'non ancora misurabile' : pr + ' %') + ' su ' + TP + ' %.' }, [
            (function () { var r0 = ROWS[nm]; if (!r0) return h('div', { class: 'qv-onh' }, [h('b', {}, [nm]), h('span', { class: 'qv-onst' }, [it.done ? 'Soddisfatto' : 'In corso'])]); r0.classList.add('qv-onh'); r0.appendChild(h('span', { class: 'qv-onst' }, [it.done ? 'Soddisfatto' : 'In corso'])); return r0; })(),
            metric('Concetti padroneggiati', it.have + ' / ' + TM, it.have / TM, okM),
            metric('Risposte valide', a + ' / ' + TA, a / TA, okA),
            metric('Precisione', (pr == null ? '—' : pr + ' %') + ' / ' + TP + ' %', pr == null ? 0 : pr / TP, okP)]);
          cg.appendChild(card); });
        onn.appendChild(h('p', { class: 'qv-fs-l', id: 'qvOnnRule' }, ['Per ciascuna delle 8 categorie servono tutti e tre i valori: ' + TM + ' concetti padroneggiati, ' + TA + ' risposte valide e precisione ≥ ' + TP + ' % (calcolati dal rilascio Q6, separati per categoria).'])); onn.appendChild(cg); } }
    var br = $('#carBreak', main); if (br) { br.classList.add('qv-tiles4'); $$(':scope > .row', br).forEach(function (r) { r.classList.add('qv-tile'); }); }
    /* --- Maestria: 8 categorie come schede con anello --- */
    var ma = $('#carMaestria', main), WN = root.tvaCarriera && root.tvaCarriera.WNAME || {}, WH = root.tvaCarriera && root.tvaCarriera.WHEEL || [];
    if (ma) { var mg = h('div', { class: 'qv-mgrid' }); $$('.car-cat', ma).forEach(function (el) {
      var cat = el.getAttribute('data-cat'), i = WH.indexOf(cat), info = txt($('b', el)), m = /(\d+) padroneggiati · (\d+) accreditati su (\d+)/.exec(info), fr = m ? (+m[2]) / Math.max(1, +m[3]) : 0, prec = txt($('.srcl', el)), w = $('.bar', el);
      if (w) w.remove(); var top = $('.row', el); if (top) top.remove();
      var glyph = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); glyph.setAttribute('viewBox', '14 10 36 34'); glyph.setAttribute('width', 26); glyph.setAttribute('height', 26); glyph.setAttribute('aria-hidden', 'true');
      glyph.innerHTML = '<g fill="none" stroke="currentColor" color="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (root.tvaQuizTrophies ? root.tvaQuizTrophies.motif(CATG[i] || 'S06') : '') + '</g>';
      var ring = h('div', { class: 'qv-mring' }, [ringSvg(fr, 64), h('span', { class: 'qv-mglyph' }, [glyph])]);
      el.textContent = ''; el.classList.add('qv-mcard');
      el.appendChild(ring); el.appendChild(h('div', { class: 'sp' }, [h('b', {}, [WN[cat] || cat]), h('div', { class: 'qv-mnum' }, [h('b', {}, [m ? m[2] : '0']), ' / ' + (m ? m[3] : '0') + ' accreditati']), h('small', {}, [(m ? m[1] : '0') + ' padroneggiati']), h('small', { class: 'qv-mprec' }, [prec])]));
      el.setAttribute('aria-label', (WN[cat] || cat) + ': ' + info + '. ' + prec); mg.appendChild(el); });
      ma.appendChild(mg); }
    /* --- Sala dei trofei: 60 composizioni, filtri per stato --- */
    var tr = $('#carTrofei', main), TD = {}; (S && S.trophies || []).forEach(function (t) { TD[t.id] = t; });
    if (tr) {
      var cnt = {}, tot = {}; Object.keys(TD).forEach(function (id) { var t = TD[id]; tot[t.g] = (tot[t.g] || 0) + 1; if (t.earned) cnt[t.g] = (cnt[t.g] || 0) + 1; });
      $$('.car-tr', tr).forEach(function (el) {
        var t = TD[el.getAttribute('data-id')]; if (!t) return; var st = t.earned ? 'on' : t.reachable === false ? 'na' : 'prog';
        var nm = txt($('b', el)), stt = txt($('.row .srcl', el)), cond = txt(el.lastElementChild);
        el.textContent = ''; el.setAttribute('data-st', st); el.setAttribute('role', 'listitem');
        el.setAttribute('aria-label', nm + ': ' + (t.earned ? 'ottenuto' : t.reachable === false ? 'non ottenibile' : 'in corso, ' + t.have + ' su ' + t.need) + '. ' + t.cond);
        el.appendChild(trArt(t, 64)); el.appendChild(h('b', { class: 'qv-trn' }, [nm])); el.appendChild(h('span', { class: 'qv-trs ' + st }, [stt]));
        if (st === 'prog') el.appendChild(h('span', { class: 'bar', 'aria-hidden': 'true' }, [h('i', { style: 'width:' + Math.round(100 * Math.min(1, t.have / t.need)) + '%' })]));
        el.appendChild(h('small', { class: 'qv-trc' }, [cond]));
      });
      var grid = null; $$(':scope > .car-tr, :scope > .car-gh', tr).forEach(function (e) {
        if (e.classList.contains('car-gh')) { grid = null; var g = Object.keys(GN).filter(function (k) { return GN[k] === txt(e); })[0]; if (g) { e.textContent = ''; e.appendChild(h('span', {}, [GN[g]])); e.appendChild(h('small', {}, [(cnt[g] || 0) + ' / ' + (tot[g] || 0)])); e.setAttribute('data-g', g); } return; }
        if (!grid) { grid = h('div', { class: 'qv-trgrid', role: 'list' }); tr.insertBefore(grid, e); } grid.appendChild(e); });
      var got = Object.keys(TD).filter(function (id) { return TD[id].earned; }).length, flt = X.cur().trf || 'all';
      var fr0 = h('div', { class: 'qv-trsum' }, [h('div', { class: 'qv-big' }, [h('b', {}, [String(got)]), h('small', {}, ['di ' + Object.keys(TD).length + ' trofei ottenuti'])]), ringSvg(got / Math.max(1, Object.keys(TD).length), 56)]);
      var applyF = function (k) { X.cur().trf = k; $$('.car-tr', tr).forEach(function (e) { var s0 = e.getAttribute('data-st'); e.hidden = !(k === 'all' || (k === 'on' && s0 === 'on') || (k === 'prog' && s0 === 'prog') || (k === 'na' && s0 === 'na')); }); $$('.qv-trgrid', tr).forEach(function (g) { var vis = $$('.car-tr', g).some(function (e) { return !e.hidden; }); g.hidden = !vis; var gh = g.previousElementSibling; if (gh && gh.classList.contains('car-gh')) gh.hidden = !vis; }); };
      var fs = seg([['all', 'Tutti'], ['on', 'Ottenuti'], ['prog', 'In corso'], ['na', 'Non ottenibili']], flt, function (k, r) { applyF(k); setPressed(r, k); }, 'Filtra i trofei');
      fs.id = 'qvTrFilter'; var k0 = $('.kicker', tr); if (k0) { k0.insertAdjacentElement('afterend', fr0); fr0.insertAdjacentElement('afterend', fs); } applyF(flt);
    }
    /* --- Registro errori e statistiche: numeri in evidenza --- */
    var er = $('#carErrori', main); if (er) { er.classList.add('qv-err'); var rows = $$(':scope > .row', er), tl = h('div', { class: 'qv-tiles2' }); rows.forEach(function (r) { var v = txt(r.lastElementChild), l = txt(r.firstChild); r.remove(); tl.appendChild(h('div', { class: 'qv-tile big' }, [h('b', {}, [v]), h('small', {}, [l])])); }); var kk = $('.kicker', er); if (kk) kk.insertAdjacentElement('afterend', tl);
      try { var wr = X.E.review(10); er.appendChild(h('button', { type: 'button', class: 'btn', id: 'btnCarReview', disabled: wr.length < 3 ? true : null, onclick: function () { X.E.newGame({ mode: 'allenamento', n: Math.min(10, wr.length), qs: wr.slice(0, 10) }); X.go('play'); } }, [ic('allenamento', 20), wr.length < 3 ? 'Ripasso disponibile da 3 errori' : 'Ripassa gli errori (' + wr.length + ')'])); } catch (e) { } }
    var cs = $('#carStats', main); if (cs) { var tg = h('div', { class: 'qv-tiles2' }); $$(':scope > .row', cs).forEach(function (r) { var v = txt(r.lastElementChild), l = txt(r.firstChild); r.remove(); tg.appendChild(h('div', { class: 'qv-tile' }, [h('b', {}, [v]), h('small', {}, [l])])); }); var k2 = $('.kicker', cs); if (k2) k2.insertAdjacentElement('afterend', tg); }
    /* --- sezioni --- */
    var SEC = { grado: ['#carHero', '#carBreak'], onn: ['#carOnn'], maestria: ['#carMaestria'], trofei: ['#carTrofei'], errori: ['#carErrori'], stat: ['#carStats'] };
    function show(k) { Object.keys(SEC).forEach(function (s) { SEC[s].forEach(function (q) { var e = $(q, main); if (e) { e.classList.add('qv-sec'); e.hidden = s !== k; } }); }); main.setAttribute('data-sec', k); X.cur().sec = k; }
    var start = X.cur().sec || 'grado', row = seg([['grado', 'Grado'], ['maestria', 'Maestria'], ['trofei', 'Sala dei trofei'], ['onn', 'Onnisciente'], ['errori', 'Registro errori'], ['stat', 'Statistiche']], start, function (k, r) { show(k); setPressed(r, k); }, 'Sezioni della Carriera');
    main.insertBefore(row, hero); main.insertBefore(head(), main.firstChild);
    if (br && onnSum) { var ob = h('button', { type: 'button', class: 'qv-onn-go', 'aria-label': 'Apri i requisiti dell’Onnisciente: ' + onnSum.ok + ' soddisfatti su ' + onnSum.all }, [ic('lock', 18), h('span', {}, ['Requisiti dell’Onnisciente']), h('b', {}, [onnSum.ok + ' / ' + onnSum.all]), ic('chevron', 16)]); ob.addEventListener('click', function () { show('onn'); setPressed(row, 'onn'); row.scrollIntoView({ block: 'nearest' }); }); br.appendChild(ob); }
    show(start);
  }
  function rules(app, main) {
    var h = X.h; main.insertBefore(head(), main.firstChild);
    main.insertBefore(seg([['pref', 'Preferenze'], ['regole', 'Regole']], 'regole', function (k) { if (k === 'pref') X.go('settings'); }, 'Impostazioni'), main.children[1]);
    main.insertBefore(h('section', { class: 'card qv-conc', id: 'qvConcRule' }, [h('div', { class: 'kicker' }, ['Come si contano i «concetti disponibili»']), h('p', { class: 'srcl' }, ['Nella schermata di avvio il numero indica i concetti distinti giocabili con le tue impostazioni: unisce il catalogo Quiz 2.0, i contenuti precedenti e i profili. Le varianti dello stesso fatto (anche Vero/Falso) contano una volta sola. I contenuti bloccati dalla protezione spoiler non sono inclusi. Non coincide quindi con il numero di domande del catalogo.'])]), main.children[2] || null);
  }

  /* ---- Impostazioni (route additiva «settings»): aspetto, audio/movimento, spoiler, segnalazioni, azzeramento ---- */
  function settings() {
    var h = X.h, E = X.E, st = X.st, kids = [], pref = lsGet();
    kids.push(head());
    kids.push(seg([['pref', 'Preferenze'], ['regole', 'Regole']], 'pref', function (k) { if (k === 'regole') X.go('rules'); }, 'Impostazioni'));
    var th = h('div', { class: 'qv-theme', role: 'group', 'aria-label': 'Tema' });
    [['dark', 'Scuro', 'moon'], ['light', 'Chiaro', 'sun'], ['auto', 'Automatico', 'auto']].forEach(function (t) { th.appendChild(h('button', { type: 'button', id: 'theme-' + t[0], 'aria-pressed': pref === t[0] ? 'true' : 'false', onclick: function () { lsSet(t[0]); applyTheme(t[0]); X.render(); } }, [ic(t[2], 22), t[1]])); });
    kids.push(h('div', { class: 'card qv-set', id: 'setTheme' }, [h('div', { class: 'kicker' }, ['Aspetto']), h('p', { class: 'srcl' }, ['Il tema predefinito è «Scuro». «Automatico» segue il tema del dispositivo; la scelta resta salvata solo su questo dispositivo.']), th]));
    var snd = st().settings.sound, rmv = st().settings.reduceMotion;
    kids.push(h('div', { class: 'card qv-set', id: 'setAudio' }, [h('div', { class: 'kicker' }, ['Audio e movimento']), h('div', { class: 'row' }, [
      h('button', { type: 'button', class: 'btn half', id: 'btnSound', onclick: function () { st().settings.sound = !st().settings.sound; E.save(); X.render(); } }, [ic(snd ? 'soundOn' : 'soundOff', 22), 'Effetti sonori: ' + (snd ? 'attivi' : 'disattivati')]),
      h('button', { type: 'button', class: 'btn half', id: 'btnRM', onclick: function () { var c = st().settings.reduceMotion; st().settings.reduceMotion = c === true ? false : true; E.save(); X.render(); } }, [ic('motion', 22), 'Movimento ridotto: ' + (rmv === true ? 'sì' : rmv === false ? 'no' : 'automatico')])])]));
    var sp = X.spoil();
    kids.push(h('div', { class: 'card qv-set', id: 'spoilCard' }, [h('div', { class: 'kicker' }, ['Filtro spoiler']), h('p', { class: 'srcl' }, ['Esclude da domande e Prove i fatti che anticipano trame importanti. «Spoiler leggeri» è il valore predefinito.']), sp]));
    var nrep = Object.keys(st().reports || {}).length, note = h('p', { class: 'srcl', id: 'repNote', role: 'status' }, [nrep ? nrep + ' segnalazioni salvate su questo dispositivo (errata, ambigue, spiegazioni insufficienti). Le domande segnalate come errate o ambigue non vengono riproposte.' : 'Nessuna segnalazione. Dopo ogni risposta puoi segnalare un errore, un’ambiguità o una spiegazione insufficiente.']);
    var rc = [h('div', { class: 'kicker' }, ['Segnalazioni sulle domande']), note];
    if (nrep) rc.push(h('button', { type: 'button', class: 'btn', id: 'btnCopyReports', onclick: function () { var t = E.reportsText(), done = function (ok) { note.textContent = ok ? 'Segnalazioni copiate negli appunti.' : 'Copia non riuscita: seleziona il testo qui sotto.'; if (!ok) { var ta = h('textarea', { readonly: true, rows: 6, 'aria-label': 'Segnalazioni' }); ta.value = t; note.parentNode.appendChild(ta); ta.select(); } }; try { root.navigator.clipboard.writeText(t).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); } } }, [ic('flag', 20), 'Copia le segnalazioni']));
    kids.push(h('div', { class: 'card qv-set', id: 'reportCard' }, rc));
    kids.push(h('button', { type: 'button', class: 'btn danger', id: 'btnReset', onclick: function (ev) { var b = ev.currentTarget; if (b.getAttribute('data-arm') !== '1') { b.setAttribute('data-arm', '1'); b.lastChild.nodeValue = 'Tocca di nuovo per cancellare TUTTI i dati Quiz LAB'; return; } E.reset(); X.go('home'); } }, [ic('reset', 20), 'Azzera dati Quiz LAB']));
    X.shell(kids);
  }

  function plain(app, main) { main.insertBefore(head(), main.firstChild); }

  /* ================= Q7 Final Polish ================= */
  function txt(e) { return e ? (e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function uid(p) { uid.n = (uid.n || 0) + 1; return 'qv-' + p + uid.n; }
  function section(title, icon, nodes, opts) {   /* sezione riconoscibile: titolo con icona + valore attivo + contenuto (i nodi del motore vengono SPOSTATI, non ricreati: i gestori restano) */
    var h = X.h, id = uid('s'), val = h('span', { class: 'qv-fs-v' }), hd = h('h3', { class: 'qv-fs-t', id: id }, [ic(icon, 20), h('span', { class: 'qv-fs-n' }, [title]), val]);
    var sc = h((opts && opts.tag) || 'section', { class: 'qv-fs' + (opts && opts.cls ? ' ' + opts.cls : ''), 'aria-labelledby': id }, [hd]);
    nodes.forEach(function (n) { if (n) sc.appendChild(n); });
    var on = $$('[aria-pressed=true],.chip.on', sc).filter(function (b) { return !b.disabled; }).map(txt).filter(Boolean);
    var tm = $('#optTimer', sc); if (tm) on = [tm.checked ? 'Attivo · 30 s' : 'Disattivato'];
    val.textContent = on.length ? on.slice(0, 3).join(' · ') + (on.length > 3 ? ' +' + (on.length - 3) : '') : (opts && opts.empty) || '';
    return sc;
  }
  var MODEC = { ruota: '#9b6bff', sfida: '#e8742c', misto: '#d2b184', categoria: '#d2b184', allenamento: '#59c98b', cpu: '#9b6bff', rapida: '#ffb347', ascesa: '#e8742c', sopravvivenza: '#e5584b' };
  var MODEI = { ruota: 'ruota', sfida: 'sfida', misto: 'misto', categoria: 'categoria', allenamento: 'allenamento', cpu: 'duello', rapida: 'rapida', ascesa: 'ascesa', sopravvivenza: 'sopravvivenza' };
  var MODET = { ruota: ['Categoria scelta dalla Ruota', 'Eventi ×2 e 50/50'], sfida: ['Difficoltà crescente', 'Da Principiante a Leggenda'], misto: ['Tutte le categorie', 'Difficoltà adattiva'], categoria: ['Una o più categorie', 'Difficoltà a scelta'], allenamento: ['Aiuti illimitati', 'Spiegazioni complete'], cpu: ['Stesse domande per te e la CPU', '4 livelli di avversario'], rapida: ['Ritmo veloce'], ascesa: ['20 domande', 'Difficoltà che sale'], sopravvivenza: ['Fino a 30 domande', 'Vite limitate'] };
  function capInfo(p) {   /* legge il messaggio di capienza del motore (sola lettura) */
    if (!p) return null; var m = /Concetti disponibili con questi filtri: (\d+) \(minimo (\d+), consigliati (\d+)\)\.?\s*(.*)$/.exec(txt(p));
    return m ? { av: +m[1], min: +m[2], rec: +m[3], msg: m[4], warn: !!p.style.color } : { av: null, msg: txt(p), warn: !!p.style.color };
  }
  function setupUI(app, main) {
    var h = X.h, mode = X.cur().mode, color = MODEC[mode] || '#d2b184', ch = [].slice.call(main.children);
    var k0 = ch[0], h2 = $('h2', main), desc = h2 && h2.nextElementSibling && h2.nextElementSibling.matches('p.srcl') ? h2.nextElementSibling : null;
    var groups = {}, cur = null;
    ch.forEach(function (e) { if (e === k0 || e === h2 || e === desc) return; if (e.classList.contains('kicker')) { cur = txt(e); groups[cur] = [e]; return; } if (e.tagName === 'LABEL' || e.id === 'q3extras' || e.id === 'btnStart') { cur = null; return; } if (cur) groups[cur].push(e); });
    function grp(prefix) { var k = Object.keys(groups).filter(function (x) { return x.indexOf(prefix) === 0; })[0]; if (!k) return []; var g = groups[k]; g[0].remove(); return g.slice(1); }
    var ex = $('#q3extras', main), exGroups = {}; cur = null;
    if (ex) [].slice.call(ex.children).forEach(function (e) { if (e.classList.contains('kicker')) { cur = txt(e); exGroups[cur] = []; e.remove(); return; } if (cur && !/^(srsDue|q3cap|q3load)$/.test(e.id)) exGroups[cur].push(e); });
    var cats = grp('Categorie'), cpu = grp('Avversario'), len = grp('Lunghezza'), dif = grp('Difficolt'), timer = $('label #optTimer', main) ? $('#optTimer', main).parentNode : null;
    var sp = $('#spoilPanel', main), comics = sp ? $('[aria-label=Fumetti]', sp) : null, spd = $('#spoilDesc', main);
    var fmt = exGroups.Formato || [], tip = exGroups['Tipologia (classificazione editoriale)'] || [], fmtOff = $('#fmtOff', main), tipOff = $('#tipoOff', main);
    fmt = fmt.filter(function (e) { return e !== fmtOff; }); tip = tip.filter(function (e) { return e !== tipOff; });
    var srs = $('#srsDue', main), load = $('#q3load', main), cap = $('#q3cap', main), start = $('#btnStart', main);
    /* identità della modalità */
    var traits = (MODET[mode] || []).map(function (t) { return h('span', { class: 'qv-trait' }, [t]); });
    var hero = h('div', { class: 'qv-modehero', style: '--mc:' + color }, [h('span', { class: 'qv-mode-ic' }, [ic(MODEI[mode] || 'play', 34)]), h('div', { class: 'sp' }, [k0, h2, desc, traits.length ? h('div', { class: 'qv-traits' }, traits) : null])]);
    if (k0) { k0.classList.add('qv-mode-k'); k0.textContent = 'Modalità · ' + txt(k0); }
    var secs = [];
    if (cats.length || cpu.length || srs || load) secs.push(section('Impostazioni essenziali', 'sliders', [cats.length ? h('div', { class: 'qv-fs-l' }, ['Categorie · puoi sceglierne più di una']) : null].concat(cats, cpu.length ? [h('div', { class: 'qv-fs-l' }, ['Avversario CPU'])] : [], cpu, [srs, load]), { empty: cats.length ? 'Tutte le categorie' : '' }));
    if (len.length || dif.length) secs.push(section('Durata e difficoltà', 'gauge', (len.length ? [h('div', { class: 'qv-fs-l' }, ['Numero di domande'])] : []).concat(len, dif.length ? [h('div', { class: 'qv-fs-l' }, ['Difficoltà'])] : [], dif)));
    if (timer) secs.push(section('Timer', 'timer', [timer]));
    if (sp) { if (comics) comics.remove(); secs.push(section('Protezione spoiler', 'spoiler', [sp])); }
    if (fmt.length || tip.length) secs.push(section('Formati e tipologie', 'categoria', (fmt.length ? [h('div', { class: 'qv-fs-l' }, ['Formato delle domande'])] : []).concat(fmt, tip.length ? [h('div', { class: 'qv-fs-l' }, ['Tipologia (classificazione editoriale)'])] : [], tip), { empty: 'Tutti' }));
    if (comics || fmtOff || tipOff) {
      var adv = h('details', { class: 'qv-fs qv-adv', id: 'qvAdvanced' }, [h('summary', {}, [ic('settings', 20), h('span', { class: 'qv-fs-n' }, ['Opzioni avanzate']), h('span', { class: 'qv-fs-v' }, [comics ? txt($('[aria-pressed=true]', comics)) : ''])])]);
      if (comics) { adv.appendChild(h('div', { class: 'qv-fs-l' }, ['Domande sui fumetti'])); adv.appendChild(comics); }
      if (fmtOff) adv.appendChild(fmtOff); if (tipOff) adv.appendChild(tipOff); secs.push(adv);
    }
    if (spd && sp) sp.appendChild(spd);
    /* barra di avvio: selezioni attive, capienza, Inizia */
    var sum = []; secs.forEach(function (sc) { var v = txt($('.qv-fs-v', sc)), n = txt($('.qv-fs-n', sc)); if (!v || sc.classList.contains('qv-adv')) return; if (n === 'Timer') v = /Attivo/.test(v) ? 'Timer 30 s' : 'Senza timer'; v = v.split(' · ').filter(function (x) { return !/^(Tutti|Tutte)$/.test(x); }).join(' · '); if (v) sum.push(v); });
    var ci = capInfo(cap), bar = h('div', { class: 'qv-startbar' + (ci && ci.warn ? ' warn' : ''), id: 'qvStartBar' });
    bar.appendChild(h('p', { class: 'qv-sum', id: 'qvSummary' }, [sum.join(' · ') || 'Impostazioni predefinite']));
    if (ci && ci.av != null) {
      var fr = Math.min(1, ci.av / Math.max(1, ci.rec));
      bar.appendChild(h('div', { class: 'qv-capm', id: 'qvCap' }, [h('span', { class: 'qv-capn' }, [h('b', {}, [String(ci.av)]), ' concetti distinti']), h('span', { class: 'bar', role: 'meter', 'aria-valuemin': 0, 'aria-valuemax': ci.rec, 'aria-valuenow': Math.min(ci.av, ci.rec), 'aria-label': 'Capienza: ' + ci.av + ' concetti distinti disponibili (tutte le fonti, con la tua protezione spoiler; le varianti dello stesso fatto contano una volta), consigliati ' + ci.rec }, [h('i', { style: 'width:' + Math.round(100 * fr) + '%' })]), h('small', {}, ['min ' + ci.min + ' · consigliati ' + ci.rec])]));
    }
    if (cap) { cap.classList.add('qv-capmsg'); if (ci && ci.av != null) cap.setAttribute('data-qv', 'det'); bar.appendChild(cap); }
    if (start) { start.classList.add('qv-go'); start.textContent = ''; start.appendChild(ic('play', 20)); start.appendChild(document.createTextNode(start.disabled ? 'Filtri troppo stretti' : 'Inizia')); start.setAttribute('aria-describedby', 'qvSummary'); }
    var meter = $('#qvCap', bar); if (meter || start) { var gr2 = h('div', { class: 'qv-gorow' }, [meter || h('span', { class: 'sp' }), start]); bar.appendChild(gr2); }
    main.textContent = ''; main.classList.add('qv-setup'); main.style.setProperty('--mc', color);
    main.appendChild(head('Nuova partita')); main.appendChild(hero);
    var col = h('div', { class: 'qv-setup-sec' }, secs); main.appendChild(col); main.appendChild(bar);
  }
  /* ---- partita: HUD con gerarchia (tempo/avanzamento, categoria/difficoltà, combo), aiuti raggruppati ---- */
  function playUI(app, main) {
    var h = X.h, b = $('#btnPause', main); if (b) { b.textContent = ''; b.appendChild(ic('pause', 22)); }
    var q = $('#qcard', main); if (!q) { trialPlayUI(app, main); return; }
    var top = $('.topbar.play', main), ctx = $('.ctx', main), prog = $('#prog', main), pts = $('#pts', main), cr = $('#comboRow', main), tm = $('#timer', main), headRow = prog && prog.parentNode, catChip = headRow && headRow.firstElementChild;
    var hud = h('div', { class: 'qv-hud', id: 'qvHud' });
    var r1 = h('div', { class: 'qv-hud-r1' }, [b, h('div', { class: 'qv-hud-c' }, [h('span', { class: 'qv-hud-l' }, [txt(ctx)]), prog]), pts]);
    hud.appendChild(r1); var sg = $('#segs', main); if (sg) hud.appendChild(sg);
    if (catChip) { var dd = txt(catChip).split(' · '); catChip.classList.add('qv-catchip'); catChip.setAttribute('aria-label', 'Categoria ' + dd[0].toLowerCase() + ', difficoltà ' + (dd[1] || '').toLowerCase()); }
    var r2 = h('div', { class: 'qv-hud-r2' }, [catChip, h('span', { class: 'sp' }), cr]);
    if (tm) { tm.classList.add('qv-timer'); tm.insertBefore(ic('timer', 16), tm.firstChild); r2.appendChild(tm); watchTimer(tm); }
    hud.appendChild(r2);
    if (top) top.replaceWith(hud); else main.insertBefore(hud, main.firstChild);
    if (ctx) ctx.remove(); if (headRow && headRow.parentNode && !headRow.children.length) headRow.remove(); else if (headRow && headRow.classList.contains('row') && headRow !== r2) headRow.remove();
    var lf = $('#lifes', main); if (lf) { lf.classList.add('qv-helps'); lf.insertBefore(h('span', { class: 'qv-helps-l' }, ['Aiuti']), lf.firstChild); }
    main.classList.add('qv-play');
  }
  function watchTimer(tm) {
    var upd = function () { var n = parseInt(txt(tm), 10); if (isFinite(n)) { tm.style.setProperty('--p', Math.max(0, Math.min(1, n / 30)).toFixed(3)); tm.classList.toggle('low', n <= 10); } };
    upd(); try { new MutationObserver(upd).observe(tm, { childList: true, characterData: true, subtree: true }); } catch (e) { }
  }
  function trialPlayUI(app, main) { if (main.classList.contains('trial')) main.classList.add('qv-play', 'qv-trialplay'); }
  /* ---- Prove Supreme: presentazione ---- */
  var MEDALS = [['bronzo', 'Bronzo', 70], ['argento', 'Argento', 85], ['oro', 'Oro', 95]];
  function bossUI(app, main) {
    var h = X.h, w = null; try { w = X.E.campaignView().filter(function (x) { return x.id === X.cur().w; })[0]; } catch (e) { }
    if (!w) return; var bs = w.boss, hero = $('.bosshero', main), name = $('#trialName', main), desc = name && name.nextElementSibling, rulesCard = $('.card ul.rules', main), modes = $('#trModes', main), best = $('#trBest', main), go = $('#btnBossGo', main), cap = $('#capMsg', main), rep = $('#replaceWarn', main), back = $('#btnBack', main);
    var acts = h('ol', { class: 'qv-acts', 'aria-label': 'Tre Atti' }, [1, 2, 3].map(function (n) { return h('li', {}, [h('b', {}, [['I', 'II', 'III'][n - 1]]), h('span', {}, ['Atto · 0–100'])]); }));
    var idb = h('div', { class: 'qv-trial-id' }, [h('div', { class: 'kicker' }, ['Prova Suprema · ' + w.name]), name, desc, acts, h('p', { class: 'qv-trial-rule' }, ['Punteggio = media dei tre Atti · si supera da 70'])]);
    var heroBox = h('div', { class: 'qv-trial-hero', style: '--mc:#ffb347' }, [hero, idb]);
    var bm = /record in questa modalità: (\d+)\/100/.exec(txt(best)), tries = /Tentativi: (\d+)/.exec(txt(best)), got = bs.medal || null, gi = MEDALS.map(function (m) { return m[0]; }).indexOf(got);
    var med = h('div', { class: 'qv-medals', role: 'list', 'aria-label': 'Medaglie' }, MEDALS.map(function (m, i) { var on = gi >= i; return h('div', { class: 'qv-medal ' + m[0] + (on ? ' on' : ''), role: 'listitem', 'aria-label': m[1] + ' da ' + m[2] + (on ? ': ottenuta' : ': non ancora') }, [ic(on ? 'medal' : 'lock', 22), h('b', {}, [m[1]]), h('small', {}, ['da ' + m[2]])]); }));
    var rec = h('section', { class: 'card qv-trial-rec', id: 'qvTrialRec', 'aria-label': 'Record personale' }, [h('div', { class: 'qv-fs-t' }, [ic('trophy', 20), h('span', { class: 'qv-fs-n' }, ['Record personale'])]),
      h('div', { class: 'qv-recrow' }, [h('div', { class: 'qv-big' }, [h('b', {}, [bm ? bm[1] : '—']), h('small', {}, [bm ? '/100 in questa modalità' : 'nessun record in questa modalità'])]), h('div', { class: 'qv-big' }, [h('b', {}, [tries ? tries[1] : String(bs.tries || 0)]), h('small', {}, ['tentativi'])])]), med]);
    var leg = h('section', { class: 'card qv-trial-leg' + (bs.legendUnlocked ? ' on' : ''), id: 'qvLegend' }, [h('div', { class: 'qv-fs-t' }, [ic(bs.legendUnlocked ? 'gem' : 'lock', 20), h('span', { class: 'qv-fs-n' }, ['Modalità Leggenda']), h('span', { class: 'qv-fs-v' }, [bs.legendUnlocked ? 'Sbloccata' : 'Bloccata'])]), h('p', { class: 'srcl' }, [bs.legendUnlocked ? 'Domande più difficili e medaglia del Multiverso. Attivala tra le opzioni.' : 'Si sblocca superando questa Prova almeno una volta (70 punti).'])]);
    var av = h('section', { class: 'qv-avail' + (cap && cap.classList.contains('err') ? ' warn' : ''), id: 'qvAvail', role: 'status' }, [ic(cap && cap.classList.contains('err') ? 'alert' : 'check', 20), h('div', { class: 'sp' }, [h('b', {}, [cap && cap.classList.contains('err') ? 'Disponibilità da verificare' : 'Pronta da giocare']), cap ? cap : h('p', { class: 'srcl' }, ['Le domande per i tre Atti sono disponibili con i filtri attuali.']), rep])]);
    if (best) best.remove();
    if (modes) { var mk = $('.kicker', modes); if (mk) mk.remove(); modes.classList.add('qv-trial-opt'); modes.insertBefore(h('div', { class: 'qv-fs-t' }, [ic('sliders', 20), h('span', { class: 'qv-fs-n' }, ['Opzioni della Prova'])]), modes.firstChild); }
    var rulesBox = null; if (rulesCard) { var rc = rulesCard.parentNode; rulesBox = h('details', { class: 'card qv-rules', id: 'qvTrialRules' }, [h('summary', {}, [ic('rules', 20), 'Regolamento completo'])]); [].slice.call(rc.children).forEach(function (e) { if (e.tagName !== 'H3') rulesBox.appendChild(e); }); rc.remove(); }
    if (go) { go.textContent = ''; go.appendChild(ic('play', 20)); go.appendChild(document.createTextNode('Inizia la Prova')); }
    var bar = h('div', { class: 'qv-startbar qv-trial-go' }, [go]);
    var topRow = back ? back.parentNode : null;
    main.textContent = ''; main.classList.add('qv-trial');
    if (topRow) { var tk = $('.kicker', topRow); if (tk) tk.textContent = 'Prove Supreme'; main.appendChild(topRow); }
    [heroBox, h('div', { class: 'qv-trial-side' }, [rec, leg, modes, av, rulesBox]), bar].forEach(function (e) { if (e) main.appendChild(e); });
  }
  /* ---- risultati: esito leggibile subito, poi progressi, azioni, dettagli ---- */

  /* ---- Punti Carriera reali di una partita: differenza tra due letture del registro (mai stime); nessuna scrittura, nulla aggiunto alla partita salvata ---- */
  var PCG = {}, PCK = [];
  function capBase() {   /* a inizio partita (schermata di gioco senza risposte) si legge il registro: i PC della partita sono la differenza a fine partita */
    try {
      var g = X.E.resume && X.E.resume(); if (!g || g.done || g.gid == null || PCG[g.gid] || !root.TVACarr || !root.TVACarr.snapshot) return;
      var n = (g.answers || []).filter(Boolean).length, o = {}; if (n === 0) { var s0 = root.TVACarr.snapshot(); o = { pre: s0.pc.total, bdPre: s0.pc.bd, gradePre: s0.grade.n }; } else o = { na: true };
      PCG[g.gid] = o; PCK.push(g.gid); if (PCK.length > 20) delete PCG[PCK.shift()];
    } catch (e) { }
  }
  function wrapQ6() {
    try {
      var E = X && X.E; if (!E || !E.CFG || typeof E.CFG.q6end !== 'function' || E.CFG.q6end.__qv) return; var orig = E.CFG.q6end;
      var w = function (g) {
        try { orig(g); } finally {
          try { var o = g && PCG[g.gid], post = root.TVACarr && root.TVACarr.snapshot ? root.TVACarr.snapshot() : null;
            if (o && !o.na && post) { o.post = post.pc.total; o.bdPost = post.pc.bd; o.gradePost = post.grade.n; o.gradeName = post.grade.name; } } catch (e) { }
        }
      };
      w.__qv = 1; E.CFG.q6end = w;
    } catch (e) { }
  }
  function pcCard(g) {
    var h = X.h, o = g && PCG[g.gid], kids = [h('div', { class: 'kicker' }, ['Punti Carriera'])];
    if (!o || o.na || o.post == null || o.pre == null) { kids.push(h('p', { class: 'srcl', id: 'qvPcNA' }, ['Non disponibile per questa partita: i Punti Carriera guadagnati si leggono solo se la partita è iniziata e conclusa in questa sessione senza interruzioni.'])); }
    else {
      var gain = o.post - o.pre, LB = [['concetti', 'Concetti nuovi'], ['errori', 'Errori recuperati'], ['livelli', 'Livelli della Campagna'], ['prove', 'Prove Supreme'], ['prima', 'Progressi precedenti al rilascio'], ['ricostruiti', 'Progressi ricostruiti']], rows = [];
      LB.forEach(function (l) { var d = (o.bdPost[l[0]] || 0) - (o.bdPre[l[0]] || 0); if (d > 0) rows.push(h('div', { class: 'qv-pcr' }, [h('span', {}, [l[1]]), h('b', {}, ['+' + d + ' PC'])])); });
      kids.push(h('div', { class: 'qv-pcg' }, [h('b', { id: 'qvPcGain' }, [(gain > 0 ? '+' : '') + gain + ' PC']), h('small', {}, ['Totale ' + o.post + ' PC · separati dal punteggio della partita e dall’XP TVA'])]));
      if (gain > 0 && rows.length) kids.push(h('div', { class: 'qv-pcl' }, rows)); else if (gain === 0) kids.push(h('p', { class: 'srcl' }, ['Nessun nuovo punto accreditato in questa partita.']));
      if (o.gradePost > o.gradePre) kids.push(h('p', { class: 'qv-pcup' }, ['Nuovo grado: ' + o.gradeName]));
    }
    return h('div', { class: 'card qv-pc', id: 'qvPcRes' }, kids);
  }
  function resultUI(app, main) {
    var h = X.h, kick = $(':scope > .kicker', main), hd = $('h1.rhead', main), rtop = $('.rtop', main); if (!rtop) return;
    var hero = h('section', { class: 'card qv-res-hero', id: 'qvResHero', 'aria-labelledby': hd ? (hd.id || (hd.id = 'qvResH')) : null }, [kick, hd, rtop, $('#campStarsRes', main), $('#records', main)]);
    var tiles = $('#statTiles', main), prog = ['.rbadge', '#campRes', '#cpuRes', '#dailyRes', '#unl'].map(function (s) { return $(s, main); }).filter(Boolean);
    var uk = $('#unl .kicker', main); if (uk) uk.textContent = 'Ricompense ottenute';
    try { var g0 = X.cur().g; if (g0 && g0.mode !== 'boss') { var pcc = pcCard(g0), ui = prog.indexOf($('#unl', main)); if (ui >= 0) prog.splice(ui, 0, pcc); else prog.push(pcc); } } catch (e) { }
    try { var rb = $('#btnReview', main), tot = X.E.review(500).length, mine = X.cur().g && X.cur().g.result ? X.cur().g.result.total - X.cur().g.result.ok : 0; if (rb) { rb.textContent = 'Ripassa errori (' + Math.min(10, tot) + ')'; rb.setAttribute('aria-label', 'Ripassa errori: ' + Math.min(10, tot) + ' domande dall’archivio completo (' + tot + ' disponibili)'); } var dn = $('#qvPcRes', main) || null; window.__qvErr = { mine: mine, tot: tot }; prog.push(X.h('p', { class: 'srcl qv-errnote', id: 'qvErrNote' }, ['Errori di questa partita: ' + mine + ' · Disponibili al ripasso nell’archivio completo: ' + tot + ' (il ripasso ne propone al massimo 10).'])); } catch (e) { }
    var acts = $$(':scope > .btn, :scope > .row', main).filter(function (e) { return e.matches('.btn') || $('#btnReview,#btnAgain', e); });
    var det = $$(':scope > .card, :scope > details', main).filter(function (e) { return prog.indexOf(e) < 0 && e !== hero; });
    var cf = $('.confetti', main);
    main.textContent = ''; main.classList.add('qv-res'); if (cf) main.appendChild(cf);
    var left = h('div', { class: 'qv-res-left' }, [hero]); main.appendChild(left); if (tiles) main.appendChild(tiles);
    if (prog.length) main.appendChild(h('section', { class: 'qv-res-prog', 'aria-label': 'Esito e progressi' }, [h('h3', { class: 'qv-sec-t' }, ['Esito e progressi'])].concat(prog)));
    if (acts.length) left.appendChild(h('div', { class: 'qv-actions', id: 'qvActions' }, acts));
    if (det.length) main.appendChild(h('section', { class: 'qv-res-det', 'aria-label': 'Dettagli' }, [h('h3', { class: 'qv-sec-t' }, ['Dettagli della partita'])].concat(det)));
    $$('#unl .ach .ic', main).forEach(function (e) { e.textContent = ''; e.appendChild(ic('medal', 26)); });
  }
  var SCREENS = { play: playUI, setup: setupUI, cats: plain, duel: plain, home: home, camp: camp, world: world, stats: stats, coll: coll, carriera: carriera, rules: rules, bossintro: bossUI, result: resultUI };
  function clean(main) {
    $$('#unl .kicker', main).forEach(function (k) { if (/^Sbloccato davvero/.test(k.textContent)) k.textContent = 'Ricompense ottenute'; });
    $$('.ach .ic', main).forEach(function (e) { if ($('.qv-ic', e)) return; var lock = e.parentNode.classList.contains('lock') || /🔒/.test(e.textContent); e.textContent = ''; e.appendChild(ic(lock ? 'lock' : 'medal', 26)); });
    var EM = { '🔒': 'lock', '💡': 'info', '⏭': 'misto', '⚑': 'flag', '✦': 'star', '🏅': null };
    $$('button,.chip,summary', main).forEach(function (b) { var t = b.firstChild; if (!t || t.nodeType !== 3) return; var m = /^(🔒|💡|⏭|⚑|✦|🏅)\s*/.exec(t.nodeValue); if (!m) return; t.nodeValue = t.nodeValue.slice(m[0].length); if (EM[m[1]]) b.insertBefore(ic(EM[m[1]], 16), t); });
  }
  function after(screen, app) {
    try { wrapQ6(); if (screen === 'play') capBase(); var main = $('main.scr', app); if (!main) return; nav(app); clean(main); if (SCREENS[screen]) SCREENS[screen](app, main); var tb = $('.tabs', app); document.documentElement.style.setProperty('--qv-tabs-h', (tb && tb.offsetWidth > tb.offsetHeight ? tb.offsetHeight : 0) + 'px'); } catch (e) { try { console.warn('tvaQuizUI', screen, e); } catch (x) { } }
  }
  function install(ctx) { X = ctx; watchSystem(); applyTheme(); }
  applyTheme(); watchSystem();
  root.tvaQuizUI = { install: install, after: after, settings: settings, applyTheme: applyTheme, theme: lsGet, KEY: KEY, resolved: resolved };
})(window);
