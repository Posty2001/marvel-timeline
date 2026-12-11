// Test del nucleo puro della chat F2 (friends3/chatcore.js). Nessuna rete. node tests/f2_core_test.mjs
import { createRequire } from 'node:module'; import assert from 'node:assert/strict'; import { webcrypto } from 'node:crypto';
const C = createRequire(import.meta.url)('../friends3/chatcore.js'); let n = 0;
const t = (name, fn) => { try { fn(); n++; } catch (e) { console.error('FAIL', name, e.message); process.exitCode = 1; } };
const ta = async (name, fn) => { try { await fn(); n++; } catch (e) { console.error('FAIL', name, e.message); process.exitCode = 1; } };
const rnd = k => Uint8Array.from({ length: k }, () => Math.floor(Math.random() * 256));
t('mid valido, univoco e ≤40', () => { const s = new Set(); for (let i = 0; i < 2000; i++) { const m = C.newMid(rnd, 1.7e12 + i); assert.ok(C.validMid(m) && m.length <= 40); s.add(m); } assert.equal(s.size, 2000); });
t('mid non validi', () => { ['', 'a b', 'a/b', 'x'.repeat(41), null, 5, 'a.b'].forEach(m => assert.equal(C.validMid(m), false)); });
t('testo ripulito', () => { assert.equal(C.cleanText('  ciao\u0007\r\nmondo‮ '), 'ciao\nmondo'); assert.equal(C.cleanText('x'.repeat(3000)).length, 2000); assert.equal(C.cleanText(null), ''); });
t('ops.send accoppia il contatore', () => { const o = C.ops.send('p', 'u', 'm1', 'ciao', 5, 7, 'm0'); assert.equal(o['pairs/p/cnt/active'], 8); assert.equal(o['pairs/p/cnt/last'], 'm1'); assert.deepEqual(o['pairs/p/chat/m1'], { from: 'u', ts: 5, t: 'ciao', reply: 'm0' }); assert.equal(Object.keys(C.ops.send('p', 'u', 'm1', 'c', 5, 0)['pairs/p/chat/m1']).includes('reply'), false); });
t('ops archivio', () => { const o = C.ops.archRemoveOne('p', 'm1', 10, 3); assert.equal(o['pairs/p/chat/m1'], null); assert.equal(o['pairs/p/cnt/active'], 9); assert.equal(o['pairs/p/archive/pending/removed'], 4); assert.equal(o['pairs/p/cnt/last'], 'm1'); });
t('normMsg scarta il malformato, tombstone senza testo', () => { assert.equal(C.normMsg('a b', { from: 'u', ts: 1, t: 'x' }), null); assert.equal(C.normMsg('m', { from: 'u', t: 'x' }), null); const d = C.normMsg('m', { from: 'u', ts: 1, t: 'segreto', del: true }); assert.equal(d.t, ''); assert.equal(d.del, true); });
t('ordinamento stabile (ts, id) e giorni', () => { const mk = (id, ts) => C.normMsg(id, { from: 'u', ts, t: id }); const l = C.sorted({ b: mk('b', 5), a: mk('a', 5), c: mk('c', 1) }); assert.deepEqual(l.map(x => x.id), ['c', 'a', 'b']); const D = 86400000, g = C.groupDays([mk('x', 1000), mk('y', 2000), mk('z', 2 * D + 5)], 0); assert.equal(g.length, 2); assert.equal(g[0].items.length, 2); });
t('non letti: solo del partner, non eliminati, dopo l\'ultima lettura', () => { const l = [{ from: 'b', ts: 10, del: false }, { from: 'b', ts: 20, del: true }, { from: 'a', ts: 30, del: false }, { from: 'b', ts: 40, del: false }]; assert.equal(C.unread(l, 'a', 0), 2); assert.equal(C.unread(l, 'a', 10), 1); assert.equal(C.unread(l, 'a', 40), 0); });
t('ricerca senza accenti, multi-termine, ignora eliminati e query corte', () => { const l = [C.normMsg('a', { from: 'u', ts: 1, t: 'Città di Thanos' }), C.normMsg('b', { from: 'u', ts: 2, t: 'niente', del: true }), C.normMsg('c', { from: 'u', ts: 3, t: 'thanos e citta' })]; assert.deepEqual(C.search(l, 'citta thanos'), ['a', 'c']); assert.deepEqual(C.search(l, 'x'), []); assert.deepEqual(C.search(l, 'niente'), []); });
t('indicatore capienza: 90% avviso, 100% pieno', () => { assert.equal(C.meter(17999).warn, false); assert.equal(C.meter(18000).warn, true); assert.equal(C.meter(18000).pct, 90); assert.equal(C.meter(20000).full, true); assert.equal(C.meter(25000).pct, 100); });
t('coda: dedup, stati, attese crescenti, ordine, purge, uid vincolato', () => {
  const q = C.qNew(); assert.ok(C.qAdd(q, { mid: 'm1', pid: 'p', uid: 'u', t: 'a', at: 1 }).ok); assert.ok(C.qAdd(q, { mid: 'm1', pid: 'p', uid: 'u', t: 'a', at: 1 }).dup); C.qAdd(q, { mid: 'm2', pid: 'p', uid: 'u', t: 'b', at: 2 }); C.qAdd(q, { mid: 'm3', pid: 'p', uid: 'other', t: 'c', at: 0 });
  assert.equal(C.qDue(q, 100, 'u', 'p').mid, 'm1'); assert.equal(C.qDue(q, 100, 'other', 'p').mid, 'm3'); assert.equal(C.qDue(q, 100, 'x', 'p'), null);
  C.qRetry(q, 'm1', 'msg', 1000); const it = q.items[0]; assert.equal(it.n, 1); assert.equal(it.next, 1000 + C.backoff(0)); assert.equal(C.qDue(q, 1001, 'u', 'p'), null, 'm2 non scavalca m1');
  assert.ok(C.backoff(1) > C.backoff(0) && C.backoff(50) === C.backoff(6));
  C.qFail(q, 'm1', 'msg', 'PERMISSION_DENIED', 5); assert.equal(q.items[0].st, 'fallito'); assert.equal(C.qDue(q, 9e9, 'u', 'p').mid, 'm2');
  C.qDone(q, 'm2', 'msg'); assert.equal(q.items.some(x => x.mid === 'm2'), false); assert.equal(C.qPurge(q, 'p'), 2); assert.equal(q.items.length, 0); });
