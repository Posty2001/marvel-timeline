# Kit riproducibile — regole Friends 3.0 (F0 Security Audit) + copia locale SDK (DT8/DT9)

**Stato: emulatore ufficiale NON ESEGUITO.** La sandbox di sviluppo non raggiunge il registro npm (HTTP 403): non è stato possibile installare `firebase-tools`, né generare `package-lock.json`, né avviare l'emulatore. Le regole in `database.rules.json` sono una **proposta**, non applicata a nessun progetto Firebase. Nessun test va dichiarato «superato» finché non esiste il report dell'emulatore compilato (`REPORT_TEMPLATE.md`).

Cosa è stato eseguito davvero (e cosa no) → tabella in fondo.

## Requisiti (PC Windows)
Node.js 20 LTS o superiore (`node -v`), Java 11+ (`java -version`). Nessun account Firebase, nessuna chiave: progetto fittizio `demo-tva-friends3`.

## Procedura (PowerShell, dalla cartella `firebase/friends3-kit`)
```
npm install      # 1ª volta: installa le versioni bloccate in package.json e CREA package-lock.json → committarlo (poi usare «npm ci»)
npm test         # EMULATORE UFFICIALE: avvia il Realtime Database locale ed esegue tests/pairs.rules.test.mjs (46 test)
npm run sdk      # DT8: copia locale dell'SDK in vendor/firebase/<versione>/ + PROVENANCE.json (SHA-384)
```
Se `npm test` non parte: verificare Java; poi `npx firebase emulators:start --only database --project demo-tva-friends3` e, in un secondo terminale, `node --test tests/pairs.rules.test.mjs`.
Controllo preliminare senza installazioni (NON ufficiale): `npm run test:sim` (simulatore minimo `tests/sim-backend.mjs`).

## Ipotesi che l'emulatore deve confermare (se uno di questi test fallisce, correggere le regole, non il test)
1. In un aggiornamento multi-percorso `newData.parent()/child()` riflette l'**intero** risultato atomico (usato per accoppiare membro↔invito↔partner e messaggio↔contatore).
2. I `.validate` degli antenati del percorso scritto sono valutati; non sono valutati sui valori `null` (per questo le cancellazioni sono controllate da `.write`).
3. `.write` si propaga ai discendenti (un antenato che concede basta): per questo le reazioni stanno in `rx/` e non sotto il messaggio.
4. Confronti con `null` nelle regole falliscono; il simulatore (JS) è più permissivo in quel punto.

## Cosa copre la suite (46 test)
01–10 test della consegna precedente (adattati) · 11 riattivazione legata alla revisione (consensi per `meta/rev`, ≥ 2 cicli consecutivi, consensi obsoleti) · 12 blocco (taglia chat/reazioni/letture/contatore/archivio per entrambi; sblocco; conferme/richieste) · 13 inviti e membri (scritture separate o parziali, richiedente errato, scadenza dopo l'accettazione, usato/revocato/altra coppia, 24 h effettive, concorrenza, membri e partner immutabili, nessun «squatting») · 14 reazioni separate (`rx/<mid>/<uid>`; nessun accesso altrui via messaggio, nodo o riscrittura) · 15 messaggi (ed valido e crescente, autore/ts/risposta immutabili, tombstone congelato, riscrittura dell'intero messaggio, forma e id) · 16 limite 20.000, contatore accoppiato, concorrenza alla soglia, ticket di archiviazione con doppia conferma, cancellazione fisica solo entro `upTo`/`n`, ripresa dopo la liberazione · 17–18 indice utente e default negato.

## Cosa NON è implementato (resta F2) e cosa NON dimostrano i test
- **Limite 20.000, contatore e protocollo di archiviazione**: sono implementati **a livello di regole** (impossibile superare la soglia o cancellare fisicamente senza ticket verificato da entrambi). Le **operazioni lato app** — costruire l'archivio, calcolare l'hash, mostrare la conferma, ritentare l'invio dopo un rifiuto per concorrenza sul contatore — sono **pianificate per F2** e non esistono. L'hash non è verificabile dal server (le regole non leggono il file): la «verifica» è la doppia conferma dei due membri.
- Orologio: i timestamp lato client sono tollerati fino a +5 min nel futuro; l'invito usa `now` del server (il client deve calcolare `exp` con `.info/serverTimeOffset`, ≤ 24 h).
- Coda offline persistente e dedupe, ordine dei messaggi fuori sequenza, quote reali, Safari/iPhone/iPad, `onDisconnect`, cancellazione dell'account.

## Stato per componente
| Componente | Scritto | Eseguito | Superato | Non eseguibile qui |
|---|---|---|---|---|
| Regole `database.rules.json` (JSON valido, parentesi bilanciate) | sì | sì (controllo sintattico) | sì | — |
| Suite 46 test su **simulatore** | sì | sì (46/46) | sì (46/46, evidenza non ufficiale) | — |
| Mutazioni di prova sulle regole (7) | sì | sì | 4 catturate + 3 ridondanti per difesa a strati (vedi report) | — |
| Suite 46 test su **emulatore ufficiale** | sì | **no** | **non dichiarabile** | npm 403 |
| `package-lock.json` | — | — | — | npm 403 (si genera con `npm install`) |
| `npm run sdk` (SHA-384 SDK) | sì | no | non dichiarabile | rete |

## Dopo l'esecuzione
Compilare `REPORT_TEMPLATE.md` (comando, data, versioni, esito per test) e consegnarlo, insieme a `package-lock.json`. Solo allora «Test regole» potrà passare da «NON ESEGUITO» a «verificato con emulatore».
