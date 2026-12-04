'use strict';
/* Q1 — Quiz Marvel 2.0: test del nucleo dati `tvaquiz-v2` (Node, SOLO dati sintetici, nessun dato reale, nessun ripristino su dati reali).
   Copre: fonte canonica unica, migrazione idempotente, archivio storico, merge (commutativo/associativo/idempotente), protezione in sostituzione,
   backup vecchi, sync divergente, duplicati, rollback, quota/corruzione, regola Missioni D4 (tre copie allineate), non regressione del motore. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const Q = require('../quiz2/core.js');
let n = 0, fail = 0; const t = (name, f) => { try { f(); n++; console.log('PASS ' + name); } catch (e) { fail++; console.log('FAIL ' + name + ' :: ' + e.message); } };
const deep = x => JSON.parse(JSON.stringify(x)), T0 = Date.UTC(2026, 11, 4, 10, 0, 0);
const mkHist = (from, k, mode) => Array.from({ length: k }, (_, i) => ({ ts: T0 + (from + i) * 60000, mode: mode || 'misto', n: 10, ok: 8 + (i % 3), pts: 100 + i }));
const v1of = (hist, extra) => Object.assign({ v: 1, stats: { games: hist.length, hist: hist.slice(-30) }, campaign: { levels: { 'w01-l1': { stars: 2, plays: 3 } }, bosses: {} }, unlocked: { a: 1 }, game: { gid: 'x' } }, extra || {});
function fakeStore(opts) {
  const m = {}; opts = opts || {};
  return { m, getItem: k => (Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null), setItem(k, v) { if (opts.failKeys && opts.failKeys.test(k)) throw new Error('QuotaExceededError'); m[k] = String(v); }, removeItem(k) { delete m[k]; } };
}
function withStore(s, f) { const prev = global.window; global.window = { localStorage: s }; const Qf = (() => { delete require.cache[require.resolve('../quiz2/core.js')]; const g = global.window; const saved = global.window; return require('../quiz2/core.js'); })(); try { return f(Qf, s); } finally { global.window = prev; } }
/* il modulo usa `root.localStorage` con root = this (Node) → si prova tramite un nuovo contesto `vm` che definisce window */
function loadWith(s) { const src = fs.readFileSync(path.join(__dirname, '../quiz2/core.js'), 'utf8'); const ctx = { window: { localStorage: s }, Date, JSON, Object, Array, Math, isFinite, Infinity }; ctx.window.window = ctx.window; vm.createContext(ctx); vm.runInContext(src, ctx); return ctx.window.tvaQuiz2; }

/* ---------- fonte canonica unica ---------- */
t('migrazione: v1 NON viene mai modificato (deep-equal prima/dopo, anche dopo più sincronizzazioni)', () => {
  const s = fakeStore(), Qs = loadWith(s), v1 = v1of(mkHist(0, 30)); s.setItem(Q.KEY_V1, JSON.stringify(v1)); const raw = s.getItem(Q.KEY_V1);
  Qs.sync(T0); Qs.sync(T0 + 1); Qs.sync(T0 + 2); assert.strictEqual(s.getItem(Q.KEY_V1), raw);
});
t('migrazione idempotente: la seconda esecuzione non cambia nulla (nessun salvataggio, `mig.at` invariato)', () => {
  const st = Q.fresh(), v1 = v1of(mkHist(0, 12)), a = Q.migrate(st, v1, T0), snap = JSON.stringify(st), b = Q.migrate(st, v1, T0 + 99999);
  assert.ok(a.changed && a.first && a.archived === 12); assert.ok(!b.changed && !b.first && b.archived === 0); assert.strictEqual(JSON.stringify(st), snap);
});
t('archivio esteso: la finestra di v1 (30) scorre, l’archivio conserva TUTTO senza duplicati né buchi', () => {
  const s = fakeStore(), Qs = loadWith(s); let all = mkHist(0, 30); s.setItem(Q.KEY_V1, JSON.stringify(v1of(all))); Qs.sync(T0);
  for (let round = 0; round < 4; round++) { all = all.concat(mkHist(30 + round * 7, 7)); s.setItem(Q.KEY_V1, JSON.stringify(v1of(all))); Qs.sync(T0 + round); Qs.sync(T0 + round); }
  const st = Qs.load(); assert.strictEqual(Object.keys(st.hist).length, 58); all.forEach(e => assert.ok(st.hist[Q.histKeyOf(e)], 'manca ' + e.ts));
});
t('v1 assente, vuoto o corrotto: nessuna eccezione, marcatore `from:none`, nulla scritto in v1', () => {
  [null, '{rotto', '[]', '{"v":2}'].forEach(raw => { const s = fakeStore(), Qs = loadWith(s); if (raw !== null) s.setItem(Q.KEY_V1, raw); const r = Qs.sync(T0);
    assert.ok(r.ok); assert.strictEqual(Qs.load().mig.from, 'none'); assert.strictEqual(s.getItem(Q.KEY_V1), raw); });
});
t('copia di sicurezza pre-migrazione: scritta una volta sola e mai sovrascritta', () => {
  const s = fakeStore(), Qs = loadWith(s), a = JSON.stringify(v1of(mkHist(0, 5))); s.setItem(Q.KEY_V1, a); Qs.sync(T0); assert.strictEqual(s.getItem(Q.PRE), a);
  s.setItem(Q.KEY_V1, JSON.stringify(v1of(mkHist(0, 9)))); Qs.sync(T0 + 1); assert.strictEqual(s.getItem(Q.PRE), a); assert.strictEqual(Qs.recoverableV1().stats.games, 5);
});
t('quota piena su v2: sync non lancia, restituisce ok:false e lascia intatto v1', () => {
  const s = fakeStore({ failKeys: /^tvaquiz-v2$/ }), Qs = loadWith(s), raw = JSON.stringify(v1of(mkHist(0, 5))); s.setItem(Q.KEY_V1, raw); const r = Qs.sync(T0);
  assert.strictEqual(r.ok, false); assert.strictEqual(s.getItem(Q.KEY_V1), raw);
});

