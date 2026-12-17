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
const C = req(fileURLToPath(new URL('./lib/core.cjs', import.meta.url))), CH = req(fileURLToPath(new URL('./lib/chatcore.cjs', import.meta.url)));
const rulesFile = n => readFileSync(new URL(n, import.meta.url), 'utf8');
const PID = 'p1', E1 = 'EPOCHaaa1', E2 = 'EPOCHbbb2', E3 = 'EPOCHccc3';
let env, envF3;
const mk = async (rules, projectId = 'demo-tva-friends3') => initializeTestEnvironment({ projectId, database: { rules, host: '127.0.0.1', port: 9000 } });
const ctx = (uid, v = true, e = env) => e.authenticatedContext(uid, { email_verified: v }).database();
const adm = async (fn, e = env) => { let out; await e.withSecurityRulesDisabled(async c => { out = await fn(c.database()); }); return out; };
const R = (uid, p, e = env) => ref(ctx(uid, true, e), p);
const META = (o = {}) => ({ state: 'active', createdBy: 'alice', createdAt: 1, rev: 1, partner: 'bob', ep: E1, ...o });
const seed = async (extra = {}, meta = {}, e = env) => adm(db => set(ref(db), { pairs: { [PID]: { meta: META(meta), members: { alice: true, bob: true }, eps: { [META(meta).ep]: true }, ...extra } }, userPairs: { alice: { [PID]: 1 }, bob: { [PID]: 1 } } }), e);
const msg = (id, uid, t = 'ciao') => CH.ops.send ? null : null;
const exists = async path => (await adm(db => get(ref(db, path)))).exists();
const FC_RULES = () => rulesFile('./database.rules.fc.json');
before(async () => { env = await mk(FC_RULES()); });   /* il simulatore ammette un solo ambiente alla volta: l'ambiente F3 del controllo negativo si crea dentro FC-12 */
/* Se initializeTestEnvironment fallisce (es. regole rifiutate dal compilatore ufficiale) `env` resta undefined: nessun errore secondario, resta visibile solo la causa vera. */
after(async () => { if (env && typeof env.cleanup === 'function') await env.cleanup(); });
beforeEach(async () => { if (!env) throw new Error('ambiente di test non inizializzato: initializeTestEnvironment è fallito (vedi l\'errore del passo before: di norma le regole sono state rifiutate dal compilatore)'); await env.clearDatabase(); C.epoch.clear(); });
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
// PROVA DECISIVA (FC-A02): ascoltatori mantenuti agganciati, con conferme OSSERVABILI e timeout espliciti. Si distinguono: evento iniziale, dati ricevuti, errore di autorizzazione, cancellazione dell'ascoltatore, timeout.
// L'ASSENZA di eventi non è osservabile direttamente: è provata (a) mostrando che nello stesso istante un ascoltatore AUTORIZZATO sul nuovo canale ha ricevuto il contenuto nuovo (la pubblicazione è avvenuta ed è propagata),
// (b) con una finestra di quiete esplicita (QUIET_MS) successiva a quella conferma, (c) con i controlli positivo (nuovo canale) e negativo (regole F3, misurate sull'emulatore senza presumere l'esito).
// Una scrittura rifiutata NON è prova sufficiente e non viene usata come tale.
const T_EVT = 8000, QUIET_MS = 1500;
const watch = (db, path, label) => { const w = { label, init: false, events: [], errors: [], cancelled: false, vals: [] };
  w.un = onValue(ref(db, path), s => { const v = s.val(); if (!w.init) { w.init = true; w.initial = v; } else { w.events.push(Date.now()); w.vals.push(v); } }, e => w.errors.push(String(e && e.code || e)));
  w.stop = () => { if (!w.cancelled) { w.cancelled = true; w.un(); } }; return w; };
