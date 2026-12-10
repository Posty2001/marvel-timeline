// Verifica che regole e suite ufficiale coincidano con la baseline congelata (BASELINE_F0.json). Hash con CRLF→LF.
import { readFileSync } from 'node:fs'; import { createHash } from 'node:crypto';
const root = new URL('../', import.meta.url); const b = JSON.parse(readFileSync(new URL('BASELINE_F0.json', root), 'utf8'));
let bad = 0;
for (const [f, want] of Object.entries(b.file)) {
  const got = createHash('sha256').update(readFileSync(new URL(f, root)).toString('latin1').replace(/\r\n/g, '\n'), 'latin1').digest('hex');
  if (got !== want) { bad++; console.error('DIFFERENTE dalla baseline:', f); }
}
if (bad) { console.error(`${bad} file modificati rispetto alla baseline F0: serve motivazione documentata e nuovo collaudo ufficiale.`); process.exit(1); }
console.log(`baseline F0 integra (${Object.keys(b.file).length} file)`);