t('coda: limiti e sanificazione di dati corrotti', () => { const q = C.qNew(); for (let i = 0; i < 50; i++) assert.ok(C.qAdd(q, { mid: 'm' + i, pid: 'p', uid: 'u', t: 'x', at: i }).ok); assert.equal(C.qAdd(q, { mid: 'mx', pid: 'p', uid: 'u', t: 'x', at: 99 }).why, 'piena');
  const s = C.qSane({ items: [{ mid: 'ok1', pid: 'p', uid: 'u', k: 'msg', t: 'x', at: 1, st: 'invio' }, { mid: 'bad id', pid: 'p', uid: 'u', t: 'x', at: 1, st: 'coda' }, { mid: 'ok2', pid: 'p', uid: 'u', t: '', at: 1, st: 'coda' }, { mid: 'ok3', pid: 'p', uid: 'u', st: 'zzz', t: 'x', at: 1 }, 5, null] });
  assert.equal(s.items.length, 1); assert.equal(s.items[0].st, 'coda', '«invio» interrotto torna in coda'); assert.equal(C.qSane('x').items.length, 0); });
t('classificazione errori', () => { assert.equal(C.classify({ code: 'f3/offline' }), 'ripeti'); assert.equal(C.classify({ code: 'f3/timeout' }), 'ripeti'); assert.equal(C.classify({ code: 'PERMISSION_DENIED' }), 'rifiuto'); assert.equal(C.classify({ code: 'PERMISSION_DENIED' }, { contesa: true }), 'ripeti'); assert.equal(C.classify({ code: 'auth/user-token-expired' }), 'sessione'); assert.equal(C.classify(null), 'ripeti'); });
await ta('impronta deterministica, sensibile a ogni campo, indipendente dall\'ordine di arrivo', async () => {
  const mk = (id, ts, t, o = {}) => C.normMsg(id, { from: 'u', ts, t, ...o }), L = [mk('a', 1, 'uno'), mk('b', 2, 'due', { ed: 9 }), mk('c', 3, 'tre')];
  const h1 = await C.digest(C.exportMsgs(L, 3), webcrypto.subtle), h2 = await C.digest(C.exportMsgs(L.slice().reverse(), 3), webcrypto.subtle); assert.equal(h1, h2); assert.match(h1, /^[0-9a-f]{64}$/);
  const L2 = L.map(x => ({ ...x })); L2[1].t = 'DUE'; assert.notEqual(await C.digest(C.exportMsgs(L2, 3), webcrypto.subtle), h1, 'una modifica successiva cambia l\'impronta');
  assert.notEqual(await C.digest(C.exportMsgs(L, 2), webcrypto.subtle), h1); });
