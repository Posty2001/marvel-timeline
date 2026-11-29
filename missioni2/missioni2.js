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
  function tick(forza) {
    if (busy) return null; busy = true;
    try {
      var now = Date.now(), st = M.load(), r = W.tvaM1Segnali.rileva(st, now); ultimoCtx = r.ctx; cnt++;
      var aperto = !!(ov && !ov.hidden), giorno = M.dayKey(M.effectiveNow(st, now).now, st.clock.tz);
      if (!r.ev.length && !forza && !aperto && cnt % 12 !== 0 && giorno === giornoVisto && lastView && lastView.pronto === r.ctx.pronto) return null;
      giornoVisto = giorno;
      var res = E.tick(M, st, r.ctx, r.ev, now);
      if (res.cambiato || res.crediti.length) M.save(st);
      if (r.ev.length) W.tvaM1Segnali.invalida();
      lastView = E.vista(M, st, r.ctx, now);
      if (res.crediti.length) { notifica(res.crediti); try { W.dispatchEvent(new CustomEvent('tva:m1-xp')); } catch (e) {} }
      if (aperto) disegna(lastView);
      return res;
    } catch (e) { return null; } finally { busy = false; }
  }
  function notifica(cr) {
    var x = cr.reduce(function (a, c) { return a + (c.xp || 0); }, 0), c0 = cr.filter(function (c) { return c.tipo !== 'sigillo'; })[0], testo;
    if (!c0) testo = 'Sigillo del giorno ottenuto'; else testo = (c0.tipo === 'rapporto' ? 'Rapporto compiuto' : c0.tipo === 'ordine' ? 'Ordine di servizio compiuto' : 'Missione sostitutiva compiuta') + (x > 0 ? ' · +' + x + ' XP' : ' · registrato (tetto settimanale)');
    var t = el('div', 'm2-toast', testo); t.setAttribute('role', 'status'); D.body.appendChild(t); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3600);
  }
  var GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  function dataIt(day) { var p = day.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); return GIORNI[d.getUTCDay()] + ' ' + (+p[2]) + '/' + (+p[1]); }
  function chip(txt, cls) { return el('span', cls, txt); }
  function xpTxt(x, cap) { return cap ? '0 XP · tetto' : '+' + x + ' XP'; }

  function disegna(v) {
    if (!body || !v) return; while (body.firstChild) body.removeChild(body.firstChild);
    var top = el('div', 'm2-top'), back = el('button', 'm2-x'); back.type = 'button'; back.setAttribute('aria-label', 'Chiudi la Centrale Operazioni'); back.textContent = '‹'; back.style.fontSize = '30px'; back.addEventListener('click', chiudi);
    var tt = el('div'); tt.appendChild(el('div', 'm2-kick', 'Centrale Operazioni')); tt.appendChild(el('div', 'm2-ttl', 'Oggi')); top.appendChild(back); top.appendChild(tt); body.appendChild(top);
    body.appendChild(el('div', 'm2-note', dataIt(v.day) + ' · settimana ' + v.week.split('-W')[1]));
    var cap = el('div', 'm2-cap'), l = el('div', 'm2-note', v.tetto.usati + '/' + v.tetto.max + ' XP questa settimana (Rapporti, Ordine, sostitute)'); cap.appendChild(l);
    var bar = el('div', 'm2-bar'), i = el('i'); i.style.width = Math.min(100, Math.round(v.tetto.usati / v.tetto.max * 100)) + '%'; bar.appendChild(i); bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuenow', String(v.tetto.usati)); bar.setAttribute('aria-valuemax', String(v.tetto.max)); bar.setAttribute('aria-label', 'XP settimanali'); cap.appendChild(bar);
    cap.appendChild(el('div', 'm2-note', v.tetto.restanti > 0 ? 'Raggiunto il tetto le missioni restano completabili e registrate, con 0 XP.' : 'Tetto raggiunto: le missioni restano completabili e vengono registrate con 0 XP.'));
    body.appendChild(cap);
    if (v.orologio === 'regressione' || v.orologio === 'riancorato') body.appendChild(el('div', 'm2-note', 'Orologio del dispositivo modificato: i crediti restano al sicuro e nessuno viene duplicato.'));

    var s1 = el('div', 'm2-sec'); s1.appendChild(el('span', null, 'Rapporti del giorno')); s1.appendChild(el('b', null, v.rapFatti + '/' + v.rapMax)); body.appendChild(s1);
    var seal = el('div', 'm2-seal'); seal.appendChild(el('i', v.sigillo.oggi ? 'f' : '')); seal.appendChild(el('span', null, v.sigillo.oggi ? 'Sigillo del giorno ottenuto (3 su 3) · ' + v.sigillo.settimana + '/' + v.sigillo.max + ' questa settimana' : 'Completa 3 Rapporti in un giorno per il sigillo · ' + v.sigillo.settimana + '/' + v.sigillo.max + ' questa settimana')); body.appendChild(seal);
    if (!v.pronto && !v.rapporti.length) body.appendChild(el('div', 'm2-empty', 'Sto verificando i contenuti realmente disponibili (Episodi, Atlante, Quiz)…'));
    else if (v.pronto && !v.rapporti.length) body.appendChild(el('div', 'm2-empty', 'Oggi non ci sono Rapporti realizzabili: hai già esplorato tutto ciò che è disponibile. Nessun Rapporto impossibile viene mai proposto: nuovi titoli, episodi e dati ne genereranno altri.'));
    else if (v.pronto && v.rapporti.length < v.rapMax) body.appendChild(el('p', 'm2-note', 'Oggi sono realizzabili solo ' + v.rapporti.length + ' Rapporti: gli altri richiederebbero azioni non più disponibili.'));
    v.rapporti.forEach(function (r) {
      var f = el('article', 'm2-fasc' + (r.done ? ' ok' : '')); f.appendChild(el('span', 'm2-sect', r.sez)); f.appendChild(el('h3', null, r.t));
      if (r.done) { var n = el('span', 'm2-num'); n.appendChild(chip('COMPIUTA', 'm2-stamp gold')); f.appendChild(n); }
      var ft = el('div', 'm2-foot'); ft.appendChild(el('span', null, r.done ? 'Registrato' : 'Azione nuova richiesta')); var b = el('b', null, r.done ? xpTxt(r.xp, r.cap) : '+' + E.RAP_XP + ' XP'); ft.appendChild(b); f.appendChild(ft); body.appendChild(f);
    });

    if (v.ordine) {
      var s2 = el('div', 'm2-sec'); s2.appendChild(el('span', null, 'Ordine della settimana')); s2.appendChild(el('b', null, '+' + E.ORD_XP + ' XP')); body.appendChild(s2);
      var o = v.ordine, f2 = el('article', 'm2-fasc big' + (o.done ? ' ok' : '')); f2.appendChild(el('span', 'm2-num', 'N°' + v.week.split('-W')[1])); f2.appendChild(el('h3', null, o.nome));
      var fatti = o.passi.filter(function (p) { return p.have >= p.n; }).length;
      o.passi.forEach(function (p, idx) { var ok = p.have >= p.n, row = el('div', 'm2-step ' + (ok ? 'ok' : (p.bloccato ? 'lk' : 'pr')));
        row.appendChild(el('span', 'm2-dot', ok ? '✓' : String(idx + 1))); var tx = el('div'); tx.appendChild(el('b', null, p.t)); if (p.bloccato) tx.appendChild(el('small', 'm2-sub', 'Si apre dopo il passo precedente: ne usa il risultato')); row.appendChild(tx); row.appendChild(el('span', 'm2-cnt', p.have + '/' + p.n)); f2.appendChild(row); });
      var ft2 = el('div', 'm2-foot'); ft2.appendChild(el('span', null, 'Passi ' + fatti + '/' + o.passi.length + (o.ordineSignificativo ? ' · l’ordine conta dove un passo usa il precedente' : ' · in qualunque ordine'))); ft2.appendChild(el('b', null, o.done ? xpTxt(o.xp, o.cap) : 'Ricompensa +' + E.ORD_XP + ' XP')); f2.appendChild(ft2);
      if (o.done) { var st = el('span', 'm2-stamp gold', 'COMPIUTA'); st.style.marginTop = '8px'; f2.appendChild(st); } body.appendChild(f2);
    }
    if (!v.ordine && v.pronto) { var s2b = el('div', 'm2-sec'); s2b.appendChild(el('span', null, 'Ordine della settimana')); body.appendChild(s2b); body.appendChild(el('div', 'm2-empty', 'Questa settimana nessun Ordine di servizio è realizzabile con i contenuti disponibili: nessun obiettivo impossibile viene assegnato. Compare appena ci sono dati sufficienti.')); }
    if (v.sostitute.length) {
      var s3 = el('div', 'm2-sec'); s3.appendChild(el('span', null, 'Missioni sostitutive')); body.appendChild(s3);
      v.sostitute.forEach(function (s) { var f3 = el('article', 'm2-fasc' + (s.done ? ' ok' : '')); f3.appendChild(el('span', 'm2-sect', 'Al posto di: ' + s.nome)); f3.appendChild(el('h3', null, s.t));
        var ft3 = el('div', 'm2-foot'); ft3.appendChild(el('span', null, s.have + '/' + s.n)); ft3.appendChild(el('b', null, s.done ? xpTxt(s.xp, s.cap) : '+' + E.SOST_XP + ' XP')); f3.appendChild(ft3); body.appendChild(f3); });
    }
    body.appendChild(el('p', 'm2-note', 'Le azioni si riconoscono da sole mentre usi l’app; le partite di Quiz al ritorno nell’app (valide se concluse nelle ultime 12 ore). Solo le azioni nuove contano: annullare e rifare non genera un secondo credito. Progressi e missioni assegnate sono salvati nel registro permanente.'));
  }
  function costruisci() {
    if (ov) return; ov = el('div', 'm2-ov'); ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Centrale Operazioni'); body = el('div', 'm2-in'); ov.appendChild(body); D.body.appendChild(ov);
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov && !ov.hidden) chiudi(); });
  }
  function apri() { costruisci(); tick(); ov.hidden = false; D.documentElement.style.overflow = 'hidden'; if (lastView) disegna(lastView); var b = ov.querySelector('.m2-x'); if (b) b.focus(); }
  function chiudi() { if (ov) ov.hidden = true; D.documentElement.style.overflow = ''; }

  function ingresso() {   /* scheda di accesso in cima al pannello Missioni della Centrale TVA (additiva) */
    var p = D.getElementById('cenPan-missioni'); if (!p || p.querySelector('.m2-card-entry')) return !!p;
    var b = el('button', 'm2-card-entry'); b.type = 'button'; var t = el('span'); t.appendChild(D.createTextNode('Centrale Operazioni')); var s = el('small', null, 'Rapporti del giorno e Ordine della settimana'); t.appendChild(s);
    b.appendChild(t); b.appendChild(el('span', 'm2-go', '›')); b.addEventListener('click', apri); p.insertBefore(b, p.firstChild); return true;
  }
  var tries = 0; (function waitEntry() { if (!ingresso() && tries++ < 40) setTimeout(waitEntry, 500); })();
  setTimeout(tick, 3000);
  D.addEventListener('visibilitychange', function () { tick(true); });
  W.addEventListener('pagehide', function () { tick(true); });
  setInterval(function () { if (!D.hidden) tick(); }, 2000);
  W.tvaM2 = { apri: apri, chiudi: chiudi, tick: tick, vista: function () { return lastView; }, contesto: function () { return ultimoCtx; } };
})(window);
