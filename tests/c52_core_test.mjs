// C5.2 — la card condivisa porta solo l'avatar preset; con foto locale l'avatar resta vuoto (mai condiviso)
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const C = createRequire(import.meta.url)('../friends3/core.js');
const cons = { v: 1, minimal: true, fields: {} };
const base = { nome: 'Alice', emblema: 'x33' };
let c = C.buildCard(Object.assign({ avatar: 'cronista' }, base), cons, 1); assert.equal(c.av, 'cronista');
c = C.buildCard(Object.assign({ avatar: '' }, base), cons, 1); assert.equal(c.av, '', 'foto locale: nessun avatar nel cloud');
assert.ok(!('em' in c), 'emblema non condiviso senza consenso');
const c2 = C.buildCard(Object.assign({ avatar: 'agente' }, base), { v: 1, minimal: true, fields: { emblemi: true } }, 1); assert.equal(c2.em, 'x33');
console.log('c52 core ok');