await ta('esportazione verificabile: integra passa, alterata no', async () => {
  const L = [1, 2, 3].map(i => C.normMsg('m' + i, { from: 'u', ts: i, t: 'x' + i })), h = await C.digest(C.exportMsgs(L, 3), webcrypto.subtle), ex = C.buildExport('p', L, 3, h, 'u', 99);
  assert.equal((await C.checkExport(JSON.parse(JSON.stringify(ex)), webcrypto.subtle)).ok, true);
  const bad = JSON.parse(JSON.stringify(ex)); bad.messages[1].t = 'manomesso'; const r = await C.checkExport(bad, webcrypto.subtle); assert.equal(r.ok, false); assert.equal(r.why, 'impronta');
  const bad2 = JSON.parse(JSON.stringify(ex)); bad2.messages.pop(); assert.equal((await C.checkExport(bad2, webcrypto.subtle)).ok, false);
  assert.equal((await C.checkExport({ format: 'x' }, webcrypto.subtle)).ok, false); });
t('piano di archiviazione: i più vecchi, confine a istante intero, ≤5000, lascia i recenti', () => {
  const L = Array.from({ length: 1000 }, (_, i) => C.normMsg('m' + String(i).padStart(4, '0'), { from: 'u', ts: 1000 + Math.floor(i / 2), t: 'x' }));   // coppie con lo stesso ts
  const p = C.planArchive(L, 200); assert.ok(p && p.n <= 800 && p.n >= 1); assert.equal(p.ids.length, p.n); const inside = L.filter(m => m.ts <= p.upTo).length; assert.equal(inside, p.n, 'nessun messaggio con ts ≤ upTo resta fuori');
  assert.equal(C.planArchive(L.slice(0, 150), 200), null);
  const big = Array.from({ length: 12000 }, (_, i) => C.normMsg('b' + i, { from: 'u', ts: 1 + i, t: 'x' })); assert.equal(C.planArchive(big, 200).n, 5000);
  const same = Array.from({ length: 6000 }, (_, i) => C.normMsg('s' + i, { from: 'u', ts: 7, t: 'x' })); assert.equal(C.planArchive(same, 200), null, 'tutti allo stesso istante e >5000: impossibile → nessun piano (mai un taglio a metà)'); });
