# Kit riproducibile — regole Friends 3.0 (F0 Security Audit) + copia locale SDK (DT8/DT9)

**Stato (10/12/2026): COLLAUDO UFFICIALE SUPERATO — 49/49 voci PASS sull'emulatore ufficiale v4.11.2 (lint 63 espressioni, 0 problemi, exit code 0, 18924 ms; Node v24.21.0, npm 11.19.0, Temurin 21.0.13). Baseline congelata in `BASELINE_F0.json` (`npm run baseline`).** Storia: il primo `npm test` sul PC dell'utente (10/12) si è fermato PRIMA dei test: il compilatore ufficiale ha rifiutato `numChildren()` (metodo inesistente nelle Security Rules). Corretto; vedi «Correzione 10/12» sotto. La sandbox di sviluppo non raggiunge npm (403). Le regole in `database.rules.json` sono una **proposta**, non applicata a nessun progetto Firebase. Il superamento dei 49 test approva la suite preliminare di sicurezza, non la certificazione di funzionalità ancora da implementare.

Cosa è stato eseguito davvero (e cosa no) → tabella in fondo.

## Requisiti (PC Windows)
Node.js 20 LTS o superiore (`node -v`), Java 11+ (`java -version`). Nessun account Firebase, nessuna chiave: progetto fittizio `demo-tva-friends3`.

## Procedura (PowerShell, dalla cartella `firebase/friends3-kit`)
```
npm install      # 1ª volta: installa le versioni bloccate in package.json e CREA package-lock.json → committarlo (poi usare «npm ci»)
npm test         # lint statico delle regole + EMULATORE UFFICIALE: avvia il Realtime Database locale ed esegue tests/pairs.rules.test.mjs (48 test + marcatore backend = 49 voci)
npm run sdk      # DT8: copia locale dell'SDK in vendor/firebase/<versione>/ + PROVENANCE.json (SHA-384)
```
Se `npm test` non parte: verificare Java; poi `npx firebase emulators:start --only database --project demo-tva-friends3` e, in un secondo terminale, `node --test tests/pairs.rules.test.mjs`.
Controlli preliminari senza emulatore (NON ufficiali): `npm run lint:rules` (compatibilità sintattica col compilatore delle regole) e `npm run test:sim` (lint + simulatore minimo `tests/sim-backend.mjs`).

## Ipotesi che l'emulatore deve confermare (se uno di questi test fallisce, correggere le regole, non il test)
1. In un aggiornamento multi-percorso `newData.parent()/child()` riflette l'**intero** risultato atomico (usato per accoppiare membro↔invito↔partner e messaggio↔contatore).
2. I `.validate` degli antenati del percorso scritto sono valutati; non sono valutati sui valori `null` (per questo le cancellazioni sono controllate da `.write`).
3. `.write` si propaga ai discendenti (un antenato che concede basta): per questo le reazioni stanno in `rx/` e non sotto il messaggio.
4. Confronti con `null` nelle regole falliscono; il simulatore (JS) è più permissivo in quel punto.

## Cosa copre la suite (48 test + marcatore backend = 49 voci)
01–10 test della consegna precedente (adattati) · 11 riattivazione legata alla revisione (consensi per `meta/rev`, ≥ 2 cicli consecutivi, consensi obsoleti) · 12 blocco (taglia chat/reazioni/letture/contatore/archivio per entrambi; sblocco; conferme/richieste) · 13 inviti e membri (scritture separate o parziali, richiedente errato, scadenza dopo l'accettazione, usato/revocato/altra coppia, 24 h effettive, concorrenza, membri e partner immutabili, nessun «squatting») · 14 reazioni separate (`rx/<mid>/<uid>`; nessun accesso altrui via messaggio, nodo o riscrittura) · 15 messaggi (ed valido e crescente, autore/ts/risposta immutabili, tombstone congelato, riscrittura dell'intero messaggio, forma e id) · 16 limite 20.000, contatore accoppiato, concorrenza alla soglia, ticket di archiviazione con doppia conferma, cancellazione fisica solo entro `upTo`/`n`, ripresa dopo la liberazione · 17–18 indice utente e default negato.

## Cosa NON è implementato (resta F2) e cosa NON dimostrano i test
- **Limite 20.000, contatore e protocollo di archiviazione**: sono implementati **a livello di regole** (impossibile superare la soglia o cancellare fisicamente senza ticket verificato da entrambi). Le **operazioni lato app** — costruire l'archivio, calcolare l'hash, mostrare la conferma, ritentare l'invio dopo un rifiuto per concorrenza sul contatore — sono **pianificate per F2** e non esistono. L'hash non è verificabile dal server (le regole non leggono il file): la «verifica» è la doppia conferma dei due membri.
- Orologio: i timestamp lato client sono tollerati fino a +5 min nel futuro; l'invito usa `now` del server (il client deve calcolare `exp` con `.info/serverTimeOffset`, ≤ 24 h).
- Coda offline persistente e dedupe, ordine dei messaggi fuori sequenza, quote reali, Safari/iPhone/iPad, `onDisconnect`, cancellazione dell'account.

