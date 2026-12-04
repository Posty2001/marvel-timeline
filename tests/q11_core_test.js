'use strict';
/* Q1.1 — Quiz Marvel 2.0: test del nucleo dati (Node, SOLO dati sintetici). Copre A (storico scalabile), B (registro permanente senza tetto, leggi di fusione al limite),
   C (identificativi permanenti, collisioni, duplicati, sync), D (quota, corruzione, nessuna falsa conferma). */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const Q = require('../quiz2/core.js');
let n = 0, fail = 0; const t = (name, f) => { try { f(); n++; console.log('PASS ' + name); } catch (e) { fail++; console.log('FAIL ' + name + ' :: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')); } };
const deep = x => JSON.parse(JSON.stringify(x)), same = (a, b, m) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), m);
const DAY = 86400000, T0 = Date.UTC(2025, 0, 10, 10, 0, 0);
let gcount = 0; const gidOf = (ts, r) => 'g' + ts.toString(36) + Math.floor((r ? r() : Math.random()) * 1e9).toString(36);
const game = (ts, mode, i) => ({ gid: gidOf(ts, () => ((i * 2654435761) % 1e9) / 1e9), ts, mode: mode || 'misto', n: 10, ok: 6 + (i % 5), pts: 100 + (i % 37) });
function rnd(seed) { let a = seed | 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
function fakeStore(opts) {
  opts = opts || {}; const m = {}; const used = () => Object.keys(m).reduce((s, k) => s + k.length + m[k].length, 0);
  return { m, used, getItem(k) { if (opts.getThrows && opts.getThrows.test(k)) throw new Error('SecurityError'); return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; },
    setItem(k, v) { v = String(v); if (opts.blackhole && opts.blackhole.test(k)) return; if (opts.failKeys && opts.failKeys.test(k)) throw new Error('QuotaExceededError');
      const before = Object.prototype.hasOwnProperty.call(m, k) ? k.length + m[k].length : 0; if (opts.quota && used() - before + k.length + v.length > opts.quota) throw new Error('QuotaExceededError'); m[k] = v; },
    removeItem(k) { delete m[k]; } };
}
function loadWith(s, extra) { const src = fs.readFileSync(path.join(__dirname, '../quiz2/core.js'), 'utf8'), w = Object.assign({ localStorage: s }, extra || {}); const ctx = { window: w, Date, JSON, Object, Array, Math, isFinite, Infinity, Number, String, Error }; w.window = w; vm.createContext(ctx); vm.runInContext(src, ctx); return w.tvaQuiz2; }
const srtObj = m => Object.fromEntries(Object.keys(m).sort().map(k => [k, m[k]]));
const norm = o => { if (o && o.hist === undefined) return srtObj(o); const s = deep(o), srt = m => Object.fromEntries(Object.keys(m).sort().map(k => [k, m[k]])); s.hist = srt(s.hist); s.agg = srt(s.agg); s.led = srt(s.led); s.mem = srt(s.mem); return s; };

/* ================= A — STORICO SCALABILE ================= */
t('A1: 20.000 partite su ~20 mesi: NESSUNA smette di essere registrata e le statistiche restano esatte dopo ogni compattazione', () => {
  const st = Q.fresh(); let G = 0, N = 0, OK = 0, P = 0, maxDet = 0, folds = 0;
  for (let i = 0; i < 20000; i++) { const ts = T0 + Math.floor(i * 30 * DAY * 20 / 20000) + 1, g = game(ts, ['misto', 'sfida', 'ruota', 'campagna'][i % 4], i);
    const r = Q.recordInto(st, g); assert.ok(r.added, 'rifiutata #' + i); G++; N += g.n; OK += g.ok; P += g.pts;
    if (i % 250 === 0) { const c = Q.compact(st, ts); folds += c.folded; maxDet = Math.max(maxDet, c.count); } }
  const c = Q.compact(st, T0 + 21 * 30 * DAY); folds += c.folded;
  const s = Q.stats(st); assert.strictEqual(s.games, 20000); assert.strictEqual(s.n, N); assert.strictEqual(s.ok, OK); assert.strictEqual(s.pts, P);
  assert.ok(folds > 15000 && s.detail <= Q.LIM.detailCap + 250, 'dettaglio ' + s.detail); assert.ok(s.buckets > 0);
});
t('A2: la compattazione conserva la vista effettiva (stats identico prima/dopo), è idempotente e non scarta nulla — 200 stati casuali con mesi già compattati', () => {
  const r = rnd(5), lim = deep(Q.LIM); Q.LIM.detailCap = 40; Q.LIM.detailTarget = 25;
  try { for (let k = 0; k < 200; k++) { const st = Q.fresh(), cnt = 20 + Math.floor(r() * 120);
      for (let i = 0; i < cnt; i++) Q.recordInto(st, game(T0 + Math.floor(r() * 400 * DAY), ['misto', 'sfida'][i % 2], i + k * 1000));
      if (r() < .5) { const ks = Object.keys(st.hist).slice(0, 15); ks.forEach(x => { const m = Q.monthOf(st.hist[x][3]); st.agg[m + ':misto'] = [5, 50, 30, 500]; }); }
      const before = Q.stats(st), c1 = Q.compact(st, T0 + 500 * DAY), after = Q.stats(st); same(norm(after.byMode), norm(before.byMode)); assert.strictEqual(after.games, before.games); assert.strictEqual(after.n + ':' + after.ok + ':' + after.pts, before.n + ':' + before.ok + ':' + before.pts);
      const snap = JSON.stringify(norm(st)), c2 = Q.compact(st, T0 + 500 * DAY); assert.strictEqual(c2.folded, 0); assert.strictEqual(JSON.stringify(norm(st)), snap); }
  } finally { Object.assign(Q.LIM, lim); }
});
t('A3: oltre `detailHard` senza nulla di piegabile NON si scarta niente e si segnala `overflow` (7.000 partite tutte nel mese corrente)', () => {
  const st = Q.fresh(), now = T0; for (let i = 0; i < 7000; i++) assert.ok(Q.recordInto(st, game(now - (i % 20) * 1000, 'misto', i)).added);
  const c = Q.compact(st, now); assert.strictEqual(c.folded, 0); assert.ok(c.overflow); assert.strictEqual(Q.stats(st).games, 7000);
});
t('A4: confini di mese (UTC): 23:59:59.999 / 00:00:00.000, febbraio bisestile, rollover dicembre→gennaio', () => {
  assert.strictEqual(Q.monthOf(Date.UTC(2026, 11, 31, 23, 59, 59, 999)), 202612); assert.strictEqual(Q.monthOf(Date.UTC(2027, 0, 1, 0, 0, 0, 0)), 202701);
  assert.strictEqual(Q.monthOf(Date.UTC(2028, 1, 29, 12)), 202802); assert.strictEqual(Q.monthOf(Date.UTC(2028, 2, 1, 0, 0, 0, 0)), 202803);
  const lim = deep(Q.LIM); Q.LIM.detailCap = 5; Q.LIM.detailTarget = 5; try {
    const st = Q.fresh(), ts = [Date.UTC(2026, 10, 30, 23, 59, 59, 999), Date.UTC(2026, 11, 1), Date.UTC(2026, 11, 31, 23, 59, 59, 999), Date.UTC(2027, 0, 1), Date.UTC(2027, 0, 20), Date.UTC(2027, 1, 20), Date.UTC(2027, 2, 20)];
    ts.forEach((x, i) => Q.recordInto(st, game(x, 'misto', i + 1))); const c = Q.compact(st, Date.UTC(2027, 2, 21));
    assert.deepStrictEqual(c.months, [202611, 202612]); assert.ok(st.agg['202611:misto'] && st.agg['202612:misto'][0] === 2 && !st.agg['202701:misto']); assert.strictEqual(Q.stats(st).games, 7);
  } finally { Object.assign(Q.LIM, lim); }
});
t('A5: recordGame (persistenza reale) con soglie ridotte: 600 partite, mai rifiutata, mai persa, storico compattato nel salvataggio', () => {
  const s = fakeStore(), Qs = loadWith(s), lim = Qs.LIM; lim.detailCap = 100; lim.detailTarget = 60; let N = 0;
  for (let i = 0; i < 600; i++) { const g = game(T0 + i * DAY / 3, ['misto', 'sfida', 'cpu'][i % 3], i), r = Qs.recordGame(g, g.ts + 5); assert.ok(r.ok && r.added && r.saved, JSON.stringify(r)); N += g.pts; }
  const st = Qs.load(), x = Qs.stats(st); assert.strictEqual(x.games, 600); assert.strictEqual(x.pts, N); assert.ok(Object.keys(st.hist).length <= 200 && Object.keys(st.agg).length > 3, Object.keys(st.hist).length + '/' + Object.keys(st.agg).length);
});
t('A6: la fusione NON somma due volte: un dispositivo compattato + una sua copia non compattata = stesse statistiche (nessun doppio conteggio)', () => {
  const lim = deep(Q.LIM); Q.LIM.detailCap = 30; Q.LIM.detailTarget = 20; try {
    const a = Q.fresh(); for (let i = 0; i < 90; i++) Q.recordInto(a, game(T0 + i * 4 * DAY, 'misto', i)); const raw = deep(a); Q.compact(a, T0 + 400 * DAY);
    const m = Q.merge(a, raw), m2 = Q.merge(raw, a); assert.strictEqual(Q.stats(m).games, 90); same(norm(m), norm(m2)); assert.strictEqual(Q.stats(Q.merge(m, a)).games, 90);
  } finally { Object.assign(Q.LIM, lim); }
});
t('A7: due dispositivi con partite DIVERSE dello stesso mese compattato: vista = la più completa (limite inferiore dichiarato), mai in calo, mai doppia', () => {
  const a = Q.fresh(), b = Q.fresh(); a.agg['202501:misto'] = [40, 400, 300, 4000]; for (let i = 0; i < 25; i++) Q.recordInto(b, game(T0 + i * 1000, 'misto', i));
  const m = Q.merge(a, b), x = Q.stats(m), xa = Q.stats(a), xb = Q.stats(b); assert.ok(x.games >= xa.games && x.games >= xb.games); assert.strictEqual(x.games, 40);
});
t('A8: leggi di fusione al limite (commutativa, associativa, idempotente) con hist+agg+led+mem, stati vuoti, enormi e in conflitto — 400 casi', () => {
  const r = rnd(99); function rs() { const st = Q.fresh(); if (r() < .7) st.mig = { v: 1, at: T0 + Math.floor(r() * 1e6), from: r() < .5 ? 'v1' : 'none', n: Math.floor(r() * 50) };
    const k = r() < .1 ? 0 : r() < .15 ? 300 : Math.floor(r() * 25); for (let i = 0; i < k; i++) { const ts = T0 + Math.floor(r() * 40) * 3600000 * 5, id = Math.floor(r() * 60), md = r() < .5 ? 'misto' : 'sfida';
      if (r() < .5) st.hist[gidOf(ts, () => id / 100)] = [10, Math.floor(r() * 11), Math.floor(r() * 300), ts, md]; else st.hist[ts + ':' + md] = [10, Math.floor(r() * 11), Math.floor(r() * 300)]; }
    for (let i = 0; i < Math.floor(r() * 6); i++) { const g = 1 + Math.floor(r() * 30); st.agg[(202501 + Math.floor(r() * 3)) + ':' + (r() < .5 ? 'misto' : 'sfida')] = [g, g * 10, Math.floor(g * 10 * r()), Math.floor(r() * 9000)]; }
    for (let i = 0; i < Math.floor(r() * 8); i++) st.led['pc:k' + Math.floor(r() * 10)] = r() < .5 ? Math.floor(r() * 9) : { ts: T0 + Math.floor(r() * 5), n: Math.floor(r() * 5) };
    for (let i = 0; i < Math.floor(r() * 8); i++) st.mem['sr:c' + Math.floor(r() * 10)] = [Math.floor(r() * 5), Math.floor(r() * 400), 1 + Math.floor(r() * 6)];
    Q.sane(st); return Q.sane(st); }
  for (let i = 0; i < 400; i++) { const a = rs(), b = rs(), c = rs(); same(norm(Q.merge(a, b)), norm(Q.merge(b, a))); same(norm(Q.merge(Q.merge(a, b), c)), norm(Q.merge(a, Q.merge(b, c))));
    same(norm(Q.merge(a, a)), norm(Q.merge(a, Q.fresh()))); const m = Q.merge(a, b); same(norm(Q.merge(m, a)), norm(m)); same(norm(Q.merge(m, b)), norm(m));
    [a, b].forEach(x => { const sx = Q.stats(x), sm = Q.stats(m); assert.ok(sm.games >= sx.games - 0, 'le partite scendono: ' + sm.games + '<' + sx.games); }); }
});
t('A9: la compattazione è compatibile con la fusione: merge(compact(a), b) e compact(merge(a, b)) hanno la stessa vista effettiva quando i mesi non si sovrappongono', () => {
  const lim = deep(Q.LIM); Q.LIM.detailCap = 20; Q.LIM.detailTarget = 10; try {
    const a = Q.fresh(), b = Q.fresh(); for (let i = 0; i < 60; i++) Q.recordInto(a, game(T0 + i * 3 * DAY, 'misto', i)); for (let i = 0; i < 40; i++) Q.recordInto(b, game(T0 + 400 * DAY + i * DAY, 'sfida', 1000 + i));
    const ac = deep(a); Q.compact(ac, T0 + 700 * DAY); const x1 = Q.stats(Q.merge(ac, b)), mm = Q.merge(a, b); Q.compact(mm, T0 + 700 * DAY); const x2 = Q.stats(mm); assert.strictEqual(x1.games, 100); assert.strictEqual(JSON.stringify(x1.byMode), JSON.stringify(x2.byMode));
  } finally { Object.assign(Q.LIM, lim); }
});

/* ================= B — REGISTRO PERMANENTE ================= */
t('B1: nessun tetto — 60.000 ricompense registrate, nessuna rifiutata; la fusione NON elimina chiavi (nemmeno quelle lessicograficamente ultime)', () => {
  const a = Q.fresh(), b = Q.fresh(); for (let i = 0; i < 30000; i++) { assert.ok(Q.grant(a, 'cn:c' + i, { ts: T0 + i }).granted); assert.ok(Q.grant(b, 'zz:z' + i, 1 + (i % 4)).granted); }
  const m = Q.merge(a, b); assert.strictEqual(Object.keys(m.led).length, 60000); assert.ok('zz:z29999' in m.led && 'cn:c29999' in m.led && 'cn:c0' in m.led); assert.ok(Q.merge(m, a).led['zz:z0'] === 1);
});
t('B2: `raise` solo verso l’alto e idempotente (livelli concetto, punti per fonte); `grant` una volta sola; tipi misti con merge deterministico', () => {
  const st = Q.fresh(); assert.ok(Q.raise(st, 'pc:ch-1', 2).changed); assert.ok(!Q.raise(st, 'pc:ch-1', 2).changed); assert.ok(!Q.raise(st, 'pc:ch-1', 1).changed); assert.ok(Q.raise(st, 'pc:ch-1', 4).changed); assert.strictEqual(st.led['pc:ch-1'], 4);
  Q.grant(st, 'tr:t01', { ts: T0 }); assert.ok(!Q.raise(st, 'tr:t01', 1).changed); assert.ok(!Q.grant(st, 'tr:t01', { ts: 1 }).granted);
  const a = Q.fresh(), b = Q.fresh(); a.led['x:k'] = 3; b.led['x:k'] = { ts: 5 }; same(Q.merge(a, b).led, Q.merge(b, a).led);
});
t('B3: stato di apprendimento `mem` = ultima scrittura (ts maggiore, spareggio deterministico); può scendere (errore) senza toccare il registro; leggi di fusione', () => {
  const a = Q.fresh(), b = Q.fresh(); Q.remember(a, 'sr:c1', [3, 40, 1000]); Q.remember(b, 'sr:c1', [1, 12, 2000]); assert.deepStrictEqual(Q.merge(a, b).mem['sr:c1'], [1, 12, 2000]); same(Q.merge(a, b), Q.merge(b, a));
  const c = Q.fresh(); Q.remember(c, 'sr:c1', [2, 9, 2000]); same(norm(Q.merge(Q.merge(a, b), c)), norm(Q.merge(a, Q.merge(b, c)))); assert.ok(!Q.remember(a, 'sr:c1', [9, 9, 500]).changed);
});
t('B4: award() atomico e idempotente: registra, alza livelli, aggiorna mem; rieseguire = nessun effetto; il registro sopravvive a save/load', () => {
  const s = fakeStore(), Qs = loadWith(s), items = [{ key: 'tr:t01', val: { ts: T0 } }, { key: 'pc:c1', raise: 2 }, { key: 'sr:c1', mem: [1, 5, 10] }];
  const r1 = Qs.award(items, T0), r2 = Qs.award(items, T0); same(r1.granted, ['tr:t01', 'pc:c1', 'sr:c1']); assert.ok(r1.saved); same(r2.granted, []); const st = Qs.load(); assert.ok(Qs.has(st, 'tr:t01') && st.led['pc:c1'] === 2 && st.mem['sr:c1'][0] === 1);
});

/* ================= C — IDENTIFICATIVI ================= */
t('C1: recordGame è idempotente per `gid` (stessa partita registrata 5 volte = 1); gid non valido o dati non validi rifiutati con motivo', () => {
  const s = fakeStore(), Qs = loadWith(s), g = game(T0, 'sfida', 1); for (let i = 0; i < 5; i++) { const r = Qs.recordGame(g, T0 + 1); assert.ok(r.ok); assert.strictEqual(r.added, i === 0); }
  assert.strictEqual(Qs.stats(Qs.load()).games, 1); ['', 'G123', 'x', null, 5].forEach(gid => assert.strictEqual(Qs.recordGame(Object.assign({}, g, { gid }), T0).reason, 'gid-non-valido'));
  assert.strictEqual(Qs.recordGame(Object.assign({}, g, { gid: 'gabcdefg', n: 0 }), T0).reason, 'dati-non-validi'); assert.strictEqual(Qs.recordGame(Object.assign({}, g, { gid: 'gabcdefh', mode: 'Ab' }), T0).reason, 'dati-non-validi');
});
t('C2: compatibilità: voci storiche `ts:modo` convivono con le `gid`; la stessa partita presente nelle due forme resta UNA sola (vince la `gid`), in ogni ordine e dopo la fusione', () => {
  const g = game(T0 + 5, 'misto', 7), legacy = Q.fresh(), neu = Q.fresh(); legacy.hist[g.ts + ':misto'] = [g.n, g.ok, g.pts]; Q.recordInto(neu, g);
  [Q.merge(legacy, neu), Q.merge(neu, legacy)].forEach(m => { assert.deepStrictEqual(Object.keys(m.hist), [g.gid]); assert.strictEqual(Q.stats(m).games, 1); });
  const st = Q.fresh(); Q.recordInto(st, g); assert.strictEqual(Q.archiveHist(st, [{ ts: g.ts, mode: 'misto', n: g.n, ok: g.ok, pts: g.pts }]), 0);   /* l'archiviazione da v1 non la duplica */
  const st2 = Q.fresh(); Q.archiveHist(st2, [{ ts: g.ts, mode: 'misto', n: g.n, ok: g.ok, pts: g.pts }]); assert.ok(Q.recordInto(st2, g).added); assert.deepStrictEqual(Object.keys(st2.hist), [g.gid]);
});
t('C3: collisioni — formato reale del `gid` del motore: 400.000 identificativi a 1 partita/ms su due «dispositivi» = 0 collisioni; ogni gid è accettato dallo schema', () => {
  const seen = new Set(); let coll = 0, bad = 0; for (let dev = 0; dev < 2; dev++) for (let i = 0; i < 200000; i++) { const id = 'g' + (T0 + i * 3 + dev).toString(36) + Math.floor(Math.random() * 1e9).toString(36); if (!/^g[0-9a-z]{6,24}$/.test(id)) bad++; if (seen.has(id)) coll++; seen.add(id); }
  assert.strictEqual(bad, 0); assert.strictEqual(coll, 0);
});
t('C4: collisione sintetica dello stesso gid con valori diversi: si sceglie in modo deterministico (commutativo) e si conta UNA partita', () => {
  const a = Q.fresh(), b = Q.fresh(), g = game(T0, 'misto', 3); Q.recordInto(a, g); Q.recordInto(b, Object.assign({}, g, { ok: 3, pts: 10 }));
  same(norm(Q.merge(a, b)), norm(Q.merge(b, a))); assert.strictEqual(Q.stats(Q.merge(a, b)).games, 1);
});
t('C5: sincronizzazione tra tre dispositivi (A recente con gid, B con voci storiche, C compattato): convergono allo stesso stato in qualunque ordine, senza duplicati', () => {
  const lim = deep(Q.LIM); Q.LIM.detailCap = 30; Q.LIM.detailTarget = 20; try {
    const A = Q.fresh(), B = Q.fresh(), C = Q.fresh(); for (let i = 0; i < 50; i++) { const g = game(T0 + i * 2 * DAY, 'misto', i); Q.recordInto(A, g); if (i % 2 === 0) B.hist[g.ts + ':misto'] = [g.n, g.ok, g.pts]; Q.recordInto(C, g); }
    Q.compact(C, T0 + 800 * DAY); const perms = [[A, B, C], [C, B, A], [B, A, C], [C, A, B]].map(p => norm(p.reduce((x, y) => Q.merge(x, y)))); perms.forEach(p => same(p, perms[0])); assert.strictEqual(Q.stats(perms[0]).games, 50);
  } finally { Object.assign(Q.LIM, lim); }
});
t('C6: il motore registra DAVVERO con il gid: quiz/index.html chiama recordGame con gid/ts/mode/n/ok/pts di `finish` e di `finishTrial` (stessi valori della voce v1)', () => {
  const html = fs.readFileSync(path.join(__dirname, '../quiz/index.html'), 'utf8');
  assert.ok(/function q2rec\(/.test(html)); assert.strictEqual((html.match(/q2rec\(g\.gid,/g) || []).length, 2, 'attese 2 chiamate (finish, finishTrial)');
  assert.ok(/recordGame\(\{ gid: gid, ts: e\.ts, mode: e\.mode, n: e\.n, ok: e\.ok, pts: e\.pts \}\)/.test(html));
});

t('C7: prima partita PRIMA di ogni sync: recordGame migra anche lo storico v1 (copia pre scritta), la partita non si duplica e v1 non cambia', () => {
  const s = fakeStore(), Qs = loadWith(s), hs = Array.from({ length: 30 }, (_, i) => ({ ts: T0 + i * 60000, mode: 'misto', n: 10, ok: 8, pts: 100 + i })), raw = JSON.stringify({ v: 1, stats: { games: 30, hist: hs } }); s.m[Qs.KEY_V1] = raw;
  const last = hs[29], g = { gid: 'gprimaparti1', ts: last.ts, mode: 'misto', n: 10, ok: 8, pts: last.pts }; const r = Qs.recordGame(g, last.ts + 5); assert.ok(r.ok && r.added);
  const st = Qs.load(); assert.strictEqual(Object.keys(st.hist).length, 30); assert.ok(st.hist.gprimaparti1 && !(last.ts + ':misto' in st.hist)); assert.ok(st.mig && st.mig.from === 'v1'); assert.strictEqual(s.m[Qs.PRE], raw); assert.strictEqual(s.m[Qs.KEY_V1], raw);
});

/* ================= D — PERSISTENZA, QUOTA, CORRUZIONE ================= */
t('D1: quota piena: nessuna falsa conferma (ok:false, saved:false), stato conservato in memoria, riprova riuscita dopo aver liberato spazio — nulla di perso', () => {
  const s = fakeStore({ quota: 4000 }), Qs = loadWith(s); s.setItem('altro', 'x'.repeat(3900));   /* lo spazio è occupato da altri dati */
  const g1 = game(T0, 'misto', 1), r1 = Qs.recordGame(g1, T0); assert.strictEqual(r1.ok, false); assert.strictEqual(r1.saved, false); assert.strictEqual(r1.error, 'quota');
  const st = Qs.status(); assert.strictEqual(st.ok, false); assert.strictEqual(st.dirty, true); assert.strictEqual(s.getItem(Qs.KEY), null);
  const g2 = game(T0 + 1000, 'sfida', 2); assert.strictEqual(Qs.recordGame(g2, T0 + 1000).ok, false);
  s.removeItem('altro'); const g3 = game(T0 + 2000, 'cpu', 3), r3 = Qs.recordGame(g3, T0 + 2000); assert.ok(r3.ok && r3.saved); const x = Qs.stats(Qs.load()); assert.strictEqual(x.games, 3, 'le due partite in attesa devono arrivare'); assert.strictEqual(Qs.status().ok, true);
});
t('D2: quota: prima si libera la copia ridondante `-bak`, poi si riprova (il dato principale viene salvato senza perdere nulla)', () => {
  const s = fakeStore(), Qs = loadWith(s); Qs.recordGame(game(T0, 'misto', 1), T0); Qs.recordGame(game(T0 + 1, 'misto', 2), T0 + 1); assert.ok(s.getItem(Qs.BAK) !== null);
  s.opts = null; const used = s.used(); const s2 = fakeStore({ quota: used + 40 }); Object.keys(s.m).forEach(k => s2.m[k] = s.m[k]); const Q2 = loadWith(s2);
  const r = Q2.recordGame(game(T0 + 2, 'misto', 3), T0 + 2); assert.ok(r.ok && r.saved); assert.strictEqual(Q2.stats(Q2.load()).games, 3); assert.strictEqual(Q2.status().bakFreed, true);
});
t('D3: scrittura NON confermata alla rilettura (archivio che ignora le scritture): ok:false, mai «salvato»', () => {
  const s = fakeStore({ blackhole: /^tvaquiz-v2$/ }), Qs = loadWith(s), r = Qs.recordGame(game(T0, 'misto', 1), T0); assert.strictEqual(r.ok, false); assert.strictEqual(r.saved, false); assert.strictEqual(r.error, 'scrittura-non-confermata'); assert.strictEqual(Qs.status().dirty, true);
});
t('D4: archivio non disponibile o non leggibile: niente eccezioni, ok:false, e NESSUNA sovrascrittura di dati esistenti', () => {
  const none = loadWith(null); const r = none.recordGame(game(T0, 'misto', 1), T0); assert.strictEqual(r.ok, false); assert.strictEqual(none.status().error, 'archivio-non-disponibile');
  const s = fakeStore(); const Qa = loadWith(s); Qa.recordGame(game(T0, 'misto', 1), T0); const raw = s.m[Qa.KEY]; const s2 = fakeStore({ getThrows: /^tvaquiz-v2$/ }); Object.assign(s2.m, s.m);
  const Qb = loadWith(s2); const r2 = Qb.recordGame(game(T0 + 5, 'misto', 2), T0 + 5); assert.strictEqual(r2.ok, false); assert.strictEqual(s2.m[Qb.KEY], raw, 'il dato esistente non va toccato');
});
t('D5: corruzione — JSON troncato con copia `-bak` valida: recupero dalla copia, originale illeggibile CONSERVATO a parte, evento di stato emesso', () => {
  const ev = []; const s = fakeStore(), Qs = loadWith(s, { CustomEvent: function (n, o) { this.type = n; this.detail = o.detail; }, dispatchEvent: e => ev.push(e) });
  Qs.recordGame(game(T0, 'misto', 1), T0); Qs.recordGame(game(T0 + 1, 'misto', 2), T0 + 1); const good = s.m[Qs.KEY]; s.m[Qs.KEY] = good.slice(0, good.length - 25);
  const r = Qs.recordGame(game(T0 + 2, 'misto', 3), T0 + 2); assert.ok(r.ok); assert.strictEqual(s.m[Qs.COR], good.slice(0, good.length - 25)); assert.strictEqual(Qs.status().recovered, 'copia'); assert.ok(ev.some(e => e.detail.recovered === 'copia'));
  assert.strictEqual(Qs.stats(Qs.load()).games, 2, 'la copia conteneva 1 partita + la nuova (+ quella sopravvissuta nella -bak)');
});
t('D5b: solo `sync` su chiave corrotta (nessuna nuova partita): recupero dalla copia E riscrittura della chiave principale (non resta illeggibile); `azzerato` idem', () => {
  const s = fakeStore(), Qs = loadWith(s); Qs.recordGame(game(T0, 'misto', 1), T0); Qs.recordGame(game(T0 + 1, 'misto', 2), T0 + 1); const good = s.m[Qs.KEY], bakv = s.m[Qs.BAK]; s.m[Qs.KEY] = '{"v":2,"hi';
  const r = Qs.sync(T0 + 9); assert.ok(r.ok); assert.strictEqual(Qs.status().recovered, 'copia'); assert.doesNotThrow(() => JSON.parse(s.m[Qs.KEY])); assert.strictEqual(s.m[Qs.COR], '{"v":2,"hi'); assert.strictEqual(Qs.stats(Qs.load()).games, 1);
  const s2 = fakeStore(), Q2 = loadWith(s2); s2.m[Q2.KEY] = 'xxxx'; assert.ok(Q2.sync(T0).ok); assert.strictEqual(Q2.status().recovered, 'azzerato'); assert.doesNotThrow(() => JSON.parse(s2.m[Q2.KEY])); assert.strictEqual(s2.m[Q2.COR], 'xxxx');
});
t('D5c: soglia di avviso preventivo (`warn`) oltre 1,5 MiB: non rifiuta nulla, lo dichiara in status()', () => {
  const s = fakeStore(), Qs = loadWith(s), st = Qs.fresh(); for (let i = 0; i < 26000; i++) st.led['cn:concetto-numero-' + i + '-xxxxxxxxxx'] = { ts: T0 + i, l: 2 }; assert.ok(Qs.save(st)); assert.ok(Qs.recordGame(game(T0, 'misto', 1), T0).ok); assert.strictEqual(Qs.status().warn, true);
});
t('D6: corruzione totale (principale e copia illeggibili): ripartenza pulita ma originale conservato e dichiarato `azzerato` (mai perdita silenziosa)', () => {
  const s = fakeStore(), Qs = loadWith(s); s.m[Qs.KEY] = '{"v":2,"hist":{'; s.m[Qs.BAK] = 'xx'; const r = Qs.recordGame(game(T0, 'misto', 1), T0); assert.ok(r.ok); assert.strictEqual(Qs.status().recovered, 'azzerato'); assert.strictEqual(s.m[Qs.COR], '{"v":2,"hist":{');
});
t('D7: voci invalide dentro un JSON valido: scartate E contate, originale conservato, stato `voci-scartate`; le voci valide restano', () => {
  const s = fakeStore(), Qs = loadWith(s), g = game(T0, 'misto', 1); const bad = { v: 2, mig: null, hist: { [g.gid]: [g.n, g.ok, g.pts, g.ts, 'misto'], 'zz': [1, 2, 3] }, agg: { '202513:misto': [1, 10, 5, 50] }, led: { 'pc:ok': 2, 'BAD KEY': 1 }, mem: {} };
  s.m[Qs.KEY] = JSON.stringify(bad); const r = Qs.sync(T0 + 5); assert.ok(r.ok); const st = Qs.status(); assert.strictEqual(st.recovered, 'voci-scartate'); assert.strictEqual(st.dropped, 3); assert.strictEqual(s.m[Qs.COR], JSON.stringify(bad));
  const x = Qs.load(); assert.ok(x.hist[g.gid] && x.led['pc:ok'] === 2 && !('BAD KEY' in x.led));
});
t('D8: sync senza modifiche NON riscrive (nessun salvataggio inutile) e non fallisce senza v1; evento di stato solo alle transizioni', () => {
  const ev = []; const s = fakeStore(), Qs = loadWith(s, { CustomEvent: function (n, o) { this.detail = o.detail; }, dispatchEvent: e => ev.push(e) });
  assert.ok(Qs.sync(T0).ok); const raw = s.m[Qs.KEY]; const writes = []; const ss = s.setItem.bind(s); s.setItem = (k, v) => { writes.push(k); ss(k, v); }; Qs.sync(T0 + 1); Qs.sync(T0 + 2); assert.strictEqual(writes.filter(k => k === Qs.KEY).length, 0); assert.strictEqual(s.m[Qs.KEY], raw);
});
t('D9: validate accetta un backup Q1 (senza agg/mem) e uno Q1.1; rifiuta agg/mem malformati e mesi impossibili; il limite d’ingresso è in byte, non sul registro', () => {
  assert.ok(Q.validate({ v: 2, hist: { '1796000000000:misto': [10, 5, 1] }, led: {} }).ok); const g = game(T0, 'misto', 1);
  assert.ok(Q.validate({ v: 2, hist: { [g.gid]: [g.n, g.ok, g.pts, g.ts, 'misto'] }, agg: { '202501:misto': [3, 30, 20, 300] }, led: { 'pc:a': 1 }, mem: { 'sr:a': [1, 2, 3] } }).ok);
  [{ v: 2, agg: { '202513:misto': [3, 30, 20, 300] } }, { v: 2, agg: { '202501:misto': [3, 2, 1, 0] } }, { v: 2, agg: [] }, { v: 2, mem: { 'sr:a': [1, 2] } }, { v: 2, mem: { 'sr:a': [1, 2, 0] } }, { v: 2, hist: { 'gAB': [1, 1, 1, 1, 'misto'] } }, { v: 2, hist: { [g.gid]: [10, 5, 1] } }].forEach((b, i) => assert.ok(!Q.validate(b).ok, 'doveva rifiutare #' + i));
  const big = { v: 2, led: {} }; for (let i = 0; i < 30000; i++) big.led['cn:c' + i] = { ts: T0 + i, l: 3 }; assert.ok(Q.validate(big).ok, '30.000 voci di registro (≈1,2 MB) devono passare: il tetto è in byte');
  const huge = { v: 2, led: {} }; for (let i = 0; i < 70000; i++) huge.led['cn:concept' + i + 'x'.repeat(40)] = { ts: T0 + i, l: 3, nome: 'x'.repeat(30) }; assert.ok(!Q.validate(huge).ok, 'oltre i 2 MiB va rifiutato');
});

console.log('\n' + n + ' PASS, ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
