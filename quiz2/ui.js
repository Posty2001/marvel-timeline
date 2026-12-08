/* TVA Quiz 2.0 · Q7 — «Varco TVA»: livello di presentazione (strangler). Nessuna regola di gioco, nessun XP/PC, nessuna scrittura nel registro v2.
   Il motore disegna le schermate come sempre; dopo ogni disegno `after()` le rifinisce (icone, emblemi, copertine, navigazione, sezioni).
   Se questo file non si carica, il Quiz resta quello di Q6 (la navigazione torna a 4 voci per via di TAB, il resto è identico).
   Unica scrittura: preferenza locale del tema `tva-quiz-theme` (auto|light|dark), mai nel profilo, nel backup o nella sincronizzazione. */
(function (root) {
  'use strict';
  var KEY = 'tva-quiz-theme', X = null, I = root.tvaQuizIcons, mq = null;
  function lsGet() { try { return root.localStorage.getItem(KEY) || 'auto'; } catch (e) { return 'auto'; } }
  function lsSet(v) { try { root.localStorage.setItem(KEY, v); } catch (e) { } }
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
    var h = X.h, row = h('div', { class: 'qv-seg', role: 'group', 'aria-label': label || 'Sezioni' });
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
    var ms = $$('.modes', main)[0]; if (ms) { var t = h('h3', { class: 'qv-sec-t' }, ['Modalità di gioco']); main.insertBefore(t, ms); }
  }
  function camp(app, main) {
    main.classList.add('camp-s'); main.insertBefore(head(), main.firstChild);
    $$('.wcard', main).forEach(function (b) {
      var wid = (b.id || '').replace('world-', ''), c = b.style.getPropertyValue('--c') || '#d2b184', lock = b.classList.contains('lock'), sp = $('.sp', b);
      b.insertBefore(I.cover(wid, null, c.trim(), lock ? 'lock' : ''), b.firstChild);
      if (lock && sp) { var st = sp.lastElementChild; if (st) st.textContent = st.textContent.replace(/^🔒\s*/, 'Bloccato · '); }
    });
  }
  function world(app, main) {
    var wid = X.cur().w; if (!wid || $('.qv-cover', main)) return;
    $$('.node .ni', main).forEach(function (e) { if (/🔒/.test(e.textContent)) { e.textContent = ''; e.appendChild(ic('lock', 20)); } }); $$('.node .nl', main).forEach(function (e) { e.textContent = e.textContent.replace(/🔒\s*/, ''); });
    var c = '#d2b184'; try { var v = X.E.campaignView().filter(function (w) { return w.id === wid; })[0]; if (v) c = v.cat === 'mix' ? '#d2b184' : X.color(v.cat); } catch (e) { }
    var cv = I.cover(wid, null, c, ''); cv.style.borderRadius = '14px'; cv.style.maxHeight = '110px'; var k = main.firstElementChild; main.insertBefore(cv, k);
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
  function carriera(app, main) {
    var hero = $('#carHero', main); if (!hero) { if (!$('.qv-head', main)) main.insertBefore(head(), main.firstChild); return; }
    if ($('.qv-head', main)) return;
    if ($('.qv-seg', main)) return;
    var h = X.h; main.classList.add('car-s');
    var kn = $('.kicker', hero), n = kn ? (/Grado (\d)/.exec(kn.textContent) || [0, 1])[1] | 0 : 1;
    hero.classList.add('qv-carhero'); var box = h('div', { class: 'sp' }); while (hero.firstChild) box.appendChild(hero.firstChild); hero.appendChild(I.grade(n, 84)); hero.appendChild(box);
    hero.style.alignItems = 'flex-start';
    var T = root.tvaCarriera && root.tvaCarriera.TROPHIES || [], idx = {}, cnt = {}; T.forEach(function (t) { cnt[t.g] = cnt[t.g] || 0; idx[t.id] = { g: t.g, i: cnt[t.g]++ }; });
    $$('.car-tr', main).forEach(function (el) { var d = idx[el.getAttribute('data-id')]; if (!d) return; el.insertBefore(I.trophy(d.g, d.i, el.classList.contains('on') ? 'on' : el.classList.contains('na') ? 'na' : 'off', 52), el.firstChild); });
    var tr = $('#carTrofei', main); if (tr) { var grid = null; $$(':scope > .car-tr, :scope > .car-gh', tr).forEach(function (e) { if (e.classList.contains('car-gh')) { grid = null; return; } if (!grid) { grid = h('div', { class: 'qv-trgrid' }); tr.insertBefore(grid, e); } grid.appendChild(e); }); }
    var SEC = { grado: ['#carHero', '#carOnn', '#carBreak'], maestria: ['#carMaestria'], trofei: ['#carTrofei'], errori: ['#carErrori'], stat: ['#carStats'] };
    var wide = root.matchMedia && root.matchMedia('(min-width:768px) and (min-height:600px)').matches;
    function show(k) { Object.keys(SEC).forEach(function (s) { SEC[s].forEach(function (q) { var e = $(q, main); if (e) { e.classList.add('qv-sec'); e.hidden = s !== k; } }); }); X.cur().sec = k; }
    var start = X.cur().sec || 'grado', row = seg([['grado', 'Grado'], ['maestria', 'Maestria'], ['trofei', 'Sala dei trofei'], ['errori', 'Registro errori'], ['stat', 'Statistiche']], start, function (k, r) { show(k); setPressed(r, k); }, 'Sezioni della Carriera');
    main.insertBefore(row, hero); main.insertBefore(head(), main.firstChild); show(start);
    if (wide) { /* iPad: Grado sempre visibile a sinistra, sezione scelta a destra */ }
  }
  function rules(app, main) {
    var h = X.h; main.insertBefore(head(), main.firstChild);
    main.insertBefore(seg([['pref', 'Preferenze'], ['regole', 'Regole']], 'regole', function (k) { if (k === 'pref') X.go('settings'); }, 'Impostazioni'), main.children[1]);
  }

  /* ---- Impostazioni (route additiva «settings»): aspetto, audio/movimento, spoiler, segnalazioni, azzeramento ---- */
  function settings() {
    var h = X.h, E = X.E, st = X.st, kids = [], pref = lsGet();
    kids.push(head());
    kids.push(seg([['pref', 'Preferenze'], ['regole', 'Regole']], 'pref', function (k) { if (k === 'regole') X.go('rules'); }, 'Impostazioni'));
    var th = h('div', { class: 'qv-theme', role: 'group', 'aria-label': 'Tema' });
    [['auto', 'Sistema', 'auto'], ['light', 'Chiaro', 'sun'], ['dark', 'Scuro', 'moon']].forEach(function (t) { th.appendChild(h('button', { type: 'button', id: 'theme-' + t[0], 'aria-pressed': pref === t[0] ? 'true' : 'false', onclick: function () { lsSet(t[0]); applyTheme(t[0]); X.render(); } }, [ic(t[2], 22), t[1]])); });
    kids.push(h('div', { class: 'card qv-set', id: 'setTheme' }, [h('div', { class: 'kicker' }, ['Aspetto']), h('p', { class: 'srcl' }, ['«Sistema» segue il tema del dispositivo; la scelta resta salvata solo su questo dispositivo.']), th]));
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
  function play(app, main) { var b = $('#btnPause', main); if (b) { b.textContent = ''; b.appendChild(ic('pause', 22)); } }
  var SCREENS = { play: play, setup: plain, cats: plain, duel: plain, home: home, camp: camp, world: world, stats: stats, coll: coll, carriera: carriera, rules: rules };
  function clean(main) {
    $$('.ach .ic', main).forEach(function (e) { if ($('.qv-ic', e)) return; var lock = e.parentNode.classList.contains('lock') || /🔒/.test(e.textContent); e.textContent = ''; e.appendChild(ic(lock ? 'lock' : 'medal', 26)); });
    var EM = { '🔒': 'lock', '💡': 'info', '⏭': 'misto', '⚑': 'flag', '✦': 'star', '🏅': null };
    $$('button,.chip,summary', main).forEach(function (b) { var t = b.firstChild; if (!t || t.nodeType !== 3) return; var m = /^(🔒|💡|⏭|⚑|✦|🏅)\s*/.exec(t.nodeValue); if (!m) return; t.nodeValue = t.nodeValue.slice(m[0].length); if (EM[m[1]]) b.insertBefore(ic(EM[m[1]], 16), t); });
  }
  function after(screen, app) {
    try { var main = $('main.scr', app); if (!main) return; nav(app); clean(main); if (SCREENS[screen]) SCREENS[screen](app, main); } catch (e) { try { console.warn('tvaQuizUI', screen, e); } catch (x) { } }
  }
  function install(ctx) { X = ctx; watchSystem(); applyTheme(); }
  applyTheme(); watchSystem();
  root.tvaQuizUI = { install: install, after: after, settings: settings, applyTheme: applyTheme, theme: lsGet, KEY: KEY, resolved: resolved };
})(window);
