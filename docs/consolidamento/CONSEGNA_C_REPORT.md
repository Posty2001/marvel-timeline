# Consegna C — report (build `20261216-0600-c1`) — IN TEST, in attesa di collaudo e approvazione; NON completata

Eseguito in Chromium emulato / Node / simulatore. NON eseguiti: emulatore ufficiale Firebase, Safari/iPad reali, due account reali.

## Fatto
- **C1a Servizio di composizione** `tessera-comp-v1` (`tessera2/comp.js` puro, `svc.js`, chiave nel profilo/backup/sync con validatore): scrittore unico, chiavi storiche conservate come proiezioni, migrazione idempotente con copia `-bak`, adozione delle scelte fatte con il percorso classico, «Applica» con sblocchi EFFETTIVI (mai equipaggia un bloccato). Test: `c1_comp_test.js` 677, `c1_svc_test.py` 21, `c1_profile_test.py` 5.
- **C1b z-order**: nel layout verticale effetti e veli di leggibilità erano disegnati DOPO emblema/testi (causa misurata; l'overlay HTML non era la causa). Corretto; `c1_zorder_test.py` 11. Vedi `CONSEGNA_C_ZORDER_REPORT.md`.
- **C1c Atelier**: scheda «Combinazioni» (anteprima non salvata, Applica, Ripristina, rinomina, elimina, max 12; `c1_combo_ui_test.py` 30 su iPhone/iPad/desktop), filtro «Equipaggiati», **matrice di compatibilità da controlli reali**: 930 combinazioni, 720 applicate e leggibili, 210 rifiutate perché la condizione effettiva non è soddisfatta, 0 anomalie (`c1_compat_test.py`, `CONSEGNA_C_MATRICE_COMPATIBILITA.json`). «Rete di Ragnatele» è nel catalogo (condizione `campSpider`), coperta; l'anteprima da bloccato non viene mai equipaggiata.
- **Migrazione su 30 profili** (6 basi × 5 combinazioni dei tre sistemi, anche bloccati/corrotti), confronto vecchia app (42eb96e) vs nuova: A conservazione 30/30, B pixel 30/30 (differenze solo dove il difetto z-order è corretto); 60 PASS (`c1_migrazione30_test.py`, `CONSEGNA_C_MIGRAZIONE_ATELIER_REPORT.json`). Il VAR-ID non seminato e il timestamp di normalizzazione di dati corrotti variano anche nella vecchia app: non sono effetti della migrazione.
- **R-001** (vedi `firebase/friends3-kit/fc/RUN_FC.md`): regole `fc` (epoca del canale, rotazione atomica, storico con doppio consenso, sospensione, F3-R3), client epoch-aware, coda offline per epoca (`r001_client_test.mjs` 8). Simulatore NON ufficiale: 17/17 fc, regressioni F0 48+1 attesa, F1 7+1 attesa, F2 14, F3 17; lint 0 problemi. **R-001 NON dichiarata superata: serve `fc\collaudo-fc.ps1` sull'emulatore ufficiale (a cura dell'utente)**, in particolare FC-12 (ascoltatore mantenuto sul vecchio canale = 0 eventi).
- Home/Rankings: correzioni B già nel branch (R-030/R-031, accessi Arcade+Rankings affiancati, nessun pulsante Quiz) incluse nella build; `b2`, `b6`, `b7` 0 FAIL.
- Regressioni: T0 76/0 (nuova G10, G1 aggiornata per il filtro), censimento OK, core Tessera 13, `tessera2_ui_test` 110/110, suite Friends F1–F4 (34, 110, 104, 57, 11, 98, 31, 13) tutte verdi.

## NON fatto (dichiarato)
- **C2 redesign visivo di Friends sulle schermate rev.2/3**: NON eseguito in questa build (Friends resta quello di F4, funzionante e testato). Resta da fare, anche Insieme iPhone compatto e adattamenti iPad/desktop.
- Miniature per elemento dell'Atelier già presenti, ma i layout dedicati ai 4 formati e il confronto prima/dopo con `visual_check.py` NON sono stati rifatti; verifica dei temi chiaro/scuro/automatico solo parziale.
- Epoche: le UI Friends non sono state provate con un Nexus già dotato di epoca (le suite usano mock senza `ep`); da fare nel collaudo a due account.

## Rischi/riserve
Dopo la pubblicazione fc i client precedenti non scrivono più sui Nexus con epoca (voluto); pubblicare fc PRIMA di usare questa build su Friends; i dati di vecchie epoche non sono cancellabili (storico conservato). Rollback sicuro: regole di sospensione, mai le F3.

## Checklist minima (utente)
1 `collaudo-fc.ps1` positivo, poi pubblicare `fc/database.rules.fc.json` sul TEST. 2 Due account: invito → chat → revoca → riattivazione: l'altro dispositivo con la chat aperta non vede nulla della nuova sessione. 3 iPhone/iPad reali: Tessera → Atelier → Combinazioni (Applica/Ripristina), carta senza sovrapposizioni. 4 Home: Arcade e Rankings in alto.
