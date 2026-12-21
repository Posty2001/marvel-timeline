/* TVA Asset Resolver (Consegna D · D1) — risolutore trasversale di immagini/emblemi, predisposto per l'intera app ma COLLEGATO SOLO ad Atlante, Osservatorio e Nexus.
   Livelli: monogramma → emblema originale (distribuibile, generato) → ritratto privato approvato dall'utente (solo contesto 'atlas', mai sincronizzato/esportato/pubblicato).
   Nessuna immagine nuova, nessuna rete, nessun salvataggio; i ritratti salvati non vengono mai sovrascritti. Atelier/Friends/Miss Minutes/Arcade: non collegati (fasi proprie). */
(function () {
  'use strict';
  var W = window, SIZES = { xs: 28, s: 40, m: 56, l: 88, xl: 140 }, PRIVATE_CTX = { atlas: 1, osservatorio: 1, nexus: 1 };
  function C() { return W.tvaA3Ctx ? W.tvaA3Ctx() : null; }
  /* resolve(tipo, id, {dimensione, contesto}) → { el, stato, privato } ; stato: 'emblema' | 'monogramma' ; 'approvata' viene aggiunto in modo asincrono se esiste un ritratto privato */
  function resolve(tipo, id, o) {
    o = o || {}; var c = C(), px = SIZES[o.dimensione] || SIZES.m, ctx = o.contesto || 'neutro';
    var wrap = W.document.createElement('span'); wrap.className = 'd-asset d-as-' + (o.dimensione || 'm'); wrap.style.width = wrap.style.height = px + 'px';
    var res = { el: wrap, stato: 'monogramma', privato: false, tipo: tipo, id: id };
    if (!c) return res;
    var v = c.BY[id] || { i: id, n: o.nome || id, t: tipo || 'p', k: 'i', u: '' };
    try { wrap.appendChild(c.emblem(v, px > 60)); res.stato = 'emblema'; } catch (e) { /* resta il monogramma */ }
    if (PRIVATE_CTX[ctx] && (v.t === 'p' || v.t === 'h' || v.t === 'm' || v.t === 't')) {   // i ritratti privati si dipingono SOLO nei contesti dell'Atlante
      try { c.paintAny(wrap, v, px > 60); res.privato = true; } catch (e) { /* ok */ }
    }
    return res;
  }
  W.tvaAsset = { resolve: resolve, sizes: SIZES, contestiPrivati: Object.keys(PRIVATE_CTX), versione: 'd1' };
})();
