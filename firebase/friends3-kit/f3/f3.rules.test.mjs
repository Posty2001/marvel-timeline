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

/* ======== Correzioni dell'audit F3 (A01–A04) ======== */
const SEED = { pm: { '012': { alice: { v: 's', ts: 1 }, bob: { v: 's', ts: 1 } } }, pmi: { alice: { '012': true }, bob: { '012': true } },
  ev: { ev001: { by: 'alice', t: 'x', d: NOW() + 1e6, st: 'p', ts: 1, ok: { alice: NOW() + 1e6 } } }, duel: { d0001: { by: 'alice', seed: 5, n: 10, qh: 'a', st: 'o', ts: 1 } },
  dsc: { d0001: { alice: { s: 5, tot: 10, ms: 1000, ts: 1 }, bob: { s: 4, tot: 10, ms: 1000, ts: 1 } } }, rk: { alice: { r1abc: { t: 'F', k: 'top', it: 'a|b|c', ts: 1 } } },
  lr: { st: 'on', fid: '012', by: 'alice', ts: 1, p: { alice: { ts: 1 } } }, col: { c1abc: { n: 'X', by: 'alice', ts: 1, it: { '012': true } } } };
const READS = ['pm/012/alice', 'pm/012/bob', 'pmi/alice/012', 'ev/ev001', 'duel/d0001', 'dsc/d0001/alice', 'dsc/d0001/bob', 'rk/alice/r1abc', 'lr', 'col/c1abc'];
test('F3-11 A01 letture delle attività: consentite a Nexus attivo; negate a Nexus chiuso, con blocco, a estranei e con e-mail non verificata (pm, ev, duel, dsc, rk, lr, col)', async () => {
  await duo(SEED);
  for (const p of READS.filter(x => x !== 'pmi/alice/012')) await assertSucceeds(get(ref(ctx('alice'), P(p))));
  await assertFails(get(ref(ctx('bob'), P('pmi/alice/012'))));                                      // l'indice è privato
  for (const p of READS) { await assertFails(get(ref(ctx('carol'), P(p)))); await assertFails(get(ref(ctx('alice', false), P(p)))); }
  await adm(db => set(ref(db, P('block/bob')), true));                                                   // blocco
  for (const p of READS) { await assertFails(get(ref(ctx('alice'), P(p)))); await assertFails(get(ref(ctx('bob'), P(p)))); }
  await adm(db => set(ref(db, P('block/bob')), null)); await adm(db => set(ref(db, P('meta/state')), 'closed'));   // revoca / chiusura
  for (const p of READS) { await assertFails(get(ref(ctx('alice'), P(p)))); await assertFails(get(ref(ctx('bob'), P(p)))); }
  await adm(db => set(ref(db, P('meta/state')), 'active'));                                              // riattivato: tornano leggibili
  await assertSucceeds(get(ref(ctx('alice'), P('dsc/d0001/bob'))));
});
test('F3-12 A01 ritiro: il proprio «Sì» e la propria classifica si possono ritirare anche a Nexus chiuso/bloccato (privacy), mai quelli altrui', async () => {
  await duo(SEED); await adm(db => set(ref(db, P('meta/state')), 'closed'));
  await assertFails(upd('bob', A.ops.unwant(PID, 'alice', '012')));
  await assertSucceeds(upd('alice', A.ops.unwant(PID, 'alice', '012')));
  await assertSucceeds(upd('alice', A.ops.rkUnshare(PID, 'alice', 'r1abc')));
  await assertFails(upd('bob', A.ops.rkUnshare(PID, 'alice', 'r1abc')));
  await assertFails(upd('alice', A.ops.want(PID, 'alice', '013', NOW())));                              // ma non si scrive nulla di nuovo
});
test('F3-13 A02 annullamento atomico: nessuna cancellazione parziale di meta / membro / indice userPairs; richieste orfane; contesa con invito e conferma', async () => {
  await solo({ join: { carol: { h: H, ts: 5 } } });
  await assertFails(update(ref(ctx('alice')), { [P('meta')]: null }));                                          // solo meta
  await assertFails(update(ref(ctx('alice')), { [P('meta')]: null, [P('members')]: null, ['userPairs/alice/' + PID]: null }));      // con la richiesta join ancora presente
  await assertFails(update(ref(ctx('alice')), { ['userPairs/alice/' + PID]: null }));                           // solo indice
  await assertFails(update(ref(ctx('alice')), { [P('members/alice')]: null }));                               // solo membro
  await assertFails(update(ref(ctx('alice')), { [P('meta')]: null, [P('members')]: null, [P('join')]: null }));        // indice dimenticato
  await assertFails(update(ref(ctx('alice')), { [P('meta')]: null, ['userPairs/alice/' + PID]: null, [P('join')]: null }));   // membro dimenticato
  assert.equal(await exists(P('meta')), true);
  await assertSucceeds(upd('alice', C.ops.cancelPair('alice', PID, { joins: ['carol'], h: H })));
  assert.equal(await exists(P('meta')) || await exists(P('members')) || await exists(P('join')) || await exists('userPairs/alice/' + PID), false);
  // contesa: una richiesta arriva mentre il creatore annulla con l'elenco vecchio → rifiutato (poi si riprova con l'elenco aggiornato)
  await solo({ join: { carol: { h: H, ts: 5 } } });
  await adm(db => set(ref(db, P('join/dan')), { h: H, ts: 6 }));
  await assertFails(upd('alice', C.ops.cancelPair('alice', PID, { joins: ['carol'], h: H })));
  await assertSucceeds(upd('alice', C.ops.cancelPair('alice', PID, { joins: ['carol', 'dan'], h: H })));
  // contesa inversa: conferma avvenuta → annullamento rifiutato
  await solo({ join: { bob: { h: H, ts: 5 } } });
  await assertSucceeds(upd('alice', C.ops.confirm(PID, 'bob', H)));
  await assertFails(upd('alice', C.ops.cancelPair('alice', PID, { joins: ['bob'], h: H })));
  assert.equal(await exists(P('meta')), true);
});
test('F3-14 A02 cancellazione dell\'indice userPairs: solo insieme a meta; il partner non può togliere il proprio indice da solo (Nexus a due intatto)', async () => {
  await duo();
  await assertFails(update(ref(ctx('alice')), { ['userPairs/alice/' + PID]: null }));
  await assertFails(update(ref(ctx('bob')), { ['userPairs/bob/' + PID]: null }));
  assert.equal(await exists('userPairs/bob/' + PID), true);
});
const RT0 = () => A.ops.rtNew(PID, 'alice', 'r0001', 777, 10, 'qh', NOW());
test('F3-15 A03 duelli in tempo reale: sessione condivisa, presenza, avvio sincronizzato SOLO con entrambi pronti e SOLO dal creatore, avanzamento, abbandono, risultato in dsc', async () => {
  await duo();
  await assertFails(upd('bob', A.ops.rtNew(PID, 'alice', 'r0002', 1, 10, 'q', NOW())));                 // non a nome altrui
  await assertFails(upd('alice', { [P('rt/r0003')]: { by: 'alice', seed: 1, n: 10, qh: 'q', st: 'l', ts: NOW() } }));   // rt senza duel m:'r' accoppiato
  await assertSucceeds(upd('alice', RT0()));
  await assertSucceeds(get(ref(ctx('bob'), P('rt/r0001'))));
  await assertFails(get(ref(ctx('carol'), P('rt/r0001'))));
  await assertFails(upd('alice', A.ops.rtStart(PID, 'r0001', NOW() + 3000)));                             // bob non è ancora pronto
  await assertFails(upd('bob', A.ops.rtPresence(PID, 'alice', 'r0001', NOW(), true)));                    // presenza solo propria
  await assertSucceeds(upd('bob', A.ops.rtPresence(PID, 'bob', 'r0001', NOW(), false)));
  await assertFails(upd('alice', A.ops.rtStart(PID, 'r0001', NOW() + 3000)));                             // presente ma non «pronto»
  await assertSucceeds(upd('bob', A.ops.rtPresence(PID, 'bob', 'r0001', NOW(), true)));
  await assertFails(upd('bob', A.ops.rtStart(PID, 'r0001', NOW() + 3000)));                              // l'avvio lo scrive solo il creatore
  await assertFails(upd('alice', A.ops.rtStart(PID, 'r0001', NOW() + 900000)));                           // istante di avvio implausibile
  await assertSucceeds(upd('alice', A.ops.rtStart(PID, 'r0001', NOW() + 3000)));
  await assertFails(upd('alice', A.ops.rtStart(PID, 'r0001', NOW() + 4000)));                             // t0 immutabile
  await assertSucceeds(upd('alice', A.ops.rtProgress(PID, 'alice', 'r0001', 3, 2, false)));
  await assertFails(upd('alice', A.ops.rtProgress(PID, 'alice', 'r0001', 3, 5, false)));                  // punti > domande risposte
  await assertFails(upd('alice', A.ops.rtProgress(PID, 'bob', 'r0001', 3, 2, false)));                    // avanzamento solo proprio
  await assertSucceeds(upd('bob', A.ops.rtProgress(PID, 'bob', 'r0001', 10, 8, true)));
  await assertSucceeds(upd('alice', A.ops.duelScore(PID, 'alice', 'r0001', 7, 10, 30000, NOW())));        // risultato = stessa regola write-once del duello asincrono
  await assertFails(upd('alice', A.ops.duelScore(PID, 'alice', 'r0001', 9, 10, 30000, NOW())));
  await assertSucceeds(upd('bob', A.ops.duelScore(PID, 'bob', 'r0001', 8, 10, 31000, NOW())));
  await assertSucceeds(upd('alice', A.ops.rtState(PID, 'r0001', 'd')));
  // abbandono / disconnessione: un solo update annulla duello e sessione; poi niente più avanzamento
  await assertSucceeds(upd('alice', A.ops.rtNew(PID, 'alice', 'r0004', 5, 10, 'q', NOW())));
  await assertSucceeds(upd('bob', A.ops.duelAbandon(PID, 'r0004', true)));
  await assertFails(upd('bob', A.ops.rtPresence(PID, 'bob', 'r0004', NOW(), true)));
  await assertFails(upd('alice', A.ops.duelScore(PID, 'alice', 'r0004', 3, 10, 100, NOW())));
  // Nexus chiuso: nessuna scrittura né lettura della sessione
  await adm(db => set(ref(db, P('meta/state')), 'closed'));
  await assertFails(get(ref(ctx('bob'), P('rt/r0001')))); await assertFails(upd('alice', A.ops.rtProgress(PID, 'alice', 'r0001', 4, 2, false)));
});
test('F3-16 A04 indice pmi: «Sì» e indice nascono e muoiono insieme; il nodo pmi è leggibile solo dal proprietario', async () => {
  await duo();
  await assertFails(upd('alice', { [P('pm/012/alice')]: { v: 's', ts: NOW() } }));                       // senza indice
  await assertFails(upd('alice', { [P('pmi/alice/012')]: true }));                                         // indice senza «Sì»
  await assertSucceeds(upd('alice', A.ops.want(PID, 'alice', '012', NOW())));
  await assertFails(upd('alice', { [P('pm/012/alice')]: null }));                                          // ritiro senza togliere l'indice
  await assertFails(upd('bob', { [P('pmi/alice/012')]: null }));
  await assertSucceeds(get(ref(ctx('alice'), P('pmi/alice/012'))));
  await assertFails(get(ref(ctx('bob'), P('pmi/alice/012'))));
  await assertFails(get(ref(ctx('alice'), P('pmi'))));                                                      // nessun elenco generale
  await assertSucceeds(upd('alice', A.ops.unwant(PID, 'alice', '012')));
});
