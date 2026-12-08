#!/usr/bin/env node
/* Q6 — Carriera e Ricompense: logica pura + integrazione con il REGISTRO REALE del nucleo (quiz2/core.js) in memoria. Solo dati sintetici. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '..');
let ok = 0, bad = 0; const chk = (n, c, x) => { if (c) { ok++; console.log('PASS', n); } else { bad++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };
const C = require('../quiz2/carriera.js'), H = require('../quiz2/carriera-host.js');
const html = fs.readFileSync(path.join(ROOT, 'quiz/index.html'), 'utf8'), json = id => JSON.parse(html.match(new RegExp('id="' + id + '"[^>]*>(.*?)</script>', 's'))[1]);
const camp = json('quizCampaignData'), bank = json('quizBankData');
const mkStorage = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; }, _m: m }; };
function mkReg(st) { const src = fs.readFileSync(path.join(ROOT, 'quiz2/core.js'), 'utf8'), ctx = { window: { localStorage: st }, Date, JSON, Object, Array, Math, isFinite, Infinity }; ctx.window.window = ctx.window; vm.createContext(ctx); vm.runInContext(src, ctx); return ctx.window.tvaQuiz2; }
const canon = o => JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]]));
const D = n => Date.UTC(2026, 11, 1 + n, 12), DAYN = n => C.localDay(D(n));
function rig(pool, ST) { const store = mkStorage(), Q2 = mkReg(store); let t = D(0); const E = { pool: () => pool, state: () => ST || { stats: { byCat: {}, byDiff: {}, bestByMode: {} }, campaign: { levels: {} }, duels: {} }, CFG: {} };
  const host = H.install(E, { C, Q2, camp, now: () => t, emit: () => { }, sync: true }); return { E, Q2, host, store, now: () => t, at: n => { t = D(n); }, led: () => Q2.load().led, mem: () => Q2.load().mem }; }
/* risposta: stessa logica del motore (engine2.q3answer) ma senza il resto del motore */
function answer(R, q, okv, mode, n, extra) { const core = { led: R.led(), mem: R.mem() }, plan = C.answerPlan({ tag: q.tag || q.id, cat: q.cat, diff: q.diff, ok: okv, now: R.now(), eligible: R.Q2.eligible(mode, n, extra) }, core); return R.Q2.award(plan, R.now()); }
const Q = (id, cat, diff) => ({ id, tag: id, cat, diff });
const totalOf = R => C.derive({ led: R.led() }).total;

/* ---- codifica e chiavi ---- */
chk('enc/dec: round trip', JSON.stringify(C.dec(C.enc(3, 20000))) === '{"p":3,"day":20000}');
chk('enc: più PC vince, a parità il giorno più anticipato', C.enc(4, 20100) > C.enc(3, 20000) && C.enc(3, 20000) > C.enc(3, 20001));
const tags = new Set(); (Array.isArray(bank) ? bank : (bank.q || bank.questions || [])).forEach(b => tags.add(String(b.tag || b.id))); ['MCU', 'SPI', 'XMN', 'SER', 'ALT', 'ANI', 'FUM'].forEach(n => JSON.parse(fs.readFileSync(path.join(ROOT, 'quiz2/data/q2/' + n + '.json'), 'utf8')).q.forEach(b => tags.add(String(b.tag || b.id)))); const keys = new Map(); let coll = 0; tags.forEach(t => { const k = C.ckey(t); if (keys.has(k) && keys.get(k) !== t) coll++; keys.set(k, t); });
chk('ckey: nessuna collisione sul pool reale (' + tags.size + ' tag)', coll === 0, coll);
chk('ckey: tutte le chiavi valide per il registro', [...keys.keys()].every(k => /^[A-Za-z0-9_.|\-]{1,88}$/.test(k) && /^[a-z]{1,6}:[A-Za-z0-9_.|\-]{1,100}$/.test('pc:n|' + k)));
chk('ckey: tag con caratteri insoliti è iniettivo e valido', C.ckey('à b/c') !== C.ckey('à b/d') && /^x\|[a-z0-9]+$/.test(C.ckey('à b/c')));

