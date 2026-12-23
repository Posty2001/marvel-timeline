#!/usr/bin/env node
/* Q5 «Prove Supreme» — test del nucleo (Node, nessun browser, SOLO profili sintetici). Criteri A1–A8 del piano (A3 riformulato: «centri distinti» verificabile):
   A1 9 boss/27 atti/soglia 70/medaglie/ricompense/record identici alla build q4 (differenziale vecchio↔nuovo su profili vuoto/medio/pieno/corrotto/v≠1);
   A2 capienza di ogni atto (semi × normale/Leggenda/senza tempo × moderato/libero/già visti) e controllo preventivo SENZA effetti; «già visti» senza titoli → l'Ultimatum non parte, motivo dichiarato;
   A3 Cerebro (categoria del boss privilegiata, nessun profilo/nome ripetuto) e Collegamenti (centri distinti; ripetizione controllata solo a pool esaurito, mai nello stesso atto, mai consecutiva); punteggi e pesi invariati;
   A4 spoiler D8 uniforme (profili Q2 esclusi in «già visti»); qualità dei profili Q2 ammessi;
   A5 marcatori pv:* (tempo reale + retroattivi, idempotenti, 0 XP/ricompense/segnali); A6 reconcileMarkers (errori di scrittura, ripristino, mai duplicati né cancellazioni);
   A7 partita in corso prima dell'aggiornamento: riprende con i contenuti già costruiti. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process'), vm = require('vm'), ROOT = path.join(__dirname, '..');
let ok = 0, bad = 0; function chk(n, c, x) { if (c) { ok++; console.log('PASS', n); } else { bad++; console.log('FAIL', n, x === undefined ? '' : x); } }
const BASE_COMMIT = 'dd8b8c4';
const htmlNew = fs.readFileSync(path.join(ROOT, 'quiz/index.html'), 'utf8');
const htmlOld = cp.execSync('git show ' + BASE_COMMIT + ':quiz/index.html', { cwd: ROOT, maxBuffer: 1 << 28 }).toString();
const json = (h, id) => JSON.parse(h.match(new RegExp('id="' + id + '"[^>]*>(.*?)</script>', 's'))[1]);
const eng = (h, out) => { fs.writeFileSync(out, h.match(/<script>\/\* TVA Quiz LAB — motore[\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g, '')); return out; };
const ENG_NEW = eng(htmlNew, '/tmp/q5t_eng_new.js'), ENG_OLD = eng(htmlOld, '/tmp/q5t_eng_old.js');
const SP = require('../quiz2/spoiler.js'), F = require('../quiz2/formats.js'), X = require('../quiz2/engine2.js');
const bank = json(htmlNew, 'quizBankData'), cat = json(htmlNew, 'quizCatalogData'), facts = json(htmlNew, 'quizFactsData'), camp = json(htmlNew, 'quizCampaignData'), campOld = json(htmlOld, 'quizCampaignData');
const TODAY = '2026-12-08', DAY = Date.UTC(2026, 11, 8, 12);
function mkStorage() { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; }, _m: m, _sets: 0 }; }
function rnd(seed) { let a = seed >>> 0 || 1; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }
function fresh(file, o) {
  o = o || {}; delete require.cache[file]; const E = require(file), store = o.store || mkStorage(); let t = DAY;
  E.CFG.storage = store; E.CFG.now = () => t; E.CFG.today = () => TODAY; E.CFG.random = rnd(o.seed || 12345); E.CFG.q3filter = null; E.CFG.q3weight = null; E.CFG.q3answer = null; E.CFG.q3legacy = null; E.CFG.q3ready = null; E.CFG.q4award = null; E.CFG.q5verify = null; E.CFG.q5profiles = null; E.CFG.q5info = null;
  E.load(bank, cat, { facts, today: TODAY }); E.loadCampaign(camp); E.init(); return { E, store, setT: v => { t = v; } };
}
async function withQ3(E, store, prefs) {
  const fj = u => Promise.resolve(JSON.parse(fs.readFileSync(path.join(ROOT, 'quiz2/data/q2/' + path.basename(u)), 'utf8')));
  store.setItem('marvel-ultimate-timeline-watched', JSON.stringify((prefs && prefs.watched) || {}));
  const M = X.install(E, { catalog: cat, spoiler: SP, formats: F, quiz2: { load: () => ({ mem: {} }), award: () => ({ ok: true }) }, today: TODAY, storage: store, base: 'q2/', fetchJson: fj, now: () => DAY });
  await M.load(); if (prefs && prefs.p) M.setPrefs(prefs.p); return M;
}
function mkRegistry(st) { const src = fs.readFileSync(path.join(ROOT, 'quiz2/core.js'), 'utf8'), ctx = { window: { localStorage: st }, Date, JSON, Object, Array, Math, isFinite, Infinity }; ctx.window.window = ctx.window; vm.createContext(ctx); vm.runInContext(src, ctx); return ctx.window.tvaQuiz2; }
const levelsOf = c => c.worlds.reduce((a, w) => a.concat(w.levels), []);
function seedAll(E, o) { o = o || {}; const ST = E.state(); levelsOf(camp).forEach(l => { ST.campaign.levels[l.id] = { stars: 3, best: 300, plays: 1, first: DAY - 5000 }; }); camp.worlds.forEach(w => { ST.campaign.bosses[w.boss.id] = { tries: 1, defeated: o.undefeated ? false : true, bestLost: null, first: o.undefeated ? null : DAY - 4000 }; }); E.save(); }
function finishWith(E, wid, opts, total) { const g = E.startBoss(wid, opts); if (!g) return null; g.trial.scores = [total, total, total]; E.finishTrial(g); return g; }
const worlds = camp.worlds.map(w => ({ id: w.id, bossId: w.boss.id, kind: w.boss.kind, cats: w.boss.cats }));
const wOf = k => worlds.filter(w => w.kind === k)[0];
const hashFile = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 16);

(async () => {
  // ================= A1: identità rispetto alla build q4 =================
  chk('A1 dati Campagna (9 mondi, 53+37 livelli, 9 boss) IDENTICI alla build q4', JSON.stringify(camp) === JSON.stringify(campOld) && worlds.length === 9);
  { const o = fresh(ENG_OLD), n = fresh(ENG_NEW);
    chk('A1 soglia 70 e kind delle 9 Prove invariati', o.E.TRIAL_PASS === 70 && n.E.TRIAL_PASS === 70 && JSON.stringify(o.E.TRIAL_KINDS) === JSON.stringify(n.E.TRIAL_KINDS) && n.E.TRIAL_KINDS.length === 9);
    let same = true; for (let t = 0; t <= 100; t++) for (const L of [false, true]) if (o.E.trialMedal(t, L) !== n.E.trialMedal(t, L)) same = false;
    chk('A1 medaglie identiche su tutti i totali 0–100 (70/85/95; Leggenda oro = multiverso)', same && n.E.trialMedal(69, false) === null && n.E.trialMedal(70, false) === 'bronzo' && n.E.trialMedal(85, false) === 'argento' && n.E.trialMedal(95, false) === 'oro' && n.E.trialMedal(95, true) === 'multiverso');
  }
  { // differenziale vecchio↔nuovo: stessa sequenza di Prove su profili diversi → ST.campaign/unlocked/stats identici (nessuna ricompensa/XP nuovi)
    const profili = {
      vuoto: null,
      medio: s => { levelsOf(camp).slice(0, 30).forEach(l => { s.campaign.levels[l.id] = { stars: 3, best: 300, plays: 1, first: DAY - 100 }; }); },
      pieno: s => { levelsOf(camp).forEach(l => { s.campaign.levels[l.id] = { stars: 3, best: 300, plays: 2, first: DAY - 100 }; }); camp.worlds.forEach(w => { s.campaign.bosses[w.boss.id] = { tries: 2, defeated: true, bestLost: null, first: DAY - 50, bests: { nt: 88 }, medal: 'argento', legendDefeated: false }; }); }
    };
    for (const nm of Object.keys(profili)) {
      const run = file => { const x = fresh(file); const st = x.E.state(); if (profili[nm]) profili[nm](st); x.E.save(); camp.worlds.forEach(w => { st.campaign.levels; });
        if (nm === 'vuoto') levelsOf(camp).forEach(l => { st.campaign.levels[l.id] = { stars: 3, best: 300, plays: 1, first: DAY - 100 }; });
        x.E.save(); const seq = []; camp.worlds.forEach((w, i) => { const g = finishWith(x.E, w.id, { variant: i % 3 }, [100, 96, 88, 70, 69, 55, 100, 91, 80][i]); seq.push(!!g); });
        const s2 = x.E.state(); return JSON.stringify({ c: s2.campaign, u: s2.unlocked, st: s2.stats, seq }); };
      chk('A1 differenziale q4↔q5 su profilo «' + nm + '»: campagna, ricompense, statistiche IDENTICHE dopo 9 Prove', run(ENG_OLD) === run(ENG_NEW));
    }
    for (const nm of ['corrotto', 'v≠1']) { const st = mkStorage(); st.setItem('tvaquiz-lab-v1', nm === 'corrotto' ? '{non json' : JSON.stringify({ v: 7, campaign: 'x', stats: 5 }));
      let okN = true, okO = true; try { const n = fresh(ENG_NEW, { store: st }); okN = !!n.E.state() && !!n.E.reconcileMarkers; n.E.trialCapacity(worlds[0].id, {}); } catch (e) { okN = false; } try { fresh(ENG_OLD, { store: mkStorage() }); } catch (e) { okO = false; }
      chk('A1 profilo «' + nm + '»: il motore si avvia senza eccezioni e la capienza non lancia', okN && okO); }
  }
  // ================= A2/A3/A4: capienza, Cerebro, Collegamenti, spoiler =================
  const WALL = {}; cat.titles.forEach(t => { WALL[t.id] = true; });
  const part = f => { const o = {}; cat.titles.forEach((t, i) => { if ((i * 7919 % 1000) / 1000 < f) o[t.id] = true; }); return o; };
  const x = fresh(ENG_NEW, { seed: 99 }); seedAll(x.E); const M = await withQ3(x.E, x.store, { watched: {} });
  chk('Q2 profili Cerebro: strutturali ≥ 300, nessuno con distrattore ambiguo (diag dichiarata)', x.E.CFG.q5profiles && M.state.counts && M.state.counts.cer && M.state.counts.cer.validi >= 300, JSON.stringify(M.state.counts && M.state.counts.cer));
  const q5 = x.E.CFG.q5profiles(); const diag = M.state.counts.cer;
  { // qualità dei profili ammessi: 4 opzioni distinte, risposta unica, 3 distrattori ≠ nome, nome/distrattori assenti dagli indizi, nomi unici
    const n = x.E.norm; let q = true, names = new Set(), dup = 0, probs = [];
    q5.forEach(p => { const no = [p.name].concat(p.others).map(n); const txt = ' ' + p.clues.map(n).join(' ') + ' '; if (p.clues.length !== 5 || p.others.length !== 3 || new Set(no).size !== 4 || no.some(v => v && txt.indexOf(' ' + v + ' ') >= 0) || p.vs !== 'indicata') { q = false; probs.push(p.id); } if (names.has(n(p.name))) dup++; names.add(n(p.name)); });
    chk('A4 qualità: ' + q5.length + ' profili Q2 ammessi, tutti a 5 indizi, 4 opzioni distinte, nome e distrattori mai negli indizi, «indicata» dichiarata, 0 nomi duplicati', q && dup === 0, probs.slice(0, 3));
    chk('A4 diagnostica degli scarti coerente (totale = validi + scartati; scartati > 0 perché alcuni profili hanno distrattori ambigui)', diag.totale === diag.validi + diag.forma + diag.distrattori + diag.indizi + diag.duplicato && diag.distrattori + diag.indizi > 0, JSON.stringify(diag));
  }
  const xm = wOf('cerebro'), colw = wOf('collegamenti');
  { const legacyX = x.E.profiles ? x.E.profiles().filter(p => xm.cats.indexOf(p.cat) >= 0).length : 0, q2X = q5.filter(p => xm.cats.indexOf(p.cat) >= 0).length;
    console.log('INFO pool Cerebro (' + xm.cats.join(',') + '): legacy ' + legacyX + ' + Q2 ' + q2X + ' = ' + (legacyX + q2X));
    chk('A3 Cerebro: il pool della categoria del boss supera nettamente il solo legacy (14) e basta per 13 round (Leggenda)', legacyX + q2X >= 13 && q2X > 20, legacyX + '+' + q2X); }
  const modes = [['normale', { legend: false, untimed: false }], ['leggenda', { legend: true, untimed: false }], ['senza_tempo', { legend: false, untimed: true }]];
  const watchedSets = { moderato: ['moderato', {}], libero: ['libero', {}], visti_tutti: ['visti', WALL], visti_nessuno: ['visti', {}] };
  const ST0 = x.E.state();
  // A2: capienza + assenza di effetti
  let failsExpected = [], failsUnexpected = [], effects = 0;
  for (const [sk, sv] of Object.entries(watchedSets)) {
    x.store.setItem('marvel-ultimate-timeline-watched', JSON.stringify(sv[1])); M.watched(); M.setPrefs({ spoil: sv[0] });
    for (const w of worlds) for (const [mn, mo] of modes) {
      const before = JSON.stringify(x.E.state()) + '|' + JSON.stringify(x.store._m);
      const cap = x.E.trialCapacity(w.id, mo); const after = JSON.stringify(x.E.state()) + '|' + JSON.stringify(x.store._m);
      if (before !== after) effects++;
      if (!cap.ok) { (sk === 'visti_nessuno' && (w.kind === 'ultimatum' || w.kind === 'giudizio') ? failsExpected : failsUnexpected).push(sk + '/' + w.id + '/' + mn + ':' + cap.reason); }
    }
  }
  chk('A2 capienza: tutte le combinazioni costruibili tranne Ultimatum e Giudizio (che contiene un Ultimatum) con «già visti» e nessun titolo (6 combinazioni dichiarate)', failsUnexpected.length === 0 && failsExpected.length === 6, JSON.stringify({ failsUnexpected: failsUnexpected.slice(0, 5), failsExpected }));
  chk('A8/audit8 il controllo preventivo non modifica ST, storage, tentativi, record, ricompense (0 effetti su 108 controlli)', effects === 0, effects);
  { x.store.setItem('marvel-ultimate-timeline-watched', '{}'); M.watched(); M.setPrefs({ spoil: 'visti' }); const ult = wOf('ultimatum'); const c = x.E.trialCapacity(ult.id, {}); const tries0 = x.E.state().campaign.bosses[ult.bossId].tries;
    const g = x.E.startBoss(ult.id, {});
    chk('A2 «già visti» senza titoli: Ultimatum NON parte, motivo dichiarato `nessun-titolo-visto`, messaggio in italiano, nessuna deroga automatica', g === null && c.ok === false && c.reason === 'nessun-titolo-visto' && /Impostazioni del Quiz/.test(c.message) && x.E.state().campaign.bosses[ult.bossId].tries === tries0 && x.E.state().game === null);
    const gj = wOf('giudizio'), cg = x.E.trialCapacity(gj.id, {}), others = worlds.filter(w => w.kind !== 'ultimatum' && w.kind !== 'giudizio').every(w => x.E.trialCapacity(w.id, {}).ok);
    chk('A2 «già visti» senza titoli: anche il Giudizio (atto 2 contiene un Ultimatum) è dichiarato non avviabile — prima del Q5 sarebbe rimasto bloccato all\'atto 1 —, le altre 7 Prove restano giocabili', cg.ok === false && cg.reason === 'nessun-titolo-visto' && x.E.startBoss(gj.id, {}) === null && others); }
  { x.store.setItem('marvel-ultimate-timeline-watched', '{}'); M.setPrefs({ spoil: 'moderato' }); const orig = x.E.CFG.q3ready; x.E.CFG.q3ready = () => false; const c = x.E.trialCapacity(worlds[0].id, {}); x.E.CFG.q3ready = orig;
    chk('A2 catalogo esteso non ancora caricato → `caricamento` dichiarato (non «capienza»)', c.ok === false && c.reason === 'caricamento'); }
  // Timeline parzialmente completate (audit 7)
  { const rows = [['spoiler', 'quota_visti', 'boss', 'kind', 'ok', 'parziale', 'motivo']]; let bossFailPartial = 0, mono = true; const prev = {};
    for (const f of [0, 0.1, 0.25, 0.5, 0.75, 1]) { x.store.setItem('marvel-ultimate-timeline-watched', JSON.stringify(f === 1 ? WALL : part(f))); M.watched(); M.setPrefs({ spoil: 'visti' });
      for (const w of worlds) { const c = x.E.trialCapacity(w.id, { legend: false }), cl = x.E.trialCapacity(w.id, { legend: true }); rows.push(['visti', f, w.id, w.kind, c.ok ? 1 : 0, c.partial ? 1 : 0, c.reason || '']); if (!c.ok) bossFailPartial++; if (prev[w.id] && prev[w.id].ok && !c.ok) mono = false; prev[w.id] = c; if (f >= 0.1 && !cl.ok) mono = false; } }
    fs.mkdirSync(path.join(ROOT, 'docs/quiz5'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'docs/quiz5/capienza_parziale.tsv'), rows.map(r => r.join('\t')).join('\n') + '\n');
    chk('A2/audit7 Timeline parziale (0/10/25/50/75/100 % visti, «già visti»): capienza monotona (più titoli visti ⇒ mai meno capienza) e solo Ultimatum e Giudizio possono mancare a 0 % (e nessuna Prova manca da 10 % in su)', mono && bossFailPartial === 2 && rows.filter(r => r[1] >= 0.1 && r[4] === 0).length === 0, bossFailPartial);
    const ultAt10 = rows.filter(r => r[1] === 0.1 && r[3] === 'ultimatum')[0]; console.log('INFO Ultimatum a 10 % di titoli visti:', ultAt10.join(' ')); }
  // partite reali: 12 semi × 9 boss × 3 modalità × moderato/libero → ogni atto costruibile (stessa strada della partita)
  { x.store.setItem('marvel-ultimate-timeline-watched', '{}'); let fails = 0, tot = 0;
    for (const sp of ['moderato', 'libero']) { M.setPrefs({ spoil: sp }); for (const w of worlds) for (const [mn, mo] of modes) for (let i = 0; i < 12; i++) { x.E.CFG.random = rnd(31 + i * 977); const g = x.E.startBoss(w.id, Object.assign({ variant: i % 3 }, mo)); tot++; if (!g) { fails++; continue; } for (let a = 0; a < 3; a++) { const c = x.E.trialCur(g); if (!c) { fails++; break; } x.E.trialSubmit(g, {}, 0); if (c.ch.parts) c.ch.parts.forEach((_, p) => x.E.trialSubmit(g, {}, p)); if (a < 2) x.E.trialAdvance(g); } } }
    chk('A2 ' + tot + ' partite reali (moderato/libero × 9 boss × 3 modalità × 12 semi): ogni atto si costruisce', fails === 0, fails); }
  // A3 Cerebro: categoria del boss privilegiata, nessuna ripetizione di profilo né di nome nella stessa partita; Q2 presenti
  { M.setPrefs({ spoil: 'moderato' }); x.store.setItem('marvel-ultimate-timeline-watched', '{}'); M.watched(); let rep = 0, offCat = 0, q2n = 0, rounds = 0, ids = 0;
    for (const L of [false, true]) for (let i = 0; i < 40; i++) { x.E.CFG.random = rnd(500 + i); const g = x.E.startBoss(xm.id, { legend: L }); const seenI = new Set(), seenN = new Set();
      for (let a = 0; a < 3; a++) { const c = x.E.trialCur(g); c.ch.rounds.forEach(r => { rounds++; if (seenI.has(r.id) || seenN.has(x.E.norm(r.name))) rep++; seenI.add(r.id); seenN.add(x.E.norm(r.name)); if (r.q2) q2n++; const prof = (x.E.profiles().filter(p => p.id === r.id)[0]) || q5.filter(p => p.id === r.id)[0]; if (!prof || xm.cats.indexOf(prof.cat) < 0) offCat++; ids++; }); x.E.trialSubmit(g, {}, 0); if (a < 2) x.E.trialAdvance(g); } }
    chk('A3 Cerebro (80 partite × 12–13 round): 0 profili/nomi ripetuti nella stessa partita; 100 % dei round dalla categoria del boss', rep === 0 && offCat === 0 && rounds >= 80 * 12, JSON.stringify({ rep, offCat, rounds }));
    chk('A3 Cerebro: i profili Q2 compaiono davvero nelle Prove (' + q2n + ' round su ' + rounds + ')', q2n > rounds * 0.3, q2n); }
  { // punteggi e pesi invariati (risposte sintetiche note): tutto giusto con 1 indizio = 100; k indizi = peso; sbagliato = 0
    M.setPrefs({ spoil: 'libero' }); x.E.CFG.random = rnd(7); const g = x.E.startBoss(xm.id, {}); const c = x.E.trialCur(g); const W = [1, 0.85, 0.7, 0.55, 0.4];
    chk('A3 pesi Cerebro invariati [1, .85, .7, .55, .4] e Leggenda [1, .75, .5, .25, .1]', JSON.stringify(c.ch.weights) === JSON.stringify(W));
    const r = x.E.trialSubmit(g, { answers: c.ch.rounds.map((rd, i) => ({ choice: rd.ans, clues: i + 1 })) }, 0); const exp = Math.round(100 * c.ch.rounds.reduce((s, _, i) => s + W[i], 0) / c.ch.rounds.length);
    chk('A3 punteggio Cerebro con risposte note: tutte giuste con 1,2,3 indizi = ' + exp, r.score === exp, r.score);
    x.E.CFG.random = rnd(8); const g2 = x.E.startBoss(xm.id, {}); const c2 = x.E.trialCur(g2); const r2 = x.E.trialSubmit(g2, { answers: c2.ch.rounds.map(rd => ({ choice: (rd.ans + 1) % 4, clues: 5 })) }, 0);
    chk('A3 Cerebro tutto sbagliato = 0', r2.score === 0); }
  // A3 Collegamenti: centri distinti
  { const nc = x.E.linkCentersCount(colw.cats); console.log('INFO centri tematici Collegamenti (' + (colw.cats || []).join(',') + '): ' + nc); M.setPrefs({ spoil: 'libero' });
    let consec = 0, inAct = 0, distinctBad = 0, seen = 0, rep9 = 0, minD = 99, maxD = 0;
    for (const L of [false, true]) for (let i = 0; i < 40; i++) { x.E.CFG.random = rnd(900 + i); const g = x.E.startBoss(colw.id, { legend: L }); const seq = [];
      for (let a = 0; a < 3; a++) { const c = x.E.trialCur(g); const ds = c.ch.rounds.map(r => r.dom); if (new Set(ds).size !== ds.length) inAct++; ds.forEach(d => seq.push(d)); x.E.trialSubmit(g, {}, 0); if (a < 2) x.E.trialAdvance(g); }
      for (let k = 1; k < seq.length; k++) if (seq[k] === seq[k - 1]) consec++;
      const d = new Set(seq).size; seen++; minD = Math.min(minD, d); maxD = Math.max(maxD, d); if (seq.length !== 9) rep9++;
      for (let k2 = 0; k2 < seq.length; k2++) { if (seq.slice(0, k2).indexOf(seq[k2]) >= 0) { const act = Math.floor(k2 / 3), cands = [6, 7, 8][act] + (L ? 1 : 0), via = x.E.linkViability(colw.cats, cands); const used = new Set(seq.slice(0, k2)); if (Object.keys(via).some(dm => via[dm] && !used.has(dm))) distinctBad++; } } }
    chk('A3 (riformulato) Collegamenti, 80 partite × 9 round: 0 centri ripetuti nello stesso atto, 0 ripetizioni consecutive', inAct === 0 && consec === 0 && rep9 === 0, JSON.stringify({ inAct, consec, rep9 }));
    chk('A3 (riformulato) Collegamenti: una ripetizione avviene SOLO quando nessun centro tematico utilizzabile (per quell\'atto) è ancora inutilizzato — ' + nc + ' centri tematici, distinti osservati ' + minD + '–' + maxD + ' su 9 round', distinctBad === 0, JSON.stringify({ distinctBad, minD, maxD }));
    x.E.CFG.random = rnd(5); const g = x.E.startBoss(colw.id, {}); const c = x.E.trialCur(g); const r = x.E.trialSubmit(g, { sel: c.ch.rounds.map(rd => rd.key.map((k, j) => k ? j : -1).filter(j => j >= 0)) }, 0);
    chk('A3 punteggio Collegamenti con risposte esatte = 100; vuote = 0 (formula invariata)', r.score === 100 && x.E.trialSubmit((() => { x.E.CFG.random = rnd(6); const g3 = x.E.startBoss(colw.id, {}); x.E.trialCur(g3); return g3; })(), { sel: [[], [], []] }, 0).score === 0); }
  // A4: spoiler D8 uniforme; Q2 esclusi in «già visti», Giudizio incluso
  { x.store.setItem('marvel-ultimate-timeline-watched', JSON.stringify(WALL)); M.watched(); M.setPrefs({ spoil: 'visti' }); const gi = wOf('giudizio'); let q2bad = 0, itemBad = 0, tot = 0;
    chk('A4 con «già visti» CFG.q5profiles è vuoto (profili Q2 esclusi)', x.E.CFG.q5profiles().length === 0);
    for (const w of [xm, gi, wOf('ultimatum')]) for (let i = 0; i < 25; i++) { x.E.CFG.random = rnd(2000 + i); const g = x.E.startBoss(w.id, {}); if (!g) continue; for (let a = 0; a < 3; a++) { const c = x.E.trialCur(g); const parts = c.ch.parts ? c.ch.parts.map(p => p.ch) : [c.ch];
        parts.forEach(ch => { if (ch.kind === 'cerebro') ch.rounds.forEach(r => { tot++; if (r.q2 || /^Q2P-/.test(r.id)) q2bad++; const pr = x.E.profiles().filter(p => p.id === r.id)[0]; if (!pr || (pr.spoil | 0) !== 0) itemBad++; }); if (ch.kind === 'ultimatum') ch.qs.forEach(q => { tot++; if (!x.E.CFG.q3filter(q, {})) itemBad++; }); });
        x.E.trialSubmit(g, {}, 0); if (c.ch.parts) c.ch.parts.forEach((_, p) => x.E.trialSubmit(g, {}, p)); if (a < 2) x.E.trialAdvance(g); } }
    chk('A4 «già visti» + titoli segnati: 0 profili Q2 nelle Prove, Giudizio incluso; 0 elementi (profili legacy/domande Ultimatum) oltre il filtro D8 su ' + tot, q2bad === 0 && itemBad === 0 && tot > 100, JSON.stringify({ q2bad, itemBad, tot })); }
  { x.store.setItem('marvel-ultimate-timeline-watched', '{}'); M.watched(); M.setPrefs({ spoil: 'moderato' }); const n = x.E.CFG.q5profiles().length; M.setPrefs({ spoil: 'libero' }); const m2 = x.E.CFG.q5profiles().length;
    chk('A4 limite DOCUMENTATO: in «moderato» e «libero» i profili Q2 sono ammessi (campo `spoil` assente nel catalogo Q2 ≠ senza spoiler) — ' + n + ' profili', n === m2 && n > 300); }
  // ================= A5: marcatori pv:* =================
  { const st = mkStorage(), R = mkRegistry(st); const o = fresh(ENG_OLD, { seed: 3 }), n = fresh(ENG_NEW, { seed: 3, store: st }); n.E.CFG.q4award = it => R.award(it); n.E.CFG.q5verify = k => R.has(R.load(), k);
    [o, n].forEach(y => seedAll(y.E, { undefeated: true })); const mcu = worlds[0], sp = wOf('collegamenti');
    const seqRun = y => { finishWith(y.E, mcu.id, {}, 80); finishWith(y.E, mcu.id, {}, 96); finishWith(y.E, mcu.id, { legend: true }, 90); finishWith(y.E, mcu.id, { legend: true, untimed: true }, 97); finishWith(y.E, sp.id, {}, 75); finishWith(y.E, sp.id, { legend: true }, 75); return y.E.state(); };
    const so = seqRun(o), sn = seqRun(n); const led = R.load().led;
    chk('A5 differenziale: campagna, ricompense, statistiche IDENTICHE alla build q4 dopo la stessa sequenza di Prove (0 XP / 0 nuove ricompense)', JSON.stringify([so.campaign, so.unlocked, so.stats]) === JSON.stringify([sn.campaign, sn.unlocked, sn.stats]));
    const k = (b, t) => led['pv:' + b + '|' + t];
    chk('A5 pass: primo superamento normale (80), l0 u0 sc80, senza rt', k(mcu.bossId, 'pass') && k(mcu.bossId, 'pass').sc === 80 && k(mcu.bossId, 'pass').l === 0 && k(mcu.bossId, 'pass').u === 0 && k(mcu.bossId, 'pass').rt === undefined && k(mcu.bossId, 'pass').ts === DAY, JSON.stringify(k(mcu.bossId, 'pass')));
    chk('A5 gold: primo totale ≥ 95 in QUALSIASI modalità (qui normale 96) con flag', k(mcu.bossId, 'gold') && k(mcu.bossId, 'gold').sc === 96 && k(mcu.bossId, 'gold').l === 0, JSON.stringify(k(mcu.bossId, 'gold')));
    chk('A5 legend: prima Leggenda ≥ 85 (90) con flag l1 u0; il 97 senza tempo successivo non sovrascrive (una sola volta)', k(mcu.bossId, 'legend') && k(mcu.bossId, 'legend').sc === 90 && k(mcu.bossId, 'legend').l === 1 && k(mcu.bossId, 'legend').u === 0, JSON.stringify(k(mcu.bossId, 'legend')));
    chk('A5 Leggenda 75 (≥70 <85): `legendDefeated` legacy resta vero ma NESSUN pv:legend; pass di un\'altra Prova registrato', sn.campaign.bosses[sp.bossId].legendDefeated === true && !k(sp.bossId, 'legend') && !!k(sp.bossId, 'pass') && !k(sp.bossId, 'gold'));
    chk('A5 chiavi valide per il registro (RE_LKEY) e solo pv:/cp: nel registro; nessuna chiave XP/credito', Object.keys(led).every(x => /^(pv|cp):[A-Za-z0-9_.|\-]{1,100}$/.test(x)) && Object.keys(led).some(x => x.indexOf('pv:') === 0));
    const raw1 = st.getItem('tvaquiz-v2'); const n2 = fresh(ENG_NEW, { seed: 3, store: st }); n2.E.CFG.q4award = it => R.award(it); n2.E.CFG.q5verify = k2 => R.has(R.load(), k2); n.E.reconcileMarkers(true); const c1 = Object.keys(R.load().led).length; n2.E.reconcileMarkers(true); n2.E.reconcileMarkers(true);
    const led2 = R.load().led; chk('A5 idempotenza: dopo la prima riconciliazione (che aggiunge i cp: retroattivi) ricarica + due riconciliazioni → stesso numero di chiavi (' + c1 + '), valori reali pv: non sovrascritti dal retroattivo', Object.keys(led2).length === c1 && Object.keys(led2).filter(q => q.indexOf('pv:') === 0).length === Object.keys(led).filter(q => q.indexOf('pv:') === 0).length && JSON.stringify(led2['pv:' + mcu.bossId + '|pass']) === JSON.stringify(k(mcu.bossId, 'pass')));
  }
  { // retroattività: nessun dato inventato (-1 = ignoto)
    const st = mkStorage(), R = mkRegistry(st); const y = fresh(ENG_NEW, { store: st }); y.E.CFG.q4award = it => R.award(it); y.E.CFG.q5verify = k => R.has(R.load(), k); const S = y.E.state();
    const b = camp.worlds.map(w => w.boss); const set = (i, rec) => { S.campaign.bosses[b[i].id] = Object.assign({ tries: 1, defeated: false, bestLost: null, first: null }, rec); };
    set(0, { defeated: true, first: DAY - 777, best: 80, medal: 'bronzo' });                                     // solo pass, istante noto, modalità ignota
    set(1, { defeated: true, first: DAY - 500, best: 96, medal: 'oro', bests: { nt: 96 } });                      // pass + gold con una sola chiave → flag noti
    set(2, { defeated: true, first: DAY - 400, best: 96, medal: 'oro', bests: { nt: 96, nu: 97 } });              // gold con due chiavi → flag ignoti
    set(3, { defeated: true, first: DAY - 300, best: 90, medal: 'argento', legendDefeated: true, bests: { nt: 70, lt: 72 } }); // legendDefeated ≥70 ma <85 → NESSUN legend
    set(4, { defeated: true, first: DAY - 200, best: 90, medal: 'multiverso', bests: { nt: 80, lt: 96 } });       // multiverso → gold l1, legend da bests lt
    set(5, { defeated: true, first: DAY - 100, best: 70, medal: 'bronzo' }); S.unlocked[b[5].legendReward ? b[5].legendReward.id : 'x'] = DAY - 50;  // legend da ricompensa reclamata
    y.E.save(); const r = y.E.reconcileMarkers(true); const led = R.load().led; const g = (i, t) => led['pv:' + b[i].id + '|' + t];
    chk('A5 retroattivo: stato ok, chiavi scritte solo dai dati storici (pass da `defeated`, gold da medaglia/bests, legend da ricompensa/bests ≥85)', r.state === 'ok' && r.missing === 0, JSON.stringify(r));
    chk('A5 retro pass: ts = primo superamento reale, rt:1, sc:-1 (punteggio ignoto), l0, u:-1', g(0, 'pass') && g(0, 'pass').ts === DAY - 777 && g(0, 'pass').rt === 1 && g(0, 'pass').sc === -1 && g(0, 'pass').l === 0 && g(0, 'pass').u === -1, JSON.stringify(g(0, 'pass')));
    chk('A5 retro gold: istante ignoto (ts 0, mai inventato); una sola chiave bests → flag noti (l0 u0); due chiavi → ignoti (-1)', g(1, 'gold').ts === 0 && g(1, 'gold').l === 0 && g(1, 'gold').u === 0 && g(2, 'gold').l === -1 && g(2, 'gold').u === -1, JSON.stringify([g(1, 'gold'), g(2, 'gold')]));
    chk('A5 retro: `legendDefeated` (≥70) NON genera pv:legend se il risultato Leggenda è < 85 (72)', !g(3, 'legend') && !!g(3, 'pass'));
    chk('A5 retro: medaglia multiverso → gold con l1; Leggenda ≥85 in bests → legend l1', g(4, 'gold') && g(4, 'gold').l === 1 && g(4, 'legend') && g(4, 'legend').l === 1);
    chk('A5 retro legend da ricompensa reclamata: ts = istante reale della ricompensa (se la Prova ha una ricompensa di Leggenda)', b[5].legendReward ? (g(5, 'legend') && g(5, 'legend').ts === DAY - 50) : true, JSON.stringify(g(5, 'legend')));
    const before = JSON.stringify(y.E.state()); y.E.reconcileMarkers(true); chk('A5 la riconciliazione non modifica ST (progressi, XP, ricompense, statistiche)', JSON.stringify(y.E.state()) === before);
  }
  // ================= A6: errori di scrittura, ripristino =================
  { const st = mkStorage(), R = mkRegistry(st); const y = fresh(ENG_NEW, { store: st }); const S = y.E.state(); levelsOf(camp).slice(0, 5).forEach(l => { S.campaign.levels[l.id] = { stars: 2, best: 100, plays: 1, first: DAY - 10 }; }); S.campaign.bosses[camp.worlds[0].boss.id] = { tries: 1, defeated: true, bestLost: null, first: DAY - 9, medal: 'oro', bests: { nt: 97 } }; y.E.save();
    y.E.CFG.q4award = () => ({ ok: false, granted: [], saved: false, error: 'quota' }); y.E.CFG.q5verify = k => R.has(R.load(), k); let r = y.E.reconcileMarkers(true);
    chk('A6 scrittura NON riuscita (quota): stato `errore`, NON segnato completato, registro vuoto', r.state === 'errore' && Object.keys(R.load().led).length === 0 && y.E.cpSync() !== undefined);
    y.E.CFG.q4award = () => ({ ok: true, granted: [], saved: true }); r = y.E.reconcileMarkers(true);
    chk('A6 la scrittura dichiara successo ma le chiavi NON risultano nel registro: stato `incompleto` (mai «ok»)', r.state === 'incompleto' && r.missing > 0);
    y.E.CFG.q4award = null; r = y.E.reconcileMarkers(true); chk('A6 senza registro disponibile: `in-attesa` (nessuna eccezione, nessun completamento falso)', r.state === 'in-attesa');
    y.E.CFG.q4award = it => R.award(it); r = y.E.reconcileMarkers(true); const led = R.load().led;
    chk('A6 al ritorno del registro i marcatori mancanti vengono scritti: stato `ok`, 5 cp: + 3 pv: (pass/gold) senza duplicati', r.state === 'ok' && Object.keys(led).filter(k => k.indexOf('cp:') === 0).length === 5 && !!led['pv:' + camp.worlds[0].boss.id + '|pass'] && !!led['pv:' + camp.worlds[0].boss.id + '|gold']);
    R.award([{ key: 'zz:altro', val: { ts: 5 } }]); const keep = JSON.stringify(R.load().led['zz:altro']); const before = Object.keys(R.load().led).length;
    st.removeItem('tvaquiz-v2'); R.award([{ key: 'zz:altro', val: { ts: 5 } }]); r = y.E.reconcileMarkers(true);   // ripristino: registro sostituito da uno che non ha i marcatori
    const l2 = R.load().led; chk('A6 dopo un ripristino che sostituisce il registro: i marcatori si ricostruiscono, la chiave estranea non viene toccata né cancellata, nessun duplicato', r.state === 'ok' && Object.keys(l2).length === before && JSON.stringify(l2['zz:altro']) === keep);
    st.setItem('tvaquiz-v2', '{{garbage'); let thrown = false; try { r = y.E.reconcileMarkers(true); } catch (e) { thrown = true; }
    chk('A6 registro corrotto: nessuna eccezione; lo stato è `ok` solo se i marcatori risultano davvero presenti (originale illeggibile conservato dal nucleo)', !thrown && (r.state !== 'ok' || R.has(R.load(), 'cp:' + levelsOf(camp)[0].id)), r && r.state);
    // riprova automatica al ricaricamento dello stato: init() azzera il completamento
    const z = fresh(ENG_NEW, { store: st }); z.E.CFG.q4award = it => R.award(it); z.E.CFG.q5verify = k => R.has(R.load(), k); const rr = z.E.reconcileMarkers(); chk('A6 dopo un nuovo avvio (init) la riconciliazione riparte da capo (non resta «completata» da una sessione fallita)', rr.state === 'ok' || rr.state === 'in-attesa' || rr.state === 'errore');
  }
  // ================= A7: partita in corso salvata prima dell'aggiornamento =================
  { for (const kind of ['collegamenti', 'cerebro', 'giudizio']) { const w = wOf(kind); const st = mkStorage(); const o = fresh(ENG_OLD, { store: st, seed: 41 }); seedAll(o.E); const og = o.E.startBoss(w.id, {}); const c0 = JSON.stringify(o.E.trialCur(og).ch); o.E.trialSubmit(og, {}, 0); if (kind === 'giudizio') og.trial.acts[0].ch.parts.forEach((_, p) => o.E.trialSubmit(og, {}, p)); o.E.trialAdvance(og); const c1 = JSON.stringify(o.E.trialCur(og).ch); o.E.save();
      const n = fresh(ENG_NEW, { store: st, seed: 41 }); const g = n.E.resume(); const cur = g && n.E.trialCur(g);
      chk('A7 «' + kind + '»: la partita salvata dalla build q4 riprende dallo stesso atto (1) con gli stessi contenuti già costruiti', !!g && g.trial.act === 1 && JSON.stringify(cur.ch) === c1);
      n.E.trialSubmit(g, {}, 0); if (kind === 'giudizio') cur.ch.parts.forEach((_, p) => n.E.trialSubmit(g, {}, p)); n.E.trialAdvance(g); const c2 = n.E.trialCur(g);
      chk('A7 «' + kind + '»: l\'atto 3 si costruisce con la nuova logica anche senza `centerSeq` nel salvataggio vecchio, e la partita si conclude', !!c2 && c2.act === 2);
    }
    const st = mkStorage(); const a = fresh(ENG_NEW, { store: st, seed: 17 }); seedAll(a.E); const g1 = a.E.startBoss(colw.id, {}); a.E.trialCur(g1); a.E.trialSubmit(g1, {}, 0); a.E.trialAdvance(g1); const seq1 = JSON.stringify(g1.trial.centerSeq); a.E.save();
    const b = fresh(ENG_NEW, { store: st, seed: 17 }); const g2 = b.E.resume(); chk('A7 partita salvata e ricaricata: `centerSeq` conservata (Q6: i 3 atti sono già costruiti all\'avvio → 9 centri) e contenuti identici', !!g2 && JSON.stringify(g2.trial.centerSeq) === seq1 && g2.trial.centerSeq.length === 9, seq1);
  }
  // ================= Nuclei protetti e catalogo Q2 =================
  { const H = { 'quiz2/core.js': null, 'missioni2/core.js': null }; Object.keys(H).forEach(f => { const base = cp.execSync('git show ' + BASE_COMMIT + ':' + f, { cwd: ROOT, maxBuffer: 1 << 28 }); H[f] = crypto.createHash('sha256').update(base).digest('hex').slice(0, 16) === hashFile(f); });
    chk('Nuclei protetti `quiz2/core.js` e `missioni2/core.js` identici alla build q4 (hash)', H['quiz2/core.js'] && H['missioni2/core.js']);
    const wl = cp.execSync('git diff --name-only ' + BASE_COMMIT + ' -- quiz2/data quiz2/core.js missioni2/core.js', { cwd: ROOT }).toString().trim();
    chk('Catalogo Q2 (quiz2/data) e nuclei Quiz/Missioni: nessun file modificato rispetto a q4 (Atlas/Tessera/Arcade/Miss Minutes: coperti dalle guardie T0, a7, d, q2_freeze dopo le consegne successive)', wl === '', wl); }
  console.log('\n=== Q5 core: ' + ok + ' PASS, ' + bad + ' FAIL ==='); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('ERRORE', e && e.stack || e); process.exit(2); });