/* ---------- rollback e doppio salvataggio ---------- */
t('rollback: i progressi fatti DOPO la migrazione (nel formato legacy) restano tutti in v1; riattivando v2 l’archivio si riallinea', () => {
  const s = fakeStore(), Qs = loadWith(s); let h = mkHist(0, 10); s.setItem(Q.KEY_V1, JSON.stringify(v1of(h))); Qs.sync(T0);
  const led = Qs.load(); Qs.grant(led, 'lv:w10-l1', { ts: T0, st: 3 }); Qs.save(led);
  /* rollback = la vecchia UI continua a giocare e a scrivere solo v1 */
  h = h.concat(mkHist(10, 5)); const v1 = v1of(h, { campaign: { levels: { 'w01-l1': { stars: 3, plays: 4 }, 'w01-l2': { stars: 1, plays: 1 } }, bosses: {} }, unlocked: { a: 1, b: 1 } }); s.setItem(Q.KEY_V1, JSON.stringify(v1));
  assert.deepStrictEqual(JSON.parse(s.getItem(Q.KEY_V1)).campaign.levels['w01-l2'], { stars: 1, plays: 1 });   /* nulla da recuperare: v1 ha già tutto */
  Qs.sync(T0 + 5); const st = Qs.load(); assert.strictEqual(Object.keys(st.hist).length, 15); assert.ok(Qs.has(st, 'lv:w10-l1'), 'il registro nuovo non si perde col rollback');
});
t('nessuna divergenza: v2 non contiene copie di stelle, medaglie, titoli, sigilli o statistiche di v1', () => {
  const s = fakeStore(), Qs = loadWith(s); s.setItem(Q.KEY_V1, JSON.stringify(v1of(mkHist(0, 8)))); Qs.sync(T0); const j = s.getItem(Q.KEY);
  ['campaign', 'unlocked', 'stats', 'equipped', 'claims', 'daily', 'counted', 'seen', 'wrong'].forEach(k => assert.ok(!new RegExp('"' + k + '"').test(j), 'duplicato: ' + k));
  assert.deepStrictEqual(Object.keys(JSON.parse(j)).sort(), ['agg', 'hist', 'led', 'mem', 'mig', 'v']);   /* Q1.1: agg/mem additivi e vuoti; nessuna copia di dati v1 */
});
t('chiave v2 assente = primo avvio/azzeramento voluto: la copia `-bak` non la resuscita; chiave illeggibile → recupero dalla `-bak`', () => {
  const s = fakeStore(), Qs = loadWith(s); s.setItem(Q.KEY_V1, JSON.stringify(v1of(mkHist(0, 4)))); Qs.sync(T0); const st = Qs.load(); Qs.grant(st, 'pc:x', 5); Qs.save(st); Qs.grant(st, 'pc:y', 6); Qs.save(st);   /* -bak = stato precedente */
  s.setItem(Q.KEY, '{rotto'); assert.ok(Qs.has(Qs.load(), 'pc:x'));
  s.removeItem(Q.KEY); assert.ok(Qs.isEmpty(Qs.load()));
});

