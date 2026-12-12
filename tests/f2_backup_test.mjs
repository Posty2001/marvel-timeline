// D10: il validatore «normF3» di index.html (estratto dal sorgente reale) e chatcore.sanitizeBackup/mergeBackup devono dare lo STESSO esito; nessun dato di accesso nel backup.
import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import assert from 'node:assert/strict'; import vm from 'node:vm';
const C = createRequire(import.meta.url)('../friends3/chatcore.js'); const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const i = html.indexOf('function normF3'), j = html.indexOf('function normalizzaProfilo(data)'); assert.ok(i > 0 && j > i);
let LOCAL = null; const sb = { profiloOggettoSemplice: v => v !== null && typeof v === 'object' && !Array.isArray(v), erroreProfilo: m => { const e = new Error(m); e.erroreProfilo = true; return e; }, PROFILE_OBJ_KEYS: { friendsV3: 'k' }, localStorage: { getItem: () => LOCAL }, JSON, Object, Array, String, Number, isFinite, RegExp };
vm.createContext(sb); vm.runInContext(html.slice(i, j) + '\nthis.normF3=normF3;', sb); const norm = sb.normF3; let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const A = (id, k = 1, extra = {}) => ({ id, h: 'a'.repeat(64), pid: 'p', up: 5, at: 9, m: Array.from({ length: k }, (_, x) => ({ i: id + 'm' + x, f: 'u', s: x, t: 'testo ' + x, ...extra })) });
const N = (id, r = 0) => ({ id, k: 'sync', t: 't', d: '', at: 2, r, pid: '' });
const canon = o => JSON.stringify(o, Object.keys(o).sort());
const same = (a, b) => assert.deepEqual(JSON.parse(a), JSON.parse(JSON.stringify(b)));
// 1. vuoto = nessun dato (il locale resta com'è)
ok(norm({}) === null && norm(null) === null, 'vuoto = null');
// 2. campi estranei (consensi, legame, coda…) NON entrano nel risultato
const dirty = { th: 'light', nt: [], ar: [], consent: { x: 1 }, link: { pid: 'n1' }, inv: { a: 1 }, out: { x: 1 }, outbox: [1], uid: 'zzz', token: 'SEGRETO', pend: { pid: 'n' } };
let r = JSON.parse(norm(dirty)); ok(JSON.stringify(Object.keys(r).sort()) === '["ar","nt","th","v"]' && !JSON.stringify(r).includes('SEGRETO'), 'whitelist: nessun consenso/legame/token');
// 3. rifiuta, non ripara
for (const bad of ['x', 5, [], { th: 'neon' }, { nt: 'x' }, { nt: [{ id: 'a', k: 'hack', at: 1 }] }, { ar: [{ ...A('a'), h: 'corto' }] }, { ar: [A('a', 1, {})].map(a => ({ ...a, m: [{ i: 'id sbagliato', f: 'u', s: 1, t: 'x' }] })) }, { ar: [{ ...A('a'), m: [] }] }, { ar: new Array(41).fill(A('a')) }])
  assert.throws(() => norm(bad), e => e.erroreProfilo === true, JSON.stringify(bad).slice(0, 60)), n++;