t('stato archiviazione', () => { assert.equal(C.archView(null, 'a', 'b').st, 'nessuna'); const P = { by: 'a', upTo: 1, n: 3, hash: 'h', removed: 0 }; assert.equal(C.archView(P, 'a', 'b').st, 'mia-da-confermare'); assert.equal(C.archView(P, 'b', 'a').st, 'da-confermare');
  assert.equal(C.archView({ ...P, ack: { a: 'h' } }, 'a', 'b').st, 'attesa-partner'); assert.equal(C.archView({ ...P, ack: { a: 'h', b: 'h' } }, 'a', 'b').st, 'in-corso'); assert.equal(C.archView({ ...P, removed: 3, ack: { a: 'h', b: 'h' } }, 'a', 'b').st, 'completa'); assert.equal(C.archView({ ...P, ack: { a: 'x', b: 'x' } }, 'a', 'b').st, 'mia-da-confermare', 'conferma con impronta diversa = non conferma'); });
t('comunicazioni: id deterministico, niente doppioni, tetto 100, letto resta letto', () => { const l = []; assert.ok(C.noteAdd(l, { id: 'msg:p:5', k: 'messaggi', t: 'Nuovo', at: 5 })); assert.equal(C.noteAdd(l, { id: 'msg:p:5', k: 'messaggi', t: 'Nuovo', at: 5 }), false); l[0].r = 1; C.noteAdd(l, { id: 'msg:p:5', k: 'messaggi', t: 'Nuovo', at: 5 }); assert.equal(l[0].r, 1); for (let i = 0; i < 150; i++) C.noteAdd(l, { id: 'x' + i, k: 'sync', t: 't', at: i }); assert.equal(l.length, 100); assert.equal(C.noteUnread(l), 100);
  assert.equal(C.notesSane([{ id: 'a', k: 'hack', at: 1 }, { id: 'b', k: 'sync', at: 1, t: 'x'.repeat(500) }])[0].t.length, 120); });
t('backup: solo tema, comunicazioni e archivi; mai consensi/legame/coda', () => {
  const dirty = { v: 1, th: 'light', nt: [], ar: [], consent: { x: 1 }, link: { pid: 'p' }, inv: [1], out: { items: [{}] }, outbox: [1], uid: 'zzz', token: 'secret' }; const s = C.sanitizeBackup(dirty); assert.deepEqual(Object.keys(s).sort(), ['ar', 'nt', 'th', 'v']); assert.equal(s.th, 'light'); assert.equal(JSON.stringify(s).includes('secret'), false);
  assert.equal(C.sanitizeBackup('x'), null); assert.equal(C.sanitizeBackup({ th: 'neon' }).th, 'dark');
  const ar = { id: 'a1', h: 'a'.repeat(64), pid: 'p', up: 5, at: 9, m: [{ i: 'm1', f: 'u', s: 1, t: 'x' }] }; assert.equal(C.sanitizeBackup({ ar: [ar] }).ar.length, 1);
  assert.equal(C.sanitizeBackup({ ar: [{ ...ar, h: 'corto' }, { ...ar, m: [{ i: 'bad id', f: 'u', s: 1, t: 'x' }] }, { ...ar, m: [] }] }).ar.length, 0, 'archivi non validi scartati interi'); });
t('backup: unione senza perdere archivi locali, «letto» prevale', () => {
  const A = id => ({ id, h: 'a'.repeat(64), pid: 'p', up: 5, at: 9, m: [{ i: 'm1', f: 'u', s: 1, t: 'x' }] });
  const loc = { v: 1, th: 'dark', nt: [{ id: 'n1', k: 'sync', t: 't', d: '', at: 2, r: 0, pid: '' }], ar: [A('a1')] }, inc = { v: 1, th: 'light', nt: [{ id: 'n1', k: 'sync', t: 't', d: '', at: 2, r: 1, pid: '' }], ar: [A('a2')] };
  const m = C.mergeBackup(loc, inc); assert.deepEqual(m.ar.map(x => x.id).sort(), ['a1', 'a2']); assert.equal(m.nt[0].r, 1); assert.equal(m.th, 'light'); assert.equal(C.mergeBackup(loc, 'rotto').ar.length, 1); assert.equal(C.mergeBackup(null, inc).ar.length, 1); });
console.log('f2_core_test: ' + n + ' verifiche superate' + (process.exitCode ? ' — CON ERRORI' : ''));
