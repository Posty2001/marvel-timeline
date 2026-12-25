/* Secret Wars Draft — G1.10: pannello «Ritratti» (stato, import multiplo, ritaglio, ponte Atlante). Usa solo textContent. */
(function () {
  'use strict';
  const D = document, TP = window.TvaPortraits;
  const h = (t, c, x) => { const n = D.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (c, x, f) => { const b = h('button', c, x); b.type = 'button'; if (f) b.onclick = f; return b; };
  const clear = (n) => { while (n.firstChild) n.removeChild(n.firstChild); };

  function open(o) {
    o = o || {}; const roster = o.roster || [], byId = {}; roster.forEach((r) => { byId[r.id] = r; });
    const pilot = o.pilot || []; let filter = o.focus ? 'tutti' : (o.filter || 'mancanti'), Q = [], list = null, busy = false, rep = null;
    const ov = h('div', 'ov pt'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Ritratti dei combattenti');
    const sh = h('div', 'sheet ptsheet'); ov.append(sh); ov.onclick = (e) => { if (e.target === ov) close(); };
    const onKey = (e) => { if (e.key === 'Escape') close(); }; D.addEventListener('keydown', onKey);
    function close() { D.removeEventListener('keydown', onKey); Q.forEach((q) => { q.im && q.im.close && q.im.close(); }); ov.remove(); if (o.onclose) o.onclose(); }

    const head = h('div', 'pthd'), sum = h('p', 'ptsum'), bar = h('div', 'ptbar'), barI = h('i'), nt = h('p', 'note'), act = h('div', 'chips ptact'), rev = h('div', 'ptrev'), chips = h('div', 'chips ptflt'), grid = h('div', 'ptgrid'), msg = h('p', 'note ptmsg'); msg.setAttribute('role', 'status'); msg.setAttribute('aria-live', 'polite');
    bar.append(barI); const x = btn('btn sec ptx', 'Chiudi', close); x.setAttribute('aria-label', 'Chiudi pannello ritratti'); head.append(h('h3', null, 'Ritratti dei combattenti'), x);
    sh.append(head, sum, bar, nt, act, msg, rev, chips, grid);

    function fileInput(multi, accept, cb) { const i = h('input'); i.type = 'file'; if (multi) i.multiple = true; i.accept = accept; i.className = 'ptfile'; i.onchange = () => { const f = Array.from(i.files || []); i.value = ''; cb(f); }; return i; }
    const imgIn = fileInput(true, 'image/*', (f) => addFiles(f)), lstIn = fileInput(false, '.csv,.json,.txt,text/csv,application/json', (f) => { if (f[0]) f[0].text().then((t) => { list = TP.parseList(t); say(list.length ? 'Elenco letto: ' + list.length + ' righe. Ora scegli le immagini.' : 'Elenco non riconosciuto (servono almeno le colonne id e file).'); }); });
    const one = fileInput(false, 'image/*', (f) => { if (f[0]) addFiles(f, one.__id); });
    const bi = btn('btn', 'Importa immagini…', () => imgIn.click()), bl = btn('btn sec', 'Elenco CSV/JSON…', () => lstIn.click()), bm = btn('chip', 'Modello da compilare (CSV)', modello);
    act.append(bi, bl, bm, imgIn, lstIn, one);
    function say(t) { msg.textContent = t || ''; }

    function modello() {
      const rows = [['id', 'nome', 'file', 'autore_o_fonte', 'licenza_o_permesso', 'autorizzata']].concat(roster.map((r) => [r.id, r.name, r.id + '.jpg', '', '', '']));
      const b = new Blob(['\uFEFF' + rows.map((r) => r.join(';')).join('\r\n')], { type: 'text/csv' }), a = h('a'); a.href = URL.createObjectURL(b); a.download = 'ritratti_modello.csv'; D.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }

    /* ---------- riepilogo + griglia ---------- */
    function paint() {
      const c = TP.counts(roster.map((r) => r.id)), st = TP.status();
      sum.textContent = 'Ritratti reali ' + c.reali + ' su ' + c.tot + ' · propri ' + c.propri + ' · dall’Atlante ' + c.atlante + ' · mancanti (manichino) ' + c.mancanti;
      barI.style.width = (100 * c.reali / Math.max(1, c.tot)) + '%';
      nt.textContent = 'Le immagini restano solo in questo dispositivo (archivio privato): non entrano in backup, sincronizzazione, pacchetto né repository. Atlante: ' + st.atlante + '.' + (st.memoria ? ' Archivio del browser non disponibile: i ritratti durano solo fino alla chiusura della pagina.' : '');
      clear(chips); [['mancanti', 'Mancanti'], ['pilota', 'Pilota (12)'], ['tutti', 'Tutti'], ['atlante', 'Ponte Atlante'], ['varianti', 'Varianti']].forEach(([v, t]) => { const b = btn('chip', t, () => { filter = v; paint(); }); b.setAttribute('aria-pressed', String(filter === v)); chips.append(b); });
      clear(grid);
      roster.filter((r) => { const i = TP.info(r.id); return filter === 'tutti' || (filter === 'mancanti' && !TP.has(r.id)) || (filter === 'pilota' && pilot.indexOf(r.id) >= 0) || (filter === 'atlante' && i.ponte !== 'no' && i.atlante_id) || (filter === 'varianti' && i.variante); }).forEach((r) => grid.append(slot(r)));
      if (!grid.firstChild) grid.append(h('p', 'note', filter === 'mancanti' ? 'Nessun ritratto mancante.' : 'Nessun combattente in questo elenco.'));
      if (o.focus) { const t = grid.querySelector('[data-id="' + o.focus + '"]'); if (t) { t.classList.add('foc'); t.scrollIntoView({ block: 'center' }); } o.focus = null; }
    }
    function slot(r) {
      const i = TP.info(r.id), has = !!i.sorgente, d = h('div', 'pts' + (has ? '' : ' miss')); d.dataset.id = r.id;
      const im = h('img'); im.alt = ''; im.width = 60; im.height = 80; im.loading = 'lazy'; im.src = TP.url(r.id) || o.fallback(r.id);
      const t = h('div', 'ptt'); t.append(h('b', null, r.name));
      t.append(h('span', 'tag ' + (has ? 'ok' : 'no'), has ? (i.sorgente === 'propria' ? 'Propria' : 'Dall’Atlante') : 'MANCANTE'));
      const sub = (i.variante ? 'Variante/forma: ritratto proprio obbligatorio' : i.ritratto_id ? (i.ponte === 'auto' ? 'Ritratto dall’Atlante: ' + i.ritratto_id : 'Ritratto dall’Atlante (da confermare): ' + i.ritratto_id) : 'Nessun ritratto assegnabile dall’Atlante') + (i.dossier_id ? ' · Dossier: ' + (i.dossier_nome || i.dossier_id) : '');
      t.append(h('small', null, sub + (i.credit ? ' · ' + i.credit : '')));
      const a = h('div', 'ptb');
      a.append(btn('chip', has && i.sorgente === 'propria' ? 'Sostituisci' : 'Carica', () => { one.__id = r.id; one.click(); }));
      if (i.sorgente === 'propria') { const rm = btn('chip', 'Rimuovi', () => { if (rm.dataset.c) { TP.remove(r.id).then(() => { say('Ritratto rimosso: torna il manichino.'); paint(); }); } else { rm.dataset.c = '1'; rm.textContent = 'Conferma rimozione'; setTimeout(() => { delete rm.dataset.c; rm.textContent = 'Rimuovi'; }, 4000); } }); a.append(rm); }
      if (i.ponte === 'conferma' && !i.variante && TP.atlasAvailable(r.id)) a.append(btn('chip', i.adottato ? 'Non usare quello dell’Atlante' : 'Usa il ritratto dell’Atlante', () => { TP.adopt(r.id, !i.adottato); paint(); }));
      d.append(im, t, a); return d;
    }

    /* ---------- importazione: bozza, anteprima, controllo ---------- */
    function addFiles(files, forId) {
      if (!files.length) return; if (files.length > TP.MAX_BATCH) { say('Troppi file in una volta (max ' + TP.MAX_BATCH + ').'); files = files.slice(0, TP.MAX_BATCH); }
      const L = {}; (list || []).forEach((x) => { if (x.file) L[TP.slug(x.file)] = x; });
      files.forEach((f) => {
        const ls = L[TP.slug(f.name)] || null, id = forId || (ls && byId[ls.id] ? ls.id : TP.matchFile(f.name, roster));
        const q = { f, id, ls, crop: null, im: null, replace: false, err: null, prev: h('canvas', 'ptprev') };
        q.prev.width = 72; q.prev.height = 96; Q.push(q);
        if (!/^image\//.test(f.type || '')) { q.err = 'Non è un’immagine'; return; }
        TP.decode(f).then((im) => { q.im = im; q.crop = TP.defaultCrop(im); redraw(q); }, () => { q.err = 'Immagine non leggibile'; paintRev(); });
      });
      rep = null; paintRev();
    }
    function redraw(q) { if (!q.im) return; try { const cv = TP.render(q.im, q.crop, { w: 72, h: 96 }), c = q.prev.getContext('2d'); c.clearRect(0, 0, 72, 96); c.drawImage(cv, 0, 0); } catch (e) { q.err = 'Anteprima non riuscita'; } }
    let auth, cred;
    function paintRev() {
      clear(rev); if (!Q.length && !rep) return;
      if (rep) { const p = h('div', 'panel ptrep'); p.append(h('b', null, 'Importazione terminata'), h('p', null, 'Salvati ' + rep.ok + ' · non sovrascritti ' + rep.skip + ' · errori ' + rep.err.length)); rep.err.forEach((e) => p.append(h('small', 'err', e))); p.append(btn('chip', 'Ok', () => { rep = null; paintRev(); })); rev.append(p); return; }
      const p = h('div', 'panel'); p.append(h('b', null, 'Da importare (' + Q.length + ')'), h('p', 'note', 'Controlla l’abbinamento. Ogni ritratto viene portato a 3:4 (480×640), con livelli, luminosità e vignettatura uniformi. I ritratti già salvati non vengono sovrascritti senza la tua scelta.'));
      const used = {}; Q.forEach((q) => { if (q.id) used[q.id] = (used[q.id] || 0) + 1; });
      Q.forEach((q) => {
        const row = h('div', 'ptq' + (q.err ? ' bad' : '')); const sel = h('select'); sel.setAttribute('aria-label', 'Combattente per ' + q.f.name);
        const o0 = h('option', null, '— non assegnare —'); o0.value = ''; sel.append(o0);
        roster.forEach((r) => { const op = h('option', null, r.name + (TP.info(r.id).sorgente === 'propria' ? ' (ha già un ritratto)' : '')); op.value = r.id; sel.append(op); }); sel.value = q.id || '';
        sel.onchange = () => { q.id = sel.value || null; q.replace = false; paintRev(); };
        const mid = h('div', 'ptm'); mid.append(h('b', null, q.f.name), sel);
        if (q.id && used[q.id] > 1) mid.append(h('small', 'err', 'Più file per lo stesso combattente: ne verrà salvato uno solo (il primo).'));
        if (q.ls && !TP.yes(q.ls.autorizzata)) mid.append(h('small', 'err', 'L’elenco non la dichiara autorizzata: non verrà importata.'));
        if (q.err) mid.append(h('small', 'err', q.err));
        if (q.id && TP.info(q.id).sorgente === 'propria') { const l = h('label', 'ptrp'), c = h('input'); c.type = 'checkbox'; c.checked = q.replace; c.onchange = () => { q.replace = c.checked; }; l.append(c, h('span', null, ' Sostituisci il ritratto salvato')); mid.append(l); }
        const sl = h('div', 'ptsl'); [['z', 'Zoom', 1, 3, 0.01], ['cx', 'Orizz.', 0, 1, 0.01], ['cy', 'Vert.', 0, 1, 0.01]].forEach(([k, lab, mn, mx, st]) => { const l = h('label', null, lab), r = h('input'); r.type = 'range'; r.min = mn; r.max = mx; r.step = st; r.value = q.crop ? q.crop[k] : 0.5; r.disabled = !q.im; r.oninput = () => { q.crop[k] = parseFloat(r.value); redraw(q); }; l.append(r); sl.append(l); });
        row.append(q.prev, mid, sl, btn('chip', 'Togli', () => { Q.splice(Q.indexOf(q), 1); paintRev(); })); p.append(row);
      });
      const fb = h('div', 'ptfm'); cred = h('input'); cred.type = 'text'; cred.maxLength = 160; cred.placeholder = 'Autore / fonte / permesso (facoltativo, es. «illustrazione commissionata, uso personale»)'; cred.setAttribute('aria-label', 'Autore, fonte o permesso');
      const lb = h('label', 'ptauth'); auth = h('input'); auth.type = 'checkbox'; auth.onchange = upd; lb.append(auth, h('span', null, ' Dichiaro che queste immagini sono autorizzate per questo uso e le conservo solo in questo dispositivo.'));
      const go = btn('btn', 'Salva ritratti', save); go.id = 'ptsave'; fb.append(cred, lb, go, btn('btn sec', 'Annulla', () => { Q = []; paintRev(); })); p.append(fb); rev.append(p); upd();
      function upd() { const n = Q.filter(ok).length; go.disabled = busy || !auth.checked || n === 0; go.textContent = 'Salva ' + n + ' ritratt' + (n === 1 ? 'o' : 'i'); }
    }
    const ok = (q) => q.id && q.im && !q.err && (!q.ls || TP.yes(q.ls.autorizzata));
    function save() {
      if (busy || !auth.checked) return; busy = true; const credit = cred.value.trim(), seen = {}, todo = Q.filter(ok).filter((q) => { if (seen[q.id]) return false; seen[q.id] = 1; return true; }), r = { ok: 0, skip: 0, err: [] };
      const go = D.getElementById('ptsave'); if (go) go.disabled = true;
      (function next(i) {
        if (i >= todo.length) { busy = false; Q = []; rep = r; say(''); paint(); paintRev(); return; }
        const q = todo[i]; say('Salvo ' + (i + 1) + ' di ' + todo.length + '…');
        const had = TP.info(q.id).sorgente === 'propria';
        if (had && !q.replace) { r.skip++; return next(i + 1); }
        TP.normalize(q.f, q.crop).then((n) => TP.put(q.id, n.blob, { credit: (q.ls && (q.ls.autore_o_fonte || '')) ? q.ls.autore_o_fonte + (q.ls.licenza_o_permesso ? ' · ' + q.ls.licenza_o_permesso : '') : credit, fonte: 'import', orig: q.f.name, replace: q.replace })).then(() => { r.ok++; next(i + 1); }, (e) => { r.err.push(q.f.name + ': ' + (e && e.message || 'errore')); next(i + 1); });
      })(0);
    }
    D.body.append(ov); TP.ready.then(paint); x.focus({ preventScroll: true });
    return { close };
  }
  window.TvaPortraitsUI = { open };
})();