// 4. equivalenza con chatcore su input validi (con e senza dati locali)
const incs = [{ th: 'auto', nt: [N('n1'), N('n2', 1)], ar: [A('a1', 3), A('a2', 2, { r: 'm0', e: 7, d: 1 })] }, { ar: [A('x', 1)] }, { th: 'dark' }];
const locs = [null, { v: 1, th: 'dark', nt: [N('n1', 1)], ar: [A('a9', 2)] }];
for (const L of locs) for (const I of incs) {
  LOCAL = L ? JSON.stringify(L) : null; const a = JSON.parse(norm(I)), b = C.mergeBackup(L, I);
  assert.deepEqual(a.ar.map(x => x.id).sort(), b.ar.map(x => x.id).sort()); assert.deepEqual(a.nt.map(x => [x.id, x.r]).sort(), b.nt.map(x => [x.id, x.r]).sort()); assert.equal(a.th, b.th); n += 3;
}
// 5. nessun archivio locale perso, «letto» prevale, tema in arrivo vince
LOCAL = JSON.stringify({ v: 1, th: 'dark', nt: [N('n1', 0)], ar: [A('loc', 2)] }); r = JSON.parse(norm({ th: 'light', nt: [N('n1', 1)], ar: [A('inc', 1)] }));
ok(r.ar.map(x => x.id).sort().join() === 'inc,loc' && r.nt[0].r === 1 && r.th === 'light', 'unione: archivi entrambi, letto prevale');
// 6. tetto locale: un archivio in arrivo che non entra resta fuori, quelli locali non scendono mai
LOCAL = JSON.stringify({ v: 1, th: 'dark', nt: [], ar: [A('a', 3000), A('b', 2900)] }); r = JSON.parse(norm({ ar: [A('c', 500)] })); ok(r.ar.length === 2 && r.ar.every(x => x.id !== 'c'), 'tetto: i locali restano, l\'eccedenza resta nel file');
// 7. il sorgente: friendsV3 è nelle chiavi del profilo, nel ramo «assente = resta il locale», la sincronizzazione cloud toglie gli archivi, il reset cancella la coda
ok(/friendsV3: 'marvel-ultimate-timeline-friends3-bk-v1'/.test(html), 'chiave nel profilo'); ok(/campo === 'friendsV3' \|\| M0_CAMPI\[campo\]/.test(html), 'assente nel file = resta il locale');
ok(/profile\.friendsV3 = \{ v: 1, th: profile\.friendsV3\.th, nt: profile\.friendsV3\.nt \|\| \[\], ar: \[\] \}/.test(html), 'sync cloud: niente testo di chat'); ok(html.includes("localStorage.removeItem('marvel-ultimate-timeline-friends3-chat-v1')"), 'azzeramento: coda rimossa');
// 8. A05: preferenze Match nel backup — solo Sì/Forse/Non ora per film; niente autorizzazioni; locale prevale; stessa uscita di chatcore
{
  const MP = { p1abc: { '012': { v: 's', ts: 5 }, '013': { v: 'f', ts: 6 }, '014': { v: 'n', ts: 7 } } };
  LOCAL = null; r = JSON.parse(norm({ mp: MP, consent: { x: 1 } })); ok(JSON.stringify(r.mp) === JSON.stringify(MP) && !('consent' in r), 'mp entra, i consensi no');
  r = JSON.parse(norm({ mp: { p1abc: { '012': { v: 'x', ts: 1 }, 'ab': { v: 's', ts: 1 }, '015': { v: 's', ts: 'no' }, '016': { v: 's', ts: 3, auth: true } }, 'a b': { '012': { v: 's', ts: 1 } } } })); ok(JSON.stringify(r.mp) === JSON.stringify({ p1abc: { '016': { v: 's', ts: 3 } } }), 'campi non ammessi scartati');
  assert.throws(() => norm({ mp: 'x' }), e => e.erroreProfilo === true); n++; assert.throws(() => norm({ mp: [] }), e => e.erroreProfilo === true); n++;
  LOCAL = JSON.stringify({ v: 1, th: 'dark', nt: [], ar: [], mp: { p1abc: { '012': { v: 'n', ts: 9 } } } }); r = JSON.parse(norm({ mp: MP }));
  ok(r.mp.p1abc['012'].v === 'n' && r.mp.p1abc['013'].v === 'f', 'la scelta locale prevale, le altre si uniscono');
  const b = C.mergeBackup(JSON.parse(LOCAL), { v: 1, mp: MP }); assert.deepEqual(r.mp, b.mp); n++;
  assert.equal(C.sanitizeBackup({ v: 1, ar: [] }).mp, undefined); n++;
  const sync = 'profile.friendsV3 = { v: 1, th: profile.friendsV3.th, nt: profile.friendsV3.nt || [], ar: [] }'; ok(html.includes(sync), 'sincronizzazione account: nessuna preferenza Match (Forse/Non ora restano privati)');
}
console.log('f2_backup_test: ' + n + ' verifiche superate');
