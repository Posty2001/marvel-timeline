// Controlli della PROVA R-001 (c2.2). Processo e ambienti SEPARATI dalla suite principale (fc.rules.test.mjs): un fallimento qui non può compromettere i 26 test di regole, e viceversa.
//  FC-12c  OSSERVAZIONE sulle regole F3 (scenario a percorso fisso): si REGISTRA ciò che accade davvero, senza presumere l'esito. Non asserisce che il difetto si manifesti.
//          Esito possibile: «divulgazione» (l'ascoltatore riceve il contenuto nuovo) | «cancellato» (l'ascoltatore riceve PERMISSION_DENIED) | «silenzio» (né dati né errori).
//          In nessun caso R-001 è dichiarata chiusa da questo test: serve la prova sul client reale con due account.
//  FC-12d  CONTROLLO POSITIVO INDIPENDENTE: con regole VOLUTAMENTE divulganti (solo per il test, mai pubblicate) lo stesso rilevatore (`watch`) DEVE ricevere il contenuto nuovo: dimostra che
//          il rilevatore è capace di vedere una divulgazione. Senza questo, «nessun evento» in FC-12/FC-12b non sarebbe interpretabile.
//  FC-12e  CONTROLLO NEGATIVO DEL RILEVATORE: con le regole fc e nessuna scrittura sul canale osservato, il rilevatore non riceve eventi (nessun falso positivo).
//  FC-12f  CANARINO DI ISOLAMENTO: gira DOPO i precedenti con un ambiente nuovo e deve passare anche se FC-12c è stato fatto fallire volontariamente (FC_INJECT_FAIL=12c).
import { test, afterEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { assertFails, assertSucceeds, ref, set, get, update, BACKEND } from './backend.mjs';
import { watch, until, quiet, has, T_EVT, QUIET_MS, withEnv, cleanupAll, stopAllWatchers } from './probe.mjs';
const req = createRequire(import.meta.url);
const C = req(fileURLToPath(new URL('./lib/core.cjs', import.meta.url))), CH = req(fileURLToPath(new URL('./lib/chatcore.cjs', import.meta.url)));
const rulesFile = n => readFileSync(new URL(n, import.meta.url), 'utf8');
const PID = 'p1';
const MSG = (uid, ts = Date.now()) => ({ from: uid, t: 'ciao', ts });
const ctx = (e, uid, v = true) => e.authenticatedContext(uid, { email_verified: v }).database();
const adm = async (e, fn) => { let out; await e.withSecurityRulesDisabled(async c => { out = await fn(c.database()); }); return out; };
afterEach(() => { stopAllWatchers(); });
after(async () => { await cleanupAll(); });
const outFile = new URL('./OSSERVAZIONE_FC12C.json', import.meta.url);

test('FC-12c OSSERVAZIONE (non asserzione) sulle regole F3: ascoltatore agganciato prima della revoca, nuova sessione dopo la riattivazione', async () => {
  await withEnv(rulesFile('../f3/database.rules.f3.json'), 'demo-tva-friends3-ctl', async e => {
    if (process.env.FC_INJECT_FAIL === '12c') throw new Error('FALLIMENTO VOLONTARIO (FC_INJECT_FAIL=12c): FC-12d, FC-12e e FC-12f devono comunque passare');
    C.epoch.clear();
    await adm(e, db => set(ref(db), { pairs: { [PID]: { meta: { state: 'active', createdBy: 'alice', createdAt: 1, rev: 1, partner: 'bob' }, members: { alice: true, bob: true }, chat: { m1: MSG('alice') }, cnt: { active: 1, last: 'm1' } } } }));
    const w = watch(ctx(e, 'bob'), `pairs/${PID}/chat`, 'F3 percorso fisso'); let r = await until(() => w.init, T_EVT, 'iniziale F3'); assert.ok(!r.timeout, 'precondizione: evento iniziale non ricevuto (F3)');
    await update(ref(ctx(e, 'alice')), C.ops.close(PID, 1));
    await adm(e, db => update(ref(db), { [`pairs/${PID}/reactivate/alice`]: 2, [`pairs/${PID}/reactivate/bob`]: 2 }));
    await update(ref(ctx(e, 'alice')), C.ops.reopen(PID, 2));
    await update(ref(ctx(e, 'bob')), { [`pairs/${PID}/chat/n1`]: MSG('bob'), [`pairs/${PID}/cnt`]: { active: 2, last: 'n1' } });
    r = await until(() => has(w, 'n1') || w.errors.length > 0, 3000, 'esito misurato');
    const leak = has(w, 'n1'), denied = w.errors.some(x => /PERMISSION_DENIED|permission/i.test(x));
    const esito = leak ? 'divulgazione' : denied ? 'cancellato-PERMISSION_DENIED' : 'silenzio-nessun-evento';
    const obs = { test: 'FC-12c', backend: BACKEND, regole: 'F3 (percorso fisso)', esito, ricevutoContenutoNuovo: leak, errori: w.errors, eventiRicevuti: w.events.length, timeoutAttesa: r.timeout, nota: 'Osservazione, non prova di chiusura di R-001.' };
    console.log('  [FC-12c OSSERVATO] ' + JSON.stringify(obs)); try { writeFileSync(outFile, JSON.stringify(obs, null, 1)); } catch (x) { /* ambiente in sola lettura: resta il log */ }
    assert.ok(['divulgazione', 'cancellato-PERMISSION_DENIED', 'silenzio-nessun-evento'].includes(esito));
  });
});
test('FC-12d CONTROLLO POSITIVO INDIPENDENTE: con regole volutamente divulganti il rilevatore riceve la divulgazione', async () => {
  const LEAKY = JSON.stringify({ rules: { pairs: { $pid: { chat: { '.read': 'auth != null', '.write': 'auth != null' } } } } });   // SOLO per il test: mai pubblicate
  await withEnv(LEAKY, 'demo-tva-friends3-pos', async e => {
    await adm(e, db => set(ref(db, `pairs/${PID}/chat/m1`), MSG('alice')));
    const w = watch(ctx(e, 'mallory'), `pairs/${PID}/chat`, 'rilevatore (regole divulganti)'); let r = await until(() => w.init, T_EVT, 'iniziale'); assert.ok(!r.timeout, 'evento iniziale non ricevuto');
    await adm(e, db => set(ref(db, `pairs/${PID}/chat/n1`), MSG('bob')));
    r = await until(() => has(w, 'n1'), T_EVT, 'divulgazione'); assert.ok(!r.timeout, 'IL RILEVATORE NON È CAPACE di vedere una divulgazione: FC-12/FC-12b non sarebbero interpretabili');
    assert.ok(has(w, 'n1'));
  });
});
test('FC-12e CONTROLLO NEGATIVO DEL RILEVATORE: con le regole fc e nessuna scrittura sul canale osservato non arriva alcun evento', async () => {
  await withEnv(rulesFile('./database.rules.fc.json'), 'demo-tva-friends3-neg', async e => {
    const E1 = 'EPOCHaaa1';
    await adm(e, db => set(ref(db), { pairs: { [PID]: { meta: { state: 'active', createdBy: 'alice', createdAt: 1, rev: 1, partner: 'bob', ep: E1 }, members: { alice: true, bob: true }, eps: { [E1]: true }, c: { [E1]: { chat: { m1: MSG('alice') }, cnt: { active: 1, last: 'm1' } } } } } }));
    const w = watch(ctx(e, 'bob'), `pairs/${PID}/c/${E1}/chat`, 'canale corrente, nessuna scrittura'); const r = await until(() => w.init, T_EVT, 'iniziale'); assert.ok(!r.timeout, 'evento iniziale non ricevuto');
    await quiet(QUIET_MS); assert.equal(w.events.length, 0, 'falso positivo del rilevatore: eventi senza alcuna scrittura'); assert.deepEqual(w.errors, []);
  });
});
test('FC-12f CANARINO DI ISOLAMENTO: un ambiente nuovo funziona dopo i test precedenti (anche dopo un fallimento di FC-12c)', async () => {
  await withEnv(rulesFile('./database.rules.fc.json'), 'demo-tva-friends3-canary', async e => {
    await assertSucceeds(update(ref(ctx(e, 'alice')), C.ops.createPair('alice', 'p5', 1000, 'EPOCHaaa1')));
    await assertFails(get(ref(ctx(e, 'carol'), 'pairs/p5/c')));
  });
});
