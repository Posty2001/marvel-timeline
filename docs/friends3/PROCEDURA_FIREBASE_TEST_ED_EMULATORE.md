# Friends 3.0 — Procedura esatta: progetto Firebase TEST ed emulatore ufficiale

**Questa procedura NON è stata eseguita** (nessuna configurazione Firebase reale in F0). La esegue l'utente, sul proprio PC Windows, quando decide. Non tocca la produzione. I risultati dei simulatori **non** valgono come verifica dell'emulatore ufficiale.

## A. Progetto Firebase TEST (console web, nessuna carta)
1. Apri `https://console.firebase.google.com` con l'account Google che usi per il progetto. **Non aprire né modificare il progetto di produzione.**
2. **Crea progetto** → nome `tva-friends-test` (l'ID può cambiare: annotalo) → **disattiva Google Analytics** → Crea.
3. Verifica in basso a sinistra il piano **Spark** (gratuito). **Non cliccare «Upgrade»** e non collegare mai metodi di pagamento: senza Blaze nessun addebito è possibile.
4. **Build → Authentication → Inizia → Metodo di accesso → E-mail/password → Abilita** (lascia disattivato «link via e-mail»). Poi **Impostazioni → Domini autorizzati**: lascia `localhost` e aggiungi **solo** l'host di TEST (Netlify TEST); non aggiungere il dominio di produzione.
5. **Build → Realtime Database → Crea database** → località **`europe-west1` (Belgio)** → modalità **bloccata** (regole `{".read":false,".write":false}`). Non pubblicare regole finché non sono state superate sull'emulatore.
6. **Impostazioni progetto → Le tue app → Web (`</>`)** → registra l'app `tva-friends-test-web` **senza** Hosting → copia l'oggetto `firebaseConfig` (apiKey, authDomain, databaseURL, projectId, appId…).
7. **Mandami solo quell'oggetto `firebaseConfig`** (è pubblico per natura). **Mai** inviare password, chiavi di servizio (`serviceAccount`), token o l'e-mail dell'account.
8. Non abilitare altri servizi (Firestore, Functions, Storage, Hosting, App Check non richiesto in F1).
Esito atteso: progetto Spark con Auth e-mail/password + RTDB bloccato, dominio TEST autorizzato.

## B. Emulatore ufficiale — installazione (Windows, PowerShell)
Prerequisiti (documentazione Firebase): **Node.js LTS** e **Java JDK** (minimo 11; se `firebase-tools` segnala una versione più alta, installa il JDK 21 Temurin).
1. Installa Node LTS da `https://nodejs.org` → riapri PowerShell → `node -v` e `npm -v` (atteso Node ≥ 20).
2. Installa Temurin JDK 21 da `https://adoptium.net` → riapri PowerShell → `java -version`.
3. Scarica/clona il repository sul branch `test/tva-archives` e vai alla cartella: `cd percorso\marvel-timeline\firebase\emulator`.
4. `npm install` (installa `firebase-tools 13.29.1`, `@firebase/rules-unit-testing 3.0.4`, `firebase 10.13.0` già fissati in `package.json`).
5. Primo avvio di prova (nessun account): `npx firebase emulators:start --only database --project demo-tva-test` → atteso «Database Emulator running on 127.0.0.1:9000»; ferma con Ctrl+C. Il prefisso `demo-` garantisce che nulla venga inviato a un progetto reale.

## C. Esecuzione dei test sulle regole (quando esisteranno, F1)
1. `npm run merge` — unisce le regole proposte (si ferma se alterano nodi esistenti).
2. `npm test` — equivale a `firebase emulators:exec --only database --project demo-tva-test "node --test <file>.rules.test.mjs"`; in F1 si aggiunge il file `pairs.rules.test.mjs` con la matrice di `SICUREZZA_E_TEST_EMULATORE.md` + «due conferme concorrenti», «terzo membro», «invito scaduto/riusato», «messaggio create-only», «tombstone solo del mittente», «`state:closed` irreversibile».
3. Salva l'output completo: `npm test *> esito_emulatore.txt` (PowerShell) e invialo. **Criterio**: tutti PASS, nessun test saltato. Un solo FAIL = regola non approvata.

## D. Calcolo SRI degli script Firebase (dal PC)
Per ognuno dei tre file `firebase-app-compat.js`, `firebase-auth-compat.js`, `firebase-database-compat.js` alla versione `10.13.0` (URL `https://www.gstatic.com/firebasejs/10.13.0/<file>`): `Invoke-WebRequest -Uri <url> -OutFile <file>` poi, con OpenSSL (o Git Bash): `openssl dgst -sha384 -binary <file> | openssl base64 -A`. Invia i tre hash (nessun dato personale). In alternativa si adotta la copia locale dei file nel repository.

## E. Cosa fa Claude e cosa no
Claude **prepara** regole, test e codice; **non** crea/modifica progetti Firebase, **non** applica regole online, **non** esegue deploy. Dopo l'invio della configurazione web, lavora solo sul branch `test/tva-archives` con config selezionata per host TEST.

## F. Limite noto di questa sandbox
`npm install` verso `registry.npmjs.org` → HTTP 403 dal proxy; Java/emulatore non installabili qui. Perciò la matrice sull'emulatore va eseguita sul PC dell'utente (oppure con una futura autorizzazione di rete esplicita).

> ⚠ **Aggiornamento F0 Security Audit (09/12)**: la procedura operativa valida per l'emulatore è `firebase/friends3-kit/RUN.md` (progetto fittizio `demo-tva-friends3`, 46 test, `npm install` → `package-lock.json` da committare). Le sezioni sopra che citano `demo-tva-test` o il calcolo SRI degli script `gstatic` sono **superate** (DT8: copia locale dell'SDK con `npm run sdk`). Nessun SRI su gstatic.