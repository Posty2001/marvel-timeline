// Lint statico (compatibilità col compilatore delle Security Rules) applicato alle regole F1, senza modificare tests/rules-lint.mjs (baseline).
import { mkdtempSync, mkdirSync, cpSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const kit = fileURLToPath(new URL('..', import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), 'f1lint-')); mkdirSync(join(tmp, 'tests'));
cpSync(join(kit, 'tests/rules-lint.mjs'), join(tmp, 'tests/rules-lint.mjs'));
writeFileSync(join(tmp, 'database.rules.json'), readFileSync(join(kit, 'f1/database.rules.f1.json'))); writeFileSync(join(tmp, 'package.json'), '{"type":"module"}');
const r = spawnSync(process.execPath, [join(tmp, 'tests/rules-lint.mjs')], { stdio: 'inherit' }); rmSync(tmp, { recursive: true, force: true }); process.exit(r.status ?? 1);