/* ---- PC: nuovo concetto, errore consolidato, padronanza, idempotenza ---- */
{ const R = rig([], null); R.at(0); const q = Q('c1', 'mcu', 3);
  answer(R, q, true, 'sfida', 10); chk('PC: nuovo concetto = diff (3)', totalOf(R) === 3);
  answer(R, q, true, 'sfida', 10); chk('PC: stesso concetto stesso giorno = nessun PC extra, nessuna padronanza', totalOf(R) === 3 && !('pm:c1' in R.led()));
  R.at(2); answer(R, q, true, 'sfida', 10); chk('padronanza: concetto corretto in un giorno successivo', 'pm:c1' in R.led() && totalOf(R) === 3);
  const q2 = Q('c2', 'mcu', 2); R.at(3); answer(R, q2, false, 'sfida', 10); chk('errore registrato senza PC', totalOf(R) === 3 && R.mem()['er:c2'][0] === 1);
  answer(R, q2, true, 'sfida', 10); chk('corretto lo stesso giorno dell’errore: concetto nuovo +2, NESSUN errore consolidato', totalOf(R) === 5 && !('pc:e|c2' in R.led()));
  R.at(5); answer(R, q2, true, 'sfida', 10); chk('corretto in un giorno successivo: errore consolidato +2 una sola volta', totalOf(R) === 7);
  const before = canon(R.led()); R.at(6); answer(R, q2, true, 'sfida', 10); answer(R, q2, true, 'sfida', 10); chk('idempotenza: ripetere non cambia il registro né i PC', canon(R.led()) === before && totalOf(R) === 7);
  const ra = R.led(); const r1 = R.Q2.award(C.answerPlan({ tag: 'c2', cat: 'mcu', diff: 2, ok: true, now: D(6), eligible: true }, { led: ra, mem: R.mem() }), D(6)); chk('award ripetuto = nessuna chiave concessa', r1.granted.every(k => k.indexOf('pm:') !== 0) && totalOf(R) === 7); }
{ const R = rig([], null); R.at(0); answer(R, Q('x', 'mcu', 2), true, 'giornaliera', 10); answer(R, Q('y', 'mcu', 2), true, 'boss', 10); answer(R, Q('z', 'mcu', 2), true, 'sopravvivenza', 10); answer(R, Q('w', 'mcu', 2), true, 'sfida', 5); answer(R, Q('v', 'mcu', 2), true, 'sfida', 10, { review: true });
  chk('modalità escluse / <10 domande / ripasso = 0 PC', totalOf(R) === 0, totalOf(R)); }

/* ---- partita abbandonata (precisione 4) ---- */
{ const R = rig([], null); R.at(0); for (let i = 0; i < 3; i++) answer(R, Q('a' + i, 'mcu', 2), true, 'sfida', 20);
  chk('abbandono dopo 3 risposte di 20: PC solo per le 3 risposte (6), non per la lunghezza nominale', totalOf(R) === 6, totalOf(R));
  for (let i = 0; i < 3; i++) answer(R, Q('a' + i, 'mcu', 2), true, 'sfida', 20); chk('riavviare e rigiocare gli stessi concetti non genera PC (nessun farming)', totalOf(R) === 6); }

/* ---- due dispositivi offline: commutatività, idempotenza, monotonia ---- */
{ const mk = (spec) => { const R = rig([], null); R.at(0); spec(R); return R.Q2.load(); };
  const A = mk(R => { answer(R, Q('k1', 'mcu', 3), true, 'sfida', 10); answer(R, Q('k2', 'xmen', 2), true, 'sfida', 10); answer(R, Q('k5', 'mcu', 2), true, 'sfida', 10); R.at(4); answer(R, Q('k2', 'xmen', 2), true, 'sfida', 10); });
  const B = mk(R => { R.at(1); answer(R, Q('k1', 'mcu', 4), true, 'rapida', 10); answer(R, Q('k3', 'spider', 1), true, 'rapida', 10); answer(R, Q('k9', 'mcu', 2), false, 'rapida', 10); R.at(2); answer(R, Q('k5', 'mcu', 2), true, 'rapida', 10); });
  const Q2 = mkReg(mkStorage()), AB = Q2.merge(A, B), BA = Q2.merge(B, A), AA = Q2.merge(A, A), ABA = Q2.merge(AB, A);
  const tot = s => C.derive({ led: s.led }).total;
  chk('merge commutativo (A∪B = B∪A) sul registro', canon(AB.led) === canon(BA.led));
  chk('merge idempotente (A∪A = A; (A∪B)∪A = A∪B)', canon(AA.led) === canon(A.led) && canon(ABA.led) === canon(AB.led));
  chk('PC monotono nella fusione (≥ max dei due)', tot(AB) >= Math.max(tot(A), tot(B)), [tot(A), tot(B), tot(AB)]);
  chk('stesso concetto, difficoltà diverse: vince la più alta, un solo accredito', C.dec(AB.led['pc:n|k1']).p === 4 && Object.keys(AB.led).filter(k => k === 'pc:n|k1').length === 1);
  chk('stesso concetto, stessa difficoltà, date diverse: vince il giorno più anticipato', C.dec(AB.led['pc:n|k5']).day === DAYN(0) && C.dec(AB.led['pc:n|k5']).p === 2);
  chk('stesso concetto, difficoltà diverse: il PC maggiore vince anche se più tardi (monotonia)', C.dec(AB.led['pc:n|k1']).day === DAYN(1));
  chk('totale fuso = somma dei concetti distinti con il PC massimo', tot(AB) === 4 + 2 + 1 + 2, tot(AB));
  chk('mem (er/qa): la fusione prende l’ultima scrittura e NON è monotona (limite dichiarato)', Array.isArray(AB.mem['qa:mcu']) && AB.mem['qa:mcu'][2] >= Math.max(A.mem['qa:mcu'][2], B.mem['qa:mcu'][2]));
  chk('merge: nessun trofeo/grado concesso da fusione (nessun XP/PC extra)', Object.keys(AB.led).every(k => !/^(tr|tg):/.test(k))); }

