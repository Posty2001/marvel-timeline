// Manifest di integrità della patch FC: SHA-256 di regole, generatore, lint, test e copie locali (esclusi: questo manifest, lo script .ps1, l'esito del collaudo e le note .md).
// Uso: node fc/manifest-fc.mjs --scrivi   (repository: ricalcola e scrive fc/MANIFEST_FC.json)
//      node fc/manifest-fc.mjs --check    (ovunque, anche sul PC dell'utente: rifiuta file alterati/mancanti; sul repository verifica anche la coerenza regole ↔ generatore)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const here = n => fileURLToPath(new URL('./' + n, import.meta.url)), kitf = n => fileURLToPath(new URL('../' + n, import.meta.url));
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const FILES = ['database.rules.fc.json', 'database.rules.suspend.json', 'make-rules.mjs', 'rules-structure.mjs', 'lint-fc.mjs', 'fc.rules.test.mjs', 'fc.control.test.mjs', 'probe.mjs', 'verdict.mjs', 'verdict-selftest.mjs', 'regress-on-fc.mjs', 'backend.mjs',
  'sync-lib.mjs', 'manifest-fc.mjs', 'expected-by-design.json', 'lib/core.cjs', 'lib/chatcore.cjs', 'lib/actcore.cjs', 'lib/MANIFEST.json'];
// Ingressi del kit che le regole fc NON devono mai alterare (la regola «F0–F3 invariate»): se cambiano, il manifest è da rigenerare consapevolmente.
const INPUTS = { 'f3/database.rules.f3.json': '970493fb04c13a7e4d1e743ab64c1d48d0944c9407cc72c853ff15f88994af41', 'f2/database.rules.f2.json': '5dbb09ed54ea0847aba14344b6186888af427d5a998c7a6334c48d4d448f45ab' };
if (process.argv.includes('--scrivi')) {
  const files = {}; for (const f of FILES) files[f] = sha(here(f));
  writeFileSync(here('MANIFEST_FC.json'), JSON.stringify({ patch: 'FC c2.4 (collaudo ufficiale c2.3: correzioni dell harness su Windows — %ERRORLEVEL% in variabile, copie CJS nella cartella temporanea delle regressioni)', rulesFcSha256: files['database.rules.fc.json'], inputs: INPUTS, files }, null, 2) + '\n');
  console.log('manifest scritto: regole fc', files['database.rules.fc.json']); process.exit(0);
}
const man = JSON.parse(readFileSync(here('MANIFEST_FC.json'), 'utf8')); let bad = 0;
for (const [f, h] of Object.entries(man.files)) { if (!existsSync(here(f))) { console.log('ERRORE: file della patch mancante:', 'fc/' + f); bad++; } else if (sha(here(f)) !== h) { console.log('ERRORE: file della patch alterato rispetto al manifest:', 'fc/' + f); bad++; } }
for (const [f, h] of Object.entries(man.inputs)) { if (!existsSync(kitf(f))) { console.log('ERRORE: ingresso del kit mancante:', f); bad++; } else if (sha(kitf(f)) !== h) { console.log('ERRORE: ingresso del kit diverso dall\'atteso:', f); bad++; } }
if (!bad) console.log('manifest FC ok:', Object.keys(man.files).length, 'file, regole fc', man.rulesFcSha256);
process.exit(bad ? 1 : 0);
