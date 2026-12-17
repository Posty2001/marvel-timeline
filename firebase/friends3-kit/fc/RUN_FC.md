# R-001 — Epoche del canale (regole `fc`) — collaudo ufficiale e pubblicazione (Windows)

**Stato: collaudo ufficiale del 17/12/2026 NEGATIVO (passo 5/9, `Invalid indexOn expression`); correzione c2.1 pronta, NUOVO collaudo ufficiale da eseguire. R-001 NON è dichiarata superata** finché non invii `fc\ESITO_COLLAUDO_FC.txt` con «COLLAUDO FC: POSITIVO».
La suite `fc/fc.rules.test.mjs` è stata eseguita da Claude solo sul **simulatore (NON ufficiale)**: 27/27 (più regressioni F0 49, F1 8, F2 14, F3 17, tutte senza eccezioni «attese»). L'emulatore ufficiale non è eseguibile dalla sandbox (download del JAR bloccato, 403).

## Patch c2.1 — esito del collaudo ufficiale del 17/12/2026 (NEGATIVO) e correzione
Il collaudo sul PC Windows (Node 24, emulatore ufficiale) si è fermato al **passo 5/9**: `108:18: Invalid indexOn expression. Must be either a string or an array of strings.` (SHA-256 delle regole rifiutate `52b7ab82…682eb`). I passi 0–4 (baseline, hash, generatore, lint) erano passati: il lint di c2 **saltava** `.indexOn` e il simulatore non valida la forma delle regole, quindi il difetto era invisibile prima dell'emulatore.
- **Causa radice** (nel generatore, non nel JSON): `xform()` in `make-rules.mjs` copiava ricorsivamente ogni valore di tipo «object»; un array (`".indexOn": ["ts"]`) lo è, e `Object.entries` lo trasformava in `{"0":"ts"}`. Succedeva per i due `.indexOn` (percorso storico e canale a epoche `c/$e`).
- **Correzione**: gli array si copiano come array; qualunque tipo inatteso interrompe il generatore. Il diff delle regole è **solo** il formato di quei due `.indexOn` (12 righe): nessuna protezione R-001 toccata, nessuna regola indebolita. Nuovo SHA-256 regole fc: `0602328c…eef1` (v. `MANIFEST_FC.json`).
- **Lint esteso** (`rules-structure.mjs`, usato da `make-rules.mjs` e da `lint-fc.mjs`): validazione ricorsiva della FORMA su tutte le regole (fc, sospensione, baseline F0–F3): `.indexOn` stringa o array non vuoto di stringhe senza duplicati; proprietà ammesse; tipi; array fuori da `.indexOn`; array appiattiti in oggetti `{"0":…}`; ambito dei wildcard (`$x` usato solo dove definito, un solo wildcard per nodo, nessun ombreggiamento). Autotest a 18 casi, anche negativi: il lint fallisce se il difetto originale viene reintrodotto (provato). In più il generatore verifica che ogni `.indexOn` di F3 sia presente identico nel percorso storico e in `c/$e`.
- **Cleanup dei test**: se `initializeTestEnvironment` fallisce, `env` resta `undefined` e `await env.cleanup()` produceva l'errore secondario `Cannot read properties of undefined (reading 'cleanup')`. Ora `after` ignora un ambiente mancante e `beforeEach` segnala chiaramente che l'ambiente non è stato inizializzato; nelle copie temporanee delle suite F0–F3 la stessa protezione è applicata da `regress-on-fc.mjs` (i file baseline non cambiano). Provato con un backend finto che fa fallire l'inizializzazione.
- **Manifest** `MANIFEST_FC.json` + `manifest-fc.mjs --check` (nuovo passo 0b): SHA-256 di regole, generatore, lint, test e copie locali; rifiuta file alterati o mancanti prima di eseguire qualunque test.
- **Limite dichiarato**: il compilatore ufficiale si ferma al primo errore. Il lint copre gli errori di forma noti, ma **solo l'emulatore ufficiale può dimostrare** che le regole sono accettate; il simulatore (27/27, 49/8/14/17) non è una prova di compatibilità con Firebase ufficiale. R-001 resta aperta.

## Il difetto (R-001) e il modello
Con le regole F3 i contenuti stanno in `pairs/$pid/<nodo>` (percorso fisso). In Realtime Database il permesso di lettura è valutato **solo al momento dell'aggancio** dell'ascoltatore: un ascoltatore già agganciato, dopo revoca→riattivazione, continua a ricevere i contenuti della nuova sessione. Con fc i contenuti stanno in `pairs/$pid/c/$ep/<nodo>`, dove `meta/ep` è un'**epoca** casuale che **ruota in modo atomico** a ogni revoca, a ogni riattivazione e al primo blocco; il vecchio ascoltatore resta sul vecchio percorso e non riceve nulla di nuovo.

