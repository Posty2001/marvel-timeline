// Controllo statico di compatibilità con il compilatore delle Security Rules del Realtime Database.
// Il simulatore accetta qualunque JavaScript; il compilatore ufficiale NO (es. numChildren() non esiste).
// Questo lint rifiuta ogni metodo/proprietà fuori dall'elenco documentato. Non sostituisce l'emulatore.
import { readFileSync } from 'node:fs';
const METHODS = new Set(['val', 'child', 'parent', 'hasChild', 'hasChildren', 'exists', 'getPriority', 'isNumber', 'isString', 'isBoolean',
  'contains', 'beginsWith', 'endsWith', 'replace', 'split', 'toLowerCase', 'toUpperCase', 'matches']);
const PROPS = new Set(['length', 'uid', 'token', 'email_verified', 'provider']);
const GLOBALS = new Set(['auth', 'data', 'newData', 'root', 'now', 'true', 'false', 'null']);
const rules = JSON.parse(readFileSync(new URL('../database.rules.json', import.meta.url), 'utf8'));
let bad = 0, n = 0;
function check(expr, where) {
  n++;
  const s = expr.replace(/'(?:[^'\\]|\\.)*'/g, "''").replace(/\/\^[^/]*\/[a-z]*/g, '""'); // toglie stringhe e regex
  for (const m of s.matchAll(/\.([A-Za-z_]\w*)\s*(\()?/g)) {
    const [, name, call] = m;
    if (call ? !METHODS.has(name) : !PROPS.has(name)) { console.error(`NON SUPPORTATO ${call ? 'metodo' : 'proprietà'} .${name}${call ? '()' : ''} in ${where}`); bad++; }
  }
  for (const m of s.matchAll(/(?<![\w$.])([A-Za-z_]\w*)\b(?!\s*:)/g)) {
    if (!GLOBALS.has(m[1])) { console.error(`identificatore sconosciuto «${m[1]}» in ${where}`); bad++; }
  }
  let d = 0; for (const c of s) { if (c === '(') d++; if (c === ')') d--; if (d < 0) break; } if (d !== 0) { console.error('parentesi non bilanciate in ' + where); bad++; }
}
(function walk(node, path) {
  for (const [k, v] of Object.entries(node)) {
    if (k === '.indexOn') continue;
    if (k.startsWith('.')) { if (typeof v === 'string') check(v, path + '/' + k); else if (typeof v !== 'boolean') { console.error('tipo regola non valido in ' + path + '/' + k); bad++; } }
    else if (v && typeof v === 'object') walk(v, path + '/' + k);
  }
})(rules.rules, '');
console.log(`lint regole: ${n} espressioni controllate, ${bad} problemi`);
process.exit(bad ? 1 : 0);
