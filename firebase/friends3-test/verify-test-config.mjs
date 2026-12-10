// Guardia anti-errore (D12, F1): la configurazione TEST deve esistere, essere coerente col progetto
// `tva-friends-test` e non poter ricadere sulla PRODUZIONE. Non contatta alcuna rete.
// Uso: node verify-test-config.mjs [--dir <cartella>]   (exit 1 se manca un file richiesto o c'è una violazione)
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
export const PROD_IDS = ['marvel-timeline-2d97d'];
export const TEST = {
  projectId: 'tva-friends-test',
  authDomain: 'tva-friends-test.firebaseapp.com',
  databaseURL: 'https://tva-friends-test-default-rtdb.europe-west1.firebasedatabase.app',
  region: 'europe-west1',
  host: 'tva-archives-test-1110.netlify.app'
};
const PUBLIC_KEYS = ['apiKey', 'authDomain', 'databaseURL', 'projectId', 'appId'];
const OPTIONAL_KEYS = ['storageBucket', 'messagingSenderId', 'measurementId'];
export function verifica(dir) {
  const bad = [];
  const f = n => join(dir, n);
  const need = n => { if (!existsSync(f(n))) { bad.push(`file richiesto assente: ${n}`); return null; } try { return JSON.parse(readFileSync(f(n), 'utf8')); } catch (e) { bad.push(`${n} non è JSON valido`); return null; } };
  const c = need('config.test.json');
  if (c) {
    const all = JSON.stringify(c);
    for (const p of PROD_IDS) if (all.includes(p)) bad.push('config.test.json contiene l\'ID del progetto di PRODUZIONE');
    if (/SEGNAPOSTO|SOSTITUIRE/.test(all)) bad.push('config.test.json contiene ancora segnaposti');
    if (/service_account|private_key|client_secret|refresh_token/.test(all)) bad.push('config.test.json contiene materiale privato');
    for (const k of PUBLIC_KEYS) if (typeof c[k] !== 'string' || !c[k].trim()) bad.push(`config.test.json: campo ${k} mancante`);
    for (const k of Object.keys(c)) if (!PUBLIC_KEYS.includes(k) && !OPTIONAL_KEYS.includes(k) && k !== '_nota') bad.push(`config.test.json: campo non previsto ${k}`);
    if (c.projectId !== TEST.projectId) bad.push(`projectId atteso ${TEST.projectId}`);
    if (c.authDomain !== TEST.authDomain) bad.push(`authDomain atteso ${TEST.authDomain}`);
    if (c.databaseURL !== TEST.databaseURL) bad.push(`databaseURL atteso ${TEST.databaseURL}`);
    if (typeof c.apiKey === 'string' && !/^AIza[0-9A-Za-z_-]{35}$/.test(c.apiKey)) bad.push('apiKey: formato non valido');
    if (typeof c.appId === 'string' && !new RegExp(`^1:\\d+:web:[0-9a-f]+$`).test(c.appId)) bad.push('appId: formato non valido (atteso 1:<numero>:web:<hex>)');
    if (typeof c.messagingSenderId === 'string' && typeof c.appId === 'string' && !c.appId.startsWith(`1:${c.messagingSenderId}:`)) bad.push('messagingSenderId incoerente con appId');
    if (c.measurementId) bad.push('measurementId presente: Google Analytics non autorizzato');
  }
  const r = need('.firebaserc');
  if (r) {
    const ids = Object.values(r.projects || {});
    if (!ids.length) bad.push('.firebaserc senza progetti');
    if (ids.some(i => PROD_IDS.includes(i))) bad.push('.firebaserc punta alla PRODUZIONE');
    if (ids.some(i => i !== TEST.projectId)) bad.push(`.firebaserc: ammesso solo ${TEST.projectId}`);
  }
  const fb = need('firebase.json');
  if (fb && fb.database?.rules !== '../friends3-kit/database.rules.json') bad.push('firebase.json: le regole devono essere quelle del kit collaudato');
  return bad;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--dir');
  const dir = i > 0 ? process.argv[i + 1] : fileURLToPath(new URL('.', import.meta.url));
  const bad = verifica(dir);
  if (bad.length) { console.error('configurazione TEST NON VALIDA:\n- ' + bad.join('\n- ')); process.exit(1); }
  console.log('configurazione TEST: coerente con ' + TEST.projectId + ', nessun fallback alla produzione');
}
