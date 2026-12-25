'use strict';
/* G1.13b — verifiche REALI su motore 4.2 (120 combattenti), reclutamento CPU, finale e archivio v42.
 * Ogni controllo confronta un valore calcolato con uno atteso da un'altra via; dove serve, il test dimostra di poter FALLIRE (controllo rosso sul comportamento vecchio). */
const C = require('../arcade/draft/tattico/g112/combat12.js');
const RC = require('../arcade/draft/tattico/g112/recruit12.js');
const S = require('../arcade/draft/tattico/g112/store42.js');
const F = require('../arcade/draft/tattico/g112/finale.js');
const R = require('../arcade/draft/tattico/roster120.json');
const REC = Object.fromEntries(R.map((r) => [r.id, r])), IDS = Object.keys(REC);
let ok = 0, ko = 0;
const t = (n, c, extra) => { if (c) ok++; else { ko++; console.log('FAIL', n, extra === undefined ? '' : JSON.stringify(extra)); } };
const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), has: (k) => m.has(k) }; };
const known = (i) => !!REC[i];
const cost = (ids) => ids.reduce((a, i) => a + C.costOf(REC[i]), 0);
const counted = (seed) => { const r = C.mkRng(seed, 0); const f = () => { f.n++; return r(); }; f.n = 0; return f; };
const resumed = (seed, n) => { const f = counted(seed); for (let i = 0; i < n; i++) f(); return f; };

/* ===== 1-2) CPU 3v3 su tutto il roster: budget, incompatibilità, identità, difficoltà ===== */
const seen = new Set(); let nTeams = 0, badB = 0, badC = 0, badMine = 0, badLen = 0; const byLvl = { recluta: [], agente: [], stratega: [] };
const MINES = [['iron-man', 'hulk', 'thor'], ['thanos', 'galactus', 'doctor-strange'], ['captain-america', 'spider-man-peter-parker', 'deadpool']].map((m) => m.filter(known));
for (const lvl of Object.keys(byLvl)) for (const mine of MINES) for (let s = 1; s <= 30; s++) {
  const tm = RC.cpuTeam(IDS, REC, C.mkRng(s * 131 + 7, 0), lvl, mine, 3); nTeams++;
  if (!tm || tm.length !== 3 || new Set(tm).size !== 3) { badLen++; continue; }
  tm.forEach((i) => seen.add(i));
  if (cost(tm) > C.BUDGET) badB++;
  if (RC.teamClash(tm, REC)) badC++;
  if (tm.some((i) => mine.includes(i) || mine.some((m) => C.sameChar(REC[i], REC[m])))) badMine++;
  byLvl[lvl].push(RC.scoreTeam ? 0 : 0);
}
t('CPU: squadre complete da 3 id distinti', badLen === 0, badLen);
t('CPU: budget rispettato', badB === 0, badB);
t('CPU: nessuna incompatibilità interna (stessa persona/trasformazioni)', badC === 0, badC);
t('CPU: mai un combattente (o sua variante) del giocatore', badMine === 0, badMine);
t('CPU: campiona ben oltre i 12 pilota', seen.size > 60, seen.size);
t('CPU: determinismo (stesso seme → stessa squadra)', JSON.stringify(RC.cpuTeam(IDS, REC, C.mkRng(5, 0), 'agente', MINES[0], 3)) === JSON.stringify(RC.cpuTeam(IDS, REC, C.mkRng(5, 0), 'agente', MINES[0], 3)));
/* clash: due varianti dello stesso personaggio non devono essere ammesse insieme */
const pair = IDS.map((a) => [a, IDS.find((b) => b !== a && C.sameChar(REC[a], REC[b]))]).find((p) => p[1]);
t('esiste una coppia di varianti nel roster', !!pair);
if (pair) t('teamClash rileva le varianti', RC.teamClash([pair[0], pair[1], IDS.find((i) => i !== pair[0] && i !== pair[1] && !C.sameChar(REC[i], REC[pair[0]]))], REC) === true);
/* difficoltà: lo Stratega sceglie squadre di punteggio medio ≥ Recluta (stessa funzione di valutazione, stesso seme) */
if (RC.scoreTeam) {
  const avg = (lvl) => { let a = 0, n = 0; for (let s = 1; s <= 40; s++) { const tm = RC.cpuTeam(IDS, REC, C.mkRng(s * 17 + 3, 0), lvl, MINES[0], 3); a += RC.scoreTeam(tm, REC, 'equilibrio'); n++; } return a / n; };
  const r = avg('recluta'), a = avg('agente'), s2 = avg('stratega');
  t('difficoltà CPU: stratega ≥ agente ≥ recluta (qualità della selezione)', s2 >= a - 1e-9 && a >= r - 1e-9, { r, a, s2 });
} else t('scoreTeam esportata per la verifica della difficoltà', false);

