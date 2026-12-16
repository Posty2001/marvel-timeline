/* C1a — nucleo tessera-comp-v1: conservazione (migrazione lossless) su 30 profili sintetici, idempotenza, combinazioni, unione, vincoli di sblocco, input corrotti. */
const C = require('../tessera2/comp.js'); let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log('FAIL', m); } }
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const bases = {
  vuoto: { rwE: {}, style: { v: 1 }, v2: {}, id: {} },
  base: { rwE: { titolo: 'agente-tva', cornice: 'classica' }, style: { v: 1, m: 'classico' }, v2: { anim: 'auto', titolo: { modo: 'ufficiale', testo: '' } }, id: { emx: -1, emblem: 3 } },
  pieno: { rwE: { titolo: 'custode', cornice: 'oro', tema: 'cosmico', effetto: 'aurora' }, style: { v: 1, m: 'cosmic', fi: 'x1', fr: 'doppia', tx: 'serif', bg: 'cosmico', ty: 't1', ly: 'l2', fx: 'scintille', ic: 'i3', pr: 'p1', dc1: 'd1', dc: ['a', 'b', 'c', 'd'], fxi: 55, rot: true, pc: '#1a1236', sc: '#8a6cf0', ac: '#4be0b0', ts: 5 }, v2: { sfondoAnim: 'multiverso', anim: 'statico', titolo: { modo: 'personale', testo: 'Guardiano delle Varianti' }, vetrina: [{ t: 'emblema', id: 'e5' }, { t: 'badge', id: 'primo-passo' }, null, { t: 'ricompensa', id: 'cornice-oro' }, null, null] }, id: { emx: 12, emblem: 0 } },
  ric: { rwE: { tema: 'reale', effetto: 'alone' }, style: { v: 1, fr: 'angoli', fx: 'alone', fxi: 0 }, v2: { sfondoAnim: 'rete-di-ragnatele', anim: 'off' }, id: { emx: 56, emblem: 0 } },
  bloc: { rwE: { cornice: 'tecnica' }, style: { v: 1, bg: 'tecnologico', rot: false }, v2: { sfondoAnim: 'orologio-spezzato', vetrina: [null, null, null, null, null, null] }, id: { emx: 60, emblem: 2 } },
  vet: { rwE: {}, style: { v: 1, dc: ['x'] }, v2: { vetrina: [{ t: 'badge', id: 'a-b' }, { t: 'badge', id: 'c-d' }, { t: 'badge', id: 'e-f' }, { t: 'badge', id: 'g-h' }, { t: 'badge', id: 'i-j' }, { t: 'badge', id: 'k-l' }] }, id: {} }
};
const variants = { n: s => s, colori: s => { s.style.pc = '#101114'; s.style.ac = '#ddbb82'; return s; }, dc: s => { s.style.dc = ['a', 'b']; return s; }, fx: s => { s.style.fx = 'aurora'; s.style.fxi = 80; return s; }, rot: s => { s.style.rot = false; return s; } };
let n = 0;
Object.keys(bases).forEach(bk => Object.keys(variants).forEach(vk => {
  n++; const src = variants[vk](JSON.parse(JSON.stringify(bases[bk]))); const tag = bk + '/' + vk;
  const m = C.migrate(null, src); ok(m.migrated && m.comp.rev === 1 && /^[0-9a-f]{8}$/.test(m.comp.migratedFrom), tag + ' migra');
  // A) CONSERVAZIONE: proiezione verso le chiavi storiche = valori di partenza
  const back = C.toLegacy(m.comp.layers, { style: { v: 1, ts: src.style.ts } });
  for (const k of Object.keys(src.style)) { if (k === 'ts') continue; ok(eq(back.style[k], src.style[k]), tag + ' stile.' + k); }
  for (const k of Object.keys(back.style)) { if (k === 'v' || k === 'ts') continue; ok(k in src.style, tag + ' nessuna chiave stile inventata ' + k); }
  ['titolo', 'cornice', 'tema', 'effetto'].forEach(k => ok((back.rwE[k] || null) === (src.rwE[k] || null), tag + ' rw.' + k));
  ok((back.v2.sfondoAnim || null) === (src.v2.sfondoAnim || null), tag + ' sfondoAnim');
  ok(eq(back.v2.vetrina, src.v2.vetrina === undefined ? null : src.v2.vetrina.map(x => x)), tag + ' vetrina');
  ok(back.v2.anim === (src.v2.anim || 'auto'), tag + ' anim');
  // idempotenza e stabilità
  const m2 = C.migrate(m.comp, src); ok(!m2.migrated && eq(m2.comp, m.comp), tag + ' idempotente');
  const m3 = C.migrate(m.comp, { rwE: { tema: 'altro' }, style: { v: 1, bg: 'zz' }, v2: {}, id: {} }); ok(!m3.migrated && eq(m3.comp.layers, m.comp.layers), tag + ' non ricalcola dopo rev>=1');
  // round-trip: legacy → livelli → legacy → livelli = stessi livelli
  ok(C.layersEqual(C.fromLegacy(back), m.comp.layers), tag + ' round-trip');
}));
ok(n === 30, '30 profili: ' + n);
// combinazioni ≤ 12, nessuna perdita, unione
let c = C.migrate(null, bases.pieno).comp, last;
for (let i = 0; i < 12; i++) { last = C.saveCombo(c, 'Mia ' + i, c.layers, 100 + i); ok(last.ok, 'salva ' + i); c = last.comp; }
ok(c.combos.length === 12 && !C.saveCombo(c, 'x', c.layers).ok, 'limite 12');
ok(C.renameCombo(c, 'c3', '  Nuovo‮ nome ').comp.combos[2].nome === 'Nuovo nome', 'rinomina sanitizzata');
ok(C.removeCombo(c, 'c1').comp.combos.length === 11 && C.comboLayers(c, 'c2') !== null && C.comboLayers(c, 'zz') === null, 'rimuovi/leggi');
const A = C.sane({ rev: 3, ts: 9, layers: c.layers, combos: [c.combos[0]] }), B = C.sane({ rev: 5, ts: 1, layers: C.empty().layers, combos: [c.combos[1]] });
const M = C.merge(A, B); ok(M.rev === 5 && M.combos.length === 2, 'merge: vince rev, combinazioni unite');
// vincoli di sblocco: valore non utilizzabile mai equipaggiato, resta il corrente
const cur = C.migrate(null, bases.base).comp.layers, want = C.saneLayers({ sfondo: { a: 'rete-di-ragnatele' }, cornice: { r: 'oro' } });
const R = C.constrain(want, cur, (l, k, v) => v !== 'rete-di-ragnatele'); ok(R.layers.sfondo.a === null && R.dropped.join() === 'sfondo.a' && R.layers.cornice.r === 'oro', 'constrain sblocco');
// input corrotti: mai eccezioni, forma sempre valida
[null, 5, 'x', [], { layers: 7 }, { combos: 'a' }, { layers: { colori: { pc: 'rosso', s: { m: '<img>' } }, titolo: { modo: 'personale', testo: '' }, vetrina: { v: [{ t: 'x' }, 7] } } }].forEach((x, i) => { let s; try { s = C.sane(x); } catch (e) { ok(false, 'corrotto ' + i + ' ' + e); return; } ok(s.v === 1 && s.combos.length === 0 && s.layers.titolo.modo === 'ufficiale' && !('pc' in s.layers.colori) && !('m' in s.layers.colori.s), 'corrotto ' + i); });
console.log('C1a core: ' + pass + ' PASS, ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
