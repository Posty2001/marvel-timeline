// Suite regole Friends 3.0 (F0 Security Audit). Backend: emulatore ufficiale (npm test) oppure, per un controllo
// preliminare NON ufficiale, RULES_BACKEND=sim (npm run test:sim). Vedi RUN.md.
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds, ref, set, get, update, remove, BACKEND } from './backend.mjs';

let env; const PID = 'p1', H = 'invh1', DAY = 86400000, HASH = 'a'.repeat(64), HASH2 = 'b'.repeat(64);
const NOW = () => Date.now();
const ctx = (uid, v = true) => env.authenticatedContext(uid, { email_verified: v }).database();
// withSecurityRulesDisabled() della libreria ufficiale restituisce Promise<void>: il risultato del callback va catturato qui.
const adm = async fn => { let out; await env.withSecurityRulesDisabled(async c => { out = await fn(c.database()); }); return out; };
const P = s => `pairs/${PID}/${s}`;
before(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-tva-friends3', database: { rules: readFileSync(new URL('../database.rules.json', import.meta.url), 'utf8'), host: '127.0.0.1', port: 9000 } });
});
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearDatabase(); });

const META = (o = {}) => ({ state: 'active', createdBy: 'alice', createdAt: 1, rev: 1, ...o });
// coppia attiva con due membri (alice creatore, bob partner), invito consumato da bob
const seed = async (extra = {}, meta = {}) => adm(db => set(ref(db), {
  pairs: { [PID]: { meta: META({ partner: 'bob', ...meta }), members: { alice: true, bob: true }, join: { bob: { h: H, ts: 1 } }, ...extra } },
  invites: { [H]: { by: 'alice', pid: PID, exp: NOW() + DAY, used: 'bob' } } }));
// coppia con solo il creatore (per i flussi di invito)
const seedSolo = async (inv = {}) => adm(db => set(ref(db), {
  pairs: { [PID]: { meta: META(), members: { alice: true } } },
  invites: { [H]: { by: 'alice', pid: PID, exp: NOW() + DAY - 5000, ...inv } } }));
const m = (from, t = 'ciao', ts = 100, o = {}) => ({ from, ts, t, ...o });
// invio messaggio: scrittura atomica messaggio + contatore (n = valore corrente del contatore)
const send = (db, mid, from, n, t = 'x', ts = 100, o = {}) => update(ref(db), { [P(`chat/${mid}`)]: m(from, t, ts, o), [P('cnt')]: { active: n + 1, last: mid } });
const seedChat = async (extra = {}) => seed({ chat: { m1: m('alice'), m2: m('bob', 'ok', 101) }, cnt: { active: 2, last: 'm2' }, ...extra });
const confirm = (db, uid = 'bob', h = H) => update(ref(db), { [P(`members/${uid}`)]: true, [`invites/${h}/used`]: uid, [P('meta/partner')]: uid });
const close = (db, rev) => update(ref(db), { [P('meta/state')]: 'closed', [P('meta/rev')]: rev });
const reopen = (db, rev) => update(ref(db), { [P('meta/state')]: 'active', [P('meta/rev')]: rev });
const dbval = async path => adm(async db => (await get(ref(db, path))).val());

// ───────────────────────── 1–10: test della consegna precedente (adattati alla nuova struttura) ─────────────────────────
test('00b integrità harness: letture privilegiate di scalare, oggetto e nodo inesistente', async () => {
  await adm(db => set(ref(db), { zz: { s: 'ciao', n: 7, o: { a: 1, b: 'x' } } }));
  assert.equal(await dbval('zz/s'), 'ciao');
  assert.equal(await dbval('zz/n'), 7);
  assert.deepEqual(await dbval('zz/o'), { a: 1, b: 'x' });
  assert.equal(await dbval('zz/non/esiste'), null);
  assert.equal(await adm(async () => 42), 42);
});