/* ===== 3) sinergie d'ingresso: solo chi ENTRA, solo se il compagno è caduto, mai riattivate ===== */
function synEffect(synIds, extra, partnerFallen) {
  /* squadra [partner, ally, extra] vs avversari neutri; partner caduto → entra l'alleato. Ritorna il combattente in campo al duello 2 e al duello 3. */
  const foe = ['black-widow', 'hawkeye', 'falcon'].filter(known);
  const mk = (ids) => C.newMatch(ids, foe, REC, 'asgard');
  const M = mk([synIds[0], synIds[1], extra]); C.startDuel(M, 0, 0);
  if (partnerFallen) { const p = M.teams[0].fs[0]; p.out = true; p.pv = 0; }
  C.advance(M, partnerFallen ? 1 : 0, 0); return M;
}
const extraOf = (ids) => IDS.find((i) => !ids.includes(i) && C.costOf(REC[i]) <= 3 && !ids.some((x) => C.sameChar(REC[i], REC[x])));
const enterSyn = C.SYN.filter((s) => s.on === 'enter' && s.ids.length === 2 && s.ids.every(known));
t('esistono sinergie d\'ingresso da verificare', enterSyn.length >= 4, enterSyn.length);
for (const sy of enterSyn) {
  const ex = extraOf(sy.ids), withSyn = synEffect(sy.ids, ex, true);
  /* riferimento: stessa squadra in cui il compagno caduto NON ha la sinergia (un altro alleato al suo posto) */
  const other = IDS.find((i) => !sy.ids.includes(i) && i !== ex && C.costOf(REC[i]) <= 3 && !C.SYN.some((s) => s.ids.includes(i) && s.ids.includes(sy.ids[1])) && !C.sameChar(REC[i], REC[sy.ids[1]]));
  const base = synEffect([other, sy.ids[1]], ex, true);
  const f = withSyn.teams[0].fs[1], b = base.teams[0].fs[1];
  const label = sy.n;
  if (sy.st) sy.st.forEach((e) => t(label + ': stato ' + e[0] + ' all\'ingresso con compagno caduto', (f.st[e[0]] || 0) === e[1] && (b.st[e[0]] || 0) === 0, { f: f.st, b: b.st }));
  if (sy.en) t(label + ': Energia extra all\'ingresso', f.en - b.en === sy.en || f.en === C.ENMAX, { f: f.en, b: b.en });
  if (sy.sh) t(label + ': Scudo all\'ingresso', f.shield - b.shield === sy.sh, { f: f.shield, b: b.shield });
  if (sy.foeSt) sy.foeSt.forEach((e) => t(label + ': stato al nemico all\'ingresso', (withSyn.teams[1].fs[0].st[e[0]] || 0) === e[1] && (base.teams[1].fs[0].st[e[0]] || 0) === 0));
  /* compagno NON caduto (il secondo in campo per scelta, primo duello): nessun effetto */
  const M2 = synEffect(sy.ids, ex, false), g = M2.teams[0].fs[0];
  t(label + ': nessun effetto se il compagno non è caduto', (g.st[sy.st ? sy.st[0][0] : 'x'] || 0) === 0 && g.shield === (sy.sh ? 0 : g.shield) && (!sy.en || g.en <= C.EN0 + (g.g && g.g.batteria || 0)), { st: g.st, sh: g.shield, en: g.en });
  /* riattivazione: l'alleato che ha vinto il duello e RESTA in campo non rientra nel duello successivo */
  const W = withSyn; const w = W.teams[0].fs[1]; W.teams[1].fs[0].out = true; W.teams[1].fs[0].pv = 0; /* avversario cade, l'alleato resta */
  const stBefore = JSON.stringify(w.st), enExpected = C.EN0 + ((w.g && w.g.batteria) || 0), shBefore = w.shield;
  C.advance(W, 1, 1);
  const w2 = W.teams[0].fs[1];
  t(label + ': chi resta in campo non riattiva la sinergia (stati)', !(sy.st && sy.st.some((e) => (w2.st[e[0]] || 0) > 0)) && (w2.st.furia || 0) === (f.g && f.g.furiaStart ? w2.st.furia : 0), { st: w2.st });
  t(label + ': chi resta in campo non riattiva la sinergia (energia/scudo)', w2.en === enExpected && (!sy.sh || w2.shield === (w2.g && w2.g.corazza || 0)), { en: w2.en, expected: enExpected, shield: w2.shield });
  t(label + ': il flag d\'ingresso non è più segnato al duello successivo', !W.duel.syn[0], W.duel.syn);
}
/* sinergie 'mod' invariate: restano attive per tutta la partita (non sono d'ingresso) */
const modSyn = C.SYN.find((s) => s.on === 'mod' && s.ids.every(known));
if (modSyn) { const M = C.newMatch([modSyn.ids[0], modSyn.ids[1], extraOf(modSyn.ids)], ['black-widow', 'hawkeye', 'falcon'], REC, 'asgard'); C.startDuel(M, modSyn.ids.indexOf(modSyn.who), 0); t('sinergia «mod» attiva sul combattente previsto', M.teams[0].fs[modSyn.ids.indexOf(modSyn.who)].fl[modSyn.flag] === 1); }

