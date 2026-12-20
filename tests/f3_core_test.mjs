// Test del nucleo puro F3 (friends3/actcore.js + operazioni di annullamento in core.js). Esecuzione: node tests/f3_core_test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url); const A = req('../friends3/actcore.js'), C = req('../friends3/core.js');
let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok', name); };
const DAY = 86400000, NOW = 1.8e12;

t('F2-01 cancelPair: una sola mappa atomica, null su Nexus/membro/indice/richieste, revoca invito solo se noto', () => {
  const m = C.ops.cancelPair('u1', 'pX', { joins: ['u2', 'u3'], card: true, h: 'H' });
  assert.deepEqual(Object.keys(m).sort(), ['invites/H/revoked', 'pairs/pX/card/u1', 'pairs/pX/join/u2', 'pairs/pX/join/u3', 'pairs/pX/members/u1', 'pairs/pX/meta', 'userPairs/u1/pX'].sort());
  assert.equal(m['pairs/pX/meta'], null); assert.equal(m['invites/H/revoked'], true);
  assert.deepEqual(Object.keys(C.ops.cancelPair('u1', 'pX')).sort(), ['pairs/pX/members/u1', 'pairs/pX/meta', 'userPairs/u1/pX']);
  assert.deepEqual(C.ops.dropJoin('pX', 'u2'), { 'pairs/pX/join/u2': null });
});
t('nexusView: un Nexus senza partner è «solo» e mostra le richieste; mai «none» finché meta esiste', () => {
  const v = C.nexusView({ uid: 'a', meta: { state: 'active', createdBy: 'a', createdAt: 1, rev: 1 }, join: { b: { h: 'x', ts: 5 } } });
  assert.equal(v.kind, 'solo'); assert.equal(v.pending.length, 1); assert.equal(C.nexusView({ uid: 'a', meta: null }).kind, 'none');
});
t('Match: solo i film in cui ENTRAMBI hanno «Sì»; Forse/Non ora non producono match', () => {
  const mine = { '001': { v: 's', ts: NOW - 70 * DAY }, '002': { v: 'f', ts: NOW }, '003': { v: 's', ts: NOW } }, theirs = { '001': { v: 's', ts: NOW - 65 * DAY }, '002': { v: 's', ts: NOW }, '004': { v: 's', ts: NOW } };
  const m = A.matches(mine, theirs, [], NOW); assert.deepEqual(m.map(x => x.fid), ['001']); assert.equal(m[0].remind, true);
});
t('Match: promemoria a 60 giorni senza serata; con serata collegata nessun promemoria; ripetibile dopo altri 60 giorni; nessuna scadenza', () => {
  const mine = { '001': { v: 's', ts: NOW - 61 * DAY }, '002': { v: 's', ts: NOW - 10 * DAY } }, theirs = { '001': { v: 's', ts: NOW - 61 * DAY }, '002': { v: 's', ts: NOW - 10 * DAY } };
  let m = A.matches(mine, theirs, [], NOW); assert.deepEqual(m.filter(x => x.remind).map(x => x.fid), ['001']);
  m = A.matches(mine, theirs, [{ fid: '001', st: 'p' }], NOW); assert.equal(m.find(x => x.fid === '001').remind, false);
  m = A.matches(mine, theirs, [{ fid: '001', st: 'x' }], NOW); assert.equal(m.find(x => x.fid === '001').remind, true);
  assert.equal(A.dueReminders(m, { '001': NOW - 5 * DAY }, NOW).length, 0); assert.equal(A.dueReminders(m, { '001': NOW - 61 * DAY }, NOW).length, 1);
  assert.equal(m.length, 2);
});
t('Serate: confermata solo se ENTRAMBI hanno accettato la data attuale; la controproposta azzera di fatto l\'accordo', () => {
  const e = { id: 'e1', t: 'X', d: NOW + DAY, st: 'p', by: 'a', ok: { a: NOW + DAY } };
  assert.equal(A.evView(e, 'a', 'b', NOW).st, 'p'); assert.equal(A.evView(e, 'b', 'a', NOW).canAccept, true);
  e.ok.b = NOW + DAY; assert.equal(A.evView(e, 'a', 'b', NOW).st, 'c');
  e.d += 3600000; e.ok.a = e.d; assert.equal(A.evView(e, 'a', 'b', NOW).st, 'p');           // b aveva accettato la vecchia data
  e.st = 'x'; assert.equal(A.evView(e, 'a', 'b', NOW).st, 'x');
  const due = A.evDue([{ st: 'c', d: NOW + 3600000 }, { st: 'c', d: NOW + 3 * DAY }, { st: 'p', d: NOW + 3600000 }], NOW); assert.equal(due.length, 1);
});
t('Serate: .ics ben formato, caratteri speciali protetti', () => { const x = A.evIcs({ t: 'A, B; C', d: Date.UTC(2027, 0, 5, 20), ts: Date.UTC(2027, 0, 1), pl: 'Casa', nt: 'x\ny' }, 'ev1'); assert.match(x, /^BEGIN:VCALENDAR/); assert.match(x, /DTSTART:20270105T200000Z/); assert.match(x, /SUMMARY:Serata Marvel: A\\, B\; C/); assert.match(x, /DESCRIPTION:x\\ny/); });
t('Duelli: vince il punteggio; a pari punteggio il più veloce; pari assoluto; abbandono; esito visibile solo dopo aver giocato', () => {
  const d = { id: 'd', n: 10, by: 'a', ts: 1, st: 'o', sc: {} };
  let v = A.duelView(d, 'a', 'b'); assert.equal(v.canPlay, true); assert.equal(v.result, null);
  d.sc = { a: { s: 8, tot: 10, ms: 5e4 } }; v = A.duelView(d, 'a', 'b'); assert.equal(v.waiting, true); assert.equal(v.canPlay, false);
  d.sc.b = { s: 7, tot: 10, ms: 1e4 }; assert.equal(A.duelView(d, 'a', 'b').result, 'win'); assert.equal(A.duelView(d, 'b', 'a').result, 'lose');
  d.sc.b = { s: 8, tot: 10, ms: 4e4 }; assert.equal(A.duelView(d, 'a', 'b').result, 'lose'); d.sc.b.ms = 5e4; assert.equal(A.duelView(d, 'a', 'b').result, 'tie');
  d.st = 'a'; assert.equal(A.duelView(d, 'a', 'b').result, 'ab');
  assert.deepEqual(A.duelStats([{ result: 'win' }, { result: 'lose' }, { result: 'tie' }, { result: 'ab' }]), { win: 1, lose: 1, tie: 1, aband: 1, played: 3 });
  assert.equal(A.scoreOf([{ ans: 1 }, { ans: 2 }, { ans: 0 }], [1, 0, 0]), 2);
});
const top = (...k) => ({ k: 'top', it: k.join('|') });
t('Affinità DT6 — esempio «Film» della specifica: O=0,600, ρ=0,771, P=0,886 → 74 %', () => {
  const a = top('c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'a7', 'a8');
  const b = top('c2', 'c3', 'c1', 'c4', 'c6', 'c5', 'b7', 'b8');                   // posizioni dei comuni in B: 3,1,2,4,6,5 → Σd²=8
  const r = A.affinity(a, b); assert.equal(r.common, 6); assert.equal(r.union, 10); assert.ok(Math.abs(r.O - 0.6) < 1e-9); assert.ok(Math.abs(r.P - 0.8857142857) < 1e-6); assert.equal(r.T, null); assert.equal(r.score, 74);
});
t('Affinità DT6 — Tier: tre componenti 40/40/20 e redistribuzione proporzionale quando una manca', () => {
  const a = { k: 'tier', it: '0:a,b;1:c,d;2:e,f' }, b = { k: 'tier', it: '0:a,b;1:c;2:d,e,f' };
  const r = A.affinity(a, b); assert.equal(r.common, 6); assert.ok(r.T !== null); const exp = Math.round((0.4 * r.O + 0.4 * r.P + 0.2 * r.T) * 100); assert.equal(r.score, exp);
  const r2 = A.affinity(top('a', 'b', 'c', 'd'), top('a', 'b', 'x', 'y')); assert.equal(r2.P, null); assert.equal(r2.score, Math.round(r2.O * 100));        // meno di 3 comuni → solo O (peso 1)
});
t('Affinità: assenza di dati ≠ 0 %; zero elementi comuni = 0 % dichiarato; sotto i 3 elementi = non confrontabile', () => {
  { const r3 = A.affinity(top('a', 'b', 'c', 'd'), top('a', 'b', 'x', 'y')); assert.deepEqual(r3.w, { O: 100 }); assert.equal(r3.redistributed, true); assert.ok(r3.miss.P && r3.miss.T);          // pesi effettivi esposti: senza posizioni né fasce tutto il peso va ai comuni
    const t1 = A.affinity(top('a', 'b', 'c', 'd', 'e', 'f'), top('a', 'b', 'c', 'd', 'e', 'x')); assert.deepEqual(t1.w, { O: 50, P: 50 }); assert.equal(t1.redistributed, true); assert.equal(t1.miss.T, 'solo per due Tier List'); assert.equal(Object.values(t1.w).reduce((x, y) => x + y, 0), 100); }
  assert.equal(A.affinity(top('a', 'b'), top('a', 'b', 'c')).ok, false); assert.equal(A.affinity(null, top('a', 'b', 'c')).ok, false);
  const z = A.affinity(top('a', 'b', 'c'), top('x', 'y', 'z')); assert.equal(z.ok, true); assert.equal(z.score, 0); assert.equal(z.common, 0);
  const cmp = A.compareAll([{ t: 'Film', k: 'top', p: 'film', it: 'a|b|c|d' }, { t: 'Solo mia', k: 'top', p: '', it: 'a|b|c' }], [{ t: 'Film', k: 'top', p: 'film', it: 'a|b|c|d' }, { t: 'Eroi', k: 'top', p: 'eroi', it: 'a|b' }]);
  assert.equal(cmp.rows.length, 1); assert.equal(cmp.avg, 100); assert.equal(cmp.onlyMine, 1); assert.equal(A.compareAll([], []).avg, null);
});
t('packRanking/unpack: andata e ritorno per Top e Tier; separatori neutralizzati; limite lunghezza', () => {
  const r = { title: 'Film', kind: 'top', preset: 'film', items: [{ name: 'Iron|Man', source: { type: 'catalog', cat: 'film', ref: '001' } }, { name: 'Un titolo libero' }] };
  const p = A.packRanking(r); assert.equal(p.k, 'top'); assert.equal(p.p, 'film'); const u = A.unpack(p); assert.deepEqual(u.list, ['film:001', 'n:un titolo libero']);
  const tr = { title: 'T', kind: 'tier', preset: 'libera', tiers: [{ id: 't1', name: 'S' }, { id: 't2', name: 'A' }], items: [{ name: 'X', tierId: 't1' }, { name: 'Y', tierId: 't2' }, { name: 'Z', tierId: 't2' }] };
  const pt = A.packRanking(tr); assert.equal(pt.p, ''); const ut = A.unpack(pt); assert.deepEqual(ut.map, { 'n:x': 0, 'n:y': 1, 'n:z': 1 });
  const big = { title: 'B', kind: 'top', items: Array.from({ length: 400 }, (_, i) => ({ name: 'Elemento numero ' + i })) }; assert.ok(A.packRanking(big).it.length <= 2400);
  assert.deepEqual(A.podium({ k: 'top', it: 'a|b|c|d' }), ['a', 'b', 'c']); assert.deepEqual(A.podium({ k: 'tier', it: '0:a' }), []);
});
t('Live Room: presenza entro 90 s; «insieme» solo se entrambi presenti; stanza chiusa = off', () => {
  const lr = { st: 'on', fid: '001', by: 'a', ts: NOW, p: { a: { ts: NOW - 10000 }, b: { ts: NOW - 100000, e: 'x' } } };
  let v = A.lrView(lr, 'a', 'b', NOW); assert.equal(v.me, true); assert.equal(v.partner, false); assert.equal(v.both, false);
  lr.p.b.ts = NOW - 1000; v = A.lrView(lr, 'a', 'b', NOW); assert.equal(v.both, true); assert.equal(A.lrView({ st: 'off' }, 'a', 'b', NOW).on, false);
});
t('Costruttori: ogni scrittura è confinata a pairs/<pid>/… e non tocca mai XP, PC o progressi', () => {
  const all = [A.ops.want('p', 'u', '012', 1), A.ops.evNew('p', 'u', 'e1', { t: 'x', d: 5, fid: '012' }, 1), A.ops.evAccept('p', 'u', 'e1', 5), A.ops.duelNew('p', 'u', 'd1', 1, 10, 'h', 1), A.ops.duelScore('p', 'u', 'd1', 5, 10, 1e4, 1), A.ops.rkShare('p', 'u', 'r1', { t: 'a', k: 'top', it: 'x' }, 1), A.ops.lrStart('p', 'u', '012', 1), A.ops.colNew('p', 'u', 'c1', 'n', 1), A.ops.colAdd('p', 'c1', '012')];
  all.forEach(m => Object.keys(m).forEach(k => assert.ok(k.startsWith('pairs/p/'), k)));
  assert.equal(A.ops.duelScore('p', 'u', 'd1', 5, 10, 9e9, 1)['pairs/p/dsc/d1/u'].ms, 36000000);
  assert.deepEqual(Object.keys(A.ops.want('p', 'u', '012', 1)).sort(), ['pairs/p/pm/012/u', 'pairs/p/pmi/u/012']); assert.deepEqual(Object.keys(A.ops.unwant('p', 'u', '012')).sort(), ['pairs/p/pm/012/u', 'pairs/p/pmi/u/012']); assert.equal(A.ops.want('p', 'u', '012', 1)['pairs/p/pm/012/u'].v, 's');
});
t('Archivio: cronologia derivata, più recente prima', () => { const h = A.history([{ id: 'e', st: 'f', d: 5, past: true, t: 'T' }], [{ id: 'd', ts: 9, result: 'win' }], [{ fid: '001', since: 7 }]); assert.deepEqual(h.map(x => x.k), ['duel', 'match', 'ev']); });
t('Duelli dal vivo (A03): fasi della sessione, avvio sincronizzato, disconnessione, scadenza; scritture confinate', () => {
  const T = 1e12, mk = o => Object.assign({ id: 'r1', by: 'a', seed: 5, n: 10, qh: 'h', st: 'l', ts: T, p: {}, pg: {} }, o);
  assert.equal(A.rtView(mk({ p: { a: { ts: T, rd: true } } }), 'a', 'b', T + 1000, 0).ph, 'wait');
  assert.equal(A.rtView(mk({ p: { a: { ts: T, rd: true }, b: { ts: T, rd: false } } }), 'a', 'b', T + 1000, 0).ph, 'lobby');
  let v = A.rtView(mk({ p: { a: { ts: T, rd: true }, b: { ts: T, rd: true } } }), 'a', 'b', T + 1000, 0); assert.equal(v.ph, 'ready'); assert.equal(v.canStart, true);
  assert.equal(A.rtView(mk({ p: { a: { ts: T, rd: true }, b: { ts: T, rd: true } } }), 'b', 'a', T + 1000, 0).canStart, false, 'solo il creatore avvia');
  assert.equal(A.rtView(mk({ p: { a: { ts: T, rd: true }, b: { ts: T - 90000, rd: true } } }), 'a', 'b', T + 1000, 0).canStart, false, 'partner non presente: nessun avvio');
  const g = mk({ st: 'g', t0: T + 5000, p: { a: { ts: T + 4000, rd: true }, b: { ts: T + 4000, rd: true } } });
  assert.equal(A.rtView(g, 'a', 'b', T + 6000, 0).ph, 'countdown'); assert.equal(A.rtView(g, 'a', 'b', T + 9000, 0).ph, 'play');
  assert.equal(A.rtView(g, 'a', 'b', T + 6000 + 3000, 0).playAt, T + 8000, 'stesso istante di partenza per entrambi');
  assert.equal(A.rtView(g, 'b', 'a', T + 9000, 3000).ph, 'play', 'lo scarto orologio-server sposta la fase, non l\'istante');
  v = A.rtView(Object.assign({}, g, { p: { a: { ts: T + 9000, rd: true }, b: { ts: T + 4000, rd: true } } }), 'a', 'b', T + 9000 + 50000, 0); assert.equal(v.partnerGone, true);
  v = A.rtView(Object.assign({}, g, { pg: { b: { i: 10, s: 8, fin: true } }, p: { a: { ts: T + 9000, rd: true }, b: { ts: T + 4000, rd: true } } }), 'a', 'b', T + 9000 + 50000, 0); assert.equal(v.partnerGone, false, 'chi ha finito non è «disconnesso»');
  assert.equal(A.rtView(mk({ ts: T - 700000, p: { a: { ts: T, rd: true } } }), 'a', 'b', T + 1000, 0).ph, 'expired'); assert.equal(A.rtView(mk({ st: 'x' }), 'a', 'b', T, 0).ph, 'x');
  [A.ops.rtNew('p', 'u', 'r1', 1, 10, 'q', 1), A.ops.rtPresence('p', 'u', 'r1', 1, true), A.ops.rtStart('p', 'r1', 5), A.ops.rtProgress('p', 'u', 'r1', 3, 2, false), A.ops.rtState('p', 'r1', 'd'), A.ops.duelAbandon('p', 'r1', true)].forEach(m => Object.keys(m).forEach(k => assert.ok(k.startsWith('pairs/p/'), k)));
  assert.deepEqual(Object.keys(A.ops.rtNew('p', 'u', 'r1', 1, 10, 'q', 1)).sort(), ['pairs/p/duel/r1', 'pairs/p/rt/r1']); assert.equal(A.ops.rtNew('p', 'u', 'r1', 1, 10, 'q', 1)['pairs/p/duel/r1'].m, 'r');
  assert.equal(A.duelView({ id: 'r1', m: 'r', st: 'o', sc: {} }, 'a', 'b').canPlay, false, 'il duello dal vivo si gioca dalla sala, non come sfida differita');
});
console.log('\nTOTALE: ' + n + ' gruppi superati');