test('01 creazione: solo e-mail verificata, coppia atomica', async () => {
  const mk = db => update(ref(db), { [P('meta')]: META(), [P('members/alice')]: true });
  await assertFails(mk(ctx('alice', false)));
  await assertSucceeds(mk(ctx('alice')));
});
test('02 invito monouso: creazione, richiesta, conferma congiunta, riuso negato', async () => {
  await adm(db => set(ref(db, `pairs/${PID}`), { meta: META(), members: { alice: true }, chat: { m1: m('alice') }, cnt: { active: 1, last: 'm1' } }));
  await assertSucceeds(set(ref(ctx('alice'), `invites/${H}`), { by: 'alice', pid: PID, exp: NOW() + DAY - 5000 }));
  await assertSucceeds(set(ref(ctx('bob'), P('join/bob')), { h: H, ts: NOW() }));
  await assertFails(get(ref(ctx('bob'), P('chat'))));                      // non ancora membro
  await assertSucceeds(confirm(ctx('alice')));
  await assertSucceeds(get(ref(ctx('bob'), P('chat'))));
  await assertFails(set(ref(ctx('carol'), P('join/carol')), { h: H, ts: NOW() })); // invito già usato
});
test('03 invito scaduto rifiutato alla richiesta', async () => {
  await seedSolo({ exp: NOW() - 1000 });
  await assertFails(set(ref(ctx('bob'), P('join/bob')), { h: H, ts: NOW() }));
});
test('04 concorrenza: due richiedenti, conferme simultanee → un solo membro entra', async () => {
  await adm(db => set(ref(db), { pairs: { [PID]: { meta: META(), members: { alice: true }, join: { bob: { h: H, ts: 1 }, carol: { h: H, ts: 2 } } } }, invites: { [H]: { by: 'alice', pid: PID, exp: NOW() + DAY - 5000 } } }));
  const a = ctx('alice');
  const res = await Promise.allSettled([confirm(a, 'bob'), confirm(a, 'carol')]);
  assert.equal(res.filter(r => r.status === 'fulfilled').length, 1);
  const mem = await dbval(P('members')); assert.ok(Object.keys(mem).length <= 2);
});
test('05 messaggi: autore/ts immutabili, nessun altro modifica, nessuna cancellazione fisica, tombstone', async () => {
  await seedChat();
  const a = ctx('alice'), b = ctx('bob');
  await assertSucceeds(send(a, 'm3', 'alice', 2, 'nuovo', 200));
  await assertFails(send(a, 'm4', 'bob', 3, 'finto', 201));                                  // from ≠ uid
  await assertFails(update(ref(b, P('chat/m1')), { t: 'manomesso', ed: 500 }));              // altro autore
  await assertSucceeds(update(ref(a, P('chat/m1')), { t: 'corretto', ed: 150 }));
  await assertFails(update(ref(a, P('chat/m1')), { from: 'bob' }));
  await assertFails(update(ref(a, P('chat/m1')), { ts: 999 }));
  await assertFails(update(ref(a, P('chat/m1')), { ed: 50 }));                               // ed ≤ base
  await assertSucceeds(update(ref(a, P('chat/m1')), { del: true, t: '', ed: 160 }));          // tombstone
  await assertFails(remove(ref(a, P('chat/m1/del'))));                                       // niente ripristino
  await assertFails(remove(ref(a, P('chat/m3'))));                                           // niente cancellazione fisica
});
test('06 reazioni e letture: solo la propria', async () => {
  await seedChat();
  const b = ctx('bob');
  await assertSucceeds(set(ref(b, P('rx/m1/bob')), 'heart'));
  await assertFails(set(ref(b, P('rx/m1/alice')), 'heart'));
  await assertFails(set(ref(b, P('rx/m1/bob')), 'altro'));
  await assertSucceeds(set(ref(b, P('read/bob')), 123));
  await assertFails(set(ref(b, P('read/alice')), 123));
});
test('07 estranei: nessuna lettura né scrittura', async () => {
  await seedChat();
  const c = ctx('carol');
  for (const p of ['chat', 'rx', 'read', 'cnt', 'archive', 'meta', 'members', 'join/bob']) await assertFails(get(ref(c, P(p))));
  await assertFails(send(c, 'x1', 'carol', 2));
  await assertFails(set(ref(c, P('members/carol')), true));
  await assertFails(set(ref(c, P('rx/m1/carol')), 'heart'));
});
test('08 uscita: revoca immediata; riattivazione solo con doppio consenso, nuova revisione, senza blocco', async () => {
  await seedChat();
  const a = ctx('alice'), b = ctx('bob');
  await assertSucceeds(close(a, 2));
  await assertFails(get(ref(b, P('chat'))));                                                 // revoca effettiva
  await assertFails(send(a, 'm9', 'alice', 2, 'x', 300));
  await assertFails(reopen(a, 3));                                                           // nessun consenso
  await assertSucceeds(set(ref(a, P('reactivate/alice')), 2));
  await assertFails(reopen(a, 3));                                                           // consenso singolo
  await assertSucceeds(set(ref(b, P('reactivate/bob')), 2));
  await assertFails(update(ref(a), { [P('meta/state')]: 'active' }));                        // senza nuova revisione
  await assertSucceeds(reopen(a, 3));
  await assertSucceeds(get(ref(b, P('chat'))));
});
test('09 blocco: impedisce la riattivazione anche con consensi validi', async () => {
  await seed({ reactivate: { alice: 2, bob: 2 }, block: { bob: true } }, { state: 'closed', rev: 2 });
  await assertFails(reopen(ctx('alice'), 3));
});
test('10 nessun terzo membro', async () => {
  await seedChat();
  await assertFails(update(ref(ctx('alice')), { [P('members/dave')]: true }));
  await assertFails(confirm(ctx('alice'), 'dave'));
});