/* ---------- merge / sync / import ---------- */
function rnd(seed) { let a = seed | 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
function randState(r) {
  const st = Q.fresh(); if (r() < .8) st.mig = { v: 1, at: T0 + Math.floor(r() * 1e6), from: r() < .5 ? 'v1' : 'none', n: Math.floor(r() * 50) };
  for (let i = 0, k = Math.floor(r() * 12); i < k; i++) { const e = { ts: T0 + Math.floor(r() * 30) * 60000, mode: r() < .5 ? 'misto' : 'sfida', n: 10, ok: Math.floor(r() * 11), pts: Math.floor(r() * 300) }; Q.archiveHist(st, [e]); }
  for (let i = 0, k = Math.floor(r() * 8); i < k; i++) st.led['pc:k' + Math.floor(r() * 10)] = r() < .5 ? Math.floor(r() * 9) : { ts: T0 + Math.floor(r() * 5), n: Math.floor(r() * 5) };
  return st;
}
const same = (a, b) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b));
const norm = o => { const s = deep(o); s.hist = Object.fromEntries(Object.keys(s.hist).sort().map(k => [k, s.hist[k]])); s.led = Object.fromEntries(Object.keys(s.led).sort().map(k => [k, s.led[k]])); return s; };
t('merge: commutativo, associativo e idempotente su 300 casi casuali (sincronizzazione divergente, duplicati)', () => {
  const r = rnd(7); for (let i = 0; i < 300; i++) { const a = randState(r), b = randState(r), c = randState(r);
    same(norm(Q.merge(a, b)), norm(Q.merge(b, a))); same(norm(Q.merge(Q.merge(a, b), c)), norm(Q.merge(a, Q.merge(b, c)))); same(norm(Q.merge(a, a)), norm(Q.merge(a, Q.fresh())));
    const m = Q.merge(a, b); same(norm(Q.merge(m, a)), norm(m)); same(norm(Q.merge(m, b)), norm(m)); }
});
t('merge: nessuna voce scende o sparisce (partite, registro, ricompense) e `mig.at` = il più antico', () => {
  const r = rnd(11); for (let i = 0; i < 200; i++) { const a = randState(r), b = randState(r), m = Q.merge(a, b);
    [a, b].forEach(x => { Object.keys(x.hist).forEach(k => assert.ok(m.hist[k] && m.hist[k][1] >= x.hist[k][1])); Object.keys(x.led).forEach(k => assert.ok(k in m.led)); });
    if (a.mig && b.mig) assert.strictEqual(m.mig.at, Math.min(a.mig.at, b.mig.at)); }
});
t('protezione in sostituzione (importa/ripristina/sync): un backup VECCHIO o VUOTO non toglie nulla; entrambi vuoti → null', () => {
  const loc = Q.fresh(); Q.archiveHist(loc, mkHist(0, 20)); Q.grant(loc, 'pc:a', 3); loc.mig = { v: 1, at: T0, from: 'v1', n: 20 };
  const old = Q.fresh(); Q.archiveHist(old, mkHist(0, 5)); old.mig = { v: 1, at: T0 + 5, from: 'v1', n: 5 };
  [old, null, {}, Q.fresh()].forEach(inc => { const p = Q.protect(loc, inc); assert.strictEqual(Object.keys(p.hist).length, 20); assert.ok('pc:a' in p.led); });
  assert.strictEqual(Q.protect(null, null), null); assert.strictEqual(Q.protect({}, Q.fresh()), null);
  const p2 = Q.protect(null, old); assert.strictEqual(Object.keys(p2.hist).length, 5);   /* dispositivo nuovo: arriva l’intero backup */
});
t('profilo vecchio senza il campo quizV2: undefined/null non cancella il registro locale (via protect con incoming null)', () => {
  const loc = Q.fresh(); Q.grant(loc, 'pc:a', 1); const p = Q.protect(loc, null); assert.ok('pc:a' in p.led);
});
t('duplicati: stessa partita importata più volte = una sola voce; ricompensa registrata una volta (idempotente)', () => {
  const st = Q.fresh(), h = mkHist(0, 6); for (let i = 0; i < 4; i++) Q.archiveHist(st, h); assert.strictEqual(Object.keys(st.hist).length, 6);
  assert.ok(Q.grant(st, 'tr:primo', { ts: T0 }).granted); assert.strictEqual(Q.grant(st, 'tr:primo', { ts: T0 + 1 }).reason, 'gia-registrata'); assert.strictEqual(st.led['tr:primo'].ts, T0);
  const b = Q.fresh(); Q.grant(b, 'tr:primo', { ts: T0 + 500 }); assert.strictEqual(Q.merge(st, b).led['tr:primo'].ts, T0, 'vale la prima registrazione');
});

