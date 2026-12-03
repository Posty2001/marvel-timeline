/* TVA Archives — M5.1 «I miei obiettivi» · interfaccia nella scheda Oggi (nessuna nuova sezione principale). Solo textContent / nodi creati.
   Compatta: intestazione con contatore (n/3), righe con avanzamento, tocco sulla riga = azioni (Modifica / Elimina con conferma in linea). Nessun XP, nessuna scadenza. */
(function (W) {
  'use strict';
  if (W.tvaObUI || !W.tvaOb || !W.tvaM0) return;
  var D = document, M = W.tvaM0, O = W.tvaOb, aperto = null, form = null, msg = '', conferma = null;
  function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function ap(p) { for (var i = 1; i < arguments.length; i++) p.appendChild(arguments[i]); return p; }
  function btn(t, c, f, label) { var b = el('button', c, t); b.type = 'button'; if (label) b.setAttribute('aria-label', label); b.addEventListener('click', f); return b; }
  function frase(g) {
    if (g.t === 'saga') return 'Completa la saga «' + g.nome + '»';
    if (g.t === 'campagna') return 'Concludi «' + g.nome + '»';
    if (g.t === 'sigillo') return 'Ottieni il sigillo ' + g.nome;
    var n = g.p.n; return g.t === 'titoli' ? 'Guarda ' + n + (n === 1 ? ' titolo' : ' titoli') : g.t === 'episodi' ? 'Guarda ' + n + (n === 1 ? ' episodio' : ' episodi') : g.t === 'dossier' ? 'Esplora ' + n + (n === 1 ? ' dossier' : ' dossier') : 'Visita ' + n + (n === 1 ? ' universo' : ' universi');
  }
  function dataIt(d) { if (!d) return ''; var p = d.split('-'); return +p[2] + '/' + +p[1]; }
  function salva(fn) { var st = M.load(), r = fn(st); if (r && r.ok) M.save(st); return r; }
  function snap(C) { var st = M.load(); return { st: st, s: O.snapshot(M, st, C.ctx, W, null) }; }
  function opzioni(tp, S) {
    var o = [];
    if (tp === 'saga') Object.keys(S.sagas || {}).forEach(function (h) { var x = S.sagas[h]; if (x.vis < x.tot) o.push({ v: h, t: x.n + ' · ' + x.vis + '/' + x.tot }); });
    if (tp === 'campagna') Object.keys(S.camp || {}).forEach(function (id) { if (!S.camp[id].conclusa) o.push({ v: id, t: S.camp[id].n }); });
    if (tp === 'sigillo') Object.keys(S.seal || {}).forEach(function (k) { if (!S.seal[k].got) o.push({ v: k, t: S.seal[k].n }); });
    return o;
  }
  function paramDa(tp, v) { if (tp === 'saga') return { h: v }; if (tp === 'campagna') return { id: v }; if (tp === 'sigillo') { var a = v.split(':'); return { s: a[0], i: +a[1] }; } return { n: +v }; }
  function chiave(tp, p) { return tp === 'saga' ? p.h : tp === 'campagna' ? p.id : tp === 'sigillo' ? p.s + ':' + p.i : p.n; }
  function modulo(C, edit) {
    var sn = snap(C), S = sn.s, f = el('form', 'ob-form'); f.setAttribute('aria-label', edit ? 'Modifica obiettivo' : 'Nuovo obiettivo'); f.noValidate = true;
    var tpSel = el('select', 'ob-sel'); tpSel.id = 'obTipo'; tpSel.setAttribute('aria-label', 'Tipo di obiettivo');
    O.TIPI.forEach(function (T) { var o = el('option', null, T.n); o.value = T.id; tpSel.appendChild(o); });
    var cur = edit ? sn.st.ob[edit] : null; if (cur) { tpSel.value = cur.t; tpSel.disabled = true; }
    var box = el('div', 'ob-box'), nota = el('p', 'ob-hint'), err = el('p', 'ob-err'); err.setAttribute('role', 'alert'); err.textContent = msg; var inp = null;
    function riempi() {
      while (box.firstChild) box.removeChild(box.firstChild); var tp = tpSel.value, T = O.tipo(tp);
      if (T.q) {
        var w = el('div', 'ob-step'), n = el('input', 'ob-num'); n.type = 'number'; n.inputMode = 'numeric'; n.min = '1'; n.max = String(T.max); n.step = '1'; n.value = String(cur ? cur.p.n : (tp === 'episodi' ? 5 : tp === 'universi' ? 2 : 3)); n.setAttribute('aria-label', 'Quantità'); inp = n;
        var men = btn('−', 'ob-pm', function () { n.value = String(Math.max(1, (+n.value || 1) - 1)); }, 'Diminuisci'), piu = btn('+', 'ob-pm', function () { n.value = String(Math.min(T.max, (+n.value || 0) + 1)); }, 'Aumenta');
        ap(w, men, n, piu, el('span', 'ob-un', T.u + ' nuovi')); box.appendChild(w);
        nota.textContent = 'Il conteggio parte da adesso: i ' + T.u + ' già ' + (tp === 'universi' ? 'visitati' : tp === 'titoli' ? 'guardati' : tp === 'episodi' ? 'guardati' : 'esplorati') + ' prima di crearlo non contano.';
      } else {
        var sel = el('select', 'ob-sel'); sel.setAttribute('aria-label', 'Scegli'); var L = opzioni(tp, S); inp = sel;
        if (cur) { var kc = chiave(cur.t, cur.p); if (!L.some(function (x) { return x.v === kc; })) { var cu = { v: kc, t: '(attuale)' }; L.unshift(cu); } }
        if (!L.length) { box.appendChild(el('p', 'ob-hint', S.pronto ? 'Non c’è nulla da scegliere: tutto è già completato.' : 'I dati si stanno caricando…')); }
        L.forEach(function (x) { var o = el('option', null, x.t); o.value = x.v; sel.appendChild(o); }); if (cur) sel.value = chiave(cur.t, cur.p); if (L.length) box.appendChild(sel);
        nota.textContent = tp === 'saga' ? 'Conta i titoli già usciti della saga; il progresso già registrato è incluso.' : tp === 'campagna' ? 'Usa i capitoli già chiusi: il progresso esistente è incluso.' : 'Usa i requisiti già maturati: il progresso esistente è incluso.';
      }
    }
    tpSel.addEventListener('change', function () { msg = ''; err.textContent = ''; riempi(); }); riempi();
    var lab = el('label', 'ob-lab', 'Tipo'); lab.setAttribute('for', 'obTipo');
    var az = el('div', 'ob-az');
    var ok = btn(edit ? 'Salva' : 'Crea obiettivo', 'ob-b pri', function () {
      if (!inp) return; var tp = tpSel.value, p = paramDa(tp, inp.value), r;
      r = salva(function (st) { var sn2 = O.snapshot(M, st, C.ctx, W, null); return edit ? O.modifica(M, st, edit, p, sn2, Date.now()) : O.crea(M, st, { t: tp, p: p }, sn2, Date.now()); });
      if (!r.ok) { msg = r.motivo; err.textContent = msg; return; } form = null; msg = ''; aperto = null; C.refresh();
    }), ann = btn('Annulla', 'ob-b', function () { form = null; msg = ''; C.refresh(); });
    ap(az, ok, ann); ap(f, lab, tpSel, box, nota, err, az); f.addEventListener('submit', function (e) { e.preventDefault(); }); return f;
  }
  function riga(C, g) {
    var li = el('li', 'ob-r' + (g.ok ? ' ok' : '')), open = aperto === g.id;
    var hd = el('button', 'ob-rh'); hd.type = 'button'; hd.setAttribute('aria-expanded', open ? 'true' : 'false');
    var st = el('span', 'ob-st', g.ok ? '✓' : ''); st.setAttribute('aria-hidden', 'true');
    var tx = el('span', 'ob-tx'); tx.appendChild(el('b', null, frase(g)));
    var sub = el('small', null, g.ok ? 'Completato' + (g.d ? ' il ' + dataIt(g.d) : '') : g.testo); tx.appendChild(sub);
    if (!g.ok) { var bar = el('s', 'ob-bar'), bi = el('i'); bi.style.width = Math.round(100 * Math.min(1, g.have / Math.max(1, g.need))) + '%'; bar.appendChild(bi); bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', String(g.need)); bar.setAttribute('aria-valuenow', String(g.have)); bar.setAttribute('aria-label', frase(g) + ': ' + g.testo); tx.appendChild(bar); }
    ap(hd, st, tx); hd.addEventListener('click', function () { aperto = open ? null : g.id; conferma = null; form = null; C.refresh(); }); li.appendChild(hd);
    if (open) {
      var az = el('div', 'ob-az');
      if (conferma === g.id) {
        az.appendChild(el('p', 'ob-hint', g.ok ? 'Rimuovere dall’elenco? Nessun progresso dell’app cambia.' : 'Eliminare questo obiettivo? Nessun progresso dell’app cambia.'));
        ap(az, btn(g.ok ? 'Rimuovi' : 'Elimina', 'ob-b dang', function () { salva(function (s) { return { ok: O.elimina(s, g.id, Date.now()) }; }); conferma = null; aperto = null; C.refresh(); }), btn('Annulla', 'ob-b', function () { conferma = null; C.refresh(); }));
      } else {
        if (!g.ok) az.appendChild(btn('Modifica', 'ob-b', function () { form = g.id; C.refresh(); }));
        az.appendChild(btn(g.ok ? 'Rimuovi' : 'Elimina', 'ob-b', function () { conferma = g.id; C.refresh(); }));
      }
      li.appendChild(az);
      if (form === g.id) li.appendChild(modulo(C, g.id));
    }
    return li;
  }
  function disegna(body, C) {
    var st = M.load(), S = O.snapshot(M, st, C.ctx, W, null), V = O.vista(M, st, S);
    var sec = el('section', 'ob-root'); sec.setAttribute('aria-label', 'I miei obiettivi'); sec.id = 'obRoot';
    var hd = el('div', 'ob-hd'), ht = el('div', 'ob-ht'); ht.appendChild(el('h3', null, 'I miei obiettivi')); ht.appendChild(el('p', null, 'Scegli tu cosa inseguire. Nessun XP, nessuna scadenza.'));
    var ch = el('span', 'ob-chip', V.attivi + '/' + V.max + ' attivi'); ch.setAttribute('aria-label', V.attivi + ' obiettivi attivi su ' + V.max);
    ap(hd, ht, ch); sec.appendChild(hd);
    if (!V.lista.length && form !== 'nuovo') sec.appendChild(el('p', 'ob-empty', 'Nessun obiettivo. Creane fino a 3: una saga da finire, qualche titolo, un dossier da esplorare…'));
    var ul = el('ul', 'ob-l'); V.lista.forEach(function (g) { ul.appendChild(riga(C, g)); }); if (V.lista.length) sec.appendChild(ul);
    if (form === 'nuovo') sec.appendChild(modulo(C, null));
    else { var b = btn('+ Nuovo obiettivo', 'ob-b add', function () { form = 'nuovo'; msg = ''; aperto = null; C.refresh(); }); if (V.pieno) { b.disabled = true; b.setAttribute('aria-disabled', 'true'); b.textContent = 'Hai 3 obiettivi attivi'; } sec.appendChild(b); }
    body.appendChild(sec);
  }
  W.tvaObUI = { disegna: disegna, frase: frase, editing: function () { return form !== null; } };
})(window);