const until = async (cond, ms, what) => { const t0 = Date.now(); while (!cond()) { if (Date.now() - t0 > ms) return { timeout: true, what }; await new Promise(r => setTimeout(r, 25)); } return { timeout: false }; };
const quiet = ms => new Promise(r => setTimeout(r, ms));
const has = (w, id) => w.vals.some(v => v && Object.prototype.hasOwnProperty.call(v, id));
test('FC-12 PROVA UFFICIALE: revoca→riattivazione con ascoltatore mantenuto sul vecchio canale', async () => {
  await seed({ c: { [E1]: { chat: { m1: MSG('alice') }, cnt: { active: 1, last: 'm1' } } } });
  const old = watch(ctx('bob'), `pairs/${PID}/c/${E1}/chat`, 'vecchio canale E1');
  let r = await until(() => old.init, T_EVT, 'evento iniziale vecchio'); assert.ok(!r.timeout, 'EVENTO INIZIALE non ricevuto entro ' + T_EVT + ' ms'); assert.ok(old.initial && old.initial.m1, 'dati iniziali del vecchio canale ricevuti'); assert.deepEqual(old.errors, [], 'nessun errore di autorizzazione all\'aggancio');
  await rot('alice', 'closed', 1, E2);
  await assertFails(sendMsg('bob', E1, 'x1'));                                           // (non è la prova: serve solo a escludere la scrittura sul vecchio canale)
  await reactiv(2); await rot('alice', 'active', 2, E3);
  assert.equal((await adm(db => get(ref(db, `pairs/${PID}/meta/ep`)))).val(), E3);
  const nuovo = watch(ctx('bob'), `pairs/${PID}/c/${E3}/chat`, 'nuovo canale E3');          // controllo POSITIVO: ascoltatore autorizzato sul nuovo canale
  r = await until(() => nuovo.init, T_EVT, 'evento iniziale nuovo'); assert.ok(!r.timeout, 'EVENTO INIZIALE del nuovo canale non ricevuto'); assert.deepEqual(nuovo.errors, [], 'nuovo canale: nessun errore di autorizzazione');
  await assertSucceeds(sendMsg('alice', E3, 'n1')); await assertSucceeds(sendMsg('bob', E3, 'n2'));
  r = await until(() => has(nuovo, 'n1') && has(nuovo, 'n2'), T_EVT, 'dati nuovi ricevuti'); assert.ok(!r.timeout, 'DATI NUOVI non ricevuti dall\'ascoltatore autorizzato del nuovo canale (timeout ' + T_EVT + ' ms): la pubblicazione non è provata');
  await quiet(QUIET_MS);                                                                   // finestra di quiete esplicita DOPO la conferma di propagazione
  assert.equal(old.events.length, 0, 'il VECCHIO canale non deve ricevere alcun evento; ricevuti: ' + JSON.stringify(old.vals));
  assert.ok(!has(old, 'n1') && !has(old, 'n2'), 'nessun contenuto del nuovo canale visibile sul vecchio');
  // cancellazione dell'ascoltatore: dopo stop() il nuovo canale non lo raggiunge più
  const nPrima = nuovo.events.length; nuovo.stop(); await assertSucceeds(sendMsg('alice', E3, 'n3')); await quiet(400); assert.equal(nuovo.events.length, nPrima, 'ascoltatore cancellato: nessun evento dopo stop()');
  old.stop(); });
test('FC-12b PROVA: rotazione al PRIMO BLOCCO e tentativo di riuso dell\'epoca precedente', async () => {
  await seed({ c: { [E1]: { chat: { m1: MSG('alice') }, cnt: { active: 1, last: 'm1' } } } });
  const old = watch(ctx('bob'), `pairs/${PID}/c/${E1}/chat`, 'E1'); let r = await until(() => old.init, T_EVT, 'iniziale'); assert.ok(!r.timeout, 'evento iniziale E1');
  await assertSucceeds(update(ref(ctx('alice')), C.ops.block(PID, 'alice', { ep: E2, rev: 1 })));           // primo blocco: rotazione atomica
  assert.equal((await adm(db => get(ref(db, `pairs/${PID}/meta/ep`)))).val(), E2);
  await adm(db => update(ref(db), { [`pairs/${PID}/block/alice`]: null }));                                  // sblocco (amministrativo): il Nexus torna operativo
  await assertFails(update(ref(ctx('alice')), { [`pairs/${PID}/meta/ep`]: E1, [`pairs/${PID}/meta/state`]: 'closed', [`pairs/${PID}/meta/rev`]: 3, [`pairs/${PID}/eps/${E1}`]: true }));   // tentativo di tornare a E1
  const cur = watch(ctx('bob'), `pairs/${PID}/c/${E2}/chat`, 'E2'); r = await until(() => cur.init, T_EVT, 'iniziale E2'); assert.ok(!r.timeout, 'evento iniziale E2');
  await assertSucceeds(sendMsg('alice', E2, 'k1')); r = await until(() => has(cur, 'k1'), T_EVT, 'k1 su E2'); assert.ok(!r.timeout, 'k1 non ricevuto dal canale corrente');
  await quiet(QUIET_MS); assert.equal(old.events.length, 0, 'vecchio canale E1 senza eventi dopo il primo blocco'); assert.deepEqual(old.errors.filter(e => !/permission|PERMISSION/.test(e)), [], 'solo errori di autorizzazione ammessi');
  old.stop(); cur.stop(); });
