# Friends 3.0 — F2 «Chat privata, Comunicazioni, coda offline, archivio» (build `20261212-0100-f2`)

**Stato: in TEST, in attesa di collaudo reale e approvazione. F2 NON completata. F3/F4 NON avviate.** Solo branch `test/tva-archives`, produzione congelata, nessun deploy, nessuna pubblicazione di regole (a cura dell'utente), 0 €.

## Cosa contiene
- **Chat privata** tra i due membri del Nexus (`friends3/chatcore.js` logica pura, `net.js` API `chat`, `chat.js/.css` UI): invio/ricezione in tempo reale, cronologia persistente ordinata (ts, mid), risposte, reazioni, modifica con «Modificato», eliminazione logica (tombstone), conferme di lettura, contatore non letti, ricerca (senza accenti) con «Cerca in tutta la cronologia», separatori di data, caricamento progressivo (40 per volta), stati vuoto/caricamento/errore, identità = Tessera (nessun profilo pubblico, nessun gruppo).
- **Comunicazioni** (scheda «Avvisi»): inviti, conferme, nuovi messaggi (coalescenti), cambi di legame, blocchi, sessione scaduta, sincronizzazione Tessera, archivio. Solo in-app; i ganci per F3 sono i tipi di nota (`KINDS`), nessuna push a pagamento.
- **Coda offline persistente** (`marvel-ultimate-timeline-friends3-chat-v1`, legata a uid+legame): stati in attesa/invio/fallito, riconnessione automatica con ripetizioni a ritardo crescente (3 s → 5 min), mid idempotente + verifica di esistenza prima del reinvio (nessun doppione dopo esiti incerti), nessuna falsa conferma, sessione scaduta gestita, **coda ripulita** a revoca/blocco/chiusura; nessuna copia persistente dei messaggi del partner (solo memoria).
- **Archivio** (limite 20.000 attivi, avviso al 90 %): esportazione verificabile con impronta SHA-256, proposta → entrambi i membri ricalcolano dai dati vivi e confermano solo se l'impronta coincide → cancellazione controllata riprendibile; verifica di un file esportato; archivi locali di sola lettura.
- **Backup D10**: campo `friendsV3` del profilo = SOLO tema, comunicazioni, archivi. Mai consensi, legami, inviti, coda, uid. Importazione validata (rifiuta, non ripara) e **unita** ai dati locali (nessun archivio locale perso; «letto» prevale). Il ripristino **non riattiva** nulla: il legame resta quello del server e dei consensi correnti. La sync cloud non include gli archivi. Reset totale rimuove la coda.
- **UI F0 Final Polish**: antracite/oro/ambra, scuro predefinito (chiaro/auto selezionabili), navigazione iPhone a 5 voci con badge, iPad verticale (barra laterale) e orizzontale (chat + pannello laterale), tastiera virtuale con `visualViewport` e safe-area, linguetta Miss Minutes non sovrapposta.

## Le due riserve di sicurezza F1 — risolte nelle regole F2
Regole `firebase/friends3-kit/f2/database.rules.f2.json`, generate da quelle F1 con **due sole condizioni aggiunte** (diff verificato: soltanto `archive/pending/removed/.write` e `chat/$mid/.write`; baseline F0 e regole F1 **invariate**, lockfile invariato, nessuna dipendenza):
1. **`removed` accoppiato alla cancellazione effettiva**: `removed` aumenta solo insieme alla cancellazione del messaggio `cnt/last` (non si può gonfiare il contatore senza cancellare).
2. **Nessuna modifica dopo l'impronta**: finché esiste `archive/pending`, i messaggi con `ts <= upTo` non si possono modificare né tombare → ciò che viene archiviato coincide con l'impronta confermata, nessuna perdita per edit tardivi. Il contenuto dell'impronta NON è verificabile dalle regole: la fiducia è nel ricalcolo dei due client (dichiarato).

## Correzioni di difetti reali emerse dai test
- Se la prima lettura dei legami falliva per rete assente, l'ascoltatore moriva e non ripartiva (coda mai consegnata dopo il ricaricamento): ora riparte al ritorno della connessione.
- Timer «letto» con riferimento nullo dopo cambio legame (`Cannot read properties of null`): annullato e protetto.
- Blocco non visualizzato mentre il compositore era a fuoco (render sospeso per non cancellare ciò che si scrive): ora il cambio blocco/legame forza il ridisegno; la chat bloccata mostra «Serve un legame attivo».
- Invio dopo riconnessione prima di aver riletto il blocco: breve attesa (800 ms) e la coda è ripulita.
- iPad: 8 px di scorrimento verticale della pagina → altezza calcolata sul contenitore.
- **Tema chiaro: testi quasi invisibili** perché la modalità scura globale dell'app ridefinisce `--ink` su ogni elemento → `friends3.css` ora fissa le variabili ereditate dentro Friends (vale anche per le schermate F1).
- Colonna chat troppo stretta su iPad orizzontale e messaggi sotto la linguetta Miss Minutes.

## Verifiche eseguite davvero (Chromium EMULATO, SDK Firebase FINTO, nessuna regola reale)
| Prova | Esito |
|---|---|
| `node tests/f2_core_test.mjs` (logica pura) | 20 OK |
| `node tests/f2_backup_test.mjs` (normF3 ↔ mergeBackup) | 36 OK |
| `python3 tests/f2_ui_test.py` (due utenti = due contesti: invio/ricezione, non letti, risposte, reazioni, modifica, eliminazione, ricerca, offline/ricarica/riconnessione, doppioni, contesa, blocco, paginazione, archiviazione 400 messaggi con manomissione, layout iPhone/320×568/iPad V/O con tastiera) | **110 OK, 0 falliti** (eseguito due volte, anche dopo le ultime correzioni CSS) |
| `python3 tests/f2_open_test.py` (apertura dalla Home REALE, CSS/loader/cancelli veri) | 31 OK |
| `python3 tests/f2_backup_ui_test.py` (export/import nell'app) | 13 OK |
| Regole F2 su **simulatore NON ufficiale** (`RULES_BACKEND=sim`): 14 test F2, 8 F1, 49 F0 | 14/14, 8/8, 49/49 |
| Guardie: T0 (73 incl. G7), censimento, core Tessera, pubread, F1 core, config guard, CSP Quiz | tutte verdi |
| Regressioni `f1_ui` 34, `f11_ui` 57, `f12_ui` 22, `f13_open` 97, `tessera2_ui` 110, packaging 21, SW offline a freddo | tutte verdi |

## NON eseguito (da non considerare superato)
- **Emulatore ufficiale con le regole F2** → lo esegue l'utente: `firebase/friends3-kit/f2/collaudo-f2.ps1` (vedi `RUN_F2.md`); il simulatore non è una verifica ufficiale.
- Collaudo reale con **due account** su Firebase TEST (auth, Nexus, sincronizzazione Tessera, privacy, persistenza), Safari/iPad reali, tastiera virtuale reale, push (non prevista).
- L'SDK finto simula solo la contesa sul contatore; la concorrenza reale (latenze, ordine degli eventi RTDB) va collaudata sul TEST.

## Modifiche al codice condiviso (additive, dichiarate)
`index.html` (G7, 6 aggiunte: chiave `friendsV3`, validatore `normF3`, NORM, ramo «assente = resta il locale», strip `ar` nella sync, rimozione coda nel reset) e `tests/tessera_t0_test.py` (nuova guardia G7). `quiz2/core.js`, `missioni2/core.js`, `tessera2/tessera2.js`, regole baseline/F1, lockfile: **invariati**.

## Limiti dichiarati
Nessun contenuto del partner persistito localmente (la chat vive in rete: con revoca/blocco l'accesso cessa e la cache non conserva nulla); gli archivi esportati/locali sono dell'utente. Il limite 20.000 è garantito dalle regole (contatore accoppiato) ma l'archiviazione richiede entrambi i membri. Ritardo d'invio dopo riconnessione ≈ 1 s per riverifica del legame.

## Pubblicazione (a cura dell'utente, solo TEST `tva-friends-test`)
1. Collaudo ufficiale: `cd firebase\friends3-kit; npm ci; powershell -ExecutionPolicy Bypass -File .\f2\collaudo-f2.ps1` → rimandare `f2\ESITO_COLLAUDO_F2.txt`.
2. Se POSITIVO: Console → Realtime Database → Regole → incollare `f2/database.rules.f2.json` → Pubblica. 3. Deploy Netlify TEST dello ZIP `NETLIFY_TEST_20261212-0100-f2.zip`.
