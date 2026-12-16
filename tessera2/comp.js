/* Tessera TVA 3.0 — Consegna C1: modello a LIVELLI INDIPENDENTI e fonte autorevole `tessera-comp-v1` (nucleo PURO, testabile in Node: nessun DOM, nessuna rete, nessun XP).
   Otto livelli: sfondo · cornice · colori · titolo · emblema · effetti · animazioni · vetrina. Le chiavi storiche (ricompense `rewards`, `tessera-style-v1`, `tessera-v2`, identità) restano PROIEZIONI
   di sola uscita scritte dal servizio (mai tre scrittori concorrenti). Migrazione non distruttiva e idempotente; ogni valore è validato; combinazioni ≤ 12. */
(function (root) {
  'use strict';
  var KEY = 'marvel-ultimate-timeline-tessera-comp-v1', MAXC = 12, LAYERS = ['sfondo', 'cornice', 'colori', 'titolo', 'emblema', 'effetti', 'animazioni', 'vetrina'];
  var ID = /^[a-z0-9][a-z0-9-]{0,47}$/, HEX = /^#[0-9a-fA-F]{6}$/;
  var STYLE_PASS = ['m', 'fi', 'tx', 'ty', 'ly', 'pr', 'dc1'];   /* chiavi dello stile senza un livello proprio: conservate lossless nel livello «colori» */

  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function sid(v) { return typeof v === 'string' && ID.test(v) ? v : null; }
  var BAD = new RegExp('[\\u0000-\\u001f\\u007f-\\u009f\\u200b-\\u200f\\u2028-\\u202e\\u2066-\\u2069\\ufeff]', 'g');
  function name(s) { if (typeof s !== 'string') return ''; s = s.replace(BAD, ' ').replace(/\s+/g, ' ').trim(); var c = Array.from(s); return c.length > 60 ? c.slice(0, 60).join('').trim() : s; }
  function vetItem(it) {
    if (!isObj(it)) return null;
    if (it.t === 'emblema') { var n = Number(String(it.id).replace(/^e/, '')); return isFinite(n) && n >= 0 && n < 65 && Math.floor(n) === n ? { t: 'emblema', id: 'e' + n } : null; }
    if ((it.t === 'badge' || it.t === 'ricompensa') && sid(it.id)) return { t: it.t, id: it.id };
    return null;
  }

  /* ---- validazione di un insieme di livelli (forma sola; la validità di sblocco la controlla il servizio con isUnlocked) ---- */
  function saneLayers(o) {
    var L = {}; o = isObj(o) ? o : {};
    var s = isObj(o.sfondo) ? o.sfondo : {}; L.sfondo = { a: sid(s.a), t: sid(s.t), b: sid(s.b) };
    var c = isObj(o.cornice) ? o.cornice : {}; L.cornice = { r: sid(c.r), f: sid(c.f) };
    var k = isObj(o.colori) ? o.colori : {}; L.colori = {};
    ['pc', 'sc', 'ac'].forEach(function (x) { if (typeof k[x] === 'string' && HEX.test(k[x])) L.colori[x] = k[x].toLowerCase(); });
    var sp = isObj(k.s) ? k.s : {}; L.colori.s = {}; STYLE_PASS.forEach(function (x) { if (sid(sp[x])) L.colori.s[x] = sp[x]; });
    if (Array.isArray(sp.dc)) { var seen = {}; L.colori.s.dc = sp.dc.filter(function (x) { if (!sid(x) || seen[x]) return false; seen[x] = 1; return true; }).slice(0, 4); }
    var t = isObj(o.titolo) ? o.titolo : {}; L.titolo = { r: sid(t.r), modo: t.modo === 'personale' ? 'personale' : 'ufficiale', testo: typeof t.testo === 'string' ? name(t.testo).slice(0, 40) : '' };
    if (L.titolo.modo === 'personale' && !L.titolo.testo) L.titolo.modo = 'ufficiale';
    var e = isObj(o.emblema) ? o.emblema : {}; L.emblema = { emx: isFinite(e.emx) ? Math.max(-1, Math.min(64, Math.floor(e.emx))) : -1, emblem: isFinite(e.emblem) ? Math.max(0, Math.floor(e.emblem)) : 0, ic: sid(e.ic) };
    var f = isObj(o.effetti) ? o.effetti : {}; L.effetti = { r: sid(f.r), x: sid(f.x), i: typeof f.i === 'number' && isFinite(f.i) ? Math.max(0, Math.min(100, Math.round(f.i))) : null };
    var a = isObj(o.animazioni) ? o.animazioni : {}; L.animazioni = { anim: a.anim === 'statico' || a.anim === 'off' ? a.anim : 'auto', rot: typeof a.rot === 'boolean' ? a.rot : null };
    var v = isObj(o.vetrina) ? o.vetrina : {}; L.vetrina = { v: Array.isArray(v.v) ? (function () { var out = [], seen2 = {}; for (var i = 0; i < 6; i++) { var it = vetItem(v.v[i]); if (it && !seen2[it.t + ':' + it.id]) { seen2[it.t + ':' + it.id] = 1; out.push(it); } else out.push(null); } return out; })() : null };
    return L;
  }
  function empty() { return { v: 1, rev: 0, ts: 0, layers: saneLayers({}), combos: [] }; }
  function sane(o) {
    var s = empty(); if (!isObj(o)) return s;
    s.rev = typeof o.rev === 'number' && isFinite(o.rev) && o.rev >= 0 ? Math.floor(o.rev) : 0;
    s.ts = typeof o.ts === 'number' && isFinite(o.ts) && o.ts > 0 ? Math.floor(o.ts) : 0;
    s.layers = saneLayers(o.layers);
    if (typeof o.lp === 'string' && /^[0-9a-f]{8}$/.test(o.lp)) s.lp = o.lp;   /* impronta dei livelli all'ultima riconciliazione con le chiavi storiche (decide chi è più recente) */
    if (typeof o.migratedFrom === 'string' && /^[0-9a-f]{8}$/.test(o.migratedFrom)) s.migratedFrom = o.migratedFrom;
    if (Array.isArray(o.combos)) { var seen = {}; o.combos.forEach(function (c) { if (s.combos.length >= MAXC || !isObj(c) || !sid(c.id) || seen[c.id]) return; seen[c.id] = 1; s.combos.push({ id: c.id, nome: name(c.nome) || 'Combinazione', layers: saneLayers(c.layers), ts: typeof c.ts === 'number' && isFinite(c.ts) ? Math.floor(c.ts) : 0 }); }); }
    return s;
  }

  /* ---- lettura/scrittura lossless da/verso le chiavi storiche ---- */
  /* src = { rwE:{titolo,cornice,tema,effetto}, style:{...style-v1}, v2:{sfondoAnim,anim,titolo:{modo,testo},vetrina}, id:{emx,emblem} } */
  function fromLegacy(src) {
    src = isObj(src) ? src : {}; var rw = isObj(src.rwE) ? src.rwE : {}, st = isObj(src.style) ? src.style : {}, v2 = isObj(src.v2) ? src.v2 : {}, id = isObj(src.id) ? src.id : {}, ti = isObj(v2.titolo) ? v2.titolo : {};
    var pass = {}; STYLE_PASS.forEach(function (x) { if (st[x] !== undefined) pass[x] = st[x]; }); if (st.dc !== undefined) pass.dc = st.dc;
    var colori = { s: pass }; ['pc', 'sc', 'ac'].forEach(function (x) { if (st[x] !== undefined) colori[x] = st[x]; });
    return saneLayers({
      sfondo: { a: v2.sfondoAnim, t: rw.tema, b: st.bg }, cornice: { r: rw.cornice, f: st.fr }, colori: colori,
      titolo: { r: rw.titolo, modo: ti.modo, testo: ti.testo }, emblema: { emx: id.emx, emblem: id.emblem, ic: st.ic },
      effetti: { r: rw.effetto, x: st.fx, i: st.fxi }, animazioni: { anim: v2.anim, rot: st.rot }, vetrina: { v: v2.vetrina }
    });
  }
  /* Proiezione: dai livelli alle chiavi storiche (valori da scrivere). `base` = stato storico corrente (per conservare i campi non governati dai livelli). */
  function toLegacy(layers, base) {
    var L = saneLayers(layers), b = isObj(base) ? base : {}, st = isObj(b.style) ? clone(b.style) : { v: 1 };
    ['bg', 'fr', 'ic', 'fx', 'fxi', 'rot', 'pc', 'sc', 'ac', 'dc'].concat(STYLE_PASS).forEach(function (k) { delete st[k]; });
    if (L.sfondo.b) st.bg = L.sfondo.b; if (L.cornice.f) st.fr = L.cornice.f; if (L.emblema.ic) st.ic = L.emblema.ic; if (L.effetti.x) st.fx = L.effetti.x; if (L.effetti.i !== null) st.fxi = L.effetti.i; if (L.animazioni.rot !== null) st.rot = L.animazioni.rot;
    ['pc', 'sc', 'ac'].forEach(function (k) { if (L.colori[k]) st[k] = L.colori[k]; });
    Object.keys(L.colori.s).forEach(function (k) { st[k] = L.colori.s[k]; });
    return {
      rwE: { tema: L.sfondo.t, cornice: L.cornice.r, titolo: L.titolo.r, effetto: L.effetti.r }, style: st,
      v2: { sfondoAnim: L.sfondo.a, anim: L.animazioni.anim, titolo: { modo: L.titolo.modo, testo: L.titolo.testo }, vetrina: L.vetrina.v },
      id: { emx: L.emblema.emx, emblem: L.emblema.emblem }
    };
  }
  function fnv(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 0x01000193) >>> 0; } return ('00000000' + h.toString(16)).slice(-8); }
  /* Migrazione idempotente: se esiste già una composizione valida (rev ≥ 1) NON si tocca nulla. Altrimenti si legge lo stato storico e si crea rev 1 con impronta dell'origine. */
  function migrate(existing, src) {
    var e = isObj(existing) ? sane(existing) : null;
    if (e && e.rev >= 1) return { comp: e, migrated: false };
    var c = e || empty(); c.layers = fromLegacy(src); c.rev = 1; c.ts = c.ts || 0; c.migratedFrom = fnv(JSON.stringify(src || {}));
    return { comp: c, migrated: true };
  }
  function hash(layers) { return fnv(JSON.stringify(saneLayers(layers))); }
  function layersEqual(a, b) { return JSON.stringify(saneLayers(a)) === JSON.stringify(saneLayers(b)); }

  /* ---- combinazioni salvate (max 12) ---- */
  function newId(list) { var n = 1; var used = {}; list.forEach(function (c) { used[c.id] = 1; }); while (used['c' + n]) n++; return 'c' + n; }
  function saveCombo(comp, nome, layers, ts) {
    var c = sane(comp); if (c.combos.length >= MAXC) return { ok: false, reason: 'limite', comp: c };
    c.combos.push({ id: newId(c.combos), nome: name(nome) || 'Combinazione ' + (c.combos.length + 1), layers: saneLayers(layers || c.layers), ts: ts || 0 }); c.rev++; return { ok: true, comp: c };
  }
  function renameCombo(comp, id, nome) { var c = sane(comp), x = c.combos.filter(function (k) { return k.id === id; })[0]; if (!x) return { ok: false, comp: c }; x.nome = name(nome) || x.nome; c.rev++; return { ok: true, comp: c }; }
  function removeCombo(comp, id) { var c = sane(comp), n = c.combos.length; c.combos = c.combos.filter(function (k) { return k.id !== id; }); if (c.combos.length === n) return { ok: false, comp: c }; c.rev++; return { ok: true, comp: c }; }
  function comboLayers(comp, id) { var x = sane(comp).combos.filter(function (k) { return k.id === id; })[0]; return x ? x.layers : null; }

  /* Unione per sincronizzazione/ripristino: vince la rev maggiore; a parità, il ts maggiore; le combinazioni si uniscono per id (max 12), mai perse. */
  function merge(a, b) {
    var x = sane(a), y = sane(b), win = (y.rev > x.rev || (y.rev === x.rev && y.ts > x.ts)) ? y : x, lose = win === x ? y : x, out = clone(win), seen = {};
    out.combos.forEach(function (c) { seen[c.id] = 1; });
    lose.combos.forEach(function (c) { if (out.combos.length < MAXC && !seen[c.id]) { out.combos.push(c); seen[c.id] = 1; } });
    return out;
  }

  /* Applicazione dei livelli con controllo di sblocco: `ok(layer, value)` decide se un valore è utilizzabile. Quelli non utilizzabili sono SOSTITUITI dal valore corrente (mai equipaggiati). */
  function constrain(layers, current, ok) {
    var L = saneLayers(layers), cur = saneLayers(current), dropped = [];
    function chk(layer, key, v) { if (v === null || v === undefined || ok(layer, key, v)) return v; dropped.push(layer + '.' + key); return cur[layer][key] === undefined ? null : cur[layer][key]; }
    L.sfondo.a = chk('sfondo', 'a', L.sfondo.a); L.sfondo.t = chk('sfondo', 't', L.sfondo.t); L.cornice.r = chk('cornice', 'r', L.cornice.r); L.titolo.r = chk('titolo', 'r', L.titolo.r); L.effetti.r = chk('effetti', 'r', L.effetti.r);
    return { layers: L, dropped: dropped };
  }
  var Comp = { hash: hash, KEY: KEY, MAX_COMBOS: MAXC, LAYERS: LAYERS, sane: sane, saneLayers: saneLayers, empty: empty, fromLegacy: fromLegacy, toLegacy: toLegacy, migrate: migrate, layersEqual: layersEqual, saveCombo: saveCombo, renameCombo: renameCombo, removeCombo: removeCombo, comboLayers: comboLayers, merge: merge, constrain: constrain, fnv: fnv };
  if (typeof module !== 'undefined' && module.exports) module.exports = Comp; else root.tvaT2Comp = Comp;
})(typeof window !== 'undefined' ? window : this);
