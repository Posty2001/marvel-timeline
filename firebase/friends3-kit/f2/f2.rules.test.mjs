// Test delle regole F2 (chat, reazioni, letture, contatore, archiviazione) con i COSTRUTTORI REALI di friends3/chatcore.js.
// Backend: emulatore ufficiale (default) oppure RULES_BACKEND=sim (NON ufficiale). Regole sotto test: f2/database.rules.f2.json.
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { initializeTestEnvironment, assertFails, assertSucceeds, ref, set, get, update, remove, BACKEND } from '../tests/backend.mjs';
const CC = createRequire(import.meta.url)(fileURLToPath(new URL('../../../friends3/chatcore.js', import.meta.url)));
let env; const PID = 'p1', NOW = () => Date.now(), HASH = 'a'.repeat(64);
const ctx = (uid, v = true) => env.authenticatedContext(uid, { email_verified: v }).database();
const adm = async fn => { let out; await env.withSecurityRulesDisabled(async c => { out = await fn(c.database()); }); return out; };
const P = s => `pairs/${PID}/${s}`;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-tva-friends3', database: { rules: readFileSync(new URL('./database.rules.f2.json', import.meta.url), 'utf8'), host: '127.0.0.1', port: 9000 } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearDatabase(); });
const META = (o = {}) => ({ state: 'active', createdBy: 'alice', createdAt: 1, rev: 1, partner: 'bob', ...o });
const seed = async (chat = {}, extra = {}, meta = {}) => adm(db => set(ref(db), { pairs: { [PID]: { meta: META(meta), members: { alice: true, bob: true }, chat, cnt: { active: Object.keys(chat).length, last: Object.keys(chat).pop() || 'x0' }, ...extra } } }));
const M = (from, ts, t = 'ciao') => ({ from, ts, t });
const upd = (uid, map, v) => update(ref(ctx(uid, v)), map);
const send = async (uid, mid, text, ts = NOW(), reply) => { const s = await adm(db => get(ref(db, P('cnt/active')))); return upd(uid, CC.ops.send(PID, uid, mid, text, ts, s.val() || 0, reply)); };