/* ===== 4) Suprema simultanea: ogni danno alla sua fonte reale ===== */
function realLog(M, seed, lvlA, lvlB, forceUlt) {
  const rA = counted(seed), rB = counted(seed + 1), log = []; let guard = 0;
  while (!M.over && guard++ < 30) {
    if (!M.duel || M.duel.done) { const nx = [0, 1].map((s) => { const T = M.teams[s]; const al = T.fs.map((f, i) => (f.pv > 0 && !f.out ? i : -1)).filter((i) => i >= 0); return al.includes(T.cur) ? T.cur : al[0]; }); C.advance(M, nx[0], nx[1]); }
    let r = 0;
    while (M.duel && !M.duel.done && r++ < 12) {
      const fa = C.cur(M, 0), fb = C.cur(M, 1);
      let a = C.pick(M, 0, lvlA, rA), b = C.pick(M, 1, lvlB, rB);
      if (forceUlt && !fa.used.ult && !fb.used.ult && fa.st.sigillato <= 0 && fb.st.sigillato <= 0 && fa.en >= C.ULT_COST && fb.en >= C.ULT_COST) { a = 'ult' in KITU(fa) ? KITU(fa).ult : a; b = KITU(fb).ult; }
      const rn = M.duel.round, res = C.resolve(M, a, b); if (res.rejected) break;
      log.push({ dn: M.n, rn, a: 0, b: 1, mm: [C.moveOf(fa, a), C.moveOf(fb, b)].map((m) => (m ? m.n : '?')), names: [fa.name, fb.name], ev: res.events, scn: M.scn });
    }
    if (!M.duel || M.duel.done) { const al = (T) => T.fs.some((f) => f.pv > 0 && !f.out); if (!al(M.teams[0]) || !al(M.teams[1])) { M.over = true; M.winner = al(M.teams[0]) ? 0 : al(M.teams[1]) ? 1 : -1; } }
  }
  return log;
}
function KITU(f) { return { ult: C.KIT[f.id].u.id }; }
/* fonti vere: per ogni log, il primo evento «move ult» e il danno ult con by === chi lo ha lanciato; il metodo vecchio prendeva il primo danno ult in assoluto */
let discr = 0, checked = 0, bad = 0, badMoment = 0;
const pairsU = [['iron-man', 'thor'], ['hulk', 'thanos'], ['captain-america', 'doctor-strange'], ['galactus', 'spider-man-peter-parker'], ['deadpool', 'black-panther'], ['magneto', 'doctor-doom'], ['wolverine', 'storm'], ['scarlet-witch', 'loki']].filter((p) => p.every(known));
for (const [x, y] of pairsU) for (let s = 1; s <= 6; s++) for (const flip of [false, true]) {
  const A = flip ? y : x, B = flip ? x : y, M = C.newMatch([A, extraOf([A, B])], [B, extraOf([A, B, x, y])], REC, 'asgard'); C.startDuel(M, 0, 0);
  /* un solo duello 1v1 con Suprema di entrambi nello stesso round, round 1 (Energia da portare al costo) */
  M.teams[0].fs[0].en = C.ENMAX; M.teams[1].fs[0].en = C.ENMAX;
  const fa = M.teams[0].fs[0], fb = M.teams[1].fs[0], ua = C.KIT[A].u.id, ub = C.KIT[B].u.id;
  const pre = [fa.pv, fb.pv], res = C.resolve(M, ua, ub); if (res.rejected) continue; checked++;
  const ev = res.events, ults = ev.filter((e) => e.t === 'move' && e.ult), dm = ev.filter((e) => e.t === 'dmg' && e.fx === 'ult');
  if (ults.length !== 2 || dm.length < 1) continue;
  const log = [{ dn: 1, rn: 1, a: 0, b: 1, mm: [C.moveOf(fa, ua).n, C.moveOf(fb, ub).n], names: [fa.name, fb.name], ev, scn: M.scn }];
  const first = ults[0], correct = dm.find((e) => e.by === first.s), naive = dm[0];
  /* coerenza d'attribuzione nel motore: il danno ult di un lato non è mai subito da chi lo ha lanciato */
  if (dm.some((e) => e.by === e.s)) bad++;
  if (correct && naive && naive.v !== correct.v && naive.by !== first.s) discr++;
  M.over = true; M.winner = 0;
  const an = F.analyze(M, log, (i) => REC[i].name), mu = an.moments.find((m) => m.k === 'ult');
  if (!mu) { if (correct) badMoment++; continue; }
  const expected = correct ? String(correct.v) : null;
  if (expected && !mu.text.includes(expected)) badMoment++;
  if (!correct && !/non va a segno/.test(mu.text)) badMoment++;
  if (!mu.text.startsWith(first.s === 0 ? fa.name : fb.name)) badMoment++;
}
t('Suprema: esercitate ≥ 20 coppie simultanee reali', checked >= 20, checked);
t('Suprema: nel motore nessun danno è attribuito a se stesso', bad === 0, bad);
t('Suprema: il test DISCRIMINA (casi in cui il metodo vecchio sbagliava)', discr >= 3, discr);
t('Suprema: il momento decisivo riporta il danno della fonte giusta', badMoment === 0, badMoment);

