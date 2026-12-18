// Regressione F0–F3 sulle regole fc (R-001). Ogni suite storica gira INTATTA su una copia temporanea con il solo file delle regole sostituito da fc.
// Le uniche voci ammesse in fallimento sono quelle che per COSTRUZIONE contraddicono R-001 (revoca/riattivazione/primo blocco senza rotazione dell'epoca,
// oppure scrittura/lettura dei contenuti sul percorso storico dopo la rotazione): elencate una per una in EXPECTED_BY_DESIGN con il motivo. Qualunque altro fallimento = regressione = esito negativo.
// Uso: node fc/regress-on-fc.mjs <f0|f1|f2|f3> [--sim] [--list]   (emulatore ufficiale: tramite firebase emulators:exec)
import { mkdtempSync, writeFileSync, readFileSync, rmSync, copyFileSync, cpSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
const kit = fileURLToPath(new URL('..', import.meta.url));
const which = process.argv[2], sim = process.argv.includes('--sim'), list = process.argv.includes('--list');
const EXPECTED_BY_DESIGN = JSON.parse(readFileSync(join(kit, 'fc', 'expected-by-design.json'), 'utf8'));
if (!['f0', 'f1', 'f2', 'f3'].includes(which)) { console.error('uso: regress-on-fc.mjs <f0|f1|f2|f3> [--sim]'); process.exit(2); }
if (!sim && !process.env.FIREBASE_DATABASE_EMULATOR_HOST) { console.error('ERRORE: emulatore ufficiale non attivo (usa firebase emulators:exec) oppure --sim (NON ufficiale)'); process.exit(2); }
// Irrobustimento del CLEANUP nelle sole COPIE temporanee delle suite F0–F3 (i file baseline non cambiano): se initializeTestEnvironment fallisce `env` è undefined e
// `await env.cleanup()` produceva un errore secondario («Cannot read properties of undefined (reading 'cleanup')») che nascondeva la causa vera.
const hardenCleanup = t => {
  const A = "after(async () => { await env.cleanup(); });", B = "beforeEach(async () => { await env.clearDatabase(); });";
  if (!t.includes(A) || !t.includes(B)) throw new Error('cleanup della suite non trovato (struttura diversa dall\'attesa)');
  return t.replace(A, "after(async () => { if (env && typeof env.cleanup === 'function') await env.cleanup(); });")
          .replace(B, "beforeEach(async () => { if (!env) throw new Error('ambiente di test non inizializzato: initializeTestEnvironment è fallito (regole rifiutate?)'); await env.clearDatabase(); });");
};
const tmp = mkdtempSync(join(kit, '.fcreg-')); let status = 1;
try {
  const fc = readFileSync(join(kit, 'fc', 'database.rules.fc.json'));
  let entry;
  /* Deviazioni DOCUMENTATE e uniche (le asserzioni dei test restano intatte):
     F0: gli helper close/reopen aggiungono la rotazione di epoca (obbligatoria con fc, R-001); F1-02: come nella regressione F1 su F3, il creatore può rifiutare una richiesta. */
  const ROT = "let __ep = 0; const __e = () => 'EPR' + String(++__ep).padStart(9, '0'); const __r = P => { const e = __e(); return { [P('meta/ep')]: e, [P('eps/' + e)]: true }; };\n";
  if (which === 'f0') { cpSync(join(kit, 'tests'), join(tmp, 'tests'), { recursive: true }); writeFileSync(join(tmp, 'database.rules.json'), fc); entry = join(tmp, 'tests', 'pairs.rules.test.mjs');
    let t = readFileSync(entry, 'utf8'); const o1 = "[P('meta/state')]: 'closed', [P('meta/rev')]: rev });", o2 = "[P('meta/state')]: 'active', [P('meta/rev')]: rev });";
    if (!t.includes(o1) || !t.includes(o2)) throw new Error('helper close/reopen F0 non trovati');
    t = t.replace(o1, "[P('meta/state')]: 'closed', [P('meta/rev')]: rev, ...__r(P) });").replace(o2, "[P('meta/state')]: 'active', [P('meta/rev')]: rev, ...__r(P) });");
    const k = t.indexOf('const close ='); t = t.slice(0, k) + ROT + t.slice(k);
    // F0-08: tutte le asserzioni storiche restano; l'ULTIMA (rilettura del vecchio percorso dopo la riattivazione) è sostituita dal suo equivalente NEGATIVO per le regole fc (storico solo con doppio consenso: FC-07/08/10)
    const L8 = "await assertSucceeds(reopen(a, 3));\n  await assertSucceeds(get(ref(b, P('chat'))));"; if (!t.includes(L8)) throw new Error('F0-08: riga finale non trovata');
    t = t.replace(L8, "await assertSucceeds(reopen(a, 3));\n  await assertFails(get(ref(b, P('chat'))));   /* fc: epoca storica, serve il doppio consenso hist/0 */\n  await assertSucceeds(set(ref(a, P('hist/0/alice')), true)); await assertFails(get(ref(b, P('chat'))));\n  await assertSucceeds(set(ref(b, P('hist/0/bob')), true)); await assertSucceeds(get(ref(b, P('chat'))));   /* fc: con entrambi i consensi lo storico è leggibile */");
    writeFileSync(entry, hardenCleanup(t)); }
  else {
    const name = { f1: 'f1.rules.test.mjs', f2: 'f2.rules.test.mjs', f3: 'f3.rules.test.mjs' }[which], rf = 'database.rules.' + which + '.json';
    let src = readFileSync(join(kit, which, name), 'utf8'); if (!src.includes(rf)) throw new Error('la suite ' + which + ' non cita ' + rf);
    if (which === 'f1') { const OLD = "await assertFails(remove(ref(ctx('alice'), P('join/bob'))));"; if (!src.includes(OLD)) throw new Error('riga F1-02 non trovata'); src = src.split(OLD).join('/* fc: rifiuto della richiesta consentito al creatore (come F3) */'); }
    if (which === 'f1') {   // F1-06: tutte le asserzioni restano; il primo blocco e la chiusura portano la rotazione dell'epoca (obbligatoria con fc)
      const B1 = "await assertSucceeds(set(ref(ctx('alice'), P('block/alice')), true));", C2 = "{ [P('meta/state')]: 'closed', [P('meta/rev')]: 2 }));";
      if (!src.includes(B1) || src.split(C2).length !== 2) throw new Error('F1-06: righe non trovate');
      src = src.replace(B1, "await assertFails(set(ref(ctx('alice'), P('block/alice')), true));   /* fc: primo blocco senza rotazione = vietato */\n  await assertSucceeds(update(ref(ctx('alice')), { [P('block/alice')]: true, [P('meta/ep')]: 'EPBLOCK001', [P('eps/EPBLOCK001')]: true, [P('meta/rev')]: 2 }));");
      const U = "await assertSucceeds(remove(ref(ctx('alice'), P('block/alice'))));\n  await assertSucceeds(get(ref(ctx('bob'), P('card/alice'))));"; if (!src.includes(U)) throw new Error('F1-06: sblocco non trovato');
      src = src.replace(U, "await assertSucceeds(remove(ref(ctx('alice'), P('block/alice'))));\n  await assertFails(get(ref(ctx('bob'), P('card/alice'))));   /* fc: la card storica è nel vecchio canale */\n  const NC = P('card/alice').replace('/card/', '/c/EPBLOCK001/card/'); await assertSucceeds(set(ref(ctx('alice'), NC), CARD({ rev: 2 }))); await assertSucceeds(get(ref(ctx('bob'), NC)));   /* fc: nel canale corrente sì */");
      src = src.replace(C2, "{ [P('meta/state')]: 'closed', [P('meta/rev')]: 3, [P('meta/ep')]: 'EPBLOCK002', [P('eps/EPBLOCK002')]: true }));\n  await assertFails(get(ref(ctx('bob'), NC)));   /* fc: chiuso = revoca immediata anche del canale corrente */"); }
    // Le suite F2/F3 importano le sorgenti con un percorso relativo al repository (../../../friends3/*.js): sul PC dell'utente il repository non c'è.
    // Il percorso viene riscritto verso le copie locali CJS del kit (fc/lib, verificate da sync-lib.mjs); nessun'altra riga delle suite cambia.
    // c2.4: le tre copie CJS vengono copiate anche nella cartella temporanea (chatcore/actcore dipendono da core.cjs; il percorso resta valido anche se il kit e' altrove) e le suite le leggono da li'.
    for (const n of ['core', 'chatcore', 'actcore']) copyFileSync(join(kit, 'fc', 'lib', n + '.cjs'), join(tmp, n + '.cjs'));
    src = src.replace(/new URL\('\.\.\/\.\.\/\.\.\/friends3\/(core|chatcore|actcore)\.js', import\.meta\.url\)/g, (m, n) => "new URL('./" + n + ".cjs', import.meta.url)");
    if (/\.\.\/friends3\/\w+\.js/.test(src)) throw new Error('import verso friends3/ non riscritto');
    src = src.split('./' + rf).join('./database.rules.fc.json'); entry = join(tmp, which + '.on.fc.test.mjs'); writeFileSync(entry, hardenCleanup(src));
    writeFileSync(join(tmp, 'database.rules.fc.json'), fc); copyFileSync(join(kit, 'database.rules.json'), join(tmp, 'database.rules.json'));
    for (const f of readdirSync(join(kit, which))) if (f.endsWith('.json') && f !== rf) copyFileSync(join(kit, which, f), join(tmp, f));
  }
  writeFileSync(join(tmp, 'package.json'), '{"type":"module"}');
  // c2.2: timeout per test (120 s) e per l'intero processo (15 min, poi SIGKILL); --test-force-exit evita che socket/ascoltatori aperti tengano vivo il processo (collaudo del 17/12 rimasto attivo per ore).
  const r = spawnSync(process.execPath, ['--test', '--test-timeout=120000', '--test-force-exit', '--test-reporter=tap', entry], { encoding: 'utf8', env: { ...process.env, RULES_BACKEND: sim ? 'sim' : 'emu' }, cwd: kit, timeout: 900000, killSignal: 'SIGKILL', maxBuffer: 64 * 1024 * 1024 });
  const out = r.stdout || '';
  const interrotto = !!(r.error || r.signal); if (interrotto) console.log(`  PROCESSO INTERROTTO (${r.error ? r.error.code || r.error.message : r.signal}): timeout complessivo di 15 minuti superato o processo terminato; si riporta l'output parziale`); const ok = [], bad = [];
  for (const m of out.matchAll(/^(not ok|ok) \d+ - (.+)$/gm)) (m[1] === 'ok' ? ok : bad).push(m[2].trim());
  const exp = EXPECTED_BY_DESIGN[which] || {}, unexpected = bad.filter(n => !Object.keys(exp).some(k => n.startsWith(k)));
  const missing = Object.keys(exp).filter(k => !bad.some(n => n.startsWith(k)));
  if (list) { console.log(JSON.stringify(bad.map(n => n.slice(0, 90)), null, 1)); }
  console.log(`REGRESSIONE ${which.toUpperCase()} SULLE REGOLE FC (${sim ? 'SIMULATORE — NON ufficiale' : 'EMULATORE UFFICIALE'}): ok ${ok.length}, falliti ${bad.length} (attesi per costruzione ${bad.length - unexpected.length}), regressioni ${unexpected.length}`);
  unexpected.forEach(n => console.log('  REGRESSIONE:', n));
  missing.forEach(k => console.log('  ATTESO ma passato (verificare la voce di EXPECTED_BY_DESIGN):', k));
  const TOT = { f0: 49, f1: 8, f2: 14, f3: 17 }[which]; if (ok.length + bad.length !== TOT) console.log(`  NUMERO DI TEST INATTESO: ${ok.length + bad.length} invece di ${TOT}`);
  status = unexpected.length === 0 && ok.length + bad.length === TOT && !interrotto ? 0 : 1;
  if (status !== 0) { console.log('--- OUTPUT COMPLETO della suite (stdout) ---'); console.log(out); console.log('--- stderr ---'); console.log(r.stderr || ''); }   // il report contiene sempre l'output integrale in caso di esito negativo o interruzione
} finally { rmSync(tmp, { recursive: true, force: true }); }
process.exit(status);
