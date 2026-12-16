/* TVA Archives — Tessera: scheda «Combinazioni» dell'Atelier (C1c, 16/12/2026). Fino a 12 combinazioni salvate della composizione estetica.
   Anteprima = riempie la BOZZA dell'Atelier (mai equipaggia, mai salva; i valori bloccati restano quelli attuali); Applica = scrittura unica tramite tvaT2Svc. Testi sempre via textContent. */
(function (W) {
  'use strict';
  var C = W.tvaT2Comp, S = W.tvaT2Svc, last = null;
  /* Stile della scheda (iniettato qui: tessera2.css resta identico alla baseline congelata, guardia T0 G4) */
  var CSS = [
    '/* ===== C2 Atelier: livelli indipendenti, carte combinazione, contatore (16/12/2026, additivo; solo token esistenti) ===== */',
    '.t2-layers { border: 1px solid var(--t2-line); background: var(--t2-pan); border-radius: var(--t2-r, 14px); padding: .7rem .8rem; margin: .4rem 0 .9rem; }',
    '.t2-ly-list { list-style: none; margin: .4rem 0 0; padding: 0; display: grid; gap: 2px; grid-template-columns: 1fr; }',
    '.t2-ly { display: grid; grid-template-columns: 5.6rem minmax(0, 1fr) auto; gap: .5rem; align-items: center; min-height: 44px; border-top: 1px solid var(--t2-line); }',
    '.t2-ly:first-child { border-top: 0; }',
    '.t2-ly-n { font-size: .78rem; color: var(--t2-dim); }',
    '.t2-ly-v { font-size: .86rem; color: var(--t2-fg); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }',
    '.t2-ly-b { min-height: 44px; min-width: 44px; padding: 0 .7rem; }',
    '.t2-count { margin-left: .5rem; font-size: .72rem; padding: .08rem .5rem; border: 1px solid var(--t2-line); border-radius: 99px; color: var(--t2-gold); font-weight: 600; letter-spacing: .02em; }',
    '.t2-combos { grid-template-columns: 1fr; }',
    '.t2-combo { position: relative; border: 1px solid var(--t2-line); background: var(--t2-pan); border-radius: var(--t2-r, 14px); padding: .7rem .8rem; display: grid; gap: .35rem; }',
    '.t2-combo.on { border-color: var(--t2-gold); }',
    '.t2-dots { display: inline-flex; gap: 4px; }',
    '.t2-dots i { width: 9px; height: 9px; border-radius: 50%; border: 1px solid var(--t2-line); background: transparent; display: inline-block; }',
    '.t2-dots i.on { background: var(--t2-gold); border-color: var(--t2-gold); }',
    '.t2-badge-on { position: absolute; top: .6rem; right: .7rem; font-size: .7rem; color: var(--t2-gold); border: 1px solid var(--t2-gold); border-radius: 99px; padding: 0 .5rem; }',
    '.t2-combo .t2-in { min-height: 40px; }',
    '@media (min-width: 768px) and (min-height: 600px) { .t2-combos { grid-template-columns: repeat(2, minmax(0, 1fr)); } .t2-ly-list { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 1.2rem; } .t2-ly:nth-child(2) { border-top: 0; } }',
    '@media (min-width: 1180px) and (min-height: 600px) { .t2-combos { grid-template-columns: 1fr; } .t2-ly-list { grid-template-columns: 1fr; } }'
  ].join('\n');
  function ensureCss() { if (document.getElementById('t2-c2-css')) return; var st = document.createElement('style'); st.id = 't2-c2-css'; st.textContent = CSS; document.head.appendChild(st); }
   /* last: livelli prima dell'ultima applicazione (solo in memoria: «Ripristina») */
  function summary(L) {
    var p = [];
    if (L.sfondo && (L.sfondo.a || L.sfondo.b)) p.push('sfondo ' + (L.sfondo.a || L.sfondo.b));
    if (L.cornice && (L.cornice.r || L.cornice.f)) p.push('cornice ' + (L.cornice.r || L.cornice.f));
    if (L.titolo && L.titolo.modo === 'personale' && L.titolo.testo) p.push('titolo «' + L.titolo.testo + '»'); else if (L.titolo && L.titolo.r) p.push('titolo ' + L.titolo.r);
    if (L.effetti && (L.effetti.r || L.effetti.x)) p.push('effetto ' + (L.effetti.r || L.effetti.x));
    if (L.emblema && L.emblema.emx !== null && L.emblema.emx !== undefined) p.push('emblema ' + L.emblema.emx);
    return p.join(' · ') || 'composizione predefinita';
  }
  /* Livelli indipendenti (rev.3): ogni livello della composizione con il suo valore e il salto alla scheda che lo modifica. Sola lettura della composizione salvata. */
  var LV = [['sfondo', 'Sfondo', 'sfondo'], ['cornice', 'Cornice', 'cornice'], ['colori', 'Colori', 'tema'], ['titolo', 'Titolo', 'titolo'], ['emblema', 'Emblema', 'stile'], ['effetti', 'Effetti', 'effetto'], ['animazioni', 'Animazioni', 'sfondo'], ['vetrina', 'Vetrina', 'stile']];
  function nice(t) { t = String(t || '').replace(/^(titolo|cornice|sfondo|effetto|tema)-/, '').replace(/[-_]+/g, ' ').trim(); return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
  function lvText(L, k) {
    var r = lvRaw(L, k); return /^Predefinit|^Nessun|^Automatic|^Ufficiale|^Personalizzat|slot$|^«/.test(r) ? r : nice(r);
  }
  function lvRaw(L, k) {
    var v = L && L[k]; if (!v) return 'Predefinito';
    if (k === 'sfondo') return v.a || v.b || 'Predefinito'; if (k === 'cornice') return v.r || v.f || 'Predefinita';
    if (k === 'titolo') return v.modo === 'personale' && v.testo ? '«' + v.testo + '»' : (v.r || 'Ufficiale');
    if (k === 'effetti') return v.r || v.x || 'Nessuno'; if (k === 'emblema') return v.emx !== null && v.emx !== undefined ? String(v.emx) : 'Predefinito';
    if (k === 'animazioni') return v.m || v.a || 'Automatiche'; if (k === 'colori') return v.t || v.r || (v.p ? 'Personalizzati' : 'Predefiniti'); if (k === 'vetrina') return Array.isArray(v.s) ? (v.s.filter(Boolean).length + '/6 slot') : 'Predefinita';
    return 'Predefinito';
  }
  function dots(L) { var d = document.createElement('span'); d.className = 't2-dots'; d.setAttribute('aria-hidden', 'true'); LV.forEach(function (l) { var i = document.createElement('i'); var v = L && L[l[0]]; i.className = v && lvText(L, l[0]) !== 'Predefinito' && lvText(L, l[0]) !== 'Predefinita' ? 'on' : ''; d.appendChild(i); }); return d; }
  function layersPanel(body, x, comp) {
    var el = x.el, box = el('section', 't2-layers'); box.setAttribute('aria-label', 'Livelli della composizione');
    box.appendChild(el('h4', 't2-h4 t2-h4n', 'Livelli attivi'));
    var ul = el('ul', 't2-ly-list'); LV.forEach(function (l) {
      var li = el('li', 't2-ly'), t = el('span', 't2-ly-n', l[1]), v = el('span', 't2-ly-v', lvText(comp.layers, l[0]));
      var b = x.button('Modifica', 't2-ghost t2-ly-b', function () { if (x.go) x.go(l[2]); }); b.setAttribute('aria-label', 'Modifica ' + l[1].toLowerCase());
      li.appendChild(t); li.appendChild(v); li.appendChild(b); ul.appendChild(li); });
    box.appendChild(ul); body.appendChild(box);
  }
  function render(body, x) {
    ensureCss();
    if (!C || !S) { body.appendChild(x.el('p', 't2-dim', 'Il servizio delle combinazioni non è ancora pronto: riprova tra un istante.')); return; }
    S.reconcile(); var comp = S.load(), el = x.el;
    layersPanel(body, x, comp);
    var hh = el('h4', 't2-h4 t2-h4n', 'Combinazioni salvate'); var cn = el('span', 't2-count', comp.combos.length + '/' + C.MAX_COMBOS); cn.setAttribute('aria-label', comp.combos.length + ' combinazioni su ' + C.MAX_COMBOS); hh.appendChild(cn); body.appendChild(hh);
    body.appendChild(el('p', 't2-dim t2-note', 'Una combinazione conserva sfondo, cornice, colori, titolo, emblema, effetti, animazioni e vetrina. L’anteprima non salva nulla; gli elementi non ancora sbloccati non vengono mai applicati.'));
    var row = el('div', 't2-row'), nm = el('input', 't2-in'); nm.type = 'text'; nm.maxLength = 60; nm.placeholder = 'Nome (facoltativo)'; nm.setAttribute('aria-label', 'Nome della combinazione');
    var sv = x.button('Salva composizione attuale', 't2-primary', function () { var r = S.saveCombo(nm.value); if (!r.ok) { x.toast('Hai già ' + C.MAX_COMBOS + ' combinazioni: eliminane una per salvarne un’altra.'); return; } x.toast('Combinazione salvata'); x.rerender(); });
    if (comp.combos.length >= C.MAX_COMBOS) { sv.disabled = true; sv.setAttribute('aria-disabled', 'true'); }
    row.appendChild(nm); row.appendChild(sv); body.appendChild(row);
    if (last) body.appendChild(x.button('Ripristina com’era prima dell’ultima applicazione', 't2-ghost', function () { var L = last; last = null; var r = S.apply(L); x.toast(r.ok ? 'Ripristinato' : 'Ripristino non riuscito'); x.reload(); }));
    if (!comp.combos.length) { body.appendChild(el('p', 't2-dim', 'Nessuna combinazione salvata: personalizza la Tessera e salvala qui per ritrovarla.')); return; }
    var list = el('ul', 't2-combos'); list.style.cssText = 'list-style:none;padding:0;margin:8px 0;display:grid;gap:10px';
    comp.combos.forEach(function (c) {
      var act = W.tvaT2Comp.hash(c.layers) === W.tvaT2Comp.hash(comp.layers), li = el('li', 't2-combo' + (act ? ' on' : '')), t = el('strong', '', c.nome); li.appendChild(dots(c.layers)); li.appendChild(t); if (act) li.appendChild(el('span', 't2-badge-on', 'Attiva')); li.appendChild(el('small', 't2-dim', summary(c.layers)));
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
