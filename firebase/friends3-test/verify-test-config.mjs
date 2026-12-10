// Guardia anti-errore (D12): rifiuta config/.firebaserc se puntano alla produzione o sono segnaposto. Non contatta alcuna rete.
import { readFileSync, existsSync } from 'node:fs';
const PROD = 'marvel-timeline-2d97d'; let bad = [];
const here = f => new URL(f, import.meta.url);
if (existsSync(here('config.test.json'))) {
  const c = JSON.parse(readFileSync(here('config.test.json'), 'utf8'));
  const all = JSON.stringify(c);
  if (all.includes(PROD)) bad.push('config.test.json contiene l\'ID del progetto di PRODUZIONE');
  if (/SEGNAPOSTO/.test(all)) bad.push('config.test.json contiene ancora segnaposti');
  if (/service_account|private_key|client_secret/.test(all)) bad.push('config.test.json contiene materiale privato');
  if (!/^https:\/\/[a-z0-9-]+-default-rtdb\.[a-z0-9-]+\.firebasedatabase\.app$/.test(c.databaseURL || '') && !/^https:\/\/[a-z0-9-]+\.firebaseio\.com$/.test(c.databaseURL || '')) bad.push('databaseURL non valido');
} else console.log('config.test.json assente (atteso finché l\'utente non crea il progetto TEST)');
if (existsSync(here('.firebaserc'))) {
  const r = JSON.parse(readFileSync(here('.firebaserc'), 'utf8')); const ids = Object.values(r.projects || {});
  if (ids.includes(PROD)) bad.push('.firebaserc punta alla PRODUZIONE');
  if (ids.some(i => /SOSTITUIRE|SEGNAPOSTO/.test(i))) bad.push('.firebaserc contiene segnaposti');
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); } console.log('configurazione TEST: nessuna violazione');