// ───────────────────────── 11 Riattivazione legata alla revisione ─────────────────────────
test('11a due cicli consecutivi: i consensi di un ciclo non valgono per il successivo', async () => {
  await seedChat();
  const a = ctx('alice'), b = ctx('bob');
  await assertSucceeds(close(a, 2));
  await assertSucceeds(set(ref(a, P('reactivate/alice')), 2)); await assertSucceeds(set(ref(b, P('reactivate/bob')), 2));
  await assertSucceeds(reopen(a, 3));                                                        // ciclo 1
  await assertSucceeds(close(b, 4));
  await assertFails(reopen(a, 5));                                                           // consensi residui (rev 2) → negato
  await assertFails(reopen(b, 5));
  await assertFails(set(ref(a, P('reactivate/alice')), 2));                                  // consenso con revisione obsoleta
  await assertFails(set(ref(a, P('reactivate/alice')), 3));
  await assertSucceeds(set(ref(b, P('reactivate/bob')), 4));
  await assertFails(reopen(a, 5));                                                           // bob fresco, alice obsoleto (rev 2)
  await assertSucceeds(set(ref(a, P('reactivate/alice')), 4));
  await assertFails(reopen(a, 6));                                                           // salto di revisione
  await assertSucceeds(reopen(a, 5));                                                        // ciclo 2
  await assertSucceeds(close(a, 6));
  await assertFails(reopen(b, 7));                                                           // terzo ciclo: ancora nessun consenso valido
  await assertSucceeds(set(ref(a, P('reactivate/alice')), 6)); await assertSucceeds(set(ref(b, P('reactivate/bob')), 6));
  await assertSucceeds(reopen(b, 7));
});
test('11b chiusura: la revisione deve aumentare di 1; consensi solo a coppia chiusa e per se stessi', async () => {
  await seedChat();
  const a = ctx('alice'), b = ctx('bob');
  await assertFails(update(ref(a), { [P('meta/state')]: 'closed' }));                        // senza rev+1
  await assertFails(close(a, 5));
  await assertFails(set(ref(a, P('reactivate/alice')), 1));                                  // coppia attiva
  await assertSucceeds(close(a, 2));
  await assertFails(set(ref(a, P('reactivate/bob')), 2));                                    // consenso altrui
  await assertFails(set(ref(ctx('carol'), P('reactivate/carol')), 2));                       // estraneo
  await assertSucceeds(set(ref(a, P('reactivate/alice')), 2));
  await assertSucceeds(remove(ref(a, P('reactivate/alice'))));                               // ritiro del consenso
  await assertFails(set(ref(b, P('reactivate/bob')), '2'));                                  // tipo errato
});
test('11c la riattivazione richiede un partner registrato e non lo cambia', async () => {
  await adm(db => set(ref(db), { pairs: { [PID]: { meta: META({ state: 'closed', rev: 2 }), members: { alice: true }, reactivate: { alice: 2 } } } }));
  await assertFails(reopen(ctx('alice'), 3));
  await seed({ reactivate: { alice: 2, bob: 2 } }, { state: 'closed', rev: 2 });
  await assertFails(update(ref(ctx('alice')), { [P('meta/state')]: 'active', [P('meta/rev')]: 3, [P('meta/partner')]: 'carol' }));
  await assertSucceeds(reopen(ctx('bob'), 3));
});

// ───────────────────────── 12 Blocco ─────────────────────────
test('12a blocco: taglia chat, reazioni, letture, contatore, archivio per ENTRAMBI; meta/block restano leggibili', async () => {
  await seedChat({ block: { bob: true } });
  for (const u of ['alice', 'bob']) {
    const d = ctx(u);
    for (const p of ['chat', 'rx', 'read', 'cnt', 'archive']) await assertFails(get(ref(d, P(p))));
    await assertFails(send(d, 'z1', u, 2));
    await assertFails(update(ref(d, P('chat/m1')), { t: 'x', ed: 900 }));
    await assertFails(set(ref(d, P(`rx/m1/${u}`)), 'heart'));
    await assertFails(set(ref(d, P(`read/${u}`)), 5));
    await assertSucceeds(get(ref(d, P('meta')))); await assertSucceeds(get(ref(d, P('block'))));
  }
});
test('12b blocco: niente archiviazione, consensi o conferme; chi blocca può sbloccare, l’altro no', async () => {
  await seedChat({ block: { bob: true } });
  const a = ctx('alice'), b = ctx('bob');
  await assertFails(set(ref(a, P('archive/pending')), { by: 'alice', upTo: 100, n: 2, hash: HASH, removed: 0 }));
  await assertFails(close(a, 2).then(() => set(ref(a, P('reactivate/alice')), 2)));          // la chiusura è ammessa, il consenso no
  await assertFails(remove(ref(a, P('block/bob'))));                                         // l'altro non toglie il blocco
  await assertFails(set(ref(ctx('carol'), P('block/carol')), true));                         // estraneo
  await assertSucceeds(remove(ref(b, P('block/bob'))));
});
test('12c blocco: dopo sblocco con coppia ancora attiva l’accesso riprende', async () => {
  await seedChat({ block: { bob: true } });
  await assertFails(get(ref(ctx('alice'), P('chat'))));
  await assertSucceeds(remove(ref(ctx('bob'), P('block/bob'))));
  await assertSucceeds(get(ref(ctx('alice'), P('chat'))));
});
test('12d blocco: nessuna nuova richiesta/conferma di membri', async () => {
  await adm(db => set(ref(db), { pairs: { [PID]: { meta: META(), members: { alice: true }, block: { alice: true }, join: { bob: { h: H, ts: 1 } } } }, invites: { [H]: { by: 'alice', pid: PID, exp: NOW() + DAY - 5000 } } }));
  await assertFails(confirm(ctx('alice')));
  await assertFails(set(ref(ctx('carol'), P('join/carol')), { h: H, ts: NOW() }));
});

