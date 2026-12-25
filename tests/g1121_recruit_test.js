process.env.TVA_PILOT_ONLY = '1';
/* G1.12.1 — logica pura del reclutamento (Node). Uso: node tests/g1121_recruit_test.js */
const C = require('../arcade/draft/tattico/g112/combat12.js'), R = require('../arcade/draft/tattico/g112/recruit12.js'), STR = require('../arcade/draft/tattico/g112/strength12.js');
const roster = require('../arcade/draft/tattico/roster12.json'); const recs = {}; roster.forEach((r) => { recs[r.id] = r; }); const ids = roster.map((r) => r.id);
let n = 0, f = 0; const t = (name, ok, d) => { n++; if (!ok) { f++; console.log('FAIL ' + name, d == null ? '' : JSON.stringify(d)); } };
const cost = (team) => team.reduce((a, i) => a + C.costOf(recs[i]), 0);
const combos = (a, k) => (k === 0 ? [[]] : a.length < k ? [] : combos(a.slice(1), k - 1).map((c) => [a[0]].concat(c)).concat(combos(a.slice(1), k)));
try { require('child_process').execFileSync('node', [require('path').join(__dirname, '../tools/g112/gen_strength.js'), '--check'], { stdio: 'pipe' }); t('strength12.js coerente con i kit attuali (rigenerare con tools/g112/gen_strength.js se cambiano)', true); } catch (e) { t('strength12.js coerente con i kit attuali', false, String(e.stderr || e)); }
t('tabella di forza completa per i 12 pilota', ids.every((i) => typeof STR[i] === 'number' && STR[i] > 0 && STR[i] < 1));
/* composizione automatica: per ogni strategia e per ogni scelta iniziale (vuota o 1 combattente) il budget è sempre rispettato e i già scelti restano */
let bad = [];
for (const start of [[]].concat(ids.map((i) => [i]))) for (const st of Object.keys(R.STRATS)) {
  const r = R.autoComplete(start, 3, recs, st);
  if (r.ids.length !== 3 || new Set(r.ids).size !== 3 || cost(r.ids) > C.BUDGET || !start.every((i, k) => r.ids[k] === i)) bad.push([start, st, r.ids]);
  if (JSON.stringify(r) !== JSON.stringify(R.autoComplete(start, 3, recs, st))) bad.push(['non deterministico', start, st]);
}
t('auto: 3 combattenti distinti, budget ≤ 13, chi era già scelto resta al suo posto, deterministica (3 strategie × 13 partenze)', !bad.length, bad.slice(0, 3));
/* ottimalità rispetto al proprio obiettivo, su tutte le squadre legali */
const legal = combos(ids, 3).filter((c) => cost(c) <= C.BUDGET);
const best = (fn) => legal.reduce((m, c) => Math.max(m, fn(c)), -1e9);
const rp = R.autoComplete([], 3, recs, 'potenza').ids, rs = R.autoComplete([], 3, recs, 'sinergie').ids, re = R.autoComplete([], 3, recs, 'equilibrio').ids;
const sumS = (c) => c.reduce((a, i) => a + STR[i], 0);
t('Potenza massimizza la forza complessiva tra le squadre legali', Math.abs(sumS(rp) - best(sumS)) < 1e-9, [rp, sumS(rp), best(sumS)]);
t('Sinergie massimizza il numero di sinergie attive', R.synOf(rs).length === best((c) => R.synOf(c).length) && R.synOf(rs).length >= 1, [rs, R.synOf(rs).map((s) => s.n)]);
t('Equilibrio copre almeno tanti ruoli quanto Potenza e Sinergie', R.rolesCovered(re).length >= R.rolesCovered(rp).length && R.rolesCovered(re).length >= R.rolesCovered(rs).length, [re, rp, rs]);
t('le tre strategie producono almeno due squadre diverse', new Set([rp, rs, re].map((x) => x.slice().sort().join())).size >= 2);
t('Sinergie senza sinergie possibili lo dichiara e ripiega sulla forza', (() => { const r = R.autoComplete(['knull', 'deadpool', 'galactus'].slice(0, 2), 3, recs, 'sinergie'); return r.ids.length === 3 && (R.synOf(r.ids).length > 0 || /nessuna sinergia/i.test(r.note)); })());
t('auto su squadra già completa non cambia nulla', JSON.stringify(R.autoComplete(['thor', 'hulk', 'deadpool'], 3, recs, 'potenza').ids) === JSON.stringify(['thor', 'hulk', 'deadpool']));
t('auto con budget insufficiente lo dichiara', (() => { const r = R.autoComplete(['knull', 'galactus'], 3, recs, 'potenza'); return r.ids.length === 2 && /budget/i.test(r.note); })());
/* consigli */
let rb = [];
[[], ['thor'], ['thor', 'hulk'], ['knull'], ['doctor-strange', 'deadpool'], ['galactus'], ['thanos']].forEach((sel) => {
  const rc = R.recommend(sel, 3, recs);
  if (rc.length > 3) rb.push(['>3', sel]);
  rc.forEach((x) => { if (sel.indexOf(x.id) >= 0 || !R.feasible(sel, x.id, 3, recs) || !x.reasons.length || x.reasons.some((s) => !s || s.length < 12)) rb.push([sel, x]); });
});
t('consigli: max 3, mai già scelti né non acquistabili, sempre con un motivo concreto', !rb.length, rb.slice(0, 2));
t('consigli dinamici: cambiano dopo ogni scelta', JSON.stringify(R.recommend([], 3, recs)) !== JSON.stringify(R.recommend(['thor'], 3, recs)));
const rt = R.recommend(['thor'], 3, recs); t('consigli con Thor: il partner di una sinergia ha il motivo «Sinergia»', rt.some((x) => (x.id === 'hulk' || x.id === 'doctor-strange') && /Sinergia «/.test(x.reasons[0])), rt);
t('consigli con un punto debole noto citano la copertura (es. Hulk vulnerabile alla Magia)', R.reasons(['hulk'], 'doctor-doom', recs).some((x) => x.k === 'weak' && /Magia/.test(x.t)) || R.reasons(['hulk'], 'doctor-strange', recs).some((x) => x.k === 'weak'));
t('consigli: squadra completa → nessun consiglio; duello (1c1) con scelta fatta → nessun consiglio', !R.recommend(['thor', 'hulk', 'deadpool'], 3, recs).length && !R.recommend(['thor'], 1, recs).length);
t('consigli per il duello 1c1 all’inizio: ci sono, con motivo', (() => { const r = R.recommend([], 1, recs); return r.length === 3 && r.every((x) => x.reasons.length); })());
/* motivi di non selezionabilità */
t('why: nessun motivo per un combattente acquistabile o già scelto', R.why([], 'thor', 3, recs) === null && R.why(['thor'], 'thor', 3, recs) === null);
t('why: budget', /Costa 7 ma restano solo 1 di budget/.test(R.why(['thanos', 'galactus'], 'knull', 3, recs) || ''), R.why(['thanos', 'galactus'], 'knull', 3, recs));
t('why: squadra piena', /Squadra completa \(3\/3\)/.test(R.why(['thor', 'hulk', 'deadpool'], 'knull', 3, recs) || ''));
t('why: non completabile (spiega posti e minimo necessario)', /non riusciresti a completare la squadra: per l’altro posto servono almeno 2 e ne resterebbero 0/.test(R.why(['thor'], 'knull', 3, recs) || ''), R.why(['thor'], 'knull', 3, recs));
t('why è coerente con feasible per tutte le situazioni (1 e 2 scelti)', (() => { for (const sel of combos(ids, 1).concat(combos(ids, 2))) for (const i of ids) { if (sel.indexOf(i) >= 0) continue; const w = R.why(sel, i, 3, recs), ok = R.feasible(sel, i, 3, recs); if ((w === null) !== ok) return false; } return true; })());
/* ordine */
t('ordine consigliato: permutazione, deterministico, non apre con un membro di sinergia «a ingresso» se possibile', (() => { const o = R.suggestOrder(['thor', 'hulk', 'deadpool']); return o.length === 3 && new Set(o).size === 3 && o[0] === 'deadpool' && JSON.stringify(o) === JSON.stringify(R.suggestOrder(['thor', 'hulk', 'deadpool'])); })());
const ad = R.orderAdvice(['thor', 'hulk', 'deadpool'], recs); t('consigli d’ordine: spiegano chi apre, il recupero del 20% e avvisano se si apre con un membro di una sinergia a ingresso', /Apre Thor/.test(ad.lines[0]) && /20%/.test(ad.lines[0]) && ad.warn.indexOf('Ragnarok') >= 0 && ad.lines.some((l) => /aprendo con Thor/.test(l)), ad);
const ad2 = R.orderAdvice(['deadpool', 'thor', 'hulk'], recs); t('aprendo con un altro, «Ragnarok» funziona e non c’è avviso', !ad2.warn.length && ad2.lines.some((l) => /Ragnarok.*funziona/.test(l)), ad2);
t('sinergie «sempre attive» dichiarate valide in ogni posizione', R.orderAdvice(['iron-man', 'spider-man-peter-parker', 'deadpool'], recs).lines.some((l) => /Mentore e allievo.*sempre/.test(l)));
/* verità delle affermazioni: il recupero del 20% esiste nel motore e le sinergie a ingresso non si attivano per chi apre */
{ const M = C.newMatch(['thor', 'hulk', 'deadpool'], ['knull', 'galactus', 'magneto'], recs, 'asgard'); C.startDuel(M, 0, 0); t('motore: chi apre non ha l’effetto «a ingresso» (nessun compagno è ancora caduto)', !C.cur(M, 0).fl.synEnter); }
console.log((f ? 'FALLITI ' + f : 'OK ') + ' ' + (n - f) + '/' + n); process.exit(f ? 1 : 0);
