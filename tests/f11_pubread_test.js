// F1.1 — contratto tvaTesseraPublic (pubread.js) e adattatore Friends (core.fromPublic): sola lettura, privacy D-LS-2, stati, limiti.
const P = require('../tessera2/pubread.js'); const C = require('../friends3/core.js'); const fs = require('fs'), path = require('path');
let ok = 0, bad = 0; const t = (n, f) => { try { if (typeof f === 'function' ? f() : f) ok++; else { bad++; console.log('FAIL', n); } } catch (e) { bad++; console.log('FAIL', n, e.message); } };
const full = { privacy: { statistiche: 'a', vetrina: 'a', emblemi: 'a', carta: 'a' }, xp: 1234.9, stag: { stagioni: 2, sigilli: 14 }, spec: [{ id: 'c', n: 'Cronista del Tempo', got: 3 }, { id: 'x', n: 'Altro', got: 0 }],
  vetrina: [{ t: 'badge', nome: 'Critico' }, { t: 'emblema', nome: 'Emblema · Ragno' }], badge: { lista: ['Critico', 'Esploratore'], tot: 14 }, estetica: { tema: 'Cosmic', cornice: 'Oro', effetto: 'Scintille', sfondo: 'Orologio spezzato' } };
const o = P.build(full);
t('XP = valore della Tessera (intero, nessun ricalcolo)', o.xp.totale === 1234 && o.stati.xp === 'ok');
t('sigilli: stagioni, sigilli, solo specializzazioni con progresso', o.sigilli.stagioni === 2 && o.sigilli.sigilli === 14 && o.sigilli.spec.length === 1 && o.sigilli.spec[0].got === 3);
t('vetrina max 6 e solo nomi', o.vetrina.length === 2 && o.vetrina[0].nome === 'Critico');
t('badge: ottenuti/totali/nomi', o.badge.ottenuti === 2 && o.badge.totali === 14);
t('estetica: nomi catalogo', o.estetica.tema === 'Cosmic' && o.estetica.sfondo === 'Orologio spezzato');
// privacy D-LS-2
const pv = (k, v) => P.build(Object.assign({}, full, { privacy: Object.assign({}, full.privacy, { [k]: v }) }));
t('statistiche non visibili → xp e sigilli assenti, stato privato', (r => !r.xp && !r.sigilli && r.stati.xp === 'privato' && r.stati.sigilli === 'privato' && r.vetrina && r.badge && r.estetica)(pv('statistiche', 'n')));
t('vetrina non visibile → solo vetrina assente', (r => !r.vetrina && r.stati.vetrina === 'privato' && r.xp && r.badge && r.estetica)(pv('vetrina', 'n')));
t('emblemi non visibili → solo badge assenti', (r => !r.badge && r.stati.badge === 'privato' && r.xp && r.vetrina)(pv('emblemi', 'n')));
t('carta non visibile → solo estetica assente', (r => !r.estetica && r.stati.estetica === 'privato' && r.xp && r.badge)(pv('carta', 'n')));
t('privacy assente → tutto privato (default: nulla)', (r => Object.values(r.stati).every(s => s === 'privato') && !r.xp && !r.badge)(P.build({ xp: 5 })));
t('fonte non pronta → nd, mai valori simulati', (r => r.stati.xp === 'nd' && r.stati.sigilli === 'nd' && r.stati.badge === 'nd' && !r.xp)(P.build({ privacy: full.privacy })));
t('xp non valido (NaN, negativo) → nd', P.build({ privacy: full.privacy, xp: NaN }).stati.xp === 'nd' && P.build({ privacy: full.privacy, xp: -3 }).stati.xp === 'nd');
t('limiti: xp ≤ 1e9, nomi ≤ 60, vetrina ≤ 6', (r => r.xp.totale === 1e9 && r.vetrina.length === 6 && r.vetrina[0].nome.length === 60)(P.build({ privacy: full.privacy, xp: 9e12, vetrina: Array.from({ length: 9 }, () => ({ t: 'badge', nome: 'x'.repeat(200) })) })));
t('nessun campo oltre quelli del contratto (niente foto/diario/note)', JSON.stringify(Object.keys(o).sort()) === JSON.stringify(['badge', 'estetica', 'sigilli', 'stati', 'v', 'vetrina', 'xp']));
t('mappa privacy D-LS-2 esatta', JSON.stringify(P.MAP) === JSON.stringify({ xp: 'statistiche', sigilli: 'statistiche', vetrina: 'vetrina', badge: 'emblemi', estetica: 'carta' }));
// sola lettura: il sorgente non scrive
const src = fs.readFileSync(path.join(__dirname, '../tessera2/pubread.js'), 'utf8');
t('sola lettura: nessuna scrittura (setItem/removeItem/innerHTML/fetch/XMLHttp)', !/setItem|removeItem|innerHTML|\bfetch\b|XMLHttp|sendBeacon|\.write\(/.test(src.replace(/\/\*[\s\S]*?\*\//g, '')));
t('nessun ricalcolo XP: legge marvelXpInfo.xp', /marvelXpInfo/.test(src) && !/puntiTag|xpPerLivello/.test(src));
// attach con finestra finta: lettura reale, nessuna scrittura, subscribe
let writes = 0; const ls = { setItem() { writes++; }, removeItem() { writes++; } };
const W = { document: { addEventListener() {}, getElementById() { return null; } }, addEventListener() {}, setTimeout, clearTimeout, localStorage: ls, marvelXpInfo: { xp: 777, livello: 3 },
  tvaRewards: { equipped: () => ({ tema: 't1', cornice: 'c1', effetto: 'e1' }), catalog: [{ id: 't1', nome: 'Tema Uno' }, { id: 'c1', nome: 'Cornice Uno' }, { id: 'e1', nome: 'Effetto Uno' }] } };
const api = P.attach(W, { state: () => ({ privacy: full.privacy }), vet: () => [{ t: 'badge', id: 'b' }, null], itemInfo: it => ({ ok: true, name: 'Critico' }), badges: () => [{ got: true, name: 'Critico' }, { got: false, name: 'Altro' }], bgName: () => 'Sfondo X' });
const r = api.read();
t('attach: XP da marvelXpInfo, vetrina/badge/estetica reali', r.xp.totale === 777 && r.vetrina[0].nome === 'Critico' && r.badge.ottenuti === 1 && r.badge.totali === 2 && r.estetica.tema === 'Tema Uno' && r.estetica.sfondo === 'Sfondo X');
t('attach: sigilli nd se il registro Missioni non è pronto', r.stati.sigilli === 'nd');
t('attach: nessuna scrittura su localStorage', writes === 0);
t('attach idempotente e API congelata', P.attach(W, {}) === api && Object.isFrozen(api));
W.tvaM0 = { load: () => ({}), has: (st, k) => k === 'evo-sig-cronista-2' }; W.tvaStag = { vista: () => ({ fatte: 1, sigilli: 12 }) }; W.tvaEvo = { SPEC: [{ id: 'cronista', n: 'Cronista del Tempo' }], kSig: (id, i) => 'evo-sig-' + id + '-' + i };
const r2 = api.read();
t('sigilli reali: Stagioni, sigilli e specializzazione (2/3)', r2.sigilli && r2.sigilli.stagioni === 1 && r2.sigilli.sigilli === 12 && r2.sigilli.spec[0].got === 2);
// adattatore Friends
const f = C.fromPublic(r2);
t('fromPublic: valori e disponibilità', f.vals.xp === 777 && /Stagioni concluse 1 · 12 sigilli · Cronista del Tempo 2\/3/.test(f.vals.sigilli) && f.vals.vetrina === 'Critico' && /^1\/2 · Critico/.test(f.vals.badge) && /Tema Tema Uno/.test(f.vals.estetica) && f.avail.xp);
t('fromPublic: privato → avail ma nessun valore; nd → non avail', (g => g.avail.xp === true && g.vals.xp === undefined)(C.fromPublic(P.build({ privacy: {}, xp: 5 }))) && C.fromPublic(P.build({ privacy: full.privacy })).avail.xp === false);
t('fromPublic: input ostile ignorato', Object.keys(C.fromPublic(null).vals).length === 0 && Object.keys(C.fromPublic('x').avail).length === 0);
// card cloud: limiti delle regole F1 (xp≤1e9, se≤160, ve≤300, bd≤300, pe≤200) e rimozione a consenso ritirato
const src2 = Object.assign({ nome: 'Tu', avatar: 'l1' }, f.vals), cons = { minimal: true, fields: { xp: true, sigilli: true, vetrina: true, badge: true, estetica: true }, rev: 1 };
const card = C.buildCard(src2, cons, 1);
t('card con i cinque campi nei limiti delle regole', card.xp === 777 && card.se.length <= 160 && card.ve.length <= 300 && card.bd.length <= 300 && card.pe.length <= 200);
const long = C.buildCard(Object.assign({}, src2, { sigilli: 'S'.repeat(500), vetrina: 'V'.repeat(900), badge: 'B'.repeat(900), estetica: 'E'.repeat(900) }), cons, 1);
t('limiti rispettati con stringhe lunghe', long.se.length === 160 && long.ve.length === 300 && long.bd.length === 300 && long.pe.length === 200);
const c2 = C.buildCard(src2, { minimal: true, fields: { xp: true }, rev: 2 }, 2);
t('ritiro di un campo: la card ricostruita non lo contiene più', c2.xp === 777 && c2.se === undefined && c2.ve === undefined && c2.bd === undefined && c2.pe === undefined);
t('ritiro dell\'identità minima: nessuna card (→ rimozione dal cloud)', C.buildCard(src2, { minimal: false, fields: { xp: true } }, 3) === null);
t('Tessera privata dopo il consenso: il campo sparisce dalla card', (c => c.xp === undefined && c.se !== undefined)(C.buildCard(Object.assign({}, src2, { xp: undefined }), cons, 4)));
console.log('f11_pubread_test: ' + ok + ' ok, ' + bad + ' falliti'); process.exit(bad ? 1 : 0);
