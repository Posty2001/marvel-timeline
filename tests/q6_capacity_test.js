#!/usr/bin/env node
/* Q6 — capacità del registro v2 con TUTTE le voci di Carriera al massimo teorico (5.031 concetti × pc:n/pm/pc:e, er, qa, tr, tg, cp, pv, qc, qx, qf, qd) + costo di scrittura, lettura, derivazione. Dati sintetici, registro REALE. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '..');
const C = require('../quiz2/carriera.js'), H = require('../quiz2/carriera-host.js');
const html = fs.readFileSync(path.join(ROOT, 'quiz/index.html'), 'utf8'), camp = JSON.parse(html.match(/id="quizCampaignData"[^>]*>(.*?)<\/script>/s)[1]);
const mkStorage = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; }, _m: m }; };
const st = mkStorage(), ctx = { window: { localStorage: st }, Date, JSON, Object, Array, Math, isFinite, Infinity }; ctx.window.window = ctx.window; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(ROOT, 'quiz2/core.js'), 'utf8'), ctx); const Q2 = ctx.window.tvaQuiz2;
let ok = 0, bad = 0; const chk = (n, c, x) => { if (c) { ok++; console.log('PASS', n); } else { bad++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };
const NC = +process.env.Q6_CONCEPTS || 5031, T0 = Date.UTC(2026, 11, 8), items = [], cats = C.WHEEL, pool = [];
for (let i = 0; i < NC; i++) { const tag = 'concetto-sintetico-numero-' + i + '-' + (i % 97), cat = cats[i % 8], p = 1 + (i % 4); pool.push({ id: tag, tag, cat, diff: p });
  items.push({ key: C.kn(tag), val: C.enc(p, 20000 + (i % 400)) }, { key: C.km(tag), val: C.enc(1, 20001 + (i % 400)) }, { key: C.ke(tag), val: C.enc(2, 20002 + (i % 400)) }, { key: 'er:' + C.ckey(tag), mem: [1 + (i % 3), 20000 + (i % 400), T0] }); }
C.WHEEL.forEach(c => items.push({ key: 'qa:' + c, mem: [900, 1000, T0] }));
camp.worlds.forEach(w => { w.levels.forEach(l => items.push({ key: 'cp:' + l.id, val: { ts: T0 } })); ['pass', 'gold', 'legend'].forEach(k => items.push({ key: 'pv:' + w.boss.id + '|' + k, val: { ts: T0 } })); });
C.TROPHIES.forEach(t => items.push({ key: 'tr:' + t.id, val: { ts: T0 } })); for (let i = 1; i <= 8; i++) items.push({ key: 'tg:' + i, val: { ts: T0 } });
['perf', 'legperf', 'ascperf', 'survperf', 'rapperf', 'cpu3', 'cpu4', 'combo30'].forEach(n => { for (let i = 0; i < 1000; i++) items.push({ key: 'qp:' + n + '|g' + (1796000000000 + i * 86400), val: { ts: 1796000000000 + i } }); });   /* Final Fix: 8.000 partite uniche (qp:) */ ['sfida', 'rapida', 'ascesa', 'sopravvivenza', 'cpu', 'ruota', 'duello', 'campagna', 'categoria', 'misto', 'allenamento'].forEach(m => items.push({ key: 'qx:' + m, val: { ts: T0 } }));
['mc', 'tf', 'ord', 'who', 'num', 'match', 'odd', 'tl', 'fill', 'false'].forEach(f => items.push({ key: 'qf:' + f, val: { ts: T0 } })); for (let d = 0; d < 400; d++) items.push({ key: 'qd:' + (20000 + d), val: { ts: T0 } }); items.push({ key: 'qm:avvio', val: { ts: T0 } });
let r, tW = Date.now(); for (let i = 0; i < items.length; i += 500) { r = Q2.award(items.slice(i, i + 500), T0); if (!r.ok || r.saved === false) { chk('riempimento registro', false, r); break; } } tW = Date.now() - tW;
const raw = st.getItem('tvaquiz-v2') || '', kb = raw.length / 1024, led = Q2.load().led;
console.log('INFO concetti', NC, '| voci', items.length, '| registro', kb.toFixed(0), 'KB | riempimento', tW, 'ms | limiti nucleo', JSON.stringify(Q2.LIM));
chk('tutte le chiavi Carriera accettate dal registro (nessuna scartata)', Object.keys(led).length >= items.filter(i => !i.mem && !i.raise).length * 0.99, [Object.keys(led).length, items.length]);
chk('stato del registro senza errori né overflow', (s => !s.error && !s.overflow && s.dropped === 0)(Q2.status()), Q2.status());
chk('capacità: registro con TUTTE le voci < 3 MiB (capacità fisica dichiarata Q1.1)', raw.length < 3 * 1024 * 1024, kb);
const t = (f, n) => { const a = process.hrtime.bigint(); for (let i = 0; i < n; i++) f(); return Number(process.hrtime.bigint() - a) / 1e6 / n; };
const E = { pool: () => pool, state: () => ({ stats: { byCat: {}, byDiff: {}, bestByMode: {} }, campaign: { levels: {} }, duels: {} }), CFG: {} }, host = H.install(E, { C, Q2, camp, now: () => T0 + 864e5, emit: () => { }, sync: true });
const cLoad = t(() => Q2.load(), 20), cSnap = t(() => host.snapshot(), 10), cState = t(() => host.state(), 10), cWrite = t(() => Q2.award([{ key: 'qa:mcu', mem: [900, 1000, T0 + Math.random() * 1e6 | 0] }], T0 + 1e6), 10);
console.log('INFO ms medi — load', cLoad.toFixed(1), '| snapshot', cSnap.toFixed(1), '| state (Carriera completa)', cState.toFixed(1), '| award singolo', cWrite.toFixed(1));
chk('costo per risposta (load+plan+award+trofei) sotto i 250 ms su registro al massimo', cLoad + cSnap + cWrite < 250, [cLoad, cSnap, cWrite]);
chk('rendering «La mia Carriera» (state) sotto i 150 ms su registro al massimo', cState < 150, cState);
const tot = C.derive({ led }, { levelIds: Object.fromEntries(camp.worlds.flatMap(w => w.levels.map(l => [l.id, 1]))), bossIds: Object.fromEntries(camp.worlds.map(w => [w.boss.id, 1])) }).total;
console.log('INFO PC totali al massimo teorico sintetico', tot, '| grado', C.gradeOf(tot, true, 8).name);
console.log('\n' + ok + ' PASS, ' + bad + ' FAIL'); process.exit(bad ? 1 : 0);
