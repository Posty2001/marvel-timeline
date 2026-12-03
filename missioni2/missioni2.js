/* TVA Archives — Centrale Operazioni · M1 «Oggi». Interfaccia + sentinella. Usa tvaM0 (core) e tvaM1 (engine). Solo textContent (mai HTML da dati).
   Sentinella: all'avvio (inattività), al ritorno in primo piano e con un controllo leggero ogni 20 s a pagina visibile: le azioni si riconoscono anche
   se la schermata non viene aperta. Nessuna richiesta di rete. Stato transitorio locale `…-missioni-v2-oggi` (NON nel profilo). */
(function (W) {
  'use strict';
  if (W.tvaM2 || !W.tvaM0 || !W.tvaM1 || !W.tvaM1Segnali) return;
  var D = document, M = W.tvaM0, E = W.tvaM1, ov = null, body = null, lastView = null, busy = false;
  function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function rd(k) { try { var r = W.localStorage.getItem(k); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
  
  /* Disponibilità reale, segnali e classiche non raggiungibili: calcolati da `segnali.js` sui dati reali dell'app (mai ipotesi). */
  var cnt = 0, ultimoCtx = null, giornoVisto = '';
  /* M4.1: dopo la unificazione la card «Stagione TVA» della Home mostra la Stagione v2 corrente (il blocco classico non la scrive più) */
  function cardHome(M, st, now) {
    if (!M.has || !st.cons || !Object.prototype.hasOwnProperty.call(st.cons, 'sgu:1')) return;
    var V = W.tvaStag.vista(M, st, now), q = function (i) { return D.getElementById(i); };
    if (q('stagioneTvaNum')) q('stagioneTvaNum').textContent = 'STAGIONE ' + String(V.num).padStart(2, '0');
    if (q('stagioneTvaNome')) q('stagioneTvaNome').textContent = V.nome;
    if (q('stagioneTvaFrac')) q('stagioneTvaFrac').textContent = V.cur + '/10';
    if (q('stagioneTvaFill')) q('stagioneTvaFill').style.width = (V.cur * 10) + '%';
  }

  function tick(forza) {
    if (busy) return null; busy = true;
    try {
      var now = Date.now(), st = M.load(), r = W.tvaM1Segnali.rileva(st, now); ultimoCtx = r.ctx; cnt++;
      var aperto = !!(ov && !ov.hidden), giorno = M.dayKey(M.effectiveNow(st, now).now, st.clock.tz);
      if (!r.ev.length && !forza && !aperto && cnt % 12 !== 0 && giorno === giornoVisto && lastView && lastView.pronto === r.ctx.pronto) return null;
      giornoVisto = giorno;
      var cr = W.tvaCamp && r.ctx.camp ? W.tvaCamp.tick(M, st, r.ctx.camp, r.ev, now) : null;   /* M2: Campagne (prima dell'engine: `campCap` alimenta la sostitutiva S3) */
      var sr = W.tvaStag && r.ctx.evo ? W.tvaStag.tick(M, st, now, W.tvaStag.classico()) : null;   /* M4: Stagioni (registro canonico) PRIMA di Evolution: Variante Prima e Due Stagioni leggono questo registro */
      var er = W.tvaEvo && r.ctx.evo ? W.tvaEvo.tick(M, st, r.ctx.evo, r.ev, now) : null;   /* M3: Evolution (specializzazioni, mandati, leggendari): sola registrazione nel registro permanente */
      var evs = cr && cr.eventi.length ? r.ev.concat(cr.eventi) : r.ev;
      var res = E.tick(M, st, r.ctx, evs, now);
      if (cr && (cr.cambiato || cr.crediti.length)) { res.cambiato = true; res.crediti = res.crediti.concat(cr.crediti); }
      if (er && (er.cambiato || er.crediti.length)) { res.cambiato = true; res.crediti = res.crediti.concat(er.crediti); }
      if (sr && sr.cambiato) res.cambiato = true;
      if (res.cambiato || res.crediti.length) M.save(st);
      if (r.ev.length) W.tvaM1Segnali.invalida();
      lastView = E.vista(M, st, r.ctx, now);
      if (res.crediti.length) { notifica(res.crediti); try { W.dispatchEvent(new CustomEvent('tva:m1-xp')); } catch (e) {} }
      if (cr && cr.crediti.length) { try { D.dispatchEvent(new CustomEvent('tva:campagne', { detail: { crediti: cr.crediti } })); } catch (e) {} if (W.tvaCampUI) W.tvaCampUI.dopoTick(cr.crediti); }
      if (er && er.crediti.length) { try { D.dispatchEvent(new CustomEvent('tva:evolution', { detail: { crediti: er.crediti } })); } catch (e) {} if (W.tvaEvoUI) W.tvaEvoUI.dopoTick(er.crediti); }
      if (sr && sr.crediti.length) { try { W.dispatchEvent(new CustomEvent('tva:m1-xp')); D.dispatchEvent(new CustomEvent('tva:stagioni', { detail: { crediti: sr.crediti } })); } catch (e) {} if (W.tvaStagUI) W.tvaStagUI.dopoTick(sr.crediti); }
      try { if (W.tvaStag) cardHome(M, st, now); } catch (e) {}
      if (aperto) disegna(lastView);
      return res;
    } catch (e) { return null; } finally { busy = false; }
  }
  function notifica(cr) {
    var x = cr.reduce(function (a, c) { return a + (c.xp || 0); }, 0), c0 = cr.filter(function (c) { return c.tipo !== 'sigillo'; })[0], testo;
    if (c0 && (c0.tipo === 'capitolo' || c0.tipo === 'campagna')) { if (c0.tipo === 'campagna') return; var q = cr.filter(function (c) { return c.tipo === 'capitolo'; }), rt = q.every(function (c) { return c.retro; }); testo = rt ? (q.length > 1 ? q.length + ' capitoli riconosciuti dalle tue attività' : 'Capitolo riconosciuto: ' + q[0].nome) : 'Capitolo compiuto: ' + q[0].nome + (x > 0 ? ' · +' + x + ' XP' : ''); var t0 = el('div', 'm2-toast', testo); t0.setAttribute('role', 'status'); D.body.appendChild(t0); setTimeout(function () { if (t0.parentNode) t0.parentNode.removeChild(t0); }, 3600); return; }
    if (!c0) testo = 'Sigillo del giorno ottenuto'; else testo = (c0.tipo === 'rapporto' ? 'Rapporto compiuto' : c0.tipo === 'ordine' ? 'Ordine di servizio compiuto' : 'Missione sostitutiva compiuta') + (x > 0 ? ' · +' + x + ' XP' : ' · registrato (tetto settimanale)');
    var t = el('div', 'm2-toast', testo); t.setAttribute('role', 'status'); D.body.appendChild(t); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3600);
  }
  function prefSpoiler() { var m = null, c = null; try { m = W.localStorage.getItem('marvel-ultimate-timeline-spoiler-mode'); c = W.localStorage.getItem('marvel-ultimate-timeline-spoiler-cutoff'); } catch (e) {} return { mode: /^spoiler(No|Light|Full)$/.test(m || '') ? m : 'spoilerNo', cutoff: parseInt(c, 10) || 0 }; }   /* chiavi del selettore spoiler esistente: stringhe semplici, sola lettura */
  var GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  function dataIt(day) { var p = day.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); return GIORNI[d.getUTCDay()] + ' ' + (+p[2]) + '/' + (+p[1]); }
  function xpTxt(x, cap) { return cap ? '0 XP' : '+' + x + ' XP'; }

  /* ---- icone (tratto, 24×24, stesso linguaggio delle schede della Centrale) e destinazioni ---- */
  var NS = 'http://www.w3.org/2000/svg';
  var IC = {
    timeline: 'M5 4v16M5 7h9M5 12h14M5 17h7', episodi: 'M3 6.5A2.5 2.5 0 0 1 5.5 4h13A2.5 2.5 0 0 1 21 6.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 15.5zM10 8.5v5l4.2-2.5zM8 21h8',
    atlante: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17',
    quiz: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM9.6 9.6a2.4 2.4 0 1 1 3.4 2.2c-.7.4-1 .9-1 1.6M12 16.8h.01',
    tessera: 'M3.5 6.5A2.5 2.5 0 0 1 6 4h12a2.5 2.5 0 0 1 2.5 2.5v11A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5zM7.5 10h4M7.5 14h3M15.2 9.2a1.6 1.6 0 1 0 .01 0M13 15.6c.5-1.1 3.5-1.1 4 0',
    lock: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z', check: 'M5 12.5l4.5 4.5L19 7.5', go: 'M9 6l6 6-6 6', seal: 'M12 3l2.4 2.1 3.2-.2.9 3 2.7 1.8-1.1 3 1.1 3-2.7 1.8-.9 3-3.2-.2L12 21l-2.4-2.1-3.2.2-.9-3-2.7-1.8 1.1-3-1.1-3 2.7-1.8.9-3 3.2.2z'
  };
  function ico(name, cls) {
    var s = D.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.8'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true'); if (cls) s.setAttribute('class', cls);
    var pa = D.createElementNS(NS, 'path'); pa.setAttribute('d', IC[name]); s.appendChild(pa); return s;
  }
  var DEST = { vis: 'timeline', nota: 'timeline', voto: 'timeline', pref: 'timeline', apriSaga: 'timeline', pre: 'timeline', epv: 'episodi', epr: 'episodi', epn: 'episodi',
    dossier: 'atlante', hub: 'atlante', hubdone: 'atlante', rel: 'atlante', cp: 'atlante', pc: 'atlante', col: 'atlante', quiz: 'quiz', mondo: 'quiz', liv: 'quiz', sigq: 'quiz', rdos: 'atlante', rhub: 'atlante', rcp: 'atlante', rtit: 'timeline', tit: 'tessera', vet: 'tessera', voto2: 'timeline' };
  var DEST_NOME = { timeline: 'Timeline', episodi: 'Episodi', atlante: 'Atlante', quiz: 'Quiz', tessera: 'Tessera' };
  var TAB = { timeline: 'appTabTimeline', episodi: 'appTabTimeline', atlante: 'appTabAtlante', tessera: 'appTabTessera' };
  function dest(k) { return DEST[k] || 'timeline'; }
  function vai(d) {   /* collegamento diretto alla sezione in cui si completa la missione */
    chiudi();
    if (d === 'quiz') { try { W.location.href = './quiz/'; } catch (e) {} return; }
    var b = D.getElementById(TAB[d]); if (b) b.click();
  }
  /* riga compatta: stato (completato / disponibile / bloccato) + icona di sezione + testo + esito o «Vai» */
  function riga(o) {
    var stato = o.done ? 'ok' : (o.bloccato ? 'lk' : 'av'), r = el(o.vai && !o.done && !o.bloccato ? 'button' : 'div', 'm2-r ' + stato);
    if (r.tagName === 'BUTTON') { r.type = 'button'; r.setAttribute('aria-label', o.t + ' — vai a ' + DEST_NOME[o.d]); r.addEventListener('click', function () { vai(o.d); }); }
    var st = el('span', 'm2-st'); st.appendChild(ico(o.done ? 'check' : (o.bloccato ? 'lock' : o.d))); if (o.n != null && !o.done && !o.bloccato && o.idx != null) st.appendChild(el('em', null, String(o.idx))); r.appendChild(st);
    var tx = el('span', 'm2-tx'); tx.appendChild(el('span', 'm2-ti', o.t)); if (o.sub) tx.appendChild(el('small', null, o.sub)); r.appendChild(tx);
    var dx = el('span', 'm2-dx');
    if (o.done) { dx.appendChild(el('i', 'm2-xp', o.xpt || '')); dx.setAttribute('aria-label', 'Completata'); }
    else if (o.bloccato) dx.appendChild(el('i', 'm2-lkt', o.cnt || ''));
    else { if (o.cnt) dx.appendChild(el('i', 'm2-cnt', o.cnt)); if (o.xpt) dx.appendChild(el('i', 'm2-xp', o.xpt)); if (o.vai) dx.appendChild(ico('go', 'm2-arr')); }
    r.appendChild(dx); return r;
  }
  function pips(n, max, cls, label) {
    var w = el('span', 'm2-pips ' + (cls || '')); w.setAttribute('role', 'img'); w.setAttribute('aria-label', label);
    for (var i = 0; i < max; i++) { var p = el('i', i < n ? 'f' : ''); if (i < n) p.appendChild(ico('seal')); w.appendChild(p); } return w;
  }

  var tab = 'oggi';
  function tabBar() {   /* Oggi | Campagne | Stagione | Evoluzione (ordine finale previsto per M5; nessuno slot vuoto) */
    var n = el('nav', 'm2-tabs'); n.setAttribute('aria-label', 'Sezioni della Centrale Operazioni');
    [['oggi', 'Oggi'], ['camp', 'Campagne']].concat(W.tvaStagUI ? [['stag', 'Stagione']] : []).concat(W.tvaEvoUI ? [['evo', 'Evoluzione']] : []).forEach(function (x) { var b = el('button', 'm2-tab' + (tab === x[0] ? ' on' : ''), x[1]); b.type = 'button'; b.setAttribute('aria-pressed', tab === x[0] ? 'true' : 'false'); b.addEventListener('click', function () { if (tab !== x[0]) { tab = x[0]; if (lastView) disegna(lastView); ov.scrollTop = 0; } }); n.appendChild(b); });
    return n;
  }
  function disegna(v) {
    if (!body || !v) return; while (body.firstChild) body.removeChild(body.firstChild);
    var top = el('div', 'm2-top'), back = el('button', 'm2-x'); back.type = 'button'; back.setAttribute('aria-label', 'Chiudi la Centrale Operazioni'); back.textContent = '‹'; back.addEventListener('click', chiudi);
    var tt = el('div', 'm2-tt'); tt.appendChild(el('div', 'm2-kick', dataIt(v.day) + ' · settimana ' + v.week.split('-W')[1])); tt.appendChild(el('div', 'm2-ttl', 'Oggi'));
    var wx = el('div', 'm2-wxp' + (v.tetto.restanti <= 0 ? ' full' : '')); wx.setAttribute('role', 'progressbar'); wx.setAttribute('aria-valuenow', String(v.tetto.usati)); wx.setAttribute('aria-valuemax', String(v.tetto.max)); wx.setAttribute('aria-label', 'XP settimanali delle missioni: ' + v.tetto.usati + ' su ' + v.tetto.max + '. Oltre il tetto le missioni restano completabili con 0 XP.');
    var wl = el('span', null); wl.appendChild(el('b', null, String(v.tetto.usati))); wl.appendChild(D.createTextNode('/' + v.tetto.max + ' XP')); wx.appendChild(wl); var bar = el('s'), bi = el('i'); bi.style.width = Math.min(100, Math.round(v.tetto.usati / v.tetto.max * 100)) + '%'; bar.appendChild(bi); wx.appendChild(bar);
    top.appendChild(back); top.appendChild(tt); if (tab === 'oggi') top.appendChild(wx); body.appendChild(top);   /* il tetto settimanale riguarda Rapporti/Ordine/sostitute, non le Campagne */
    if (tab === 'camp' && W.tvaCampUI) tt.lastChild.textContent = 'Campagne';
    if (tab === 'evo' && W.tvaEvoUI) tt.lastChild.textContent = 'Evoluzione';
    if (tab === 'stag' && W.tvaStagUI) tt.lastChild.textContent = 'Stagione';
    body.appendChild(tabBar());
    if (tab === 'stag' && W.tvaStagUI) { W.tvaStagUI.disegna(body, { st: M.load(), ctx: ultimoCtx, refresh: function () { if (lastView) disegna(lastView); } }); return; }
    if (tab === 'evo' && W.tvaEvoUI) { W.tvaEvoUI.disegna(body, { st: M.load(), ctx: ultimoCtx, refresh: function () { if (lastView) disegna(lastView); } }); return; }
    if (tab === 'camp' && W.tvaCampUI) { W.tvaCampUI.disegna(body, { st: M.load(), ctx: ultimoCtx, refresh: function () { if (lastView) disegna(lastView); } }); return; }
    if (v.orologio === 'regressione' || v.orologio === 'riancorato') body.appendChild(el('div', 'm2-note', 'Orologio del dispositivo modificato: i crediti restano al sicuro e nessuno viene duplicato.'));
    var grid = el('div', 'm2-grid'), colA = el('div', 'm2-col'), colB = el('div', 'm2-col'); grid.appendChild(colA); grid.appendChild(colB); body.appendChild(grid);

    /* ---- 1) ORDINE DELLA SETTIMANA: protagonista ---- */
    if (v.ordine) {
      var o = v.ordine, f2 = el('article', 'm2-fasc big' + (o.done ? ' ok' : ''));
      var hd = el('div', 'm2-hd'); hd.appendChild(el('span', 'm2-kk', 'Ordine della settimana')); var sc = el('span', 'm2-chip ' + (o.done ? 'ok' : 'pr'), o.done ? 'Compiuto' : 'In corso'); hd.appendChild(sc); f2.appendChild(hd);
      f2.appendChild(el('h3', null, o.nome)); if (o.note) f2.appendChild(el('p', 'm2-lead', o.note));
      var fatti = o.passi.filter(function (p) { return p.have >= p.n; }).length, primo = -1;
      o.passi.forEach(function (p, i) { if (primo < 0 && !(p.have >= p.n) && !p.bloccato) primo = i; });
      var lst = el('div', 'm2-steps');
      o.passi.forEach(function (p, idx) {
        var ok = p.have >= p.n, d = dest(p.kind), tt = p.t, sb = '', ix = tt.indexOf(': '); if (ix > 0) { sb = tt.slice(ix + 2); tt = tt.slice(0, ix); }   /* titolo breve + dettaglio in seconda riga */
        lst.appendChild(riga({ done: ok, bloccato: !ok && p.bloccato, vai: !ok && !p.bloccato, d: d, t: tt, idx: idx + 1, n: p.n, cnt: p.n > 1 ? p.have + '/' + p.n : '', sub: !ok && p.bloccato ? 'Si apre dopo il passo precedente' : sb, xpt: '' }));
      });
      f2.appendChild(lst);
      var ft2 = el('div', 'm2-foot'); var tp = el('span', 'm2-tape'); tp.setAttribute('role', 'img'); tp.setAttribute('aria-label', 'Passi ' + fatti + ' su ' + o.passi.length);
      for (var q = 0; q < o.passi.length; q++) tp.appendChild(el('i', q < fatti ? 'f' : (q === primo ? 'c' : ''))); ft2.appendChild(tp);
      ft2.appendChild(el('b', null, o.done ? xpTxt(o.xp, o.cap) : '+' + E.ORD_XP + ' XP')); f2.appendChild(ft2);
      if (o.done) f2.appendChild(el('span', 'm2-stamp gold', 'COMPIUTO'));
      colA.appendChild(f2);
    } else if (v.pronto) colA.appendChild(el('div', 'm2-empty', 'Nessun Ordine realizzabile con i contenuti disponibili questa settimana: nessun obiettivo impossibile viene assegnato.'));

    /* ---- 2) RAPPORTI DEL GIORNO: compatti, con i tre sigilli settimanali ---- */
    var rp = el('section', 'm2-rap'), h1 = el('div', 'm2-hd');
    var hl = el('span', 'm2-kk'); hl.appendChild(D.createTextNode('Rapporti del giorno')); hl.appendChild(el('em', null, v.rapFatti + '/' + v.rapMax)); h1.appendChild(hl);
    var sg = el('span', 'm2-sg'); sg.appendChild(el('small', null, 'Sigilli')); sg.appendChild(pips(v.sigillo.settimana, v.sigillo.max, v.sigillo.oggi ? 'oggi' : '', 'Sigilli settimanali: ' + v.sigillo.settimana + ' su ' + v.sigillo.max + (v.sigillo.oggi ? ' (quello di oggi è ottenuto)' : ' (3 Rapporti in un giorno = 1 sigillo)'))); h1.appendChild(sg); rp.appendChild(h1);
    if (!v.pronto && !v.rapporti.length) rp.appendChild(el('div', 'm2-empty', 'Verifico i contenuti realmente disponibili…'));
    else if (v.pronto && !v.rapporti.length) rp.appendChild(el('div', 'm2-empty', 'Oggi non ci sono Rapporti realizzabili: ne arriveranno con nuovi titoli, episodi e dati.'));
    v.rapporti.forEach(function (r) { rp.appendChild(riga({ done: r.done, vai: true, d: dest(r.k), t: r.t, xpt: r.done ? xpTxt(r.xp, r.cap) : '+' + E.RAP_XP + ' XP' })); });
    if (v.pronto && v.rapporti.length && v.rapporti.length < v.rapMax) rp.appendChild(el('p', 'm2-note m2-few', 'Oggi ' + v.rapporti.length + ' Rapporti realizzabili.'));
    colB.appendChild(rp);

    /* ---- 3) sostitute (solo quando assegnate) ---- */
    if (v.sostitute.length) {
      var sb = el('section', 'm2-rap'), h3 = el('div', 'm2-hd'); h3.appendChild(el('span', 'm2-kk', 'Missioni sostitutive')); sb.appendChild(h3);
      v.sostitute.forEach(function (s) { sb.appendChild(riga({ done: s.done, vai: true, d: dest(s.k), t: s.t, sub: 'Al posto di: ' + s.nome, cnt: s.n > 1 ? s.have + '/' + s.n : '', xpt: s.done ? xpTxt(s.xp, s.cap) : '+' + E.SOST_XP + ' XP' })); });
      colB.appendChild(sb);
    }
  }
  function costruisci() {
    if (ov) return; ov = el('div', 'm2-ov'); ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Centrale Operazioni'); body = el('div', 'm2-in'); ov.appendChild(body); D.body.appendChild(ov);
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov && !ov.hidden) chiudi(); });
  }
  function apri(t) { if (t === 'camp' || t === 'oggi' || t === 'evo' || t === 'stag') tab = t; costruisci(); tick(); ov.hidden = false; D.documentElement.style.overflow = 'hidden'; if (lastView) disegna(lastView); var b = ov.querySelector('.m2-x'); if (b) b.focus(); }
  function chiudi() { if (ov) ov.hidden = true; D.documentElement.style.overflow = ''; }

  function ingresso() {   /* scheda di accesso in cima al pannello Missioni della Centrale TVA (additiva) */
    var p = D.getElementById('cenPan-missioni'); if (!p || p.querySelector('.m2-card-entry')) return !!p;
    var b = el('button', 'm2-card-entry'); b.type = 'button'; var t = el('span'); t.appendChild(D.createTextNode('Centrale Operazioni')); var s = el('small', null, 'Oggi, Ordine della settimana e Campagne'); t.appendChild(s);
    b.appendChild(t); b.appendChild(el('span', 'm2-go', '›')); b.addEventListener('click', apri); p.insertBefore(b, p.firstChild); return true;
  }
  var tries = 0; (function waitEntry() { if (!ingresso() && tries++ < 40) setTimeout(waitEntry, 500); })();
  setTimeout(tick, 3000);
  D.addEventListener('visibilitychange', function () { tick(true); });
  W.addEventListener('pagehide', function () { tick(true); });
  setInterval(function () { if (!D.hidden) tick(); }, 2000);
  W.tvaM2 = { _h: { el: el, ico: ico, vai: vai, dest: dest, nomi: DEST_NOME }, campagne: function () { return W.tvaCamp && ultimoCtx && ultimoCtx.camp ? W.tvaCamp.vista(M.load(), ultimoCtx.camp, prefSpoiler()) : null; }, apri: apri, chiudi: chiudi, tick: tick, vista: function () { return lastView; }, contesto: function () { return ultimoCtx; } };
})(window);
