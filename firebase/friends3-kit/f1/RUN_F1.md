# Collaudo ufficiale delle regole F1 — Windows / PowerShell
Le regole baseline (`..\database.rules.json`) NON sono modificate (collaudo F0 49/49, hash congelati). Le regole F1 (`database.rules.f1.json`) = baseline + due aggiunte motivate, generate da `make-rules.mjs`:
1. `pairs/$pid/join/.read` per i membri (il creatore elenca chi ha chiesto di entrare);
2. `pairs/$pid/card/$uid`: identità condivisa (DT7), scrive solo il proprietario, leggono solo i membri con legame attivo e senza blocco, whitelist dei campi (XP, sigilli, vetrina, badge, estetica compresi: `xp`≤1e9, `se`≤160, `ve`≤300, `bd`≤300, `pe`≤200), nessuna foto.

## Prerequisiti (già presenti sul tuo PC dal collaudo F0)
Node ≥ 20, npm, Java (Temurin 21). Apri PowerShell **nella cartella del kit** (quella con `package.json`).

## Esecuzione consigliata (un solo comando)
```powershell
npm ci
powershell -ExecutionPolicy Bypass -File .\f1\collaudo-f1.ps1
```
Esegue in ordine, fermandosi al primo errore: (1) verifica baseline, (2) generatore regole F1 `--check`, (3) lint regole baseline e F1, (4) **8 nuovi test F1 sull'emulatore ufficiale**, (5) **49 test di regressione F0 sulle regole F1, sull'emulatore ufficiale**. Scrive tutto in `f1\ESITO_COLLAUDO_F1.txt` (rimandalo indietro). Il simulatore NON viene mai usato.

## Comandi singoli (PowerShell, nessuna variabile d'ambiente Unix)
```powershell
npm run baseline
node f1/make-rules.mjs --check
npm run lint:rules
node f1/lint-f1.mjs
npx firebase emulators:exec --only database --project demo-tva-friends3 "node --test f1/f1.rules.test.mjs"
npx firebase emulators:exec --only database --project demo-tva-friends3 "node f1/regress-baseline-on-f1.mjs"
```
Esito atteso: passo 0 = 6 ok (lettore degli esiti; corretto in F1.2 per Node 24: «ℹ pass 49»); passo 4 = 8 pass / 0 fail; passo 5 = `pass 49, fail 0` con la dicitura «EMULATORE UFFICIALE». `regress-baseline-on-f1.mjs` rifiuta di partire fuori dall'emulatore (exit 2); il simulatore richiede il flag esplicito `--sim` ed è NON ufficiale.
Note tecniche: lo script di regressione copia la suite F0 (intatta) in una cartella temporanea `.f1reg-*` **dentro il kit** (così `@firebase/rules-unit-testing` e `firebase/database` si risolvono dal `node_modules` del kit), usa `fileURLToPath` per i percorsi (ok con spazi/accenti) e la rimuove al termine.

## Dopo il collaudo
Se tutto è verde: pubblica `f1\database.rules.f1.json` nella scheda Regole di Realtime Database del progetto `tva-friends-test` (solo TEST; mai il progetto di produzione) e manda lo screenshot/export per il confronto. Finché non è pubblicato l'app mostra «regole non aggiornate» per elenco richieste e Tessera condivisa; creazione Nexus, invito e accettazione funzionano già con la baseline.
Non aggiornare le dipendenze (`npm ci`, mai `npm update` o `audit fix --force`); non modificare le regole.

## Esito sul simulatore del costruttore (NON ufficiale, solo smoke test)
8/8 nuove, 49/49 baseline sulle regole F1, lint 83 espressioni 0 problemi; importazioni dello script di regressione verificate con i moduli reali installati (`npm i` in copia, emulatore assente → solo errori di connessione, nessun modulo non risolto). L'emulatore ufficiale NON è eseguibile dalla sandbox: il collaudo vero è il tuo.
