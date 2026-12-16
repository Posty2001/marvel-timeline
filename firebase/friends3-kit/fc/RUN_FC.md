# R-001 — Epoche del canale (regole `fc`) — collaudo ufficiale e pubblicazione (Windows)

**Stato: regole e client PRONTI, collaudo ufficiale NON ESEGUITO. R-001 NON è dichiarata superata** finché non invii `fc\ESITO_COLLAUDO_FC.txt` con «COLLAUDO FC: POSITIVO».
La suite `fc/fc.rules.test.mjs` è stata eseguita da Claude solo sul **simulatore (NON ufficiale)**: 17/17. L'emulatore ufficiale non è eseguibile dalla sandbox (download del JAR bloccato, 403).

## Il difetto (R-001) e il modello
Con le regole F3 i contenuti stanno in `pairs/$pid/<nodo>` (percorso fisso). In Realtime Database il permesso di lettura è valutato **solo al momento dell'aggancio** dell'ascoltatore: un ascoltatore già agganciato, dopo revoca→riattivazione, continua a ricevere i contenuti della nuova sessione. Con fc i contenuti stanno in `pairs/$pid/c/$ep/<nodo>`, dove `meta/ep` è un'**epoca** casuale che **ruota in modo atomico** a ogni revoca, a ogni riattivazione e al primo blocco; il vecchio ascoltatore resta sul vecchio percorso e non riceve nulla di nuovo.

Le dieci condizioni (rev.3) e dove sono provate:
1 rotazione atomica imposta dalle regole → FC-04/05/06/13/14 · 2 nessun cambio di stato/blocco senza rotazione → FC-04/05 · 3 nessuna lettura da percorsi genitori → FC-03 · 4 nessuna scrittura su canali vecchi → FC-07 · 5 nessuna perdita di storico → FC-07/10 · 6 recupero autorizzato con doppio consenso (`hist/$ep/<uid>`) → FC-08 · 7 nessun recupero con blocco attivo → FC-08 · 8 nessun ripristino automatico delle operazioni offline scartate → client (`tests/r001_client_test.mjs`) · 9 nessun rollback delle regole che riapra accessi revocati → regole di sospensione «nega tutto» (FC-15) e procedura sotto · 10 prova con ascoltatore mantenuto agganciato (una scrittura rifiutata non basta) → **FC-12**, con controllo negativo sulle regole F3.

F3-R3 (pulizia `rt`): il creatore può cancellare le sessioni concluse/annullate (`st` = d|x) → FC-11.

## Come eseguirlo (dopo `npm ci`, come per F0–F3; stessi pacchetti e lockfile, nulla da aggiornare)
```
powershell -ExecutionPolicy Bypass -File .\fc\collaudo-fc.ps1
```
Passi 0-9: lettore esiti · baseline F0 · SHA-256 F2/F3 invariati · generatore · lint · **17 test fc** · **49 test F0**, **8 F1**, **14 F2**, **17 F3** sulle regole fc (emulatore ufficiale). Atteso: `COLLAUDO FC: POSITIVO`. Rimanda `fc\ESITO_COLLAUDO_FC.txt`.
Deviazioni documentate e uniche della regressione (le asserzioni restano intatte): F0 — gli helper `close/reopen` aggiungono la rotazione dell'epoca; F1-02 — come per F3, il creatore può rifiutare una richiesta; due voci sono **attese per costruzione** (F0-08: rilegge il percorso storico dopo la rotazione; F1-06: il primo blocco senza rotazione) e sono elencate con il motivo in `fc/expected-by-design.json`. Qualunque altro fallimento = negativo.

## Pubblicazione e ordine obbligatorio (la fai tu, non Claude)
1. Collaudo ufficiale POSITIVO. 2. Console Firebase → progetto **TEST** `tva-friends-test` → Realtime Database → Regole → incolla `fc/database.rules.fc.json` → Pubblica. 3. Solo dopo, usa l'app (build `c`): i Nexus esistenti passano all'epoca alla **prima** revoca/riattivazione/blocco (la chat storica resta leggibile solo con doppio consenso, `hist/0`).
**Prima della pubblicazione fc l'app nuova non deve essere usata** sul progetto TEST (scriverebbe in `c/$ep`, vietato dalle regole F3). Dopo la pubblicazione fc i client vecchi (build precedenti) non scrivono più sui Nexus che hanno un'epoca: è voluto.
**Rollback sicuro:** non rimettere le regole F3 (riaprirebbe i canali revocati). Per sospendere tutto: pubblica `fc/database.rules.suspend.json` («nega tutto»); riprendi pubblicando di nuovo `fc/database.rules.fc.json`. Nessun dato viene perso.

## Limiti dichiarati
- Le operazioni di cancellazione sui propri dati in epoche vecchie sono vietate (si conserva lo storico): la pulizia dei dati di vecchie epoche è un intervento amministrativo non automatizzato.
- Il simulatore ripete la semantica «permesso solo all'aggancio» ma NON è l'emulatore ufficiale; FC-12 va confermato sul ufficiale.
- Nessun test su Safari/iPad reali né con due account reali (checklist minima nel report Consegna C).