/* ---------- validatore del profilo ---------- */
t('validate accetta il registro valido e RIFIUTA (non ripara) campi estranei, versioni, voci malformate, eccessi', () => {
  const ok = Q.fresh(); Q.archiveHist(ok, mkHist(0, 3)); Q.grant(ok, 'pc:a', 2); assert.ok(Q.validate(ok).ok); assert.ok(Q.validate({ v: 2 }).ok);
  const bad = [null, [], { v: 1 }, { v: 2, extra: 1 }, { v: 2, game: {} }, { v: 2, mig: { v: 1 } }, { v: 2, hist: [] }, { v: 2, hist: { 'x': [10, 5, 1] } }, { v: 2, hist: { '1796000000000:misto': [10, 11, 1] } },
    { v: 2, hist: { '1796000000000:Misto': [10, 5, 1] } }, { v: 2, led: { 'PC:x': 1 } }, { v: 2, led: { 'pc:x': 'testo' } }, { v: 2, led: { 'pc:x': { a: [1] } } }, { v: 2, led: { '__proto__:x': 1 } }];
  bad.forEach((b, i) => assert.ok(!Q.validate(b).ok, 'doveva rifiutare #' + i));
  const big = Q.fresh(); for (let i = 0; i < Q.LIM.maxHistIn + 1; i++) big.hist[(1796000000000 + i) + ':misto'] = [10, 5, 1]; assert.ok(!Q.validate(big).ok);
});
t('validate/sane: nessuna iniezione (chiavi pericolose, stringhe di controllo) né pollution di Object.prototype', () => {
  const evil = JSON.parse('{"v":2,"led":{"pc:ok":{"__proto__":{"x":1}}},"hist":{}}'); assert.ok(!Q.validate(evil).ok); Q.sane(evil); assert.strictEqual({}.x, undefined);
  assert.ok(!Q.validate({ v: 2, led: { 'pc:a': { ts: 1, t: 'a\u0000b' } } }).ok);
});

/* ---------- regola Missioni D4 (tre copie allineate) ---------- */
const parseSet = (txt, re) => { const m = txt.match(re); assert.ok(m, 'elenco non trovato'); return Object.keys(eval('(' + m[1] + ')')).sort(); };
t('D4: modalità valide = sfida, categoria, misto, allenamento, ruota, duello, cpu, campagna (+ rapida, ascesa riservate); escluse sopravvivenza, ripasso, giornaliera, boss, <10', () => {
  ['sfida', 'categoria', 'misto', 'allenamento', 'ruota', 'duello', 'cpu', 'campagna', 'rapida', 'ascesa'].forEach(m => { assert.ok(Q.eligible(m, 10)); assert.ok(!Q.eligible(m, 9)); assert.ok(!Q.eligible(m, 10, { review: true })); });
  ['sopravvivenza', 'ripasso', 'giornaliera', 'boss', 'sconosciuta', '', null, undefined, '__proto__', 'constructor', 'toString'].forEach(m => assert.ok(!Q.eligible(m, 20), String(m)));
});
t('D4: le tre copie dell’elenco (core v2, motore del Quiz, segnali Missioni) coincidono', () => {
  const core = Object.keys(Q.ELIGIBLE_MODES).sort(), html = fs.readFileSync(path.join(__dirname, '../quiz/index.html'), 'utf8'), seg = fs.readFileSync(path.join(__dirname, '../missioni2/segnali.js'), 'utf8');
  assert.deepStrictEqual(parseSet(html, /var MISSION_MODES = (\{[^}]*\})/), core); assert.deepStrictEqual(parseSet(seg, /var QUIZ_MODI = (\{[^}]*\})/), core);
});
t('D4: per i dati ESISTENTI il risultato è identico a prima (tutte le modalità attuali tranne giornaliera/boss) — segnali.js validaQuiz', () => {
  const seg = fs.readFileSync(path.join(__dirname, '../missioni2/segnali.js'), 'utf8'), src = seg.match(/var QUIZ_MODI[^\n]*\n\s*function validaQuiz[^\n]*/)[0], f = new Function(src + '; return validaQuiz;')();
  const old = g => g && g.mode !== 'giornaliera' && g.mode !== 'boss' && g.n >= 10 && g.ok / g.n >= 0.8;
  ['allenamento', 'sfida', 'categoria', 'misto', 'ruota', 'duello', 'cpu', 'campagna', 'giornaliera', 'boss'].forEach(mode => [[10, 8], [10, 7], [9, 9], [20, 16], [20, 15], [30, 24]].forEach(([nn, ok]) => assert.strictEqual(!!f({ mode, n: nn, ok }), !!old({ mode, n: nn, ok }), mode + nn + ':' + ok)));
  assert.ok(!f({ mode: 'sopravvivenza', n: 20, ok: 20 })); assert.ok(!f({ mode: 'ripasso', n: 20, ok: 20 })); assert.ok(!f(null)); assert.ok(!f({ mode: 'misto', n: 10, ok: 8, review: false, constructor: 1 }) === false);
});

