# Consegna C — FC c2.2 (17/12/2026): correzione del collaudo, non delle regole

**Stato:** patch `FC_PATCH_WINDOWS_c2.2.zip` pronta; collaudo ufficiale c2.2 NON eseguito. **R-001 APERTA.** Collaudo FC NON dichiarato completato. Regole fc invariate (SHA-256 `0602328cca79811b321a05f9880a72ca06f09b5829403a040fc74f7a5325eef1`); baseline F0–F3 e `package-lock.json` invariati; runtime e build `20261217-2000-c3` invariati; nessun deploy.

## Esito del collaudo ufficiale di c2.1 (riferito dall'utente; log analizzato anche da ChatGPT)
Regole fc compilate dall'emulatore ufficiale; manifest, baseline, generatore, lint verdi. Tre criticità, tutte del *collaudo*:
| # | Sintomo | Causa radice (letta nel codice) | Correzione |
|---|---|---|---|
| 1 | FC-12c fallito alla riga 182 | Il test **presupponeva** che le regole F3 mostrassero il difetto R-001. Sull'emulatore ufficiale l'ascoltatore non riceve il contenuto ma `PERMISSION_DENIED`: ipotesi non confermata. | FC-12c = **osservazione** (registra l'esito ∈ divulgazione / cancellato-PERMISSION_DENIED / silenzio, senza forzarlo) in `fc.control.test.mjs`; FC-12 e FC-12b invariati; **controllo positivo indipendente FC-12d** (regole volutamente divulganti, solo test, mai pubblicate: il rilevatore DEVE vedere i dati), negativo FC-12e, canarino di isolamento FC-12f. |
| 2 | FC-13…FC-24: `RulesTestEnvironment has already been cleaned up` | FC-12c sostituiva l'ambiente principale e lo ripristinava solo **dopo** l'asserzione: se falliva, l'ambiente restava ripulito. FC-15 ricreava `env` senza ripulire il precedente. | Nessun test sostituisce l'ambiente principale: ambienti secondari solo con `withEnv` (cleanup in `finally`); `afterEach` ferma sempre gli ascoltatori; FC-15 chiude e ricrea l'ambiente nel `finally`; FC-12c in processo separato. |
| 3 | Processo attivo > 3 h, `Promise resolution is still pending…` | Ambiente `demo-tva-friends3-ctl` e ascoltatore non ripuliti dopo il fallimento → handle aperti. | `probe.mjs`: registro di tutti gli ascoltatori e ambienti, timeout per operazione; `--test-timeout=120000` e `--test-force-exit`; `regress-on-fc.mjs` con timeout 15 min (SIGKILL) e output integrale su esito negativo/interruzione; `collaudo-fc.ps1` con timeout per passo e complessivo (45 min), `taskkill /T /F` dell'albero, output sempre nel transcript. |

## Verifiche eseguite (SIMULATORE — NON ufficiale; copia del kit con la patch applicata)
- Suite principale 26/26; controlli 4/4 (nel simulatore FC-12c = «divulgazione», ufficiale = PERMISSION_DENIED: per questo il simulatore non è prova).
- **Guasto volontario:** `FC_INJECT_FAIL=12c` → fallisce solo FC-12c, FC-12d/e/f passano, il processo termina; `=12` e `=15` → fallisce solo quel test, gli altri 25 passano (ambiente ripristinato). Variabile assente nel collaudo normale.
- Regressioni F0 49 / F1 8 / F2 14 / F3 17 senza regressioni; manifest 17 file ok; generatore `--check` ok; lint 0 problemi; `sync-lib --check` ok.
## NON eseguito
Script `collaudo-fc.ps1` (nessun PowerShell in sandbox; parentesi/ASCII controllati staticamente); collaudo ufficiale c2.2; Safari/iPad; prova sul client reale con due account.

## Per chiudere R-001 (non basta il collaudo)
Esito ufficiale di c2.2 + osservazione FC-12c ufficiale (`OSSERVAZIONE_FC12C.json`) + prova con due account reali. Lo storico delle epoche tra dispositivi resta riserva (modifica regole solo dopo collaudo FC positivo). Consegne D–F, RES-B1…B9, microfasi future invariate.


**Consegna C — FC c2.3 (18/12/2026): collaudo ufficiale c2.2 = 26/26 FC passati, exit 0, 37,27 s (riferito dall'utente, verificato da ChatGPT); nessun blocco; regole non in discussione. R-001 APERTA (serve ancora FC-12c ufficiale osservato + prova con due account reali); collaudo FC NON dichiarato completato.** Il «NEGATIVO» al passo 5 era un difetto del LETTORE (PowerShell 5.1: `ℹ`→`â„¹`, `✔`→`âœ”`; codice di uscita di `Start-Process -PassThru` possibile `$null`). Patch minima `FC_PATCH_WINDOWS_c2.3.zip`: reporter TAP esplicito, exit code reale su file, verdetto in Node (`fc/verdict.mjs`, riga ASCII, conteggi 26/4 + exit + niente `not ok`/cancelled), autotest `fc/verdict-selftest.mjs` (13 controlli con l'output alterato osservato) al passo 0. Regole fc (SHA `0602328c…eef1`), test di sicurezza, runtime, grafica, baseline, dipendenze INVARIATI. Verificato nel simulatore (NON ufficiale) su suite reale OK/NEGATIVO; script PowerShell NON eseguito in sandbox. Registro R-036 aggiornato. Nessun deploy.
