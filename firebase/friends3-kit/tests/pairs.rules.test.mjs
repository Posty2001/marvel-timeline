// NON ESEGUITO nella sandbox di sviluppo (npm → 403). Da eseguire sul PC dell'utente: vedi RUN.md.
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { ref, set, get, update, remove } from 'firebase/database';

let env; const PID = 'p1', H = 'invh1', NOW = () => Date.now();
const ctx = (uid, v = true) => env.authenticatedContext(uid, { email_verified: v }).database();
before(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-tva-friends3', database: { rules: readFileSync(new URL('../database.rules.json', import.meta.url), 'utf8'), host: '127.0.0.1', port: 9000 } });
});
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearDatabase(); });
const seedActive = async (extra = {}) => env.withSecurityRulesDisabled(async c => {
  const db = c.database();
  await set(ref(db, 'pairs/' + PID), { meta: { state: 'active', createdBy: 'alice', createdAt: 1, rev: 1 }, members: { alice: true, bob: true }, ...extra });
});
const msg = (from, t = 'ciao', ts = 100) => ({ from, ts, t });

test('creazione: solo e-mail verificata, coppia atomica', async () => {
  const mk = db => update(ref(db), { ['pairs/' + PID + '/meta']: { state: 'active', createdBy: 'alice', createdAt: 1, rev: 1 }, ['pairs/' + PID + '/members/alice']: true });
  await assertFails(mk(ctx('alice', false)));
  await assertSucceeds(mk(ctx('alice')));
});
test('invito monouso + accettazione + conferma del creatore', async () => {
  await env.withSecurityRulesDisabled(async c => { const db = c.database();
    await set(ref(db, 'pairs/' + PID), { meta: { state: 'active', createdBy: 'alice', createdAt: 1, rev: 1 }, members: { alice: true } });
    await set(ref(db, 'invites/' + H), { by: 'alice', pid: PID, exp: NOW() + 86400000 }); });
  await assertSucceeds(set(ref(ctx('bob'), `pairs/${PID}/join/bob`), { h: H, ts: NOW() }));
  await assertFails(get(ref(ctx('bob'), `pairs/${PID}/chat`)));            // non ancora membro
  await assertSucceeds(update(ref(ctx('alice')), { [`pairs/${PID}/members/bob`]: true, ['invites/' + H + '/used']: true }));
  await assertSucceeds(get(ref(ctx('bob'), `pairs/${PID}/chat`)));
  await assertFails(set(ref(ctx('carol'), `pairs/${PID}/join/carol`), { h: H, ts: NOW() })); // invito già usato
});
test('invito scaduto rifiutato', async () => {
  await env.withSecurityRulesDisabled(async c => { const db = c.database();
    await set(ref(db, 'pairs/' + PID), { meta: { state: 'active', createdBy: 'alice', createdAt: 1, rev: 1 }, members: { alice: true } });
    await set(ref(db, 'invites/' + H), { by: 'alice', pid: PID, exp: NOW() - 1000 }); });
  await assertFails(set(ref(ctx('bob'), `pairs/${PID}/join/bob`), { h: H, ts: NOW() }));
});
test('concorrenza: due richiedenti, il creatore conferma entrambi → un solo membro entra', async () => {
  await env.withSecurityRulesDisabled(async c => { const db = c.database();
    await set(ref(db, 'pairs/' + PID), { meta: { state: 'active', createdBy: 'alice', createdAt: 1, rev: 1 }, members: { alice: true }, join: { bob: { h: H, ts: 1 }, carol: { h: H, ts: 2 } } });
    await set(ref(db, 'invites/' + H), { by: 'alice', pid: PID, exp: NOW() + 86400000 }); });
  const a = ctx('alice');
  const res = await Promise.allSettled([
    update(ref(a), { [`pairs/${PID}/members/bob`]: true, ['invites/' + H + '/used']: true }),
    update(ref(a), { [`pairs/${PID}/members/carol`]: true, ['invites/' + H + '/used']: true })]);
  assert.equal(res.filter(r => r.status === 'fulfilled').length, 1);
  const m = await env.withSecurityRulesDisabled(async c => (await get(ref(c.database(), `pairs/${PID}/members`))).val());
  assert.ok(Object.keys(m).length <= 2);
});
test('messaggi: autore immutabile, nessun altro modifica, nessuna cancellazione fisica', async () => {
  await seedActive({ chat: { m1: msg('alice') } });
  const a = ctx('alice'), b = ctx('bob');
  await assertSucceeds(set(ref(a, `pairs/${PID}/chat/m2`), msg('alice', 'nuovo', 200)));
  await assertFails(set(ref(a, `pairs/${PID}/chat/m3`), msg('bob', 'finto', 201)));          // from ≠ uid
  await assertFails(update(ref(b, `pairs/${PID}/chat/m1`), { t: 'manomesso' }));              // altro autore
  await assertSucceeds(update(ref(a, `pairs/${PID}/chat/m1`), { t: 'corretto', ed: 150 }));   // modifica autore
  await assertFails(update(ref(a, `pairs/${PID}/chat/m1`), { from: 'bob' }));                 // autore immutabile
  await assertFails(update(ref(a, `pairs/${PID}/chat/m1`), { ts: 999 }));                     // ts originale immutabile
  await assertFails(update(ref(a, `pairs/${PID}/chat/m1`), { ed: 50 }));                      // ed < ts
  await assertSucceeds(update(ref(a, `pairs/${PID}/chat/m1`), { del: true }));                // tombstone
  await assertFails(remove(ref(a, `pairs/${PID}/chat/m1/del`)));                              // niente ripristino
  await assertFails(remove(ref(a, `pairs/${PID}/chat/m2`)));                                  // niente cancellazione fisica
});
test('reazioni e letture: solo la propria', async () => {
  await seedActive({ chat: { m1: msg('alice') } });
  const b = ctx('bob');
  await assertSucceeds(set(ref(b, `pairs/${PID}/chat/m1/rx/bob`), 'heart'));
  await assertFails(set(ref(b, `pairs/${PID}/chat/m1/rx/alice`), 'heart'));
  await assertFails(set(ref(b, `pairs/${PID}/chat/m1/rx/bob`), 'altro'));
  await assertSucceeds(set(ref(b, `pairs/${PID}/read/bob`), 123));
  await assertFails(set(ref(b, `pairs/${PID}/read/alice`), 123));
});
test('estranei: nessuna lettura né scrittura', async () => {
  await seedActive({ chat: { m1: msg('alice') } });
  const c = ctx('carol');
  await assertFails(get(ref(c, `pairs/${PID}/chat`)));
  await assertFails(set(ref(c, `pairs/${PID}/chat/x`), msg('carol')));
  await assertFails(set(ref(c, `pairs/${PID}/members/carol`), true));
});
test('uscita: accessi revocati subito; riattivazione solo con doppio consenso, senza blocco, con nuova revisione', async () => {
  await seedActive({ chat: { m1: msg('alice') } });
  const a = ctx('alice'), b = ctx('bob');
  await assertSucceeds(update(ref(a), { [`pairs/${PID}/meta/state`]: 'closed' }));
  await assertFails(get(ref(b, `pairs/${PID}/chat`)));                                        // revoca effettiva
  await assertFails(set(ref(a, `pairs/${PID}/chat/m9`), msg('alice', 'x', 300)));
  await assertFails(update(ref(a), { [`pairs/${PID}/meta/state`]: 'active', [`pairs/${PID}/meta/rev`]: 2 })); // nessun consenso
  await assertSucceeds(set(ref(a, `pairs/${PID}/reactivate/alice`), true));
  await assertFails(update(ref(a), { [`pairs/${PID}/meta/state`]: 'active', [`pairs/${PID}/meta/rev`]: 2 })); // consenso singolo
  await assertSucceeds(set(ref(b, `pairs/${PID}/reactivate/bob`), true));
  await assertFails(update(ref(a), { [`pairs/${PID}/meta/state`]: 'active' }));               // senza nuova revisione
  await assertSucceeds(update(ref(a), { [`pairs/${PID}/meta/state`]: 'active', [`pairs/${PID}/meta/rev`]: 2 }));
  await assertSucceeds(get(ref(b, `pairs/${PID}/chat`)));
});
test('blocco: impedisce la riattivazione', async () => {
  await seedActive({ meta: { state: 'closed', createdBy: 'alice', createdAt: 1, rev: 1 }, reactivate: { alice: true, bob: true }, block: { bob: true } });
  await assertFails(update(ref(ctx('alice')), { [`pairs/${PID}/meta/state`]: 'active', [`pairs/${PID}/meta/rev`]: 2 }));
});
test('nuovo partner: nessun accesso allo storico', async () => {
  await seedActive({ chat: { m1: msg('alice') } });
  await assertFails(update(ref(ctx('alice')), { [`pairs/${PID}/members/dave`]: true }));      // terzo membro
});
