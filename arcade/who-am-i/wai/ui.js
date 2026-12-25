/* Who Am I? · G2.0 — interfaccia «fascicolo TVA». Solo DOM costruito (textContent), nessun HTML da dati, nessuna rete oltre al JSON locale.
   Ritratti privati dell'Atlante: lettura di SOLA LETTURA e solo alla rivelazione finale (mai prima, mai copiati). */
(function (root) {
  'use strict';
  var W = root.TvaWai, S = root.TvaWaiStore, D = root.document;
  var KL = { continuita: 'Continuità', identita: 'Identità', occupazione: 'Occupazione', luoghi: 'Luoghi e affiliazioni', opere: 'Opere', poteri: 'Poteri', vicende: 'Vicende', editoriale: 'Nota editoriale', interpreti: 'Interpreti', relazioni: 'Relazioni', gruppi: 'Gruppi', profilo: 'Profilo', fumetti: 'Fumetti' };
  var MODES = {
    libera: { t: 'Indagine libera', d: 'Casi senza fine, a tua scelta di difficoltà.', diff: true },
    giornaliera: { t: 'Sfida giornaliera', d: 'Un solo fascicolo al giorno, uguale per tutti.', diff: true },
    tempo: { t: 'Contro il tempo', d: '120 secondi: indizi e risposte costano o regalano tempo.' },
    sopravvivenza: { t: 'Sopravvivenza', d: '3 vite, difficoltà crescente ogni 4 casi.' },
    multiverso: { t: 'Multiverso', d: 'Individua l’esatta incarnazione, non solo il personaggio.', diff: true },
    tematiche: { t: 'Indagini tematiche', d: 'Fascicoli raggruppati per tema.', diff: true, theme: true }
  };
  var ORDER = ['libera', 'giornaliera', 'tempo', 'sopravvivenza', 'multiverso', 'tematiche'];
  var ST = { ix: null, data: null, mode: 'libera', diff: 'agente', theme: 'villain', run: null, pick: null, last: 0, timer: 0, saveAt: 0, busy: false };

  function $(id) { return D.getElementById(id); }
  function el(tag, cls, txt) { var e = D.createElement(tag); if (cls) e.className = cls; if (txt !== undefined && txt !== null) e.textContent = txt; return e; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); return n; }
  function say(t) { $('msg').textContent = t || ''; }
  function fmt(ms) { var s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return m + ':' + ('0' + (s % 60)).slice(-2); }

  /* ------------------------------------------------------------ dialogo di conferma (niente confirm()) */
  function ask(msg, ok) {
    return new Promise(function (res) {
      var d = $('tva-dlg'); $('tva-dlg-t').textContent = msg; $('tva-dlg-ok').textContent = ok || 'Conferma'; d.classList.add('on');
      var done = function (v) { d.classList.remove('on'); $('tva-dlg-ok').onclick = $('tva-dlg-no').onclick = null; res(v); };
      $('tva-dlg-ok').onclick = function () { done(true); }; $('tva-dlg-no').onclick = function () { done(false); }; $('tva-dlg-no').focus();
    });
  }

  /* ------------------------------------------------------------ ponte di sola lettura sui ritratti privati */
  var PORT = { p: null };
  function portraits() {
    if (PORT.p) return PORT.p;
    PORT.p = new Promise(function (res) {
      try {
        if (!root.indexedDB || typeof root.indexedDB.databases !== 'function') return res({});
        root.indexedDB.databases().then(function (l) {
          if (!l.some(function (x) { return x.name === 'tva-atlante-ritratti'; })) return res({});
          var rq = root.indexedDB.open('tva-atlante-ritratti'), ab = false;
          rq.onupgradeneeded = function () { ab = true; try { rq.transaction.abort(); } catch (e) { /* nulla */ } };
          rq.onerror = rq.onblocked = function () { res({}); };
          rq.onsuccess = function () {
            var db = rq.result;
            try {
              if (!db.objectStoreNames.contains('ritratti')) { db.close(); return res({}); }
              var g = db.transaction('ritratti', 'readonly').objectStore('ritratti').getAll();
              g.onsuccess = function () { var o = {}; (g.result || []).forEach(function (r) { if (r && r.kind === 'copy' && r.blob instanceof Blob && typeof r.id === 'string') o[r.id] = r.blob; }); db.close(); res(o); };
              g.onerror = function () { db.close(); res({}); };
            } catch (e) { try { db.close(); } catch (x) { /* nulla */ } res({}); }
          };
        }, function () { res({}); });
      } catch (e) { res({}); }
    });
    return PORT.p;
  }
  function hasDossier(c) { return c.k !== 'leg' || !!(c.dz || (ST.ix.data.ll && ST.ix.data.ll[c.i])); }
  function atlasId(c) { return c.dz || (ST.ix.data.ll && ST.ix.data.ll[c.i]) || c.i; }

  /* ------------------------------------------------------------ avvio e dati */
  function load() {
    return fetch('wai/data/casi.json', { cache: 'force-cache' }).then(function (r) { if (!r.ok) throw new Error('dati'); return r.json(); }).then(function (d) { ST.data = d; ST.ix = W.makeIndex(d); });
  }

  /* ------------------------------------------------------------ schermata iniziale */
  function drawSetup() {
    var ul = clear($('modes'));
    ORDER.forEach(function (m) {
      var li = el('li'), b = el('button', 'mode'); b.type = 'button'; b.setAttribute('aria-pressed', String(ST.mode === m)); b.dataset.mode = m;
      b.appendChild(el('b', '', MODES[m].t)); b.appendChild(el('small', '', MODES[m].d));
      if (S.hasRun(m)) b.appendChild(el('span', 'res', 'Partita da riprendere'));
      b.addEventListener('click', function () { ST.mode = m; drawSetup(); });
      li.appendChild(b); ul.appendChild(li);
    });
    var M = MODES[ST.mode];
    $('diffw').hidden = !M.diff;
    clear($('diff'));
    Object.keys(W.RULES.DIFF).forEach(function (k) {
      var o = D.createElement('option'); o.value = k; o.textContent = W.RULES.DIFF[k].label + ' · ' + W.RULES.DIFF[k].tries + ' tentativi'; if (k === ST.diff) o.selected = true; $('diff').appendChild(o);
    });
    $('themew').hidden = !M.theme;
    var ch = clear($('themes'));
    Object.keys(W.RULES.THEMES).forEach(function (k) {
      var n = ST.ix.data.casi.filter(function (c) { return (c.t || []).indexOf(k) >= 0; }).length; if (!n) return;
      var b = el('button', 'chip', W.RULES.THEMES[k] + ' (' + n + ')'); b.type = 'button'; b.setAttribute('aria-pressed', String(ST.theme === k));
      b.addEventListener('click', function () { ST.theme = k; drawSetup(); }); ch.appendChild(b);
    });
    var rs = clear($('resume'));
    var saved = S.loadRun(ST.ix, ST.mode);
    rs.hidden = !saved;
    if (saved) {
      rs.appendChild(el('span', '', 'Partita salvata: ' + (saved.solved + saved.failed) + ' casi, ' + saved.score + ' punti.'));
      var b = el('button', 'pri', 'Riprendi'); b.type = 'button'; b.id = 'resumebtn'; b.addEventListener('click', function () { begin(saved); }); rs.appendChild(b);
    }
    var done = ST.mode === 'giornaliera' ? S.dailyRecord(S.today()) : null;
    $('new').textContent = done ? 'Rivedi l’esito di oggi' : (saved ? 'Nuova partita' : 'Apri il fascicolo');
    drawStats();
  }
  function drawStats() {
    var st = S.stats(), box = clear($('statsbox')), tot = { p: 0, w: 0 };
    ORDER.forEach(function (m) { tot.p += st.m[m].p; tot.w += st.m[m].w; });
    var dl = el('dl', 'stats');
    [['Casi giocati', tot.p], ['Risolti', tot.w], ['Precisione', tot.p ? Math.round(100 * tot.w / tot.p) + '%' : '—'], ['Serie migliore', st.st.best], ['Serie giornaliera', st.m.giornaliera.ds], ['Record giornaliero', st.m.giornaliera.dbs]].forEach(function (x) {
      var d = el('div'); d.appendChild(el('dt', '', x[0])); d.appendChild(el('dd', '', String(x[1]))); dl.appendChild(d);
    });
    box.appendChild(dl);
    var t = el('table', 'tbl'), th = el('tr'); ['Modalità', 'Casi', 'Vinti', 'Record'].forEach(function (h) { th.appendChild(el('th', '', h)); }); t.appendChild(th);
    ORDER.forEach(function (m) {
      var r = st.m[m], tr = el('tr'); var rec = (m === 'tempo' || m === 'sopravvivenza') ? r.best + ' (' + (r.bsolved || 0) + ' casi)' : r.best;
      [MODES[m].t, r.p, r.w, rec].forEach(function (v) { tr.appendChild(el('td', '', String(v))); }); t.appendChild(tr);
    });
    box.appendChild(t);
    var thm = Object.keys(st.th); if (thm.length) { box.appendChild(el('p', 'note', 'Temi: ' + thm.map(function (k) { return (W.RULES.THEMES[k] || k) + ' ' + st.th[k].w + '/' + st.th[k].p; }).join(' · '))); }
  }

  /* ------------------------------------------------------------ partita */
  function start() {
    var m = ST.mode;
    if (m === 'giornaliera') {
      var rec = S.dailyRecord(S.today());
      if (rec) { showDailyDone(rec); return; }
    }
    var saved = S.hasRun(m);
    (saved ? ask('Esiste una partita salvata in questa modalità. Iniziarne una nuova la sostituisce.', 'Sostituisci') : Promise.resolve(true)).then(function (ok) {
      if (!ok) return;
      var o = { mode: m, diff: ST.diff, theme: ST.theme, date: S.today(), recent: S.recent() };
      if (m === 'giornaliera') { var lg = S.legacyDailyAnswer(ST.ix); if (lg) o.forced = lg; }
      var run = W.newRun(ST.ix, o);
      if (!run) { say('Nessun fascicolo disponibile per questa selezione.'); return; }
      S.saveRun(run); S.saveRecent(run.rc); begin(run);
    });
  }
  function begin(run) {
    if (!$('tut').hidden) tutClose('skip');
    ST.run = run; ST.pick = null; ST.last = root.performance.now();
    $('setup').hidden = true; $('game').hidden = false; $('final').hidden = true; say('');
    draw(); startTimer();
    if (run.cur && run.cur.done) showReveal(); else $('guess').focus();
  }
  function famOfCase(id) { var f = null; Object.keys(ST.ix.data.mvf || {}).forEach(function (k) { if (ST.ix.data.mvf[k].m.indexOf(id) >= 0) f = ST.ix.data.mvf[k]; }); return f; }

  function draw() {
    var run = ST.run, c = run.cur, v = W.caseView(ST.ix, run), m = MODES[run.mode];
    var bar = clear($('gbar'));
    function add(l, val, cls) { var s = el('span'); s.appendChild(D.createTextNode(l + ' ')); s.appendChild(el('b', cls || '', String(val))); bar.appendChild(s); }
    add(m.t + ' ·', 'caso ' + (run.n + 1));
    add('Punti', run.score); add('Serie', run.streak);
    if (run.mode === 'sopravvivenza') { var lv = el('span', 'lives', new Array(run.lives + 1).join('♥') + new Array(3 - run.lives + 1).join('♡')); lv.setAttribute('aria-label', run.lives + ' vite'); bar.appendChild(lv); }
    if (run.mode === 'tempo') { var tm = el('span', 'timer' + (run.tleft < 15000 ? ' low' : ''), fmt(run.tleft)); tm.id = 'timer'; bar.appendChild(tm); }
    if (run.mode === 'multiverso') { var f = famOfCase(c.id); if (f) add('Personaggio:', f.n); }
    if (run.mode === 'tematiche') add('Tema:', W.RULES.THEMES[run.theme]);
    if (run.mode === 'libera' || run.mode === 'multiverso' || run.mode === 'tematiche' || run.mode === 'giornaliera') add('Difficoltà', W.RULES.DIFF[run.diff].label);
    var ol = clear($('clues'));
    v.shown.forEach(function (cl, i) {
      var li = el('li', 'clue' + (i === v.shown.length - 1 && ST.fresh ? ' new' : '')); li.appendChild(el('span', 'k', 'Indizio ' + (i + 1) + ' · ' + (KL[cl.k] || cl.k))); li.appendChild(D.createTextNode(cl.x)); ol.appendChild(li);
    });
    for (var i = v.shown.length; i < v.total; i++) { var r = el('li', 'clue red'); r.appendChild(el('span', '', 'Indizio ' + (i + 1))); r.appendChild(el('i')); r.setAttribute('aria-label', 'Indizio ' + (i + 1) + ' non ancora rivelato'); ol.appendChild(r); }
    ST.fresh = false;
    var cost = run.mode === 'tempo' ? '−5 secondi' : '−100 punti';
    $('more').textContent = 'Rivela un altro indizio (' + cost + ')'; $('more').disabled = !v.canReveal;
    var ikb = $('ikb'), ikf = $('ikf'), live = !c.done && !run.over;
    if (v.ik) {
      ikb.hidden = !live || v.ikUsed; ikb.textContent = 'Identikit (' + (run.mode === 'tempo' ? '−5 secondi' : '−' + W.RULES.IK_COST + ' punti') + ')';
      ikf.hidden = !v.ikUsed || !live; if (v.ikUsed && live && $('ikimg').getAttribute('data-k') !== v.ik) { $('ikimg').setAttribute('data-k', v.ik); $('ikimg').src = '../assets/who_am_i_identikit/' + encodeURIComponent(v.ik) + '.svg'; }
    } else { ikb.hidden = true; ikf.hidden = true; }
    $('ask').disabled = !!c.done || run.over; $('guess').disabled = !!c.done || run.over;
    $('tries').textContent = c.done ? '' : 'Tentativi rimasti: ' + c.tries;
    var hs = clear($('hist'));
    c.hist.forEach(function (h) {
      if (h.k === 'win') return;
      var li = el('li'), t = el('div', 't'); var lab = ST.ix.man[h.g] ? ST.ix.man[h.g].n + ' (mantello)' : (ST.ix.labels[h.g] || h.g);
      t.appendChild(el('span', '', lab)); t.appendChild(el('span', 'tag ' + h.k, h.k === 'partial' ? 'Parziale' : 'Errata')); li.appendChild(t);
      if (h.c && h.c.length) { var cm = el('div', 'cmp'); h.c.forEach(function (x) { cm.appendChild(el('span', x.ok ? 'y' : 'n', (x.ok ? '✓ ' : '✗ ') + x.l)); }); li.appendChild(cm); }
      if (h.n) li.appendChild(el('div', 'note', h.n));
      hs.appendChild(li);
    });
    $('leave').hidden = false;
  }

  /* ------------------------------------------------------------ risposta */
  function sugg() {
    var q = W.norm($('guess').value), ul = clear($('sug'));
    ST.pick = null;
    if (q.length < 2) { ul.hidden = true; return; }
    var seen = {}, out = [];
    Object.keys(ST.ix.names).forEach(function (k) {
      var p = k.indexOf(q); if (p < 0) return;
      ST.ix.names[k].forEach(function (id) { if (seen[id]) return; seen[id] = 1; out.push({ id: id, s: (p === 0 ? 0 : 1), l: ST.ix.labels[id] || id }); });
    });
    Object.keys(ST.ix.mnames).forEach(function (k) { if (k.indexOf(q) >= 0) out.push({ id: 'm:' + ST.ix.mnames[k][0], s: 2, l: ST.ix.man[ST.ix.mnames[k][0]].n + ' (mantello)' }); });
    out.sort(function (a, b) { return a.s - b.s || (a.l < b.l ? -1 : 1); });
    out = out.slice(0, 8); ul.hidden = !out.length;
    out.forEach(function (o, i) {
      var li = el('li', '', o.l); li.setAttribute('role', 'option'); li.id = 'sg' + i; li.dataset.id = o.id;
      li.addEventListener('mousedown', function (e) { e.preventDefault(); choose(o); }); ul.appendChild(li);
    });
  }
  function choose(o) { $('guess').value = o.l; ST.pick = o; $('sug').hidden = true; }
  function submit() {
    var run = ST.run, c = run.cur; if (!c || c.done || run.over || ST.busy) return;
    var txt = $('guess').value, id = null, mant = null;
    clear($('amb')).hidden = true;
    if (ST.pick && $('guess').value === ST.pick.l) { if (ST.pick.id.indexOf('m:') === 0) mant = ST.pick.id.slice(2); else id = ST.pick.id; }
    else {
      var r = W.resolve(ST.ix, txt);
      if (r.kind === 'vuoto') { say('Scrivi un nome.'); return; }
      if (r.kind === 'nessuno') { say('Nessuna identità con questo nome nell’archivio: controlla l’ortografia o scegli dai suggerimenti.'); return; }
      if (r.kind === 'ambiguo') { chooser(r.ids); return; }
      if (r.kind === 'mantello') mant = r.ids[0]; else id = r.ids[0];
    }
    if (mant) { var tit = ST.ix.man[mant].m; apply(W.guess(ST.ix, run, tit[0], { mantello: mant }), tit[0], mant); } else apply(W.guess(ST.ix, run, id), id);
  }
  function chooser(ids) {
    var a = clear($('amb')); a.hidden = false;
    a.appendChild(el('p', '', 'Più identità con questo nome. Quale intendi? (nessun tentativo consumato)'));
    var ch = el('div', 'chips');
    ids.slice(0, 12).forEach(function (id) { var b = el('button', 'chip', ST.ix.labels[id] || id); b.type = 'button'; b.addEventListener('click', function () { a.hidden = true; clear(a); apply(W.guess(ST.ix, ST.run, id), id); }); ch.appendChild(b); });
    a.appendChild(ch);
  }
  function apply(res, gid, mant) {
    var run = ST.run, c = run.cur, h = c.hist[c.hist.length - 1];
    if (res.kind === 'ripetuta') { say('Hai già provato questa identità.'); return; }
    if (res.kind === 'inattivo') return;
    if (res.kind === 'chiarimento') { say('Questo mantello appartiene a più titolari, compreso quello cercato: indica l’identità precisa (nessun tentativo consumato).'); $('guess').value = ''; $('guess').focus(); S.saveRun(run); return; }
    $('guess').value = ''; ST.pick = null; $('sug').hidden = true;
    if (res.kind !== 'corretta' && h) {
      h.c = res.cmp || [];
      if (res.kind === 'parziale-incarnazione') h.n = 'Stessa famiglia di personaggi, ma un’altra incarnazione (−40 punti).';
      else if (res.kind === 'parziale-mantello') h.n = 'Condividono un mantello o titolo, ma non sono la stessa identità (−40 punti).';
      else if (res.kind === 'errata') h.n = 'Non è questa identità (−80 punti).';
    }
    say(res.kind === 'corretta' ? (res.incarnazione ? 'Identità riconosciuta (altra incarnazione dello stesso personaggio).' : 'Identificazione confermata.') : (res.kind === 'errata' ? 'Non è lui.' : 'Quasi: risposta parziale.'));
    S.saveRun(run);
    if (c.done || run.over) closeCase(); else draw();
  }
  function revealIk() { var r = W.revealIdentikit(ST.ix, ST.run); if (!r.ok) return; S.saveRun(ST.run); if (ST.run.over) closeCase(); else { say('Identikit sbloccato: è solo un suggerimento visivo astratto.'); draw(); } }
  function reveal() { var r = W.revealClue(ST.ix, ST.run); if (!r.ok) return; ST.fresh = true; S.saveRun(ST.run); if (ST.run.over) closeCase(); else { say(''); draw(); } }

  /* ------------------------------------------------------------ chiusura caso */
  function closeCase() {
    var run = ST.run, c = run.cur, st = S.stats(), won = !!(c.done && c.done.won), last = run.log[run.log.length - 1] || { clues: c.k, wrong: 0, partial: 0 };
    var single = run.mode !== 'tempo' && run.mode !== 'sopravvivenza';
    if (single && c.done && !c.sc) {
      c.sc = 1;
      W.applyResult(st, { mode: run.mode, theme: run.theme, solved: won ? 1 : 0, score: c.done.points, cases: 1, clues: c.k, bestStreak: run.bestStreak });
      st.st.cur = won ? st.st.cur + 1 : 0; if (st.st.cur > st.st.best) st.st.best = st.st.cur;
      if (run.mode === 'giornaliera') {
        if (!S.dailyRecord(run.date)) { W.applyDaily(st, run.date, won); S.writeDaily(run.date, run.diff, won, c.done.points, c.id); }
      }
    }
    if (run.over && !single && !run.sc) { run.sc = 1; W.applyResult(st, W.summary(run)); }
    S.saveRun(run); S.saveStats(st);
    if (run.over) S.clearRun(run.mode);
    stopTimer(); draw(); showReveal();
  }
  function showReveal() {
    var run = ST.run, c = run.cur, ix = ST.ix, cs = ix.by[c.id] || { n: c.id, cl: W.cluesOf(ix, run.mode, c.id), u: '' };
    var won = c.done && c.done.won, box = clear($('reveal')); box.hidden = false;
    var nm = (ix.nomi[c.id] && ix.nomi[c.id][1]) || cs.n, uni = ix.uni[(ix.nomi[c.id] || [])[2] || cs.u] || '';
    var hd = el('div', 'hd'); hd.tabIndex = -1; hd.id = 'rvhd';
    hd.appendChild(el('div', 'res ' + (won ? 'ok' : 'ko'), won ? 'Caso risolto · ' + c.done.points + ' punti' : (c.done && c.done.why === 'tempo' ? 'Tempo scaduto' : 'Caso non risolto')));
    hd.appendChild(el('b', '', nm)); if (run.mode === 'multiverso' && uni) hd.appendChild(el('div', 'note', 'Continuità: ' + uni)); box.appendChild(hd);
    var rv = el('div', 'rv'), img = el('div', 'img'); rv.appendChild(img);
    var ph = el('span', 'ph', nm.charAt(0)); img.appendChild(ph);
    var key = atlasId(cs);
    portraits().then(function (map) {
      var blob = map[key] || map[c.id];
      if (blob) { var u = root.URL.createObjectURL(blob), im = el('img'); im.alt = 'Ritratto di ' + nm; im.onload = function () { clear(img); img.appendChild(im); img.appendChild(el('span', 'cap', 'Ritratto personale dell’Atlante')); }; im.src = u; }
      else if (cs.k === 'leg') { var im2 = el('img'); im2.alt = 'Scheda di ' + nm; im2.onload = function () { clear(img); img.appendChild(im2); }; im2.onerror = function () { /* resta il segnaposto */ }; im2.src = '../assets/who_am_i_reveal_cards/' + c.id + '.webp'; }
    });
    var body = el('div', 'body'); body.appendChild(el('h2', '', 'Perché questi indizi'));
    var wl = el('ul', 'why'); W.cluesOf(ix, run.mode, c.id).forEach(function (cl, i) {
      var li = el('li', i < c.k ? 'used' : ''); li.appendChild(D.createTextNode((i < c.k ? 'Indizio ' + (i + 1) + ' (rivelato) · ' : 'Indizio ' + (i + 1) + ' (non usato) · ') + (KL[cl.k] || cl.k) + ': ' + cl.x)); li.appendChild(el('small', '', 'Fonte: ' + (cl.s || 'Atlante TVA'))); wl.appendChild(li);
    }); body.appendChild(wl);
    var acts = el('div', 'acts');
    if (hasDossier(cs)) { var a = el('a', 'btn', 'Apri il dossier nell’Atlante'); a.href = '../../index.html#atl=' + encodeURIComponent(key); a.id = 'dossierlink'; acts.appendChild(a); }
    var single = run.mode === 'libera' || run.mode === 'multiverso' || run.mode === 'tematiche';
    if (!run.over && run.mode !== 'giornaliera') { var nx = el('button', 'pri', 'Prossimo fascicolo'); nx.type = 'button'; nx.id = 'nextcase'; nx.addEventListener('click', nextCase); acts.appendChild(nx); }
    var en = el('button', '', run.over ? 'Riepilogo' : (single ? 'Termina indagine' : 'Esci')); en.type = 'button'; en.id = 'endrun'; en.addEventListener('click', endRun); acts.appendChild(en);
    body.appendChild(acts); rv.appendChild(body); box.appendChild(rv);
    $('answerp').hidden = true; $('cluep').hidden = false;
    hd.focus({ preventScroll: false });
  }
  function nextCase() {
    var run = ST.run; if (!W.next(ST.ix, run)) { endRun(); return; }
    S.saveRun(run); S.saveRecent(run.rc); $('reveal').hidden = true; $('answerp').hidden = false; say(''); ST.last = root.performance.now(); draw(); startTimer(); $('guess').focus();
  }
  function endRun() {
    var run = ST.run, st = S.stats();
    stopTimer();
    if (!run.over) { run.over = true; run.why = run.why || 'conclusa'; var single = run.mode !== 'tempo' && run.mode !== 'sopravvivenza'; if (!single && !run.sc) { run.sc = 1; W.applyResult(st, W.summary(run)); S.saveStats(st); } }
    S.clearRun(run.mode);
    var s = W.summary(run), f = clear($('final')); f.hidden = false; $('game').hidden = true;
    f.appendChild(el('h2', '', 'Riepilogo indagine · ' + MODES[run.mode].t));
    var dl = el('dl', 'stats'); [['Risolti', s.solved], ['Falliti', s.failed], ['Punti', s.score], ['Serie migliore', s.bestStreak], ['Indizi usati', s.clues], ['Casi', s.cases]].forEach(function (x) { var d = el('div'); d.appendChild(el('dt', '', x[0])); d.appendChild(el('dd', '', String(x[1]))); dl.appendChild(d); });
    f.appendChild(dl);
    var b = el('button', 'pri', 'Torna all’archivio'); b.type = 'button'; b.id = 'home'; b.addEventListener('click', home); f.appendChild(el('div', 'acts')).appendChild(b);
    $('final').scrollIntoView({ block: 'start' });
  }
  function home() { stopTimer(); ST.run = null; $('game').hidden = true; $('final').hidden = true; $('reveal').hidden = true; $('answerp').hidden = false; $('setup').hidden = false; drawSetup(); }
  function showDailyDone(rec) {
    var f = clear($('final')); f.hidden = false; $('setup').hidden = true; $('game').hidden = true;
    f.appendChild(el('h2', '', 'Sfida giornaliera · ' + rec.date));
    f.appendChild(el('p', '', rec.won ? 'Fascicolo di oggi risolto: ' + rec.points + ' punti. Torna domani per il prossimo.' : 'Il fascicolo di oggi non è stato risolto. Torna domani per il prossimo.'));
    var id = W.canon(ST.ix, rec.answer), c = ST.ix.by[id] || ST.ix.by[rec.answer], key = c ? atlasId(c) : id;
    var acts = el('div', 'acts'), a = el('a', 'btn', 'Apri il dossier nell’Atlante'); a.href = '../../index.html#atl=' + encodeURIComponent(key); if (!c || hasDossier(c)) acts.appendChild(a);
    var b = el('button', 'pri', 'Torna all’archivio'); b.type = 'button'; b.id = 'home'; b.addEventListener('click', home); acts.appendChild(b); f.appendChild(acts);
  }

  /* ------------------------------------------------------------ tempo */
  function startTimer() {
    stopTimer(); var run = ST.run; if (!run || run.mode !== 'tempo' || run.over || (run.cur && run.cur.done)) return;
    ST.last = root.performance.now(); ST.saveAt = ST.last;
    ST.timer = root.setInterval(function () {
      var now = root.performance.now(), dt = now - ST.last; ST.last = now;
      if (D.hidden) return;                                   /* pagina nascosta: il tempo non scorre */
      var ended = W.tick(ST.ix, run, dt), t = $('timer'); if (t) { t.textContent = fmt(run.tleft); t.className = 'timer' + (run.tleft < 15000 ? ' low' : ''); }
      if (ended) { closeCase(); return; }
      if (now - ST.saveAt > 1000) { ST.saveAt = now; S.saveRun(run); }
    }, 250);
  }
  function stopTimer() { if (ST.timer) { root.clearInterval(ST.timer); ST.timer = 0; } if (ST.run && ST.run.mode === 'tempo' && !ST.run.over) S.saveRun(ST.run); }

  /* ------------------------------------------------------------ tutorial (G2.1)
     Prova guidata su un caso di esempio: nessuna partita, nessuna statistica, nessun record, nessun salvataggio di gioco. */
  var TUT = { i: 0, ex: null, shown: 1, done: false };
  function tutorial(force) {
    if (!force && S.tutorialDone()) return;
    var ex = ST.ix.by['iron-man'] || ST.ix.data.casi.filter(function (c) { return c.k === 'leg'; })[0];
    if (!ex) return;
    TUT.i = 0; TUT.ex = ex; TUT.shown = 1; TUT.done = false; $('tut').hidden = false; tutDraw();
  }
  function tutClose(mark) { $('tut').hidden = true; clear($('tut-x')); if (mark) S.setTutorial(mark); }
  function tutDraw() {
    var ex = TUT.ex, x = clear($('tut-x')), nx = $('tut-next');
    $('tut-n').textContent = 'Tutorial · passo ' + (TUT.i + 1) + ' di 3';
    nx.disabled = false;
    if (TUT.i === 0) {
      $('tut-t').textContent = 'Scegli un’indagine';
      x.appendChild(D.createTextNode('Sei modalità: Libera, Giornaliera, Contro il tempo, Sopravvivenza, Multiverso e Tematiche. Poi premi «Apri il fascicolo»: ti viene dato un personaggio da identificare.'));
      nx.textContent = 'Avanti';
    } else if (TUT.i === 1) {
      $('tut-t').textContent = 'Gli indizi si pagano';
      x.appendChild(D.createTextNode('Il primo indizio è gratuito. Ogni indizio in più costa 100 punti: prova con questo caso di esempio.'));
      var ol = el('ol', 'clues'); for (var i = 0; i < TUT.shown && i < ex.cl.length; i++) { var li = el('li', 'clue'); li.appendChild(el('span', 'k', 'Indizio ' + (i + 1))); li.appendChild(D.createTextNode(ex.cl[i].x)); ol.appendChild(li); }
      x.appendChild(ol);
      var rb = el('button', '', 'Rivela un altro indizio (−100 punti)'); rb.type = 'button'; rb.disabled = TUT.shown >= Math.min(3, ex.cl.length);
      rb.addEventListener('click', function () { TUT.shown++; tutDraw(); }); x.appendChild(rb);
      x.appendChild(el('p', 'note', 'Con un indizio solo si ottengono 1.000 punti; con ' + TUT.shown + ' indizi ' + (1000 - 100 * (TUT.shown - 1)) + '. Gli errori costano 80 punti, le risposte parziali 40. In alcuni casi c’è anche un identikit facoltativo, che costa 100 punti.'));
      nx.textContent = 'Avanti';
    } else {
      $('tut-t').textContent = 'Rispondi con il nome';
      x.appendChild(D.createTextNode('Scrivi il nome e scegli dai suggerimenti. Prova ora: di chi parlano gli indizi?'));
      var inp = el('input'); inp.type = 'text'; inp.id = 'tut-in'; inp.placeholder = 'Nome del personaggio'; inp.autocomplete = 'off'; inp.setAttribute('aria-label', 'Risposta di prova'); x.appendChild(inp);
      var fb = el('p', 'note'); fb.id = 'tut-fb'; fb.setAttribute('role', 'status'); x.appendChild(fb);
      nx.textContent = 'Verifica';
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); nx.click(); } });
    }
  }
  function tutNext() {
    if (TUT.i < 2) { TUT.i++; tutDraw(); return; }
    if (TUT.done) { tutClose('done'); return; }
    var inp = $('tut-in'), fb = $('tut-fb'), r = W.resolve(ST.ix, inp ? inp.value : '');
    if (r.kind === 'vuoto') { fb.textContent = 'Scrivi un nome.'; return; }
    if (r.kind === 'nessuno' || r.kind === 'mantello') { fb.textContent = 'Nome non riconosciuto: scrivilo per esteso.'; return; }
    if (r.ids.some(function (i) { return W.sameIdentity(ST.ix, i, TUT.ex.i); })) { fb.textContent = 'Esatto, è ' + (ST.ix.labels[TUT.ex.i] || TUT.ex.n) + '. Nella partita vera il caso si chiude e vedi la scheda.'; TUT.done = true; $('tut-next').textContent = 'Fine'; $('tut-skip').hidden = true; }
    else fb.textContent = 'Non è lui: nella partita vera costerebbe 80 punti. Riprova.';
  }

  /* ------------------------------------------------------------ init */
  function init() {
    $('new').addEventListener('click', start);
    $('tut-next').addEventListener('click', tutNext); $('tut-skip').addEventListener('click', function () { tutClose('skip'); });
    $('diff').addEventListener('change', function () { ST.diff = $('diff').value; });
    $('more').addEventListener('click', reveal); $('ikb').addEventListener('click', revealIk); $('tutb').addEventListener('click', function () { tutorial(true); });
    $('ask').addEventListener('click', submit);
    $('leave').addEventListener('click', function () { ask('Interrompere l’indagine? La partita resta salvata e potrai riprenderla.', 'Esci').then(function (ok) { if (ok) { stopTimer(); if (ST.run && !ST.run.over) S.saveRun(ST.run); home(); } }); });
    var g = $('guess');
    function seeInput() { root.setTimeout(function () { try { $('answerp').scrollIntoView({ block: 'end', behavior: 'auto' }); } catch (e) { /* nulla */ } }, 250); }
    g.addEventListener('focus', seeInput);
    if (root.visualViewport) root.visualViewport.addEventListener('resize', function () { if (D.activeElement === g) seeInput(); });
    g.addEventListener('input', sugg);
    g.addEventListener('keydown', function (e) {
      var ul = $('sug'), items = ul.querySelectorAll('li'), cur = ul.querySelector('[aria-selected=true]'), i = cur ? Array.prototype.indexOf.call(items, cur) : -1;
      if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); if (cur) cur.setAttribute('aria-selected', 'false'); items[(i + 1) % items.length].setAttribute('aria-selected', 'true'); }
      else if (e.key === 'ArrowUp' && items.length) { e.preventDefault(); if (cur) cur.setAttribute('aria-selected', 'false'); items[(i - 1 + items.length) % items.length].setAttribute('aria-selected', 'true'); }
      else if (e.key === 'Enter') { e.preventDefault(); if (cur && !ul.hidden) choose({ id: cur.dataset.id, l: cur.textContent }); else submit(); }
      else if (e.key === 'Escape') { ul.hidden = true; }
    });
    g.addEventListener('blur', function () { root.setTimeout(function () { $('sug').hidden = true; }, 150); });
    D.addEventListener('visibilitychange', function () { if (D.hidden) { if (ST.run && !ST.run.over) S.saveRun(ST.run); } else ST.last = root.performance.now(); });
    root.addEventListener('pagehide', function () { if (ST.run && !ST.run.over) S.saveRun(ST.run); });
    load().then(function () { drawSetup(); $('loading').hidden = true; $('setup').hidden = false; tutorial(false); }).catch(function () { $('loading').textContent = 'Archivio non disponibile: ricarica la pagina.'; });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
  root.TvaWaiUi = { state: ST };
})(typeof self !== 'undefined' ? self : this);
