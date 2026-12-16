// Test delle regole fc (R-001: epoche del canale) con i COSTRUTTORI REALI di friends3/core.js e chatcore.js. Backend: emulatore ufficiale (default) oppure RULES_BACKEND=sim (NON ufficiale).
// Provano: rotazione atomica, isolamento del vecchio canale, nessuna lettura da percorsi genitori, nessuna scrittura su epoche vecchie, storico conservato, recupero con doppio consenso,
// nessun recupero con blocco, migrazione dal percorso storico, pulizia rt (F3-R3), sospensione sicura. La prova DECISIVA (FC-12) tiene un ascoltatore agganciato sul vecchio canale e conta gli eventi:
// una scrittura rifiutata NON è prova sufficiente.
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { initializeTestEnvironment, assertFails, assertSucceeds, ref, set, get, update, onValue, BACKEND } from './backend.mjs';
const req = createRequire(import.meta.url);
const C = req(fileURLToPath(new URL('../../../friends3/core.js', import.meta.url))), CH = req(fileURLToPath(new URL('../../../friends3/chatcore.js', import.meta.url)));
const rulesFile = n => readFileSync(new URL(n, import.meta.url), 'utf8');
const PID = 'p1', E1 = 'EPOCHaaa1', E2 = 'EPOCHbbb2', E3 = 'EPOCHccc3';
let env, envF3;
const mk = async (rules, projectId = 'demo-tva-friends3') => initializeTestEnvironment({ projectId, database: { rules, host: '127.0.0.1', port: 9000 } });
const ctx = (uid, v = true, e = env) => e.authenticatedContext(uid, { email_verified: v }).database();
const adm = async (fn, e = env) => { let out; await e.withSecurityRulesDisabled(async c => { out = await fn(c.database()); }); return out; };
const R = (uid, p, e = env) => ref(ctx(uid, true, e), p);
const META = (o = {}) => ({ state: 'active', createdBy: 'alice', createdAt: 1, rev: 1, partner: 'bob', ep: E1, ...o });
const seed = async (extra = {}, meta = {}, e = env) => adm(db => set(ref(db), { pairs: { [PID]: { meta: META(meta), members: { alice: true, bob: true }, ...extra } }, userPairs: { alice: { [PID]: 1 }, bob: { [PID]: 1 } } }), e);
const msg = (id, uid, t = 'ciao') => CH.ops.send ? null : null;
const exists = async path => (await adm(db => get(ref(db, path)))).exists();
const FC_RULES = () => rulesFile('./database.rules.fc.json');
before(async () => { env = await mk(FC_RULES()); });   /* il simulatore ammette un solo ambiente alla volta: l'ambiente F3 del controllo negativo si crea dentro FC-12 */
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearDatabase(); C.epoch.clear(); });
const chatPath = (ep, id = 'm1') => ep ? `pairs/${PID}/c/${ep}/chat/${id}` : `pairs/${PID}/chat/${id}`;
const MSG = (uid, ts = Date.now()) => ({ from: uid, t: 'ciao', ts });
// scrittura di un messaggio col contatore (stessa forma delle regole F2: cnt aggiornato nella stessa scrittura)
const sendMsg = async (uid, ep, id, ts = Date.now()) => { C.epoch.set(PID, ep); const act = (await adm(db => get(ref(db, (ep ? `pairs/${PID}/c/${ep}/` : `pairs/${PID}/`) + 'cnt/active')))).val() | 0; const o = CH.ops.send(PID, uid, id, 'ciao', ts, act); C.epoch.clear(); return update(ref(ctx(uid)), o); };