test('FC-12c CONTROLLO NEGATIVO MISURATO sulle regole F3 (nessun esito presunto): lo stesso scenario con percorso fisso', async () => {
  await env.cleanup(); envF3 = await mk(rulesFile('../f3/database.rules.f3.json'), 'demo-tva-friends3-ctl'); C.epoch.clear();
  await adm(db => set(ref(db), { pairs: { [PID]: { meta: { state: 'active', createdBy: 'alice', createdAt: 1, rev: 1, partner: 'bob' }, members: { alice: true, bob: true }, chat: { m1: MSG('alice') }, cnt: { active: 1, last: 'm1' } } } }), envF3);
  const w = watch(ctx('bob', true, envF3), `pairs/${PID}/chat`, 'F3 percorso fisso'); let r = await until(() => w.init, T_EVT, 'iniziale F3'); assert.ok(!r.timeout, 'evento iniziale (F3)');
  await update(ref(ctx('alice', true, envF3)), C.ops.close(PID, 1));
  await adm(db => update(ref(db), { [`pairs/${PID}/reactivate/alice`]: 2, [`pairs/${PID}/reactivate/bob`]: 2 }), envF3);
  await update(ref(ctx('alice', true, envF3)), C.ops.reopen(PID, 2));
  await update(ref(ctx('bob', true, envF3)), { [`pairs/${PID}/chat/n1`]: MSG('bob'), [`pairs/${PID}/cnt`]: { active: 2, last: 'n1' } });
  r = await until(() => has(w, 'n1') || w.errors.length > 0, 3000, 'esito misurato');
  const leak = has(w, 'n1'); console.log('  [controllo F3 misurato] ascoltatore agganciato prima della revoca riceve il contenuto della nuova sessione:', leak, '| errori:', JSON.stringify(w.errors));
  assert.ok(leak, 'IL CONTROLLO NON È DISCRIMINANTE: con le regole F3 il difetto R-001 non si è manifestato in questo ambiente, quindi FC-12/FC-12b non provano nulla qui');
  w.stop(); await envF3.cleanup(); env = await mk(FC_RULES()); });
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

// ---- FC-A01: unicità permanente delle epoche (registro immutabile pairs/$pid/eps) ----
const rot = (uid, state, rev, ep) => update(ref(ctx(uid)), state === 'closed' ? C.ops.close(PID, rev, ep) : C.ops.reopen(PID, rev, ep));
const reactiv = (rev) => adm(db => update(ref(db), { [`pairs/${PID}/reactivate/alice`]: rev, [`pairs/${PID}/reactivate/bob`]: rev }));
test('FC-17 E1→E2→E1: il ritorno a un\'epoca già usata è rifiutato dal server', async () => {
  await seed(); await assertSucceeds(rot('alice', 'closed', 1, E2)); await reactiv(2);
  await assertFails(rot('alice', 'active', 2, E1));
  assert.equal((await adm(db => get(ref(db, `pairs/${PID}/meta/ep`)))).val(), E2);
  await assertSucceeds(rot('alice', 'active', 2, E3)); });
test('FC-18 E1→E2→E3→E1 e riuso di E2: rifiutati; epoche prive di contenuti comprese', async () => {
  await seed(); await assertSucceeds(rot('alice', 'closed', 1, E2)); await reactiv(2); await assertSucceeds(rot('alice', 'active', 2, E3));
  await assertSucceeds(rot('bob', 'closed', 3, 'EPOCHddd4'));       // nessun contenuto scritto in E2/E3: restano comunque irriutilizzabili
  await reactiv(4);
  await assertFails(rot('alice', 'active', 4, E1)); await assertFails(rot('alice', 'active', 4, E2)); await assertFails(rot('alice', 'active', 4, E3));
  await assertSucceeds(rot('alice', 'active', 4, 'EPOCHeee5')); });
test('FC-19 registro: non si cancella, non si sovrascrive, non si precompila, non si falsifica', async () => {
  await seed(); await assertSucceeds(rot('alice', 'closed', 1, E2));
  const W = (uid, p, v) => update(ref(ctx(uid)), { [`pairs/${PID}/eps/${p}`]: v });
  await assertFails(W('alice', E1, null)); await assertFails(W('bob', E2, null)); await assertFails(W('alice', E1, false)); await assertFails(W('alice', E2, true));   // sovrascrittura anche con lo stesso valore
  await assertFails(W('alice', E3, true));                                               // pre-registrazione di un\'epoca futura (non coincide con meta/ep)
  await assertFails(update(ref(ctx('carol')), { [`pairs/${PID}/eps/EPOCHzzz9`]: true, [`pairs/${PID}/meta/ep`]: 'EPOCHzzz9' }));   // non membro
  await assertFails(update(ref(ctx('alice')), { [`pairs/${PID}/eps`]: null }));
  await assertFails(get(R('alice', `pairs/${PID}/eps`)));                                  // il registro non è leggibile dai client
  for (const e of [E1, E2]) assert.equal(await exists(`pairs/${PID}/eps/${e}`), true); });