// ───────────────────────── 13 Inviti e membri ─────────────────────────
test('13a nessun membro/partner/invito consumato con scritture separate o parziali', async () => {
  await seedSolo({}); await adm(db => set(ref(db, P('join/bob')), { h: H, ts: 1 }));
  const a = ctx('alice');
  await assertFails(update(ref(a), { [P('members/bob')]: true }));                                           // solo membro
  await assertFails(update(ref(a), { [`invites/${H}/used`]: 'bob' }));                                       // solo invito
  await assertFails(update(ref(a), { [P('meta/partner')]: 'bob' }));                                         // solo partner
  await assertFails(update(ref(a), { [P('members/bob')]: true, [`invites/${H}/used`]: 'bob' }));             // senza partner
  await assertFails(update(ref(a), { [P('members/bob')]: true, [P('meta/partner')]: 'bob' }));               // senza invito
  await assertFails(update(ref(a), { [`invites/${H}/used`]: 'bob', [P('meta/partner')]: 'bob' }));           // senza membro
  await assertFails(update(ref(a), { [P('members/bob')]: true, [`invites/${H}/used`]: 'carol', [P('meta/partner')]: 'bob' })); // incoerente
  await assertSucceeds(confirm(a));
  assert.equal(await dbval(`invites/${H}/used`), 'bob');
});
test('13b richiedente errato: nessuna richiesta, conferma di uno sconosciuto o join di un altro', async () => {
  await seedSolo({});
  await assertFails(set(ref(ctx('bob'), P('join/carol')), { h: H, ts: NOW() }));              // scrive il join di un altro
  await assertFails(confirm(ctx('alice'), 'carol'));                                           // carol non ha chiesto
  await adm(db => set(ref(db, P('join/bob')), { h: H, ts: 1 }));
  await assertFails(confirm(ctx('bob')));                                                      // la conferma spetta al creatore
  await assertFails(confirm(ctx('alice', false)));                                             // e-mail non verificata
});
test('13c invito scaduto DOPO la richiesta: la conferma è rifiutata', async () => {
  await seedSolo({ exp: NOW() + 300 });
  await assertSucceeds(set(ref(ctx('bob'), P('join/bob')), { h: H, ts: NOW() }));
  await new Promise(r => setTimeout(r, 600));
  await assertFails(confirm(ctx('alice')));
});
test('13d invito già usato / revocato / di un’altra coppia', async () => {
  await seedSolo({});
  await assertSucceeds(update(ref(ctx('alice')), { [`invites/${H}/revoked`]: true }));
  await assertFails(set(ref(ctx('bob'), P('join/bob')), { h: H, ts: NOW() }));               // revocato → richiesta negata
  await assertFails(update(ref(ctx('alice')), { [`invites/${H}/revoked`]: null }));           // revoca non annullabile
  await seedSolo({}); await adm(db => set(ref(db, P('join/bob')), { h: H, ts: 1 }));
  await assertSucceeds(update(ref(ctx('alice')), { [`invites/${H}/revoked`]: true }));
  await assertFails(confirm(ctx('alice')));                                                    // revoca dopo la richiesta
  await seedSolo({ pid: 'altra' });
  await assertFails(set(ref(ctx('bob'), P('join/bob')), { h: H, ts: NOW() }));                // invito di un’altra coppia
});
test('13e revoca: solo il creatore, mai su inviti usati; nessuna modifica di exp/pid/by', async () => {
  await seedSolo({});
  await assertFails(update(ref(ctx('bob')), { [`invites/${H}/revoked`]: true }));
  await assertFails(update(ref(ctx('alice')), { [`invites/${H}/exp`]: NOW() + DAY - 1 }));
  await assertFails(update(ref(ctx('alice')), { [`invites/${H}/pid`]: 'altra' }));
  await assertFails(update(ref(ctx('alice')), { [`invites/${H}/by`]: 'bob' }));
  await assertFails(update(ref(ctx('alice')), { [`invites/${H}/revoked`]: true, [`invites/${H}/used`]: 'bob' }));
  await seed({});
  await assertFails(update(ref(ctx('alice')), { [`invites/${H}/revoked`]: true }));            // già usato
  await assertFails(remove(ref(ctx('alice'), `invites/${H}/used`)));                          // uso non annullabile
});
test('13f durata massima 24 h effettiva e inviti solo per la propria coppia', async () => {
  await adm(db => set(ref(db, `pairs/${PID}`), { meta: META(), members: { alice: true } }));
  const a = ctx('alice'); const inv = exp => ({ by: 'alice', pid: PID, exp });
  await assertFails(set(ref(a, 'invites/h1'), inv(NOW() + DAY + 3600000)));                    // 25 h
  await assertFails(set(ref(a, 'invites/h2'), inv(NOW() + 7 * DAY)));
  await assertFails(set(ref(a, 'invites/h3'), inv(NOW() - 1000)));                             // già scaduto
  await assertFails(set(ref(a, 'invites/h4'), { by: 'alice', pid: PID }));                     // senza exp
  await assertFails(set(ref(a, 'invites/h5'), { ...inv(NOW() + 1000), used: 'bob' }));         // creato già «usato»
  await assertFails(set(ref(ctx('bob'), 'invites/h6'), { by: 'bob', pid: PID, exp: NOW() + 1000 })); // non è la sua coppia
  await assertFails(set(ref(ctx('bob'), 'invites/h7'), { by: 'alice', pid: PID, exp: NOW() + 1000 })); // by falso
  await assertSucceeds(set(ref(a, 'invites/h8'), inv(NOW() + DAY - 5000)));
  await assertFails(set(ref(a, 'invites/h8'), inv(NOW() + 1000)));                             // nessuna riscrittura
  await assertFails(get(ref(a, 'invites/h8')));                                                // inviti non leggibili
});
test('13g nessun invito per una coppia già completa; nessun nuovo partner', async () => {
  await seed({});
  await assertFails(set(ref(ctx('alice'), 'invites/h9'), { by: 'alice', pid: PID, exp: NOW() + 1000 }));
  await adm(db => set(ref(db, 'invites/h9'), { by: 'alice', pid: PID, exp: NOW() + DAY }));
  await assertFails(set(ref(ctx('dave'), P('join/dave')), { h: 'h9', ts: NOW() }));
  await assertFails(confirm(ctx('alice'), 'dave', 'h9'));
});
test('13h membri immutabili: nessuna rimozione, sostituzione o riscrittura del nodo', async () => {
  await seedChat();
  const a = ctx('alice'), b = ctx('bob');
  await assertFails(remove(ref(a, P('members/bob')))); await assertFails(remove(ref(b, P('members/alice'))));
  await assertFails(remove(ref(a, P('members'))));
  await assertFails(set(ref(a, P('members')), { alice: true, carol: true }));
  await assertFails(update(ref(a), { [P('members/bob')]: null, [P('members/carol')]: true }));
  await assertFails(update(ref(a), { [P('meta/partner')]: 'carol' }));                        // partner fisso
  await assertFails(remove(ref(a, P('meta/partner'))));
  await assertFails(remove(ref(a, P('meta'))));
  await assertFails(remove(ref(a, `pairs/${PID}`)));
  await assertFails(update(ref(a), { [P('meta/createdBy')]: 'bob' }));
  await assertFails(update(ref(a), { [P('members/carol')]: true }));                          // chiave ≠ createdBy/partner (max 2 strutturale)
  await assertFails(update(ref(a), { [P('members/carol')]: true, [P('meta/partner')]: 'carol' })); // partner già fissato
});
test('13j max 2 membri senza numChildren: solo creatore + partner, nessuna seconda conferma', async () => {
  await seedSolo({}); await adm(db => set(ref(db, P('join')), { bob: { h: H, ts: 1 }, carol: { h: H, ts: 2 } }));
  const a = ctx('alice');
  await assertFails(confirm(a, 'alice'));                                                      // il creatore non si «ri-conferma»
  await assertSucceeds(confirm(a, 'bob'));
  await assertFails(confirm(a, 'carol'));                                                      // partner già fissato, invito usato
  await assertFails(update(ref(a), { [P('members/carol')]: true }));
  assert.deepEqual(Object.keys(await dbval(P('members'))).sort(), ['alice', 'bob']);
});
test('13i creazione: nessun «squatting» di una coppia altrui o orfana', async () => {
  await assertFails(set(ref(ctx('alice'), P('members/alice')), true));                          // senza meta
  await assertFails(update(ref(ctx('alice')), { [P('meta')]: META({ rev: 5 }), [P('members/alice')]: true }));
  await assertFails(update(ref(ctx('alice')), { [P('meta')]: META({ createdBy: 'bob' }), [P('members/alice')]: true }));
  await assertFails(update(ref(ctx('alice')), { [P('meta')]: META({ partner: 'bob' }), [P('members/alice')]: true }));
  await seedChat();
  await assertFails(update(ref(ctx('mallory')), { [P('meta')]: META({ createdBy: 'mallory' }), [P('members/mallory')]: true })); // coppia già esistente
});

