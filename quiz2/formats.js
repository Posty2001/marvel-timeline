/* TVA Quiz 2.0 · Q3 — formati e tipologie. Puro (nessun DOM, nessuna rete), UMD: window.tvaQuizFormats oppure module.exports.
   Produce ISTANZE nel formato del motore (quiz/index.html) SOLO da dati esistenti (catalogo Q2 congelato, catalogo Timeline, profili Q2). Nessun contenuto inventato:
   • vero/falso  ← ogni domanda a scelta multipla del catalogo Q2 (risposta corretta oppure un distrattore reale), stesso `tag` della sorgente (nessun doppio conteggio dei concetti);
   • ordinamento ← catalogo Timeline, CRITERIO ESPLICITO nel testo: «ordine della Timeline TVA (N°)» oppure «data di uscita»; la cronologia narrativa interna NON è disponibile (nessun dato) → disattivata con motivo;
   • associazione (opera ↔ universo) e intruso (titolo che non appartiene all'universo) ← campo `u` del catalogo Timeline;
   • indizi progressivi ← profili Q2 (557) come tipo `who` del motore;
   • risposte multiple corrette → DISATTIVATO: ogni domanda Q2 ha una sola risposta corretta documentata, non se ne inventano altre.
   Cinque tipologie tematiche = filtri sulla classificazione editoriale `st`/`q2.dim` del catalogo (dichiarata editoriale), la disponibilità NON ha soglie fisse: dipende dalla capienza effettiva (concetti distinti ammessi dai filtri correnti, vedi engine2.capacity). */
