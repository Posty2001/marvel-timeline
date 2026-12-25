process.env.TVA_PILOT_ONLY = '1';
/* G1.12 — test del motore prototipo 4.2 (Node). Uso: node tests/g112_engine_test.js */
const C = require('../arcade/draft/tattico/g112/combat12.js'), R = require('../arcade/draft/tattico/roster12.json');
const recs = {}; R.forEach((r) => { recs[r.id] = r; }); const ids = R.map((r) => r.id);
let ok = 0, ko = 0; const t = (n, c) => { if (c) ok++; else { ko++; console.log('FAIL', n); } };
const run = (a, b, scn, lvl, seed) => { const M = C.newMatch([a], [b], recs, scn); C.startDuel(M, 0, 0); const rn = C.mkRng(seed); const L = []; while (!M.duel.done) { const x = C.pick(M, 0, lvl, rn), y = C.pick(M, 1, lvl, rn); const r = C.resolve(M, x, y); L.push([x, y, JSON.stringify(r.events)]); if (r.rejected) throw new Error(r.error); } return { M, L }; };
/* 1 kit completi */
ids.forEach((i) => { const K = C.KIT[i], mv = K.m; const sty = new Set(mv.map((m) => m.sty));
  t(i + ' ≥3 mosse attive caratteristiche', mv.length >= 4); t(i + ' stili A/C/D/S tutti presenti', sty.size === 4); t(i + ' passiva', !!(K.p && K.p.id && K.p.d)); t(i + ' suprema', !!(K.u && K.u.cost >= 4)); t(i + ' punto debole dichiarato', !!K.w);
  t(i + ' mosse con ID unici', new Set(mv.concat([K.u]).map((m) => m.id)).size === 5); t(i + ' mossa A a costo 0', mv.some((m) => m.sty === 'A' && m.cost === 0)); });
