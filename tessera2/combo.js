/* TVA Archives — Tessera: scheda «Combinazioni» dell'Atelier (C1c, 16/12/2026). Fino a 12 combinazioni salvate della composizione estetica.
   Anteprima = riempie la BOZZA dell'Atelier (mai equipaggia, mai salva; i valori bloccati restano quelli attuali); Applica = scrittura unica tramite tvaT2Svc. Testi sempre via textContent. */
(function (W) {
  'use strict';
  var C = W.tvaT2Comp, S = W.tvaT2Svc, last = null;   /* last: livelli prima dell'ultima applicazione (solo in memoria: «Ripristina») */
  function summary(L) {
    var p = [];
    if (L.sfondo && (L.sfondo.a || L.sfondo.b)) p.push('sfondo ' + (L.sfondo.a || L.sfondo.b));
    if (L.cornice && (L.cornice.r || L.cornice.f)) p.push('cornice ' + (L.cornice.r || L.cornice.f));
    if (L.titolo && L.titolo.modo === 'personale' && L.titolo.testo) p.push('titolo «' + L.titolo.testo + '»'); else if (L.titolo && L.titolo.r) p.push('titolo ' + L.titolo.r);
    if (L.effetti && (L.effetti.r || L.effetti.x)) p.push('effetto ' + (L.effetti.r || L.effetti.x));
    if (L.emblema && L.emblema.emx !== null && L.emblema.emx !== undefined) p.push('emblema ' + L.emblema.emx);
    return p.join(' · ') || 'composizione predefinita';
  }
  function render(body, x) {
    if (!C || !S) { body.appendChild(x.el('p', 't2-dim', 'Il servizio delle combinazioni non è ancora pronto: riprova tra un istante.')); return; }
    S.reconcile(); var comp = S.load(), el = x.el;
    body.appendChild(el('h4', 't2-h4 t2-h4n', 'Combinazioni salvate · ' + comp.combos.length + '/' + C.MAX_COMBOS));
    body.appendChild(el('p', 't2-dim t2-note', 'Una combinazione conserva sfondo, cornice, colori, titolo, emblema, effetti, animazioni e vetrina. L’anteprima non salva nulla; gli elementi non ancora sbloccati non vengono mai applicati.'));
    var row = el('div', 't2-row'), nm = el('input', 't2-in'); nm.type = 'text'; nm.maxLength = 60; nm.placeholder = 'Nome (facoltativo)'; nm.setAttribute('aria-label', 'Nome della combinazione');
    var sv = x.button('Salva composizione attuale', 't2-primary', function () { var r = S.saveCombo(nm.value); if (!r.ok) { x.toast('Hai già ' + C.MAX_COMBOS + ' combinazioni: eliminane una per salvarne un’altra.'); return; } x.toast('Combinazione salvata'); x.rerender(); });
    if (comp.combos.length >= C.MAX_COMBOS) { sv.disabled = true; sv.setAttribute('aria-disabled', 'true'); }
    row.appendChild(nm); row.appendChild(sv); body.appendChild(row);
    if (last) body.appendChild(x.button('Ripristina com’era prima dell’ultima applicazione', 't2-ghost', function () { var L = last; last = null; var r = S.apply(L); x.toast(r.ok ? 'Ripristinato' : 'Ripristino non riuscito'); x.reload(); }));
    if (!comp.combos.length) { body.appendChild(el('p', 't2-dim', 'Nessuna combinazione salvata: personalizza la Tessera e salvala qui per ritrovarla.')); return; }
    var list = el('ul', 't2-combos'); list.style.cssText = 'list-style:none;padding:0;margin:8px 0;display:grid;gap:10px';
    comp.combos.forEach(function (c) {
      var li = el('li', 't2-combo'), t = el('strong', '', c.nome); li.appendChild(t); li.appendChild(el('small', 't2-dim', summary(c.layers)));
      var acts = el('div', 't2-row');
      acts.appendChild(x.button('Anteprima', 't2-ghost', function () { x.preview(c.layers); x.toast('Anteprima sulla Tessera: nulla è stato salvato'); }));
      acts.appendChild(x.button('Applica', 't2-primary', function () { last = S.load().layers; var r = S.apply(c.layers); x.toast(r.ok ? (r.dropped.length || r.skipped.length ? 'Applicata: alcuni elementi non sbloccati sono stati lasciati come prima' : 'Combinazione applicata') : 'Applicazione non riuscita'); x.reload(); }));
      var ren = el('input', 't2-in'); ren.type = 'text'; ren.maxLength = 60; ren.value = c.nome; ren.setAttribute('aria-label', 'Rinomina ' + c.nome);
      acts.appendChild(x.button('Rinomina', 't2-ghost', function () { S.renameCombo(c.id, ren.value); x.rerender(); }));
      acts.appendChild(x.button('Elimina', 't2-ghost', function () { S.removeCombo(c.id); x.toast('Combinazione eliminata'); x.rerender(); }));
      li.appendChild(ren); li.appendChild(acts); list.appendChild(li);
    });
    body.appendChild(list);
  }
  W.tvaT2Combo = { render: render, summary: summary };
})(window);
