/* TVA Secret Wars Draft — G1.12.1 «Reclutamento intuitivo» — logica PURA del reclutamento (nessun DOM, deterministica): consigli, composizione automatica, ordine di schieramento.
 * Usa SOLO i dati del motore prototipo 4.2 (combat12.js) e la tabella di forza generata (strength12.js). Non modifica lo stato di gioco. Node + browser (window.TvaRecruit12). */
(function (root) {
'use strict';
const C = typeof module !== 'undefined' && module.exports ? require('./combat12.js') : root.TvaCombat12;
const STR = typeof module !== 'undefined' && module.exports ? require('./strength12.js') : root.TvaStrength12;
const ROLES = ['Attacco', 'Difesa', 'Controllo', 'Supporto'];
const TAGN = { fisico: 'Fisico', tuono: 'Tuono', magia: 'Magia', tecnologia: 'Tecnologia', magnetismo: 'Magnetismo', cosmico: 'Cosmico', abisso: 'Abisso' };
const COVER = 0.5;   /* soglia (z-score sul roster) per dire che un combattente «porta» un ruolo */
const KIT = C.KIT, SYN = C.SYN, BUDGET = C.BUDGET;
const ids12 = Object.keys(KIT);
const tagName = (t) => TAGN[t] || t;

/* ---- profilo di ruolo ricavato dai kit (non inventato) ---- */
function raw(id) {
  const k = KIT[id], mv = C.allMoves({ id }); let atk = 0, ctl = 0, def = 0, sup = 0;
  mv.forEach((m) => {
    atk = Math.max(atk, m.dmg || 0);
    (m.foe || []).forEach((e) => { if (e[0] === 'st' || e[0] === 'en') ctl += 1; });
    if (m.sty === 'C') ctl += 0.5;
    if (m.sty === 'D' || m.red) def += 1 + (m.red || 0);
    (m.self || []).forEach((e) => { if (e[0] === 'heal') sup += 1 + (e[1] || 0) * 3; if (e[0] === 'cleanse') sup += 0.5; });
    if (m.sh) { def += m.sh / 12; sup += m.sh / 24; }
    if (m.en) sup += m.en * 0.5;
  });
  Object.keys(k.res || {}).forEach((t) => { def += (1 - k.res[t]) * 3; });
  return { atk, ctl, def, sup };
}
const RAW = {}; ids12.forEach((i) => { RAW[i] = raw(i); });
const ZM = {}, ZS = {}; ['atk', 'ctl', 'def', 'sup'].forEach((k) => { const v = ids12.map((i) => RAW[i][k]), m = v.reduce((x, y) => x + y, 0) / v.length; ZM[k] = m; ZS[k] = Math.sqrt(v.reduce((x, y) => x + (y - m) * (y - m), 0) / v.length) || 1; });
const z = (id, k) => (RAW[id][k] - ZM[k]) / ZS[k];
const NORM = {}; ids12.forEach((i) => { NORM[i] = { Attacco: z(i, 'atk'), Controllo: z(i, 'ctl'), Difesa: z(i, 'def'), Supporto: z(i, 'sup') }; });
const roleOf = (id) => { const r = ROLES.slice().sort((a, b) => NORM[id][b] - NORM[id][a] || ROLES.indexOf(a) - ROLES.indexOf(b))[0]; return NORM[id][r] >= 0.3 ? r : 'Versatile'; };
const strength = (id) => (STR && STR[id] != null ? STR[id] : 0.5);
const cost = (rec) => C.costOf(rec);

/* ---- ricorrenze utili ---- */
const synOf = (sel) => SYN.filter((s) => s.ids.every((i) => sel.indexOf(i) >= 0));
function rolesCovered(sel) { return ROLES.filter((r) => sel.some((i) => NORM[i][r] >= COVER)); }
function weaknessCover(sel) { /* quante vulnerabilità della squadra sono coperte da una resistenza di un compagno */
  let n = 0, t = 0; sel.forEach((i) => { const v = KIT[i].vul || {}; Object.keys(v).forEach((tag) => { t++; if (sel.some((j) => j !== i && (KIT[j].res || {})[tag] < 1)) n++; }); }); return { covered: n, total: t };
}

/* ---- fattibilità e motivi di non selezionabilità ---- */
function feasible(sel, id, n, recs) {
  if (n === 1) return sel.length === 0;
  if (sel.indexOf(id) >= 0 || sel.length >= n) return false;
  const used = sel.reduce((a, i) => a + cost(recs[i]), 0) + cost(recs[id]); if (used > BUDGET) return false;
  const left = n - sel.length - 1, rest = Object.keys(recs).filter((i) => i !== id && sel.indexOf(i) < 0).map((i) => cost(recs[i])).sort((a, b) => a - b);
  return rest.slice(0, left).reduce((a, b) => a + b, 0) <= BUDGET - used;
}
function why(sel, id, n, recs) { /* motivo leggibile per cui NON si può scegliere (null se selezionabile o già scelto) */
  if (sel.indexOf(id) >= 0 || feasible(sel, id, n, recs)) return null;
  if (n === 1) return 'Hai già scelto il combattente: toccalo per cambiarlo.';
  if (sel.length >= n) return 'Squadra completa (' + n + '/' + n + '): togli qualcuno per cambiare.';
  const used = sel.reduce((a, i) => a + cost(recs[i]), 0), c = cost(recs[id]), left = BUDGET - used;
  if (c > left) return 'Costa ' + c + ' ma restano solo ' + left + ' di budget.';
  const slots = n - sel.length - 1, rest = Object.keys(recs).filter((i) => i !== id && sel.indexOf(i) < 0).map((i) => cost(recs[i])).sort((a, b) => a - b), need = rest.slice(0, slots).reduce((a, b) => a + b, 0);
  return 'Con ' + c + ' di costo non riusciresti a completare la squadra: per ' + (slots === 1 ? 'l’altro posto' : 'gli altri ' + slots + ' posti') + ' servono almeno ' + need + ' e ne resterebbero ' + (left - c) + '.';
}

/* ---- consigli: al massimo 3, con motivo concreto ---- */
function reasons(sel, id, recs) {
  const out = [], nm = (i) => recs[i].name.replace(/ \(.*\)$/, '');
  SYN.forEach((s) => { if (s.ids.indexOf(id) >= 0) { const other = s.ids.find((x) => x !== id); if (sel.indexOf(other) >= 0) out.push({ k: 'syn', w: 3, t: 'Sinergia «' + s.n + '» con ' + nm(other) }); } });
  sel.forEach((m) => { const v = KIT[m].vul || {}; Object.keys(v).forEach((tag) => { if ((KIT[id].res || {})[tag] < 1) out.push({ k: 'weak', w: 2, t: 'Resiste a ' + tagName(tag) + ', il punto debole di ' + nm(m) }); }); });
  if (sel.length) { const have = rolesCovered(sel); ROLES.forEach((r) => { if (have.indexOf(r) < 0 && NORM[id][r] >= COVER) out.push({ k: 'role', w: 1.5, t: 'Porta ' + r + ', che alla squadra manca' }); }); }
  const wr = Math.round(strength(id) * 100); out.push({ k: 'val', w: strength(id) * 2, t: 'Valore: vince il ' + wr + '% dei duelli 1c1 a costo ' + cost(recs[id]) });
  return out.sort((a, b) => b.w - a.w);
}
function recommend(sel, n, recs, max) {
  max = max == null ? 3 : max; if (n === 1 && sel.length) return [];
  const pool = Object.keys(recs).filter((i) => feasible(sel, i, n, recs)); if (!pool.length) return [];
  const sc = pool.map((id) => { const r = reasons(sel, id, recs); const s = r.reduce((a, x) => a + (x.k === 'val' ? x.w : x.w * 1), 0) + (n > 1 ? (BUDGET - cost(recs[id])) * 0.002 : 0) - (sel.length === 0 ? cost(recs[id]) * 0.03 : 0); return { id, score: s, reasons: r.slice(0, 2).map((x) => x.t), main: r[0].k }; });
  sc.sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1));
  /* diversità: non più di un consiglio il cui unico motivo è il valore, se ce ne sono con motivi tattici */
  const out = [], tact = sc.filter((x) => x.main !== 'val'), val = sc.filter((x) => x.main === 'val');
  tact.slice(0, max).forEach((x) => out.push(x)); val.slice(0, Math.max(0, max - out.length)).forEach((x) => out.push(x)); return out.slice(0, max);
}

