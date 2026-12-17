// c2.3 - Verdetto di una suite `node --test`, indipendente da PowerShell e dalla codifica. Riepilogo SOLO ASCII.
// Uso: node fc/verdict.mjs <file-log> --attesi N [--exit E]      (exit 0 = OK, 1 = NEGATIVO)
// Regole (tutte obbligatorie): riepilogo TAP riconosciuto ("# pass N", "# fail M"); pass == attesi; fail == 0; nessun "not ok"; cancelled/todo/skipped == 0 se presenti; exit code (se passato) == 0.
// Se il riepilogo manca o e' illeggibile il verdetto e' NEGATIVO (mai un valore inventato). Tollera il mojibake di PowerShell 5.1 (UTF-8 riletto come ANSI: "â„¹" per "ℹ", "âœ”" per "✔").
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function normalizza(testo) {
  let t = String(testo || '').replace(/^\uFEFF/, '').replace(/\u001b\[[0-9;]*[A-Za-z]/g, '').replace(/\r/g, '');
  const mojibake = [['â„¹', 'ℹ'], ['âœ”', '✔'], ['âœ–', '✖'], ['âœ“', '✓'], ['âœ—', '✗']];
  for (const [a, b] of mojibake) t = t.split(a).join(b);
  return t;
}

export function leggi(testo) {
  const t = normalizza(testo);
  const num = k => { const m = new RegExp('^\\s*(?:#|ℹ|\\u2139\\uFE0F?|i)\\s+' + k + '\\s+(\\d+)\\s*$', 'm').exec(t); return m ? +m[1] : null; };
  const notOk = (t.match(/^\s*not ok \d+/gm) || []).length;
  const ko = (t.match(/^\s*(?:✖|✗)\s/gm) || []).length;
  return { tests: num('tests'), pass: num('pass'), fail: num('fail'), cancelled: num('cancelled'), skipped: num('skipped'), todo: num('todo'), notOk, ko };
}

export function verdetto(testo, attesi, exitCode) {
  const r = leggi(testo); const motivi = [];
  if (r.pass === null || r.fail === null) motivi.push('riepilogo non riconosciuto');
  else {
    if (r.pass !== attesi) motivi.push(`pass ${r.pass} diverso da ${attesi}`);
    if (r.fail !== 0) motivi.push(`fail ${r.fail}`);
  }
  if (r.notOk) motivi.push(`${r.notOk} righe "not ok"`);
  if (r.ko) motivi.push(`${r.ko} righe di errore`);
  for (const k of ['cancelled', 'skipped', 'todo']) if (r[k]) motivi.push(`${k} ${r[k]}`);
  if (exitCode !== undefined && exitCode !== null && Number(exitCode) !== 0) motivi.push(`exit code ${exitCode}`);
  if (exitCode === undefined || exitCode === null || Number.isNaN(Number(exitCode))) { /* exit non disponibile: il verdetto si basa sul riepilogo */ }
  const ok = motivi.length === 0;
  const riga = `ESITO-FC passati=${r.pass ?? '?'} falliti=${r.fail ?? '?'} attesi=${attesi} exit=${exitCode ?? 'n/d'} => ${ok ? 'OK' : 'NEGATIVO (' + motivi.join('; ') + ')'}`;
  return { ok, riga };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2); const file = a[0];
  const val = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
  const attesi = Number(val('--attesi')); const ex = val('--exit');
  if (!file || !Number.isFinite(attesi)) { console.log('uso: node fc/verdict.mjs <file-log> --attesi N [--exit E]'); process.exit(2); }
  let testo = ''; try { testo = readFileSync(file); testo = Buffer.isBuffer(testo) ? testo.toString('utf8') : testo; } catch (e) { console.log('ESITO-FC NEGATIVO (log illeggibile: ' + e.code + ')'); process.exit(1); }
  const v = verdetto(testo, attesi, ex === undefined ? undefined : Number(String(ex).trim()));
  console.log(v.riga); process.exit(v.ok ? 0 : 1);
}