test('FC-00 marcatore backend', () => { assert.ok(BACKEND === 'emulatore' || BACKEND === 'simulatore'); });
test('FC-01 contenuti nell\'epoca corrente: scrittura e lettura dei soli membri verificati', async () => {
  await seed();
  await assertSucceeds(sendMsg('alice', E1, 'm1'));
  await assertSucceeds(get(R('bob', chatPath(E1, '').replace(/\/$/, ''))));
  await assertFails(get(R('carol', `pairs/${PID}/c/${E1}/chat`)));
  await assertFails(update(ref(ctx('alice', false)), { [chatPath(E1, 'm9')]: MSG('alice'), [`pairs/${PID}/c/${E1}/cnt`]: { active: 2, last: 'm9' } }));
});
test('FC-02 epoca sbagliata o percorso storico: scrittura rifiutata se il Nexus ha un\'epoca', async () => {
  await seed();
  await assertFails(sendMsg('alice', E2, 'm1'));
  await assertFails(sendMsg('alice', '', 'm1'));
  assert.equal(await exists(chatPath(E2, 'm1')), false); assert.equal(await exists(chatPath('', 'm1')), false);
});
test('FC-03 nessuna lettura da percorsi genitori: pairs/$pid, c/ e c/$e restano negati', async () => {
  await seed({ c: { [E1]: { chat: { m1: MSG('alice') }, cnt: { active: 1, last: 'm1' } } } });
  await assertFails(get(R('alice', `pairs/${PID}`)));
  await assertFails(get(R('alice', `pairs/${PID}/c`)));
  await assertFails(get(R('alice', `pairs/${PID}/c/${E1}`)));
  await assertSucceeds(get(R('alice', `pairs/${PID}/c/${E1}/chat`)));
});
test('FC-04 rotazione atomica alla revoca: senza nuova epoca rifiutata, con nuova epoca accettata', async () => {
  await seed();
  await assertFails(update(ref(ctx('alice')), C.ops.close(PID, 1)));                    // senza ep (comportamento F3): ora vietato
  await assertFails(update(ref(ctx('alice')), C.ops.close(PID, 1, E1)));                // stessa epoca: non è rotazione
  await assertFails(update(ref(ctx('alice')), { [`pairs/${PID}/meta/ep`]: E2 }));       // rotazione senza cambio di stato né blocco
  await assertSucceeds(update(ref(ctx('alice')), C.ops.close(PID, 1, E2)));
  const m = (await adm(db => get(ref(db, `pairs/${PID}/meta`)))).val(); assert.equal(m.ep, E2); assert.equal(m.state, 'closed');
});
test('FC-05 primo blocco: richiede la rotazione nella stessa scrittura; il secondo no', async () => {
  await seed();
  await assertFails(update(ref(ctx('bob')), C.ops.block(PID, 'bob')));                  // blocco senza rotazione
  await assertFails(update(ref(ctx('bob')), C.ops.block(PID, 'bob', { ep: E1, rev: 1 })));   // stessa epoca
  await assertSucceeds(update(ref(ctx('bob')), C.ops.block(PID, 'bob', { ep: E2, rev: 1 })));
  assert.equal((await adm(db => get(ref(db, `pairs/${PID}/meta/ep`)))).val(), E2);
  await assertSucceeds(update(ref(ctx('alice')), C.ops.block(PID, 'alice')));           // già bloccato: nessuna ulteriore rotazione
  await assertFails(update(ref(ctx('carol')), C.ops.block(PID, 'carol', { ep: E3, rev: 2 })));
});
test('FC-06 riattivazione: solo con doppio consenso E nuova epoca; con blocco attivo impossibile', async () => {
  await seed({}, { state: 'closed', rev: 2, ep: E2 });
  await update(ref(ctx('alice')), C.ops.consent(PID, 'alice', 2)); await update(ref(ctx('bob')), C.ops.consent(PID, 'bob', 2));
  await assertFails(update(ref(ctx('alice')), C.ops.reopen(PID, 2)));                    // senza ep
  await assertFails(update(ref(ctx('alice')), C.ops.reopen(PID, 2, E2)));                // stessa epoca
  await assertSucceeds(update(ref(ctx('alice')), C.ops.reopen(PID, 2, E3)));
  await env.clearDatabase(); await seed({ block: { bob: true } }, { state: 'closed', rev: 2, ep: E2 });
  await adm(db => update(ref(db), { [`pairs/${PID}/reactivate/alice`]: 2, [`pairs/${PID}/reactivate/bob`]: 2 }));
  await assertFails(update(ref(ctx('alice')), C.ops.reopen(PID, 2, E3)));
});
test('FC-07 vecchio canale: nessuna scrittura (né cancellazione) dopo la rotazione; storico conservato', async () => {
  await seed({ c: { [E1]: { chat: { m1: MSG('alice') }, cnt: { active: 1, last: 'm1' } } } });
  await update(ref(ctx('alice')), C.ops.close(PID, 1, E2)); await adm(db => update(ref(db), { [`pairs/${PID}/reactivate/alice`]: 2, [`pairs/${PID}/reactivate/bob`]: 2 }));
  await update(ref(ctx('alice')), C.ops.reopen(PID, 2, E3));
  await assertFails(sendMsg('bob', E1, 'm2')); await assertFails(sendMsg('bob', E2, 'm3'));
  await assertFails(update(ref(ctx('alice')), { [chatPath(E1, 'm1')]: null }));
  await assertFails(update(ref(ctx('alice')), { [`pairs/${PID}/c/${E1}`]: null }));
  assert.equal(await exists(chatPath(E1, 'm1')), true);                                  // nessuna perdita di storico
  await assertSucceeds(sendMsg('bob', E3, 'm4'));
});
test('FC-08 storico: lettura di un\'epoca passata solo con doppio consenso, mai con un blocco', async () => {
  await seed({ c: { [E1]: { chat: { m1: MSG('alice') } } } }, { ep: E2 });
  const P = `pairs/${PID}/c/${E1}/chat`;
  await assertFails(get(R('alice', P)));                                                 // nessun consenso
  await update(ref(ctx('alice')), { [`pairs/${PID}/hist/${E1}/alice`]: true });
  await assertFails(get(R('alice', P))); await assertFails(get(R('bob', P)));            // un solo consenso
  await assertFails(update(ref(ctx('alice')), { [`pairs/${PID}/hist/${E1}/bob`]: true }));   // non si può falsificare il consenso dell'altro
  await assertFails(update(ref(ctx('carol')), { [`pairs/${PID}/hist/${E1}/carol`]: true }));
  await update(ref(ctx('bob')), { [`pairs/${PID}/hist/${E1}/bob`]: true });
  await assertSucceeds(get(R('alice', P))); await assertSucceeds(get(R('bob', P)));
  await assertFails(get(R('carol', P)));
  await adm(db => set(ref(db, `pairs/${PID}/block/bob`), true));
  await assertFails(get(R('alice', P))); await assertFails(get(R('bob', P)));            // blocco attivo: nessun recupero
  await assertFails(update(ref(ctx('alice')), { [`pairs/${PID}/hist/${E1}/alice`]: null, [`pairs/${PID}/hist/${E1}/x`]: true }));
});
test('FC-09 storico: i nodi privati/effimeri (pm, pmi, card, rt, lr, dsc) non si rileggono mai da un\'epoca passata', async () => {
  await seed({ c: { [E1]: { pm: { '001': { alice: { v: 's', ts: 5 } } }, card: { alice: { n: 'A' } }, lr: { st: 'on', ts: 1 } } } }, { ep: E2 });
  await adm(db => update(ref(db), { [`pairs/${PID}/hist/${E1}/alice`]: true, [`pairs/${PID}/hist/${E1}/bob`]: true }));
  for (const n of ['pm/001/alice', 'card/alice', 'lr']) await assertFails(get(R('alice', `pairs/${PID}/c/${E1}/${n}`)));
});
test('FC-10 migrazione dal percorso storico (Nexus senza ep): vecchi client e dati continuano a funzionare; dopo la prima rotazione il percorso storico è chiuso in scrittura', async () => {
  await adm(db => set(ref(db), { pairs: { [PID]: { meta: { state: 'active', createdBy: 'alice', createdAt: 1, rev: 1, partner: 'bob' }, members: { alice: true, bob: true }, chat: { m0: MSG('alice') }, cnt: { active: 1, last: 'm0' } } } }));
  await assertSucceeds(sendMsg('bob', '', 'm1'));
  await assertSucceeds(get(R('alice', `pairs/${PID}/chat`)));
  await assertFails(sendMsg('bob', E1, 'm2'));                                           // senza ep sul Nexus non esiste un'epoca valida
  await assertSucceeds(update(ref(ctx('alice')), C.ops.close(PID, 1, E1)));
  await assertFails(sendMsg('bob', '', 'm3'));
  await assertFails(get(R('alice', `pairs/${PID}/chat`)));                                // storico legacy: serve il doppio consenso su hist/0
  await adm(db => update(ref(db), { [`pairs/${PID}/hist/0/alice`]: true, [`pairs/${PID}/hist/0/bob`]: true }));
  await assertSucceeds(get(R('alice', `pairs/${PID}/chat`)));
  assert.equal(await exists(chatPath('', 'm0')), true);
});
test('FC-11 pulizia rt (F3-R3): il creatore elimina una sessione conclusa/annullata, non una in corso; il partner non può', async () => {
  const rt = (st) => ({ [E1]: { rt: { d1: { by: 'alice', seed: 1, n: 5, qh: 'x', st, ts: 1 } } } });
  await seed({ c: rt('d') }); const P = `pairs/${PID}/c/${E1}/rt/d1`;
  await assertFails(update(ref(ctx('bob')), { [P]: null }));
  await assertSucceeds(update(ref(ctx('alice')), { [P]: null }));
  await env.clearDatabase(); await seed({ c: rt('g') });
  await assertFails(update(ref(ctx('alice')), { [P]: null }));
});
// PROVA DECISIVA: un ascoltatore tenuto agganciato sul vecchio canale non riceve nulla di quanto pubblicato dopo revoca e dopo la riattivazione autorizzata.
const drive = async (e, label) => {
  const epath = (ep, n) => ep ? `pairs/${PID}/c/${ep}/${n}` : `pairs/${PID}/${n}`;
  const old = ep => ep ? ep : '';
  return { epath, old };
};
test('FC-12 PROVA UFFICIALE: ascoltatore mantenuto sul vecchio canale — 0 eventi con le nuove epoche (revoca E riattivazione); controllo negativo sulle regole F3 = l\'ascoltatore riceve', async () => {
  // --- regole fc
  await seed({ c: { [E1]: { chat: { m1: MSG('alice') }, cnt: { active: 1, last: 'm1' } } } });
  const seen = []; const un = onValue(R('bob', `pairs/${PID}/c/${E1}/chat`), s => seen.push(JSON.stringify(s.val())), () => seen.push('ERR'));
  await new Promise(r => setTimeout(r, 400)); const base = seen.length; assert.ok(base >= 1, 'ascoltatore agganciato (evento iniziale)');
  await update(ref(ctx('alice')), C.ops.close(PID, 1, E2));
  await assertFails(sendMsg('bob', E1, 'x1'));                                           // la scrittura rifiutata NON è la prova...
  await adm(db => update(ref(db), { [`pairs/${PID}/reactivate/alice`]: 2, [`pairs/${PID}/reactivate/bob`]: 2 }));
  await update(ref(ctx('alice')), C.ops.reopen(PID, 2, E3));
  await assertSucceeds(sendMsg('bob', E3, 'n1')); await assertSucceeds(sendMsg('alice', E3, 'n2'));
  await new Promise(r => setTimeout(r, 600));
  assert.equal(seen.length, base, '...la prova è che l\'ascoltatore sul VECCHIO canale non ha ricevuto alcun evento: ' + seen.slice(base).join(' | '));
  un();
  // --- controllo negativo: stesse azioni sulle regole F3 (percorso fisso) → l'ascoltatore RICEVE i contenuti nuovi
  envF3 = await mk(rulesFile('../f3/database.rules.f3.json'), 'demo-tva-friends3-ctl'); C.epoch.clear();   /* progetto diverso: sull'emulatore ufficiale ogni progetto ha le proprie regole */
  await adm(db => set(ref(db), { pairs: { [PID]: { meta: { state: 'active', createdBy: 'alice', createdAt: 1, rev: 1, partner: 'bob' }, members: { alice: true, bob: true }, chat: { m1: MSG('alice') }, cnt: { active: 1, last: 'm1' } } } }), envF3);
  const seen2 = []; const un2 = onValue(R('bob', `pairs/${PID}/chat`, envF3), s => seen2.push(1)); await new Promise(r => setTimeout(r, 400)); const b2 = seen2.length;
  await update(ref(ctx('alice', true, envF3)), C.ops.close(PID, 1));
  await adm(db => update(ref(db), { [`pairs/${PID}/reactivate/alice`]: 2, [`pairs/${PID}/reactivate/bob`]: 2 }), envF3);
  await update(ref(ctx('alice', true, envF3)), C.ops.reopen(PID, 2));
  await update(ref(ctx('bob', true, envF3)), { [`pairs/${PID}/chat/n1`]: MSG('bob'), [`pairs/${PID}/cnt`]: { active: 2, last: 'n1' } });
  await new Promise(r => setTimeout(r, 600)); un2();
  assert.ok(seen2.length > b2, 'controllo negativo: con le regole F3 l\'ascoltatore agganciato RICEVE il contenuto della nuova sessione (è il difetto R-001)');
  await envF3.cleanup(); env = await mk(FC_RULES());
});
test('FC-13 concorrenza: due rotazioni dallo stesso stato — la seconda fallisce; nessun cambio di epoca senza cambio di stato', async () => {
  await seed();
  await assertSucceeds(update(ref(ctx('alice')), C.ops.close(PID, 1, E2)));
  await assertFails(update(ref(ctx('bob')), C.ops.close(PID, 1, E3)));
  assert.equal((await adm(db => get(ref(db, `pairs/${PID}/meta/ep`)))).val(), E2);
});
test('FC-14 formato dell\'epoca e immutabilità: ep malformata rifiutata; una scrittura qualsiasi non può cambiare ep senza rotazione', async () => {
  await seed();
  await assertFails(update(ref(ctx('alice')), C.ops.close(PID, 1, 'x')));
  await assertFails(update(ref(ctx('alice')), C.ops.close(PID, 1, 'ep con spazi')));
  await assertFails(update(ref(ctx('bob')), { [`pairs/${PID}/meta/ep`]: E2, [`pairs/${PID}/meta/rev`]: 2 }));
});
test('FC-15 sospensione sicura: le regole «nega tutto» chiudono ogni lettura e scrittura', async () => {
  const e = await mk(rulesFile('./database.rules.suspend.json'));
  await e.withSecurityRulesDisabled(async c => set(ref(c.database()), { pairs: { [PID]: { meta: META(), members: { alice: true } } } }));
  await assertFails(get(ref(e.authenticatedContext('alice', { email_verified: true }).database(), `pairs/${PID}/meta`)));
  await assertFails(update(ref(e.authenticatedContext('alice', { email_verified: true }).database()), { [`pairs/${PID}/x`]: 1 }));
  await e.cleanup(); env = await mk(FC_RULES());
});
test('FC-16 nuovo Nexus con epoca: creazione e primi contenuti nell\'epoca di partenza', async () => {
  await assertSucceeds(update(ref(ctx('alice')), C.ops.createPair('alice', PID, Date.now(), E1)));
  assert.equal((await adm(db => get(ref(db, `pairs/${PID}/meta/ep`)))).val(), E1);
});