/* ---- composizione automatica ---- */
const STRATS = { potenza: 'Potenza', equilibrio: 'Equilibrio', sinergie: 'Sinergie' };
function scoreTeam(team, strat) {
  const sum = team.reduce((a, i) => a + strength(i), 0), ns = synOf(team).length, rc = rolesCovered(team).length, wc = weaknessCover(team);
  if (strat === 'potenza') return sum;
  if (strat === 'sinergie') return ns * 3 + sum * 0.4;
  return rc * 0.9 + (wc.total ? wc.covered / wc.total : 1) * 0.6 + sum * 0.7 + ns * 0.25; /* equilibrio */
}
/* G1.13: enumerazione senza allocazioni (fino a 120 combattenti: ~270k combinazioni di 3) con potatura per budget; punteggio identico a scoreTeam. */
function autoComplete(sel, n, recs, strat) {
  strat = STRATS[strat] ? strat : 'equilibrio'; const need = n - sel.length; if (need <= 0) return { ids: sel.slice(), strat, note: 'Squadra già completa.', added: [] };
  const used = sel.reduce((a, i) => a + cost(recs[i]), 0), pool = Object.keys(recs).filter((i) => sel.indexOf(i) < 0).sort(), cs = pool.map((i) => cost(recs[i]));
  let best = null, bs = -1e9;
  const test = (idx) => { const tot = used + idx.reduce((a, k) => a + cs[k], 0); if (tot > BUDGET) return; const c = idx.map((k) => pool[k]), s = scoreTeam(sel.concat(c), strat) - tot * 1e-6; if (s > bs + 1e-12) { bs = s; best = c; } };
  const P = pool.length;
  if (need === 1) { for (let a = 0; a < P; a++) test([a]); }
  else if (need === 2) { for (let a = 0; a < P; a++) { if (used + cs[a] > BUDGET) continue; for (let b = a + 1; b < P; b++) { if (used + cs[a] + cs[b] > BUDGET) continue; test([a, b]); } } }
  else { for (let a = 0; a < P; a++) { if (used + cs[a] > BUDGET) continue; for (let b = a + 1; b < P; b++) { if (used + cs[a] + cs[b] > BUDGET) continue; for (let c = b + 1; c < P; c++) { if (used + cs[a] + cs[b] + cs[c] > BUDGET) continue; test([a, b, c]); } } } }
  if (!best) return { ids: sel.slice(), strat, note: 'Nessuna squadra completabile con il budget rimasto.', added: [] };
  const team = sel.concat(best); let note = '';
  if (strat === 'sinergie' && !synOf(team).length) note = 'Con le scelte attuali nessuna sinergia è possibile: ho scelto i più forti.';
  return { ids: team, strat, note, added: best };
}

