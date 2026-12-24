/* TVA Secret Wars Draft — Scontro tattico (regole 4.0-tattico) — PROTOTIPO G1.6 → G1.6.2 (regole 4.0-tattico, revisione 4.0.2)
 * Motore PURO (nessun DOM, nessuna casualità nella risoluzione): stesso stato + stesse scelte = stesso esito.
 * Funziona in Node (module.exports) e nel browser (window.TvaCombat). Stato = JSON clonabile.
 * Le statistiche dei combattenti sono QUELLE DI G1.5 (non modificate): qui si derivano solo valori di duello. */
(function (root) {
'use strict';
const RULES = '4.0-tattico', REV = '4.1.0', MAXR = 4, ENMAX = 5, CAP = 3; /* REV: G1.7 — roster a 120, meccaniche generiche parametriche, nuovi stati Ardente/Indebolito */
const ACT = ['assalto', 'guardia', 'schivata', 'recupero', 'speciale'];
const AN = { assalto: 'Assalto', guardia: 'Guardia', schivata: 'Schivata', recupero: 'Recupero', speciale: 'Speciale' };
const ST = {
  stordito:   { n: 'Stordito',   d: 'Assalto −30%, Schivata sempre fallita' },
  esposto:    { n: 'Esposto',    d: 'danni subiti +25%' },
  rallentato: { n: 'Rallentato', d: 'velocità −25' },
  sigillato:  { n: 'Sigillato',  d: 'non può usare lo Speciale' },
  furia:      { n: 'Furia',      d: 'danni inflitti +25%' },
  ardente:    { n: 'Ardente',    d: 'subisce il 5% dei PV massimi a inizio round (ignora gli Scudi)' },
  indebolito: { n: 'Indebolito', d: 'danni inflitti −20%' }
};
/* Costo di reclutamento per classe G1.5 (bilanciamento = reclutamento + composizione, non nerf delle statistiche) */
const COST = { D: 1, C: 2, B: 3, A: 4, S: 6, 'S+': 8 };
const BUDGET = 13;
const COMP_SH = 8; /* «Squadra completa» (3 ruoli diversi): +1 Energia iniziale (una volta) e Scudo iniziale 8 a ogni duello */
/* Aggiustamento di reclutamento (leva di bilanciamento: costo, non statistiche) */
const COSTADJ = { 'doctor-strange': -1, 'knull': -1, 'galactus': -1, 'deadpool': -1, 'thanos': -1, 'hulk': 1 };
const costOf = (r) => COST[r.cls] + (COSTADJ[r.id] || 0);
/* G1.7 — meccaniche generiche: passiva/contromossa = [id, nome, testo] + parametri (pp/cp). Il testo è generato dai parametri (tools/g17/dsl.py): mai in disaccordo con il motore. */
const gp = (f, id) => (f.pa[0] === id ? (f.pp || {}) : null);
const gc = (f, id) => (f.co[0] === id ? (f.cp || {}) : null);
const BADST = ['stordito', 'esposto', 'rallentato', 'sigillato', 'ardente', 'indebolito'];
const hasBad = (f) => BADST.some((k) => f.st[k] > 0);
const DOSS = {};
const sameChar = (a, b) => !!(a && b && a.id !== b.id && (a.base === b.id || b.base === a.id || (a.base && a.base === b.base)));

/* ---------- Scenari con conseguenze strategiche ---------- */
const SCN = {
  asgard:      { n: 'Forgia di Asgard',  d: 'Fisico +10%, Magia +10%, Tuono +20%. Il Recupero cura il 30% in meno.', tag: { fisico: 1.1, magia: 1.1, tuono: 1.2 }, rec: 0.7 },
  wakanda:     { n: 'Wakanda',           d: 'Tecnologia e Magnetismo +15%, Cosmico e Abisso −15%. Gli Scudi valgono +30%.', tag: { tecnologia: 1.15, magnetismo: 1.15, cosmico: 0.85, abisso: 0.85 }, sh: 1.3 },
  quantum:     { n: 'Regno Quantico',    d: 'Tempo instabile: +1 Energia a round per tutti, Recupero dimezzato, Schivata +10.', en: 1, rec: 0.5, dodge: 10 },
  battleworld: { n: 'Battleworld',       d: 'Dal round 2 i frammenti infliggono il 4% dei PV massimi a ognuno (ignora gli Scudi).', haz: 0.04 }
};

/* ---------- Kit individuali dei 12 combattenti rappresentativi ----------
 * p = passiva · s = speciale (cost, uses per match, dmg×Assalto, tag, evit, pierce, self/foe ops) · c = contromossa (1×/duello salvo 'match')
 * m = moltiplicatori di tag (<1 resistenza, >1 vulnerabilità) · atk = tag dell'Assalto · spdMod = modificatore di velocità solo di duello */
const KIT = {
  'spider-man-peter-parker': { atk: 'fisico', m: { fisico: 1.0, tuono: 1.0 }, vul: { fisico: 1.12 }, spdMod: 0,
    p: ['senso', 'Senso di ragno', 'Il primo Assalto subìto in ogni duello viene evitato del tutto.'],
    s: { n: 'Ragnatela d’intralcio', cost: 1, uses: 2, dmg: 0.5, tag: 'fisico', evit: true, foe: [['st', 'rallentato', 2]], d: 'Danno ridotto; Rallenta il bersaglio per 2 round.' },
    c: ['ragno', 'Acrobata', 'Se evita un Assalto con la Schivata, il contrattacco ignora la Guardia.'], tags: ['agile'] },
  'hulk': { atk: 'fisico', res: { fisico: 0.8 }, vul: { magia: 1.25 }, spdMod: 0,
    p: ['furia', 'Furia crescente', 'Più PV perde, più colpisce forte: fino a +40% ai danni.'],
    s: { n: 'Sfondamento', cost: 2, uses: 1, dmg: 1.3, tag: 'fisico', evit: false, pierce: 0.6, foe: [['st', 'stordito', 1]], d: 'Colpo non schivabile che ignora il 60% della Guardia e Stordisce.'},
    c: ['muro', 'Muro di rabbia', 'La prima volta che subisce uno Speciale, si infuria (+25% danni per 2 round).'], tags: ['forza'] },
  'iron-man': { atk: 'tecnologia', res: {}, vul: { magia: 1.1 }, spdMod: 0,
    p: ['adatta', 'Armatura adattiva', 'Dopo il primo colpo di un certo tipo in un duello, ne subisce il 20% in meno.'],
    s: { n: 'Raggio repulsore', cost: 2, uses: 2, dmg: 1.1, tag: 'tecnologia', evit: false, foe: [['st', 'esposto', 2]], d: 'Raggio non schivabile: il bersaglio resta Esposto per 2 round.' },
    c: ['scan', 'Scansione tattica', 'La prima volta che il nemico usa uno Speciale, Iron Man ottiene uno Scudo.'], tags: ['tecnologia'] },
  'thor': { atk: 'tuono', res: { fisico: 0.85 }, vul: { magia: 1.1 }, spdMod: 0,
    p: ['tuono', 'Tuono di Asgard', 'Il secondo Assalto consecutivo infligge +20%.'],
    s: { n: 'Mjolnir scatenato', cost: 3, uses: 1, dmg: 1.6, tag: 'tuono', evit: false, foe: [['st', 'stordito', 1]], d: 'Fulmine non schivabile: danno altissimo e Stordimento.' },
    c: ['mjolnir', 'Martello di ritorno', 'Se il nemico evita un suo Assalto, il martello colpisce comunque al 40%.'], tags: ['asgard'] },
  'captain-america': { atk: 'fisico', res: { fisico: 0.9 }, vul: { cosmico: 1.2 }, spdMod: 0,
    p: ['comando', 'Comando sul campo', 'La Guardia è più efficace e dà +1 Energia in più.'],
    s: { n: 'Scudo lanciato', cost: 2, uses: 2, dmg: 0.8, tag: 'fisico', evit: false, foe: [['sh0']], self: [['shield', 14]], d: 'Spezza lo Scudo avversario e ne crea uno per sé.' },
    c: ['parata', 'Parata di scudo', 'Se para un Assalto con la Guardia, restituisce il 30% del danno (1×/duello).'], tags: ['leader'] },
  'doctor-doom': { atk: 'tecnologia', res: { tecnologia: 0.85, magia: 0.9 }, vul: {}, spdMod: 0,
    p: ['piano', 'Piano di riserva', 'Scendendo sotto il 40% dei PV ottiene uno Scudo e si libera dagli stati (1×/duello).'],
    s: { n: 'Latveria scatenata', cost: 3, uses: 1, dmg: 1.0, tag: 'magia', evit: false, foe: [['st', 'sigillato', 2], ['st', 'esposto', 2]], d: 'Sigilla e Espone il bersaglio per 2 round.' },
    c: ['contro', 'Contromisura', 'La prima volta che il nemico usa uno Speciale, quello viene Sigillato e Doom guadagna 1 Energia.'], tags: ['tecnologia', 'magia'] },
  'magneto': { atk: 'magnetismo', res: { tecnologia: 0.75, magnetismo: 0.75 }, vul: { tuono: 1.0 }, mind: 1.25, spdMod: 0,
    p: ['campo', 'Campo magnetico', 'Resiste a tecnologia e magnetismo; la Guardia crea uno Scudo maggiore.'],
    s: { n: 'Tempesta magnetica', cost: 2, uses: 2, dmg: 1.0, tag: 'magnetismo', evit: false, pierce: 0.3, foe: [['st', 'rallentato', 2]], d: 'Ignora il 30% della Guardia e Rallenta il bersaglio.' },
    c: ['piega', 'Piega il metallo', 'Contro la Guardia nemica il suo Assalto ignora il 40% della protezione.'], tags: ['magnetismo'] },
  'doctor-strange': { atk: 'magia', res: { magia: 0.7 }, vul: { fisico: 1.2 }, spdMod: 0,
    p: ['tempo', 'Manipolazione temporale', 'Una volta per duello, un colpo oltre il 20% dei PV massimi viene dimezzato.'],
    s: { n: 'Occhio di Agamotto', cost: 2, uses: 1, dmg: 0.7, tag: 'magia', evit: false, foe: [['st', 'sigillato', 2], ['st', 'esposto', 2]], self: [['en', 1]], d: 'Colpo arcano non schivabile; Sigilla ed Espone il bersaglio per 2 round; +1 Energia.' },
    c: ['mistico', 'Scudo mistico', 'Il primo Speciale nemico del duello infligge metà del danno.'], tags: ['magia'] },
  'thanos': { atk: 'cosmico', res: { fisico: 0.85, magia: 0.9 }, vul: {}, spdMod: 0,
    p: ['titano', 'Volontà del Titano', '+15% ai danni contro chi ha meno del 50% dei PV.'],
    s: { n: 'Lo Schiocco', cost: 3, uses: 1, dmg: 1.0, tag: 'cosmico', evit: false, exec: 0.35, d: 'Non schivabile. Se il bersaglio ha meno del 35% dei PV: Esecuzione (danno ×2,2, ignora ogni difesa).' },
    c: ['fato', 'Il fato è inevitabile', 'Una volta per partita sopravvive a un colpo letale con 1 PV.'], cMatch: true, tags: ['cosmico'] },
  'knull': { atk: 'abisso', res: { fisico: 0.85, magia: 0.9 }, vul: { tuono: 1.3 }, spdMod: 0,
    p: ['simbionte', 'Dominio dei simbionti', 'Recupera il 25% del danno inflitto come PV.'],
    s: { n: 'Abisso', cost: 3, uses: 1, dmg: 1.2, tag: 'abisso', evit: false, foe: [['st', 'sigillato', 2], ['st', 'rallentato', 2], ['en', -2]], d: 'Sigilla, Rallenta e prosciuga 2 Energia.' },
    c: ['ombra', 'Oscurità primordiale', 'La prima Schivata tentata contro di lui in ogni duello fallisce.'], tags: ['abisso'] },
  'galactus': { atk: 'cosmico', res: { fisico: 0.8, cosmico: 0.8 }, vul: { tecnologia: 1.1 }, spdMod: -26,
    p: ['fame', 'Fame di mondi', 'Entità cosmica: lento (−26 velocità), +1 Energia nei round pari; i danni crescono dell’8% a ogni round del duello (max +32%); gli stati su di lui durano 1 round in meno.'],
    s: { n: 'Banchetto di mondi', cost: 3, uses: 1, dmg: 1.1, tag: 'cosmico', evit: false, pierce: 0.5, drain: 0.5, foe: [['en', -1]], d: 'Non schivabile: ignora metà Guardia, ruba 1 Energia e si cura del 50% del danno inflitto.' },
    c: ['divora', 'Divoratore', 'La prima volta che il nemico usa uno Speciale, Galactus guadagna 1 Energia e cura il 5% dei PV.'], tags: ['cosmico'] },
  'deadpool': { atk: 'fisico', res: { fisico: 0.9 }, vul: { cosmico: 1.15 }, spdMod: 0,
    p: ['rigen', 'Rigenerazione', 'Recupera il 4% dei PV massimi a inizio round (non se Esposto).'],
    s: { n: 'Colpo di scena', cost: 1, uses: 3, dmg: 0.6, tag: 'fisico', evit: true, foe: [['en', -1]], self: [['cleanse']], d: 'Danno ridotto, ti libera dagli stati e ruba 1 Energia.' },
    c: ['quarta', 'Quarta parete', 'Il primo Speciale nemico del duello non applica alcuno stato.'], tags: ['caos'] }
};

/* ---------- Sinergie narrative e tattiche ---------- */
const SYN = [
  { ids: ['thor', 'hulk'],                     n: 'Ragnarok',            d: 'Compagni di battaglia: +1 Energia iniziale a entrambi.', en: 1 },
  { ids: ['iron-man', 'spider-man-peter-parker'], n: 'Mentore e allievo', d: 'Armatura nanotecnologica: Scudo iniziale 12 a entrambi.', shield: 12 },
  { ids: ['captain-america', 'iron-man'],     n: 'Avengers uniti',      d: 'Fronte comune: danni +5% a entrambi.', atk: 1.05 },
  { ids: ['doctor-strange', 'thor'],          n: 'Mistica e tuono',     d: 'Protezione arcana: resistenza alla Magia −10% danni.', m: { magia: 0.9 } },
  { ids: ['doctor-doom', 'magneto'],          n: 'Sovrani del metallo', d: 'Corazze e campi: Tecnologia e Magnetismo −12% danni subiti.', m: { tecnologia: 0.88, magnetismo: 0.88 } },
  { ids: ['thanos', 'galactus'],              n: 'Appetito cosmico',    d: 'Entità affamate: +1 Energia iniziale a entrambi.', en: 1 },
  { ids: ['deadpool', 'spider-man-peter-parker'], n: 'Chiacchiere in squadra', d: 'Marvel Team-Up: velocità +5 a entrambi.', spd: 5 }
];
const ROLE_ST = { avanguardia: 'power', stratega: 'intelligence', ricognitore: 'speed', difensore: 'durability', specialista: 'versatility' };

const clone = (o) => JSON.parse(JSON.stringify(o));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const r1 = (x) => Math.round(x);

/* ---------- Costruzione di un combattente (da record roster G1.5 + kit) ---------- */
function makeFighter(rec, extra) {
  const k = KIT[rec.id]; if (!k) throw new Error('kit mancante: ' + rec.id);
  const s = rec.stats, ex = extra || {};
  const pvMax = r1(60 + 0.5 * s.durability + 0.4 * s.power);
  const gm = clamp(0.52 - s.durability / 450, 0.25, 0.5);
  const f = {
    id: rec.id, name: rec.name, cls: rec.cls, power: rec.power, ideal: rec.ideal, group: rec.group, st0: s,
    pvMax, pv: pvMax, A: 12 + 0.38 * s.power, spd: s.speed + (k.spdMod || 0), spd0: s.speed + (k.spdMod || 0), en0: 1 + (s.intelligence >= 90 ? 1 : 0), gm, heal: r1(pvMax * (0.09 + s.versatility / 1500)),
    en: 1 + (s.intelligence >= 90 ? 1 : 0), stat: { dealt: 0, taken: 0, heal: 0, spec: 0, dodge: 0, guard: 0, rounds: 0, duels: 0, kos: 0 }, shield: 0, shLife: 0, st: {}, atk: k.atk, tags: k.tags || [],
    m: Object.assign({}, k.res || {}), vul: Object.assign({}, k.vul || {}),
    uses: k.s.uses, fl: {}, mfl: {}, bonus: { atk: 1, spd: 0 }, ex: ex
  };
  f.sp = { n: k.s.n, cost: k.s.cost, d: k.s.d }; f.pa = k.p; f.co = k.c; f.pp = k.pp || null; f.cp = k.cp || null;
  if (f.pa[0] === 'g_battery') { f.en0 = Math.min(ENMAX, f.en0 + f.pp.n); f.en = f.en0; }
  return f;
}
/* ---------- Squadra, sinergie ---------- */
function teamInfo(ids, recs) {
  const members = ids.map((i) => recs[i]), syn = [];
  for (const sy of SYN) if (sy.ids.every((i) => ids.indexOf(i) >= 0)) syn.push(sy);
  if (syn.length > 2) syn.length = 2; /* G1.7: al massimo due sinergie narrative per squadra (nessun accumulo) */
  let dup = false; for (let a = 0; a < members.length; a++) for (let b = a + 1; b < members.length; b++) if (sameChar(members[a], members[b])) dup = true;
  const roles = new Set(members.map((m) => m.ideal));
  const comp = roles.size === members.length && members.length >= 3;
  return { cost: members.reduce((a, m) => a + costOf(m), 0), syn, comp, dup };
}
function applyTeamBonus(f, info, withEn) {
  for (const sy of info.syn) if (sy.ids.indexOf(f.id) >= 0) {
    if (sy.en && withEn) f.en = Math.min(ENMAX, f.en + sy.en);
    if (sy.shield) { f.shield += sy.shield; f.shLife = 1; }
    if (sy.atk) f.bonus.atk *= sy.atk;
    if (sy.spd) f.spd += sy.spd;
    if (sy.m) for (const t in sy.m) f.m[t] = (f.m[t] || 1) * sy.m[t];
  }
  if (info.comp) { if (withEn) f.en = Math.min(ENMAX, f.en + 1); f.shield += COMP_SH; f.shLife = Math.max(f.shLife, 1); }
}

/* ---------- Partita a scalinata (ladder) ---------- */
const OPT = { en: 'persist', free: false, rounds: 6 };
const maxR = (M) => (M.opt && M.opt.rounds) || MAXR;
function newMatch(idsA, idsB, recs, scn, opt) {
  const mk = (ids) => { const info = teamInfo(ids, recs); return { ids: ids.slice(), info, fs: ids.map((i) => makeFighter(recs[i])), cur: 0 }; };
  const M = { rules: RULES, opt: Object.assign({}, OPT, opt || {}), scn, teams: [mk(idsA), mk(idsB)], duel: null, over: false, winner: -1, log: [], n: 0 };
  return M;
}
function startDuel(M, ia, ib) {
  const T = M.teams; if (ia != null) T[0].cur = ia; if (ib != null) T[1].cur = ib;
  const F = [T[0].fs[T[0].cur], T[1].fs[T[1].cur]];
  F.forEach((f, i) => {
    f.st = {}; f.fl = {}; f.shield = 0; f.shLife = 0; f.bonus = { atk: 1, spd: 0 }; f.m = Object.assign({}, KIT[f.id].res || {});
    f.spd = f.spd0; /* le sinergie di velocità si ricalcolano da zero a ogni duello: nessun accumulo */
    const first = !f.mfl.entered; f.mfl.entered = 1;
    const fresh = first || M.opt.en === 'reset'; if (fresh) f.en = f.en0; /* risorsa: con 'persist' l'Energia si porta dietro; bonus iniziali una sola volta per fighter */
    applyTeamBonus(f, T[i].info, fresh); f.stat.duels++;
    const ar = gp(f, 'g_armor'); if (ar) { f.shield += ar.sh; f.shLife = Math.max(f.shLife, ar.life); }
  });
  M.n++; M.duel = { round: 1, done: false, res: null, hist: [[], []] };
  return M.duel;
}
function alive(T) { return T.fs.map((f, i) => (f.pv > 0 && !f.out ? i : -1)).filter((i) => i >= 0); }
function cur(M, s) { const T = M.teams[s]; return T.fs[T.cur]; }

/* ---------- Azioni legali ---------- */
function legal(M, s) {
  const f = cur(M, s), out = ['assalto', 'guardia', 'schivata', 'recupero'];
  if (f.uses > 0 && f.en >= f.sp.cost && !(f.st.sigillato > 0)) out.push('speciale');
  return out;
}

function tagMult(M, def, tag) {
  const sc = SCN[M.scn] || {}; let m = 1;
  m *= (def.m[tag] || 1) * (def.vul[tag] || 1);
  return m;
}
function effSpd(f) { return f.spd + (f.st.rallentato > 0 ? -25 : 0); }
function effA(M, f, foe, kind) {
  const sc = SCN[M.scn] || {}; let a = f.A * f.bonus.atk;
  if (f.pa[0] === 'furia') a *= 1 + Math.min(0.4, 0.6 * (1 - f.pv / f.pvMax));
  if (f.pa[0] === 'tuono' && f.fl.last === 'assalto') a *= 1.2;
  if (f.pa[0] === 'titano' && foe.pv / foe.pvMax < 0.5) a *= 1.15;
  if (f.pa[0] === 'fame' && M.duel) a *= 1 + Math.min(0.32, 0.08 * (M.duel.round - 1));
  let q;
  if ((q = gp(f, 'g_rage'))) a *= 1 + Math.min(q.max, q.k * (1 - f.pv / f.pvMax));
  if ((q = gp(f, 'g_chain')) && f.fl.last === 'assalto') a *= 1 + q.x;
  if ((q = gp(f, 'g_hunter')) && foe.pv / foe.pvMax < q.thr) a *= 1 + q.x;
  if ((q = gp(f, 'g_ender')) && hasBad(foe)) a *= 1 + q.x;
  if (f.st.furia > 0) a *= 1.25;
  if (f.st.indebolito > 0) a *= 0.8;
  if (kind === 'assalto' && f.st.stordito > 0) a *= 0.7;
  return a;
}

/* ---------- Risoluzione di un round (pura, senza casualità) ---------- */
function resolve(M, actA, actB) {
  const D = M.duel;
  if (!D || D.done || M.over) return { rejected: true, error: 'nessun duello in corso', events: [], done: !!(D && D.done), res: null };
  for (let i = 0; i < 2; i++) { const a = i ? actB : actA; if (ACT.indexOf(a) < 0 || legal(M, i).indexOf(a) < 0) return { rejected: true, error: 'azione non legale: ' + a + ' (lato ' + i + ')', side: i, events: [], done: false, res: null }; }
  const sc = SCN[M.scn] || {}, ev = [], acts = [actA, actB];
  const F = [cur(M, 0), cur(M, 1)];
  const say = (s, t, text, o) => ev.push(Object.assign({ s, t, text }, o || {}));
  F.forEach((f, i) => { f.stat.rounds++; say(i, 'act', f.name + ' sceglie ' + AN[acts[i]], { act: acts[i] }); });
  /* inizio round */
  F.forEach((f, i) => {
    f.en = Math.min(ENMAX, f.en + 1 + (sc.en || 0));
    if (f.pa[0] === 'fame' && D.round % 2 === 0) { f.en = Math.min(ENMAX, f.en + 1); say(i, 'en', f.name + ' si nutre: +1 Energia', { v: 1 }); }
    if (f.pa[0] === 'rigen' && !(f.st.esposto > 0)) { const h = Math.min(f.pvMax - f.pv, r1(f.pvMax * 0.04)); if (h > 0) { f.pv += h; say(i, 'heal', f.name + ' si rigenera', { v: h }); } }
    { const rg = gp(f, 'g_regen'); if (rg && !(f.st.esposto > 0)) { const h = Math.min(f.pvMax - f.pv, r1(f.pvMax * rg.p)); if (h > 0) { f.pv += h; say(i, 'heal', f.name + ' si rigenera', { v: h }); } } }
    { const ch = gp(f, 'g_charge'); if (ch && D.round % ch.every === 0) { f.en = Math.min(ENMAX, f.en + ch.n); say(i, 'en', f.name + ' si carica: +' + ch.n + ' Energia', { v: ch.n }); } }
    if (sc.haz && D.round >= 2) { const d = r1(f.pvMax * sc.haz); f.pv -= d; say(i, 'dmg', 'Frammenti di Battleworld', { v: d, fx: 'haz' }); }
    if (f.st.ardente > 0) { const d = r1(f.pvMax * 0.05); f.pv -= d; say(i, 'dmg', f.name + ' brucia (Ardente)', { v: d, fx: 'haz' }); }
  });
  if (F[0].pv <= 0 || F[1].pv <= 0) return finish(M, ev, acts);
  /* costi */
  F.forEach((f, i) => { if (acts[i] === 'speciale') { f.en -= f.sp.cost; f.uses--; } });
  /* intenti offensivi */
  const off = [null, null];
  F.forEach((f, i) => {
    const o = F[1 - i], k = KIT[f.id];
    if (acts[i] === 'assalto') off[i] = { kind: 'assalto', dmg: effA(M, f, o, 'assalto'), tag: f.atk, evit: true, pierce: 0 };
    if (acts[i] === 'speciale') {
      const s = k.s, spec = { kind: 'speciale', dmg: s.dmg ? effA(M, f, o, 'speciale') * s.dmg : 0, tag: s.tag, evit: s.evit !== false, pierce: s.pierce || 0, s: s };
      if (s.exec && o.pv / o.pvMax < s.exec) { spec.dmg *= 2.2; spec.pierce = 1; spec.exec = true; }
      off[i] = spec;
    }
    if (off[i] && off[i].dmg > 0) { const op = gp(f, 'g_opener'); if (op && !f.fl.opn) { f.fl.opn = 1; off[i].dmg *= 1 + op.x; } const pr = gp(f, 'g_pierce'); if (pr) off[i].pierce = Math.max(off[i].pierce, pr.p); }
    if (off[i] && f.pa[0] === 'piega' && acts[1 - i] === 'guardia') off[i].pierce = Math.max(off[i].pierce, 0.4);
    if (off[i] && f.co[0] === 'piega' && acts[1 - i] === 'guardia') off[i].pierce = Math.max(off[i].pierce, 0.4);
  });
  /* effetti propri della Guardia (anche se nessuno attacca) */
  F.forEach((d, j) => { if (acts[j] === 'guardia') { const sh = r1((6 + d.st0.durability * 0.12 + (d.pa[0] === 'campo' ? 8 : 0)) * (sc.sh || 1)); d.shield += sh; d.shLife = 1; d.en = Math.min(ENMAX, d.en + 1 + (d.pa[0] === 'comando' ? 1 : 0) + ((gp(d, 'g_guard') || {}).en || 0)); say(j, 'shield', d.name + ' si copre', { v: sh, fx: 'guard' }); } });
  /* difese e danno in arrivo */
  const why = [null, null], taken = [0, 0], landed = [false, false], dodged = [false, false], counter = [0, 0], healCancel = [false, false], guardBlock = [false, false], guardAs = [false, false];
  F.forEach((d, j) => {
    const i = 1 - j, a = F[i], o = off[i]; if (!o || o.dmg <= 0) return;
    const tm = tagMult(M, d, o.tag), sm = (sc.tag && sc.tag[o.tag]) || 1; let dmg = o.dmg * tm * sm;
    const W = why[j] = { by: a.name, src: o.kind === 'speciale' ? o.s.n : 'Assalto', tag: o.tag, base: r1(o.dmg), steps: [], absorbed: 0 };
    const mul = (lab, x, kind) => { dmg *= x; W.steps.push({ k: kind || 'mod', lab, x }); };
    if (tm < 0.995) W.steps.push({ k: 'res', lab: d.name + ' resiste al tipo ' + o.tag, x: tm }); else if (tm > 1.005) W.steps.push({ k: 'vul', lab: d.name + ' è vulnerabile al tipo ' + o.tag, x: tm });
    if (sm !== 1) W.steps.push({ k: 'scn', lab: (SCN[M.scn] || {}).n + ': ' + o.tag, x: sm });
    if (d.st.esposto > 0) mul('Esposto', 1.25, 'st');
    const myAct = acts[j];
    /* passiva: Senso di ragno */
    if (d.pa[0] === 'senso' && o.kind === 'assalto' && !d.fl.senso) { d.fl.senso = 1; dodged[j] = true; W.out = 'evitato'; say(j, 'miss', d.name + ': Senso di ragno! Evita il colpo', { fx: 'dodge' }); return; }
    if (o.kind === 'speciale' && o.s.foe && o.s.foe.some((e) => e[0] === 'sh0')) d.shield = 0;
    if (myAct === 'schivata' && o.evit) {
      const need = effSpd(a), have = effSpd(d) + 10 + (sc.dodge || 0) + ((gp(d, 'g_dodge') || {}).b || 0);
      const shadow = a.co[0] === 'ombra' && !a.fl.ombra; if (shadow) a.fl.ombra = 1;
      if (d.st.stordito > 0 || shadow || have < need) { mul('Schivata fallita', 0.8); W.dod = { need: r1(need), have: r1(have), stun: d.st.stordito > 0, shadow }; say(j, 'note', d.name + ' non riesce a evitare il colpo', { fx: 'dodgefail' }); }
      else {
        say(j, 'miss', d.name + ' schiva il colpo', { fx: 'dodge' });
        if (a.co[0] === 'mjolnir' && o.kind === 'assalto') { mul('Martello di ritorno', 0.4); say(i, 'note', 'Il martello torna indietro e colpisce comunque', { fx: 'hit' }); }
        else { dodged[j] = true; W.out = 'evitato'; W.dod = { need: r1(need), have: r1(have) }; d.stat.dodge++; const rp = gc(d, 'g_riposte'); let rpx = 0; if (rp && !d.fl.grip) { d.fl.grip = 1; rpx = rp.x; } counter[j] = 0.3 * (1 + rpx) * effA(M, d, a, 'assalto') * tagMult(M, a, d.atk) * ((sc.tag && sc.tag[d.atk]) || 1); return; }
      }
    }
    const raw = dmg;
    if (myAct === 'guardia') {
      let gm = d.gm; if (d.pa[0] === 'comando') gm *= 0.8; const gg = gp(d, 'g_guard'); if (gg) gm *= gg.gm;
      guardBlock[j] = true; if (o.kind === 'assalto') guardAs[j] = true;
      const gx = 1 - (1 - gm) * (1 - o.pierce); mul('Guardia' + (o.pierce > 0 ? ' (ne ignora il ' + r1(o.pierce * 100) + '%)' : ''), gx, 'guard'); d.stat.guard++;
      if (d.co[0] === 'parata' && !d.fl.parata && o.kind === 'assalto') { d.fl.parata = 1; counter[j] = 0.3 * raw; say(j, 'note', d.name + ': Parata di scudo!', { fx: 'parry' }); }
      const gpy = gc(d, 'g_parry'); if (gpy && !d.fl.gparry && o.kind === 'assalto') { d.fl.gparry = 1; counter[j] += gpy.x * raw; say(j, 'note', d.name + ': ' + d.co[1] + '!', { fx: 'parry' }); }
    }
    if (myAct === 'recupero') { mul('Scoperto mentre recupera', 1.4); healCancel[j] = true; }
    /* passive/contromosse difensive */
    /* Armatura adattiva: il primo colpo di un tipo registra l'adattamento; il −20% si applica UNA sola volta, come resistenza di tipo (tagMult) dal round successivo */
    if (d.pa[0] === 'adatta' && !d.fl['ad_' + o.tag]) { d.fl['ad_' + o.tag] = 1; d.fl.pendAd = (d.fl.pendAd || []).concat(o.tag); }
    if (d.co[0] === 'mistico' && o.kind === 'speciale' && !d.fl.mistico) { d.fl.mistico = 1; mul('Scudo mistico', 0.5); say(j, 'note', d.name + ': Scudo mistico', { fx: 'ward' }); }
    { const fo = gp(d, 'g_fortify'); if (fo && d.pv / d.pvMax > fo.thr) mul(d.pa[1], 1 - fo.r, 'mod'); const cw = gc(d, 'g_ward'); if (cw && o.kind === 'speciale' && !d.fl.gward) { d.fl.gward = 1; mul(d.co[1], cw.x); say(j, 'note', d.name + ': ' + d.co[1], { fx: 'ward' }); } }
    if (d.pa[0] === 'tempo' && !d.fl.tempo && dmg > 0.2 * d.pvMax) { d.fl.tempo = 1; mul('Manipolazione temporale', 0.5); say(j, 'note', d.name + ': riavvolge il tempo (danno dimezzato)', { fx: 'time' }); }
    if (d.shield > 0) { const ab = Math.min(d.shield, dmg); d.shield -= ab; dmg -= ab; if (ab > 0) { W.absorbed = r1(ab); say(j, 'absorb', d.name + ': lo Scudo assorbe', { v: r1(ab), fx: 'absorb' }); } }
    { const rt = gc(d, 'g_retaliate'); if (rt && o.kind === 'assalto' && dmg > 0 && !d.fl.gret) { d.fl.gret = 1; counter[j] += rt.x * dmg; say(j, 'note', d.name + ': ' + d.co[1] + '!', { fx: 'parry' }); } }
    taken[j] = dmg; landed[i] = dmg > 0;
  });
  /* controffensive (contrattacchi) */
  F.forEach((f, i) => { if (counter[i] > 0) { const o = F[1 - i]; let c = counter[i]; if (o.shield > 0 && F[i].co[0] !== 'ragno') { const ab = Math.min(o.shield, c); o.shield -= ab; c -= ab; } taken[1 - i] += c; landed[i] = landed[i] || c > 0; } });
  /* applica danni */
  const dealt = [0, 0];
  for (let j = 0; j < 2; j++) {
    const d = F[j], x = r1(taken[j]); if (x <= 0) continue;
    let hit = x;
    if (d.pv - hit <= 0 && d.co[0] === 'fato' && !d.mfl.fato) { d.mfl.fato = 1; hit = d.pv - 1; say(j, 'note', d.name + ': il fato è inevitabile — resta in piedi', { fx: 'fate' }); }
    else if (d.pv - hit <= 0 && d.co[0] === 'g_survive' && !d.mfl.surv) { d.mfl.surv = 1; hit = d.pv - 1; say(j, 'note', d.name + ': ' + d.co[1] + ' — resta in piedi', { fx: 'fate' }); }
    d.pv -= hit; dealt[1 - j] = hit;
    say(j, 'dmg', d.name + ' subisce', { v: hit, fx: off[1 - j] && off[1 - j].kind === 'speciale' ? 'special' : 'hit', tag: off[1 - j] && off[1 - j].tag, why: why[j] ? Object.assign({ final: hit }, why[j]) : { by: F[1 - j].name, src: 'Contrattacco', base: hit, steps: [], absorbed: 0, final: hit } });
    F[1 - j].stat.dealt += hit; d.stat.taken += hit;
    if (d.pa[0] === 'furia' || true) { /* hook reattivi */ }
  }
  /* ===== G1.6.2 — effetti simultanei in FASI deterministiche. Nessun lato è elaborato «per primo»:
     F1 danni (sopra, già simultanei) · F2 stati e risorse inflitti dagli Speciali · F3 reazioni (contromosse) ·
     F4 risorse: Energia come SOMMA dei delta poi limitata una sola volta (0…5), cure in ordine di fonte fisso e per-combattente ·
     F5 purghe e trigger: Piano di riserva e «libera dagli stati» agiscono DOPO tutti gli stati del round. */
  const dE = [0, 0], dH = [[], []], purge = [false, false];
  /* F2 — stati da Assalto (passiva g_hit) */
  F.forEach((f, i) => { const gh = gp(f, 'g_hit'); if (gh && acts[i] === 'assalto' && dealt[i] > 0 && !f.fl.ghit) { f.fl.ghit = 1; applyOp(M, F[1 - i], 1 - i, ['st', gh.st, gh.dur], say); } });
  /* F2 — Speciali */
  F.forEach((f, i) => {
    const o = F[1 - i];
    if (acts[i] !== 'speciale') return;
    const s = KIT[f.id].s; f.stat.spec++; say(i, 'special', f.name + ' usa ' + s.n, { fx: 'cast', tag: s.tag, desc: s.d, cost: s.cost });
    const landedOk = !(s.dmg > 0) || (taken[1 - i] > 0 || (dealt[i] > 0));
    const noStatus = o.co[0] === 'quarta' && !o.fl.quarta && (o.fl.quarta = 1);
    if (s.foe && landedOk && !noStatus) for (const e of s.foe) { if (e[0] === 'en') { dE[1 - i] += e[1]; say(1 - i, 'en', o.name + (e[1] > 0 ? ' +' : ' ') + e[1] + ' Energia', { v: e[1] }); } else applyOp(M, o, 1 - i, e, say); }
    else if (s.foe && noStatus) say(1 - i, 'note', o.name + ': Quarta parete — nessun effetto', { fx: 'ward' });
    if (s.self) for (const e of s.self) { if (e[0] === 'en') { dE[i] += e[1]; say(i, 'en', f.name + ' +' + e[1] + ' Energia', { v: e[1] }); } else if (e[0] === 'cleanse') purge[i] = true; else if (e[0] === 'heal') dH[i].push({ v: r1(f.pvMax * e[1]), t: f.name + ' si rigenera' }); else applyOp(M, f, i, e, say); }
    if (s.drain && dealt[i] > 0) dH[i].push({ v: r1(dealt[i] * s.drain), t: f.name + ' divora' });
  });
  /* F3 — reazioni al nemico che ha usato uno Speciale (ognuno solo su di sé o sull'autore) */
  F.forEach((f, i) => {
    const o = F[1 - i]; if (acts[i] !== 'speciale') return;
    if (o.co[0] === 'contro' && !o.fl.contro) { o.fl.contro = 1; applyOp(M, f, i, ['st', 'sigillato', 1], say); dE[1 - i] += 1; say(1 - i, 'note', o.name + ': Contromisura', { fx: 'ward' }); }
    if (o.co[0] === 'scan' && !o.fl.scan) { o.fl.scan = 1; o.shield += 12; o.shLife = 1; say(1 - i, 'shield', o.name + ': Scansione tattica', { v: 12, fx: 'guard' }); }
    if (o.co[0] === 'muro' && !o.fl.muro && taken[1 - i] > 0) { o.fl.muro = 1; o.st.furia = 2; o.fl.newst = (o.fl.newst || []).concat('furia'); say(1 - i, 'status', o.name + ' si infuria', { fx: 'rage', st: 'furia' }); }
    { const cx = o.cp; if (o.co[0] === 'g_punish' && !o.fl.gpun) { o.fl.gpun = 1; applyOp(M, f, i, ['st', cx.st, cx.dur], say); dE[1 - i] += cx.en; say(1 - i, 'note', o.name + ': ' + o.co[1], { fx: 'ward' }); }
      if (o.co[0] === 'g_aegis' && !o.fl.gaeg) { o.fl.gaeg = 1; o.shield += cx.v; o.shLife = Math.max(o.shLife, 1); say(1 - i, 'shield', o.name + ': ' + o.co[1], { v: cx.v, fx: 'guard' }); }
      if (o.co[0] === 'g_enrage' && !o.fl.genr && taken[1 - i] > 0) { o.fl.genr = 1; applyOp(M, o, 1 - i, ['st', 'furia', cx.dur], say); }
      if (o.co[0] === 'g_siphon' && !o.fl.gsip) { o.fl.gsip = 1; dE[1 - i] += cx.en; dH[1 - i].push({ v: r1(o.pvMax * cx.heal), t: o.name + ': ' + o.co[1] }); } }
    if (o.co[0] === 'divora' && !o.fl.divora) { o.fl.divora = 1; dE[1 - i] += 1; dH[1 - i].push({ v: r1(o.pvMax * 0.05), t: o.name + ' divora l’energia' }); }
  });
  /* F3b — contromossa «g_brace»: parata di un Assalto con la Guardia */
  F.forEach((f, j) => { const cb = gc(f, 'g_brace'); if (cb && guardAs[j] && !f.fl.gbr) { f.fl.gbr = 1; applyOp(M, F[1 - j], 1 - j, ['st', cb.st, cb.dur], say); say(j, 'note', f.name + ': ' + f.co[1], { fx: 'ward' }); } });
  /* F4 — risorse */
  F.forEach((f, i) => {
    { const lc = gp(f, 'g_leech'); if (lc && dealt[i] > 0) dH[i].push({ v: r1(dealt[i] * lc.p), t: f.name + ': ' + f.pa[1] }); }
    if (f.pa[0] === 'simbionte' && dealt[i] > 0) dH[i].push({ v: r1(dealt[i] * 0.25), t: f.name + ' si nutre del colpo' });
    if (acts[i] === 'recupero') {
      const base = f.heal * (sc.rec || 1);
      if (!healCancel[i]) { dH[i].push({ v: r1(base), t: f.name + ' recupera', rec: 1 }); dE[i] += 2; say(i, 'en', f.name + ' si ricarica: +2 Energia', { v: 2 }); }
      else { dE[i] += 1; say(i, 'note', 'Recupero interrotto dal colpo', { fx: 'cancel' }); }
    }
    for (const h of dH[i]) { const x = Math.min(f.pvMax - f.pv, h.v); if (x > 0) { f.pv += x; if (h.rec) f.stat.heal += x; say(i, 'heal', h.t, { v: x, fx: 'heal' }); } }
    f.en = clamp(f.en + dE[i], 0, ENMAX);
  });
  /* F5 — purghe e trigger (dopo tutti gli stati inflitti nel round) */
  F.forEach((f, i) => {
    if (f.pa[0] === 'adatta' && f.fl.pendAd) { for (const t of f.fl.pendAd) { f.m[t] = (f.m[t] || 1) * 0.8; } f.fl.pendAd = null; }
    if (f.pa[0] === 'piano' && !f.fl.piano && f.pv > 0 && f.pv / f.pvMax < 0.4) { f.fl.piano = 1; f.shield += 25; f.shLife = 2; purge[i] = true; say(i, 'shield', f.name + ': Piano di riserva', { v: 25, fx: 'guard' }); }
    { const gs = gp(f, 'g_stand'); if (gs && !f.fl.stand && f.pv > 0 && f.pv / f.pvMax < gs.thr) { f.fl.stand = 1; f.shield += gs.sh; f.shLife = 2; purge[i] = true; say(i, 'shield', f.name + ': ' + f.pa[1], { v: gs.sh, fx: 'guard' }); } }
    if (purge[i]) { f.st = {}; if (acts[i] === 'speciale' && KIT[f.id].s.self && KIT[f.id].s.self.some((e) => e[0] === 'cleanse')) say(i, 'note', f.name + ' si libera dagli stati', { fx: 'cleanse' }); }
    f.fl.last = acts[i];
  });
  return finish(M, ev, acts);
}
function applyOp(M, t, s, e, say) {
  const k = e[0];
  if (k === 'st') { const im = gp(t, 'g_immune'); if (im && im.list.indexOf(e[1]) >= 0) { say(s, 'note', t.name + ' è immune a ' + ST[e[1]].n, { fx: 'ward' }); return; } }
  if (k === 'st' && t.pa[0] === 'fame') { const dur = e[2] - 1; if (dur <= 0) { say(s, 'note', t.name + ' (entità cosmica) ignora ' + ST[e[1]].n, { fx: 'ward' }); return; } e = [e[0], e[1], dur]; }
  if (k === 'st') { t.st[e[1]] = Math.max(t.st[e[1]] || 0, e[2]); t.fl.newst = (t.fl.newst || []).concat(e[1]); say(s, 'status', t.name + ': ' + ST[e[1]].n, { st: e[1], fx: 'status' }); }
  else if (k === 'en') { t.en = clamp(t.en + e[1], 0, ENMAX); say(s, 'en', t.name + (e[1] > 0 ? ' +' : ' ') + e[1] + ' Energia', { v: e[1] }); }
  else if (k === 'shield') { t.shield += r1(e[1] * ((SCN[M.scn] || {}).sh || 1)); t.shLife = 1; say(s, 'shield', t.name + ' si protegge', { v: e[1], fx: 'guard' }); }
  else if (k === 'sh0') { if (t.shield > 0) { say(s, 'note', 'Scudo spezzato', { fx: 'break' }); } t.shield = 0; }
  else if (k === 'cleanse') { t.st = {}; say(s, 'note', t.name + ' si libera dagli stati', { fx: 'cleanse' }); }
}
function finish(M, ev, acts) {
  const D = M.duel, F = [cur(M, 0), cur(M, 1)];
  /* fine round: stati e scudi */
  F.forEach((f) => {
    for (const k in f.st) { if (f.fl.newst && f.fl.newst.indexOf(k) >= 0) continue; f.st[k]--; if (f.st[k] <= 0) delete f.st[k]; }
    f.fl.newst = null;
    if (f.shield > 0) { f.shLife--; if (f.shLife <= 0) f.shield = 0; }
  });
  D.hist[0].push(acts[0]); D.hist[1].push(acts[1]);
  const ko = F.map((f) => f.pv <= 0);
  let end = ko[0] || ko[1] || D.round >= maxR(M), res = null;
  if (end) {
    let w = -1;
    if (ko[0] && ko[1]) w = -1; else if (ko[0]) w = 1; else if (ko[1]) w = 0; else { const p0 = F[0].pv / F[0].pvMax, p1 = F[1].pv / F[1].pvMax; w = p0 > p1 + 1e-9 ? 0 : p1 > p0 + 1e-9 ? 1 : F[0].pv > F[1].pv ? 0 : F[1].pv > F[0].pv ? 1 : -1; } /* a parità esatta: pareggio, nessun vantaggio di lato */
    res = { winner: w, ko: ko[0] || ko[1], byPoints: !(ko[0] || ko[1]), round: D.round }; D.done = true; D.res = res;
    F.forEach((f, i) => { if (w !== i) { f.out = true; f.pv = Math.min(f.pv, 0); } else if (ko[1 - i]) f.stat.kos++; });
    ev.push({ s: w, t: 'end', text: w < 0 ? (ko[0] && ko[1] ? 'Scambio fatale: entrambi fuori' : 'Parità esatta: nessun vincitore, entrambi fuori') : F[w].name + (ko[0] || ko[1] ? ' vince il duello per KO' : ' vince il duello ai punti (più PV in percentuale)') });
    const T = M.teams; if (T.some((t) => alive(t).length === 0)) { M.over = true; const a0 = alive(T[0]).length, a1 = alive(T[1]).length; M.winner = a0 === 0 && a1 === 0 ? -1 : a0 === 0 ? 1 : 0; }
    else if (w >= 0) { const W = F[w]; const miss = W.pvMax - W.pv; W.pv += r1(miss * 0.2); }
  } else D.round++;
  return { events: ev, done: D.done, res };
}
/* dopo un duello concluso: prossimi combattenti (chi è fuori viene sostituito dal successivo vivo) */
function nextIdx(M, s) { const T = M.teams[s], f = T.fs[T.cur]; if (f.pv > 0 && !f.out) return T.cur; const a = alive(T); return a.length ? a[0] : -1; }
function advance(M, pa, pb) {
  if (M.over) return false;
  const ok = (s, i) => i != null && M.teams[s].fs[i] && M.teams[s].fs[i].pv > 0 && !M.teams[s].fs[i].out;
  startDuel(M, ok(0, pa) ? pa : nextIdx(M, 0), ok(1, pb) ? pb : nextIdx(M, 1)); return true;
}
function needsPick(M, s) { const T = M.teams[s], f = T.fs[T.cur]; return !M.over && (f.pv <= 0 || !!f.out) && alive(T).length > 1; }

/* ---------- Valutazione statica e CPU ---------- */
function evalSide(M, s) {
  const me = cur(M, s), fo = cur(M, 1 - s);
  let v = 100 * (Math.max(0, me.pv) / me.pvMax - Math.max(0, fo.pv) / fo.pvMax);
  v += 3 * (me.en - fo.en) + 0.04 * (me.shield - fo.shield);
  v += (me.uses > 0 ? 4 : 0) - (fo.uses > 0 ? 4 : 0);
  const bad = (f) => (f.st.stordito ? 10 : 0) + (f.st.esposto ? 9 : 0) + (f.st.rallentato ? 5 : 0) + (f.st.sigillato ? 7 : 0) - (f.st.furia ? 7 : 0);
  v -= bad(me) - bad(fo);
  if (me.pv <= 0) v -= 1000; if (fo.pv <= 0) v += 1000;
  return v;
}
/* clone leggero per le simulazioni di anteprima/CPU: resolve() modifica solo i combattenti in campo, M.duel e gli esiti; gli altri restano condivisi in sola lettura */
function lclone(M) {
  return { rules: M.rules, opt: M.opt, scn: M.scn, duel: clone(M.duel), over: M.over, winner: M.winner, log: M.log, n: M.n,
    teams: M.teams.map((T) => ({ ids: T.ids, info: T.info, cur: T.cur, fs: T.fs.map((f, i) => (i === T.cur ? clone(f) : f)) })) };
}
function sim(M, a, b) { const C = lclone(M); const r = resolve(C, a, b); return { M: C, r }; }
function payoff(M, s, depth) {
  const mine = legal(M, s), theirs = legal(M, 1 - s), P = [];
  for (const a of mine) {
    const row = [];
    for (const b of theirs) {
      const { M: C, r } = sim(M, s === 0 ? a : b, s === 0 ? b : a);
      let v = evalSide(C, s);
      if (depth > 1 && !r.done && C.duel) { const sub = payoff(C, s, depth - 1); v = 0.55 * v + 0.45 * maximin(sub.P); }
      row.push(v);
    }
    P.push(row);
  }
  return { mine, theirs, P };
}
function maximin(P) { return Math.max.apply(null, P.map((r) => Math.min.apply(null, r))); }
/* equilibrio approssimato (gioco a somma zero) con gioco fittizio */
function nash(P, it) {
  const n = P.length, m = P[0].length, cr = new Array(n).fill(0), cc = new Array(m).fill(0);
  let rr = 0, cc0 = 0; const R = new Array(n).fill(0), C = new Array(m).fill(0);
  for (let t = 0; t < it; t++) {
    let bi = 0, bv = -1e9; for (let i = 0; i < n; i++) { let v = 0; for (let j = 0; j < m; j++) v += P[i][j] * C[j]; if (v > bv) { bv = v; bi = i; } }
    let bj = 0, wv = 1e9; for (let j = 0; j < m; j++) { let v = 0; for (let i = 0; i < n; i++) v += P[i][j] * R[i]; if (v < wv) { wv = v; bj = j; } }
    R[bi]++; C[bj]++;
  }
  const sr = R.reduce((a, b) => a + b, 0), sc2 = C.reduce((a, b) => a + b, 0);
  return { x: R.map((v) => v / sr), y: C.map((v) => v / sc2) };
}
function rng(seed) { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
/* CPU «Recluta» (G1.6.2): regole semplici ma leggibili, senza simulare gli esiti: legge lo stato (PV, Energia, stati) e la CONDOTTA dell'avversario
   (le sue azioni passate nel duello, mai quella segreta del round) e pesa le risposte ovvie; resta volutamente imprecisa (rumore e nessuna previsione). */
function reclutaAction(M, s, mine, rnd) {
  const f = cur(M, s), o = cur(M, 1 - s), hist = M.duel.hist[1 - s], last = hist[hist.length - 1];
  const cnt = (a) => hist.filter((h) => h === a).length, n = Math.max(1, hist.length);
  const w = { assalto: 4, guardia: 2, schivata: 1.5, recupero: 0.8, speciale: 0 };
  const hp = f.pv / f.pvMax, ohp = o.pv / o.pvMax;
  if (hist.length) {
    if (cnt('assalto') / n >= 0.5) { w.guardia += 3; w.schivata += effSpd(f) + 10 >= effSpd(o) ? 2 : 0; }
    if (last === 'recupero') w.assalto += 4;           /* chi recupera è scoperto (+40% danni) */
    if (last === 'guardia') { w.recupero += 2; w.assalto -= 1.5; }  /* contro la Guardia l'Assalto è sprecato */
    if (last === 'schivata') { w.guardia += 1; w.assalto -= 0.5; }
    if (cnt('speciale') > 0 && mine.indexOf('speciale') < 0) w.guardia += 0.5;
  }
  if (hp < 0.35) { w.recupero += 3; w.guardia += 2; w.assalto -= 1; }
  if (ohp < 0.3) w.assalto += 2.5;                                  /* finisci l'avversario */
  if (o.st.esposto > 0 || o.st.stordito > 0) w.assalto += 2.5;
  if (f.st.stordito > 0) { w.schivata = 0; w.assalto *= 0.6; w.guardia += 2; }
  if (mine.indexOf('speciale') >= 0) w.speciale = (f.uses > 0 ? 3 : 0) + (f.en >= 4 ? 2 : 0) + (o.st.esposto > 0 ? 1.5 : 0);
  let t = 0; for (const k of mine) { w[k] = Math.max(0.15, w[k]); t += w[k]; }
  let x = rnd() * t; for (const k of mine) { x -= w[k]; if (x <= 0) return k; } return 'assalto';
}
/* mem: { hist: [azioni dell'avversario in questo duello], rnd } */
function cpuAction(M, s, level, rnd) {
  const mine = legal(M, s); rnd = rnd || Math.random;
  if (level === 'recluta') return reclutaAction(M, s, mine, rnd);
  if (level === 'maestro') level = 'stratega'; else if (level === 'stratega_old') level = 'agente';
  const pf = payoff(M, s, level === 'stratega' ? 2 : 1);
  const hist = M.duel.hist[1 - s], prior = pf.theirs.map((a) => 1 + hist.filter((h) => h === a).length * 1.5);
  const ps = prior.reduce((a, b) => a + b, 0), model = prior.map((p) => p / ps);
  let w;
  if (level === 'stratega') { const eq = nash(pf.P, 300); w = model.map((p, j) => 0.5 * p + 0.5 * eq.y[j]); } else w = model;
  let best = 0, bv = -1e9;
  pf.P.forEach((row, i) => { let v = 0; for (let j = 0; j < row.length; j++) v += row[j] * w[j]; if (v > bv) { bv = v; best = i; } });
  return pf.mine[best];
}
/* ordine di schieramento: simula scalinate con CPU 'stratega' e sceglie l'ordine con la media migliore (maximin sugli ordini avversari) */
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
function playMatch(M, la, lb, rnd, hook) {
  let guard = 0; const L = [la, lb];
  while (!M.over && guard++ < 12) {
    let p0 = null, p1 = null;
    if (M.duel && M.opt.free) { if (needsPick(M, 0)) p0 = cpuReplace(M, 0, la, rnd); if (needsPick(M, 1)) p1 = cpuReplace(M, 1, lb, rnd); }
    advance(M, p0, p1); const D = M.duel; let rg = 0;
    while (!D.done && rg++ < 12) {
      const pick = (s) => (typeof L[s] === 'function' ? L[s](M, s, rnd) : cpuAction(M, s, L[s], rnd));
      const a = pick(0), b = pick(1); const r = resolve(M, a, b); if (r.rejected) throw new Error(r.error);
      if (hook) hook(M, a, b, r);
    }
  }
  return M.winner;
}
/* Sostituzione (modalità 'free'): chi ha perso il duello sceglie chi entra. Proxy economico: duello a politica fissa (Speciale se possibile, altrimenti Assalto) contro i possibili entranti. */
function proxyDuel(M, s, ci, oi) {
  const C = clone(M); startDuel(C, s === 0 ? ci : oi, s === 0 ? oi : ci);
  for (let k = 0; k < 3 && !C.duel.done; k++) { const pol = (t) => (legal(C, t).indexOf('speciale') >= 0 ? 'speciale' : 'assalto'); resolve(C, pol(0), pol(1)); }
  const me = cur(C, s), fo = cur(C, 1 - s);
  return 100 * (Math.max(0, me.pv) / me.pvMax - Math.max(0, fo.pv) / fo.pvMax);
}
function cpuReplace(M, s, level, rnd) {
  const T = M.teams[s], cand = alive(T); if (cand.length <= 1) return cand[0];
  if (level === 'recluta') return cand[Math.floor(rnd() * cand.length)];
  const O = M.teams[1 - s], oc = needsPick(M, 1 - s) ? alive(O) : [O.cur];
  let best = cand[0], bv = -1e9;
  for (const c of cand) {
    const sc = oc.map((o) => proxyDuel(M, s, c, o)), mean = sc.reduce((a, b) => a + b, 0) / sc.length, mn = Math.min.apply(null, sc);
    const v = level === 'stratega' ? 0.5 * mean + 0.5 * mn : mean; if (v > bv) { bv = v; best = c; }
  }
  return best;
}
/* Ordine di schieramento. G1.6.2: il costo NON dipende dal numero di combattenti ma era 36 partite con CPU 'agente' (≈1,1 s su desktop):
   'agente' → 6×6 ordini con partite rapide (politica Recluta, 3 ripetizioni); 'stratega' → preselezione rapida dei 3 ordini migliori, poi verifica con CPU Agente. */
function orderScore(pa, pb, ids, oppIds, recs, scn, pol, reps, rnd) {
  let v = 0; for (let r = 0; r < reps; r++) {
    const M = newMatch(pa.map((i) => ids[i]), pb.map((i) => oppIds[i]), recs, scn); const w = playMatch(M, pol, pol, rnd);
    const rem = (T) => T.fs.reduce((a, f) => a + (f.out ? 0 : Math.max(0, f.pv) / f.pvMax), 0); v += (w === 0 ? 10 : w === 1 ? -10 : 0) + rem(M.teams[0]) - rem(M.teams[1]);
  } return v / reps;
}
function cpuOrder(ids, oppIds, recs, scn, level, rnd) {
  if (level === 'recluta') { const o = ids.map((x, i) => i); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }
  const worstOf = (pa, pol, reps) => { let worst = 1e9; for (const pb of PERMS) { const v = orderScore(pa, pb, ids, oppIds, recs, scn, pol, reps, rnd); if (v < worst) worst = v; } return worst; };
  const quick = PERMS.map((pa) => ({ pa, w: worstOf(pa, 'recluta', 3) })).sort((x, y) => y.w - x.w);
  if (level !== 'stratega') return quick[0].pa;
  let best = quick[0].pa, bv = -1e9; for (const q of quick.slice(0, 3)) { const w = worstOf(q.pa, 'agente', 1); if (w > bv) { bv = w; best = q.pa; } }
  return best;
}
function legalTeams(pool, recs, budget) {
  const out = [], n = pool.length;
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) {
    const ids = [pool[a], pool[b], pool[c]], cost = ids.reduce((x, i) => x + costOf(recs[i]), 0);
    if (cost <= (budget || BUDGET) && !teamInfo(ids, recs).dup) out.push(ids);
  }
  return out;
}
/* ---------- Scelta della squadra CPU: SCALABILE (G1.6.2) ----------
 * Enumerare tutte le terne e confrontarle a coppie cresce come n³ (e n² duelli): 12 → 220 terne / 132 duelli, 120 → 280.840 terne / 14.280 duelli.
 * Qui il costo è LIMITATO dal budget di calcolo, indipendente da n: (1) valore di ogni combattente contro ≤K riferimenti (n·K duelli, K fisso),
 * (2) rosa ristretta ai migliori M per valore (e ai più economici, per restare dentro il budget di reclutamento), (3) solo le terne della rosa ristretta. */
function randomTeam(pool, recs, budget, rnd) {
  const n = pool.length, b = budget || BUDGET;
  for (let t = 0; t < 400; t++) {
    const a = Math.floor(rnd() * n); let c1 = Math.floor(rnd() * n), c2 = Math.floor(rnd() * n);
    if (c1 === a || c2 === a || c1 === c2) continue;
    const ids = [pool[a], pool[c1], pool[c2]]; if (ids.reduce((x, i) => x + costOf(recs[i]), 0) <= b && !teamInfo(ids, recs).dup) return ids;
  }
  return pool.slice().sort((x, y) => costOf(recs[x]) - costOf(recs[y])).slice(0, 3);
}
function duelValue(a, b, recs, scn, rnd) {
  const M = newMatch([a], [b], recs, scn); const w = playMatch(M, 'agente', 'agente', rnd), f0 = M.teams[0].fs[0], f1 = M.teams[1].fs[0];
  return (w === 0 ? 1 : w === 1 ? 0 : 0.5) + 0.25 * (Math.max(0, f0.pv) / f0.pvMax - Math.max(0, f1.pv) / f1.pvMax);
}
/* opt: { refs: id[] avversari noti (Stratega) , K: riferimenti (default 6), M: rosa ristretta (default 18), maxDuels: tetto assoluto di duelli (default 400) } → { ids, stats } */
function cpuPickTeam(pool, recs, scn, level, rnd, opt) {
  opt = opt || {}; const t0 = Date.now(), st = { n: pool.length, duels: 0, teams: 0, shortlist: 0, ms: 0 };
  if (level === 'recluta' || pool.length <= 3) { const ids = pool.length <= 3 ? pool.slice() : randomTeam(pool, recs, opt.budget, rnd); st.ms = Date.now() - t0; return { ids, stats: st }; }
  const cap = opt.maxDuels || 300, K = Math.min(opt.K || 6, Math.max(2, Math.floor(cap / pool.length))), Mx = opt.M || 18; /* K cala al crescere di n: ogni combattente è valutato con lo stesso numero di riferimenti */
  let refs = (opt.refs && opt.refs.length) ? opt.refs.slice(0, K) : null;
  if (!refs) { refs = []; const used = {}; while (refs.length < Math.min(K, pool.length) && st.duels < 5000) { const i = Math.floor(rnd() * pool.length); if (!used[i]) { used[i] = 1; refs.push(pool[i]); } st.duels++; } st.duels = 0; }
  const val = {}; let budgetLeft = cap;
  for (const f of pool) {
    let v = 0, k = 0; for (const r of refs) { if (r === f) continue; if (budgetLeft-- <= 0) break; v += duelValue(f, r, recs, scn, rnd); st.duels++; k++; }
    val[f] = k ? v / k : 0.5;
  }
  const score = (f) => val[f] + 0.012 * Math.min(costOf(recs[f]), 8);
  const ranked = pool.slice().sort((x, y) => score(y) - score(x) || (x < y ? -1 : 1));
  const cheap = pool.slice().sort((x, y) => costOf(recs[x]) - costOf(recs[y]) || (x < y ? -1 : 1)).slice(0, 4);
  const short = ranked.slice(0, Mx); cheap.forEach((c) => { if (short.indexOf(c) < 0) short.push(c); }); st.shortlist = short.length;
  let best = null, bv = -1e9; const b = opt.budget || BUDGET;
  for (let i = 0; i < short.length; i++) for (let j = i + 1; j < short.length; j++) for (let k = j + 1; k < short.length; k++) {
    const T = [short[i], short[j], short[k]]; const info = teamInfo(T, recs); if (info.cost > b || info.dup) continue; st.teams++;
    let v = (val[T[0]] + val[T[1]] + val[T[2]]) / 3 + 0.002 * info.cost + 0.06 * info.syn.length + (info.comp ? 0.03 : 0) + rnd() * 0.02;
    if (v > bv) { bv = v; best = T; }
  }
  if (!best) best = randomTeam(pool, recs, b, rnd);
  st.ms = Date.now() - t0; return { ids: best, stats: st };
}
/* conteggio delle terne legali senza costruirle (per la diagnostica di scala) */
function countLegalTeams(pool, recs, budget) {
  const c = pool.map((i) => costOf(recs[i])).sort((a, b) => a - b), b = budget || BUDGET; let n = 0;
  for (let i = 0; i < c.length; i++) { if (c[i] * 3 > b) break; for (let j = i + 1; j < c.length; j++) { if (c[i] + c[j] * 2 > b) break; for (let k = j + 1; k < c.length; k++) { if (c[i] + c[j] + c[k] > b) break; n++; } } } return n;
}
/* l'API pubblica */
/* ---------- Anteprima (senza rivelare la scelta della CPU) ---------- */
function forecast(M, s, act) {
  const me0 = cur(M, s), fo0 = cur(M, 1 - s), rows = [];
  for (const b of legal(M, 1 - s)) {
    const C = clone(M), r = resolve(C, s === 0 ? act : b, s === 0 ? b : act); if (r.rejected) continue;
    const me = cur(C, s), fo = cur(C, 1 - s), stNew = (f, f0) => Object.keys(f.st).filter((k) => !(f0.st[k] > 0));
    /* G1.6.2: i valori vengono dagli EVENTI (danni effettivi, cure, assorbito), non dalla differenza dei PV: l'eliminazione ai punti azzera i PV ma non è danno né KO */
    const sum = (t, side) => r.events.filter((e) => e.t === t && e.s === side).reduce((x, e) => x + (e.v || 0), 0);
    const res = r.res, ko = res ? [!!res.ko && (me.pv <= 0), !!res.ko && (fo.pv <= 0)] : [false, false];
    const koMe = me.pv <= 0 && !!(res && res.ko) , koFoe = fo.pv <= 0 && !!(res && res.ko);
    let out = 'nessuno';
    if (res) out = res.ko ? (koMe && koFoe ? 'ko-doppio' : koFoe ? 'ko-vinci' : 'ko-perdi') : (res.winner < 0 ? 'parita' : res.winner === s ? 'punti-vinci' : 'punti-perdi');
    rows.push({ foe: b, dealt: sum('dmg', 1 - s), taken: sum('dmg', s), healMe: sum('heal', s), healFoe: sum('heal', 1 - s), absorbed: sum('absorb', 1 - s), en: me.en - me0.en, myNew: stNew(me, me0), foeNew: stNew(fo, fo0), ko: [koMe, koFoe], outcome: out, byPoints: !!(res && !res.ko), shield: r1(me.shield) });
  }
  const sp = me0.sp, info = { cost: act === 'speciale' ? sp.cost : 0, gain: act === 'guardia' ? 1 + (me0.pa[0] === 'comando' ? 1 : 0) + ((gp(me0, 'g_guard') || {}).en || 0) : act === 'recupero' ? 2 : 0, usesLeft: act === 'speciale' ? me0.uses - 1 : null };
  const risks = [];
  const need = effSpd(fo0), have = effSpd(me0) + 10 + ((SCN[M.scn] || {}).dodge || 0);
  if (act === 'schivata') risks.push(have >= need && !(me0.st.stordito > 0) ? 'Velocità sufficiente per evitare un colpo evitabile (' + r1(have) + ' contro ' + r1(need) + ')' : 'Velocità insufficiente o Stordimento: la Schivata fallisce (' + r1(have) + ' contro ' + r1(need) + ')');
  if (act === 'recupero') risks.push('Se vieni colpito, il Recupero è interrotto e il danno aumenta del 40%');
  if (act === 'guardia') risks.push('Non infligge danni; lo Scudo dura fino a fine round');
  if (act === 'assalto' && me0.st.stordito > 0) risks.push('Stordito: Assalto −30%');
  if (act === 'speciale') risks.push(sp.n + ': ' + sp.d);
  return { act, rows, info, risks, lastRound: !!(M.duel && M.duel.round >= maxR(M)), round: M.duel ? M.duel.round : 0, maxRounds: maxR(M) };
}
/* Anteprima ASSISTITA: valuta ogni azione legale contro TUTTE le risposte legali della CPU (nessuna conoscenza della sua scelta segreta).
   rating 0-100 = media tra esito medio e peggiore (indicativo, stessa funzione di valutazione della CPU Agente). */
function advise(M, s) {
  const pf = payoff(M, s, 1), rows = {}; let best = -1e9, rec = null;
  pf.mine.forEach((a, i) => { const r = pf.P[i], worst = Math.min.apply(null, r), mean = r.reduce((x, y) => x + y, 0) / r.length, bst = Math.max.apply(null, r), sc = 0.5 * mean + 0.5 * worst;
    rows[a] = { worst: r1(worst), mean: r1(mean), best: r1(bst), rating: clamp(r1(50 + sc / 3), 0, 100), score: sc }; if (sc > best) { best = sc; rec = a; } });
  const ws = pf.mine.map((a) => rows[a].worst), wMax = Math.max.apply(null, ws), wMin = Math.min.apply(null, ws);
  pf.mine.forEach((a) => { const x = rows[a]; x.label = a === rec ? 'consigliata' : (x.worst >= wMax - 1e-9 && wMax - wMin > 15) ? 'sicura' : (x.worst <= wMin + 1e-9 && x.best - x.worst > 40) ? 'rischiosa' : 'equilibrata'; delete x.score; });
  return { rec, rows };
}
function summary(M) {
  return M.teams.map((T, s) => T.fs.map((f) => ({ side: s, id: f.id, name: f.name, pv: Math.max(0, r1(f.pv)), pvMax: f.pvMax, out: !!f.out || f.pv <= 0, dealt: f.stat.dealt, taken: f.stat.taken, heal: f.stat.heal, spec: f.stat.spec, dodge: f.stat.dodge, guard: f.stat.guard, rounds: f.stat.rounds, duels: f.stat.duels, kos: f.stat.kos })));
}
/* G1.7 — caricamento dei kit dei 120 combattenti (data/kits120.json): idempotente. data = { kits:{id:{kit,dossier}}, pilots:{id:dossier}, syn:[…], costadj:{id:±n}, rev } */
let KITS_LOADED = null;
function loadKits(data) {
  if (KITS_LOADED) { for (const sy of KITS_LOADED.syn) { const ix = SYN.indexOf(sy); if (ix >= 0) SYN.splice(ix, 1); } }
  const syn = (data.syn || []).map((x) => Object.assign({}, x));
  for (const id in data.kits) { KIT[id] = data.kits[id].kit; DOSS[id] = data.kits[id].dossier; }
  for (const id in (data.pilots || {})) DOSS[id] = data.pilots[id];
  for (const sy of syn) SYN.push(sy);
  for (const id in (data.costadj || {})) COSTADJ[id] = data.costadj[id];
  KITS_LOADED = { syn };
  return { kits: Object.keys(KIT).length, syn: SYN.length };
}
const API = { loadKits, DOSS, REV, sameChar, hasBad, advise, cpuPickTeam, randomTeam, countLegalTeams, duelValue, forecast, summary, needsPick, cpuReplace, proxyDuel, OPT, RULES, MAXR, maxR, ENMAX, ACT, AN, ST, COST, COSTADJ, costOf, BUDGET, SCN, KIT, SYN, makeFighter, teamInfo, newMatch, startDuel, advance, legal, resolve, cpuAction, cpuOrder, legalTeams, playMatch, evalSide, payoff, nash, rng, clone, cur, alive, PERMS, CAP };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.TvaCombat = API;
})(typeof window !== 'undefined' ? window : globalThis);
