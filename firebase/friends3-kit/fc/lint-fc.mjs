// Lint statico (compatibilità col compilatore delle Security Rules) per le regole fc e per quelle di sospensione, senza modificare tests/rules-lint.mjs (baseline).
import { mkdtempSync, mkdirSync, cpSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const kit = fileURLToPath(new URL('..', import.meta.url)); let st = 0;
for (const f of ['fc/database.rules.fc.json', 'fc/database.rules.suspend.json']) {
  const tmp = mkdtempSync(join(tmpdir(), 'fclint-')); mkdirSync(join(tmp, 'tests'));
  cpSync(join(kit, 'tests/rules-lint.mjs'), join(tmp, 'tests/rules-lint.mjs'));
  writeFileSync(join(tmp, 'database.rules.json'), readFileSync(join(kit, f))); writeFileSync(join(tmp, 'package.json'), '{"type":"module"}');
  console.log('--- lint', f); const r = spawnSync(process.execPath, [join(tmp, 'tests/rules-lint.mjs')], { stdio: 'inherit' }); rmSync(tmp, { recursive: true, force: true }); st = st || (r.status ?? 1);
}
process.exit(st);