/* ===== 5) cronologia: (duello, round) ===== */
const P3 = [['iron-man', 'hulk', 'thor'], ['thanos', 'captain-america', 'doctor-strange']];
let chronoBad = 0, chronoMulti = 0, momTot = 0;
for (let seed = 1; seed <= 24; seed++) {
  const M = C.newMatch(P3[0], P3[1], REC, SCN_OF(seed)), log = realLog(M, seed * 11, 'agente', 'agente', false);
  const an = F.analyze(M, log, (i) => REC[i].name), dns = new Set(log.map((l) => l.dn)); if (dns.size > 1) chronoMulti++;
  const key = an.moments.map((m) => m.dn * 100 + m.rn);
  if (!key.every((x, i) => i === 0 || x >= key[i - 1])) chronoBad++;
  an.moments.forEach((m) => { momTot++; const L = log.find((l) => l.dn === m.dn && l.rn === m.rn); if (!L) { chronoBad++; return; }
    if (m.k === 'ko' || m.k === 'last') { if (!L.ev.some((e) => e.t === 'end' && e.ko && e.s === m.s)) chronoBad++; }
    if (m.k === 'ult') { if (!L.ev.some((e) => e.t === 'move' && e.ult && e.s === m.s)) chronoBad++; } });
}
function SCN_OF(i) { return ['asgard', 'wakanda', 'quantum', 'battleworld'][i % 4]; }
t('cronologia: partite con più duelli analizzate', chronoMulti >= 12, chronoMulti);
t('cronologia: momenti ordinati per (duello, round) e ancorati a eventi reali', chronoBad === 0 && momTot > 20, { chronoBad, momTot });
/* controllo che l'ordinamento per solo round sarebbe sbagliato: log sintetico con round più alto nel duello 1 che nel duello 2 */
{
  const M = C.newMatch(['iron-man'], ['hulk'], REC, 'asgard'); M.over = true; M.winner = 0;
  const ev = (s, ko) => [{ t: 'end', s, ko }];
  const lg = [{ dn: 1, rn: 5, a: 0, b: 1, mm: ['a', 'b'], names: ['A', 'B'], ev: ev(0, true), scn: 'asgard' }, { dn: 2, rn: 2, a: 0, b: 1, mm: ['a', 'b'], names: ['A', 'B'], ev: ev(1, true), scn: 'asgard' }];
  const an = F.analyze(M, lg, (i) => i), ko = an.moments.filter((m) => m.k === 'ko' || m.k === 'last');
  t('cronologia sintetica: duello 1 round 5 precede duello 2 round 2', ko.length === 2 && ko[0].dn === 1 && ko[1].dn === 2, ko.map((m) => [m.dn, m.rn]));
}