(function (root) {
  'use strict';
  function fnv(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('00000000' + h.toString(16)).slice(-8); }
  function seedOf(s) { return parseInt(fnv(String(s)), 16) >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(r, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var SRC = [{ n: 'Catalogo TVA Archives', u: 'app://catalogo' }];

  /* ---------- vero/falso da una domanda a scelta multipla del catalogo (formato banca: opts[0] = corretta) ---------- */
  function deriveTF(b) {
    if (!b || b.t !== 'mc' || !Array.isArray(b.opts) || b.opts.length !== 4 || typeof b.q !== 'string') return null;
    var h = seedOf('Q3TF|' + b.id), truth = (h & 1) === 0, r = rng(h), wrong = b.opts.slice(1), pick = truth ? b.opts[0] : wrong[Math.floor(r() * wrong.length)];
    var q = 'Vero o falso? Alla domanda «' + b.q + '» la risposta è «' + pick + '».'; if (q.length > 600) return null;
    var ex = (b.ex || '') + ' La risposta corretta è «' + b.opts[0] + '».'; if (ex.length > 1000) ex = ex.slice(0, 997) + '…';
    return { id: 'Q3TF-' + b.id, ver: 1, cat: b.cat, diff: Math.max(1, Math.min(4, b.diff)), t: 'tf', q: q, ans: truth, ex: ex, src: b.src || [], v: b.v, canon: b.canon !== false, tag: b.tag || b.id, web: !!b.web, vs: b.vs || 'indicata', rev: 'nessuna', cont: '', spoil: b.spoil | 0, tp: b.tp || 'X', st: b.st || '', lk: b.q2 && b.q2.N ? [String(b.q2.N)] : null, q3: 'tf' };
  }

  /* ---------- da catalogo Timeline ---------- */
  function usable(cat, today) {   /* solo titoli già usciti (stessa regola del motore: data se nota, altrimenti anno) */
    var names = {}, cy = parseInt(String(today || '9999').slice(0, 4), 10); cat.titles.forEach(function (t) { names[t.n] = (names[t.n] || 0) + 1; });
    return cat.titles.filter(function (t) { return t.y && t.r !== 'variante' && names[t.n] === 1 && t.u && (t.d ? (!today || t.d <= today) : parseInt(t.y, 10) <= cy); }); }
  function uniLabel(cat, u) { return (cat.universes && cat.universes[u]) || u; }
  function mk(id, cat, diff, t, extra, ids, exTxt) {
    var o = { id: id, ver: 1, cat: cat, diff: diff, t: t, ex: exTxt, src: SRC, v: 'catalogo', canon: true, tag: id, web: false, vs: 'catalogo', rev: 'nessuna', cont: '', spoil: 0, tp: 'X', st: 'catalogo-timeline', lk: ids.slice(), q3: t };
    for (var k in extra) o[k] = extra[k]; return o;
  }
  function catOfSet(ts) { var c = ts[0].c; for (var i = 1; i < ts.length; i++) if (ts[i].c !== c) return 'multiverso'; return c; }
  function buildOrd(cat, crit, count, today) {
    var ts = usable(cat, today), out = [], seen = {};
    if (crit === 'uscita') ts = ts.filter(function (t) { return t.d; });
    var r = rng(seedOf('Q3ORD|' + crit)), guard = 0;
    while (out.length < count && guard++ < count * 40) {
      var pick = shuffle(r, ts).slice(0, 4), key = pick.map(function (t) { return t.id; }).sort().join('|');
      if (seen[key]) continue;
      var vals = pick.map(function (t) { return crit === 'uscita' ? t.d : t.id; }); if (new Set(vals).size !== 4) continue;
      seen[key] = 1;
      var sorted = pick.slice().sort(function (a, b) { return crit === 'uscita' ? (a.d < b.d ? -1 : 1) : (a.id < b.id ? -1 : 1); }), items = shuffle(r, sorted.map(function (t) { return t.n; }));
      var q = crit === 'uscita' ? 'Ordina questi titoli dal più vecchio al più recente secondo la DATA DI USCITA (criterio: uscita, non ordine Timeline).' : 'Ordina questi titoli secondo l’ORDINE DELLA TIMELINE TVA (N°, dal primo all’ultimo): non per data di uscita.';
      var ex = (crit === 'uscita' ? 'Data di uscita: ' + sorted.map(function (t) { return t.n + ' (' + t.d + ')'; }).join(' → ') : 'Ordine Timeline TVA: ' + sorted.map(function (t) { return 'N° ' + t.id + ' ' + t.n; }).join(' → ')) + '.';
      out.push(mk('Q3-ORD-' + (crit === 'uscita' ? 'U' : 'T') + '-' + fnv(key), catOfSet(pick), crit === 'uscita' ? 2 : 3, 'ord', { q: q, items: items, key: sorted.map(function (t) { return items.indexOf(t.n); }), crit: crit }, pick.map(function (t) { return t.id; }), ex));
    }
    return out;
  }
  function buildMatch(cat, count, today) {
    var ts = usable(cat, today), out = [], seen = {}, r = rng(seedOf('Q3MATCH')), guard = 0;
    while (out.length < count && guard++ < count * 60) {
      var pick = shuffle(r, ts), chosen = [], us = {};
      pick.forEach(function (t) { if (chosen.length < 4 && !us[t.u]) { us[t.u] = 1; chosen.push(t); } });
      if (chosen.length < 4) break; var key = chosen.map(function (t) { return t.id; }).sort().join('|'); if (seen[key]) continue; seen[key] = 1;
      var right = shuffle(r, chosen.map(function (t) { return uniLabel(cat, t.u); }));
      if (new Set(right).size !== 4) continue;
      out.push(mk('Q3-MAT-' + fnv(key), 'multiverso', 3, 'match', { q: 'Associa ogni titolo al suo universo.', left: chosen.map(function (t) { return t.n; }), right: right, key: chosen.map(function (t) { return right.indexOf(uniLabel(cat, t.u)); }) }, chosen.map(function (t) { return t.id; }), chosen.map(function (t) { return t.n + ' → ' + uniLabel(cat, t.u); }).join('; ') + '.'));
    }
    return out;
  }
  function buildOdd(cat, count, today) {
    var ts = usable(cat, today), by = {}; ts.forEach(function (t) { (by[t.u] = by[t.u] || []).push(t); });
    var us = Object.keys(by).filter(function (u) { return by[u].length >= 3; }), out = [], seen = {}, r = rng(seedOf('Q3ODD')), guard = 0;
    while (out.length < count && us.length && guard++ < count * 60) {
      var u = us[Math.floor(r() * us.length)], three = shuffle(r, by[u]).slice(0, 3), others = ts.filter(function (t) { return t.u !== u; }); if (!others.length) continue;
      var odd = others[Math.floor(r() * others.length)], key = three.map(function (t) { return t.id; }).sort().join('|') + '#' + odd.id; if (seen[key]) continue; seen[key] = 1;
      var all = shuffle(r, three.concat([odd])), names = all.map(function (t) { return t.n; }); if (new Set(names).size !== 4) continue;
      out.push(mk('Q3-ODD-' + fnv(key), 'multiverso', 2, 'odd', { q: 'Quale di questi titoli NON appartiene all’universo «' + uniLabel(cat, u) + '»?', opts: names, ans: all.indexOf(odd) }, all.map(function (t) { return t.id; }), '«' + odd.n + '» appartiene a «' + uniLabel(cat, odd.u) + '»; gli altri tre a «' + uniLabel(cat, u) + '».'));
    }
    return out;
  }

  /* ---------- indizi progressivi da un profilo Q2 ---------- */
  var G2CAT = { MCU: 'mcu', SER: 'mcu', SPI: 'spider', XMN: 'xmen', ANI: 'animazione', ALT: 'nonmcu', FUM: 'fumetti' };
  function deriveWho(p) {
    if (!p || !Array.isArray(p.opts) || p.opts.length !== 4 || !Array.isArray(p.clues) || p.clues.length < 2 || p.clues.length > 5) return null;
    var r = rng(seedOf('Q3WHO|' + p.id)), opts = shuffle(r, p.opts), ans = opts.indexOf(p.name); if (ans < 0) return null;
    return { id: 'Q3W-' + p.id, ver: 1, cat: G2CAT[p.g] || 'multiverso', diff: Math.max(1, Math.min(4, p.d | 0 || 2)), t: 'who', q: 'Di chi (o di che cosa) si parla?', opts: opts, ans: ans, clues: p.clues.slice(), ex: 'Soluzione: ' + p.name + '. Indizi dal catalogo Q2 (verifica: ' + (p.vf || 'indicata') + ').', src: SRC, v: 'pubblica', canon: true, tag: 'q2p-' + p.id, web: false, vs: p.vf || 'indicata', rev: 'nessuna', cont: '', spoil: 0, tp: 'P', st: 'profili-indizi', lk: null, q3: 'who' };
  }

  /* ---------- tipologie tematiche (classificazione editoriale) ---------- */
  var RE_UNI = /universo|terra-|multiverso|dimensione|realtà|earth/i, RE_VAR = /variante|versione|spider-(man|woman|ham|punk|noir|society|people|verse)|sostituisce|ruolo di|riprende il ruolo|interpreta/i;
  var TIPI = [
    { id: 'citazioni', label: 'Citazioni e scene', test: function (q) { return q.st === 'citazioni-scene'; } },
    { id: 'universo', label: 'Identificazione dell’universo', test: function (q) { return q.st === 'varianti-universi' && RE_UNI.test(q.q); } },
    { id: 'artefatti', label: 'Personaggi, poteri e artefatti', test: function (q) { return q.st === 'poteri-armi-artefatti'; } },
    { id: 'varianti', label: 'Varianti', test: function (q) { return q.st === 'varianti-universi' && RE_VAR.test(q.q); } },
    { id: 'eventi', label: 'Ricostruzione degli eventi', test: function (q) { return q.st === 'trama-eventi' && q.q2 && q.q2.dim === 'ev'; } }
  ];
  function tipoOf(q) { var o = []; for (var i = 0; i < TIPI.length; i++) if (TIPI[i].test(q)) o.push(TIPI[i].id); return o; }
  /* Registro di disponibilità: ogni formato dice se è attivo e, se no, PERCHÉ. `pool` = istanze del motore. */
  function status(pool, capOf) {
    var c = { mc: 0, tf: 0, ord: 0, match: 0, odd: 0, who: 0 }, tp = {}; TIPI.forEach(function (t) { tp[t.id] = 0; });
    pool.forEach(function (q) { if (c[q.t] != null) c[q.t]++; if (q.q2 || q.q3 === undefined) { var ts = tipoOf(q); ts.forEach(function (id) { tp[id]++; }); } });
    function f(id, label, n, why) { return { id: id, label: label, count: n, available: n > 0, reason: n > 0 ? '' : why }; }
    var formats = [
      f('mc', 'Scelta multipla', c.mc, 'nessuna domanda caricata'),
      f('tf', 'Vero o falso', c.tf, 'nessuna domanda derivabile'),
      f('ord', 'Ordinamento (criterio esplicito: Timeline o uscita)', c.ord, 'catalogo Timeline non disponibile'),
      f('match', 'Associazione titolo ↔ universo', c.match, 'catalogo Timeline non disponibile'),
      { id: 'multi', label: 'Risposte multiple corrette', count: 0, available: false, reason: 'ogni domanda del catalogo ha una sola risposta corretta documentata: non si inventano risposte multiple' },
      f('odd', 'Intruso', c.odd, 'catalogo Timeline non disponibile'),
      f('who', 'Indizi progressivi', c.who, 'nessun profilo caricato'),
      { id: 'narr', label: 'Ordinamento per cronologia narrativa', count: 0, available: false, reason: 'manca un dato di cronologia narrativa distinto dall’ordine Timeline: non si inventa' }
    ];
    /* capOf(tipoId) → capienza effettiva (opzionale): disponibile se si può completare almeno la partita più corta con i filtri correnti. Senza capOf: almeno una domanda classificata. */
    var tipi = TIPI.map(function (t) {
      var n = tp[t.id], c = capOf ? capOf(t.id) : null, ok = c ? !!c.ok : n > 0;
      return { id: t.id, label: t.label, count: n, concepts: c ? c.available : null, available: ok, reason: ok ? '' : (n === 0 ? 'nessuna domanda classificata in questa tipologia' : 'concetti insufficienti con i filtri correnti' + (c ? ' (' + c.available + ' < ' + c.needed + ')' : '')) };
    });
    return { formats: formats, tipi: tipi };
  }
  var api = { TIPI: TIPI, deriveTF: deriveTF, buildOrd: buildOrd, buildMatch: buildMatch, buildOdd: buildOdd, deriveWho: deriveWho, tipoOf: tipoOf, status: status, usable: usable, fnv: fnv };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.tvaQuizFormats = api;
})(typeof window !== 'undefined' ? window : this);
