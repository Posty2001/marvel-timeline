/* M2 — protezione delle ricompense esclusive (Node, dati SINTETICI): mappa coerente con campagne.js; blocco in lettura, nei validatori di Tessera, nell'importazione/sincronizzazione. */
const assert = require('assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..'); let ok = 0, bad = 0; function t(n, f) { try { f(); ok++; console.log('PASS', n); } catch (e) { bad++; console.log('FAIL', n, e.message); } }
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'); const code = html.split('<script id="tva-camp-guard">')[1].split('</script>')[0];
function mkWin(ledger) { const store = {}; if (ledger) store['marvel-ultimate-timeline-missioni-v2'] = JSON.stringify(ledger); const W = { localStorage: { getItem: k => (k in store ? store[k] : null) } }; vm.runInNewContext(code, { window: W }); return W; }
const C = require('../missioni2/campagne.js'); const Core = require('../tessera2/core.js');
t('mappa del guard = ricompense di campagna di campagne.js', () => {
  const W = mkWin(null), m = W.tvaCampGuard.maps; C.CAMP.forEach(c => c.ric.forEach(r => { if (r.t === 'emblema') assert.strictEqual(m.emx[Number(r.id.slice(1))], c.id); if (r.t === 'sfondo') assert.strictEqual(m.sfondo[r.id], c.id); if (r.t === 'titolo' && !r.esist) assert.strictEqual(m.titolo[r.id], c.id); }));
  assert.strictEqual(Object.keys(m.emx).length, 9);   /* 4 campagne (e56–e59) + 4 specializzazioni Evolution (e60–e63, M3) + Onorificenza Variante Prima (e64, M3.1) */
  const E = require('../missioni2/evolution.js'); E.SPEC.forEach((sp, i) => assert.strictEqual(m.emx[60 + i], 'evo-sig-' + sp.id + '-1'));
});
t('bloccato senza campagna conclusa, sbloccato con il registro', () => {
  let W = mkWin(null); assert.ok(W.tvaCampGuard.locked('emx', 56) && W.tvaCampGuard.locked('sfondo', 'rete-di-ragnatele') && W.tvaCampGuard.locked('titolo', 'titolo-archivista-dell-infinito'));
  assert.ok(!W.tvaCampGuard.locked('emx', 3) && !W.tvaCampGuard.locked('sfondo', 'aurora'));
  W = mkWin({ ric: { 'camp-spider-verse': { xp: 150 } } }); assert.ok(!W.tvaCampGuard.locked('emx', 56) && !W.tvaCampGuard.locked('sfondo', 'rete-di-ragnatele') && W.tvaCampGuard.locked('emx', 59));
  W = mkWin({ ric: { 'cap-spider-verse-1': { xp: 30 } } }); assert.ok(W.tvaCampGuard.locked('emx', 56));   /* un capitolo non basta */
  W = mkWin({ ric: { '__proto__': 1, toString: 1 } }); assert.ok(W.tvaCampGuard.locked('emx', 56));
});
t('importazione/sincronizzazione: equipaggiamenti non autorizzati rimossi, legittimi preservati', () => {
  const W = mkWin({ ric: { 'camp-infinito': { xp: 150 } } }), K = { identity: 'i', tesseraStyle: 's', tesseraV2: 'v', rewards: 'r' };
  const sc = { i: JSON.stringify({ v: 1, emx: 56, motto: 'x' }), s: JSON.stringify({ v: 1, emx: 58 }), v: JSON.stringify({ sfondoAnim: 'orologio-spezzato', vetrina: [{ t: 'emblema', id: 'e59' }, { t: 'emblema', id: 'e58' }, null], sbloccati: { 'orologio-spezzato': '2026-11-29', 'rete-di-ragnatele': '2026-11-29', aurora: '2026-11-01' } }),
    r: JSON.stringify({ v: 1, u: { 'titolo-custode-del-gene-x': '2026-11-29', 'titolo-archivista-dell-infinito': '2026-11-29', 'titolo-x': '2026-11-01' }, e: { titolo: 'titolo-custode-del-gene-x' }, t: {} }) };
  const tolti = W.tvaCampGuard.sanitizeProfile(sc, K); assert.ok(tolti.length >= 5, tolti.join());
  assert.strictEqual(JSON.parse(sc.i).emx, -1); assert.strictEqual(JSON.parse(sc.i).motto, 'x'); assert.strictEqual(JSON.parse(sc.s).emx, 58);
  const v = JSON.parse(sc.v); assert.strictEqual(v.sfondoAnim, ''); assert.deepStrictEqual(v.vetrina, [null, { t: 'emblema', id: 'e58' }, null]); assert.deepStrictEqual(Object.keys(v.sbloccati), ['aurora']);
  const r = JSON.parse(sc.r); assert.deepStrictEqual(Object.keys(r.u).sort(), ['titolo-archivista-dell-infinito', 'titolo-x']); assert.ok(!r.e.titolo);
});
t('il registro del file importato legittima gli sblocchi (unione con quello locale)', () => {
  const W = mkWin(null), K = { identity: 'i', missioniV2: 'marvel-ultimate-timeline-missioni-v2' };
  const sc = { i: JSON.stringify({ v: 1, emx: 57 }), 'marvel-ultimate-timeline-missioni-v2': JSON.stringify({ ric: { 'camp-genesi-mutante': { xp: 150 } } }) };
  assert.strictEqual(W.tvaCampGuard.sanitizeProfile(sc, K).length, 0); assert.strictEqual(JSON.parse(sc.i).emx, 57);
});
t('validatori di Tessera 3.0: sfondo e vetrina non autorizzati ignorati in lettura (rosso/verde)', () => {
  const load = guard => { global.window = { tvaCampGuard: guard }; delete require.cache[require.resolve('../tessera2/core.js')]; const c = require('../tessera2/core.js'); delete global.window; return c; };
  const inp = { sfondoAnim: 'rete-di-ragnatele', vetrina: [{ t: 'emblema', id: 'e56' }, { t: 'emblema', id: 'e10' }] };
  const senza = load(null).sane(inp); assert.strictEqual(senza.sfondoAnim, 'rete-di-ragnatele');   /* rosso: senza guard lo sfondo passa (comportamento precedente) */
  const bloccato = load(mkWin(null).tvaCampGuard).sane(inp);
  assert.notStrictEqual(bloccato.sfondoAnim, 'rete-di-ragnatele'); assert.strictEqual(bloccato.vetrina[0], null); assert.deepStrictEqual(bloccato.vetrina[1], { t: 'emblema', id: 'e10' });
  const sbl = load(mkWin({ ric: { 'camp-spider-verse': { xp: 150 } } }).tvaCampGuard).sane(inp);   /* verde: legittimo preservato */
  assert.strictEqual(sbl.sfondoAnim, 'rete-di-ragnatele'); assert.deepStrictEqual(sbl.vetrina[0], { t: 'emblema', id: 'e56' });
});
console.log('\nOK', ok, 'FAIL', bad); process.exit(bad ? 1 : 0);