/* ---- gradi e Onnisciente ---- */
chk('gradi: soglie ADOTTATE 0/150/375/750/1275/2250/3750/6000', JSON.stringify(C.TH) === '[0,150,375,750,1275,2250,3750,6000]' && C.NAMES.length === 8 && C.ONN.pc === 6000);
chk('grado: 149 PC = 1, 150 = 2, 6000 senza requisiti = 7 (Enciclopedia Vivente)', C.gradeOf(149, false, 0).n === 1 && C.gradeOf(150, false, 0).n === 2 && C.gradeOf(6000, false, 0).n === 7 && C.gradeOf(6000, false, 0).onnPending);
chk('grado: Onnisciente con requisiti = 8', C.gradeOf(6000, true, 0).n === 8 && C.gradeOf(6000, true, 0).name === 'Onnisciente' && C.gradeOf(5999, true, 0).n === 7);
chk('grado: non scende mai (grado registrato)', C.gradeOf(50, false, 5).n === 5);
{ const d = C.collect({ ST: { stats: { byCat: {}, byDiff: {} }, campaign: { levels: {} } }, core: { led: {}, mem: {} }, camp }); const o = C.onnisciente(d, 7000);
  chk('Onnisciente: 7000 PC ma senza livelli/Prove/categorie = NON ok', !o.ok && o.items.length === 3 + 8);
  const full = { stats: { byCat: {}, byDiff: {} }, campaign: { levels: {} } }; camp.worlds.forEach(w => w.levels.forEach(l => { full.campaign.levels[l.id] = { stars: 3 }; }));
  const led = {}; camp.worlds.forEach(w => { led['pv:' + w.boss.id + '|pass'] = { ts: 1 }; }); const mem = {}, cc = {};
  C.WHEEL.forEach(c => { mem['qa:' + c] = [80, 100, 1]; for (let i = 0; i < 25; i++) { led['pm:' + c + i] = C.enc(1, 20000); cc[c + i] = c; } });
  const d2 = C.collect({ ST: full, core: { led, mem }, camp, conceptCat: cc }), o2 = C.onnisciente(d2, 6000);
  chk('Onnisciente: tutti i requisiti (90 livelli, 9 Prove, 8×25 concetti, ≥75 % su ≥50) = ok', o2.ok, o2.items.filter(i => !i.done).map(i => i.id));
  mem['qa:mcu'] = [74, 100, 1]; chk('Onnisciente: precisione 74 % in una categoria = NON ok', !C.onnisciente(C.collect({ ST: full, core: { led, mem }, camp, conceptCat: cc }), 6000).ok);
  mem['qa:mcu'] = [40, 49, 1]; chk('Onnisciente: 49 risposte in una categoria = NON ok', !C.onnisciente(C.collect({ ST: full, core: { led, mem }, camp, conceptCat: cc }), 6000).ok);
}