// ───────────────────────── 14 Reazioni separate dai messaggi ─────────────────────────
test('14a l’autore del messaggio non può toccare le reazioni altrui in nessun modo', async () => {
  await seedChat({ rx: { m1: { bob: 'heart' } } });
  const a = ctx('alice');
  await assertFails(set(ref(a, P('rx/m1/bob')), 'flame'));
  await assertFails(remove(ref(a, P('rx/m1/bob'))));
  await assertFails(remove(ref(a, P('rx/m1'))));
  await assertFails(set(ref(a, P('rx/m1')), { alice: 'heart' }));
  await assertFails(remove(ref(a, P('rx'))));
  await update(ref(a, P('chat/m1')), { 'rx/bob': null }).catch(() => {});                     // via nodo-messaggio: nullo (nessun nodo rx lì), ma non tocca le reazioni vere
  await assertFails(update(ref(a, P('chat/m1')), { 'rx/bob': 'flame' }));
  await assertFails(set(ref(a, P('chat/m1/rx')), { bob: 'flame' }));
  await assertFails(set(ref(a, P('chat/m1')), { ...m('alice'), rx: { bob: 'flame' } }));       // riscrittura dell’intero messaggio
  // `rx: {}` = oggetto vuoto = nodo inesistente in RTDB: la scrittura riscrive lo stesso messaggio (no-op identico) e NON altera
  // alcuna reazione (le reazioni vere stanno in rx/<mid>/<uid>, fuori dal messaggio). Non è una violazione: si verifica l'invarianza.
  await assertSucceeds(set(ref(a, P('chat/m1')), { ...m('alice'), rx: {} }));
  assert.equal(await dbval(P('chat/m1/rx')), null);
  assert.equal(await dbval(P('rx/m1/bob')), 'heart');
});
test('14b reazioni: solo proprie, valori ammessi, solo su messaggi esistenti e non eliminati', async () => {
  await seedChat({ chat: { m1: m('alice'), m2: m('bob', 'ok', 101), m3: m('alice', '', 102, { del: true }) }, cnt: { active: 3, last: 'm3' } });
  const b = ctx('bob');
  await assertSucceeds(set(ref(b, P('rx/m1/bob')), 'thumb'));
  await assertSucceeds(set(ref(b, P('rx/m1/bob')), 'smile'));                                  // cambio
  await assertSucceeds(remove(ref(b, P('rx/m1/bob'))));
  await assertFails(set(ref(b, P('rx/m1/bob')), 'x'.repeat(100)));
  await assertFails(set(ref(b, P('rx/m1/bob')), { v: 1 }));
  await assertFails(set(ref(b, P('rx/inesistente/bob')), 'heart'));                            // messaggio assente
  await assertFails(set(ref(b, P('rx/m3/bob')), 'heart'));                                     // messaggio eliminato
  await assertFails(set(ref(ctx('bob', false), P('rx/m1/bob')), 'heart'));
});
test('14c risposte e reazioni restano coerenti con tombstone e modifiche', async () => {
  await seedChat();
  const a = ctx('alice'), b = ctx('bob');
  await assertSucceeds(send(b, 'r1', 'bob', 2, 'risp', 200, { reply: 'm1' }));
  await assertFails(send(b, 'r2', 'bob', 3, 'risp', 201, { reply: 'inesistente' }));
  await assertSucceeds(set(ref(b, P('rx/m1/bob')), 'heart'));
  await assertSucceeds(update(ref(a, P('chat/m1')), { t: '', del: true, ed: 300 }));
  assert.equal(await dbval(P('chat/r1/reply')), 'm1');                                         // la risposta punta al tombstone
  assert.equal(await dbval(P('rx/m1/bob')), 'heart');                                          // reazione intatta
  await assertSucceeds(send(b, 'r3', 'bob', 3, 'ancora', 202, { reply: 'm1' }));
  await assertSucceeds(remove(ref(b, P('rx/m1/bob'))));                                        // ritiro ammesso anche su tombstone
});

