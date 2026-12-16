// R-001 lato client (core puro): percorsi per epoca, operazioni di rotazione, coda offline che NON passa mai a un'epoca successiva. Nessuna rete.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const req = createRequire(import.meta.url), C = req('../friends3/core.js'), CH = req('../friends3/chatcore.js');
let n = 0; const ok = (name, f) => { f(); n++; console.log('ok', name); };
const E1 = 'EPOCHaaa1', E2 = 'EPOCHbbb2', E3 = 'EPOCHccc3';
ok('newEp: formato valido, casuale, accettato dal registro', () => { const a = C.newEp(k => { const b = new Uint8Array(k); for (let i = 0; i < k; i++) b[i] = (i * 37 + 11) & 255; return b; }); assert.match(a, /^[A-Za-z0-9]{8,24}$/); const b = C.newEp(k => { const x = new Uint8Array(k); for (let i = 0; i < k; i++) x[i] = (i * 53 + 7) & 255; return x; }); assert.notEqual(a, b); });
ok('percorsi: senza epoca = percorso storico; con epoca = c/<ep>/; meta e members mai sotto l\'epoca', () => {
  C.epoch.clear(); assert.equal(C.path('p1', 'chat/m1'), 'pairs/p1/chat/m1');
  C.epoch.set('p1', E1); assert.equal(C.path('p1', 'chat/m1'), 'pairs/p1/c/' + E1 + '/chat/m1'); assert.equal(C.path('p1', 'meta/state'), 'pairs/p1/meta/state'); assert.equal(C.path('p1', 'members/alice'), 'pairs/p1/members/alice'); assert.equal(C.path('p1', 'block/alice'), 'pairs/p1/block/alice');
  C.epoch.set('p1', 'x'); assert.equal(C.path('p1', 'chat/m1'), 'pairs/p1/chat/m1', 'epoca malformata ignorata'); C.epoch.clear(); });
ok('revoca e riattivazione scrivono SEMPRE una nuova epoca e la nuova revisione', () => {
  const c = C.ops.close('p1', 1, E2), r = C.ops.reopen('p1', 2, E3);   /* il secondo argomento è la revisione CORRENTE: l'operazione scrive rev+1 */
  assert.equal(c['pairs/p1/meta/ep'], E2); assert.equal(c['pairs/p1/meta/state'], 'closed'); assert.equal(c['pairs/p1/meta/rev'], 2);
  assert.equal(r['pairs/p1/meta/ep'], E3); assert.equal(r['pairs/p1/meta/state'], 'active'); assert.equal(r['pairs/p1/meta/rev'], 3); });
ok('primo blocco: ruota l\'epoca nella STESSA scrittura; senza rotazione (già bloccato) non tocca ep', () => {
  const b = C.ops.block('p1', 'bob', { ep: E2, rev: 1 }); assert.equal(b['pairs/p1/meta/ep'], E2); assert.equal(b['pairs/p1/meta/rev'], 2); assert.equal(b['pairs/p1/block/bob'], true);
  const b2 = C.ops.block('p1', 'alice'); assert.equal('pairs/p1/meta/ep' in b2, false); assert.equal(b2['pairs/p1/block/alice'], true); });
ok('nuovo Nexus: nasce con un\'epoca', () => { const o = C.ops.createPair('alice', 'p1', 1000, E1); assert.equal(o['pairs/p1/meta'].ep, E1); });
ok('coda: un elemento scritto nell\'epoca E1 viene SCARTATO (fallito: epoca) quando l\'epoca corrente è E2 — mai inviato, mai ripristinato', () => {
  const q = CH.qNew(); CH.qAdd(q, { mid: 'aaaaaaaa1', pid: 'p1', uid: 'alice', ep: E1, t: 'ciao', at: 1 }); CH.qAdd(q, { mid: 'aaaaaaaa2', pid: 'p1', uid: 'alice', ep: E1, t: 'due', at: 2 });
  assert.equal(CH.qExpire(q, 'p1', 'alice', E1), 0, 'stessa epoca: nulla da scartare');
  assert.equal(CH.qExpire(q, 'p1', 'alice', E2), 2);
  assert.ok(q.items.every(x => x.st === 'fallito' && x.err === 'epoca'));
  assert.equal(CH.qDue(q, 9e12, 'alice', 'p1'), null, 'nessun elemento inviabile');
  assert.equal(CH.qExpire(q, 'p1', 'alice', E3), 0, 'già falliti: non si toccano né si riattivano'); });
ok('coda: la persistenza non fa risorgere gli elementi scartati e conserva l\'epoca', () => {
  const q = CH.qNew(); CH.qAdd(q, { mid: 'bbbbbbbb1', pid: 'p1', uid: 'alice', ep: E1, t: 'x', at: 1 }); CH.qExpire(q, 'p1', 'alice', E2);
  const s = CH.qSane(JSON.parse(JSON.stringify(q))); assert.equal(s.items[0].st, 'fallito'); assert.equal(s.items[0].ep, E1);
  const q2 = CH.qNew(); CH.qAdd(q2, { mid: 'bbbbbbbb2', pid: 'p1', uid: 'alice', ep: E2, t: 'y', at: 1 }); assert.equal(CH.qSane(q2).items[0].ep, E2); });
ok('coda: elemento di un client senza epoca (precedente) con Nexus dotato di epoca = scartato (prudenza); altro legame/account non toccati', () => {
  const q = CH.qNew(); CH.qAdd(q, { mid: 'cccccccc1', pid: 'p1', uid: 'alice', t: 'vecchio', at: 1 }); CH.qAdd(q, { mid: 'cccccccc2', pid: 'p2', uid: 'alice', ep: E1, t: 'altro', at: 2 }); CH.qAdd(q, { mid: 'cccccccc3', pid: 'p1', uid: 'bob', ep: E1, t: 'bob', at: 3 });
  assert.equal(CH.qExpire(q, 'p1', 'alice', E1), 1); assert.equal(q.items.filter(x => x.st === 'coda').length, 2); });
console.log('r001_client_test: ' + n + ' gruppi superati');
