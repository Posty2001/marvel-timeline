// Test del nucleo Friends 3.0 F1: configurazione, token, visibilità, e flussi completi eseguiti con i COSTRUTTORI REALI di friends3/core.js
// contro le regole F1 sul simulatore (NON ufficiale; l'emulatore ufficiale lo esegue l'utente: firebase/friends3-kit/f1/RUN_F1.md).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import { initializeTestEnvironment, assertFails, assertSucceeds, ref, set, get, update } from '../firebase/friends3-kit/tests/sim-backend.mjs';
const C = createRequire(import.meta.url)('../friends3/core.js');
let ok = 0, ko = 0; const t = (n, c) => { if (c) ok++; else { ko++; console.log('FAIL', n); } };
const rnd = n => webcrypto.getRandomValues(new Uint8Array(n));
const GOOD = { apiKey: 'AIzaSyCkx2SiFTMWqx2jodm47dj5X9gBXi_eWTU', authDomain: C.TEST.authDomain, databaseURL: C.TEST.databaseURL, projectId: C.TEST.projectId, storageBucket: 'tva-friends-test.firebasestorage.app', messagingSenderId: '1036213079494', appId: '1:1036213079494:web:5f4a6c48286c43311136c7' };
const thr = f => { try { f(); return false; } catch (e) { return e.code === 'f3/config-non-test'; } };
// --- configurazione
t('cfg valida', C.assertTestConfig(GOOD) === true);
t('cfg produzione', thr(() => C.assertTestConfig({ ...GOOD, projectId: 'marvel-timeline-2d97d' })));
t('cfg prod in url', thr(() => C.assertTestConfig({ ...GOOD, databaseURL: 'https://marvel-timeline-2d97d-default-rtdb.firebaseio.com' })));
t('cfg analytics', thr(() => C.assertTestConfig({ ...GOOD, measurementId: 'G-1' })));
t('cfg vuota', thr(() => C.assertTestConfig(null)) && thr(() => C.assertTestConfig({})));
t('cfg regione', thr(() => C.assertTestConfig({ ...GOOD, databaseURL: 'https://tva-friends-test-default-rtdb.us-central1.firebasedatabase.app' })));
t('cfg campo extra', thr(() => C.assertTestConfig({ ...GOOD, foo: 1 })));
t('host', C.hostAllowed('tva-archives-test-1110.netlify.app') && C.hostAllowed('localhost') && !C.hostAllowed('marvel-timeline.netlify.app') && !C.hostAllowed(''));
// --- token
const tk = C.newToken(rnd); const p = C.parseToken(tk.text);
t('token formato', /^([0-9A-Z]{4}-){5}[0-9A-Z]{4}$/.test(tk.text));
t('token round-trip', p && p.pid === tk.pid && p.secret === tk.secret);
t('token tollerante', C.parseToken(tk.text.toLowerCase().replace(/-/g, ' ')).secret === tk.secret);
t('token corto', C.parseToken('ABCD-1234') === null && C.parseToken('') === null && C.parseToken(null) === null);
t('token unico', new Set(Array.from({ length: 500 }, () => C.newToken(rnd).text)).size === 500);
t('token pid regole', /^n[0-9a-z]{12}$/.test(tk.pid));
const h1 = await C.hashSecret(tk.secret, webcrypto.subtle), h2 = await C.hashSecret(tk.secret + 'x', webcrypto.subtle);
t('hash', /^[0-9a-f]{64}$/.test(h1) && h1 !== h2 && h1 === await C.hashSecret(tk.secret, webcrypto.subtle));
t('exp ≤ 24h', C.inviteExp(1e12) < 1e12 + C.DAY && C.inviteExp(1e12) > 1e12);
// --- visibilità
const SRC = { nome: 'Marta Vell', avatar: 'variante', tid: 'VAR-318204', motto: 'Ogni linea ha un’uscita.', rango: 'Archivista', livello: 32, origine: 'Terra-616 · New York', preferenze: 'Daredevil · Terra-616', titolo: 'Variante Prima', emblema: 'x12' };
t('nessun consenso → nessuna card', C.buildCard(SRC, null, 1) === null && C.buildCard(SRC, { minimal: false, fields: { motto: true } }, 1) === null);
let cd = C.buildCard(SRC, { minimal: true, fields: {} }, 1);
t('solo identità minima', cd && Object.keys(cd).sort().join() === 'av,n,rev');
cd = C.buildCard(SRC, { minimal: true, fields: { motto: true, livello: true, varid: true } }, 2);
t('campi consentiti', cd.mo && cd.lv === 32 && cd.rk === 'Archivista' && cd.tid === 'VAR-318204' && !cd.xp && !cd.or && cd.rev === 2);
t('campo ignoto ignorato', !('x' in C.buildCard(SRC, { minimal: true, fields: { x: true, motto: 'si' } }, 1)) && !C.buildCard(SRC, { minimal: true, fields: { motto: 'si' } }, 1).mo);
t('consenso senza minimale azzera', Object.keys(C.sanitizeConsent({ minimal: false, fields: { motto: true } }).fields).length === 0);
t('foto mai', !JSON.stringify(C.buildCard({ ...SRC, foto: 'data:image/png;base64,AAAA' }, { minimal: true, fields: Object.fromEntries(C.fieldIds().map(i => [i, true])) }, 1)).includes('data:'));
t('troncatura', C.buildCard({ ...SRC, nome: 'x'.repeat(50) }, { minimal: true, fields: {} }, 1).n.length === 20);
t('12 campi', C.FIELDS.length === 12 && new Set(C.fieldIds()).size === 12);
const fs = C.fieldStates(SRC, { minimal: true, fields: { motto: true, xp: true } }, { });
t('stati campi', fs.find(x => x.id === 'xp').state === 'nodata' && fs.find(x => x.id === 'xp').on === false && fs.find(x => x.id === 'motto').on && fs.find(x => x.id === 'sigilli').state === 'nodata');
t('stato private', C.fieldStates({ ...SRC, motto: '' }, null, {}).find(x => x.id === 'motto').state === 'private');
// --- errori / credenziali
t('errori', C.errText({ code: 'auth/email-already-in-use' }).includes('account') && C.errText({ code: 'PERMISSION_DENIED' }).includes('Nulla è stato modificato') && !C.errText({ code: 'zzz stack at x.js:1' }).includes('stack'));
t('credenziali', C.checkCreds('a@b.it', 'password1', true).ok && !C.checkCreds('a@b', 'password1', true).ok && !C.checkCreds('a@b.it', 'corta', true).ok && C.checkCreds('a@b.it', 'x', false).ok && !C.checkCreds('', '', false).ok);
// --- flussi completi con le regole F1 (simulatore)
const env = await initializeTestEnvironment({ projectId: 'demo-tva-friends3', database: { rules: readFileSync(new URL('../firebase/friends3-kit/f1/database.rules.f1.json', import.meta.url), 'utf8'), host: '127.0.0.1', port: 9000 } });
const db = (uid, v = true) => env.authenticatedContext(uid, { email_verified: v }).database();
const NOW = Date.now(), pid = tk.pid;
const A = db('alice'), B = db('bob');
await assertFails(update(ref(db('alice', false)), C.ops.createPair('alice', pid, NOW)));                      t('creazione richiede e-mail verificata', true);
await assertSucceeds(update(ref(A), C.ops.createPair('alice', pid, NOW)));
await assertSucceeds(update(ref(A), C.ops.linkUserPair('alice', pid, NOW)));
await assertFails(update(ref(B), C.ops.linkUserPair('alice', pid, NOW)));
await assertSucceeds(update(ref(A), C.ops.createInvite('alice', pid, h1, C.inviteExp(NOW))));
await assertFails(update(ref(A), C.ops.createInvite('alice', pid, 'k'.repeat(64), NOW + 2 * C.DAY)));        // oltre 24 h
await assertFails(get(ref(B, 'invites/' + h1)));                                                              // nessuna enumerazione
await assertSucceeds(update(ref(B), C.ops.join('bob', pid, h1, NOW)));
await assertFails(update(ref(db('carol')), C.ops.join('carol', pid, 'z'.repeat(64), NOW)));                   // hash sbagliato
await assertSucceeds(update(ref(db('carol')), C.ops.join('carol', pid, h1, NOW + 1)));                        // 2° richiedente: richiesta valida, ma…
let snapJoin = (await get(ref(A, `pairs/${pid}/join`))).val();
t('il creatore vede 2 richieste', Object.keys(snapJoin).length === 2);
let view = C.nexusView({ uid: 'alice', meta: (await get(ref(A, `pairs/${pid}/meta`))).val(), members: { alice: true }, join: snapJoin });
t('vista solo + richieste', view.kind === 'solo' && view.pending.length === 2 && view.iAmCreator);
await assertFails(update(ref(db('bob')), C.ops.confirm(pid, 'bob', h1)));                                     // solo il creatore conferma
await assertSucceeds(update(ref(A), C.ops.confirm(pid, 'bob', h1)));
await assertFails(update(ref(A), C.ops.confirm(pid, 'carol', h1)));                                           // invito già usato / terzo membro
await assertSucceeds(update(ref(B), C.ops.linkUserPair('bob', pid, NOW)));
await assertFails(get(ref(db('carol'), `pairs/${pid}/meta`)));
// card
const cardA = C.buildCard(SRC, { minimal: true, fields: { motto: true } }, 1);
await assertSucceeds(set(ref(A, `pairs/${pid}/card/alice`), cardA));
await assertFails(set(ref(B, `pairs/${pid}/card/alice`), cardA));
t('il partner legge la card', (await get(ref(B, `pairs/${pid}/card/alice`))).val().mo === SRC.motto);
// uscita / riattivazione
const meta = async () => (await get(ref(A, `pairs/${pid}/meta`))).val();
let m = await meta(); t('meta attiva', m.state === 'active' && m.partner === 'bob' && m.rev === 1);
await assertSucceeds(update(ref(B), C.ops.close(pid, m.rev)));
await assertFails(get(ref(A, `pairs/${pid}/card/bob`)));                                                      // revoca immediata
m = await meta(); t('chiuso rev 2', m.state === 'closed' && m.rev === 2);
const snapC = async uid => C.nexusView({ uid, meta: await meta(), members: (await get(ref(A, `pairs/${pid}/members`))).val(), reactivate: (await get(ref(A, `pairs/${pid}/reactivate`))).val(), block: (await get(ref(A, `pairs/${pid}/block`))).val() });
await assertFails(update(ref(A), C.ops.reopen(pid, m.rev)));                                                  // nessun consenso
await assertSucceeds(update(ref(A), C.ops.consent(pid, 'alice', m.rev)));
t('consenso singolo non basta', (await snapC('alice')).canReopen === false);
await assertFails(update(ref(A), C.ops.reopen(pid, m.rev)));
await assertSucceeds(update(ref(B), C.ops.consent(pid, 'bob', m.rev)));
t('doppio consenso', (await snapC('alice')).canReopen === true);
await assertSucceeds(update(ref(B), C.ops.withdraw(pid, 'bob')));                                             // revoca del consenso
t('consenso ritirato', (await snapC('alice')).canReopen === false);
await assertSucceeds(update(ref(B), C.ops.consent(pid, 'bob', m.rev)));
await assertSucceeds(update(ref(A), C.ops.reopen(pid, m.rev)));
m = await meta(); t('riattivato rev 3', m.state === 'active' && m.rev === 3);
t('consensi vecchi invalidi', (await (async () => { await assertSucceeds(update(ref(B), C.ops.close(pid, m.rev))); return snapC('alice'); })()).canReopen === false);
// blocco
m = await meta();
await assertSucceeds(update(ref(A), C.ops.consent(pid, 'alice', m.rev))); await assertSucceeds(update(ref(B), C.ops.consent(pid, 'bob', m.rev)));
await assertSucceeds(update(ref(A), C.ops.block(pid, 'alice')));
let vb = await snapC('alice'); t('blocco impedisce riattivazione', vb.blockedByMe && vb.canReopen === false);
await assertFails(update(ref(A), C.ops.reopen(pid, m.rev)));
t('vista del bloccato', (await snapC('bob')).blockedByPartner === true);
await assertFails(update(ref(B), C.ops.consent(pid, 'bob', m.rev)).then(() => update(ref(B), C.ops.unblock(pid, 'alice'))));   // non può sbloccare per l'altro
await assertSucceeds(update(ref(A), C.ops.unblock(pid, 'alice')));
await assertSucceeds(update(ref(A), C.ops.reopen(pid, m.rev)));
t('riattivato dopo sblocco', (await meta()).state === 'active');
await env.cleanup();
console.log(`f1_core_test: ${ok} ok, ${ko} falliti`); process.exit(ko ? 1 : 0);