// ───────────────────────── 15 Modifiche e validità dei messaggi ─────────────────────────
test('15a modifica del testo: serve ed valido e crescente; ts/autore/risposta immutabili', async () => {
  await seedChat();
  const a = ctx('alice'); const u = o => update(ref(a, P('chat/m1')), o);
  await assertFails(u({ t: 'nuovo' }));                                                        // senza ed
  await assertFails(u({ t: 'nuovo', ed: 100 }));                                               // ed = ts
  await assertFails(u({ t: 'nuovo', ed: 99 }));
  await assertFails(u({ t: 'nuovo', ed: NOW() + DAY }));                                       // futuro remoto
  await assertFails(u({ t: 'nuovo', ed: 'x' }));
  await assertSucceeds(u({ t: 'nuovo', ed: 200 }));
  await assertFails(u({ t: 'ancora', ed: 200 }));                                              // ed non crescente
  await assertFails(u({ t: 'ancora', ed: 150 }));
  await assertFails(u({ ed: null }));                                                          // rimozione dell’ed
  await assertFails(u({ t: 'x'.repeat(2001), ed: 300 }));
  await assertFails(u({ t: 5, ed: 300 }));
  await assertFails(u({ reply: 'm2' }));
  await assertFails(u({ extra: 1 }));
  await assertSucceeds(u({ t: 'ancora', ed: 300 }));
  assert.equal(await dbval(P('chat/m1/ts')), 100); assert.equal(await dbval(P('chat/m1/from')), 'alice');
});
test('15b riscrittura dell’intero messaggio: stesso vincolo di autore, ts, ed, risposta', async () => {
  await seedChat();
  const a = ctx('alice'); const w = o => set(ref(a, P('chat/m1')), o);
  await assertFails(w(m('alice', 'altro', 100)));                                              // testo cambiato senza ed
  await assertFails(w(m('alice', 'altro', 100, { ed: 100 })));
  await assertFails(w(m('alice', 'ciao', 999)));                                               // ts cambiato
  await assertFails(w(m('bob', 'ciao', 100)));                                                 // autore cambiato
  await assertFails(w(m('alice', 'ciao', 100, { reply: 'm2' })));                              // risposta aggiunta
  await assertFails(w({ from: 'alice', ts: 100 }));                                            // senza testo
  await assertSucceeds(w(m('alice', 'altro', 100, { ed: 250 })));
});
test('15c messaggio eliminato: congelato, non ripristinabile né modificabile', async () => {
  await seedChat({ chat: { m1: m('alice', '', 100, { del: true, ed: 120 }), m2: m('bob', 'ok', 101) } });
  const a = ctx('alice');
  await assertFails(update(ref(a, P('chat/m1')), { t: 'resuscitato', ed: 500 }));
  await assertFails(update(ref(a, P('chat/m1')), { del: null }));
  await assertFails(set(ref(a, P('chat/m1')), m('alice', 'nuovo', 100, { ed: 500 })));
  await assertFails(update(ref(a, P('chat/m1')), { ed: 500 }));
  await assertFails(remove(ref(a, P('chat/m1'))));
  await assertFails(update(ref(ctx('bob'), P('chat/m1')), { t: 'x', ed: 500 }));
});
test('15d eliminazione logica: t deve diventare vuoto, del solo true, serve ed', async () => {
  await seedChat();
  const a = ctx('alice'); const u = o => update(ref(a, P('chat/m1')), o);
  await assertFails(u({ del: true }));                                                         // testo non svuotato
  await assertFails(u({ del: true, t: 'resta', ed: 200 }));
  await assertFails(u({ del: true, t: '' }));                                                  // senza ed
  await assertFails(u({ del: false, t: '', ed: 200 }));
  await assertSucceeds(u({ del: true, t: '', ed: 200 }));
});
test('15e creazione: forma, id, ts, campi non ammessi, risposta esistente', async () => {
  await seed({});
  const a = ctx('alice');
  await assertSucceeds(send(a, 'ok_1-A', 'alice', 0, 'ciao', NOW()));
  await assertFails(send(a, 'a b', 'alice', 1));                                               // id con carattere non ammesso
  await assertFails(send(a, 'x'.repeat(41), 'alice', 1));
  await assertFails(send(a, 'n1', 'alice', 1, 'x', NOW() + DAY));                              // ts futuro
  await assertFails(send(a, 'n2', 'alice', 1, 'x', 100, { ed: 101 }));
  await assertFails(send(a, 'n3', 'alice', 1, 'x', 100, { del: true }));
  await assertFails(send(a, 'n4', 'alice', 1, 'x', 100, { extra: 1 }));
  await assertFails(send(a, 'n5', 'alice', 1, 5));
  await assertFails(send(a, 'n6', 'alice', 1, 'x'.repeat(2001)));
  await assertFails(send(a, 'ok_1-A', 'alice', 1));                                            // riuso id esistente (non è creazione)
});
test('15f letture: solo il proprio indicatore, valore numerico non futuro', async () => {
  await seedChat();
  const a = ctx('alice');
  await assertSucceeds(set(ref(a, P('read/alice')), 100));
  await assertFails(set(ref(a, P('read/alice')), 'x'));
  await assertFails(set(ref(a, P('read/alice')), NOW() + DAY));
  await assertFails(set(ref(a, P('read/bob')), 100));
});