test('FC-20 rotazione senza registrazione dell\'epoca nella stessa scrittura: rifiutata (client alterato)', async () => {
  await seed();
  await assertFails(update(ref(ctx('alice')), { [`pairs/${PID}/meta/state`]: 'closed', [`pairs/${PID}/meta/rev`]: 2, [`pairs/${PID}/meta/ep`]: E2 }));   // eps/E2 mancante
  await assertFails(update(ref(ctx('alice')), { [`pairs/${PID}/meta/state`]: 'closed', [`pairs/${PID}/meta/rev`]: 2, [`pairs/${PID}/meta/ep`]: E2, [`pairs/${PID}/eps/${E2}`]: false })); });
test('FC-21 concorrenza: due client ruotano verso la STESSA epoca o verso epoche diverse — solo una scrittura vince, mai un ritorno indietro', async () => {
  await seed();
  const a = rot('alice', 'closed', 1, E2).then(() => 'ok', () => 'no'), b = rot('bob', 'closed', 1, E2).then(() => 'ok', () => 'no');
  const r = await Promise.all([a, b]); assert.equal(r.filter(x => x === 'ok').length, 1, 'esattamente una vince: ' + r);
  assert.equal((await adm(db => get(ref(db, `pairs/${PID}/meta/ep`)))).val(), E2);
  await assertFails(rot('bob', 'closed', 1, E3)); });
test('FC-22 Nexus legacy: prima rotazione registra l\'epoca; dopo, nessun ritorno; la nuova creazione registra l\'epoca iniziale', async () => {
  await adm(db => set(ref(db), { pairs: { [PID]: { meta: { state: 'active', createdBy: 'alice', createdAt: 1, rev: 1, partner: 'bob' }, members: { alice: true, bob: true } } } }));
  await assertSucceeds(rot('alice', 'closed', 1, E1)); await reactiv(2); await assertFails(rot('alice', 'active', 2, E1)); await assertSucceeds(rot('alice', 'active', 2, E2));
  await env.clearDatabase();
  await adm(db => set(ref(db, 'pairs/p9'), { meta: { state: 'active', createdBy: 'alice', createdAt: 1, rev: 1, partner: 'bob', ep: E1 }, members: { alice: true, bob: true } }));   // simulato: nessun eps
  await assertFails(update(ref(ctx('alice')), { 'pairs/p8/meta': { state: 'active', createdBy: 'alice', createdAt: 1, rev: 1, ep: E1 }, 'pairs/p8/members/alice': true }));   // senza eps/E1
  await assertSucceeds(update(ref(ctx('alice')), C.ops.createPair('alice', 'p7', 1000, E1)));
  assert.equal(await exists('pairs/p7/eps/' + E1), true); });
test('FC-23 primo blocco: la rotazione imposta richiede epoca nuova e registrata; un\'epoca già usata è rifiutata', async () => {
  await seed({}, { state: 'closed', rev: 2, ep: E2 }); await adm(db => set(ref(db, `pairs/${PID}/eps/${E1}`), true));
  await assertFails(update(ref(ctx('bob')), C.ops.block(PID, 'bob', { ep: E1, rev: 2 })));
  await assertSucceeds(update(ref(ctx('bob')), C.ops.block(PID, 'bob', { ep: E3, rev: 2 }))); });
test('FC-24 Nexus creato con epoca → annullamento (F2-01) riuscito; il registro eps resta e l\'epoca non è riutilizzabile', async () => {
  await assertSucceeds(update(ref(ctx('alice')), C.ops.createPair('alice', 'p9', 1000, E1)));
  await assertSucceeds(update(ref(ctx('alice')), C.ops.cancelPair('alice', 'p9', {})));                  // il creatore senza partner può annullare anche con eps presente
  assert.equal((await adm(db => get(ref(db, 'pairs/p9/meta')))).exists(), false, 'meta rimossa');
  assert.equal((await adm(db => get(ref(db, 'pairs/p9/eps/' + E1)))).val(), true, 'il registro delle epoche resta (immutabile: mai riutilizzabile)');
  await assertFails(update(ref(ctx('alice')), C.ops.createPair('alice', 'p9', 2000, E1)));                // stesso pid ed epoca già registrata: rifiutato
  await assertSucceeds(update(ref(ctx('alice')), C.ops.createPair('alice', 'p10', 2000, E2))); });
