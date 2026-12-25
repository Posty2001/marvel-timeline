'use strict';
/* Who Am I? G2.1 — motore: anti-ripetizione, identikit, dati. Esegui: node tests/wai_g21_engine_test.js */
const fs = require('fs'), W = require('../arcade/who-am-i/wai/engine.js');
const data = JSON.parse(fs.readFileSync(__dirname + '/../arcade/who-am-i/wai/data/casi.json', 'utf8'));
const ix = W.makeIndex(data);
let n = 0, f = 0; const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };
const ids = new Set(data.casi.map(c => c.i));
['spider-man-peter-parker', 'spider-gwen', 'drax', 'elektra', 'morbius', 'kitty-pryde'].forEach(i => ok(ids.has(i), 'storico ripristinato ' + i));
ok(data.casi.length >= 750, 'numero casi ' + data.casi.length);
const d = [0, 0, 0, 0, 0]; data.casi.forEach(c => d[c.d]++);
ok(Math.max(d[1], d[2], d[3], d[4]) / Math.min(d[1], d[2], d[3], d[4]) < 1.4, 'difficoltà bilanciate ' + d.slice(1));
const f1 = {}; data.casi.forEach(c => { f1[c.cl[0].k] = (f1[c.cl[0].k] || 0) + 1; });
ok(Object.keys(f1).length >= 5 && Math.max.apply(null, Object.values(f1)) / data.casi.length < 0.3, 'primo indizio vario ' + JSON.stringify(f1));
const th = {}; data.casi.forEach(c => (c.t || []).forEach(t => th[t] = (th[t] || 0) + 1));
['simbionti', 'cosmiche', 'guardiani', 'spiderverse'].forEach(t => ok(th[t] >= 10, 'tema ' + t + ' ' + th[t]));
ok(data.casi.every(c => c.cl.every(x => !/\b(org|hubf?|uni|var|op|cos)-[a-z0-9]/i.test(x.x))), 'nessun id grezzo negli indizi');
ok(data.casi.filter(c => c.ik).length === 80, 'identikit su 80 storici');
['elektra'].forEach(i => { const c = data.casi.find(x => x.i === i); ok(c && c.cl.length >= 5, 'Elektra almeno 5 indizi'); });

/* anti-ripetizione: 60 casi in Libera = nessuna identità canonica ripetuta */
for (const seed of [11, 222, 3333]) {
  const run = W.newRun(ix, { mode: 'libera', diff: 'agente', seed, date: '2026-12-25' });
  const seen = new Set(); let rep = 0;
  for (let k = 0; k < 60; k++) {
    const key = W.canon(ix, run.cur.id); if (seen.has(key)) rep++; seen.add(key);
    run.cur.done = { won: true, points: 100 }; if (!W.next(ix, run)) break;
  }
  ok(rep === 0, 'nessuna identità ripetuta (seed ' + seed + ')');
}
/* memoria tra sessioni: le identità recenti vengono evitate */
{
  const a = W.newRun(ix, { mode: 'libera', diff: 'agente', seed: 5 });
  const b = W.newRun(ix, { mode: 'libera', diff: 'agente', seed: 5, recent: a.rc });
  ok(W.canon(ix, a.cur.id) !== W.canon(ix, b.cur.id), 'recent evita il caso già visto');
  ok(W.validateRun(ix, JSON.parse(JSON.stringify(b))), 'run con rc valido');
  const bad = JSON.parse(JSON.stringify(b)); bad.rc = [1]; ok(!W.validateRun(ix, bad), 'rc non valido rifiutato');
}
/* tematica piccola: nessun blocco quando il pool si esaurisce */
{
  const run = W.newRun(ix, { mode: 'tematiche', diff: 'recluta', theme: 'cosmiche', seed: 9 });
  let g = 0; for (; g < 40; g++) { run.cur.done = { won: true, points: 100 }; if (!W.next(ix, run)) break; }
  ok(g === 40 && !run.over, 'tematica oltre la dimensione del pool continua');
}
/* identikit */
{
  const c = data.casi.find(x => x.k === 'leg' && x.ik);
  const run = W.newRun(ix, { mode: 'giornaliera', diff: 'agente', seed: 1, date: '2026-12-25', forced: c.i });
  const v = W.caseView(ix, run); ok(v.ik === c.ik && !v.ikUsed, 'identikit disponibile non usato');
  const r = W.revealIdentikit(ix, run); ok(r.ok, 'identikit sbloccato');
  ok(W.casePoints(run.cur, true) === 900, 'identikit costa 100 (' + W.casePoints(run.cur, true) + ')');
  ok(W.revealIdentikit(ix, run).already, 'idempotente');
  ok(W.validateRun(ix, JSON.parse(JSON.stringify(run))), 'run con ik valido');
  const old = JSON.parse(JSON.stringify(run)); delete old.cur.ik; ok(W.validateRun(ix, old), 'ripresa G2.0 senza campo ik valida');
  const nf = data.casi.find(x => !x.ik && x.k !== 'leg');
  const r2 = W.newRun(ix, { mode: 'libera', diff: 'agente', seed: 2 }); r2.cur.id = nf.i; ok(!W.revealIdentikit(ix, r2).ok, 'senza immagine: nessun identikit');
  const t = W.newRun(ix, { mode: 'tempo', diff: 'agente', seed: 3, forced: c.i }); t.cur.id = c.i; const t0 = t.tleft; W.revealIdentikit(ix, t); ok(t.tleft === t0 - W.RULES.TIMED.extra, 'tempo: −5 s');
}
console.log('wai_g21_engine: ' + (n - f) + ' ok, ' + f + ' fail'); process.exit(f ? 1 : 0);
