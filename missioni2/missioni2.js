/* TVA Archives — Centrale Operazioni · M1 «Oggi». Interfaccia + sentinella. Usa tvaM0 (core) e tvaM1 (engine). Solo textContent (mai HTML da dati).
   Sentinella: all'avvio (inattività), al ritorno in primo piano e con un controllo leggero ogni 20 s a pagina visibile: le azioni si riconoscono anche
   se la schermata non viene aperta. Nessuna richiesta di rete. Stato transitorio locale `…-missioni-v2-oggi` (NON nel profilo). */
(function (W) {
  'use strict';
  if (W.tvaM2 || !W.tvaM0 || !W.tvaM1) return;
  var D = document, M = W.tvaM0, E = W.tvaM1, ov = null, body = null, lastView = null, busy = false;
  function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function rd(k) { try { var r = W.localStorage.getItem(k); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
  function devId() { try { return W.localStorage.getItem('marvel-ultimate-timeline-device-id') || 'x'; } catch (e) { return 'x'; } }

  /* Disponibilità reale delle azioni nuove (mai offrire un Rapporto impossibile). Titoli/note/voti/preferiti: conteggi veri dai dati;
     Episodi, Atlante, Quiz: sempre disponibili finché i contenuti sono ben oltre l'uso realistico (dichiarato nel report). */
  function disponibilita() {
    var checks = D.querySelectorAll('.watch-check[data-item]'), tot = 0, visti = 0, seen = {};
    for (var i = 0; i < checks.length; i++) { var id = checks[i].getAttribute('data-item'), w = checks[i].closest ? checks[i].closest('.card-wrap') : null; if (!id || seen[id] || (w && w.classList.contains('card-variant'))) continue; seen[id] = 1; tot++; if (checks[i].checked) visti++; }
    var n = function (k) { var o = rd(k); return o && typeof o === 'object' ? Object.keys(o).length : 0; };
    var hasT = tot > 0;
    return { vis: hasT && visti < tot, nota: hasT && n('marvel-ultimate-timeline-notes') < tot, voto: hasT && n('marvel-ultimate-timeline-ratings') < tot, pref: hasT && n('marvel-ultimate-timeline-favorites') < tot,
      epv: true, epr: true, epn: true, dossier: true, artefatto: true, rel: true, col: true, quiz: true, liv: true, hubdone: true };
  }
  /* Classiche non più raggiungibili (stesso stato che alimenta la Centrale TVA). Se lo stato non è disponibile non si offre nessuna sostituta. */
  function classiche() {
    var i = W.marvelMissioniInfo && W.marvelMissioniInfo.stato; if (!i) return {};
    var o = {};
    if (i.settimanale && i.settimanale.tot === 0 && !i.settimanale.done) o.settimanale = true;
    if (i.tematica && !i.tematica.cat && !i.tematica.done) o.tematica = true;
    if (i.saga && !i.saga.nome && !i.saga.done) o.saga = true;
    return o;
  }
  function leggiLoc() { return E.saneLoc(rd(E.LOC_KEY)); }
  function salvaLoc(l) { try { W.localStorage.setItem(E.LOC_KEY, JSON.stringify(l)); } catch (e) {} }

  function tick() {
    if (busy) return null; busy = true;
    try {
      var st = M.load(), loc = leggiLoc(), r = E.tick(M, st, loc, E.estraiSegnali(rd), { dev: devId(), av: disponibilita(), classico: classiche() }, Date.now());
      if (r.crediti.length || r.cambiato || r.baseline) { M.save(st); salvaLoc(loc); }
      lastView = E.vista(M, st, loc, Date.now());
      if (r.crediti.length) { notifica(r.crediti); try { W.dispatchEvent(new CustomEvent('tva:m1-xp')); } catch (e) {} }
      if (ov && !ov.hidden) disegna(lastView);
      return r;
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
    if (!v.rapporti.length) body.appendChild(el('div', 'm2-empty', 'Oggi non ci sono Rapporti realizzabili: hai già esplorato tutto ciò che è disponibile. Nuovi titoli e nuovi dati ne genereranno altri.'));
    v.rapporti.forEach(function (r) {
      var f = el('article', 'm2-fasc' + (r.done ? ' ok' : '')); f.appendChild(el('span', 'm2-sect', r.sez)); f.appendChild(el('h3', null, r.t));
      if (r.done) { var n = el('span', 'm2-num'); n.appendChild(chip('COMPIUTA', 'm2-stamp gold')); f.appendChild(n); }
      var ft = el('div', 'm2-foot'); ft.appendChild(el('span', null, r.done ? 'Registrato' : 'Azione nuova richiesta')); var b = el('b', null, r.done ? xpTxt(r.xp, r.cap) : '+' + E.RAP_XP + ' XP'); ft.appendChild(b); f.appendChild(ft); body.appendChild(f);
    });

    if (v.ordine) {
      var s2 = el('div', 'm2-sec'); s2.appendChild(el('span', null, 'Ordine della settimana')); s2.appendChild(el('b', null, '+' + E.ORD_XP + ' XP')); body.appendChild(s2);
      var o = v.ordine, f2 = el('article', 'm2-fasc big' + (o.done ? ' ok' : '')); f2.appendChild(el('span', 'm2-num', 'N°' + v.week.split('-W')[1])); f2.appendChild(el('h3', null, o.nome));
      var fatti = o.passi.filter(function (p) { return p.have >= p.n; }).length, cur = true;
      o.passi.forEach(function (p, idx) { var ok = p.have >= p.n, row = el('div', 'm2-step ' + (ok ? 'ok' : (cur ? 'pr' : ''))); if (!ok) cur = false;
        row.appendChild(el('span', 'm2-dot', ok ? '✓' : String(idx + 1))); var tx = el('div'); tx.appendChild(el('b', null, p.t.charAt(0).toUpperCase() + p.t.slice(1))); row.appendChild(tx); row.appendChild(el('span', 'm2-cnt', p.have + '/' + p.n)); f2.appendChild(row); });
      var ft2 = el('div', 'm2-foot'); ft2.appendChild(el('span', null, 'Passi ' + fatti + '/' + o.passi.length + ' · in qualunque ordine')); ft2.appendChild(el('b', null, o.done ? xpTxt(o.xp, o.cap) : 'Ricompensa +' + E.ORD_XP + ' XP')); f2.appendChild(ft2);
      if (o.done) { var st = el('span', 'm2-stamp gold', 'COMPIUTA'); st.style.marginTop = '8px'; f2.appendChild(st); } body.appendChild(f2);
    }
    if (v.sostitute.length) {
      var s3 = el('div', 'm2-sec'); s3.appendChild(el('span', null, 'Missioni sostitutive')); body.appendChild(s3);
      v.sostitute.forEach(function (s) { var f3 = el('article', 'm2-fasc' + (s.done ? ' ok' : '')); f3.appendChild(el('span', 'm2-sect', 'Al posto di: ' + s.nome)); f3.appendChild(el('h3', null, s.t));
        var ft3 = el('div', 'm2-foot'); ft3.appendChild(el('span', null, s.have + '/' + s.n)); ft3.appendChild(el('b', null, s.done ? xpTxt(s.xp, s.cap) : '+' + E.SOST_XP + ' XP')); f3.appendChild(ft3); body.appendChild(f3); });
    }
    body.appendChild(el('p', 'm2-note', 'Le azioni si riconoscono da sole mentre usi l’app. Solo le azioni nuove contano: annullare e rifare non genera un secondo credito.'));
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
  setTimeout(tick, 1500);
  D.addEventListener('visibilitychange', function () { if (!D.hidden) tick(); });
  setInterval(function () { if (!D.hidden) tick(); }, 20000);
  W.tvaM2 = { apri: apri, chiudi: chiudi, tick: tick, vista: function () { return lastView; } };
})(window);
