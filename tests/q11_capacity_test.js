'use strict';
/* Q1.1 (D) — soglie di capacità: lo stato «obiettivi D1 al 100 %» (5.000 concetti, 10.000 fatti, registro carriera/trofei, storico esteso, errori e ripetizione dilazionata)
   deve restare ben dentro il limite d'ingresso, fondersi/validarsi in tempi ragionevoli, e la quota esaurita non deve mai produrre false conferme né perdite. Dati SOLO sintetici. */
const assert = require('assert'), { run } = require('../tools/quiz_q11_sim_capacita.js');
let n = 0, fail = 0; const t = (name, f) => { try { f(); n++; console.log('PASS ' + name); } catch (e) { fail++; console.log('FAIL ' + name + ' :: ' + e.message); } };
const R = run(), S = R.scenari;
t('layout compatto: 5.000 concetti + registro + SR + errori + storico = < 1 MiB e margine ≥ 3× sul limite d’ingresso', () => { assert.ok(S.obiettivi_compatto.valida); assert.ok(S.obiettivi_compatto.byte < 1048576, String(S.obiettivi_compatto.byte)); assert.ok(S.obiettivi_compatto.margineSulLimiteIngresso >= 3); });
t('layout conservativo (anche 10.000 righe-fatto e punti separati): valido e ≥ 2× di margine; nessun tetto sulle righe del registro', () => { assert.ok(S.obiettivi_conservativo.valida); assert.ok(S.obiettivi_conservativo.margineSulLimiteIngresso >= 2); assert.ok(S.obiettivi_conservativo.righe.led > 20000, 'oltre il vecchio tetto di 20.000'); });
t('capienza: il layout compatto regge ≥ 5× gli obiettivi (≥ 25.000 concetti) prima del limite d’ingresso; stress 3× compatto valido', () => { assert.ok(S.capienza.concettiMassimiStimati >= 25000); assert.ok(S.stress3x.compatto.valida); });
t('tempi (Node; su iPhone stimare ×3–5): validate/sane/merge/recordGame ben entro il budget di un’operazione interattiva', () => { const m = S.obiettivi_compatto.ms; assert.ok(m.validate < 200 && m.sane < 200 && m.merge < 800 && m.recordGameMedio < 150, JSON.stringify(m)); });
t('profili divergenti (70 % di sovrapposizione, 20.000 righe): fusione commutativa, idempotente, senza perdite', () => { const d = S.divergenti; assert.ok(d.commutativa && d.idempotente && d.autoFusione && d.nessunaPerdita); assert.ok(d.righeFuse > d.righeA); });
t('quota: con spazio salva principale+copia; a quota stretta libera la copia e salva; a quota esaurita DICHIARA l’errore (nessuna falsa conferma) e al ritorno dello spazio non perde nulla', () => {
  const [a, b, c] = S.quota; assert.ok(a.ok && a.saved && a.bakPresente); assert.ok(b.ok && b.saved && b.bakLiberata && b.partitaInArchivio); assert.strictEqual(c.falsaConferma, false); assert.strictEqual(c.errore, 'quota'); assert.ok(c.statoErrore && c.dopoLiberato && c.partiteRecuperate && c.ledgerIntatto); });
t('corruzione su stato pieno: recupero dalla copia, originale conservato, chiave principale riparata, registro integro', () => { const c = S.corruzione; assert.strictEqual(c.recuperoDa, 'copia'); assert.ok(c.originaleConservato && c.chiavePrincipaleRiparata && c.righeLedger > 5000); });
t('compattazione di 6.000 partite: scende sotto il tetto senza perdere partite e in pochi ms', () => { const c = S.compattazione; assert.ok(c.dopo <= 2000 && c.partite === 6000 && c.ms < 100); });
t('il backup del profilo con lo stato pieno pesa < 20 % del limite di 5 MiB', () => assert.ok(S.backup.percentualeDelLimite < 20));
console.log('\n' + n + ' PASS, ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