/* ---- trofei: catalogo, raggiungibilità, nessun PC/XP ---- */
{ const t = C.TROPHIES; chk('60 trofei con id unici', t.length === 60 && new Set(t.map(x => x.id)).size === 60);
  const empty = C.collect({ ST: { stats: { byCat: {}, byDiff: {}, bestByMode: {} }, campaign: { levels: {} } }, core: { led: {}, mem: {} }, camp });
  chk('nessun trofeo ottenuto su dati vuoti', C.evalTrophies(empty).every(x => !x.done));
  const big = { stats: { correct: 9999, answered: 9999, byDiff: { 3: { a: 9999, c: 9999 }, 4: { a: 9999, c: 9999 } }, byCat: { mcu: { a: 1, c: 1 }, fumetti: { a: 1, c: 1 }, spider: { a: 1, c: 1 }, xmen: { a: 1, c: 1 }, avengers: { a: 1, c: 1 }, multiverso: { a: 1, c: 1 }, nonmcu: { a: 1, c: 1 }, animazione: { a: 1, c: 1 } }, bestCombo: 50, spins: 99, bestByMode: {} }, campaign: { levels: {} }, duels: {} };
  const dd = C.collect({ ST: big, core: { led: {}, mem: {} }, camp }), ev = C.evalTrophies(dd).find(x => x.id === 'B04');
  chk('B04 «Serie Inarrestabile»: ottenibile, NON ottenuta con la sola bestCombo (servono 3 partite distinte)', ev && !ev.done && ev.reachable !== false && ev.name === 'Serie Inarrestabile', ev);
  chk('tutti i 60 trofei sono dichiarati ottenibili', C.evalTrophies(empty).filter(x => x.reachable === false).length === 0);
  const led = {}; t.forEach(x => { led['tr:' + x.id] = { ts: 5 }; }); for (let i = 1; i <= 8; i++) led['tg:' + i] = { ts: 5 };
  chk('trofei e gradi non danno PC', C.derive({ led }).total === 0); }

/* ---- classificazione dei marcatori (precisione 6) e PC da attività passata ---- */
{ const led = { 'cp:mcu-L1': { ts: 1000 }, 'cp:mcu-L2': { ts: 0, rt: 1 }, 'cp:mcu-L3': { ts: 9000 }, 'pv:x|pass': { ts: 1 }, 'qm:avvio': { ts: 5000 } }; led['pv:' + camp.worlds[0].boss.id + '|pass'] = { ts: 9500 };
  const r = C.derive({ led }, { levelIds: { 'mcu-L1': 1, 'mcu-L2': 1, 'mcu-L3': 1 }, bossIds: (b => { b[camp.worlds[0].boss.id] = 1; return b; })({}) });
  chk('«prima di Q6» (ts < avvio) ≠ «ricostruiti» (rt:1 / ts 0) ≠ dopo il rilascio', r.bd.prima === 5 && r.bd.ricostruiti === 5 && r.bd.livelli === 5 && r.bd.prove === 25, r.bd);
  chk('marcatori di livelli/Prove inesistenti ignorati', r.total === 40, r.total);
  const nr = C.derive({ led: { 'cp:mcu-L1': { ts: 1000 } } }, { levelIds: { 'mcu-L1': 1 } }); chk('senza avvio noto: nessuna etichetta «prima» inventata', nr.bd.prima === 0 && nr.avvioNoto === false); }

