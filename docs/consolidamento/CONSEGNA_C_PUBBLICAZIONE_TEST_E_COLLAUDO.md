# Consegna C — pubblicazione delle regole FC su Firebase TEST e collaudo reale (procedura, 18/12/2026)

**Stato:** kit FC c2.4 CONGELATO dopo il collaudo ufficiale integrale (118/118, passi 0–9, FC-12c `cancellato-PERMISSION_DENIED`, 0 eventi; riferito dall'utente, confermato da ChatGPT). Pubblicazione autorizzata dall'utente, eseguita da lui. SOLO PROCEDURA per Claude. Nulla è stato pubblicato, nessun deploy, produzione (`marvel-timeline-2d97d`) mai toccata. Pubblica l'utente; Claude non applica regole né deploya. **R-001 resta APERTA** finché il collaudo reale con due account non è superato.

## 0. Cosa è stato verificato e con quali limiti
- Collaudo ufficiale c2.2/c2.3 (riferito dall'utente, verificato da ChatGPT): **118/118 PASS in più esecuzioni**, regole FC invariate (SHA-256 `0602328cca79811b321a05f9880a72ca06f09b5829403a040fc74f7a5325eef1`). **Non** è un collaudo integrale unico del kit definitivo c2.4. FC-12c (regole F3): `cancellato-PERMISSION_DENIED`, 0 eventi, nessun nuovo contenuto divulgato.
- Due difetti dell'harness corretti (c2.4): `%ERRORLEVEL%` in variabile prima della redirezione; copie `core/chatcore/actcore.cjs` nella cartella temporanea. Nel repository sono riscritte da Claude dalla descrizione (i file modificati su Windows non sono stati inviati).
- Il simulatore NON è prova; l'emulatore ufficiale prova le regole, non il client reale. Safari/iPad reali e due account reali: NON eseguiti.

## 1. Prima di pubblicare (PC Windows, cartella `firebase\friends3-kit`)
1. Applica `FC_PATCH_WINDOWS_c2.4.zip` (cartella `fc\`; nessun `npm ci`).
2. **Un'unica esecuzione integrale** `powershell -ExecutionPolicy Bypass -File .\fc\collaudo-fc.ps1` → attesi: passi 0–9 OK, `ESITO-FC … => OK` (26 e 4), regressioni 49/8/14/17, SHA regole fc `0602328c…eef1`. Conserva `fc\ESITO_COLLAUDO_FC.txt` e `fc\OSSERVAZIONE_FC12C.json`. Se qualcosa è NEGATIVO: **non pubblicare**.
3. `npm run baseline` e `node f3\make-rules.mjs --check` (basi F0–F3 e lockfile invariati).
4. Dalla cartella `firebase\friends3-test`: `node verify-test-config.mjs` (il progetto deve essere `tva-friends-test`, mai produzione).

## 2. Salvataggio delle regole attuali (rollback)
Console Firebase → progetto TEST `tva-friends-test` → Realtime Database → **Regole**: copia il testo attuale in un file locale `regole_prima_FC.json` e annota data/ora; la console conserva anche la cronologia delle versioni (ripristinabili). Le regole attualmente pubblicate dovrebbero essere F3 (SHA `970493fb…4af41`): confrontale con `firebase\friends3-kit\f3\database.rules.f3.json`.

## 3. Pubblicazione (solo progetto TEST, a cura dell'utente)
Da `firebase\friends3-test`, con progetto ed esplicita configurazione FC:
```
firebase use tva-friends-test
firebase deploy --only database --project tva-friends-test --config firebase.fc.json
```
(`firebase.fc.json` punta a `..\friends3-kit\fc\database.rules.fc.json`; `firebase.json` resta sulla baseline). Controlla in console che il testo pubblicato coincida con il file FC. **Mai** `--project` diverso da `tva-friends-test`; nessun Blaze/Firestore/Functions/Storage.

## 4. Build dell'app
L'app con client a epoche è la build `20261217-2000-c3` (`NETLIFY_TEST_20261217-2000-c3.zip`; il runtime non è cambiato in c2.2–c2.4): deploy su Netlify TEST a cura dell'utente, **nello stesso intervallo** della pubblicazione delle regole. La compatibilità del client F4 precedente con le regole FC su dati reali non è stata provata: per il collaudo usa **coppie nuove** (nessun Nexus preesistente) e dispositivi con la build c3.

## 5. Collaudo reale (due account verificati: A iPhone, B PC/iPad)
**R-001 (priorità):**
1. A e B creano il Nexus e scambiano messaggi. B lascia la chat aperta e **non** ricarica.
2. A revoca → riattiva (nuovo invito/accettazione). Atteso: B non riceve nulla della nuova sessione sul vecchio ascoltatore; compare «Sessioni precedenti» in Archivio.
3. Storico: nessun accesso con un solo consenso; con doppio consenso lettura in sola lettura; ritirando un consenso si richiude; con blocco attivo mai.
4. Blocco/sblocco, chiusura e riapertura app, rete spenta/riaccesa, backup→ripristino (nessuna riattivazione automatica).
5. Annota per ogni passo: dispositivo, ora, stato mostrato, eventuale `PERMISSION_DENIED` in console.
**Consegna C grafica/funzionale:** Atelier (combinazioni, livelli attivi, colonna a tre colonne ≥1180×600 su iPad orizzontale/PC, matrice ✓/◐/✕), z-order della Tessera, migrazione senza perdita (profilo reale: esegui prima un backup), Friends rev.3 su iPhone/iPad/PC nei tre temi, nessuna sovrapposizione con Miss Minutes.
**Criterio:** R-001 superata solo se tutti i passi 1–4 sono corretti su dispositivi reali; un difetto = nuova correzione, non approvazione.

## 6. Rollback (CORRETTO 18/12/2026)
**Dopo l'attivazione delle epoche FC NON si ripristinano direttamente le regole F3.** F3 non conosce `c/$e`, `eps` né `hist`: riattivarla renderebbe illeggibili/non scrivibili i dati sotto le epoche e riaprirebbe il percorso legacy, con rischio per la privacy (R-001). L'unica misura di emergenza è la **sospensione**: da `firebase\friends3-test`, `firebase deploy --only database --project tva-friends-test --config firebase.suspend.json` (regole `fc\database.rules.suspend.json`, negano ogni lettura/scrittura; blocca anche gli utenti legittimi, quindi solo temporanea). I dati restano intatti. Il ripristino di F3 o di altre regole richiede una decisione esplicita, un'analisi dei dati scritti sotto le epoche e un nuovo collaudo; non è una procedura di rollback. Prima di pubblicare FC la copia delle regole attuali (§2) serve solo come documentazione.

## 7. Cosa invierci
`ESITO_COLLAUDO_FC.txt`, `OSSERVAZIONE_FC12C.json`, esito dei passi del §5 con screenshot/ora, eventuali errori della console del browser. Non inviare password, token, service account.

## 8. Resta fuori
Storico epoche tra dispositivi (riserva, richiede modifica regole dopo collaudo positivo), Consegne D–F, RES-B1…B9, microfasi future, produzione.

---
**Aggiornamento 20/12/2026:** le regole FC risultano **già pubblicate dall'utente** su `tva-friends-test` (riferito dall'utente; Claude non può verificarlo). Il passo «Pubblicazione» di questa procedura non va ripetuto; restano il collaudo reale con due account e il rollback documentato (solo regole di sospensione). R-001 resta APERTA.