/* ---------- il motore legacy non cambia ---------- */
t('motore Quiz: missionEligible identico al comportamento precedente per le modalità attuali; nessun cambiamento ai dati di gioco', () => {
  const html = fs.readFileSync(path.join(__dirname, '../quiz/index.html'), 'utf8'), a = html.indexOf('<script>/* TVA Quiz LAB — motore'), b = html.indexOf('</script>', a);
  const code = html.slice(a + '<script>'.length, b), ctx = { window: undefined, module: { exports: {} }, setTimeout, clearTimeout, console, Date, JSON, Math, Object, Array, String, Number, RegExp, parseInt, parseFloat, isNaN, isFinite }; ctx.exports = ctx.module.exports; vm.createContext(ctx); vm.runInContext(code, ctx);
  const E = ctx.module.exports.missionEligible ? ctx.module.exports : ctx.window; assert.ok(E && E.missionEligible, 'motore non caricato');
  const mk = (mode, nn, win) => ({ mode, n: nn, result: { win }, answers: new Array(nn).fill(true) });
  ['allenamento', 'sfida', 'categoria', 'misto', 'ruota', 'duello', 'cpu', 'campagna'].forEach(m => { assert.ok(E.missionEligible(mk(m, 10, true))); assert.ok(!E.missionEligible(mk(m, 9, true))); assert.ok(!E.missionEligible(mk(m, 10, false))); });
  ['giornaliera', 'boss', 'sopravvivenza', 'ripasso'].forEach(m => assert.ok(!E.missionEligible(mk(m, 10, true))));
  const g = mk('misto', 10, true); g.review = true; assert.ok(!E.missionEligible(g));
});

/* ---------- duelli Friends: generatore legacy congelato (golden calcolato PRIMA delle modifiche Q1, 04/12/2026) ---------- */
t('duelli Friends: `legacy().genQuiz` produce esattamente le stesse domande per 40 semi (hash golden); banca/cataloghi legacy invariati', () => {
  const crypto = require('crypto'), html = fs.readFileSync(path.join(__dirname, '../quiz/index.html'), 'utf8'), a = html.indexOf('<script>/* TVA Quiz LAB — motore'), b = html.indexOf('</script>', a);
  const ctx = { window: undefined, module: { exports: {} }, setTimeout, clearTimeout, console, Date, JSON, Math, Object, Array, String, Number, RegExp, parseInt, parseFloat, isNaN, isFinite }; vm.createContext(ctx); vm.runInContext(html.slice(a + 8, b), ctx);
  const E = ctx.module.exports, j = id => JSON.parse(html.match(new RegExp('<script type="application/json" id="' + id + '">([\\s\\S]*?)</script>'))[1]), mem = {};
  E.CFG.storage = { getItem: k => mem[k] || null, setItem: (k, v) => { mem[k] = String(v); } }; E.load(j('quizBankData'), j('quizCatalogData'), { facts: j('quizFactsData'), today: '2026-12-03' });
  const h = crypto.createHash('sha256'); for (let s = 1; s <= 40; s++) h.update(JSON.stringify(E.legacy().genQuiz(s * 7919, 10 + (s % 3) * 5)));
  assert.strictEqual(h.digest('hex'), 'b238ceb691a78b5b5c7ca7c013aafd7713f9bb10a67e57aa24a74dac753a63e1');
});

console.log('\n' + n + ' PASS, ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
