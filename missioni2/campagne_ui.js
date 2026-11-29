/* TVA Archives — Centrale Operazioni · M2 «Campagne»: interfaccia (revisione grafica m2b sulle anteprime v2 approvate).
   Elenco con copertine immersive, dettaglio con percorso narrativo dei capitoli, scheda del capitolo con obiettivi collegati, schermata cinematografica di completamento con timbro TVA,
   iPad: elenco laterale + dettaglio + pannello del capitolo. Solo textContent / nodi creati (mai HTML da dati); le copertine sono SVG costanti (campagne_art.js). Animazioni solo transform/opacity; reduced-motion rispettato. */
(function (W) {
  'use strict';
  if (W.tvaCampUI) return;
  var D = document, S = { camp: null, cap: null }, coda = [], layer = null, scenePronte = false, sceneInCaricamento = false;
  function H() { return W.tvaM2 && W.tvaM2._h; }
  function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function ap(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  var ROM = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  function tablet() { return W.innerWidth >= 768 && W.innerHeight >= 600; }
  function ridotto() { try { return W.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function art(id, mode, p) { return W.tvaCampArt ? W.tvaCampArt.svg(id, { mode: mode, p: p }) : el('span', 'cm-art'); }
  function fromSvg(str) { try { var d = new DOMParser().parseFromString(str, 'image/svg+xml'); return D.importNode(d.documentElement, true); } catch (e) { return el('span'); } }
  function ico(n) {
    var P = { lock: 'M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3', check: 'M5 12.5l4.5 4.5L19 7.5', dot: '', chev: 'M9 6l6 6-6 6', back: 'M15 5l-7 7 7 7', star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z' }[n] || '';
    var s = D.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false'); s.setAttribute('class', 'cm-i');
    if (n === 'dot') { var c = D.createElementNS(s.namespaceURI, 'circle'); c.setAttribute('cx', 12); c.setAttribute('cy', 12); c.setAttribute('r', 5); c.setAttribute('fill', 'currentColor'); s.appendChild(c); return s; }
    var pa = D.createElementNS(s.namespaceURI, 'path'); pa.setAttribute('d', P); pa.setAttribute('fill', n === 'star' ? 'currentColor' : 'none'); pa.setAttribute('stroke', 'currentColor'); pa.setAttribute('stroke-width', '2'); pa.setAttribute('stroke-linecap', 'round'); pa.setAttribute('stroke-linejoin', 'round'); s.appendChild(pa); return s;
  }
  function chip(t, k, i) { var e = el('span', 'cm-chip ' + (k || '')); if (i) e.appendChild(ico(i)); e.appendChild(D.createTextNode(t)); return e; }
  function barra(n, tot, acc) { var b = el('span', 'cm-bar'); b.setAttribute('role', 'progressbar'); b.setAttribute('aria-valuenow', String(n)); b.setAttribute('aria-valuemax', String(tot)); var i = el('i'); i.style.width = (tot ? Math.round(n / tot * 100) : 0) + '%'; b.appendChild(i); return b; }
  function bottone(t, cls, fn, aria) { var b = el('button', cls === 'cm-back' ? 'cm-back' : 'cm-btn ' + (cls || '')); b.type = 'button'; if (cls === 'cm-back') b.appendChild(ico('back')); b.appendChild(D.createTextNode(t)); if (aria) b.setAttribute('aria-label', aria); b.addEventListener('click', fn); return b; }
  function range(c) { var n = []; c.cap.forEach(function (k) { (k.titoli || []).forEach(function (t) { n.push(parseInt(t.n, 10)); }); }); if (!n.length) return ''; var a = Math.min.apply(null, n), z = Math.max.apply(null, n); function f(x) { return String(x).padStart(3, '0'); } return 'N°' + f(a) + (a === z ? '' : '–' + f(z)); }
  function rangeCap(k) { var n = (k.titoli || []).map(function (t) { return parseInt(t.n, 10); }); if (!n.length) return ''; var a = Math.min.apply(null, n), z = Math.max.apply(null, n); function f(x) { return String(x).padStart(3, '0'); } return 'N°' + f(a) + (a === z ? '' : '–' + f(z)); }
  function statoCamp(c) { return c.conclusa ? ['Conclusa', 'ok', 'check'] : !c.sbloccata ? ['Si apre dopo una campagna', 'lk', 'lock'] : c.fatti > 0 ? ['In corso', 'pr', 'dot'] : ['Disponibile', 'av', 'dot']; }
  /* conteggio uniforme: «5 essenziali · 1 facoltativo · epilogo» (mai due totali diversi) */
  function composizione(c) { return c.nEss + (c.nEss === 1 ? ' essenziale' : ' essenziali') + (c.nOpz ? ' · ' + c.nOpz + (c.nOpz === 1 ? ' facoltativo' : ' facoltativi') : '') + (c.hasEp ? ' · epilogo' : ''); }
  function avanzamento(c) { return c.fEss + ' di ' + c.nEss + ' essenziali' + (c.hasEp ? (c.epDone ? ' · epilogo compiuto' : ' · epilogo da compiere') : '') + (c.nOpz ? ' · ' + c.fOpz + ' di ' + c.nOpz + (c.nOpz === 1 ? ' facoltativo' : ' facoltativi') : ''); }
  function chipStato(k) { return k.riservato ? chip('Riservato', 'lk', 'lock') : k.done ? chip('Compiuto', 'ok', 'check') : k.stato === 'corrente' ? chip('In corso', 'pr', 'dot') : k.stato === 'sigillato' ? chip('Chiuso', 'lk', 'lock') : chip('Aperto', 'av', 'dot'); }
  function sommaCap(k) { return k.ep ? 'epilogo' : (k.tNeed ? k.tNeed + (k.tNeed === 1 ? ' titolo' : ' titoli') : 'nessun titolo') + (k.dNeed ? ' + ' + k.dNeed + (k.dNeed === 1 ? ' dossier' : ' dossier') : ''); }

  /* ---- anteprime reali delle ricompense (emblema, sfondo animato, titolo) ---- */
  function caricaScene(cb) {
    if (W.tvaT2Scenes) { cb(); return; } if (sceneInCaricamento) { coda.push(cb); return; } sceneInCaricamento = true; coda.push(cb);
    var B = (D.querySelector('meta[name="tva-build"]') || {}).content || 'x', f = ['tessera2/scene5.js', 'tessera2/sfondi.js'], i = 0;
    (function next() { if (i >= f.length) { scenePronte = true; sceneInCaricamento = false; var q = coda.splice(0); q.forEach(function (x) { try { x(); } catch (e) {} }); return; } var s = D.createElement('script'); s.src = f[i++] + '?v=' + encodeURIComponent(B); s.onload = next; s.onerror = next; D.head.appendChild(s); })();
  }
  var TIT = { 'titolo-custode-del-gene-x': 'Custode del Gene X', 'titolo-archivista-dell-infinito': 'Archivista dell\'Infinito', 'titolo-sorvegliante-incursioni': 'Sorvegliante delle Incursioni' };
  function anteprima(r, big) {
    var w = el('span', 'cm-pv ' + r.t + (big ? ' big' : ''));
    if (r.t === 'emblema' && W.tvaEmblems) { var n = parseInt(String(r.id).replace(/^e/, ''), 10); w.appendChild(fromSvg(W.tvaEmblems.svg(n, { size: big ? 84 : 52, fin: 'oro' }))); w.classList.add('glow'); }
    else if (r.t === 'sfondo') {
      w.appendChild(el('span', 'cm-pv-ph')); var put = function () { if (!w.isConnected && !w.parentNode) return; var sc = W.tvaT2Scenes && W.tvaT2Scenes.scene(r.id, 'cm' + r.id); if (sc) { var sv = fromSvg(sc); sv.setAttribute('class', 'cm-pv-sc'); sv.setAttribute('preserveAspectRatio', 'xMidYMid slice'); sv.removeAttribute('width'); sv.removeAttribute('height'); w.textContent = ''; w.appendChild(sv); } };
      caricaScene(put);
    } else { var pl = el('span', 'cm-pv-t'); pl.appendChild(ico('star')); pl.appendChild(el('b', null, TIT[r.id] || r.nome.replace(/^Titolo\s*/, '').replace(/[«»]/g, ''))); w.appendChild(pl); }
    return w;
  }
  function nomePulito(r) { return r.t === 'emblema' ? r.nome.replace(/^Emblema\s*/, '') : r.t === 'sfondo' ? r.nome.replace(/^Sfondo\s*/, '') : (TIT[r.id] || r.nome.replace(/^Titolo\s*/, '').replace(/[«»]/g, '').replace(/\s*\(invariato\)/, '')); }
  function tipoRic(r) { return r.t === 'emblema' ? 'Emblema' : r.t === 'sfondo' ? 'Sfondo animato' : 'Titolo'; }

  /* ---- copertina con testo (elenco / rail / dettaglio) ---- */
  function copertina(c, mode, tag) {
    var w = el(tag || 'span', 'cm-cov ' + mode); w.style.setProperty('--acc', c.acc); var fr = c.tot ? c.fatti / c.tot : 0;
    w.appendChild(art(c.id, mode === 'rail' ? 'thumb' : 'card', c.id === 'infinito' ? (c.conclusa ? 1 : fr) : undefined)); w.appendChild(el('span', 'cm-scrim'));
    var st = statoCamp(c); var tr = el('span', 'cm-tr'); tr.appendChild(chip(st[0], st[1], st[2])); if (mode !== 'rail') w.appendChild(tr);
    if (c.conclusa && mode !== 'rail') w.appendChild(el('span', 'cm-seal', 'COMPIUTA'));
    return w;
  }

  /* ---- elenco (iPhone) ---- */
  function elenco(host, v, h) {
    var wrap = el('section', 'cm-list'), fatte = v.filter(function (c) { return c.conclusa; }).length;
    var hd = el('div', 'cm-hd'); ap(hd, el('h2', null, 'Campagne'), el('span', 'cm-sub', fatte + ' di ' + v.length + ' concluse')); wrap.appendChild(hd);
    wrap.appendChild(el('p', 'cm-lead', 'Percorsi a capitoli nella guida e nell\'Atlante. Ciò che hai già visto conta subito: nessun titolo da rivedere, nessuna scadenza.'));
    v.forEach(function (c) { wrap.appendChild(cardCamp(c, h, false)); });
    host.appendChild(wrap);
  }
  function cardCamp(c, h, rail) {
    var a = el('button', 'cm-card' + (c.sbloccata ? '' : ' lk') + (c.conclusa ? ' ok' : '') + (rail ? ' rail' + (S.camp === c.id ? ' sel' : '') : '')); a.type = 'button'; a.style.setProperty('--acc', c.acc);
    a.setAttribute('aria-label', c.nome + ' — ' + (c.conclusa ? 'conclusa' : (c.sbloccata ? avanzamento(c) : 'bloccata'))); if (rail && S.camp === c.id) a.setAttribute('aria-current', 'true');
    a.appendChild(copertina(c, rail ? 'rail' : 'card'));
    var tx = el('span', 'cm-tx'); tx.appendChild(el('small', null, !c.sbloccata ? c.blocco : c.sub + ' · ' + composizione(c))); tx.appendChild(el('b', null, rail ? c.nome.replace(/^Operazione /, '') : c.nome));
    if (c.sbloccata) tx.appendChild(barra(c.fatti, c.tot, c.acc)); else if (!rail) tx.appendChild(barra(0, 1, c.acc)); a.appendChild(tx);
    a.addEventListener('click', function () { S.camp = c.id; S.cap = null; h.refresh(); });
    return a;
  }

  /* ---- dettaglio campagna: testata + percorso narrativo + ricompensa ---- */
  function testata(c, h, conIndietro) {
    var hd = el('header', 'cm-hero'); hd.style.setProperty('--acc', c.acc); hd.appendChild(art(c.id, 'hero', c.id === 'infinito' ? (c.conclusa ? 1 : (c.tot ? c.fatti / c.tot : 0)) : undefined)); hd.appendChild(el('span', 'cm-scrim'));
    if (conIndietro) { var bk = bottone('', 'cm-back', function () { S.camp = null; S.cap = null; h.refresh(); }, 'Torna all\'elenco delle campagne'); hd.appendChild(bk); }
    var tx = el('div', 'cm-htx'); tx.appendChild(el('small', null, c.sub + (range(c) ? ' · ' + range(c) : ''))); tx.appendChild(el('h2', null, c.nome));
    var ch = el('div', 'cm-chips'); if (c.conclusa) ch.appendChild(chip('Conclusa', 'ok', 'check')); else if (c.sbloccata) { var ci = -1; c.cap.forEach(function (k, x) { if (k.n === c.corrente) ci = x; }); var ck = ci >= 0 ? c.cap[ci] : null; ch.appendChild(chip(ck ? (ck.ep ? 'Epilogo' : 'Capitolo ' + ROM[ci] + ' di ' + c.nCap) : 'Da completare', 'pr', 'dot')); } else ch.appendChild(chip('Si apre dopo una campagna', 'lk', 'lock'));
    ch.appendChild(chip(c.noXp ? 'Nessun XP aggiuntivo' : '+' + c.xpEnd + ' XP chiusura', 'xp')); tx.appendChild(ch); hd.appendChild(tx);
    if (c.conclusa) hd.appendChild(el('span', 'cm-seal', 'COMPIUTA'));
    return hd;
  }
  function percorso(c, h, inline) {
    var tl = el('ol', 'cm-tl');
    c.cap.forEach(function (k, i) {
      var li = el('li', 'cm-ch ' + k.stato + (k.opz ? ' opz' : '') + (k.ep ? ' ep' : '') + (inline && S.cap === k.n ? ' sel' : '')), b = el('button', 'cm-chb'); b.type = 'button'; b.disabled = k.stato === 'sigillato';
      b.setAttribute('aria-label', (k.riservato ? 'Capitolo ' + ROM[i] + ' riservato' : (k.ep ? 'Epilogo' : 'Capitolo ' + ROM[i] + ': ' + k.nome)) + ' — ' + (k.riservato ? 'riservato' : k.done ? 'compiuto' : k.stato === 'corrente' ? 'in corso' : k.stato === 'sigillato' ? 'sigillato' : 'aperto') + (k.opz ? ', facoltativo' : ''));
      var nn = el('span', 'cm-n'); if (k.done) nn.appendChild(ico('check')); else if (k.stato === 'sigillato') nn.appendChild(ico('lock')); else nn.textContent = k.ep ? '★' : ROM[i]; b.appendChild(nn);
      var tx = el('span', 'cm-ctx'), t1 = el('span', 'cm-ct1'); t1.appendChild(el('b', null, k.riservato ? 'Capitolo ' + ROM[i] + ' · riservato' : k.nome + (k.opz ? ' · facoltativo' : ''))); if (!c.noXp) t1.appendChild(el('em', 'cm-xp', '+' + c.xpCap + ' XP')); tx.appendChild(t1);
      var sub = k.riservato ? 'Sbloccalo avanzando: i capitoli successivi restano nascosti in modalità «senza spoiler».' : (k.done ? (k.retro ? 'Riconosciuto dalle tue attività · prestigio' : 'Compiuto' + (k.xp ? ' · +' + k.xp + ' XP' : '')) : (k.ep ? (k.bloccato ? 'Si apre dopo i capitoli' : 'Un\'attività legata alla campagna') : (rangeCap(k) ? rangeCap(k) + ' · ' : '') + k.tHave + '/' + k.tNeed + ' titoli · ' + k.dHave + '/' + k.dNeed + ' dossier'));
      tx.appendChild(el('small', null, sub));
      tx.appendChild(chipStato(k)); b.appendChild(tx);
      b.addEventListener('click', function () { S.cap = k.n; h.refresh(); }); li.appendChild(b); tl.appendChild(li);
    });
    return tl;
  }
  function ricompensa(c) {
    var rw = el('section', 'cm-rw'); rw.style.setProperty('--acc', c.acc); rw.appendChild(el('h3', null, 'Ricompensa esclusiva'));
    c.ric.forEach(function (r) {
      var q = el('div', 'cm-rwi' + (r.ottenuta ? ' on' : '')); q.appendChild(anteprima(r, false)); var t = el('span', 'cm-rwt'); t.appendChild(el('span', 'cm-rwk', tipoRic(r))); t.appendChild(el('b', null, nomePulito(r)));
      t.appendChild(el('small', null, r.ottenuta ? 'Ottenuta · disponibile nella Tessera' : (r.esist ? 'Già prevista dalla Road to Doomsday' : 'Si ottiene alla chiusura della campagna'))); q.appendChild(t);
      if (!r.ottenuta) { var l = el('span', 'cm-lockb'); l.appendChild(ico('lock')); q.appendChild(l); } else { var g = el('span', 'cm-lockb ok'); g.appendChild(ico('check')); q.appendChild(g); }
      rw.appendChild(q);
    });
    return rw;
  }
  function dettaglio(host, c, h) {
    var w = el('section', 'cm-det'); w.style.setProperty('--acc', c.acc); w.appendChild(testata(c, h, true));
    var body = el('div', 'cm-dbody');
    if (!c.sbloccata) { body.appendChild(el('div', 'cm-empty', c.blocco + '. Intanto puoi esplorare le altre campagne: ciò che farai conterà anche qui.')); w.appendChild(body); host.appendChild(w); return; }
    body.appendChild(el('p', 'cm-syn', c.sin));
    var sec = el('div', 'cm-sec'); ap(sec, el('span', null, 'Capitoli'), el('b', null, avanzamento(c))); body.appendChild(sec);
    body.appendChild(percorso(c, h, false)); body.appendChild(ricompensa(c)); w.appendChild(body); host.appendChild(w);
  }

  /* ---- scheda del capitolo ---- */
  function obiettivo(tag, testo, n, tot, vai) {
    var ok = tot > 0 && n >= tot, r = el('button', 'cm-or' + (ok ? ' ok' : '')); r.type = 'button'; r.setAttribute('aria-label', tag + ': ' + testo + (tot ? ' (' + n + ' di ' + tot + ')' : ''));
    var bx = el('i', 'cm-cb'); if (ok) bx.appendChild(ico('check')); r.appendChild(bx);
    var tx = el('span', 'cm-ot'); tx.appendChild(el('b', null, testo)); if (tot) tx.appendChild(barra(Math.min(n, tot), tot)); r.appendChild(tx);
    var rt = el('span', 'cm-or-r'); rt.appendChild(el('span', 'cm-tag', tag)); if (tot) rt.appendChild(el('em', null, Math.min(n, tot) + '/' + tot)); r.appendChild(rt); r.appendChild(ico('chev'));
    r.addEventListener('click', vai); return r;
  }
  function capBody(c, k, h) {
    var i = c.cap.indexOf(k), w = el('div', 'cm-cpb'); w.style.setProperty('--acc', c.acc);
    var fa = el('article', 'cm-fasc' + (k.done ? ' ok' : ''));
    var top = el('div', 'cm-fa-top'); top.appendChild(chipStato(k));
    if (k.opz) top.appendChild(chip('Facoltativo', 'opz')); var rg = el('span', 'cm-fa-rg'); if (rangeCap(k) && !k.riservato) rg.appendChild(el('small', null, rangeCap(k))); if (!c.noXp) rg.appendChild(el('b', null, '+' + c.xpCap + ' XP')); top.appendChild(rg); fa.appendChild(top);
    fa.appendChild(el('span', 'cm-kick', k.ep ? 'Epilogo' : 'Capitolo ' + ROM[i])); fa.appendChild(el('h3', null, k.riservato ? 'Capitolo riservato' : k.nome));
    fa.appendChild(el('p', null, k.riservato ? 'Questo capitolo si svela quando arrivi qui.' : (k.intro || k.trama)));
    if (k.done) { var d = el('div', 'cm-done'); d.appendChild(el('span', 'cm-seal on', 'COMPIUTO')); d.appendChild(el('small', null, k.retro ? 'Riconosciuto dalle attività che avevi già svolto: prestigio, senza XP duplicati.' : 'Capitolo compiuto' + (k.xp ? ' · +' + k.xp + ' XP' : ''))); fa.appendChild(d); }
    w.appendChild(fa);
    if (k.riservato) return w;   /* capitolo riservato: nessun obiettivo, titolo o azione (niente stati contraddittori) */
    if (!k.ep) {
      var o = el('div', 'cm-ob'), oh = el('div', 'cm-oh'); oh.appendChild(el('h4', null, 'Obiettivi · su due sezioni')); var dn = (k.tNeed ? Math.min(k.tHave, k.tNeed) : 0) + (k.dNeed ? Math.min(k.dHave, k.dNeed) : 0), tt = k.tNeed + k.dNeed; oh.appendChild(el('b', null, dn + ' / ' + tt)); o.appendChild(oh);
      o.appendChild(obiettivo('Timeline', k.tNeed ? 'Titoli a scelta tua' : 'Nessun titolo richiesto', k.tHave, k.tNeed, function () { H().vai('timeline'); }));
      o.appendChild(obiettivo('Atlante', 'Dossier collegati ai titoli', k.dHave, k.dNeed, function () { H().vai('atlante'); })); w.appendChild(o);
      if (k.titoli.length) {
        var l = el('div', 'cm-tt'); l.appendChild(el('h4', null, k.tNeed ? 'Titoli ancora scelta tua' : 'Titoli facoltativi'));
        k.titoli.forEach(function (t) { var r = el('div', 'cm-t' + (t.visto ? ' ok' : '') + (t.futuro ? ' fut' : '') + (t.mask ? ' mk' : '')), bx = el('i'); if (t.visto) bx.appendChild(ico('check')); r.appendChild(bx); r.appendChild(el('b', null, t.nome)); r.appendChild(el('small', null, 'N°' + t.n + (t.futuro ? ' · futuro' : t.visto ? (t.contato || !k.tNeed ? ' · visto' : ' · visto (oltre il necessario)') : '')));
          if (t.visto && !t.contato && k.tNeed && k.tHave < k.tNeed) r.title = 'Già visto: conta alla prossima verifica'; l.appendChild(r); });
        l.appendChild(el('p', 'cm-note', 'Se hai già visto un titolo, conta subito. Nessun contenuto da rivedere.')); w.appendChild(l);
      }
      if (k.opz) w.appendChild(el('p', 'cm-note', 'Facoltativo: solo prestigio, non serve per chiudere la campagna e non assegna XP.'));
    } else {
      var e = el('div', 'cm-ob'), eh = el('div', 'cm-oh'); eh.appendChild(el('h4', null, 'Obiettivo · una via a scelta')); e.appendChild(eh);
      if (k.bloccato) e.appendChild(el('p', 'cm-note', 'Completa prima i capitoli della campagna.'));
      else {
        e.appendChild(el('p', 'cm-note', 'Basta UNA attività legata al tema della campagna. Se hai già esplorato tutto, puoi rileggere un dossier del tema: nessun contenuto nuovo obbligatorio.'));
        [['Nuovo dossier del tema', 'Esplora una scheda mai esplorata'], ['Relazione nel Nexus', 'Segui un collegamento mai seguito'], ['Hub del tema', 'Completa un hub collegato'], ['Rileggi un dossier già esplorato', 'Per chi ha già visto tutto: ≥10 s con sezioni']].forEach(function (x, j) { var r = el('div', 'cm-alt'); r.appendChild(el('i', null, String.fromCharCode(97 + j))); var t = el('span'); t.appendChild(el('b', null, x[0])); t.appendChild(el('small', null, x[1])); r.appendChild(t); e.appendChild(r); });
        e.appendChild(bottone('Vai all\'Atlante', '', function () { H().vai('atlante'); }));
      }
      w.appendChild(e);
    }
    if (!k.ep) { var ac = el('div', 'cm-ac'); ac.appendChild(bottone('Vai alla Timeline', '', function () { H().vai('timeline'); })); ac.appendChild(bottone('Vai all\'Atlante', 'sec', function () { H().vai('atlante'); })); w.appendChild(ac); }
    return w;
  }
  function capitolo(host, c, k, h) {
    var i = c.cap.indexOf(k), w = el('section', 'cm-cp'); w.style.setProperty('--acc', c.acc);
    var top = el('div', 'cm-cptop'); top.appendChild(bottone('', 'cm-back', function () { S.cap = null; h.refresh(); }, 'Torna alla campagna ' + c.nome)); var tt = el('div'); tt.appendChild(el('small', null, c.nome)); tt.appendChild(el('h2', null, k.riservato ? 'Capitolo ' + ROM[i] : (k.ep ? 'Epilogo' : 'Capitolo ' + ROM[i] + ' · ' + k.nome))); top.appendChild(tt); w.appendChild(top);
    var hero = el('div', 'cm-caphero'); hero.appendChild(art(c.id, 'cap', c.id === 'infinito' ? Math.min(1, (i + 1) / (c.tot + 1)) : undefined)); hero.appendChild(el('span', 'cm-scrim'));
    var pr = el('div', 'cm-steps'); c.cap.forEach(function (x, j) { var s = el('i', x.done ? 'f' : (j === i ? 'c' : '')); pr.appendChild(s); }); hero.appendChild(pr); w.appendChild(hero);
    w.appendChild(capBody(c, k, h)); host.appendChild(w);
  }

  /* ---- iPad: elenco laterale + testata + percorso + pannello del capitolo ---- */
  function duePannelli(host, v, h) {
    var c = S.camp && v.filter(function (x) { return x.id === S.camp; })[0];
    if (!c) { c = v.filter(function (x) { return x.sbloccata && !x.conclusa; })[0] || v[0]; S.camp = c.id; }
    var k = S.cap && c.cap.filter(function (x) { return x.n === S.cap; })[0]; if (!k || !c.sbloccata) { k = c.cap.filter(function (x) { return x.n === c.corrente; })[0] || c.cap[0]; S.cap = k.n; }
    var two = el('section', 'cm-two'), rail = el('aside', 'cm-rail'); rail.setAttribute('aria-label', 'Campagne');
    var hd = el('div', 'cm-hd'); ap(hd, el('h2', null, 'Campagne'), el('span', 'cm-sub', v.filter(function (x) { return x.conclusa; }).length + ' di ' + v.length + ' concluse')); rail.appendChild(hd);
    var lst = el('div', 'cm-rlist'); v.forEach(function (x) { lst.appendChild(cardCamp(x, h, true)); }); rail.appendChild(lst); two.appendChild(rail);
    var main = el('div', 'cm-main'); main.style.setProperty('--acc', c.acc); main.appendChild(testata(c, h, false));
    if (!c.sbloccata) main.appendChild(el('div', 'cm-empty', c.blocco + '. Intanto puoi esplorare le altre campagne: ciò che farai conterà anche qui.'));
    else {
      main.appendChild(el('p', 'cm-syn', c.sin));
      var sp = el('div', 'cm-split'), l = el('div', 'cm-split-l'), sec = el('div', 'cm-sec'); ap(sec, el('span', null, 'Capitoli'), el('b', null, avanzamento(c))); l.appendChild(sec); l.appendChild(percorso(c, h, true)); sp.appendChild(l);
      var r = el('div', 'cm-split-r'); r.appendChild(el('span', 'cm-kick', (k.ep ? 'Epilogo' : 'Capitolo ' + ROM[c.cap.indexOf(k)]) + ' · dettaglio')); r.appendChild(capBody(c, k, h)); sp.appendChild(r); main.appendChild(sp); main.appendChild(ricompensa(c));
    }
    two.appendChild(main); host.appendChild(two);
  }

  function disegna(body, h) {
    var v = W.tvaM2.campagne(); var host = el('div', 'cm-root'); body.appendChild(host);
    if (!v) { host.appendChild(el('div', 'cm-empty', 'Verifico i contenuti realmente disponibili…')); return; }
    if (tablet()) { host.classList.add('cm-tab'); duePannelli(host, v, h); return; }
    var c = S.camp && v.filter(function (x) { return x.id === S.camp; })[0];
    if (!c) { S.camp = null; S.cap = null; elenco(host, v, h); return; }
    var k = S.cap && c.cap.filter(function (x) { return x.n === S.cap; })[0];
    if (k && c.sbloccata) capitolo(host, c, k, h); else dettaglio(host, c, h);
  }

  /* ---- schermata cinematografica di completamento ---- */
  function conta(nodo, a, b, ms) {
    if (ridotto() || !W.requestAnimationFrame) { nodo.textContent = '+' + b + ' XP'; return; }
    var t0 = null; function f(t) { if (t0 === null) t0 = t; var p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3); nodo.textContent = '+' + Math.round(a + (b - a) * e) + ' XP'; if (p < 1) W.requestAnimationFrame(f); } nodo.textContent = '+' + a + ' XP'; W.requestAnimationFrame(f);
  }
  function chiudiFin() { if (layer) { layer.remove(); layer = null; } D.documentElement.classList.remove('cm-fin-open'); }
  function completamento(cr) {
    var v = W.tvaM2.campagne(), c = v && v.filter(function (x) { return x.id === cr.camp; })[0]; if (!c) return;
    chiudiFin(); layer = el('div', 'cm-fin'); layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true'); layer.setAttribute('aria-label', 'Campagna compiuta: ' + c.nome); layer.style.setProperty('--acc', c.acc);
    D.documentElement.classList.add('cm-fin-open');
    var bg = el('div', 'cm-fin-bg'); bg.appendChild(art(c.id, 'fin', c.id === 'infinito' ? 1 : undefined)); layer.appendChild(bg); layer.appendChild(el('div', 'cm-fin-vig'));
    var in_ = el('div', 'cm-fin-in');
    in_.appendChild(el('span', 'cm-fk', 'Operazione conclusa')); in_.appendChild(el('h2', null, c.nome.replace(/^Operazione /, '')));
    var sc = el('div', 'cm-fin-scene'); sc.appendChild(art(c.id, 'hero', c.id === 'infinito' ? 1 : undefined)); sc.appendChild(el('span', 'cm-scrim')); var stw = el('span', 'cm-stampw'); stw.appendChild(el('span', 'cm-stamp', 'COMPIUTA')); stw.appendChild(el('span', 'cm-ink')); sc.appendChild(stw); in_.appendChild(sc);
    in_.appendChild(el('p', 'cm-fp', 'Time Variance Authority · Ufficio Campagne — fascicolo chiuso.'));
    var xp = c.noXp ? null : (cr.xp || c.xpEnd), xb = el('div', 'cm-fxpb');
    if (xp) { var xn = el('b', 'cm-xpn', '+' + xp + ' XP'); xb.appendChild(xn); xb.appendChild(el('small', null, 'chiusura campagna')); setTimeout(function () { if (layer) conta(xn, 0, xp, 1100); }, ridotto() ? 0 : 2100); } else { xb.appendChild(el('small', null, 'Nessun XP aggiuntivo: la Road to Doomsday resta a +300.')); }
    in_.appendChild(xb);
    var rw = el('div', 'cm-frw'); rw.appendChild(el('h3', null, c.ric.length > 1 ? 'Ricompense sbloccate' : 'Ricompensa sbloccata'));
    c.ric.forEach(function (r, i) { var q = el('div', 'cm-fr'); q.style.setProperty('--d', (2.6 + i * .7).toFixed(1) + 's'); q.appendChild(anteprima(r, true)); var t = el('span', 'cm-rwt'); t.appendChild(el('span', 'cm-rwk', tipoRic(r))); t.appendChild(el('b', null, nomePulito(r))); t.appendChild(el('small', null, r.esist ? 'Già tua dalla Road to Doomsday' : 'Disponibile nella Tessera')); q.appendChild(t); rw.appendChild(q); });
    in_.appendChild(rw);
    var ac = el('div', 'cm-ac cm-fac'); ac.style.setProperty('--d', (2.8 + c.ric.length * .7).toFixed(1) + 's');
    ac.appendChild(bottone('Equipaggia dalla Tessera', 'pri', function () { chiudiFin(); H() && H().vai('tessera'); })); ac.appendChild(bottone('Torna alle Campagne', 'sec', function () { chiudiFin(); S.camp = null; S.cap = null; W.tvaM2.apri('camp'); })); in_.appendChild(ac);
    layer.appendChild(in_); D.body.appendChild(layer); var b = layer.querySelector('button'); if (b) b.focus({ preventScroll: true });
    layer.addEventListener('keydown', function (e) { if (e.key === 'Escape') chiudiFin(); });
  }
  function dopoTick(crediti) { crediti.forEach(function (c) { if (c.tipo === 'campagna') completamento(c); }); }
  var rz = null; W.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { var r = D.querySelector('.cm-root'); if (r && r.classList.contains('cm-tab') !== tablet() && W.tvaM2 && W.tvaM2.apri) { try { W.tvaM2.apri('camp'); } catch (e) {} } }, 250); });
  W.tvaCampUI = { disegna: disegna, dopoTick: dopoTick, completamento: completamento, stato: S };
})(window);