/* 2 differenziazione: nessuna coppia di kit con le stesse mosse; le passive sono tutte diverse */
t('passive tutte diverse', new Set(ids.map((i) => C.KIT[i].p.id)).size === 12);
t('suprema diversa per ognuno', new Set(ids.map((i) => C.KIT[i].u.id)).size === 12);
/* 3 determinismo */
const a1 = run('thor', 'hulk', 'asgard', 'stratega', 7), a2 = run('thor', 'hulk', 'asgard', 'stratega', 7);
t('determinismo (stessa seed → stesso duello)', JSON.stringify(a1.L) === JSON.stringify(a2.L));
/* 4 nessuna mossa rifiutata, durata ≤ 6 round, PV mai oltre il massimo */
let rej = 0, maxr = 0, n = 0;
for (const a of ids) for (const b of ids) if (a !== b) for (const lv of ['recluta', 'agente', 'stratega']) { const { M } = run(a, b, 'quantum', lv, 3); n++; maxr = Math.max(maxr, M.duel.res.round); for (const s of [0, 1]) { const f = C.cur(M, s); if (f.pv > f.pvMax || f.en < 0 || f.en > C.ENMAX) rej++; } }
t('nessuna violazione di PV/Energia su ' + n + ' duelli', rej === 0); t('durata massima ≤ 6 round', maxr <= 6);
/* 5 azioni illegali rifiutate senza toccare lo stato */
{ const M = C.newMatch(['hulk'], ['thor'], recs, 'asgard'); C.startDuel(M, 0, 0); const snap = JSON.stringify(M); const r = C.resolve(M, 'smash', 'mjolnir'); t('Suprema senza Energia rifiutata', r.rejected === true); t('stato intatto dopo il rifiuto', JSON.stringify(M) === snap); }
/* 6 la Suprema è una sola per duello */
{ const M = C.newMatch(['hulk'], ['thor'], recs, 'asgard'); C.startDuel(M, 0, 0); const f = C.cur(M, 0); f.en = 6; const r1 = C.resolve(M, 'smash', 'parata'); t('prima Suprema ok', !r1.rejected); if (!M.duel.done) { f.en = 6; t('seconda Suprema non legale', C.legal(M, 0).indexOf('smash') < 0); } }
/* 7 anteprima: non rivela la scelta nemica (identica per qualunque scelta) e contiene l'esito reale */
{ let allIn = true, same = true, evOk = true; for (const a of ids.slice(0, 6)) for (const b of ids.slice(6)) { const M = C.newMatch([a], [b], recs, 'wakanda'); C.startDuel(M, 0, 0); for (const m of C.legal(M, 0)) { const pv = C.preview(M, 0, m); const before = JSON.stringify(M); for (const fm of C.legal(M, 1)) { const S = JSON.parse(JSON.stringify(M)); const rr = C.resolve(S, m, fm); let d = 0, tk = 0, h = 0; for (const e of rr.events) { if (e.t === 'dmg' && e.fx !== 'burn' && e.fx !== 'haz') { if (e.s === 1) d += e.v; else tk += e.v; } if (e.t === 'heal' && e.s === 0) h += e.v; } if (d < pv.dealt[0] - 1 || d > pv.dealt[1] + 1 || tk < pv.taken[0] - 1 || tk > pv.taken[1] + 1 || h < pv.heal[0] - 1 || h > pv.heal[1] + 1) allIn = false; } if (JSON.stringify(M) !== before) same = false; if (!('shield' in pv) || !pv.elim) evOk = false; } } t('intervallo anteprima (danni/subiti/cure da eventi) contiene ogni esito reale', allIn); t('l’anteprima non modifica lo stato', same); t('l’anteprima espone scudi ed eliminazione separati', evOk); }
/* G1.12.1 — regressione 1: sinergia Spider-Man–Deadpool (nemico Stordito) non cancellata dal reset, per entrambi i lati */
for (const side of [0, 1]) {
  const A = ['deadpool', 'spider-man-peter-parker'], B = ['hulk', 'thor'];
  const M = side === 0 ? C.newMatch(A, B, recs, 'asgard') : C.newMatch(B, A, recs, 'asgard');
  const me = side, T = M.teams[me]; T.fs[T.ids.indexOf('deadpool')].out = true; T.cur = T.ids.indexOf('spider-man-peter-parker');
  C.startDuel(M, side === 0 ? null : 0, side === 0 ? 0 : null);
  t('sinergia Chiacchiere: nemico Stordito all’ingresso (lato ' + side + ')', C.cur(M, 1 - me).st.stordito === 1);
  t('sinergia Chiacchiere: chi entra non è stordito (lato ' + side + ')', !C.cur(M, me).st.stordito);
}
/* simmetria: ogni sinergia, squadre invertite → stesso effetto sul combattente che entra */
for (const sy of C.SYN) {
  const other = ids.filter((i) => sy.ids.indexOf(i) < 0).slice(0, 1);
  const eff = (side) => { const mine = sy.ids.concat(other).slice(0, 3), foe = ids.filter((i) => mine.indexOf(i) < 0).slice(0, 3); const M = side === 0 ? C.newMatch(mine, foe, recs, 'asgard') : C.newMatch(foe, mine, recs, 'asgard'); const T = M.teams[side]; T.fs[T.ids.indexOf(sy.ids[0])].out = true; T.cur = T.ids.indexOf(sy.ids[1]); C.startDuel(M, side === 0 ? null : 0, side === 0 ? 0 : null); const f = C.cur(M, side), g = C.cur(M, 1 - side); return JSON.stringify([f.en, f.shield, f.st, f.fl.synEnter || null, g.st]); };
  t('sinergia «' + sy.n + '» identica a squadre invertite', eff(0) === eff(1));
}
/* G1.12.1 — regressione 2: la vittoria/sconfitta ai punti non è «danno» e il recupero del vincitore non è «cura» */
{ let ok = false; for (const a of ids.slice(0, 6)) for (const b of ids.slice(6)) { const M = C.newMatch([a], [b], recs, 'wakanda', { rounds: 1 }); C.startDuel(M, 0, 0); const m = C.legal(M, 0).find((x) => C.moveOf(C.cur(M, 0), x).sty === 'D'); if (!m) continue; const pv = C.preview(M, 0, m); if ((pv.elim.winPts || pv.elim.losePts) && pv.taken[1] < C.cur(M, 0).pvMax * 0.9 && pv.dealt[1] < C.cur(M, 1).pvMax * 0.9 && pv.heal[1] < C.cur(M, 0).pvMax * 0.1) ok = true; } t('eliminazione ai punti separata: nessun danno/cura fittizi (durata 1 round)', ok); }
/* 8 relazioni di stile: A interrompe C; C aggira D; D para A */
{ const M = C.newMatch(['iron-man'], ['thor'], recs, 'asgard'); C.startDuel(M, 0, 0); const e = C.resolve(M, 'scan', 'mjolnir').events; t('Attacco interrompe Controllo (evento rel)', e.some((x) => x.t === 'rel' && x.cut && (x.cut[0] || x.cut[1]))); }
/* 9 sinergie: effetti tattici concreti all'ingresso del secondo */
{ const M = C.newMatch(['thor', 'hulk'], ['doctor-doom'], recs, 'asgard'); C.startDuel(M, 0, 0); C.cur(M, 0).pv = 0; C.cur(M, 0).out = true; C.startDuel(M, 1, 0); const h = C.cur(M, 0); t('Ragnarok: Hulk entra in Furia', h.st.furia >= 2); t('Ragnarok: +1 Energia', h.en === C.EN0 + 1); }
{ const M = C.newMatch(['captain-america', 'iron-man'], ['hulk'], recs, 'asgard'); C.startDuel(M, 0, 0); C.cur(M, 0).pv = 0; C.cur(M, 0).out = true; C.startDuel(M, 1, 0); t('Avengers uniti: Scudo 12', C.cur(M, 0).shield === 12); }
t('sinergie documentate ≥ 7', C.SYN.length >= 7);
/* 10 anti-ripetizione: la stessa mossa di fila fa meno danno */
{ const M = C.newMatch(['hulk'], ['iron-man'], recs, 'asgard'); C.startDuel(M, 0, 0); const f = C.cur(M, 1); f.pv = f.pvMax = 9999; const v0 = f.pv; C.resolve(M, 'pugno', 'repulsore'); const d1 = v0 - f.pv; const v1 = f.pv; C.resolve(M, 'pugno', 'repulsore'); const d2 = v1 - f.pv; t('ripetere la stessa mossa riduce il danno', d2 < d1); }
/* 11 testo generato dai parametri per ogni mossa */
ids.forEach((i) => C.allMoves({ id: i }).forEach((m) => t(i + '/' + m.id + ' descrizione non vuota', C.describe(m).length > 0)));
console.log(ko ? 'FALLITI ' + ko + ' / ' + (ok + ko) : 'OK ' + ok + '/' + ok);
process.exit(ko ? 1 : 0);