test('F2-00 marcatore backend', () => { assert.ok(BACKEND === 'emulatore' || BACKEND === 'simulatore'); });
test('F2-01 invio: un messaggio con contatore accoppiato; estranei, non verificati e testi fuori limite rifiutati', async () => {
  await seed();
  await assertSucceeds(send('alice', 'm1', 'Ciao Bob'));
  await assertSucceeds(send('bob', 'm2', 'Ciao Alice', NOW() + 5, 'm1'));
  const c = await adm(db => get(ref(db, P('cnt')))); assert.deepEqual(c.val(), { active: 2, last: 'm2' });
  await assertFails(send('carol', 'm3', 'intruso'));
  await assertFails(upd('alice', CC.ops.send(PID, 'alice', 'm4', 'x', NOW(), 2), false));
  await assertFails(send('alice', 'm5', 'x'.repeat(2001)));
  await assertFails(send('alice', 'm6', 'finto', NOW(), 'inesistente'));
  await assertFails(upd('alice', CC.ops.send(PID, 'bob', 'm7', 'a nome di bob', NOW(), 2)));
});
test('F2-02 contesa: il contatore obsoleto è rifiutato, quello fresco passa (due invii simultanei non si perdono)', async () => {
  await seed();
  await assertSucceeds(upd('alice', CC.ops.send(PID, 'alice', 'a1', 'uno', NOW(), 0)));
  await assertFails(upd('bob', CC.ops.send(PID, 'bob', 'b1', 'due', NOW(), 0)));      // ha letto 0 ma ora è 1
  await assertSucceeds(upd('bob', CC.ops.send(PID, 'bob', 'b1', 'due', NOW(), 1)));
  const c = await adm(db => get(ref(db, P('cnt/active')))); assert.equal(c.val(), 2);
});
test('F2-03 il limite di 20.000 messaggi attivi è invalicabile', async () => {
  await adm(db => set(ref(db), { pairs: { [PID]: { meta: META(), members: { alice: true, bob: true }, chat: { z: M('alice', 1) }, cnt: { active: 20000, last: 'z' } } } }));
  await assertFails(upd('alice', CC.ops.send(PID, 'alice', 'n1', 'oltre', NOW(), 20000)));
});
test('F2-04 modifica: solo l\'autore, solo il testo, «ed» crescente; mai l\'autore o il tempo originale', async () => {
  await seed({ m1: M('alice', 1000, 'originale'), m2: M('bob', 2000, 'di bob') });
  const e1 = NOW();
  await assertSucceeds(upd('alice', CC.ops.edit(PID, 'm1', 'corretto', e1)));
  await assertFails(upd('bob', CC.ops.edit(PID, 'm1', 'manomesso', e1 + 1)));
  await assertFails(upd('alice', CC.ops.edit(PID, 'm2', 'non mio', e1 + 1)));
  await assertFails(upd('alice', CC.ops.edit(PID, 'm1', 'indietro', e1 - 5)));
  await assertFails(update(ref(ctx('alice')), { [P('chat/m1/from')]: 'bob' }));
  await assertFails(update(ref(ctx('alice')), { [P('chat/m1/ts')]: 5 }));
  const s = await adm(db => get(ref(db, P('chat/m1')))); assert.equal(s.val().t, 'corretto'); assert.equal(s.val().from, 'alice');
});
test('F2-05 eliminazione logica: testo vuoto + del + ed; una volta eliminato non si modifica più', async () => {
  await seed({ m1: M('alice', 1000, 'da togliere') });
  await assertFails(update(ref(ctx('alice')), { [P('chat/m1/del')]: true }));              // senza svuotare il testo
  await assertSucceeds(upd('alice', CC.ops.tombstone(PID, 'm1', NOW())));
  await assertFails(upd('alice', CC.ops.edit(PID, 'm1', 'resuscita', NOW() + 5)));
  const s = await adm(db => get(ref(db, P('chat/m1')))); assert.equal(s.val().t, ''); assert.equal(s.val().del, true);
});
test('F2-06 reazioni: solo valori ammessi, solo le proprie, non su messaggi eliminati o inesistenti', async () => {
  await seed({ m1: M('alice', 1000), m2: { from: 'bob', ts: 2000, t: '', del: true } });
  await assertSucceeds(upd('bob', CC.ops.react(PID, 'm1', 'bob', 'heart')));
  await assertSucceeds(upd('alice', CC.ops.react(PID, 'm1', 'alice', 'flame')));
  await assertFails(upd('bob', CC.ops.react(PID, 'm1', 'alice', 'thumb')));                // a nome dell'altro
  await assertFails(upd('bob', CC.ops.react(PID, 'm1', 'bob', 'rocket')));
  await assertFails(upd('bob', CC.ops.react(PID, 'm2', 'bob', 'heart')));                  // messaggio eliminato
  await assertFails(upd('bob', CC.ops.react(PID, 'zz', 'bob', 'heart')));
  await assertSucceeds(upd('bob', CC.ops.react(PID, 'm1', 'bob', null)));                  // ritiro
});
test('F2-07 conferme di lettura: ciascuno scrive solo la propria', async () => {
  await seed({ m1: M('alice', 1000) });
  await assertSucceeds(upd('bob', CC.ops.read(PID, 'bob', NOW())));
  await assertFails(upd('bob', CC.ops.read(PID, 'alice', NOW())));
  await assertFails(upd('bob', CC.ops.read(PID, 'bob', NOW() + 3600000)));
  const r = await assertSucceeds(get(ref(ctx('alice'), P('read'))));
  assert.ok(r.val().bob > 0);
});
test('F2-08 estranei, non verificati, legame chiuso o bloccato: nessuna lettura né scrittura della chat', async () => {
  await seed({ m1: M('alice', 1000) });
  await assertSucceeds(get(ref(ctx('bob'), P('chat'))));
  await assertFails(get(ref(ctx('carol'), P('chat'))));
  await assertFails(get(ref(ctx('bob', false), P('chat'))));
  await adm(db => set(ref(db, P('block/alice')), true));
  await assertFails(get(ref(ctx('bob'), P('chat')))); await assertFails(send('bob', 'x1', 'dopo il blocco'));
  await adm(db => set(ref(db, P('block')), null)); await adm(db => set(ref(db, P('meta/state')), 'closed'));
  await assertFails(get(ref(ctx('alice'), P('chat')))); await assertFails(send('alice', 'x2', 'dopo la chiusura'));
});
// ---- archiviazione ----
const seedArch = async () => seed({ a1: M('alice', 1000, 'uno'), a2: M('bob', 2000, 'due'), a3: M('alice', 3000, 'tre'), a4: M('bob', 4000, 'quattro') });
const hashOf = async upTo => { const s = await adm(db => get(ref(db, P('chat')))); const l = Object.entries(s.val()).map(([k, v]) => CC.normMsg(k, v)); return CC.digest(CC.exportMsgs(l, upTo), globalThis.crypto.subtle); };
async function propose(uid = 'alice', upTo = 2500, n = 2) { const h = await hashOf(upTo); await assertSucceeds(upd(uid, CC.ops.archPropose(PID, uid, upTo, n, h))); return h; }
test('F2-09 archiviazione completa: proposta, doppia conferma, rimozione accoppiata, chiusura', async () => {
  await seedArch(); const h = await propose();
  await assertFails(upd('alice', CC.ops.archRemoveOne(PID, 'a1', 4, 0)));                  // senza conferme
  await assertSucceeds(upd('alice', CC.ops.archAck(PID, 'alice', h)));
  await assertFails(upd('alice', CC.ops.archRemoveOne(PID, 'a1', 4, 0)));                  // manca il partner
  await assertSucceeds(upd('bob', CC.ops.archAck(PID, 'bob', h)));
  await assertSucceeds(upd('alice', CC.ops.archRemoveOne(PID, 'a1', 4, 0)));
  await assertSucceeds(upd('bob', CC.ops.archRemoveOne(PID, 'a2', 3, 1)));
  await assertFails(upd('alice', CC.ops.archRemoveOne(PID, 'a3', 2, 2)));                  // fuori intervallo (ts 3000 > upTo)
  await assertFails(upd('alice', CC.ops.archRemoveOne(PID, 'a4', 2, 2)));
  const c = await adm(db => get(ref(db, P('cnt')))); assert.deepEqual(c.val(), { active: 2, last: 'a2' });
  const rm = await adm(db => get(ref(db, P('archive/pending/removed')))); assert.equal(rm.val(), 2);
  await assertSucceeds(upd('alice', CC.ops.archClose(PID)));
  const rest = await adm(db => get(ref(db, P('chat')))); assert.deepEqual(Object.keys(rest.val()).sort(), ['a3', 'a4']);
});
test('F2-10 riserva 1: il contatore «removed» NON si incrementa da solo, né con un messaggio diverso da cnt/last, né oltre n', async () => {
  await seedArch(); const h = await propose(); await upd('alice', CC.ops.archAck(PID, 'alice', h)); await upd('bob', CC.ops.archAck(PID, 'bob', h));
  await assertFails(update(ref(ctx('alice')), { [P('archive/pending/removed')]: 1 }));                 // incremento isolato
  await assertFails(update(ref(ctx('alice')), { [P('archive/pending/removed')]: 1, [P('cnt/last')]: 'a1' }));   // senza cancellare
  await assertFails(update(ref(ctx('alice')), { [P('archive/pending/removed')]: 1, [P('cnt/last')]: 'a1', [P('cnt/active')]: 3, [P('chat/a2')]: null }));   // cancella un altro messaggio
  await assertSucceeds(upd('alice', CC.ops.archRemoveOne(PID, 'a1', 4, 0)));
  await assertSucceeds(upd('alice', CC.ops.archRemoveOne(PID, 'a2', 3, 1)));
  await assertFails(update(ref(ctx('alice')), { [P('archive/pending/removed')]: 3, [P('cnt/last')]: 'a2', [P('cnt/active')]: 1, [P('chat/a2')]: null }));
});
test('F2-11 riserva 2: nessuna modifica ai messaggi nell\'intervallo mentre la proposta è aperta (nessuna modifica successiva all\'impronta)', async () => {
  await seedArch(); await propose();
  await assertFails(upd('alice', CC.ops.edit(PID, 'a1', 'modificato dopo', NOW())));
  await assertFails(upd('bob', CC.ops.tombstone(PID, 'a2', NOW())));
  await assertSucceeds(upd('alice', CC.ops.edit(PID, 'a3', 'fuori intervallo', NOW())));            // dopo upTo: libero
  await assertSucceeds(send('bob', 'n1', 'si può continuare a scrivere'));
  await assertSucceeds(upd('bob', CC.ops.react(PID, 'a1', 'bob', 'heart')));                         // le reazioni non cambiano il contenuto
  await assertSucceeds(upd('alice', CC.ops.archClose(PID)));
  await assertSucceeds(upd('alice', CC.ops.edit(PID, 'a1', 'ora si può', NOW() + 5)));              // chiusa la proposta, di nuovo libero
});
test('F2-12 conferma con impronta sbagliata, proposta di estranei o di chi ha bloccato: rifiutate; annullare è ammesso ai soli membri', async () => {
  await seedArch(); const h = await hashOf(2500);
  await assertFails(upd('carol', CC.ops.archPropose(PID, 'carol', 2500, 2, h)));
  await assertFails(upd('alice', CC.ops.archPropose(PID, 'bob', 2500, 2, h)));                       // a nome di un altro
  await assertFails(upd('alice', CC.ops.archPropose(PID, 'alice', 2500, 6000, h)));
  await assertFails(upd('alice', CC.ops.archPropose(PID, 'alice', 2500, 2, 'corta')));
  await assertSucceeds(upd('alice', CC.ops.archPropose(PID, 'alice', 2500, 2, h)));
  await assertFails(upd('bob', CC.ops.archAck(PID, 'bob', 'b'.repeat(64))));
  await assertFails(upd('alice', CC.ops.archAck(PID, 'bob', h)));
  await assertFails(upd('carol', CC.ops.archClose(PID)));
  await assertSucceeds(upd('bob', CC.ops.archClose(PID)));
});
test('F2-13 con un blocco attivo l\'archiviazione è sospesa (nessuna cancellazione)', async () => {
  await seedArch(); const h = await propose(); await upd('alice', CC.ops.archAck(PID, 'alice', h)); await upd('bob', CC.ops.archAck(PID, 'bob', h));
  await adm(db => set(ref(db, P('block/bob')), true));
  await assertFails(upd('alice', CC.ops.archRemoveOne(PID, 'a1', 4, 0)));
});
