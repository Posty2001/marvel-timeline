// c2.3 - Autotest del verdetto con gli output ALTERATI effettivamente osservati (PowerShell 5.1: UTF-8 riletto come ANSI) e con casi negativi.
import assert from 'node:assert/strict';
import { verdetto, leggi } from './verdict.mjs';
let n = 0; const t = (nome, f) => { f(); n++; console.log('ok ' + nome); };
const spec = ['ℹ tests 26', 'ℹ suites 0', 'ℹ pass 26', 'ℹ fail 0', 'ℹ cancelled 0', 'ℹ skipped 0', 'ℹ todo 0', 'ℹ duration_ms 37270.1'].join('\r\n');
// Alterazione osservata: ℹ -> â„¹ , ✔ -> âœ”
const alt = spec.split('ℹ').join('â„¹') + '\r\nâœ” FC-01 ok (12ms)\r\n';
const tap = ['TAP version 13', 'ok 1 - FC-01', '1..26', '# tests 26', '# pass 26', '# fail 0', '# cancelled 0', '# skipped 0', '# todo 0'].join('\n');
t('spec UTF-8 corretto', () => assert.equal(verdetto(spec, 26, 0).ok, true));
t('spec ALTERATO da PowerShell 5.1 (â„¹/âœ”) letto correttamente', () => { const v = verdetto(alt, 26, 0); assert.equal(v.ok, true); assert.match(v.riga, /passati=26 falliti=0/); });
t('TAP corretto (reporter esplicito)', () => assert.equal(verdetto(tap, 26, 0).ok, true));
t('TAP con CRLF e BOM', () => assert.equal(verdetto('\uFEFF' + tap.replace(/\n/g, '\r\n'), 26, 0).ok, true));
t('riga di esito ASCII pura', () => assert.ok(/^[\x20-\x7e]+$/.test(verdetto(alt, 26, 0).riga)));
t('NEGATIVO: un test fallito', () => assert.equal(verdetto(tap.replace('# pass 26', '# pass 25').replace('# fail 0', '# fail 1'), 26, 1).ok, false));
t('NEGATIVO: conteggio diverso dall\'atteso', () => assert.equal(verdetto(tap.replace(/26/g, '25'), 26, 0).ok, false));
t('NEGATIVO: exit code diverso da 0 anche con riepilogo verde', () => assert.equal(verdetto(tap, 26, 1).ok, false));
t('NEGATIVO: riepilogo assente (nessun valore inventato)', () => { assert.equal(verdetto('boh', 26, 0).ok, false); assert.equal(leggi('boh').pass, null); });
t('NEGATIVO: output alterato ma con fail 1', () => assert.equal(verdetto(alt.replace('â„¹ fail 0', 'â„¹ fail 1'), 26, 0).ok, false));
t('NEGATIVO: righe "not ok" nonostante riepilogo verde', () => assert.equal(verdetto(tap + '\nnot ok 3 - x', 26, 0).ok, false));
t('NEGATIVO: cancelled > 0 (test interrotto per timeout)', () => assert.equal(verdetto(tap.replace('# cancelled 0', '# cancelled 2'), 26, 0).ok, false));
t('exit non disponibile: decide il riepilogo (verde)', () => assert.equal(verdetto(tap, 26, undefined).ok, true));
console.log(`VERDETTO-SELFTEST: ${n} controlli superati`);
