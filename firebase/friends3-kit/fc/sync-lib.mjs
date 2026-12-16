// Copie locali CJS delle sorgenti di friends3/ usate dai test (il kit installato sul PC non ha il repository accanto).
// Uso: node fc/sync-lib.mjs --scrivi   (nel repository: copia friends3/{core,chatcore,actcore}.js in fc/lib/*.cjs e scrive MANIFEST.json)
//      node fc/sync-lib.mjs --check    (ovunque: verifica gli SHA-256 delle copie contro MANIFEST.json; nel repository verifica anche la coincidenza con le sorgenti)
import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const lib = n => fileURLToPath(new URL('./lib/' + n, import.meta.url)), src = n => fileURLToPath(new URL('../../../friends3/' + n + '.js', import.meta.url));
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex'), NAMES = ['core', 'chatcore', 'actcore'];
if (process.argv.includes('--scrivi')) { const m = {}; for (const n of NAMES) { copyFileSync(src(n), lib(n + '.cjs')); m[n + '.cjs'] = sha(lib(n + '.cjs')); } writeFileSync(lib('MANIFEST.json'), JSON.stringify(m, null, 2) + '\n'); console.log('copie scritte', m); process.exit(0); }
const man = JSON.parse(readFileSync(lib('MANIFEST.json'), 'utf8')); let bad = 0;
for (const n of NAMES) { const f = lib(n + '.cjs'); if (!existsSync(f) || sha(f) !== man[n + '.cjs']) { console.log('ERRORE: copia locale alterata o mancante:', n + '.cjs'); bad++; } else if (existsSync(src(n)) && sha(src(n)) !== man[n + '.cjs']) { console.log('ERRORE: la copia locale non coincide con la sorgente del repository:', n); bad++; } else console.log('ok', n + '.cjs', man[n + '.cjs'].slice(0, 12), existsSync(src(n)) ? '(= sorgente del repository)' : '(repository non presente: verificato il solo manifest)'); }
process.exit(bad ? 1 : 0);
