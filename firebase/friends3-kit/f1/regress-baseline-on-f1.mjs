// Esegue la suite F0 INTATTA (tests/pairs.rules.test.mjs, 49 voci) contro le regole F1: dimostra che le due aggiunte non rompono nulla.
// - Copia i test in una cartella temporanea INTERNA al kit (così gli import di @firebase/rules-unit-testing e firebase/database si risolvono dal node_modules del kit,
//   anche su Windows); lì database.rules.json = regole F1. La suite F0 non viene modificata.
// - Percorsi con fileURLToPath (nessuna manipolazione manuale di URL: ok con spazi, accenti e lettere di unità).
// - Backend: EMULATORE UFFICIALE di default (serve `firebase emulators:exec`, che imposta FIREBASE_DATABASE_EMULATOR_HOST). Il simulatore (NON ufficiale) solo con --sim esplicito.
// - Esito atteso: 49 pass, 0 fail; altrimenti exit ≠ 0.
import { mkdtempSync, cpSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const kit = fileURLToPath(new URL('..', import.meta.url));
const sim = process.argv.includes('--sim');
if (!sim && !process.env.FIREBASE_DATABASE_EMULATOR_HOST) { console.error('ERRORE: emulatore ufficiale non attivo. Esegui tramite: npx firebase emulators:exec --only database --project demo-tva-friends3 "node f1/regress-baseline-on-f1.mjs" (oppure usa f1/collaudo-f1.ps1). Il simulatore richiede --sim ed è NON ufficiale.'); process.exit(2); }
const tmp = mkdtempSync(join(kit, '.f1reg-'));
let status = 1;
try {
  cpSync(join(kit, 'tests'), join(tmp, 'tests'), { recursive: true });
  writeFileSync(join(tmp, 'database.rules.json'), readFileSync(join(kit, 'f1', 'database.rules.f1.json')));
  writeFileSync(join(tmp, 'package.json'), '{"type":"module"}');
  const r = spawnSync(process.execPath, ['--test', join(tmp, 'tests', 'pairs.rules.test.mjs')], { encoding: 'utf8', env: { ...process.env, RULES_BACKEND: sim ? 'sim' : 'emu' } });
  process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || '');
  const g = k => { const m = new RegExp('^# ' + k + ' (\\d+)', 'm').exec(r.stdout || ''); return m ? +m[1] : -1; };
  const pass = g('pass'), fail = g('fail');
  console.log(`\nREGRESSIONE F0 SULLE REGOLE F1 (${sim ? 'SIMULATORE — NON ufficiale' : 'EMULATORE UFFICIALE'}): pass ${pass}, fail ${fail}`);
  status = r.status === 0 && fail === 0 && pass === 49 ? 0 : 1;
  if (status) console.error('ESITO NEGATIVO: attesi 49 pass e 0 fail.');
} finally { rmSync(tmp, { recursive: true, force: true }); }
process.exit(status);
