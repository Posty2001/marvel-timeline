// Esegue la suite sul SIMULATORE (controllo preliminare NON ufficiale; funziona anche senza npm install).
import { spawnSync } from 'node:child_process';
const r = spawnSync(process.execPath, ['--test', new URL('./pairs.rules.test.mjs', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')], { stdio: 'inherit', env: { ...process.env, RULES_BACKEND: 'sim' } });
process.exit(r.status ?? 1);