/* ===== 6) archivio v42: registrazione univoca, coppa, corrotto, futuro ===== */
{
  const st = mem(); let L = S.load(st); t('v42: archivio nuovo', L.state === 'new' && S.valid(L.data));
  const rec = { w: 1, scn: 'asgard', lvl: 'agente', team: ['iron-man', 'hulk', 'thor'], cpu: ['thanos', 'galactus', 'doctor-strange'], duels: 3, ko: 2 };
  const a = S.recordOnce(st, L.data, 'new', 'rid-1', rec);
  t('v42: primo esito applicato e salvato', a.applied && a.o.stats.played === 1 && JSON.parse(st.getItem(S.KEY)).stats.played === 1);
  const b = S.recordOnce(st, a.o, 'ok', 'rid-1', rec);
  t('v42: stesso esito NON registrato due volte', !b.applied && JSON.parse(st.getItem(S.KEY)).stats.played === 1 && JSON.parse(st.getItem(S.KEY)).hist.length === 1);
  const c = S.recordOnce(st, a.o, 'ok', 'rid-2', Object.assign({}, rec, { w: -1 }));
  t('v42: esito diverso registrato; vittorie/sconfitte coerenti', c.applied && c.o.stats.played === 2 && c.o.stats.won === 1 && c.o.stats.lost === 1 && c.o.stats.streak === 0 && c.o.stats.best === 1 && S.valid(c.o));
  t('v42: registro anti-doppia sopravvive al ricaricamento', S.doneHas(st, 'rid-1') && S.doneHas(mem2(st), 'rid-2'));
  function mem2(s) { return s; }
  /* archivio v4 e altre chiavi non toccate */
  const sv = mem(); ['tva-draft-tattico-v4', 'tva-draft-save-v2', 'tva-draft-career-v1'].forEach((k) => sv.setItem(k, 'orig-' + k)); S.recordOnce(sv, S.empty(), 'new', 'x', rec); S.mpSave(sv, { gm: 'libero', stage: 'order', cfg: { scn: 'asgard', lvl: 'agente', n: 3, rid: 'r', cupN: 0, fast: false }, rng: { seed: 1, n: 0 }, sel: ['iron-man', 'hulk', 'thor'], foe: ['thanos', 'galactus', 'doctor-strange'], log: [], t: 'x' }, known);
  t('v42: non tocca le chiavi 4.1/Classica/Carriera', ['tva-draft-tattico-v4', 'tva-draft-save-v2', 'tva-draft-career-v1'].every((k) => sv.getItem(k) === 'orig-' + k));
  /* corrotto */
  const sc = mem(); sc.setItem(S.KEY, '{rotto'); L = S.load(sc); t('v42: archivio corrotto → nuovo, originale conservato', L.state === 'corrupt' && L.data.stats.played === 0 && sc.getItem(S.KEY + '-corrupt') === '{rotto');
  const sc2 = mem(); sc2.setItem(S.KEY, JSON.stringify(Object.assign(S.empty(), { stats: { played: 5, won: 1, lost: 1, draw: 0, duels: 0, ko: 0, streak: 0, best: 0, f: {}, s: {}, cups: 0, champ: 0 } })));
  L = S.load(sc2); t('v42: statistiche incoerenti (5≠2) → corrotto', L.state === 'corrupt');
  /* futuro */
  const sf = mem(); const fut = JSON.stringify({ v: 9, rules: '5.0', stats: {} }); sf.setItem(S.KEY, fut); L = S.load(sf);
  t('v42: versione futura riconosciuta', L.state === 'future');
  t('v42: versione futura mai sovrascritta (save e recordOnce)', !S.save(sf, S.empty(), 'future') && !S.recordOnce(sf, L.data, 'future', 'z', rec).applied && sf.getItem(S.KEY) === fut && !S.doneHas(sf, 'z'));
  /* coppa */
  let o = S.empty(); o.cup = S.cupNew(P3[0], 'asgard', 'agente', 99); t('coppa: nuova valida', S.valid(o));
  let s1 = S.cupStep(o, 1); t('coppa: vittoria avanza', s1.o.cup.n === 1 && !s1.done && S.cupScn(s1.o.cup) === 'wakanda');
  s1 = S.cupStep(S.cupStep(s1.o, 1).o, 1); t('coppa: tre vittorie = campione', s1.done && s1.champion && s1.o.stats.champ === 1 && s1.o.cup === null);
  t('coppa: sconfitta chiude senza titolo', (() => { const r = S.cupStep(o, -1); return r.done && !r.champion && r.o.stats.champ === 0 && r.o.stats.cups === 1; })());
  o.cup.team = ['iron-man', 'hulk', 'id-sconosciuto']; const fx = S.repair(o, known); t('repair: scarta SOLO la coppa con ID sconosciuto', fx.includes('cup') && o.cup === null && S.valid(o));
}

