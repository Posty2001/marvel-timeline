# M2 «Campagne» — report funzionale e grafico (build 20261129-2100-m2)

Stato: in TEST, in attesa di collaudo Apple e approvazione. Non dichiarata «completata». M0/M1 non congelate (attesa conferma dati reali). M3 non avviata.

## Funzionale
- Modulo `missioni2/campagne.js` (core puro, testabile in Node), `campagne_ui.js`, `campagne.css`; integrazione in `missioni2.js` (tab Oggi|Campagne), `segnali.js` (S3), `engine.js`.
- Progresso derivato dallo stato (visioni Timeline, dossier Atlante verificati); unità registrate una sola volta nel registro `…-missioni-v2` (`ct:`/`cd:`/`cb:`), idempotente.
- Retroattivo: capitoli già soddisfatti al primo avvio → prestigio, 0 XP (`src: derived`, non conta in `totalXp`). Vivo: 30 XP/capitolo, 150 alla chiusura (Incursione 0). Fuori dal tetto 300 XP/settimana (pool null). Titoli non usciti mai conteggiati.
- Epilogo: richiede capitoli precedenti chiusi prima del tick e un'azione nuova su Atlante; un'azione chiude un solo epilogo.
- Oltre il Tempo: si apre dopo una campagna conclusa. Incursione cap. III facoltativo (solo prestigio).
- Spoiler: modalità esistente (`spoilerNo` predefinita): capitoli oltre il corrente riservati; titoli non usciti protetti.
- S3 attivata; segnale `campCap` per capitoli vivi; completamenti disponibili per le future Stagioni 2.0.
- Tessera (additivo, sblocchi permanenti, nessun XP): emblemi 56–59 bloccati fino alla campagna, sfondi +2, titoli +2; evento `tva:campagne`. Test congelati aggiornati solo per conteggi additivi.
- Offline: file `campagne.*` nel precache SW.

## Verifiche (Chromium emulato, profili sintetici; NON Safari/iPad reale)
T0 56/56; censimento OK; m2_core 9; m2_ui 26; m1 engine 31 / ui 21 / veterani 15 / a6 3; m0; a5 (+ a5_ui dopo correzione whitelist preesistente); tessera2 core 13 / UI 110; packaging 17; SW cold offline 0 fail.

## Grafico (rubrica 10 criteri, autovalutazione indicativa; il giudizio è dell'utente)
identità 9 · composizione 9 · tipografia 9 · coerenza cromatica 9 · gerarchia 9 · usabilità 9 · responsive 9 (iPhone 390×844, iPad 1180×820) · animazioni 9 (reduced-motion rispettato) · dettagli 9 · accessibilità 9 (contrasto non misurato con strumento dedicato su tutte le schermate di campagna). Screenshot: elenco, capitolo, completamento, iPad.

## Decisioni / assunzioni da confermare
a) Incursione cap. III = 1 dossier, facoltativo; b) nomi capitoli di Genesi/Oltre e pool di Oltre cap. I (093 «collegato») editoriali; c) epilogo = qualsiasi azione nuova Atlas (dossier/hub/relazione); d) 30 XP/capitolo fisso (catalogo: 20–40), 150 chiusura, fuori tetto; e) Oltre il Tempo si apre dopo una campagna conclusa; f) blocco emblemi applicato nei selettori (i validatori accettano gli indici); g) Spider-Verse e Oltre senza titolo (come da catalogo).

## Da fare dall'utente
Collaudo iPhone/iPad reale; conferma integrità dati reali (poi congelamento M0/M1 e aggiornamento skill TVA).