/* ---- host: riconciliazione e trofei con storico limitato ---- */
{ const ST = { stats: { correct: 260, answered: 300, byCat: {}, byDiff: {}, bestByMode: { sfida: {} }, bestCombo: 16, spins: 0 }, campaign: { levels: { 'mcu-L1': { stars: 1 } } }, duels: {} }; const R = rig([], ST); R.at(0); R.host.refresh();
  const led = R.led(); chk('refresh: avvio Q6 scritto una sola volta', 'qm:avvio' in led && led['qm:avvio'].ts > 0);
  chk('trofei maturi dallo storico = ricostruiti (ts 0, rt 1), nessuna data inventata', led['tr:K01'] && led['tr:K01'].rt === 1 && led['tr:K01'].ts === 0 && led['tr:B01'] && led['tr:B01'].rt === 1);
  const n1 = Object.keys(led).length; R.host.refresh(); chk('refresh idempotente', Object.keys(R.led()).length === n1);
  chk('i trofei non cambiano i PC', totalOf(R) === 0);
  ST.stats.correct = 520; R.at(3); R.host.onAnswer(); chk('nuovo trofeo guadagnato dopo l’avvio = data reale (ts > 0, senza rt)', R.led()['tr:K02'] && R.led()['tr:K02'].ts > 0 && !R.led()['tr:K02'].rt); }
{ const R = rig([], { stats: { correct: 0, answered: 0, byCat: {}, byDiff: {}, bestByMode: {}, bestCombo: 0, spins: 0 }, campaign: { levels: {} }, duels: {} }); R.at(0);
  const g = { gid: 'G1', mode: 'sfida', n: 10, qs: Array.from({ length: 10 }, (_, i) => ({ t: 'mc', diff: 2 })), answers: Array.from({ length: 10 }, () => ({ ok: true })), result: {} };
  R.host.onEnd(g); chk('fine partita perfetta idonea (10/10) → contatore perf = 1 e trofeo P01', C.collect({ ST: R.E.state(), core: { led: R.led(), mem: {}, hist: {} }, camp }).qc.perf === 1 && 'tr:P01' in R.led());
  R.host.onEnd(g); chk('stessa partita (stesso gid) registrata due volte = 1 sola (idempotente)', C.collect({ ST: R.E.state(), core: { led: R.led(), mem: {}, hist: {} }, camp }).qc.perf === 1);
  R.host.onEnd(Object.assign({}, g, { gid: 'G2' })); chk('una seconda partita perfetta (gid diverso) = 2, mai a meno', C.collect({ ST: R.E.state(), core: { led: R.led(), mem: {}, hist: {} }, camp }).qc.perf === 2);
  const g2 = { mode: 'sopravvivenza', n: 30, lives: 3, qs: Array.from({ length: 30 }, () => ({ t: 'mc', diff: 2 })), answers: Array.from({ length: 30 }, () => ({ ok: true })), result: {} };
  R.host.onEnd(g2); chk('Sopravvivenza 30/30 senza perdere vite → P07 (modalità esclusa dai PC ma riconosciuta dal trofeo), 0 PC', 'tr:P07' in R.led() && totalOf(R) === 0); }
/* ---- storico limitato: i trofei non perdono progresso (contatori monotoni, aggregati senza dettaglio) ---- */
{ const R = rig([], { stats: { correct: 0, answered: 0, byCat: {}, byDiff: {}, bestByMode: {}, bestCombo: 0, spins: 0 }, campaign: { levels: {} }, duels: {} }); R.at(0);
  R.Q2.award([{ key: 'qc:perf', raise: 7 }], D(0)); const hist = {}; hist[D(0) + ':sfida'] = [10, 10, 100, D(0), 'sfida'];
  const sp = C.seedPlan({ led: R.led(), hist }, {}, D(0)); chk('seed da storico: il vecchio contatore qc: non viene più scritto né abbassato', !sp.some(x => x.key === 'qc:perf'));
  const d = C.collect({ ST: R.E.state(), core: { led: R.led(), mem: {}, hist: {} }, camp }); chk('storico svuotato/compattato: partite perfette = contatore salvato (7), mai ridotte', d.qc.perf === 7, d.qc.perf);
}

/* ================= Q6 FINAL FIX ================= */
const E0 = () => C.collect({ ST: { stats: { byCat: {}, byDiff: {}, bestByMode: {} }, campaign: { levels: {} } }, core: { led: {}, mem: {} }, camp });
/* timestamp: date reali (ms > 2^31), storico, retroattività, fusione */
{ const REAL = Date.UTC(2026, 11, 8, 13, 58); chk('ts(): date reali in ms restano intatte (mai troncate a 32 bit)', C.ts(REAL) === REAL && C.ts(0) === 1 && C.ts(-5) === 1 && C.ts(NaN) === 1 && C.ts(REAL + 0.7) === REAL && (REAL | 0) !== REAL);
  const R = rig([], null); R.t = null; const q = Q('t1', 'mcu', 3); const ev = Date.UTC(2026, 11, 8, 13, 58); const plan = C.answerPlan({ tag: 't1', cat: 'mcu', diff: 3, ok: false, now: ev, eligible: true }, { led: {}, mem: {} });
  const er = plan.find(x => x.key === 'er:t1'); chk('answerPlan: er:/qa: portano il timestamp reale', er && er.mem[2] === ev && plan.find(x => x.key === 'qa:mcu').mem[2] === ev, plan);
  const aw = C.awardPlan(E0(), { led: {} }, 200, ev, false);
  chk('awardPlan: i gradi nuovi portano il timestamp reale', aw.filter(x => /^tg:/.test(x.key)).every(x => x.val.ts === ev) && aw.some(x => x.key === 'tg:2'), aw);
  const S = { stats: { correct: 0, answered: 0, byCat: {}, byDiff: {}, bestByMode: {}, bestCombo: 0, spins: 0 }, campaign: { levels: {} }, duels: {} };
  const R2 = rig([], S); R2.at(2); R2.host.onEnd({ gid: 'T1', mode: 'sfida', n: 10, qs: Array.from({ length: 10 }, () => ({ t: 'mc', diff: 2 })), answers: Array.from({ length: 10 }, () => ({ ok: true })), result: {} });
  const L = R2.led(); chk('fine partita: ts reale su qx:/qd:/qp:', L['qx:sfida'].ts === D(2) && L['qd:' + DAYN(2)].ts === D(2) && L['qp:perf|gT1'].ts === D(2), Object.keys(L));
  const o = {}; o.led = Object.assign({}, L); R2.at(3); R2.host.refresh(); chk('refresh dopo: avvio con ts reale', R2.led()['qm:avvio'].ts > 1e11); }
