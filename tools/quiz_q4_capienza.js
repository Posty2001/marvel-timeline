#!/usr/bin/env node
/* Q4: capienza REALE dei 90 livelli (stesso percorso di selezione della partita: candidates + filtro D8 Q3 + deduplicazione per concetto) con tre
   impostazioni di spoiler. Scrive docs/quiz4/capienza_livelli.tsv. Uso: node tools/quiz_q4_capienza.js */
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'quiz/index.html'), 'utf8');
const json = id => JSON.parse(html.match(new RegExp('id="' + id + '"[^>]*>(.*?)</script>', 's'))[1]);
fs.writeFileSync('/tmp/q4_cap_eng.js', html.match(/<script>\/\* TVA Quiz LAB — motore[\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g, ''));
const SP = require('../quiz2/spoiler.js'), F = require('../quiz2/formats.js'), X = require('../quiz2/engine2.js');
const bank = json('quizBankData'), cat = json('quizCatalogData'), camp = json('quizCampaignData'), facts = json('quizFactsData'), TODAY = '2026-12-08';
const m = {}; const store = { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } };
const E = require('/tmp/q4_cap_eng.js'); E.CFG.storage = store; E.CFG.today = () => TODAY; E.CFG.now = () => Date.UTC(2026, 11, 8, 12);
E.load(bank, cat, { facts, today: TODAY }); E.loadCampaign(camp); E.init();
const fj = u => Promise.resolve(JSON.parse(fs.readFileSync(path.join(ROOT, 'quiz2/data/q2/' + path.basename(u)), 'utf8')));
(async () => {
  store.setItem('marvel-ultimate-timeline-watched', '{}');
  const M = X.install(E, { catalog: cat, spoiler: SP, formats: F, quiz2: { load: () => ({ mem: {} }), award: () => ({ ok: true }) }, today: TODAY, storage: store, base: 'q2/', fetchJson: fj, now: () => Date.UTC(2026, 11, 8, 12) });
  await M.load(); const rows = [['id', 'mondo', 'tipo', 'filtro', 'fascia', 'moderato', 'in_fascia_moderato', 'libero', 'visti_nessun_titolo', 'visti_tutti_i_titoli']];
  const all = {}; cat.titles.forEach(t => { all[t.id] = true; });
  const cap = (spoil, watched) => { store.setItem('marvel-ultimate-timeline-watched', JSON.stringify(watched)); M.watched(); M.setPrefs({ spoil: spoil }); const o = {}; camp.worlds.forEach(w => w.levels.forEach(l => { o[l.id] = E.levelCapacity(l.id); })); return o; };
  const mod = cap('moderato', {}), lib = cap('libero', {}), v0 = cap('visti', {}), vA = cap('visti', all);
  camp.worlds.forEach(w => w.levels.forEach(l => { const p = l.pool; rows.push([l.id, w.id, l.q4 ? 'nuovo' : 'legacy', p.fmt ? 'formato:' + p.fmt.join('+') : p.tipo ? 'tipologia:' + p.tipo : '-', p.dmin + '-' + p.dmax, mod[l.id].available, mod[l.id].inBand, lib[l.id].available, v0[l.id].available, vA[l.id].available]); }));
  fs.writeFileSync(path.join(ROOT, 'docs/quiz4/capienza_livelli.tsv'), rows.map(r => r.join('\t')).join('\n') + '\n');
  const n = rows.slice(1), nuovi = n.filter(r => r[2] === 'nuovo');
  console.log('livelli', n.length, '| nuovi', nuovi.length, '| minimo moderato (nuovi)', Math.min(...nuovi.map(r => r[5])), '| minimo moderato (tutti)', Math.min(...n.map(r => r[5])));
  console.log('sotto 10 concetti: moderato', n.filter(r => r[5] < 10).length, '| libero', n.filter(r => r[7] < 10).length, '| visti/nessun titolo', n.filter(r => r[8] < 10).length, '| visti/tutti i titoli', n.filter(r => r[9] < 10).length);
  console.log('sotto 20 (varietà ridotta): moderato', n.filter(r => r[5] < 20).length, '| visti/tutti i titoli (giocabili ma <20)', n.filter(r => r[9] >= 10 && r[9] < 20).length);
})();
