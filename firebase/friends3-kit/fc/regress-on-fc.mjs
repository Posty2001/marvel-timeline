// Regressione F0–F3 sulle regole fc (R-001). Ogni suite storica gira INTATTA su una copia temporanea con il solo file delle regole sostituito da fc.
// Le uniche voci ammesse in fallimento sono quelle che per COSTRUZIONE contraddicono R-001 (revoca/riattivazione/primo blocco senza rotazione dell'epoca,
// oppure scrittura/lettura dei contenuti sul percorso storico dopo la rotazione): elencate una per una in EXPECTED_BY_DESIGN con il motivo. Qualunque altro fallimento = regressione = esito negativo.
// Uso: node fc/regress-on-fc.mjs <f0|f1|f2|f3> [--sim] [--list]   (emulatore ufficiale: tramite firebase emulators:exec)
import { mkdtempSync, writeFileSync, readFileSync, rmSync, copyFileSync, cpSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const kit = fileURLToPath(new URL('..', import.meta.url));
const which = process.argv[2], sim = process.argv.includes('--sim'), list = process.argv.includes('--list');
const EXPECTED_BY_DESIGN = JSON.parse(readFileSync(join(kit, 'fc', 'expected-by-design.json'), 'utf8'));
if (!['f0', 'f1', 'f2', 'f3'].includes(which)) { console.error('uso: regress-on-fc.mjs <f0|f1|f2|f3> [--sim]'); process.exit(2); }
if (!sim && !process.env.FIREBASE_DATABASE_EMULATOR_HOST) { console.error('ERRORE: emulatore ufficiale non attivo (usa firebase emulators:exec) oppure --sim (NON ufficiale)'); process.exit(2); }
const tmp = mkdtempSync(join(kit, '.fcreg-')); let status = 1;
try {
  const fc = readFileSync(join(kit, 'fc', 'database.rules.fc.json'));
  let entry;
  /* Deviazioni DOCUMENTATE e uniche (le asserzioni dei test restano intatte):
     F0: gli helper close/reopen aggiungono la rotazione di epoca (obbligatoria con fc, R-001); F1-02: come nella regressione F1 su F3, il creatore può rifiutare una richiesta. */
  const ROT = "let __ep = 0; const __e = () => 'EPR' + String(++__ep).padStart(9, '0');\n";
  if (which === 'f0') { cpSync(join(kit, 'tests'), join(tmp, 'tests'), { recursive: true }); writeFileSync(join(tmp, 'database.rules.json'), fc); entry = join(tmp, 'tests', 'pairs.rules.test.mjs');
    let t = readFileSync(entry, 'utf8'); const o1 = "[P('meta/state')]: 'closed', [P('meta/rev')]: rev });", o2 = "[P('meta/state')]: 'active', [P('meta/rev')]: rev });";
    if (!t.includes(o1) || !t.includes(o2)) throw new Error('helper close/reopen F0 non trovati');
    t = t.replace(o1, "[P('meta/state')]: 'closed', [P('meta/rev')]: rev, [P('meta/ep')]: __e() });").replace(o2, "[P('meta/state')]: 'active', [P('meta/rev')]: rev, [P('meta/ep')]: __e() });");
    const k = t.indexOf('const close ='); t = t.slice(0, k) + ROT + t.slice(k); writeFileSync(entry, t); }
  else {
    const name = { f1: 'f1.rules.test.mjs', f2: 'f2.rules.test.mjs', f3: 'f3.rules.test.mjs' }[which], rf = 'database.rules.' + which + '.json';
    let src = readFileSync(join(kit, which, name), 'utf8'); if (!src.includes(rf)) throw new Error('la suite ' + which + ' non cita ' + rf);
    if (which === 'f1') { const OLD = "await assertFails(remove(ref(ctx('alice'), P('join/bob'))));"; if (!src.includes(OLD)) throw new Error('riga F1-02 non trovata'); src = src.split(OLD).join('/* fc: rifiuto della richiesta consentito al creatore (come F3) */'); }
    src = src.split('./' + rf).join('./database.rules.fc.json'); entry = join(tmp, which + '.on.fc.test.mjs'); writeFileSync(entry, src);
    writeFileSync(join(tmp, 'database.rules.fc.json'), fc); copyFileSync(join(kit, 'database.rules.json'), join(tmp, 'database.rules.json'));
    for (const f of readdirSync(join(kit, which))) if (f.endsWith('.json') && f !== rf) copyFileSync(join(kit, which, f), join(tmp, f));
  }
  writeFileSync(join(tmp, 'package.json'), '{"type":"module"}');
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', entry], { encoding: 'utf8', env: { ...process.env, RULES_BACKEND: sim ? 'sim' : 'emu' }, cwd: kit });
  const out = r.stdout || ''; const ok = [], bad = [];
  for (const m of out.matchAll(/^(not ok|ok) \d+ - (.+)$/gm)) (m[1] === 'ok' ? ok : bad).push(m[2].trim());
  const exp = EXPECTED_BY_DESIGN[which] || {}, unexpected = bad.filter(n => !Object.keys(exp).some(k => n.startsWith(k)));
  const missing = Object.keys(exp).filter(k => !bad.some(n => n.startsWith(k)));
  if (list) { console.log(JSON.stringify(bad.map(n => n.slice(0, 90)), null, 1)); }
  console.log(`REGRESSIONE ${which.toUpperCase()} SULLE REGOLE FC (${sim ? 'SIMULATORE — NON ufficiale' : 'EMULATORE UFFICIALE'}): ok ${ok.length}, falliti ${bad.length} (attesi per costruzione ${bad.length - unexpected.length}), regressioni ${unexpected.length}`);
  unexpected.forEach(n => console.log('  REGRESSIONE:', n));
  missing.forEach(k => console.log('  ATTESO ma passato (verificare la voce di EXPECTED_BY_DESIGN):', k));
  const TOT = { f0: 49, f1: 8, f2: 14, f3: 17 }[which]; if (ok.length + bad.length !== TOT) console.log(`  NUMERO DI TEST INATTESO: ${ok.length + bad.length} invece di ${TOT}`);
  status = unexpected.length === 0 && ok.length + bad.length === TOT ? 0 : 1;
} finally { rmSync(tmp, { recursive: true, force: true }); }
process.exit(status);
