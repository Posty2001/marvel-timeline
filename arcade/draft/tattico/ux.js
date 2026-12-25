/* Secret Wars Draft · Scontro tattico — G1.11 «UX». Helper PURI (nessun DOM, nessun salvataggio) usati dall'interfaccia:
 * fattibilità della squadra (nessuna selezione che renda impossibile completarla), composizione automatica, suggerimenti di sinergia,
 * riepilogo di un round. Il motore (combat.js 4.1.0), i costi, le statistiche e i salvataggi NON vengono toccati: qui si leggono soltanto. */
(function (root) {
'use strict';
const SLOTS = 3;
function create(C) {
  const cost = (r) => C.costOf(r);
  const cache = { ids: null, sorted: null };
  const byCost = (ids, recs) => { if (cache.ids !== ids) { cache.ids = ids; cache.sorted = ids.slice().sort((a, b) => cost(recs[a]) - cost(recs[b]) || recs[b].power - recs[a].power); } return cache.sorted; };
  const nm = (r) => String(r.name).split(' (')[0];
  /* costo minimo per riempire `left` slot dopo `chosen`: greedy per costo crescente (le «famiglie» di versioni sono cricche → matroide di partizione: il greedy è ottimo) */
  function minCompletion(ids, recs, chosen, left) {
    if (left <= 0) return 0; let sum = 0, n = 0; const taken = chosen.slice();
    for (const i of byCost(ids, recs)) {
      if (taken.indexOf(i) >= 0 || taken.some((t) => C.sameChar(recs[t], recs[i]))) continue;
      taken.push(i); sum += cost(recs[i]); if (++n === left) return sum;
    }
    return Infinity;
  }
  const spent = (recs, team) => team.reduce((a, i) => a + cost(recs[i]), 0);
  /* stato del budget: residuo, posti liberi, massimo spendibile per il prossimo (lasciando il minimo per gli altri) */
  function budget(ids, recs, team, total) {
    const B = total == null ? C.BUDGET : total, s = spent(recs, team), left = Math.max(0, SLOTS - team.length), rem = B - s;
    const maxNext = left > 0 ? rem - minCompletion(ids, recs, team, left - 1) : 0;
    return { total: B, spent: s, rem, left, maxNext };
  }
  /* motivo per cui `id` NON si può aggiungere ora (null = si può). short = etichetta sulla scheda, long = spiegazione completa */
  function why(ids, recs, team, id, total) {
    if (team.indexOf(id) >= 0) return null; const r = recs[id], B = total == null ? C.BUDGET : total;
    if (team.length >= SLOTS) return { k: 'full', short: 'Squadra al completo', long: 'La squadra ha già 3 combattenti: rimuovine uno per sceglierne un altro.' };
    const d = team.find((t) => C.sameChar(recs[t], r));
    if (d) return { k: 'dupe', short: 'Già in squadra: ' + nm(recs[d]), long: nm(r) + ' e ' + nm(recs[d]) + ' sono versioni dello stesso personaggio: non possono stare nella stessa squadra.' };
    const c = cost(r), rem = B - spent(recs, team);
    if (c > rem) return { k: 'over', short: 'Costa ' + c + ', restano ' + rem, long: 'Costa ' + c + ' ma il budget residuo è ' + rem + '.' };
    const left = SLOTS - team.length - 1, after = rem - c, need = minCompletion(ids, recs, team.concat([id]), left);
    if (need > after) return { k: 'lock', short: 'Ne servono ' + (need === Infinity ? '—' : need) + ' per il resto', long: 'Se lo scegli restano ' + after + ' crediti, ma per completare ' + (left === 1 ? 'l’ultimo posto' : 'gli ultimi ' + left + ' posti') + ' ne servono almeno ' + need + ': la squadra non si potrebbe più completare.' };
    return null;
  }
  const buyable = (ids, recs, team, total) => ids.filter((i) => team.indexOf(i) < 0 && !why(ids, recs, team, i, total));
  const partners = (id) => C.SYN.filter((s) => s.ids.indexOf(id) >= 0).map((s) => ({ s, p: s.ids.find((x) => x !== id) }));
  /* composizione automatica: completa la squadra con le sole scelte ammesse, massimizzando potenza + sinergie + ruoli distinti.
     I combattenti già scelti restano. Ritorna {ids, info, text} oppure null se non esiste un completamento. */
  function auto(ids, recs, team, total) {
    const left = SLOTS - team.length; if (left <= 0) return null;
    const cand = buyable(ids, recs, team, total); if (!cand.length) return null;
    const val = (i) => recs[i].power + (partners(i).some((x) => team.indexOf(x.p) >= 0) ? 12 : 0) + (team.some((t) => recs[t].ideal === recs[i].ideal) ? 0 : 3);
    const A = cand.slice().sort((a, b) => val(b) - val(a)).slice(0, 26), Bv = cand.slice().sort((a, b) => val(b) / cost(recs[b]) - val(a) / cost(recs[a])).slice(0, 26);
    const pool = Array.from(new Set(A.concat(Bv))); const B = total == null ? C.BUDGET : total, rem = B - spent(recs, team); let best = null;
    const score = (full) => { const inf = C.teamInfo(full, recs); if (inf.dup || inf.cost > B) return -1; return full.reduce((a, i) => a + recs[i].power, 0) + 9 * inf.syn.length + (inf.comp ? 8 : 0) - 0.01 * inf.cost; };
    const walk = (start, pick) => {
      if (pick.length === left) { if (spent(recs, pick) > rem) return; const full = team.concat(pick), sc = score(full); if (sc > (best ? best.sc : -1)) best = { sc, full }; return; }
      for (let k = start; k < pool.length; k++) { pick.push(pool[k]); if (spent(recs, pick) <= rem) walk(k + 1, pick); pick.pop(); }
    };
    walk(0, []);
    if (!best) return null; const info = C.teamInfo(best.full, recs), added = best.full.filter((i) => team.indexOf(i) < 0);
    const bits = []; if (info.syn.length) bits.push('sinergia ' + info.syn.map((s) => s.n).join(' + ')); if (info.comp) bits.push('tre ruoli diversi (Squadra completa)'); bits.push('costo ' + info.cost + '/' + (total == null ? C.BUDGET : total));
    return { ids: best.full, info, added, text: 'Aggiunti ' + added.map((i) => nm(recs[i])).join(' e ') + ': ' + bits.join(' · ') + '.' };
  }
  /* suggerimenti: sinergie con chi è già in squadra e ruoli mancanti, solo tra chi è ancora acquistabile */
  function suggest(ids, recs, team, limit, total) {
    const out = [], seen = new Set(); if (!team.length || team.length >= SLOTS) return out;
    const ok = new Set(buyable(ids, recs, team, total));
    team.forEach((t) => partners(t).forEach((x) => { if (ok.has(x.p) && !seen.has(x.p)) { seen.add(x.p); out.push({ id: x.p, kind: 'sinergia', text: x.s.n + ' con ' + nm(recs[t]), tip: x.s.d }); } }));
    const roles = new Set(team.map((t) => recs[t].ideal)), miss = Array.from(ok).filter((i) => !roles.has(recs[i].ideal) && !seen.has(i)).sort((a, b) => recs[b].power - recs[a].power);
    for (const i of miss) { if (out.length >= (limit || 4)) break; seen.add(i); out.push({ id: i, kind: 'ruolo', text: 'Ruolo nuovo: ' + recs[i].ideal, tip: 'Tre ruoli ideali diversi danno «Squadra completa»: +1 Energia iniziale e Scudo 8.' }); }
    return out.slice(0, limit || 4);
  }
  /* indizio sul singolo combattente per chi sta reclutando (nessuna euristica nascosta: solo fatti del registro) */
  function hint(recs, team, id) {
    const syn = partners(id).filter((x) => team.indexOf(x.p) >= 0).map((x) => x.s.n + ' con ' + nm(recs[x.p]));
    const role = team.length > 0 && !team.some((t) => recs[t].ideal === recs[id].ideal);
    return { syn, role };
  }
  /* riepilogo di un round, lato per lato, dagli eventi del motore (s = chi subisce/riceve l'effetto) */
  function round(events, names) {
    const side = [[], []];
    (events || []).forEach((e) => {
      const s = e.s === 0 || e.s === 1 ? e.s : null; if (s == null) return; const v = Math.round(e.v || 0);
      if (e.t === 'dmg') side[s].push({ k: 'dmg', text: '−' + v + ' PV' + (e.fx === 'haz' ? ' (scenario)' : '') });
      else if (e.t === 'heal') side[s].push({ k: 'heal', text: '+' + v + ' PV' });
      else if (e.t === 'shield') side[s].push({ k: 'sh', text: 'Scudo' + (v ? ' +' + v : '') });
      else if (e.t === 'absorb') side[s].push({ k: 'sh', text: 'Scudo assorbe ' + v });
      else if (e.t === 'miss') side[s].push({ k: 'ok', text: 'Colpo evitato' });
      else if (e.t === 'status' && C.ST[e.st]) side[s].push({ k: 'st', text: C.ST[e.st].n });
      else if (e.t === 'en') side[s].push({ k: 'en', text: (v > 0 ? '+' : '') + v + ' En' });
      else if (e.t === 'note' && e.fx === 'dodgefail') side[s].push({ k: 'bad', text: 'Schivata fallita' });
      else if (e.t === 'note' && e.fx === 'cancel') side[s].push({ k: 'bad', text: 'Recupero interrotto' });
    });
    return side.map((a) => { const m = new Map(); a.forEach((x) => { const key = x.k + '|' + x.text; if (!m.has(key)) m.set(key, x); }); return Array.from(m.values()); });
  }
  return { SLOTS, minCompletion, budget, why, buyable, auto, suggest, hint, round, spent };
}
const api = { create };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TvaDraftUx = api;
})(typeof self !== 'undefined' ? self : this);
