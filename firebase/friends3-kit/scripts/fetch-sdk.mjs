// DT8 — copia locale versionata dell'SDK Firebase (versione bloccata, provenienza, licenza, integrità).
// Uso: npm install && npm run sdk  → scrive vendor/firebase/<versione>/ + PROVENANCE.json (SHA-384 per ogni file).
import { createHash } from 'node:crypto';
import { mkdirSync, copyFileSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
const root = dirname(dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')));
const pkg = JSON.parse(readFileSync(join(root, 'node_modules/firebase/package.json'), 'utf8'));
const files = ['firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-database-compat.js'];
const out = join(root, 'vendor/firebase', pkg.version);
mkdirSync(out, { recursive: true });
const prov = { package: 'firebase', version: pkg.version, source: 'npm registry (pacchetto ufficiale firebase)', license: pkg.license, files: {} };
for (const f of files) {
  const src = join(root, 'node_modules/firebase', f);
  if (!existsSync(src)) throw new Error('File mancante nel pacchetto: ' + f);
  copyFileSync(src, join(out, f));
  prov.files[f] = 'sha384-' + createHash('sha384').update(readFileSync(src)).digest('base64');
}
if (existsSync(join(root, 'node_modules/firebase/LICENSE'))) copyFileSync(join(root, 'node_modules/firebase/LICENSE'), join(out, 'LICENSE'));
writeFileSync(join(out, 'PROVENANCE.json'), JSON.stringify(prov, null, 2));
console.log('SDK copiato in', out); console.log(prov);
