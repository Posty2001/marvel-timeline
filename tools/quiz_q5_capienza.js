#!/usr/bin/env node
/* Q5 (misura della capienza; ricorrere a `tools/quiz_q5_capienza.js` dopo ogni modifica ai dati/filtri): realizzabilità e capienza REALI di 9 Prove Supreme × 3 atti con il motore attuale
   (stessa strada della partita: startBoss → buildAct/trialSubmit/trialAdvance), con Q3 installato, per spoiler/Leggenda/cronometro/variante.
   Uso: node tools/quiz_q5_capienza.js → docs/quiz5/capienza_prove.tsv + docs/quiz5/capienza_prove.json */
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'quiz/index.html'), 'utf8');
const json = id => JSON.parse(html.match(new RegExp('id="' + id + '"[^>]*>(.*?)</script>', 's'))[1]);
fs.writeFileSync('/tmp/q5_eng.js', html.match(/<script>\/\* TVA Quiz LAB — motore[\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g, ''));
const SP = require('../quiz2/spoiler.js'), F = require('../quiz2/formats.js'), X = require('../quiz2/engine2.js');
const bank = json('quizBankData'), cat = json('quizCatalogData'), camp = json('quizCampaignData'), facts = json('quizFactsData'), TODAY = '2026-12-08';
const m = {}; const store = { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } };
const levels = {}; camp.worlds.forEach(w => w.levels.filter(l => !l.q4).forEach(l => { levels[l.id] = { stars: 3, best: 100, plays: 1, first: 1 }; }));
const bosses = {}; camp.worlds.forEach(w => { bosses[w.boss.id] = { tries: 1, defeated: true, bestLost: null, first: 1 }; });
store.setItem('tvaquiz-lab-v1', JSON.stringify({ v: 1, campaign: { levels, bosses: bosses } }));
const E = require('/tmp/q5_eng.js'); E.CFG.storage = store; E.CFG.today = () => TODAY; E.CFG.now = () => Date.UTC(2026, 11, 8, 12);
let S = 1; E.CFG.random = () => { S = (S * 1664525 + 1013904223) >>> 0; return S / 4294967296; };
E.load(bank, cat, { facts, today: TODAY }); E.loadCampaign(camp); E.init();
const fj = u => Promise.resolve(JSON.parse(fs.readFileSync(path.join(ROOT, 'quiz2/data/q2/' + path.basename(u)), 'utf8')));
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h; };
(async () => {
  const M = X.install(E, { catalog: cat, spoiler: SP, formats: F, quiz2: { load: () => ({ mem: {} }), award: () => ({ ok: true }) }, today: TODAY, storage: store, base: 'q2/', fetchJson: fj, now: () => Date.UTC(2026, 11, 8, 12) });
  await M.load();
  const all = {}; cat.titles.forEach(t => { all[t.id] = true; });
  const SETS = { moderato: ['moderato', {}], libero: ['libero', {}], visti_nessuno: ['visti', {}], visti_tutti: ['visti', all] };
  const N = 40, out = [], rows = [['boss', 'kind', 'spoiler', 'modo', 'atto', 'costruibile_su_40', 'contenuti_distinti_su_40', 'elementi_medi']];
  const modes = [['normale', { legend: false, untimed: false }], ['leggenda', { legend: true, untimed: false }], ['senza_tempo', { legend: false, untimed: true }]];
  for (const [sk, sv] of Object.entries(SETS)) {
    store.setItem('marvel-ultimate-timeline-watched', JSON.stringify(sv[1])); M.watched(); M.setPrefs({ spoil: sv[0] });
    for (const w of camp.worlds) for (const [mn, mo] of modes) {
      const built = [0, 0, 0], fps = [new Set(), new Set(), new Set()], size = [0, 0, 0];
      for (let i = 0; i < N; i++) {
        const bs = E.campaignView().filter(x => x.id === w.id)[0].boss; if (!bs.unlocked) throw new Error('boss bloccato ' + w.id);
        E.CFG.random = (() => { let s = 7 + i * 977; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();
        const g = E.startBoss(w.id, Object.assign({ variant: i % 3 }, mo)); if (!g) continue;
        for (let a = 0; a < 3; a++) {
          const c = E.trialCur(g); if (!c || c.act !== a) break; built[a]++;   /* Q5: trialCur restituisce l'atto precedente se la costruzione del successivo fallisce → si conta SOLO se è l'atto atteso */ fps[a].add(hash(JSON.stringify(c.ch)));
          size[a] += c.ch.parts ? c.ch.parts.length : c.ch.key ? c.ch.key.length : c.ch.recalls ? c.ch.recalls.length : c.ch.rounds ? c.ch.rounds.length : c.ch.statements ? c.ch.statements.length : c.ch.left ? c.ch.left.length : c.ch.items ? c.ch.items.length : c.ch.qs ? c.ch.qs.length : 0;
          E.trialSubmit(g, {}, 0); if (c.ch.parts) c.ch.parts.forEach((_, p) => E.trialSubmit(g, {}, p)); if (a < 2) E.trialAdvance(g);
        }
        E.abandon && E.abandon(); if (E.state) { try { E.state().game = null; } catch (e) { } }
      }
      for (let a = 0; a < 3; a++) rows.push([w.boss.id, w.boss.kind, sk, mn, a + 1, built[a], fps[a].size, built[a] ? (size[a] / built[a]).toFixed(1) : 0]);
    }
  }
  fs.writeFileSync(path.join(ROOT, 'docs/quiz5/capienza_prove.tsv'), rows.map(r => r.join('\t')).join('\n') + '\n');
  const bad = rows.slice(1).filter(r => r[5] < N);
  console.log('righe', rows.length - 1, '| non sempre costruibili', bad.length);
  bad.slice(0, 40).forEach(r => console.log(r.join(' ')));
})().catch(e => { console.error(e); process.exit(1); });