/* retroattività: perfette PRIMA di Q6 (storico) entrano come insiemi uniche; le DOPO solo via gid, mai doppio conteggio */
{ const S = { stats: { correct: 0, answered: 0, byCat: {}, byDiff: {}, bestByMode: {}, bestCombo: 0, spins: 0 }, campaign: { levels: {} }, duels: {} };
  const R = rig([], S); R.at(5); const hist = {}; hist[D(1) + ':sfida'] = [10, 10, 100, D(1), 'sfida']; hist[D(2) + ':misto'] = [12, 12, 100, D(2), 'misto']; hist[D(6) + ':sfida'] = [10, 10, 100, D(6), 'sfida'];
  const avv = D(5); const sp = C.seedPlan({ led: {}, hist }, S, avv);
  chk('seed: solo le perfette ANTERIORI all’avvio (2) diventano qp:perf|h…, quella dopo no', sp.filter(x => /^qp:perf\|h/.test(x.key)).length === 2, sp.map(x => x.key));
  R.Q2.award(sp, avv); const led = R.led(); const d1 = C.collect({ ST: S, core: { led, mem: {}, hist }, camp }); chk('collect con storico + seed: perf = 2 (nessun doppio conteggio)', d1.qc.perf === 2, d1.qc.perf);
  const d2 = C.collect({ ST: S, core: { led, mem: {}, hist: {} }, camp }); chk('storico compattato dopo il seed: perf resta 2 (insiemi permanenti)', d2.qc.perf === 2);
  R.at(6); R.host.onEnd({ gid: 'N1', mode: 'sfida', n: 10, qs: Array.from({ length: 10 }, () => ({ t: 'mc', diff: 2 })), answers: Array.from({ length: 10 }, () => ({ ok: true })), result: {} });
  const d3 = C.collect({ ST: S, core: { led: R.led(), mem: {}, hist }, camp }); chk('partita nuova (hist+gid) = 3, non 4', d3.qc.perf === 3, d3.qc.perf); }