Le dieci condizioni (rev.3) e dove sono provate:
1 rotazione atomica imposta dalle regole → FC-04/05/06/13/14 · 2 nessun cambio di stato/blocco senza rotazione → FC-04/05 · 3 nessuna lettura da percorsi genitori → FC-03 · 4 nessuna scrittura su canali vecchi → FC-07 · 5 nessuna perdita di storico → FC-07/10 · 6 recupero autorizzato con doppio consenso (`hist/$ep/<uid>`) → FC-08 · 7 nessun recupero con blocco attivo → FC-08 · 8 nessun ripristino automatico delle operazioni offline scartate → client (`tests/r001_client_test.mjs`) · 9 nessun rollback delle regole che riapra accessi revocati → regole di sospensione «nega tutto» (FC-15) e procedura sotto · 10 prova con ascoltatore mantenuto agganciato (una scrittura rifiutata non basta) → **FC-12**, con controllo negativo sulle regole F3.

F3-R3 (pulizia `rt`): il creatore può cancellare le sessioni concluse/annullate (`st` = d|x) → FC-11.

## Patch autonoma per il kit già installato (`friends3-kit-f11`)
1. Copia la cartella **`fc\`** della patch dentro `friends3-kit-f11\` (nessun altro file del kit viene toccato o sostituito; `package.json`, lockfile, baseline, regole F0–F3 restano quelli collaudati).
2. **Non serve `npm ci`**: le dipendenze installate per il collaudo F3 sono le stesse. Il repository NON serve: le sorgenti usate dai test sono le copie `fc\lib\*.cjs` (SHA-256 verificati al passo 0b).
3. Il kit deve già contenere le patch F1.2/F2/F3B (il passo 0b elenca i file attesi e si ferma se ne manca uno).
4. Script compatibile con Windows PowerShell 5.1.

## Registro permanente delle epoche (FC-A01)
Un'epoca già usata non può più tornare corrente: `pairs/$pid/eps/$ep` è un registro immutabile (scrivibile una sola volta, solo da un membro, solo insieme alla rotazione `meta/ep`; mai leggibile dai client). Ogni rotazione (chiusura, riattivazione, primo blocco) e ogni creazione di Nexus con epoca deve registrare la nuova epoca e la regola verifica che non esista già. Test: FC-17…FC-23 (E1→E2→E1, E1→E2→E3→E1, epoche vuote, manomissione/cancellazione/sovrascrittura/pre-registrazione/non-membro del registro, rotazione senza registrazione, concorrenza, Nexus legacy e creazione, primo blocco con riuso). Due difese indipendenti (verificate con rosso-verde): esistenza di `eps/$ep` nel documento radice e `!data.exists()` sul registro.

## Prova decisiva FC-12 (FC-A02)
Conferme osservabili con timeout espliciti (evento iniziale, dati ricevuti, errori di autorizzazione, cancellazione dell'ascoltatore, finestra di quiete dopo la conferma di propagazione sul nuovo canale); FC-12b = rotazione al primo blocco + tentativo di tornare all'epoca precedente; FC-12c = controllo negativo MISURATO con le regole F3 (il test fallisce se il difetto non si manifesta, quindi non presume la semantica del server).

## Come eseguirlo
```
powershell -ExecutionPolicy Bypass -File .\fc\collaudo-fc.ps1
```
Passi 0-9: lettore esiti · file del kit/copie locali/manifest (0b) · baseline F0 · SHA-256 F2/F3 invariati · generatore · lint · **27 test fc** · **49 test F0**, **8 F1**, **14 F2**, **17 F3** sulle regole fc (emulatore ufficiale). Atteso: `COLLAUDO FC: POSITIVO`. Rimanda `fc\ESITO_COLLAUDO_FC.txt`.
Deviazioni documentate e uniche della regressione (le asserzioni restano intatte): F0 — gli helper `close/reopen` aggiungono la rotazione dell'epoca; F1-02 — come per F3, il creatore può rifiutare una richiesta; nessuna voce è più «attesa in fallimento»: F0-08 e F1-06 mantengono tutte le asserzioni storiche e sostituiscono SOLO le righe che per costruzione contraddicono R-001 (rilettura del percorso storico dopo riattivazione; primo blocco/chiusura senza rotazione) con i loro equivalenti positivi/negativi per le regole fc (doppio consenso `hist/0`, canale corrente). I totali storici (49/8/14/17) sono verificati dal runner.

## Pubblicazione e ordine obbligatorio (la fai tu, non Claude)
1. Collaudo ufficiale POSITIVO. 2. Console Firebase → progetto **TEST** `tva-friends-test` → Realtime Database → Regole → incolla `fc/database.rules.fc.json` → Pubblica. 3. Solo dopo, usa l'app (build `c`): i Nexus esistenti passano all'epoca alla **prima** revoca/riattivazione/blocco (la chat storica resta leggibile solo con doppio consenso, `hist/0`).
**Prima della pubblicazione fc l'app nuova non deve essere usata** sul progetto TEST (scriverebbe in `c/$ep`, vietato dalle regole F3). Dopo la pubblicazione fc i client vecchi (build precedenti) non scrivono più sui Nexus che hanno un'epoca: è voluto.
**Rollback sicuro:** non rimettere le regole F3 (riaprirebbe i canali revocati). Per sospendere tutto: pubblica `fc/database.rules.suspend.json` («nega tutto»); riprendi pubblicando di nuovo `fc/database.rules.fc.json`. Nessun dato viene perso.

## Limiti dichiarati
- Le operazioni di cancellazione sui propri dati in epoche vecchie sono vietate (si conserva lo storico): la pulizia dei dati di vecchie epoche è un intervento amministrativo non automatizzato.
- Il simulatore ripete la semantica «permesso solo all'aggancio» ma NON è l'emulatore ufficiale; FC-12 va confermato sul ufficiale.
- Nessun test su Safari/iPad reali né con due account reali (checklist minima nel report Consegna C).


## Patch c2.2 (17/12/2026) — esito del collaudo ufficiale di c2.1 e correzioni
**Esito osservato (riferito dall'utente, log analizzato anche da ChatGPT):** le regole fc sono compilate correttamente dall'emulatore ufficiale; manifest, baseline, generatore e lint verdi. Tre criticità del *collaudo*, non delle regole:
1. **FC-12c** presupponeva che le regole F3 mostrassero il difetto R-001. Sull'emulatore ufficiale l'ascoltatore non ha ricevuto il contenuto della nuova sessione ma `PERMISSION_DENIED`: l'ipotesi non è stata confermata. Ora FC-12c è un'**osservazione** (non asserisce l'esito: lo registra in `OSSERVAZIONE_FC12C.json`) in `fc.control.test.mjs`, **processo e ambienti separati**; FC-12 e FC-12b restano invariati. Aggiunti il **controllo positivo indipendente** FC-12d (regole volutamente divulganti: il rilevatore DEVE vedere i dati), il controllo negativo FC-12e e il canarino FC-12f.
2. **Cascata FC-13…FC-24** (`already been cleaned up`): FC-12c sostituiva l'ambiente principale in coda al test, dopo l'asserzione; con l'asserzione fallita il ripristino non avveniva. Ora nessun test sostituisce o ripulisce l'ambiente principale: ambienti secondari solo tramite `withEnv` (cleanup in `finally`), `afterEach` ferma sempre gli ascoltatori, FC-15 ripristina l'ambiente nel `finally`.
3. **Blocco di oltre tre ore:** ambiente F3 e ascoltatore rimasti aperti dopo il fallimento tenevano vivo il processo dell'emulatore. Ora: `--test-timeout=120000` per test, `--test-force-exit`, timeout per operazione in `probe.mjs`, timeout per passo (600/300/1000 s) e complessivo (45 min) nello script PowerShell con `taskkill /T /F` dell'intero albero, output integrale sempre nel report.
**Regole fc invariate** (SHA-256 `0602328c…eef1`): nessun difetto delle regole è stato dimostrato. **R-001 NON è chiusa**, neppure da un collaudo positivo: FC-12c è solo un'osservazione, serve la prova sul client reale con due account.
**Prova del guasto volontario** (simulatore, NON ufficiale): `FC_INJECT_FAIL=12c` (suite controlli) → solo FC-12c fallisce, FC-12d/12e/12f passano e il processo termina; `FC_INJECT_FAIL=12` / `=15` (suite principale) → solo quel test fallisce, tutti gli altri passano. Variabile facoltativa, assente nel collaudo normale.
Conteggi: suite principale 26 test (27 − FC-12c spostato), controlli 4, regressioni F0 49 / F1 8 / F2 14 / F3 17.

## Patch c2.3 (18/12/2026) — lettura degli esiti (solo harness)
Collaudo ufficiale c2.2 (riferito dall'utente, verificato da ChatGPT): 26/26 FC passati, exit 0, 37,27 s; lo script dichiarava NEGATIVO al passo 5. Cause nel LETTORE, non nelle regole: (a) PowerShell 5.1 rilegge l'UTF-8 come ANSI (`ℹ`→`â„¹`, `✔`→`âœ”`), (b) il codice di uscita di `Start-Process -PassThru` può risultare `$null` in PowerShell 5.1 (e `$null -ne 0` = «negativo»). Correzione: i passi 5/5b usano `--test-reporter=tap`; il codice di uscita reale è scritto su file dal `.cmd`; il verdetto è calcolato in Node da `fc/verdict.mjs` (riepilogo TAP + conteggio atteso 26/4 + nessun `not ok`/cancelled + exit code) e stampato come riga ASCII `ESITO-FC passati=… falliti=… attesi=… exit=… => OK|NEGATIVO (motivi)`; riepilogo assente = NEGATIVO (nessun valore inventato). Autotest `fc/verdict-selftest.mjs` (13 controlli, incluso l'output alterato osservato) eseguito al passo 0. Regole, test di sicurezza, baseline, dipendenze: invariati. Un esito positivo NON chiude R-001.