## Stato per componente
| Componente | Scritto | Eseguito | Superato | Non eseguibile qui |
|---|---|---|---|---|
| Regole `database.rules.json`: JSON valido + `npm run lint:rules` (63 espressioni, 0 metodi non supportati) | sì | sì | sì (lint NON ufficiale; il compilatore ufficiale resta da eseguire) | — |
| Suite 48 test su **simulatore** | sì | sì (49/49 voci) | sì (49/49 voci, evidenza non ufficiale) | — |
| Mutazioni di prova sulle regole (7) | sì | sì | 4 catturate + 3 ridondanti per difesa a strati (vedi report) | — |
| Suite 48 test (+marcatore) su **emulatore ufficiale** | sì | sì (utente, 10/12) | **sì: 49/49** (riferito dall'utente, log verificato dal terzo controllore; non eseguito da Claude) | — |
| `package-lock.json` | — | sì (PC utente) | generato | acquisito 10/12 (SHA-256 in baseline; usare `npm ci`) |
| `npm run sdk` (SHA-384 SDK) | sì | no | non dichiarabile | rete |

## Dopo l'esecuzione
Compilare `REPORT_TEMPLATE.md` (comando, data, versioni, esito per test) e consegnarlo, insieme a `package-lock.json`. Solo allora «Test regole» potrà passare da «NON ESEGUITO» a «verificato con emulatore».

## Correzione 10/12 — errore del compilatore ufficiale
- **Errore** (emulatore v4.11.2): `No such method/property 'numChildren'` a `members` (`.validate`) e `members/$uid` (`.write`). Le Security Rules del Realtime Database NON hanno `numChildren()`; metodi supportati: `val child parent hasChild hasChildren exists isNumber isString isBoolean getPriority` + stringhe (`length contains beginsWith endsWith replace split toLowerCase toUpperCase matches`).
- **Sostituzione, senza indebolire**: il massimo di 2 membri è ora **strutturale** — (a) `members/$uid` è valido solo se `$uid` = `meta/createdBy` o `meta/partner`; (b) il partner si imposta una sola volta (`!meta/partner`), solo con invito consumato; (c) la conferma richiede che il solo membro presente sia il creatore e che `$uid` ≠ creatore. Immutabilità dei membri e atomicità membro↔invito↔partner invariate; la concorrenza resta garantita dalla serializzazione del server (la seconda conferma trova partner e invito già impostati). Nuovo test 13j (+ 2 asserzioni in 13h).
- **Perché il simulatore passava 47/47**: esegue le espressioni come JavaScript libero e il suo `Snap` implementava `numChildren()` (copiato dal kit precedente): non ha un compilatore con elenco chiuso di metodi. Rimedi: `numChildren` rimosso dal simulatore e **lint statico** (`tests/rules-lint.mjs`) con l'elenco ufficiale; il lint, sulle vecchie regole, riproduce esattamente i 2 errori segnalati dall'emulatore (verificato). Il lint trova metodi/proprietà/identificatori non ammessi, non errori semantici: **solo l'emulatore ufficiale è il giudice**.
- Altre espressioni verificate sistematicamente: nessun altro metodo non supportato (63 espressioni). Restano le 3 ipotesi di comportamento runtime (vedi sopra), non verificabili senza emulatore.

## Dipendenze (da registrare; NESSUN aggiornamento forzato)
`npm install` (Node 24.21, npm 11.19): `superstatic@9.2.0` non dichiara compatibilità con Node 24 (engines); 32 vulnerabilità segnalate (22 moderate, 9 alte, 1 critica); avvisi sugli script di installazione di `protobufjs` e `re2`. Sono dipendenze transitive di `firebase-tools` usate solo in locale (strumento di sviluppo, nessun codice nel runtime dell'app). **Non eseguire `npm audit fix --force`** (può cambiare versione di firebase-tools in modo incompatibile). Azioni: committare `package-lock.json`, conservare l'output di `npm audit` e `node -v` nel report, valutare la versione di Node (20/22 LTS sono quelle dichiaratamente compatibili) e un eventuale upgrade mirato di firebase-tools in una fase dedicata, dopo il collaudo.


## Baseline F0 e riserve (10/12/2026)
**Baseline**: regole + suite 49/49 + versioni (`@firebase/rules-unit-testing` 3.0.4, `firebase` 10.13.0, `firebase-tools` 13.29.1) congelate in `BASELINE_F0.json`; `npm run baseline` fallisce se un file cambia. La suite è di **regressione obbligatoria** in F1–F4: ogni modifica alle regole richiede motivazione, nuovi test negativi e nuovo collaudo ufficiale; nessun test si indebolisce. **Nessun aggiornamento forzato delle dipendenze.**
**Riserve da preservare**: (1) analisi delle 32 vulnerabilità di `npm audit` (transitive di firebase-tools, solo locale); (2) compatibilità dichiarata delle dipendenze con Node 24 (`superstatic@9.2.0`); (3) script di installazione di `protobufjs`/`re2`; (4) archiviazione reale della chat = F2; (5) accoppiamento del contatore `removed` alle cancellazioni effettive; (6) protezione dei messaggi modificati dopo la conferma dell'hash di archiviazione; (7) coda offline persistente; (8) backup/ripristino senza recupero di autorizzazioni revocate; (9) collaudo Safari reale iPhone/iPad; (10) verifiche WCAG.
