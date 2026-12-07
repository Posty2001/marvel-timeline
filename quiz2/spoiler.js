/* TVA Quiz 2.0 · Q3 — protezione spoiler D8. Puro (nessun DOM), UMD: window.tvaQuizSpoiler oppure module.exports.
   Tre livelli (D8): `visti` (solo contenuti già visti), `moderato` (PREDEFINITO), `libero` (nessuna restrizione).
   Sola LETTURA di Timeline/Episodes: legge `marvel-ultimate-timeline-watched` (+ `-watched-anim`), non scrive mai nulla di proprio.
   Preferenze in chiave additiva `tvaquiz-q3-prefs` (locale, fuori dal profilo: solo preferenze d'uso, nessun progresso).
   Regole:
   - visti: ammesse SOLO le domande con collegamento CERTO (`lk` = id dei titoli Timeline implicati) e tutti i titoli collegati visti. Senza collegamento certo → esclusa.
   - moderato: classe `spoil` ≤ 1 (esclude le domande «forti»); il collegamento non serve.
   - libero: tutto.
   - Fumetti: controllo dedicato `comics` = auto | si | no. `auto` segue il livello: in `visti` i fumetti sono esclusi (nessun collegamento Timeline certo), altrove inclusi. `si`/`no` forzano.
   - Il filtro NON si disattiva mai da solo: se il pool è insufficiente lo dichiara `capacity()` (engine2) e decide l'utente. */
(function (root) {
  'use strict';
  var KEY = 'tvaquiz-q3-prefs', LEVELS = ['visti', 'moderato', 'libero'], COMICS = ['auto', 'si', 'no'];
  var LABEL = { visti: 'Solo contenuti già visti', moderato: 'Spoiler moderati', libero: 'Nessuna restrizione' };
  var DESC = {
    visti: 'Solo domande collegate con certezza a titoli che hai segnato come visti. Le domande senza collegamento certo sono escluse.',
    moderato: 'Esclude le domande con spoiler forti sulla trama (predefinito).',
    libero: 'Nessun filtro: anche spoiler completi.'
  };
  function isObj(x) { return x !== null && typeof x === 'object' && !Array.isArray(x); }
  function defaults() { return { v: 1, spoil: 'moderato', comics: 'auto' }; }
  function sane(o) {
    var d = defaults(); if (!isObj(o)) return d;
    if (LEVELS.indexOf(o.spoil) >= 0) d.spoil = o.spoil;
    if (COMICS.indexOf(o.comics) >= 0) d.comics = o.comics;
    return d;
  }
  function store(s) { if (s) return s; try { return root.localStorage; } catch (e) { return null; } }
  function load(s) { s = store(s); if (!s) return defaults(); try { return sane(JSON.parse(s.getItem(KEY) || 'null')); } catch (e) { return defaults(); } }
  function save(p, s) { s = store(s); if (!s) return false; try { s.setItem(KEY, JSON.stringify(sane(p))); return true; } catch (e) { return false; } }
  /* id dei titoli visti (sola lettura). Una chiave con valore `true` è «visto». */
  function readWatched(s) {
    s = store(s); var out = {}; if (!s) return out;
    ['marvel-ultimate-timeline-watched', 'marvel-ultimate-timeline-watched-anim'].forEach(function (k) {
      try { var o = JSON.parse(s.getItem(k) || '{}'); if (isObj(o)) Object.keys(o).forEach(function (id) { if (o[id] === true) out[id] = 1; }); } catch (e) { }
    });
    return out;
  }
  function isComic(q) { return q && (q.cat === 'fumetti' || (q.q2 && q.q2.pf && q.q2.pf.length === 1 && q.q2.pf[0] === 'solo-fumetti')); }
  /* true se la domanda è ammessa dal filtro. `watched` = mappa id→1. */
  function allow(q, prefs, watched) {
    var p = sane(prefs), lk = q && Array.isArray(q.lk) ? q.lk : null;
    if (isComic(q)) { if (p.comics === 'no') return false; if (p.comics === 'auto' && p.spoil === 'visti') return false; }
    if (p.spoil === 'libero') return true;
    if (p.spoil === 'moderato') return (q.spoil | 0) <= 1;
    if (!lk || !lk.length) return false;                                   /* visti: serve il collegamento certo */
    for (var i = 0; i < lk.length; i++) if (!watched || !watched[lk[i]]) return false;
    return true;
  }
  /* Spiegazione onesta di una esclusione (per l'interfaccia). */
  function why(prefs) {
    var p = sane(prefs); return LABEL[p.spoil] + (p.comics === 'no' ? ' · fumetti esclusi' : p.comics === 'si' ? ' · fumetti inclusi' : '');
  }
  var api = { KEY: KEY, LEVELS: LEVELS, COMICS: COMICS, LABEL: LABEL, DESC: DESC, defaults: defaults, sane: sane, load: load, save: save, readWatched: readWatched, allow: allow, isComic: isComic, why: why };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.tvaQuizSpoiler = api;
})(typeof window !== 'undefined' ? window : this);
