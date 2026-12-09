# Kit riproducibile — regole Friends 3.0 + copia locale SDK (DT8/DT9)

**Stato: NON ESEGUITO.** La sandbox di sviluppo non raggiunge il registro npm (HTTP 403) né può avviare l'emulatore ufficiale Firebase. Nessuna verifica di questo kit va dichiarata superata finché non esiste un report firmato (vedi `REPORT_TEMPLATE.md`). Le regole in `database.rules.json` sono una **proposta**, non applicate a nessun progetto Firebase.

## Requisiti (PC Windows dell'utente)
- Node.js 20 LTS o superiore (`node -v`)
- Java 11+ (richiesto dall'emulatore: `java -version`)
- Nessun account Firebase e nessuna chiave: l'emulatore usa il progetto fittizio `demo-tva-friends3`.

## Comandi (PowerShell o terminale, dalla cartella `firebase/friends3-kit`)
```
npm install            # dipendenze con versioni BLOCCATE (package.json)
npm test               # avvia l'emulatore Realtime Database ed esegue tests/pairs.rules.test.mjs
npm run sdk            # DT8: copia locale dell'SDK in vendor/firebase/<versione>/ + PROVENANCE.json (SHA-384)
```
Se `npm test` non parte: controllare Java, poi eseguire `npx firebase emulators:start --only database --project demo-tva-friends3` e in un secondo terminale `node --test tests/pairs.rules.test.mjs`.

## Che cosa dimostrano i 10 test (se passano)
Creazione atomica con e-mail verificata · invito monouso con accettazione + conferma del creatore · scadenza · concorrenza (un solo membro entra) · autore e ts immutabili, nessuna modifica altrui, nessuna cancellazione fisica, tombstone non ripristinabile · reazioni/letture solo proprie · estranei esclusi · uscita con revoca immediata e riattivazione solo con doppio consenso, nuova revisione e senza blocco · blocco · nessun terzo membro.

## Che cosa NON dimostrano
Coda offline persistente e dedupe (lato app, da verificare in F1 su Safari reale), ordine dei messaggi fuori sequenza, quote reali, comportamento su iPhone/iPad, `onDisconnect`, cancellazione dell'account. Un simulatore di regole non sostituisce l'emulatore.

## Dopo l'esecuzione
Compilare `REPORT_TEMPLATE.md` (comando, data, esito per test, versione Node/Java/firebase-tools) e consegnarlo: solo allora la riga «Test regole» potrà passare da «NON ESEGUITO» a «verificato con emulatore».