/* ---- ordine di schieramento ---- */
const ENTER = SYN.filter((s) => s.on === 'enter');
function suggestOrder(ids) {
  const inEnter = (i) => ENTER.some((s) => s.ids.indexOf(i) >= 0 && s.ids.every((x) => ids.indexOf(x) >= 0));
  return ids.slice().sort((a, b) => (inEnter(a) ? 1 : 0) - (inEnter(b) ? 1 : 0) || strength(b) - strength(a) || (a < b ? -1 : 1));
}
const TEND = { Attacco: 'tende a punire subito: buono per aprire', Difesa: 'regge i duelli lunghi: buono in fondo alla lista', Controllo: 'indebolisce il nemico: utile per rompere una serie', Supporto: 'dà scudi ed energia: rende di più entrando dopo una caduta', Versatile: 'nessun punto forte marcato: si adatta a qualunque posizione' };
function orderAdvice(order, recs) {
  const nm = (i) => recs[i].name.replace(/ \(.*\)$/, ''), L = [];
  L.push('Apre ' + nm(order[0]) + '. Quando un combattente cade, entra il primo ancora in piedi della lista; chi vince resta in campo e recupera il 20% dei PV mancanti.');
  order.forEach((i, p) => L.push((p + 1) + '. ' + nm(i) + ' — ' + TEND[roleOf(i)] + '.'));
  const warn = [];
  synOf(order).forEach((s) => {
    if (s.on === 'enter') { const opener = s.ids.indexOf(order[0]) >= 0; L.push('«' + s.n + '» si attiva solo per chi entra dopo la caduta di un compagno' + (opener ? ': aprendo con ' + nm(order[0]) + ' perdi il suo effetto per lui.' : ': con questo ordine funziona.')); if (opener) warn.push(s.n); }
    else L.push('«' + s.n + '» vale sempre, in qualunque posizione.');
  });
  return { lines: L, opener: order[0], warn };
}

const api = { ROLES, ROLE_LABELS: ROLES.concat(['Versatile']), STRATS, roleOf, role: NORM, strength, synOf, rolesCovered, weaknessCover, feasible, why, reasons, recommend, autoComplete, scoreTeam, suggestOrder, orderAdvice, tagName };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TvaRecruit12 = api;
})(typeof window !== 'undefined' ? window : globalThis);
