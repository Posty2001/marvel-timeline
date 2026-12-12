// Test delle regole F3 (annullamento Nexus F2-01, ritiro richieste, Match Film, Serate, Duelli, Rankings, Live Room, raccolte) con i COSTRUTTORI REALI di friends3/core.js e actcore.js.
// Backend: emulatore ufficiale (default) oppure RULES_BACKEND=sim (NON ufficiale).
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { initializeTestEnvironment, assertFails, assertSucceeds, ref, set, get, update, BACKEND } from '../tests/backend.mjs';
const req = createRequire(import.meta.url);
const C = req(fileURLToPath(new URL('../../../friends3/core.js', import.meta.url))), A = req(fileURLToPath(new URL('../../../friends3/actcore.js', import.meta.url)));
let env; const PID = 'p1', H = 'h'.repeat(64);
const ctx = (uid, v = true) => env.authenticatedContext(uid, { email_verified: v }).database();
const adm = async fn => { let out; await env.withSecurityRulesDisabled(async c => { out = await fn(c.database()); }); return out; };
const P = s => `pairs/${PID}/${s}`;
const upd = (uid, map, v) => update(ref(ctx(uid, v)), map);
const NOW = () => Date.now();
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-tva-friends3', database: { rules: readFileSync(new URL('./database.rules.f3.json', import.meta.url), 'utf8'), host: '127.0.0.1', port: 9000 } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearDatabase(); });
const META = (o = {}) => ({ state: 'active', createdBy: 'alice', createdAt: 1, rev: 1, ...o });
const solo = async (extra = {}) => adm(db => set(ref(db), { pairs: { [PID]: { meta: META(), members: { alice: true }, ...extra } }, userPairs: { alice: { [PID]: 1 } }, invites: { [H]: { by: 'alice', pid: PID, exp: NOW() + 3600000 } } }));
const duo = async (extra = {}, meta = {}) => adm(db => set(ref(db), { pairs: { [PID]: { meta: META({ partner: 'bob', ...meta }), members: { alice: true, bob: true }, ...extra } }, userPairs: { alice: { [PID]: 1 }, bob: { [PID]: 1 } } }));
const exists = async path => (await adm(db => get(ref(db, path)))).exists();