/* B04 «Serie Inarrestabile» */
{ const S = { stats: { correct: 0, answered: 0, byCat: {}, byDiff: {}, bestByMode: {}, bestCombo: 30, spins: 0 }, campaign: { levels: {} }, duels: {} }; const R = rig([], S); R.at(0);
  const mk = (gid, best) => ({ gid, mode: 'sfida', n: 30, bestCombo: best, qs: Array.from({ length: 30 }, () => ({ t: 'mc', diff: 2 })), answers: Array.from({ length: 30 }, () => ({ ok: best >= 30 })), result: {} });
  const b04 = () => C.evalTrophies(C.collect({ ST: R.E.state(), core: { led: R.led(), mem: {}, hist: {} }, camp })).find(x => x.id === 'B04');
  R.host.onEnd(mk('A', 30)); R.host.onEnd(mk('A', 30)); chk('B04: la stessa partita due volte conta 1', b04().have === 1 && !b04().done, b04());
  R.host.onEnd(mk('B', 29)); chk('B04: combo 29 non conta', b04().have === 1);
  R.host.onEnd(mk('C', 30)); chk('B04: 2 partite distinte = non ancora', b04().have === 2 && !b04().done);
  R.host.onEnd(mk('D', 30)); chk('B04: 3 partite distinte con combo 30 = ottenuto (ID B04, nessun duplicato di B03)', b04().done && C.TROPHIES.filter(x => x.id === 'B04').length === 1 && C.TROPHIES.filter(x => x.id === 'B03').length === 1);
  chk('B04: nessun PC e nessuna chiave XP', totalOf(R) === 0 && !Object.keys(R.led()).some(k => /xp/i.test(k)));
  /* partita non idonea (es. rivista) non conta */
  const R3 = rig([], S); R3.at(0); R3.host.onEnd(Object.assign(mk('Z', 30), { mode: 'sopravvivenza', review: true })); chk('B04: una partita non idonea non scrive qp:combo30', !Object.keys(R3.led()).some(k => k.indexOf('qp:combo30|') === 0));
  /* importazione/ripristino: unione di due registri = insieme delle partite, senza duplicati */
  const A = rig([], S), Bz = rig([], S); A.at(0); Bz.at(0); A.host.onEnd(mk('G1', 30)); A.host.onEnd(mk('G2', 30)); Bz.host.onEnd(mk('G2', 30)); Bz.host.onEnd(mk('G3', 30));
  const mg = A.Q2.merge(A.Q2.load(), Bz.Q2.load()); const dm = C.collect({ ST: S, core: { led: mg.led, mem: mg.mem, hist: {} }, camp }); chk('fusione di due dispositivi offline: partite DISTINTE si sommano (G1,G2,G3 = 3), la comune non si duplica', dm.qc.combo30 === 3 && C.evalTrophies(dm).find(x => x.id === 'B04').done, dm.qc.combo30);
  const mg2 = A.Q2.merge(mg, mg); chk('fusione idempotente e commutativa', canon(mg2.led) === canon(mg.led) && canon(A.Q2.merge(Bz.Q2.load(), A.Q2.load()).led) === canon(mg.led)); }
/* contatori cumulativi tra due dispositivi (qp) e perfette; vecchio qc: resta come minimo conservativo */
{ const S = { stats: { correct: 0, answered: 0, byCat: {}, byDiff: {}, bestByMode: {}, bestCombo: 0, spins: 0 }, campaign: { levels: {} } , duels: {} }; const A = rig([], S), B = rig([], S); A.at(1); B.at(1);
  const g = id => ({ gid: id, mode: 'sfida', n: 10, qs: Array.from({ length: 10 }, () => ({ t: 'mc', diff: 2 })), answers: Array.from({ length: 10 }, () => ({ ok: true })), result: {} });
  ['a1', 'a2', 'a3'].forEach(i => A.host.onEnd(g(i))); ['b1', 'b2'].forEach(i => B.host.onEnd(g(i)));
  const mg = A.Q2.merge(A.Q2.load(), B.Q2.load()); chk('perfette: 3 su A + 2 su B = 5 dopo la fusione (cumulativo, non max=3)', C.collect({ ST: S, core: { led: mg.led, mem: mg.mem, hist: {} }, camp }).qc.perf === 5);
  const legacy = { 'qc:perf': 4 }; chk('vecchio contatore qc: letto come minimo (4) e mai sommato agli insiemi', C.collect({ ST: S, core: { led: Object.assign({}, legacy), mem: {}, hist: {} }, camp }).qc.perf === 4 && C.collect({ ST: S, core: { led: Object.assign({ 'qp:perf|x': { ts: 1 } }, legacy), mem: {}, hist: {} }, camp }).qc.perf === 4); }
/* gradi già ottenuti nella build precedente: mai tolti né riscritti */
{ const led = {}; for (let i = 1; i <= 5; i++) led['tg:' + i] = { ts: 1700000000000 + i }; const before = JSON.stringify(led); const pc = 800;   /* con le nuove soglie 800 PC = grado 4, ma il 5 era già registrato */
  const g = C.gradeOf(pc, false, C.recordedGrade({ led })); chk('grado registrato 5 con 800 PC (nuova soglia grado 4) = resta 5', g.n === 5 && C.gradeOf(pc, false, 0).n === 4);
  const plan = C.awardPlan(E0(), { led }, pc, D(1), false); chk('awardPlan non riscrive né sposta i gradi esistenti e non ne inventa altri', !plan.some(x => /^tg:/.test(x.key)) && JSON.stringify(led) === before, plan); }
