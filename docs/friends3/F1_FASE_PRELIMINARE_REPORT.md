# Friends 3.0 — F1, fase preliminare (10/12/2026)

Esito: **BLOCCATA su un controllo** (configurazione web pubblica non ricevuta). Nessuna integrazione F1 avviata; nessuna regola modificata; produzione non toccata; nessun deploy.

| # | Controllo | Esito | Evidenza |
|---|---|---|---|
| a | Coerenza identificatori TEST | **NON verificabile** | Mancano `apiKey` e `appId` (la config «allegata» non è nel messaggio né in `/mnt/user-data/uploads`). Verificati a livello di guardia: projectId `tva-friends-test`, authDomain `tva-friends-test.firebaseapp.com`, databaseURL `https://tva-friends-test-default-rtdb.europe-west1.firebasedatabase.app` (regione europe-west1). |
| b | Nessun fallback alla produzione | **Guardia pronta** | `firebase/friends3-test/verify-test-config.mjs`: rifiuta `marvel-timeline-2d97d` in qualunque campo e in `.firebaserc`; ammette solo `tva-friends-test`. Il codice F1 userà SOLO la config TEST e solo su `TEST_HOSTS`. |
| c | Verificatore fallisce se mancano i file | **Fatto** | Ora exit 1 se mancano `config.test.json`, `.firebaserc`, `firebase.json`; controlla identificatori, regione, formato apiKey/appId, `measurementId` vietato (niente Analytics), regole = quelle del kit. Test: `node tests/friends3_config_guard_test.mjs` → 19/19. Oggi `node verify-test-config.mjs` esce con 1 (file assenti) — corretto. |
| d | Regole online = baseline | **Da evidenziare dall'utente** | Non accessibili dalla sandbox. File di riferimento: `firebase/friends3-kit/database.rules.json`, SHA-256 `23abe3c2d6df3ed761d1ff2b4230aa5942fbf40644cf8c361007e163ac36b4de` (LF = raw). Serve export/screenshot della scheda Regole o il JSON pubblicato per confrontarlo. |
| e | `package-lock.json` originale | **Fatto** (commit `8f4ec8a`) | SHA-256 `02bb658c…7696`. |
| f | Vulnerabilità dipendenze | **Analizzate** | v. sotto. |
| g | Piano Spark, nessun servizio a pagamento | **Da confermare dall'utente** | Non verificabile dalla sandbox. |
| h | Baseline 49/49 | **Preservata** | Regole, test e lock non modificati (`npm run baseline`). |

## f) `npm audit` (da `package-lock.json`, 33 voci: 20 moderate, 12 high, 1 critical)

Classificazione per albero di dipendenze (calcolata dal lock):

- **Solo strumenti locali** (`firebase-tools`, 20 voci, incl. l'unica *critical*: `tar`): eseguiti solo sul PC dell'utente per l'emulatore; non entrano mai nel runtime né nel pacchetto Netlify. Rischio: estrazione di archivi non fidati → non ne usiamo.
- **Albero del pacchetto `firebase` 10.13.0** (12 voci: `undici`, `@fastify/busboy`, `@grpc/grpc-js`, `@firebase/auth|functions|storage|firestore`): tutte arrivano da `undici` (fetch lato **Node**) e `@grpc/grpc-js` (Firestore lato Node). **Verificato sui file che distribuiremo**: `firebase-app-compat.js`, `firebase-auth-compat.js`, `firebase-database-compat.js` (browser, copiati da `scripts/fetch-sdk.mjs`) non contengono né `undici` né `grpc` (grep sui file installati con `npm ci --ignore-scripts` in cartella temporanea; la sola occorrenza «firestore» in app-compat è il nome-etichetta del registro versioni). Quindi **nessuna** di queste 12 vulnerabilità è raggiungibile nel codice servito ai browser.
- 1 voce su `@firebase/rules-unit-testing` (solo test).

Decisioni: nessun `npm audit fix --force`, nessun aggiornamento (firebase 13.x è major; romperebbe la baseline collaudata). Revisione dell'SDK solo con motivazione + nuova baseline. Residuo accettato e dichiarato: l'SDK servito è 10.13.0 (compat, solo App+Auth+Database); i suoi advisory propri, se ne emergono, vanno rivalutati.

## Aggiornamento 10/12 11:45
- (a) **Superato**: config web pubblica ricevuta (apiKey, appId 1:1036213079494:web:…, messagingSenderId, storageBucket); `node firebase/friends3-test/verify-test-config.mjs` → exit 0. `config.test.json` e `.firebaserc` restano fuori da git. `measurementId` escluso; `storageBucket` presente ma Storage NON usato.
- (d) **Superato**: regole pubblicate (incollate dall'utente) confrontate con `firebase/friends3-kit/database.rules.json`: uguaglianza semantica JSON verificata, hash canonico identico (`5666ed27…`). Il confronto prova il contenuto, non che il testo sia quello attivo ora nel database (evidenza fornita dall'utente).
- (g) **Ancora aperto**: conferma piano Spark / nessuna fatturazione / nessun Analytics, da fornire dall'utente. F1 resta subordinata a questo controllo.

## Aggiornamento 10/12 (post-autorizzazione)
Piano Spark, assenza di fatturazione e di Analytics **confermati dall'utente** («confermo»). F1 avviata e consegnata in TEST: vedi `F1_REPORT.md`.
