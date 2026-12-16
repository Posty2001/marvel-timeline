/* TVA Archives — Tessera: servizio di composizione (C1, 16/12/2026). SCRITTORE UNICO della personalizzazione estetica.
   Fonte: `tessera-comp-v1` (nucleo puro: tessera2/comp.js). Le chiavi storiche (rewards, tessera-style-v1, tessera-v2, identity-v1) restano PROIEZIONI sempre coerenti:
   nessuna chiave rinominata, nessuna ricompensa/sblocco/ID alterati. Una scelta fatta con un percorso storico (editor classico) viene ADOTTATA, mai persa. */
(function (W) {
  'use strict';
  var C = W.tvaT2Comp, CORE = W.tvaT2Core, RW = W.tvaRewards, ID = W.tvaIdentity, LS = W.localStorage;
  if (!C || !CORE || !RW || !ID || W.tvaT2Svc) return;
  var BAK = C.KEY + '-bak';
  function rd(k) { try { return JSON.parse(LS.getItem(k) || 'null'); } catch (e) { return null; } }
  function wr(k, v) { try { LS.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function sources() { return { rwE: RW.equipped() || {}, style: ID.styleLoad() || {}, v2: CORE.sane(rd(CORE.KEY)), id: (ID.get && ID.get()) || {} }; }
  function load() { return C.sane(rd(C.KEY)); }
  function legacyLayers() { return C.fromLegacy(sources()); }
  /* Un valore è usabile solo se REALMENTE sbloccato (le condizioni effettive non si sostituiscono mai). */
  function realOk(layer, key, v) {
    if (layer === 'sfondo' && key === 'a') { try { return !!CORE.isUnlocked(CORE.sane(rd(CORE.KEY)), v) || v === (CORE.sane(rd(CORE.KEY)).sfondoAnim); } catch (e) { return false; } }
    if (layer === 'sfondo' && key === 't' || layer === 'cornice' && key === 'r' || layer === 'titolo' && key === 'r' || layer === 'effetti' && key === 'r') { try { return !!RW.isUnlocked(v); } catch (e) { return false; } }
    return true;
  }
  /* Scrive le proiezioni storiche. Ricompense: via RW.equip (rispetta lo sblocco). Stile e Tessera 3.0: scrittura diretta delle sole parti governate dai livelli. */
  function project(layers) {
    var cur = sources(), leg = C.toLegacy(layers, { style: cur.style }), res = { ok: true, skipped: [] };
    ['titolo', 'cornice', 'tema', 'effetto'].forEach(function (slot) { var want = leg.rwE[slot]; if ((cur.rwE[slot] || null) === (want || null)) return; var r = RW.equip(slot, want || null); if (r && r.ok === false) res.skipped.push(slot); });
    var st = leg.style; st.ts = Date.now(); try { ID.styleSave(st); } catch (e) { res.ok = false; }
    var v2 = CORE.sane(rd(CORE.KEY)); v2.sfondoAnim = leg.v2.sfondoAnim; v2.anim = leg.v2.anim || v2.anim; v2.titolo = { modo: (leg.v2.titolo && leg.v2.titolo.modo) || v2.titolo.modo, testo: (leg.v2.titolo && leg.v2.titolo.testo) || '' }; v2.vetrina = leg.v2.vetrina || v2.vetrina; v2.ts = Date.now();
    if (!wr(CORE.KEY, CORE.sane(v2))) res.ok = false;
    try { if (ID.set) ID.set({ emx: leg.id.emx, emblem: leg.id.emblem }); } catch (e) { res.ok = false; }
    return res;
  }
  function save(comp) { comp.ts = Date.now(); return wr(C.KEY, comp); }
  /* Riconciliazione idempotente (a ogni caricamento della Tessera): migra una sola volta (copia -bak dello stato storico), poi decide chi è più recente. */
  function reconcile() {
    var cur = load(), src = sources(), report = { migrated: false, adopted: false, projected: false };
    if (cur.rev < 1) {
      var m = C.migrate(cur, src); cur = m.comp; cur.lp = C.hash(cur.layers); report.migrated = m.migrated;
      if (!LS.getItem(BAK)) wr(BAK, { v: 1, ts: Date.now(), src: src });
      save(cur); return report;
    }
    var L = legacyLayers();
    if (C.layersEqual(L, cur.layers)) { if (cur.lp !== C.hash(cur.layers)) { cur.lp = C.hash(cur.layers); save(cur); } return report; }
    if (cur.lp === C.hash(L)) { project(cur.layers); report.projected = true; cur = load(); }   /* lo storico è fermo all'ultima sincronizzazione: la composizione è più recente */
    else { cur.layers = L; cur.rev++; cur.lp = C.hash(L); save(cur); report.adopted = true; }   /* scelta fatta con un percorso storico: adottata */
    return report;
  }
  /* Applica livelli scelti dall'utente (Applica): i valori bloccati sono sostituiti da quelli correnti, mai equipaggiati. */
  function apply(layers, ok) {
    reconcile(); var cur = load(), k = C.constrain(layers, cur.layers, ok || realOk);
    cur.layers = k.layers; cur.rev++; var p = project(cur.layers); cur.lp = C.hash(legacyLayers()); save(cur);
    return { ok: p.ok, dropped: k.dropped, skipped: p.skipped, comp: load() };
  }
  function restore(id) { var cur = load(), L = C.comboLayers(cur, id); return L ? apply(L) : { ok: false, reason: 'assente' }; }
  function mut(fn) { reconcile(); var r = fn(load()); if (r.ok) { r.comp.lp = C.hash(r.comp.layers); save(r.comp); } return r; }
  W.tvaT2Svc = {
    reconcile: reconcile, apply: apply, realOk: realOk, load: load, restore: restore, legacyLayers: legacyLayers, project: project, KEY_BAK: BAK,
    saveCombo: function (nome, layers) { return mut(function (c) { return C.saveCombo(c, nome, layers || c.layers, Date.now()); }); },
    renameCombo: function (id, nome) { return mut(function (c) { return C.renameCombo(c, id, nome); }); },
    removeCombo: function (id) { return mut(function (c) { return C.removeCombo(c, id); }); }
  };
  try { reconcile(); } catch (e) { /* mai bloccare la Tessera: le chiavi storiche restano valide */ }
})(window);