test('F3-00 marcatore backend', () => { assert.ok(BACKEND === 'emulatore' || BACKEND === 'simulatore'); });
test('F3-01 F2-01: il creatore annulla un Nexus senza partner (una scrittura atomica) e torna alla scelta iniziale', async () => {
  await solo({ join: { carol: { h: H, ts: 5 } } });
  await assertSucceeds(upd('alice', C.ops.cancelPair('alice', PID, { joins: ['carol'], h: H })));
  assert.equal(await exists(P('meta')), false); assert.equal(await exists(P('members')), false); assert.equal(await exists(P('join')), false); assert.equal(await exists('userPairs/alice/' + PID), false);
  assert.equal((await adm(db => get(ref(db, 'invites/' + H + '/revoked')))).val(), true);
});
test('F3-02 annullamento: rifiutato con un partner, da un estraneo o dall\'invitato; nessuna cancellazione parziale del legame a due', async () => {
  await duo();
  await assertFails(upd('alice', C.ops.cancelPair('alice', PID, {})));
  await assertFails(upd('bob', C.ops.cancelPair('bob', PID, {})));
  await assertFails(update(ref(ctx('alice')), { [P('meta')]: null }));
  await assertFails(update(ref(ctx('alice')), { [P('members/alice')]: null }));
  assert.equal(await exists(P('meta')), true);
  await solo();
  await assertFails(upd('carol', C.ops.cancelPair('carol', PID, {})));
  await assertFails(upd('alice', C.ops.cancelPair('alice', PID, {}), false));   // e-mail non verificata
});
test('F3-03 l\'invitato ritira la propria richiesta; non quella altrui; non dopo essere diventato membro', async () => {
  await solo({ join: { carol: { h: H, ts: 5 }, dan: { h: H, ts: 6 } } });
  await assertSucceeds(upd('carol', C.ops.dropJoin(PID, 'carol')));
  await assertFails(upd('carol', C.ops.dropJoin(PID, 'dan')));
  await duo({ join: { bob: { h: H, ts: 5 } } });
  await assertFails(upd('bob', C.ops.dropJoin(PID, 'bob')));
});
test('F3-04 il creatore rifiuta una richiesta finché non c\'è un partner; dopo no', async () => {
  await solo({ join: { carol: { h: H, ts: 5 } } });
  await assertSucceeds(upd('alice', C.ops.dropJoin(PID, 'carol')));
  await solo({ join: { carol: { h: H, ts: 5 } } });
  await assertFails(upd('dan', C.ops.dropJoin(PID, 'carol')));
  await duo({ join: { bob: { h: H, ts: 5 } } });
  await assertFails(upd('alice', C.ops.dropJoin(PID, 'bob')));
});
test('F3-05 contesa: dopo la conferma l\'annullamento fallisce; dopo l\'annullamento la conferma fallisce; dopo il ritiro si può riscrivere la richiesta', async () => {
  await solo({ join: { bob: { h: H, ts: 5 } } });
  await assertSucceeds(upd('alice', C.ops.confirm(PID, 'bob', H)));
  await assertFails(upd('alice', C.ops.cancelPair('alice', PID, { h: H })));
  await solo({ join: { bob: { h: H, ts: 5 } } });
  await assertSucceeds(upd('alice', C.ops.cancelPair('alice', PID, { joins: ['bob'] })));
  await assertFails(upd('alice', C.ops.confirm(PID, 'bob', H)));
  await solo({ join: { bob: { h: H, ts: 5 } } });
  await assertSucceeds(upd('bob', C.ops.dropJoin(PID, 'bob')));
  await assertFails(upd('alice', C.ops.confirm(PID, 'bob', H)));                       // richiesta ritirata: niente da confermare
  await assertSucceeds(upd('bob', C.ops.join('bob', PID, H, NOW())));                  // e può riprovare con lo stesso codice
});
test('F3-06 dopo l\'annullamento nessuno può più entrare con un vecchio codice', async () => {
  await solo(); await assertSucceeds(upd('alice', C.ops.cancelPair('alice', PID, {})));
  await assertFails(upd('bob', C.ops.join('bob', PID, H, NOW())));
});
test('F3-07 Match Film: solo «Sì» nel cloud; il partner legge la mia preferenza SOLO se ha detto «Sì» anch\'egli', async () => {
  await duo();
  await assertSucceeds(upd('alice', A.ops.want(PID, 'alice', '012', NOW())));
  await assertFails(get(ref(ctx('bob'), P('pm/012/alice'))));                          // bob non ha detto Sì: non vede nulla
  await assertSucceeds(get(ref(ctx('alice'), P('pm/012/alice'))));
  await assertSucceeds(get(ref(ctx('alice'), P('pm/012/bob'))));                       // alice ha detto Sì: può ascoltare il nodo di bob (vuoto finché bob non vota)
  await assertSucceeds(upd('bob', A.ops.want(PID, 'bob', '012', NOW())));
  await assertSucceeds(get(ref(ctx('bob'), P('pm/012/alice'))));                       // match reciproco: leggibile da entrambi
  await assertFails(get(ref(ctx('alice'), P('pm/013/bob'))));                          // su un film dove alice non ha votato, nessuna lettura del partner
  await adm(db => set(ref(db, P('pm/014/bob')), { v: 's', ts: 1 }));
  await assertFails(get(ref(ctx('alice'), P('pm/014/bob'))));                          // bob ha detto Sì, alice no: resta privato
  await assertFails(upd('bob', A.ops.want(PID, 'alice', '013', NOW())));               // non a nome altrui
  await assertFails(upd('carol', A.ops.want(PID, 'carol', '014', NOW())));            // estraneo
  await assertFails(upd('alice', { [P('pm/015/alice')]: { v: 'f', ts: NOW() } }));    // «Forse» non va nel cloud
  await assertFails(get(ref(ctx('carol'), P('pm/012/alice'))));
  await assertSucceeds(upd('alice', A.ops.unwant(PID, 'alice', '012')));
});
test('F3-08 Serate: proposta, accettazione, controproposta, annullamento; permessi e limiti', async () => {
  await duo(); const d = NOW() + 86400000;
  await assertSucceeds(upd('alice', A.ops.evNew(PID, 'alice', 'ev001', { t: 'Serata Iron Man', d, fid: '012', pl: 'Casa' }, NOW())));
  await assertFails(upd('bob', A.ops.evNew(PID, 'alice', 'ev002', { t: 'a nome altrui', d }, NOW())));
  await assertFails(upd('carol', A.ops.evNew(PID, 'carol', 'ev003', { t: 'estraneo', d }, NOW())));
  await assertSucceeds(upd('bob', A.ops.evAccept(PID, 'bob', 'ev001', d)));
  await assertFails(upd('alice', A.ops.evAccept(PID, 'bob', 'ev001', d)));               // non a nome altrui
  await assertSucceeds(upd('alice', A.ops.evEdit(PID, 'alice', 'ev001', { d: d + 3600000 })));   // controproposta del proponente
  await assertFails(upd('bob', A.ops.evEdit(PID, 'bob', 'ev001', { t: 'cambio titolo' })));       // solo il proponente modifica i dettagli
  await assertSucceeds(upd('bob', A.ops.evState(PID, 'ev001', 'x')));
  await assertFails(update(ref(ctx('alice')), { [P('ev/ev004')]: { by: 'alice', t: 'x'.repeat(61), d, st: 'p', ts: NOW() } }));
  await assertSucceeds(upd('alice', A.ops.evDel(PID, 'ev001')));
});
test('F3-09 Duelli: punteggio scritto una sola volta, invisibile all\'altro finché non ha giocato; tot coerente; abbandono', async () => {
  await duo();
  await assertSucceeds(upd('alice', A.ops.duelNew(PID, 'alice', 'd0001', 123456, 10, 'abc', NOW())));
  await assertFails(upd('bob', A.ops.duelNew(PID, 'alice', 'd0002', 1, 10, 'abc', NOW())));
  await assertSucceeds(upd('alice', A.ops.duelScore(PID, 'alice', 'd0001', 8, 10, 40000, NOW())));
  await assertFails(upd('alice', A.ops.duelScore(PID, 'alice', 'd0001', 10, 10, 1000, NOW())));       // nessuna riscrittura
  await assertFails(get(ref(ctx('bob'), P('dsc/d0001/alice'))));                                  // bob non ha ancora giocato
  await assertFails(upd('bob', A.ops.duelScore(PID, 'bob', 'd0001', 11, 10, 1000, NOW())));           // punteggio > totale
  await assertFails(upd('bob', A.ops.duelScore(PID, 'bob', 'd0001', 5, 9, 1000, NOW())));             // totale diverso dal duello
  await assertSucceeds(upd('bob', A.ops.duelScore(PID, 'bob', 'd0001', 7, 10, 50000, NOW())));
  await assertSucceeds(get(ref(ctx('bob'), P('dsc/d0001/alice'))));
  await assertSucceeds(upd('alice', A.ops.duelNew(PID, 'alice', 'd0003', 99, 5, 'x', NOW())));
  await assertSucceeds(upd('bob', A.ops.duelAbandon(PID, 'd0003')));
  await assertFails(upd('alice', A.ops.duelScore(PID, 'alice', 'd0003', 3, 5, 100, NOW())));          // duello abbandonato
});
test('F3-10 Rankings condivisi, Live Room, raccolte: solo membri, solo proprio nodo; nessuna scrittura a Nexus chiuso o bloccato', async () => {
  await duo();
  await assertSucceeds(upd('alice', A.ops.rkShare(PID, 'alice', 'r1abc', { t: 'Film', k: 'top', it: 'a|b|c' }, NOW())));
  await assertFails(upd('bob', A.ops.rkShare(PID, 'alice', 'r2abc', { t: 'Film', k: 'top', it: 'a|b|c' }, NOW())));
  await assertSucceeds(get(ref(ctx('bob'), P('rk/alice'))));
  await assertFails(get(ref(ctx('carol'), P('rk/alice'))));
  await assertSucceeds(upd('alice', A.ops.lrStart(PID, 'alice', '012', NOW())));
  await assertSucceeds(upd('bob', A.ops.lrPresence(PID, 'bob', NOW(), 'x')));
  await assertFails(upd('bob', A.ops.lrPresence(PID, 'alice', NOW())));
  await assertSucceeds(upd('bob', A.ops.colNew(PID, 'bob', 'c1abc', 'Da rivedere', NOW())));
  await assertSucceeds(upd('alice', A.ops.colAdd(PID, 'c1abc', '012')));
  await assertFails(upd('alice', A.ops.colDel(PID, 'c1abc')));                                      // la cancella solo chi l'ha creata
  await assertSucceeds(upd('alice', A.ops.evNew(PID, 'alice', 'ev009', { t: 'ok', d: NOW() + 1e6 }, NOW())));
  await adm(db => set(ref(db, P('block/bob')), true));
  await assertFails(upd('alice', A.ops.want(PID, 'alice', '020', NOW())));
  await assertFails(upd('bob', A.ops.duelNew(PID, 'bob', 'd0009', 1, 5, 'q', NOW())));
  await adm(db => set(ref(db, P('block/bob')), null)); await adm(db => set(ref(db, P('meta/state')), 'closed'));
  await assertFails(upd('alice', A.ops.want(PID, 'alice', '021', NOW())));
});
