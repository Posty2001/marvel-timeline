# Friends 3.0 — configurazione definitiva del progetto Firebase TEST (D12) — predisposizione, NON eseguita
Stato 10/12/2026: nessun progetto creato, nessuna regola pubblicata, nessun collegamento alla produzione (`marvel-timeline-2d97d`), nessun deploy. F1 NON autorizzata. Vincoli: Firebase **Spark**, Realtime Database + Auth, nessun servizio a pagamento, nessuna fatturazione collegata, budget complessivo ≤ 1 €/mese (previsto 0 €).

## Cosa è pronto nel repository (`firebase/friends3-test/`)
- `firebase.json`: usa le regole collaudate del kit (`../friends3-kit/database.rules.json`, nessuna copia → nessuna deriva dalla baseline).
- `.firebaserc.example` e `config.test.example.json`: solo segnaposto; i file reali (`.firebaserc`, `config.test.json`) sono in `.gitignore`.
- `verify-test-config.mjs`: guardia che fallisce se config/`.firebaserc` puntano alla produzione, contengono segnaposti o materiale privato (nessuna rete).

## Azioni dell'utente (console Firebase, account proprio, senza carta)
1. Creare un progetto NUOVO e separato (nome es. `tva-friends3-test`); disattivare Google Analytics; **non** passare a Blaze, **non** collegare fatturazione.
2. Authentication → metodo e-mail/password (D9); in «Domini autorizzati» solo l'host di TEST.
3. Realtime Database → regione `europe-west1`, avvio in **modalità bloccata**.
4. Aggiungere un'app Web e inviarmi **solo** la configurazione pubblica (apiKey, authDomain, databaseURL, projectId, appId). Mai service account né token CLI.
5. Dal PC, in `firebase/friends3-test/`: copiare `.firebaserc.example` in `.firebaserc` con l'ID del progetto TEST, eseguire `node verify-test-config.mjs`, poi `firebase use test` e **verificare** che sia il progetto TEST.
6. Pubblicazione regole (solo dopo la mia conferma di F1 e `npm run baseline` nel kit): `firebase deploy --only database --project <ID-TEST>` — eseguita dall'utente, con progetto esplicito.
7. Impostare in console avvisi/limiti d'uso se disponibili in Spark; riconfermare quote Auth/e-mail (`QUOTE_E_COSTI.md`).

## Cosa farò io dopo l'autorizzazione di F1
Selezione della configurazione per host di TEST (`TEST_HOSTS`, produzione spenta), guardia di build, SDK locale (DT8), test a due contesti sull'emulatore; nessuna pubblicazione di regole.

## Limiti dichiarati
Non posso verificare dalla sandbox la console né la produzione; Spark ha limiti (connessioni simultanee, archiviazione, trasferimento) da riconfermare in console; il passaggio a produzione è una decisione futura separata.
