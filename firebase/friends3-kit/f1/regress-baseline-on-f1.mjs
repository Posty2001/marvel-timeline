// Esegue la suite F0 INTATTA (tests/pairs.rules.test.mjs, 49 voci) contro le regole F1: dimostra che le due aggiunte non rompono nulla.
// Copia i test in una cartella temporanea dove database.rules.json = regole F1. Simulatore (NON ufficiale) salvo --emulator-url già avviato.
import { mkdtempSync, cpSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
const kit = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const tmp = mkdtempSync(join(tmpdir(), 'f1reg-'));
cpSync(join(kit, 'tests'), join(tmp, 'tests'), { recursive: true });
writeFileSync(join(tmp, 'database.rules.json'), readFileSync(join(kit, 'f1/database.rules.f1.json')));
writeFileSync(join(tmp, 'package.json'), '{"type":"module"}');
const r = spawnSync(process.execPath, ['--test', join(tmp, 'tests/pairs.rules.test.mjs')], { stdio: 'inherit', env: { ...process.env, RULES_BACKEND: process.env.RULES_BACKEND || 'sim' } });
rmSync(tmp, { recursive: true, force: true }); process.exit(r.status ?? 1);
