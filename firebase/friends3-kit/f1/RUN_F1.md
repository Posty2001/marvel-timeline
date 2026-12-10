# Regole F1 (revisione proposta) — come collaudarle sul PC
Le regole baseline (`../database.rules.json`) NON sono state modificate: collaudo 49/49 e hash congelati. Questa cartella contiene la revisione F1 = baseline + 2 aggiunte motivate (generata da `make-rules.mjs`):
1. `pairs/$pid/join/.read` per i membri: il creatore deve poter elencare chi ha chiesto di entrare (senza, non può conoscere l'uid da confermare).
2. `pairs/$pid/card/$uid`: identità condivisa (DT7), scrive solo il proprietario, leggono solo i membri con legame attivo e senza blocco, whitelist dei campi, nessuna foto.

Da eseguire (PowerShell, cartella `firebase/friends3-kit`, dopo `npm ci`):
```
node f1/make-rules.mjs --check                                   # il file coincide col generatore
node f1/lint-f1.mjs                                              # lint statico delle regole F1
npx firebase emulators:exec --only database --project demo-tva-friends3 "node --test f1/f1.rules.test.mjs"   # 8 voci nuove, emulatore UFFICIALE
node f1/regress-baseline-on-f1.mjs                               # suite F0 (49) sulle regole F1, SIMULATORE; per l'emulatore: vedi sotto
```
Regressione ufficiale della suite F0 sulle regole F1: `npx firebase emulators:exec --only database --project demo-tva-friends3 "RULES_BACKEND=emu node f1/regress-baseline-on-f1.mjs"` (PowerShell: `$env:RULES_BACKEND='emu'` prima del comando).
Se tutto è verde: pubblicare `f1/database.rules.f1.json` nella scheda Regole del progetto `tva-friends-test` e mandare lo screenshot/export per il confronto. Finché non è pubblicato, l'app mostra «regole non aggiornate» per elenco richieste e Tessera condivisa; creazione Nexus, invito e accettazione funzionano già con la baseline.
Esito sul simulatore (NON ufficiale): 8/8 nuove, 49/49 baseline sulle regole F1, lint 83 espressioni 0 problemi.
