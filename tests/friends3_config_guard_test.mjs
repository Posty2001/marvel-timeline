// Test della guardia di configurazione Firebase TEST (F1 preliminare). Dati sintetici, nessuna rete.
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { verifica, TEST } from '../firebase/friends3-test/verify-test-config.mjs';
let ok = 0, ko = 0;
const t = (n, c) => { if (c) ok++; else { ko++; console.log('FAIL', n); } };
const good = { apiKey: 'AIza' + 'A'.repeat(35), authDomain: TEST.authDomain, databaseURL: TEST.databaseURL, projectId: TEST.projectId, appId: '1:123456789:web:abcdef012345', messagingSenderId: '123456789' };
function dir(cfg, rc, fb) {
  const d = mkdtempSync(join(tmpdir(), 'f3cfg-'));
  if (cfg !== null) writeFileSync(join(d, 'config.test.json'), typeof cfg === 'string' ? cfg : JSON.stringify(cfg));
  if (rc !== null) writeFileSync(join(d, '.firebaserc'), JSON.stringify(rc));
  if (fb !== null) writeFileSync(join(d, 'firebase.json'), JSON.stringify(fb));
  return d;
}
const rc = { projects: { default: TEST.projectId } }, fb = { database: { rules: '../friends3-kit/database.rules.json' } };
const run = (c, r = rc, f = fb) => { const d = dir(c, r, f); const x = verifica(d); rmSync(d, { recursive: true }); return x; };
t('valida', run(good).length === 0);
t('config assente FALLISCE', run(null).some(x => /config\.test\.json/.test(x)));
t('.firebaserc assente FALLISCE', run(good, null).length > 0);
t('firebase.json assente FALLISCE', run(good, rc, null).length > 0);
t('produzione', run({ ...good, projectId: 'marvel-timeline-2d97d' }).length > 0);
t('produzione in authDomain', run({ ...good, authDomain: 'marvel-timeline-2d97d.firebaseapp.com' }).length > 0);
t('.firebaserc produzione', run(good, { projects: { default: 'marvel-timeline-2d97d' } }).length > 0);
t('.firebaserc alias misto', run(good, { projects: { default: TEST.projectId, prod: 'altro' } }).length > 0);
t('segnaposto', run({ ...good, apiKey: 'SEGNAPOSTO' }).length > 0);
t('campo mancante', run({ ...good, appId: undefined }).length > 0);
t('regione errata', run({ ...good, databaseURL: 'https://tva-friends-test-default-rtdb.us-central1.firebasedatabase.app' }).length > 0);
t('authDomain errato', run({ ...good, authDomain: 'x.firebaseapp.com' }).length > 0);
t('analytics', run({ ...good, measurementId: 'G-ABC' }).length > 0);
t('materiale privato', run({ ...good, private_key: 'x' }).length > 0);
t('campo non previsto', run({ ...good, foo: 1 }).length > 0);
t('apiKey malformata', run({ ...good, apiKey: 'abc' }).length > 0);
t('appId incoerente', run({ ...good, messagingSenderId: '999' }).length > 0);
t('JSON rotto', run('{non json').length > 0);
t('regole diverse dal kit', run(good, rc, { database: { rules: 'altro.json' } }).length > 0);
console.log(`friends3_config_guard: ${ok} ok, ${ko} falliti`); process.exit(ko ? 1 : 0);
