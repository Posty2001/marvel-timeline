/* TVA Archives — Centrale Operazioni · M2 «Campagne»: interfaccia (elenco a bobine, dettaglio con capitoli, scheda del capitolo, schermata di completamento con timbro TVA).
   Solo textContent / nodi creati (mai HTML da dati). Copertine = geometrie originali (nessun logo, nessun marchio). Animazioni solo transform/opacity, reduced-motion rispettato. */
(function (W) {
  'use strict';
  if (W.tvaCampUI) return;
  var D = document, NS = 'http://www.w3.org/2000/svg', S = { camp: null, cap: null }, hostH = null, coda = [], layer = null;
  function H() { return W.tvaM2 && W.tvaM2._h; }
  function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function sv(t, a, p) { var e = D.createElementNS(NS, t); Object.keys(a || {}).forEach(function (k) { e.setAttribute(k, a[k]); }); if (p) p.appendChild(e); return e; }
  var ROM = ['I', 'II', 'III', 'IV', 'V', 'VI'];

  /* ---- copertine originali (viewBox 160×100) ---- */
  function cover(id, acc, big) {
    var s = sv('svg', { viewBox: '0 0 160 100', 'aria-hidden': 'true', focusable: 'false', 'class': 'cm-art' + (big ? ' big' : '') }), i, g = sv('g', { 'class': 'cm-drift' }, s);
    sv('rect', { width: 160, height: 100, fill: '#0f0d0a' }, g);
    var L = { fill: 'none', stroke: acc, 'stroke-width': 1.4, 'stroke-linecap': 'round' };
    if (id === 'spider-verse') {   /* ragnatela: raggi + anelli poligonali */
      for (i = 0; i < 12; i++) { var a = i * Math.PI / 6; sv('path', Object.assign({ d: 'M80 50L' + (80 + 120 * Math.cos(a)).toFixed(1) + ' ' + (50 + 120 * Math.sin(a)).toFixed(1), opacity: .55 }, L), g); }
      [10, 20, 32, 46, 62].forEach(function (r, k) { var p = []; for (var j = 0; j < 12; j++) { var b = j * Math.PI / 6, rr = r * (1 - .06 * Math.sin(j * 2.1)); p.push((80 + rr * Math.cos(b)).toFixed(1) + ' ' + (50 + rr * Math.sin(b)).toFixed(1)); } sv('path', Object.assign({ d: 'M' + p.join('L') + 'Z', opacity: .9 - k * .1 }, L), g); });
      sv('circle', { cx: 80, cy: 50, r: 3.2, fill: acc }, g);
    } else if (id === 'genesi-mutante') {   /* doppia elica */
      var d1 = 'M0 50', d2 = 'M0 50'; for (i = 0; i <= 160; i += 4) { d1 += 'L' + i + ' ' + (50 + 26 * Math.sin(i / 14)).toFixed(1); d2 += 'L' + i + ' ' + (50 - 26 * Math.sin(i / 14)).toFixed(1); }
      for (i = 6; i < 160; i += 9) sv('path', Object.assign({ d: 'M' + i + ' ' + (50 + 26 * Math.sin(i / 14)).toFixed(1) + 'L' + i + ' ' + (50 - 26 * Math.sin(i / 14)).toFixed(1), opacity: .4 }, L), g);
      sv('path', Object.assign({ d: d1, 'stroke-width': 2.2 }, L), g); sv('path', Object.assign({ d: d2, 'stroke-width': 2.2, opacity: .75 }, L), g);
    } else if (id === 'infinito') {   /* lemniscata con sei pietre */
      var pts = [], t; for (i = 0; i <= 60; i++) { t = i / 60 * Math.PI * 2; var dn = 1 + Math.sin(t) * Math.sin(t); pts.push((80 + 56 * Math.cos(t) / dn).toFixed(1) + ' ' + (50 + 56 * Math.sin(t) * Math.cos(t) / dn).toFixed(1)); }
      sv('path', Object.assign({ d: 'M' + pts.join('L') + 'Z', 'stroke-width': 2.4 }, L), g);
      ['#ff5c5f', '#F59A23', '#E3C79B', '#b48ae0', '#4fd0ff', '#6fe08a'].forEach(function (c, k) { var q = pts[k * 10].split(' '); sv('circle', { cx: q[0], cy: q[1], r: 4.2, fill: c }, g); });
    } else if (id === 'oltre-il-tempo') {   /* quadrante spezzato */
      sv('circle', Object.assign({ cx: 80, cy: 50, r: 36, 'stroke-width': 2 }, L), g);
      for (i = 0; i < 12; i++) { var b2 = i * Math.PI / 6; sv('path', Object.assign({ d: 'M' + (80 + 30 * Math.cos(b2)).toFixed(1) + ' ' + (50 + 30 * Math.sin(b2)).toFixed(1) + 'L' + (80 + 35 * Math.cos(b2)).toFixed(1) + ' ' + (50 + 35 * Math.sin(b2)).toFixed(1) }, L), g); }
      sv('path', Object.assign({ d: 'M80 50L80 28M80 50L96 58', 'stroke-width': 2.2 }, L), g);
      sv('path', { d: 'M70 14L84 40L74 52L90 70L82 90', fill: 'none', stroke: '#0f0d0a', 'stroke-width': 4 }, g); sv('path', Object.assign({ d: 'M70 14L84 40L74 52L90 70L82 90', 'stroke-width': 1.2 }, L), g);
    } else {   /* incursione: due mondi che si sovrappongono + fulmine */
      sv('circle', Object.assign({ cx: 62, cy: 50, r: 30, 'stroke-width': 2 }, L), g); sv('circle', Object.assign({ cx: 98, cy: 50, r: 30, 'stroke-width': 2, opacity: .75 }, L), g);
      sv('path', { d: 'M84 22L72 54L82 54L76 78L92 44L82 44Z', fill: acc, opacity: .95 }, g);
    }
    return s;
  }
  function chip(t, k) { return el('span', 'cm-chip ' + (k || ''), t); }
  function barra(n, tot, acc) { var b = el('span', 'cm-bar'); b.setAttribute('role', 'progressbar'); b.setAttribute('aria-valuenow', String(n)); b.setAttribute('aria-valuemax', String(tot)); var i = el('i'); i.style.width = (tot ? Math.round(n / tot * 100) : 0) + '%'; i.style.background = acc; b.appendChild(i); return b; }
  function bottone(t, cls, fn, aria) { var b = el('button', cls === 'cm-back' ? 'cm-back' : 'cm-btn ' + (cls || ''), t); b.type = 'button'; if (aria) b.setAttribute('aria-label', aria); b.addEventListener('click', fn); return b; }

  /* ---- elenco ---- */
  function elenco(body, v, h) {
    var wrap = el('section', 'cm-list'), fatte = v.filter(function (c) { return c.conclusa; }).length;
    var hd = el('div', 'cm-hd'); hd.appendChild(el('h2', null, 'Campagne')); hd.appendChild(el('span', 'cm-sub', fatte + ' di ' + v.length + ' concluse')); wrap.appendChild(hd);
    wrap.appendChild(el('p', 'cm-lead', 'Percorsi a capitoli nella guida e nell\'Atlante. Ciò che hai già visto conta subito: nessun titolo da rivedere, nessuna scadenza.'));
    v.forEach(function (c) {
      var a = el('button', 'cm-card' + (c.sbloccata ? '' : ' lk') + (c.conclusa ? ' ok' : '')); a.type = 'button'; a.style.setProperty('--acc', c.acc);
      a.setAttribute('aria-label', c.nome + ' — ' + (c.conclusa ? 'conclusa' : (c.sbloccata ? c.fatti + ' capitoli su ' + c.tot : 'bloccata')));
      a.appendChild(cover(c.id, c.acc)); var tx = el('span', 'cm-tx'); tx.appendChild(el('b', null, c.nome)); tx.appendChild(el('small', null, c.sub));
      var ft = el('span', 'cm-ft'); if (c.conclusa) ft.appendChild(chip('Conclusa', 'ok')); else if (!c.sbloccata) ft.appendChild(chip(c.blocco, 'lk')); else { ft.appendChild(barra(c.fatti, c.tot, c.acc)); ft.appendChild(el('em', null, c.fatti + '/' + c.tot + ' capitoli')); }
      tx.appendChild(ft); a.appendChild(tx); if (c.conclusa) a.appendChild(el('span', 'cm-seal', 'COMPIUTA'));
      a.addEventListener('click', function () { S.camp = c.id; S.cap = null; h.refresh(); }); wrap.appendChild(a);
    });
    body.appendChild(wrap);
  }

  /* ---- dettaglio campagna ---- */
  function dettaglio(body, c, h) {
    var w = el('section', 'cm-det'); w.style.setProperty('--acc', c.acc);
    w.appendChild(bottone('‹ Campagne', 'cm-back', function () { S.camp = null; h.refresh(); }, 'Torna all\'elenco delle campagne'));
    var hero = el('div', 'cm-hero'); hero.appendChild(cover(c.id, c.acc, true)); var ht = el('div', 'cm-ht'); ht.appendChild(el('h2', null, c.nome)); ht.appendChild(el('p', null, c.sin)); hero.appendChild(ht); w.appendChild(hero);
    if (!c.sbloccata) { w.appendChild(el('div', 'cm-empty', c.blocco + '. Intanto puoi esplorare le altre campagne: ciò che farai conterà anche qui.')); body.appendChild(w); return; }
    var meta = el('div', 'cm-meta'); meta.appendChild(el('span', null, c.fatti + '/' + c.tot + ' capitoli')); meta.appendChild(el('span', null, c.noXp ? 'Nessun XP aggiuntivo (la Road to Doomsday resta a +300)' : '+' + c.xpCap + ' XP a capitolo · +' + c.xpEnd + ' XP alla chiusura')); w.appendChild(meta);
    var tl = el('ol', 'cm-tl');
    c.cap.forEach(function (k, i) {
      var li = el('li', 'cm-ch ' + k.stato + (k.opz ? ' opz' : '')), b = el('button', 'cm-chb'); b.type = 'button'; b.disabled = k.stato === 'sigillato';
      b.setAttribute('aria-label', (k.riservato ? 'Capitolo ' + (i + 1) + ' riservato' : (k.ep ? 'Epilogo' : 'Capitolo ' + ROM[i] + ': ' + k.nome)) + ' — ' + (k.done ? 'compiuto' : k.stato === 'corrente' ? 'in corso' : k.stato === 'sigillato' ? 'sigillato' : 'aperto'));
      var nn = el('span', 'cm-n', k.done ? '✓' : (k.ep ? '★' : ROM[i])); b.appendChild(nn);
      var tx = el('span', 'cm-ctx'); tx.appendChild(el('b', null, k.riservato ? 'Capitolo ' + ROM[i] + ' · riservato' : k.nome + (k.opz ? ' · facoltativo' : '')));
      tx.appendChild(el('small', null, k.riservato ? 'Sbloccalo avanzando: i capitoli successivi restano nascosti in modalità «senza spoiler».' : (k.done ? (k.retro ? 'Riconosciuto dalle tue attività · prestigio' : 'Compiuto' + (k.xp ? ' · +' + k.xp + ' XP' : '')) : (k.ep ? (k.bloccato ? 'Si apre dopo i capitoli' : 'Un\'azione nuova su Atlante') : k.tHave + '/' + k.tNeed + ' titoli · ' + k.dHave + '/' + k.dNeed + ' dossier'))));
      b.appendChild(tx); if (k.stato === 'corrente') b.appendChild(chip('In corso', 'pr')); b.addEventListener('click', function () { S.cap = k.n; h.refresh(); }); li.appendChild(b); tl.appendChild(li);
    });
    w.appendChild(tl);
    var rw = el('section', 'cm-rw'); rw.appendChild(el('h3', null, 'Ricompensa esclusiva'));
    c.ric.forEach(function (r) { var q = el('div', 'cm-rwi' + (r.ottenuta ? ' on' : '')); q.appendChild(el('span', 'cm-rwk', r.t === 'emblema' ? 'Emblema' : r.t === 'sfondo' ? 'Sfondo animato' : 'Titolo')); q.appendChild(el('b', null, r.nome)); q.appendChild(el('small', null, r.ottenuta ? 'Ottenuta · disponibile nella Tessera' : (r.esist ? 'Già prevista dalla Road to Doomsday' : 'Si ottiene alla chiusura della campagna'))); rw.appendChild(q); });
    w.appendChild(rw); body.appendChild(w);
  }

  /* ---- scheda del capitolo ---- */
  function capitolo(body, c, k, h) {
    var i = c.cap.indexOf(k), w = el('section', 'cm-cp'); w.style.setProperty('--acc', c.acc);
    w.appendChild(bottone('‹ ' + c.nome, 'cm-back', function () { S.cap = null; h.refresh(); }, 'Torna alla campagna'));
    var hd = el('header', 'cm-cph'); hd.appendChild(el('span', 'cm-kick', k.ep ? 'Epilogo' : 'Capitolo ' + ROM[i])); hd.appendChild(el('h2', null, k.riservato ? 'Capitolo riservato' : k.nome)); hd.appendChild(el('p', null, k.riservato ? 'Questo capitolo si svela quando arrivi qui.' : k.trama)); w.appendChild(hd);
    if (k.done) { var d = el('div', 'cm-done'); d.appendChild(el('span', 'cm-seal', 'COMPIUTO')); d.appendChild(el('small', null, k.retro ? 'Riconosciuto dalle attività che avevi già svolto: prestigio, senza XP duplicati.' : 'Capitolo compiuto' + (k.xp ? ' · +' + k.xp + ' XP' : ''))); w.appendChild(d); }
    if (!k.ep) {
      var o = el('div', 'cm-ob'); o.appendChild(el('h3', null, 'Obiettivi · su due sezioni'));
      var r1 = el('div', 'cm-or' + (k.tHave >= k.tNeed ? ' ok' : '')); r1.appendChild(el('span', null, 'Timeline')); r1.appendChild(el('b', null, k.tNeed ? 'Titoli a scelta tua: ' + k.tHave + '/' + k.tNeed : 'Nessun titolo richiesto')); o.appendChild(r1);
      var r2 = el('div', 'cm-or' + (k.dHave >= k.dNeed ? ' ok' : '')); r2.appendChild(el('span', null, 'Atlante')); r2.appendChild(el('b', null, 'Dossier collegati: ' + k.dHave + '/' + k.dNeed)); o.appendChild(r2); w.appendChild(o);
      if (k.titoli.length) {
        var l = el('div', 'cm-tt'); l.appendChild(el('h3', null, k.tNeed ? 'Titoli ancora scelta tua' : 'Titoli facoltativi'));
        k.titoli.forEach(function (t) { var r = el('div', 'cm-t' + (t.visto ? ' ok' : '') + (t.futuro ? ' fut' : '') + (t.mask ? ' mk' : '')); r.appendChild(el('i', null, t.visto ? '✓' : '')); r.appendChild(el('b', null, t.nome)); r.appendChild(el('small', null, 'N°' + t.n + (t.visto ? (t.contato || !k.tNeed ? ' · visto' : ' · visto (oltre il necessario)') : '')));
          if (t.visto && !t.contato && k.tNeed && k.tHave < k.tNeed) r.title = 'Già visto: conta alla prossima verifica'; l.appendChild(r); });
        l.appendChild(el('p', 'cm-note', 'Se hai già visto un titolo, conta subito. Nessun contenuto da rivedere.')); w.appendChild(l);
      }
      var ac = el('div', 'cm-ac'); ac.appendChild(bottone('Vai alla Timeline', '', function () { H().vai('timeline'); })); ac.appendChild(bottone('Vai all\'Atlante', 'sec', function () { H().vai('atlante'); })); w.appendChild(ac);
    } else if (!k.done) {
      var e = el('div', 'cm-ob'); e.appendChild(el('h3', null, 'Obiettivo')); e.appendChild(el('p', 'cm-lead', k.bloccato ? 'Completa prima i capitoli della campagna.' : 'Compi un\'azione nuova su Atlante: esplora un dossier mai esplorato, completa un hub o segui una relazione del Nexus mai seguita.')); w.appendChild(e);
      if (!k.bloccato) { var a2 = el('div', 'cm-ac'); a2.appendChild(bottone('Vai all\'Atlante', '', function () { H().vai('atlante'); })); w.appendChild(a2); }
    }
    body.appendChild(w);
  }

  function disegna(body, h) {
    var v = W.tvaM2.campagne(); var host = el('div', 'cm-root'); body.appendChild(host);
    if (!v) { host.appendChild(el('div', 'cm-empty', 'Verifico i contenuti realmente disponibili…')); return; }
    var c = S.camp && v.filter(function (x) { return x.id === S.camp; })[0];
    if (!c) { S.camp = null; S.cap = null; elenco(host, v, h); return; }
    var k = S.cap && c.cap.filter(function (x) { return x.n === S.cap; })[0];
    if (k && c.sbloccata) capitolo(host, c, k, h); else dettaglio(host, c, h);
  }

  /* ---- schermata cinematografica di completamento ---- */
  function completamento(cr) {
    var v = W.tvaM2.campagne(), c = v && v.filter(function (x) { return x.id === cr.camp; })[0]; if (!c) return;
    if (layer) layer.remove(); layer = el('div', 'cm-fin'); layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true'); layer.setAttribute('aria-label', 'Campagna compiuta: ' + c.nome); layer.style.setProperty('--acc', c.acc);
    var in_ = el('div', 'cm-fin-in'); in_.appendChild(cover(c.id, c.acc, true)); in_.appendChild(el('span', 'cm-kick', 'Campagna'));
    in_.appendChild(el('h2', null, c.nome)); in_.appendChild(el('span', 'cm-stamp', 'COMPIUTA')); in_.appendChild(el('p', 'cm-fp', 'Time Variance Authority · Ufficio Campagne — fascicolo chiuso.'));
    var rw = el('div', 'cm-frw'); c.ric.forEach(function (r) { var q = el('div', 'cm-rwi on'); q.appendChild(el('span', 'cm-rwk', r.t === 'emblema' ? 'Emblema' : r.t === 'sfondo' ? 'Sfondo animato' : 'Titolo')); q.appendChild(el('b', null, r.nome)); rw.appendChild(q); }); in_.appendChild(rw);
    in_.appendChild(el('p', 'cm-fxp', c.noXp ? 'Nessun XP aggiuntivo: la Road to Doomsday resta a +300.' : '+' + (cr.xp || c.xpEnd) + ' XP · chiusura campagna'));
    var ac = el('div', 'cm-ac'); ac.appendChild(bottone('Equipaggia dalla Tessera', '', function () { layer.remove(); layer = null; H() && H().vai('tessera'); })); ac.appendChild(bottone('Torna alle Campagne', 'sec', function () { layer.remove(); layer = null; S.camp = null; S.cap = null; W.tvaM2.apri('camp'); })); in_.appendChild(ac);
    layer.appendChild(in_); D.body.appendChild(layer); var b = layer.querySelector('button'); if (b) b.focus();
    layer.addEventListener('keydown', function (e) { if (e.key === 'Escape') { layer.remove(); layer = null; } });
  }
  function dopoTick(crediti) { crediti.forEach(function (c) { if (c.tipo === 'campagna') completamento(c); }); }
  W.tvaCampUI = { disegna: disegna, dopoTick: dopoTick, completamento: completamento, stato: S };
})(window);
