// Lint statico (compatibilità col compilatore delle Security Rules) per le regole fc e per quelle di sospensione, senza modificare tests/rules-lint.mjs (baseline).
import { mkdtempSync, mkdirSync, cpSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { structureProblems, scopeProblems, indexOnMap } from './rules-structure.mjs';
const kit = fileURLToPath(new URL('..', import.meta.url)); let st = 0;
// 1) AUTOTEST del controllo strutturale: deve rifiutare il difetto che il collaudo ufficiale ha trovato (array appiattito in oggetto) e le sue varianti, e accettare le forme valide.
{ const mk = v => ({ rules: { pairs: { $pid: { chat: { '.read': true, '.indexOn': v, $m: { '.write': true, c: { '.indexOn': ['ts', 'from'] } } } } } } });
  const must = (label, rules, ok) => { const n = structureProblems(rules).length; if ((n === 0) !== ok) { console.error('AUTOTEST LINT FALLITO: ' + label + ' (problemi: ' + n + ')'); process.exit(1); } };
  must('array valido', mk(['ts']), true); must('stringa valida', mk('ts'), true);
  must('oggetto {"0":"ts"} (difetto originale)', mk({ 0: 'ts' }), false); must('array vuoto', mk([]), false); must('elemento non stringa', mk([1]), false);
  must('duplicato', mk(['ts', 'ts']), false); must('null', mk(null), false); must('nome con $', mk(['$x']), false); must('stringa vuota', mk(''), false);
  const nested = mk(['ts']); nested.rules.pairs.$pid.chat.$m.c['.indexOn'] = { 0: 'ts' }; must('difetto in un nodo annidato', nested, false);
  const arr = mk(['ts']); arr.rules.pairs.$pid.chat['.read'] = ['x']; must('array come regola', arr, false);
  const dot = mk(['ts']); dot.rules.pairs.$pid.chat['.foo'] = true; must('proprietà sconosciuta', dot, false);
  const sc = (label, rules, ok) => { const n = scopeProblems(rules).length; if ((n === 0) !== ok) { console.error('AUTOTEST LINT (ambito) FALLITO: ' + label + ' (problemi: ' + n + ')'); process.exit(1); } };
  sc('wildcard definito', { rules: { a: { $x: { '.read': "$x==='1'" } } } }, true); sc('wildcard non definito', { rules: { a: { $x: { '.read': "$y==='1'" } } } }, false);
  sc('wildcard usato fuori dal suo ramo', { rules: { a: { $x: { '.read': true } , '.write': "$x==='1'" } } }, false); sc('due wildcard fratelli', { rules: { a: { $x: { '.read': true }, $y: { '.read': true } } } }, false);
  sc('ombreggiamento', { rules: { a: { $x: { b: { $x: { '.read': true } } } } } }, false); sc('$ di ancoraggio nelle regex ignorato', { rules: { a: { $x: { '.validate': "$x.matches(/^[a-z]{1,4}$/)" } } } }, true);
  console.log('autotest lint strutturale: ok (18 casi)'); }
// 2) Forma delle regole (ricorsiva, anche nei canali a epoche) per fc, sospensione E le baseline F0–F3; fedeltà degli .indexOn di fc rispetto a F3.
for (const f of ['database.rules.json', 'f1/database.rules.f1.json', 'f2/database.rules.f2.json', 'f3/database.rules.f3.json', 'fc/database.rules.fc.json', 'fc/database.rules.suspend.json']) {
  const j = JSON.parse(readFileSync(join(kit, f), 'utf8')), pr = [...structureProblems(j), ...scopeProblems(j)];
  console.log('--- forma', f, pr.length ? pr.length + ' PROBLEMI' : 'ok (' + indexOnMap(j).size + ' .indexOn)'); for (const x of pr) console.error('  ' + x); if (pr.length) st = 1;
}
{ const b = indexOnMap(JSON.parse(readFileSync(join(kit, 'f3/database.rules.f3.json'), 'utf8'))), g = indexOnMap(JSON.parse(readFileSync(join(kit, 'fc/database.rules.fc.json'), 'utf8')));
  for (const [p, v] of b) for (const q of [p, p.replace('/pairs/$pid/', '/pairs/$pid/c/$e/')]) if (g.get(q) !== v) { console.error('.indexOn di fc diverso da F3 in ' + q); st = 1; }
  console.log('.indexOn fc = F3 (legacy + canale a epoche):', st ? 'DIVERSI' : 'ok'); }
for (const f of ['fc/database.rules.fc.json', 'fc/database.rules.suspend.json']) {
  const tmp = mkdtempSync(join(tmpdir(), 'fclint-')); mkdirSync(join(tmp, 'tests'));
  cpSync(join(kit, 'tests/rules-lint.mjs'), join(tmp, 'tests/rules-lint.mjs'));
  writeFileSync(join(tmp, 'database.rules.json'), readFileSync(join(kit, f))); writeFileSync(join(tmp, 'package.json'), '{"type":"module"}');
  console.log('--- lint', f); const r = spawnSync(process.execPath, [join(tmp, 'tests/rules-lint.mjs')], { stdio: 'inherit' }); rmSync(tmp, { recursive: true, force: true }); st = st || (r.status ?? 1);
}
process.exit(st);
