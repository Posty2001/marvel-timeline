// Esegue la suite F2 INTATTA (f2/f2.rules.test.mjs, 14 voci) contro le regole F3: copia temporanea nel kit in cui il file delle regole è quello F3.
// Backend: emulatore ufficiale di default (serve `firebase emulators:exec`); simulatore (NON ufficiale) solo con --sim. Esito atteso: 8 pass, 0 fail.
import { mkdtempSync, writeFileSync, readFileSync, rmSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { parseNodeTest } from '../f1/parse-node-test.mjs';
const kit = fileURLToPath(new URL('..', import.meta.url));
const sim = process.argv.includes('--sim');
if (!sim && !process.env.FIREBASE_DATABASE_EMULATOR_HOST) { console.error('ERRORE: emulatore ufficiale non attivo. Esegui tramite: npx firebase emulators:exec --only database --project demo-tva-friends3 "node f3/regress-f2-on-f3.mjs"'); process.exit(2); }
const tmp = mkdtempSync(join(kit, '.f3reg2-'));
let status = 1;
try {
  const src = readFileSync(join(kit, 'f2', 'f2.rules.test.mjs'), 'utf8');
  if (!src.includes('database.rules.f2.json')) throw new Error('la suite F2 non cita più database.rules.f2.json');
  writeFileSync(join(tmp, 'f2.on.f3.test.mjs'), src.split('./database.rules.f2.json').join('./database.rules.f3.json'));
  copyFileSync(join(kit, 'f3', 'database.rules.f3.json'), join(tmp, 'database.rules.f3.json'));
  for (const f of ['database.rules.json']) copyFileSync(join(kit, f), join(tmp, f));
  writeFileSync(join(tmp, 'package.json'), '{"type":"module"}');
  const r = spawnSync(process.execPath, ['--test', join(tmp, 'f2.on.f3.test.mjs')], { encoding: 'utf8', env: { ...process.env, RULES_BACKEND: sim ? 'sim' : 'emu' } });
  process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || '');
  const res = parseNodeTest(r.stdout); const pass = res ? res.pass : -1, fail = res ? res.fail : -1;
  console.log(`\nREGRESSIONE F2 SULLE REGOLE F3 (${sim ? 'SIMULATORE — NON ufficiale' : 'EMULATORE UFFICIALE'}): pass ${pass}, fail ${fail}`);
  status = r.status === 0 && fail === 0 && pass === 14 ? 0 : 1;
} finally { rmSync(tmp, { recursive: true, force: true }); }
process.exit(status);
