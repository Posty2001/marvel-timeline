#!/usr/bin/env node
/* Q6 — invarianza (criterio 11): stessa sequenza di partite sul motore reale CON e SENZA Carriera → stato del Quiz (domande, punteggi, statistiche, Campagna) identico. Dati sintetici. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'quiz/index.html'), 'utf8'), json = id => JSON.parse(html.match(new RegExp('id="' + id + '"[^>]*>(.*?)</script>', 's'))[1]);
const ENG = '/tmp/q6inv_eng.js'; fs.writeFileSync(ENG, html.match(/<script>\/\* TVA Quiz LAB — motore[\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g, ''));
const SP = require('../quiz2/spoiler.js'), F = require('../quiz2/formats.js'), X = require('../quiz2/engine2.js'), C = require('../quiz2/carriera.js'), H = require('../quiz2/carriera-host.js');
const bank = json('quizBankData'), cat = json('quizCatalogData'), facts = json('quizFactsData'), camp = json('quizCampaignData'), TODAY = '2026-12-08', T0 = Date.UTC(2026, 11, 8, 10);
let ok = 0, bad = 0; const chk = (n, c, x) => { if (c) { ok++; console.log('PASS', n); } else { bad++; console.log('FAIL', n, x === undefined ? '' : x); } };
const rnd = seed => { let a = seed >>> 0 || 1; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };
const mkStorage = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; }, _m: m }; };
function mkReg(st) { const ctx = { window: { localStorage: st }, Date, JSON, Object, Array, Math, isFinite, Infinity }; ctx.window.window = ctx.window; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(ROOT, 'quiz2/core.js'), 'utf8'), ctx); return ctx.window.tvaQuiz2; }
const sol = (q, good) => q.t === 'ord' ? { order: good ? q.key : q.key.slice().reverse() } : q.t === 'num' ? { value: good ? q.val : q.val + 9999 } : q.t === 'match' ? { map: good ? q.key : q.key.slice().reverse() } : q.t === 'tl' ? { slot: good ? q.key : -1 } : { choice: good ? q.ans : (q.ans + 1) % ((q.opts && q.opts.length) || 4) };
async function run(withCar) {
  delete require.cache[ENG]; const E = require(ENG), store = mkStorage(), Q2 = mkReg(store); let t = T0; E.CFG.storage = store; E.CFG.now = () => t; E.CFG.today = () => TODAY; E.CFG.random = rnd(31337);
  ['q3filter', 'q3weight', 'q3answer', 'q3legacy', 'q3ready', 'q4award', 'q5verify', 'q5profiles', 'q5info', 'q6fail', 'q6capseed', 'q6retro', 'q6end', 'q6after'].forEach(k => { E.CFG[k] = null; });
  E.load(bank, cat, { facts, today: TODAY }); E.loadCampaign(camp); E.init(); store.setItem('marvel-ultimate-timeline-watched', '{}');
  const fj = u => Promise.resolve(JSON.parse(fs.readFileSync(path.join(ROOT, 'quiz2/data/q2/' + path.basename(u)), 'utf8')));
  const M = X.install(E, { catalog: cat, spoiler: SP, formats: F, quiz2: Q2, carriera: withCar ? C : null, today: TODAY, storage: store, base: 'q2/', fetchJson: fj, now: () => t }); await M.load();
  if (withCar) H.install(E, { C, Q2, camp, now: () => t, emit: () => { }, sync: true }); const r = rnd(5), trace = [];
  for (let d = 0; d < 4; d++) { t = T0 + d * 864e5; for (const [mode, n] of [['sfida', 10], ['rapida', 20], ['allenamento', 10], ['ruota', 10]]) { const g = E.newGame({ mode, n }); for (let i = 0; i < 40 && !g.done; i++) { const q = E.nextQuestion(g); if (!q) break; trace.push(q.id); E.answer(g, sol(q, r() < 0.7)); if (g.done) break; E.advance(g); if (g.done) break; } if (!g.done) E.finish(g); trace.push('pts' + g.pts); } }
  return { st: JSON.stringify(E.state()), trace: trace.join('|'), v2: store.getItem('tvaquiz-v2'), led: Q2.load().led };
}
(async () => { const a = await run(false), b = await run(true);
  chk('stessa sequenza di domande con e senza Carriera', a.trace === b.trace, [a.trace.length, b.trace.length]);
  chk('stato del Quiz (statistiche, Campagna, storico, punteggi) identico', a.st === b.st);
  chk('senza Carriera nessuna chiave Carriera nel registro; con Carriera sì', !Object.keys(a.led).some(k => /^(pc|pm|tr|tg|qm|qc):/.test(k)) && Object.keys(b.led).some(k => /^pc:n\|/.test(k)));
  console.log('\n' + ok + ' PASS, ' + bad + ' FAIL'); process.exit(bad ? 1 : 0); })();