/* ===== 7) ripresa di partita: determinismo e protezioni ===== */
function playOn(M, rA, rB, until) {
  let guard = 0; const log = [];
  while (!M.over && guard++ < 40) {
    if (!M.duel || M.duel.done) { if (until && until(M, log)) return log; const nx = [0, 1].map((s) => { const T = M.teams[s]; const al = T.fs.map((f, i) => (f.pv > 0 && !f.out ? i : -1)).filter((i) => i >= 0); return al.includes(T.cur) ? T.cur : al[0]; }); C.advance(M, nx[0], nx[1]); }
    let r = 0; while (M.duel && !M.duel.done && r++ < 12) {
      const fa = C.cur(M, 0), fb = C.cur(M, 1), rn = M.duel.round, a = C.pick(M, 0, 'agente', rA), b = C.pick(M, 1, 'stratega', rB); const res = C.resolve(M, a, b); if (res.rejected) return log;
      log.push({ dn: M.n, rn, a: 0, b: 1, mm: ['x', 'y'], names: [fa.name, fb.name], ev: res.events, scn: M.scn });
      if (until && until(M, log)) return log;
    }
    const al = (T) => T.fs.some((f) => f.pv > 0 && !f.out); if (!al(M.teams[0]) || !al(M.teams[1])) { M.over = true; M.winner = al(M.teams[0]) ? 0 : al(M.teams[1]) ? 1 : -1; }
  }
  return log;
}
{
  let diffs = 0, tested = 0, rejected = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const mk = () => C.newMatch(P3[0], P3[1], REC, SCN_OF(seed));
    /* A: partita continua */
    const A = mk(), la = playOn(A, counted(seed), counted(seed + 100), null);
    /* B: stessa partita interrotta dopo ~metà dei round, salvata e ripresa da archivio */
    const B = mk(), rA = counted(seed), rB = counted(seed + 100), half = Math.max(2, (la.length / 2) | 0);
    const part = playOn(B, rA, rB, (m, lg) => lg.length >= half && m.duel && !m.duel.done === false ? true : lg.length >= half);
    const st = mem(), mp = { gm: 'libero', stage: 'duel', cfg: { scn: B.scn, lvl: 'agente', n: 3, rid: 'r' + seed, cupN: 0, fast: false }, rng: { seed, n: rA.n }, sel: P3[0], foe: P3[1], M: B, log: part, t: 'x' };
    mp.rngB = rB.n;
    if (!S.mpSave(st, mp, known)) { rejected++; continue; }
    const back = S.mpLoad(st, known); if (back.state !== 'ok') { rejected++; continue; }
    const M2 = back.mp.M, r2A = resumed(seed, rA.n), r2B = resumed(seed + 100, rB.n);
    const rest = playOn(M2, r2A, r2B, null); tested++;
    if (JSON.stringify(M2) !== JSON.stringify(A) || part.length + rest.length !== la.length) diffs++;
  }
  t('ripresa: ogni partita salvata a metà è validata e ricaricata', rejected === 0, rejected);
  t('ripresa: la partita ripresa finisce IDENTICA a quella mai interrotta', tested >= 10 && diffs === 0, { tested, diffs });
  /* protezioni */
  const base = () => { const M = C.newMatch(P3[0], P3[1], REC, 'wakanda'); C.startDuel(M, 0, 0); return { gm: 'libero', stage: 'duel', cfg: { scn: 'wakanda', lvl: 'agente', n: 3, rid: 'r', cupN: 0, fast: false }, rng: { seed: 12, n: 5 }, sel: P3[0], foe: P3[1], M, log: [], t: 'x' }; };
  const s0 = mem(); t('ripresa: salvataggio valido accettato', S.mpSave(s0, base(), known) && S.mpLoad(s0, known).state === 'ok');
  const tamper = (fn, why) => { const s = mem(); S.mpSave(s, base(), known); const o = JSON.parse(s.getItem(S.MPKEY)); fn(o); s.setItem(S.MPKEY, JSON.stringify(o)); const r = S.mpLoad(s, known); t('ripresa: ' + why + ' → scartato con copia dell\'originale', r.state === 'corrupt' && s.getItem(S.MPKEY + '-corrupt') != null && !s.has(S.MPKEY)); };
  tamper((o) => { o.M.teams[0].fs[0].pv = 9999; }, 'PV impossibili (manomissione)');
  tamper((o) => { o.M.teams[0].fs[0].st = { inventato: 3 }; }, 'stato sconosciuto');
  tamper((o) => { o.sel = ['iron-man', 'hulk', 'captain-america']; }, 'squadra incoerente con la partita');
  tamper((o) => { o.M.teams[1].fs.forEach((f) => { f.pv = 0; f.out = true; }); }, 'partita non conclusa ma senza avversari vivi');
  const sk = mem(); S.mpSave(sk, base(), known); t('ripresa: ID non più nel roster → scartata', S.mpLoad(sk, (i) => i !== 'hulk').state === 'corrupt');
  const sfu = mem(), fut = JSON.stringify({ v: 2, rules: '4.2', rev: '9.0.0' }); sfu.setItem(S.MPKEY, fut);
  t('ripresa: versione futura non letta, non toccata, non cancellabile in automatico', S.mpLoad(sfu, known).state === 'future' && !S.mpClear(sfu) && !S.mpSave(sfu, base(), known) && S.why() === 'future' && sfu.getItem(S.MPKEY) === fut);
  t('ripresa: eliminazione esplicita conserva una copia', S.mpForceClear(sfu) && sfu.getItem(S.MPKEY + '-future-bak') === fut && !sfu.has(S.MPKEY));
  const sq = mem(); sq.setItem = () => { throw new Error('quota'); }; t('ripresa: quota piena segnalata (mai silenzio)', S.mpSave(sq, base(), known) === false && S.why() === 'quota');
}
console.log(`OK ${ok} FAIL ${ko}`); process.exit(ko ? 1 : 0);