/* perdita di aggiornamenti er:/qa: (ultima scrittura per timestamp): mai trofei o gradi indebiti */
{ const S = { stats: { correct: 0, answered: 0, byCat: {}, byDiff: {}, bestByMode: {}, bestCombo: 0, spins: 0 }, campaign: { levels: {} }, duels: {} }; const A = rig([], S), B = rig([], S); A.at(1); B.at(1);
  for (let i = 0; i < 20; i++) answer(A, Q('k' + i, 'mcu', 2), i % 2 === 0, 'sfida', 10); for (let i = 0; i < 5; i++) answer(B, Q('m' + i, 'mcu', 2), true, 'sfida', 10);
  const ma = A.Q2.load().mem['qa:mcu'], mb = B.Q2.load().mem['qa:mcu']; const mg = A.Q2.merge(A.Q2.load(), B.Q2.load()); const win = mg.mem['qa:mcu'];
  chk('qa: vince una sola scrittura (l’ultima), l’altra si perde: limite DICHIARATO', JSON.stringify(win) === JSON.stringify(ma[2] >= mb[2] ? ma : mb), { ma, mb, win });
  const dm = C.collect({ ST: S, core: { led: mg.led, mem: mg.mem, hist: {} }, camp }); const tr = C.evalTrophies(dm).filter(x => x.done).map(x => x.id);
  const trA = C.evalTrophies(C.collect({ ST: S, core: { led: A.led(), mem: A.mem(), hist: {} }, camp })).filter(x => x.done).map(x => x.id);
  chk('dopo la perdita di un aggiornamento nessun trofeo ottenuto che né A né B avessero da soli', tr.every(id => trA.indexOf(id) >= 0 || C.evalTrophies(C.collect({ ST: S, core: { led: B.led(), mem: B.mem(), hist: {} }, camp })).some(x => x.id === id && x.done)), tr);
  chk('il PC (derivato dal registro) dopo la fusione = unione dei concetti, mai un valore inventato', C.derive({ led: mg.led }).total >= C.derive({ led: A.led() }).total && C.derive({ led: mg.led }).total >= C.derive({ led: B.led() }).total);
  const ls = Object.keys(mg.led).filter(k => /^(tr|tg):/.test(k)); chk('trofei/gradi già registrati su un dispositivo non si perdono nella fusione', Object.keys(A.led()).concat(Object.keys(B.led())).filter(k => /^(tr|tg):/.test(k)).every(k => ls.indexOf(k) >= 0)); }
/* ---- nomi dei gradi senza collisioni con Tessera/Missioni/Atlas (criterio 10) e backup senza chiavi Carriera (criterio 3) ---- */
{ const files = ['index.html', 'atlante2/a5.js', ...fs.readdirSync(path.join(ROOT, 'tessera2')).filter(f => f.endsWith('.js')).map(f => 'tessera2/' + f), ...fs.readdirSync(path.join(ROOT, 'missioni2')).filter(f => f.endsWith('.js')).map(f => 'missioni2/' + f)];
  const hay = files.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n'); const hits = C.NAMES.filter(n => ['\'' + n + '\'', '"' + n + '"', '>' + n + '<'].some(x => hay.includes(x)));
  chk('nomi dei 8 gradi Quiz assenti (come stringa esatta) in Tessera, Missioni, Atlas e shell', hits.length === 0, hits); chk('i nomi dei gradi sono 8 e distinti', new Set(C.NAMES).size === 8);
  const R = rig([], null); R.at(0); answer(R, Q('b1', 'mcu', 3), true, 'sfida', 10); const withQ6 = R.Q2.load(), Q2m = mkReg(mkStorage());
  const old = Q2m.fresh(); old.led['cp:mcu-L1'] = { ts: 5 }; const mg = Q2m.merge(old, withQ6);
  chk('backup/registro SENZA chiavi Carriera si unisce a uno con chiavi senza errori e senza perdite', mg.led['cp:mcu-L1'] && mg.led['pc:n|b1'] !== undefined && C.derive({ led: mg.led }).total >= C.derive({ led: withQ6.led }).total);
  chk('registro vuoto/assente: derive = 0, nessuna eccezione', C.derive({}).total === 0 && C.derive(null).total === 0 && C.gradeOf(0, false, 0).n === 1); }
console.log('\n' + ok + ' PASS, ' + bad + ' FAIL'); process.exit(bad ? 1 : 0);