// ───────────────────────── 16 Limite 20.000, contatore, archiviazione verificata ─────────────────────────
test('16a contatore accoppiato al messaggio: nessun incremento o decremento isolato', async () => {
  await seedChat();
  const a = ctx('alice');
  await assertSucceeds(send(a, 'm3', 'alice', 2));
  assert.deepEqual(await dbval(P('cnt')), { active: 3, last: 'm3' });
  await assertFails(update(ref(a), { [P('chat/m4')]: m('alice') }));                           // messaggio senza contatore
  await assertFails(update(ref(a), { [P('chat/m4')]: m('alice'), [P('cnt')]: { active: 3, last: 'm4' } })); // contatore non incrementato
  await assertFails(update(ref(a), { [P('chat/m4')]: m('alice'), [P('cnt')]: { active: 5, last: 'm4' } })); // salto
  await assertFails(update(ref(a), { [P('chat/m4')]: m('alice'), [P('cnt')]: { active: 4, last: 'altro' } })); // last ≠ id
  await assertFails(set(ref(a, P('cnt')), { active: 4, last: 'm9' }));                          // contatore senza messaggio
  await assertFails(set(ref(a, P('cnt')), { active: 0, last: 'm3' }));                          // azzeramento
  await assertFails(set(ref(a, P('cnt')), { active: 2, last: 'm3' }));                          // decremento senza cancellazione
  await assertFails(set(ref(a, P('cnt/active')), 1));
  await assertFails(remove(ref(a, P('cnt'))));
});
test('16b soglia 20.000: nessuna scrittura oltre il limite', async () => {
  await seedChat({ cnt: { active: 19999, last: 'm2' } });
  const a = ctx('alice'), b = ctx('bob');
  await assertSucceeds(send(a, 'm3', 'alice', 19999));                                         // 20.000
  await assertFails(send(b, 'm4', 'bob', 20000));                                              // 20.001
  await assertFails(update(ref(b), { [P('chat/m4')]: m('bob'), [P('cnt')]: { active: 20000, last: 'm4' } })); // contatore fermo
  await assertFails(update(ref(b), { [P('chat/m4')]: m('bob'), [P('cnt')]: { active: 1, last: 'm4' } }));     // contatore riavvolto
});
test('16c concorrenza alla soglia: due invii simultanei sull’ultimo posto → uno solo riesce', async () => {
  await seedChat({ cnt: { active: 19999, last: 'm2' } });
  const res = await Promise.allSettled([send(ctx('alice'), 'ma', 'alice', 19999), send(ctx('bob'), 'mb', 'bob', 19999)]);
  assert.equal(res.filter(r => r.status === 'fulfilled').length, 1);
  assert.equal((await dbval(P('cnt'))).active, 20000);
});
const TK = (o = {}) => ({ by: 'alice', upTo: 100, n: 2, hash: HASH, removed: 0, ...o });
const del2 = (db, mid, n, rm) => update(ref(db), { [P(`chat/${mid}`)]: null, [P('cnt')]: { active: n - 1, last: mid }, [P('archive/pending/removed')]: rm });
test('16d ticket di archiviazione: solo membri, parametri validi, uno alla volta, non modificabile', async () => {
  await seedChat();
  const a = ctx('alice');
  await assertFails(set(ref(ctx('carol'), P('archive/pending')), TK({ by: 'carol' })));
  await assertFails(set(ref(a, P('archive/pending')), TK({ by: 'bob' })));
  await assertFails(set(ref(a, P('archive/pending')), TK({ n: 0 }))); await assertFails(set(ref(a, P('archive/pending')), TK({ n: 5001 })));
  await assertFails(set(ref(a, P('archive/pending')), TK({ hash: 'corto' })));
  await assertFails(set(ref(a, P('archive/pending')), TK({ removed: 3 })));
  await assertFails(set(ref(a, P('archive/pending')), TK({ ack: { alice: HASH, bob: HASH } })));  // acks pre-compilati
  await assertFails(set(ref(a, P('archive/pending')), TK({ upTo: NOW() + DAY })));
  await assertSucceeds(set(ref(a, P('archive/pending')), TK()));
  await assertFails(set(ref(a, P('archive/pending')), TK({ n: 5000 })));                        // già presente
  await assertFails(set(ref(ctx('bob'), P('archive/pending/n')), 5000));
  await assertFails(set(ref(a, P('archive/pending/hash')), HASH2));
});
test('16e conferme: ciascun membro conferma solo per sé con l’hash del ticket', async () => {
  await seedChat();
  const a = ctx('alice'), b = ctx('bob');
  await assertFails(set(ref(a, P('archive/pending/ack/alice')), HASH));                         // senza ticket
  await adm(db => set(ref(db, P('archive/pending')), TK()));
  await assertFails(set(ref(a, P('archive/pending/ack/alice')), HASH2));                        // hash errato
  await assertFails(set(ref(a, P('archive/pending/ack/bob')), HASH));                           // per un altro
  await assertFails(set(ref(ctx('carol'), P('archive/pending/ack/carol')), HASH));
  await assertSucceeds(set(ref(a, P('archive/pending/ack/alice')), HASH));
  await assertSucceeds(set(ref(b, P('archive/pending/ack/bob')), HASH));
});
test('16f cancellazione fisica: solo con ticket + doppia conferma, entro upTo e n, accoppiata al contatore', async () => {
  await seedChat({ chat: { m1: m('alice', 'a', 50), m2: m('bob', 'b', 60), m3: m('alice', 'c', 500) }, cnt: { active: 3, last: 'm3' } });
  const a = ctx('alice'), b = ctx('bob');
  await assertFails(del2(a, 'm1', 3, 1));                                                       // nessun ticket
  await adm(db => set(ref(db, P('archive/pending')), TK({ upTo: 100, n: 2 })));
  await assertFails(del2(a, 'm1', 3, 1));                                                       // nessuna conferma
  await adm(db => set(ref(db, P('archive/pending/ack/alice')), HASH));
  await assertFails(del2(a, 'm1', 3, 1));                                                       // manca bob
  await adm(db => set(ref(db, P('archive/pending/ack/bob')), HASH2));
  await assertFails(del2(a, 'm1', 3, 1));                                                       // hash errato di bob
  await adm(db => set(ref(db, P('archive/pending/ack/bob')), HASH));
  await assertFails(remove(ref(a, P('chat/m1'))));                                              // senza contatore/removed
  await assertFails(update(ref(a), { [P('chat/m1')]: null, [P('cnt')]: { active: 3, last: 'm1' }, [P('archive/pending/removed')]: 1 })); // contatore non decrementato
  await assertFails(update(ref(a), { [P('chat/m1')]: null, [P('cnt')]: { active: 2, last: 'm1' } }));                                   // removed non incrementato
  await assertFails(update(ref(a), { [P('chat/m1')]: null, [P('cnt')]: { active: 2, last: 'm1' }, [P('archive/pending/removed')]: 2 })); // removed saltato
  await assertFails(del2(a, 'm3', 3, 1));                                                       // ts oltre upTo
  await assertSucceeds(del2(a, 'm1', 3, 1));
  await assertSucceeds(del2(b, 'm2', 2, 2));                                                    // anche l’altro membro, ticket condiviso
  await assertFails(del2(a, 'm3', 1, 3));                                                       // oltre n
  assert.equal(await dbval(P('chat/m1')), null); assert.equal(await dbval(P('chat/m3/t')), 'c');
  assert.deepEqual(await dbval(P('cnt')), { active: 1, last: 'm2' });
});
test('16g «removed» non si azzera né si altera; il ticket si chiude senza perdere messaggi', async () => {
  await seedChat();
  await adm(db => set(ref(db, P('archive/pending')), TK({ removed: 1, ack: { alice: HASH, bob: HASH } })));
  const a = ctx('alice');
  await assertFails(set(ref(a, P('archive/pending/removed')), 0));
  await assertFails(set(ref(a, P('archive/pending/removed')), 5));
  await assertFails(set(ref(ctx('carol'), P('archive/pending')), null));
  await assertSucceeds(remove(ref(a, P('archive/pending'))));                                   // chiusura/annullamento
  assert.equal(await dbval(P('chat/m1/t')), 'ciao');                                            // nessuna cancellazione collaterale
});
test('16h ripresa: dopo la liberazione controllata si può inviare di nuovo', async () => {
  await seedChat({ cnt: { active: 20000, last: 'm2' } });
  await adm(db => set(ref(db, P('archive/pending')), TK({ upTo: 1000, n: 1, ack: { alice: HASH, bob: HASH } })));
  const a = ctx('alice');
  await assertFails(send(a, 'm3', 'alice', 20000));                                             // pieno
  await assertSucceeds(del2(a, 'm1', 20000, 1));                                                // libera 1 posto
  await assertSucceeds(send(a, 'm3', 'alice', 19999));                                          // riprende
  await assertFails(send(a, 'm4', 'alice', 20000));                                             // di nuovo pieno
});
test('16i archivio inaccessibile a estranei/non verificati e a coppia chiusa', async () => {
  await seedChat({ archive: { pending: TK({ ack: { alice: HASH } }) } });
  await assertFails(get(ref(ctx('carol'), P('archive'))));
  await assertFails(get(ref(ctx('bob', false), P('archive'))));
  await assertSucceeds(get(ref(ctx('bob'), P('archive'))));
  await assertSucceeds(close(ctx('alice'), 2));
  await assertFails(get(ref(ctx('bob'), P('archive'))));
  await assertFails(set(ref(ctx('bob'), P('archive/pending/ack/bob')), HASH));
});
test('17 userPairs: solo il proprio indice e solo per coppie di cui si è membri', async () => {
  await seedChat();
  await assertSucceeds(set(ref(ctx('bob'), `userPairs/bob/${PID}`), 5));
  await assertFails(set(ref(ctx('bob'), `userPairs/alice/${PID}`), 5));
  await assertFails(set(ref(ctx('carol'), `userPairs/carol/${PID}`), 5));
  await assertFails(get(ref(ctx('alice'), 'userPairs/bob')));
});
test('18 default negato: nessun percorso non previsto è scrivibile o leggibile', async () => {
  await seedChat();
  for (const p of ['pairs', `pairs/${PID}`, 'invites', 'altro', P('altro')]) { await assertFails(get(ref(ctx('alice'), p))); }
  await assertFails(set(ref(ctx('alice'), 'altro/x'), 1)); await assertFails(set(ref(ctx('alice'), P('altro')), 1));
  await assertFails(set(ref(ctx('alice'), `pairs/${PID}`), null));
  await assertFails(get(ref(ctx('alice', false), P('chat'))));
});
test('00 backend dichiarato', () => { console.log('backend dei test:', BACKEND); });
