// Test delle DUE aggiunte F1 alle regole (join leggibile dai membri, nodo card). Stesso backend della suite F0:
// emulatore ufficiale (default) oppure RULES_BACKEND=sim (NON ufficiale). Le regole sotto test sono f1/database.rules.f1.json.
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds, ref, set, get, update, remove, BACKEND } from '../tests/backend.mjs';
let env; const PID = 'p1', H = 'invh1', DAY = 86400000;
const NOW = () => Date.now();
const ctx = (uid, v = true) => env.authenticatedContext(uid, { email_verified: v }).database();
const adm = async fn => { let out; await env.withSecurityRulesDisabled(async c => { out = await fn(c.database()); }); return out; };
const P = s => `pairs/${PID}/${s}`;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-tva-friends3', database: { rules: readFileSync(new URL('./database.rules.f1.json', import.meta.url), 'utf8'), host: '127.0.0.1', port: 9000 } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearDatabase(); });
const META = (o = {}) => ({ state: 'active', createdBy: 'alice', createdAt: 1, rev: 1, ...o });
const seed = async (extra = {}, meta = {}) => adm(db => set(ref(db), { pairs: { [PID]: { meta: META({ partner: 'bob', ...meta }), members: { alice: true, bob: true }, join: { bob: { h: H, ts: 1 } }, ...extra } }, invites: { [H]: { by: 'alice', pid: PID, exp: NOW() + DAY, used: 'bob' } } }));
const seedSolo = async () => adm(db => set(ref(db), { pairs: { [PID]: { meta: META(), members: { alice: true }, join: { bob: { h: H, ts: 1 }, carol: { h: H, ts: 2 } } } }, invites: { [H]: { by: 'alice', pid: PID, exp: NOW() + DAY - 5000 } } }));
const CARD = (o = {}) => ({ n: 'Marta', av: 'variante', rev: 1, ...o });

test('F1-00 marcatore backend', () => { assert.ok(BACKEND === 'emulatore' || BACKEND === 'simulatore'); });
test('F1-01 join: il creatore elenca le richieste; l\'invitato e gli estranei no', async () => {
  await seedSolo();
  const l = await assertSucceeds(get(ref(ctx('alice'), P('join'))));
  assert.deepEqual(Object.keys(l.val()).sort(), ['bob', 'carol']);
  await assertFails(get(ref(ctx('bob'), P('join'))));
  await assertFails(get(ref(ctx('dave'), P('join'))));
  await assertFails(get(ref(ctx('alice', false), P('join'))));
  await assertSucceeds(get(ref(ctx('bob'), P('join/bob'))));                    // la propria richiesta resta leggibile (regola F0)
  await assertFails(get(ref(ctx('bob'), P('join/carol'))));
});
test('F1-02 join: nessuna scrittura nuova concessa dalla lettura', async () => {
  await seedSolo();
  await assertFails(set(ref(ctx('alice'), P('join/bob')), { h: H, ts: NOW() }));
  await assertFails(remove(ref(ctx('alice'), P('join/bob'))));
});
test('F1-03 card: solo il proprietario scrive, solo i membri leggono', async () => {
  await seed();
  const a = ctx('alice'), b = ctx('bob');
  await assertSucceeds(set(ref(a, P('card/alice')), CARD({ tid: 'VAR-318204', mo: 'Ogni linea ha un\'uscita.', lv: 32, xp: 14280, rk: 'Archivista' })));
  await assertFails(set(ref(b, P('card/alice')), CARD()));                      // non è la sua
  await assertFails(set(ref(a, P('card/bob')), CARD()));
  await assertSucceeds(set(ref(b, P('card/bob')), CARD({ n: 'Dario' })));
  const c = await assertSucceeds(get(ref(b, P('card/alice'))));
  assert.equal(c.val().n, 'Marta');
  await assertSucceeds(get(ref(a, P('card'))));
  await assertFails(get(ref(ctx('carol'), P('card/alice'))));
  await assertFails(get(ref(ctx('carol'), P('card'))));
});
test('F1-04 card: whitelist e limiti', async () => {
  await seed();
  const a = ctx('alice'), w = o => set(ref(a, P('card/alice')), o);
  await assertFails(w({ n: 'x'.repeat(21), av: 'a', rev: 1 }));
  await assertFails(w({ n: '', av: 'a', rev: 1 }));
  await assertFails(w({ av: 'a', rev: 1 }));                                    // nome mancante
  await assertFails(w({ n: 'M', rev: 1 }));                                     // avatar mancante
  await assertFails(w(CARD({ extra: 'no' })));                                  // campo non in whitelist
  await assertFails(w(CARD({ foto: 'data:image/png;base64,AAAA' })));           // la foto locale non esiste nel cloud
  await assertFails(w(CARD({ tid: 'VAR-12' })));
  await assertFails(w(CARD({ xp: -1 })));
  await assertFails(w(CARD({ lv: 1000 })));
  await assertFails(w(CARD({ mo: 'x'.repeat(81) })));
  await assertFails(w(CARD({ rev: 0 })));
  await assertFails(w(CARD({ ve: 'x'.repeat(301) })));
  await assertSucceeds(w(CARD({ ve: 'x'.repeat(300) })));
});
test('F1-05 card: ritirare un campo = riscrivere senza; ritirare tutto = rimuovere', async () => {
  await seed();
  const a = ctx('alice'), b = ctx('bob');
  await assertSucceeds(set(ref(a, P('card/alice')), CARD({ mo: 'visibile', xp: 5 })));
  await assertSucceeds(set(ref(a, P('card/alice')), CARD({ rev: 2 })));
  assert.equal((await get(ref(b, P('card/alice')))).val().mo, undefined);
  await assertSucceeds(remove(ref(a, P('card/alice'))));
  assert.equal((await get(ref(b, P('card/alice')))).val(), null);
});
test('F1-06 card: nessun accesso con legame chiuso, con blocco o senza e-mail verificata', async () => {
  await seed({ card: { alice: CARD(), bob: CARD({ n: 'Dario' }) } });
  await assertSucceeds(get(ref(ctx('bob'), P('card/alice'))));
  await assertSucceeds(set(ref(ctx('alice'), P('block/alice')), true));
  await assertFails(get(ref(ctx('bob'), P('card/alice'))));                     // blocco: lettura revocata
  await assertFails(set(ref(ctx('alice'), P('card/alice')), CARD({ rev: 2 })));
  await assertSucceeds(remove(ref(ctx('alice'), P('block/alice'))));
  await assertSucceeds(get(ref(ctx('bob'), P('card/alice'))));
  await assertSucceeds(update(ref(ctx('alice')), { [P('meta/state')]: 'closed', [P('meta/rev')]: 2 }));
  await assertFails(get(ref(ctx('bob'), P('card/alice'))));                     // chiuso: revoca immediata
  await assertFails(set(ref(ctx('alice'), P('card/alice')), CARD({ rev: 3 })));
  await assertFails(get(ref(ctx('bob', false), P('card/alice'))));
});
test('F1-07 card: un estraneo non può scrivere né sulla propria né su quelle altrui', async () => {
  await seed();
  await assertFails(set(ref(ctx('carol'), P('card/carol')), CARD()));
  await assertFails(set(ref(ctx('carol'), P('card/alice')), CARD()));
});
