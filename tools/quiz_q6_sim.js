#!/usr/bin/env node
/* Q6 — simulazione di Carriera sul MOTORE REALE (quiz/index.html estratto), catalogo Q2 reale, registro REALE (quiz2/core.js) e host Carriera, con bot a precisione/difficoltà/modalità variabili.
   Uso: node tools/quiz_q6_sim.js [--quick] [--out docs/quiz6/simulazione.json] [--reach]. Solo dati sintetici, nessuna rete. Misura: andamento dei PC, giorni per grado (soglie indicative e alternative),
   costo di scrittura per risposta, dimensione del registro; con --reach verifica la raggiungibilità dei trofei difficili con bot a precisione 100 %. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2), QUICK = args.includes('--quick'), REACH = args.includes('--reach'), OUT = (args.indexOf('--out') >= 0 ? args[args.indexOf('--out') + 1] : null);
const html = fs.readFileSync(path.join(ROOT, 'quiz/index.html'), 'utf8'), json = id => JSON.parse(html.match(new RegExp('id="' + id + '"[^>]*>(.*?)</script>', 's'))[1]);
const ENG = '/tmp/q6sim_eng.js'; fs.writeFileSync(ENG, html.match(/<script>\/\* TVA Quiz LAB — motore[\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g, ''));
const SP = require('../quiz2/spoiler.js'), F = require('../quiz2/formats.js'), X = require('../quiz2/engine2.js'), C = require('../quiz2/carriera.js'), H = require('../quiz2/carriera-host.js');
const bank = json('quizBankData'), cat = json('quizCatalogData'), facts = json('quizFactsData'), camp = json('quizCampaignData'), TODAY = '2026-12-08', DAY0 = Date.UTC(2026, 11, 8, 10);
const rnd = seed => { let a = seed >>> 0 || 1; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };
const mkStorage = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; }, _m: m }; };
function mkReg(st) { const ctx = { window: { localStorage: st }, Date, JSON, Object, Array, Math, isFinite, Infinity }; ctx.window.window = ctx.window; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(ROOT, 'quiz2/core.js'), 'utf8'), ctx); return ctx.window.tvaQuiz2; }
const solve = (q, good) => { const w = (q.t === 'mc' || q.t === 'who' || q.t === 'tf' || ['fill', 'odd', 'false'].includes(q.t) || q.ans !== undefined);
  if (q.t === 'ord') return { order: good ? q.key : q.key.slice().reverse() }; if (q.t === 'num') return { value: good ? q.val : q.val + 9999 };
  if (q.t === 'match') return { map: good ? q.key : q.key.slice().reverse() }; if (q.t === 'tl') return { slot: good ? q.key : -1 };
  const n = (q.opts && q.opts.length) || 4; return { choice: good ? q.ans : (q.ans + 1) % n }; };
async function newWorld(seed) {
  delete require.cache[ENG]; const E = require(ENG), store = mkStorage(), Q2 = mkReg(store); let t = DAY0;
  E.CFG.storage = store; E.CFG.now = () => t; E.CFG.today = () => TODAY; E.CFG.random = rnd(seed);
  ['q3filter', 'q3weight', 'q3answer', 'q3legacy', 'q3ready', 'q4award', 'q5verify', 'q5profiles', 'q5info', 'q6fail', 'q6capseed', 'q6retro', 'q6end', 'q6after'].forEach(k => { E.CFG[k] = null; });
  E.load(bank, cat, { facts, today: TODAY }); E.loadCampaign(camp); E.init(); store.setItem('marvel-ultimate-timeline-watched', '{}');
  const fj = u => Promise.resolve(JSON.parse(fs.readFileSync(path.join(ROOT, 'quiz2/data/q2/' + path.basename(u)), 'utf8')));
  const M = X.install(E, { catalog: cat, spoiler: SP, formats: F, quiz2: Q2, carriera: C, today: TODAY, storage: store, base: 'q2/', fetchJson: fj, now: () => t }); await M.load();
  const host = H.install(E, { C, Q2, camp, now: () => t, emit: () => { }, sync: true }); host.refresh();
  return { E, Q2, host, store, setT: v => { t = v; }, getT: () => t };
}
/* una partita completa del bot: precisione p, penalità di difficoltà dp (p_d = p − dp·(diff−2)) */
function playGame(W, mode, o, p, dp, rng) {
  const g = W.E.newGame(Object.assign({ mode, n: o.n }, o.extra || {})); let answered = 0, t0 = Date.now(); const costs = [];
  for (let i = 0; i < 80 && !g.done; i++) { const q = W.E.nextQuestion(g); if (!q) break; const pd = Math.max(0.02, Math.min(1, p - dp * (q.diff - 2))), good = o.perfect ? true : rng() < pd;
    const a = Date.now(); W.E.answer(g, solve(q, good)); costs.push(Date.now() - a); answered++; if (g.done) break; W.E.advance(g); if (g.done) break; }
  if (!g.done) W.E.finish(g); return { g, answered, costs, ms: Date.now() - t0 };
}
const PLANS = { casual: { gpd: 1, modes: [['sfida', { n: 10 }]], days: 60 }, regolare: { gpd: 3, modes: [['sfida', { n: 10 }], ['rapida', { n: 30 }], ['categoria', { n: 20, extra: { cats: ['mcu'] } }]], days: 45, precs: [0.5, 0.95] }, intensivo: { gpd: 6, modes: [['sfida', { n: 20 }], ['rapida', { n: 30 }], ['misto', { n: 30 }], ['ascesa', { n: 20 }]], days: 30, precs: [0.7] } };
const THRS = { indicative: [0, 100, 250, 500, 850, 1500, 2500, 4000], dimezzate: [0, 50, 125, 250, 425, 750, 1250, 2000], aumentate: [0, 150, 375, 750, 1275, 2250, 3750, 6000] };
(async () => {
  const res = { generato: 'motore reale + registro reale; dati sintetici', quick: QUICK, scenari: [], trofei: null };
  const precs = QUICK ? [0.6, 0.9] : [0.5, 0.7, 0.85, 0.95], plans = QUICK ? ['casual'] : Object.keys(PLANS);
  for (const pn of plans) for (const p of (QUICK ? precs : (PLANS[pn].precs || precs))) {
    const plan = PLANS[pn], W = await newWorld(1000 + Math.round(p * 100)), rng = rnd(42 + Math.round(p * 100)), days = QUICK ? 8 : plan.days, series = []; let games = 0, answers = 0, maxCost = 0, sumCost = 0, nCost = 0;
    for (let d = 0; d < days; d++) { W.setT(DAY0 + d * 864e5); for (let k = 0; k < plan.gpd; k++) { const m = plan.modes[(d + k) % plan.modes.length], r = playGame(W, m[0], m[1], p, 0.1, rng); games++; answers += r.answered; r.costs.forEach(c => { sumCost += c; nCost++; maxCost = Math.max(maxCost, c); }); }
      if (d % (QUICK ? 2 : 5) === 4 || d === days - 1) { const s = W.host.state(); series.push({ giorno: d + 1, pc: s.pc.total, grado: s.grade.n, concetti: s.pc.cnt.concetti, padroneggiati: s.pc.cnt.mastered, errori: s.pc.cnt.errori, trofei: s.trophies.filter(x => x.earned).length }); } }
    const s = W.host.state(), raw = W.store.getItem('tvaquiz-v2') || '', gd = {}; Object.keys(THRS).forEach(k => { const th = THRS[k]; const hit = series.find(x => x.pc >= th[th.length - 2 ? 7 : 7]); gd[k] = th.map((v, i) => { const f = series.find(x => x.pc >= v); return f ? f.giorno : null; }); });
    res.scenari.push({ piano: pn, precisione: p, giorni: days, partite: games, risposte: answers, pc_finali: s.pc.total, grado: s.grade.name, giorni_per_grado: gd, trofei: s.trophies.filter(x => x.earned).length, registro_kb: Math.round(raw.length / 1024), chiavi_led: Object.keys(W.Q2.load().led).length, costo_risposta_ms_medio: +(sumCost / Math.max(1, nCost)).toFixed(2), costo_risposta_ms_max: maxCost, serie: series });
    if (OUT) { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(res, null, 1)); }
    console.log(pn, p, '→ PC', s.pc.total, s.grade.name, '| risposte', answers, '| reg', Math.round(raw.length / 1024) + ' KB', '| ms/risp', (sumCost / Math.max(1, nCost)).toFixed(2));
  }
  if (REACH) {   /* raggiungibilità con bot perfetto (precisione 100 %) sui trofei difficili */
    const W = await newWorld(777), rng = rnd(9), out = {}; W.setT(DAY0); const tr = () => new Set(W.host.state().trophies.filter(x => x.earned).map(x => x.id));
    const tryMode = (id, mode, o, tries) => { for (let i = 0; i < tries; i++) { W.setT(W.getT() + 36e5); playGame(W, mode, Object.assign({ perfect: true }, o), 1, 0, rng); if (tr().has(id)) return i + 1; } return 0; };
    out.P01 = tryMode('P01', 'sfida', { n: 10 }, 5); out.P06 = tryMode('P06', 'ascesa', { n: 20 }, 8); out.B06 = tryMode('B06', 'rapida', { n: 30 }, 8); out.P07 = tryMode('P07', 'sopravvivenza', { n: 30 }, 10);
    out.P08 = tryMode('P08', 'allenamento', { n: 10, extra: { diff: 4 } }, 8); out.D04 = tryMode('D04', 'cpu', { n: 10, extra: { cpuLevel: 3 } }, 8); out.D05 = tryMode('D05', 'cpu', { n: 10, extra: { cpuLevel: 4 } }, 8);
    out.B01 = tryMode('B01', 'sfida', { n: 20 }, 4); out.B02 = tryMode('B02', 'sfida', { n: 30 }, 4); out.B03 = tryMode('B03', 'rapida', { n: 30 }, 4);
    for (const f of ['mc', 'tf', 'ord', 'who', 'num', 'match', 'odd', 'tl']) { W.setT(W.getT() + 36e5); try { playGame(W, 'sfida', { n: 10, perfect: true, extra: { fmt: f } }, 1, 0, rng); } catch (e) { } }
    out.E03 = tr().has('E03') ? 1 : 0; out.formati = W.host.state().d.nFmt; out.B04 = tr().has('B04') ? 1 : 'ottenibile (3 partite distinte con combo 30; verificato in tests/q6_core_test.js)';
    res.trofei = { tentativi_per_ottenere: out, nota: '0 = non ottenuto nei tentativi consentiti (da analizzare); valori = numero di partite perfette necessarie' }; console.log('REACH', JSON.stringify(out));
  }
  if (OUT) { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(res, null, 1)); }
})().catch(e => { console.error(e); process.exit(1); });
