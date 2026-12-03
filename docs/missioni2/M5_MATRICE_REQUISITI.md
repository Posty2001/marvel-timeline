# Matrice requisiti Missioni ed Evolution 2.0 (M0–M5.2) — build `20261203-2000-m52b`
Legenda: ✔ implementato e verificato (Chromium emulato) · ◐ implementato, verifica Apple reale pendente · ✖ residuo/difetto · ⏳ dipendenza futura approvata. Nessuna voce è «approvata»: serve l'utente.

| Area | Requisito (fonte: progetto/catalogo) | Stato | Prova |
|---|---|---|---|
| M0 | Registro v2 additivo, backup/sync/import con `missioniV2/atlanteV2/tesseraV2/quiz`, registro classico senza tetto, merge commutativo | ✔ | m0_core 32, m0_ui 17 |
| M1 | 24 Rapporti + 10 Ordini + 8 sostitute, 3/giorno max 15 XP, Ordine 100 XP, tetto 300 XP/sett., veterani rinnovabili, timbro | ✔◐ | m1_engine 31, m1_ui 21, veterani 15, matrice 50 attività |
| M1/M5.1 | Obiettivi personali «I miei obiettivi»: fino a 3 attivi, 7 tipi (saga, titoli, episodi, dossier, universi, campagna, sigillo), crea/modifica/elimina, avanzamento e completamento automatici, nessun XP/scadenza/penalità, dentro Oggi, registro v2 (`ob`) con backup/import/export/sync | ✔◐ | m51_core 15, m51_ui 24 (O1–O18) |
| M2 | 5 campagne, ricompense Tessera additive, retroattivi senza XP, Incursione senza doppio +300, epiloghi | ✔◐ | m2_core 12, m2_guard 5, m2_ui 31 |
| M3 | 4 specializzazioni×3 sigilli, 11 mandati×3, 4 leggendari, titoli/sfondo Variante Prima | ✔◐ | m3_core 18, m3_ui 38, m31_ui 20 |
| M4 | Stagioni 10 sigilli +500, max 3 sigilli Rapporti/sett., registro permanente | ✔◐ | m4_core 22, m4_ui 42 |
| M4.1 | Sistema stagionale unico + trasferimento, 4 titoli prestigio | ✔◐ | m4_ui (blocco M4.1) |
| M5 | Navigazione unica in Centrale (Oggi/Campagne/Stagione/Evoluzione), niente passaggi duplicati | ✔◐ | m5_ui 52 (N1–N14, L*) |
| M5 | Archivio sigillato 8 voci, 4 viste, storico permanente | ✔◐ | m5_core 14, m5_ui A1–A9 |
| M5 | Consolidamento due dispositivi / sgu:1, nessuna perdita né doppio premio | ✔ | m4_core, m5_ui E1–E4 |
| M5.1 | Caso limite eredità continua: una stessa attività classica non dà sigillo ereditato E +500 classico; ordini di sincronizzazione diversi; registri divergenti; attività dopo l'unificazione fuori dal trasferimento; nessuna revoca | ✔ (difetto trovato e corretto) | m51_ered 10; rosso prima del fix (3 FAIL), verde dopo |
| M5.1 | Archivio sigillato più compatto (8 voci, 4 viste, ricompense e regole invariate; voci sigillate su una riga, XP detto una volta) | ✔◐ | m5_core 14, m5_ui 52 |
| Decisioni | M1–M16 (R2.1): classiche mantenute e sostitute 100 XP (M2); 3 Rapporti/giorno da 5 XP max 15 (M3); nessun limite di 200 (M5); integrazioni Tessera solo additive (M6); Quiz solo XP indiretto via Rapporti (M7); Arcade solo prestigio (M8); ricompense esclusive (M9); 4 specializzazioni completabili (M10); backup/sync dei registri v2 (M11) | ✔◐ | m0_core, m0_ui, m1_engine, m3_core |
| Decisioni | D-A…D-E: Arcade solo prestigio · tetto 300 XP/sett. sempre mostrato, missioni oltre il tetto valide a 0 XP · capitoli contano per le Stagioni · Stagione +500 sempre · retroattivi senza doppio XP | ✔◐ | m1_engine, m2_core, m4_core |
| Catalogo | 24 Rapporti, 10 Ordini, 8 sostitute, 5 campagne, 4 specializzazioni, 11 mandati, 4 leggendari, 8 obiettivi segreti (M16) | ✔◐ | matrice 50 attività, m1/m2/m3 |
| M2.x | Epiloghi tematici con via veterani, 30 XP/capitolo, 150 XP alla conclusione, ricompense esclusive protette in validatori/import/sync, nomi editoriali dei capitoli, personaggio preferito con fonte canonica (`chx`) | ✔◐ | m2_core, m2_guard, m2_ui, tessera_pref_ch |
| M3.1 | Revisione indipendente integrata; Variante Prima verificata (sfondo animato, mandato) | ✔◐ | m3_ui 38, m31_ui 20 |
| M5.2 | Coerenza cromatica (token `--c5-*`, base antracite, accenti bronzo/oro/ambra, modalità chiara, copertine/sigilli/anello/celebrazioni preservati) **approvata come direzione grafica (9,5/10)**; correzione etichetta «Conclusa» (regressione introdotta e corretta in m52b) e scorrimento sotto il pulsante ☰ | ✔◐ | m52_contrasto 0/940, m52_chip_test (rosso prima, verde dopo) |
| Tessera | Guardie T0, catalogo congelato, additività | ✔ | 62/62, censimento OK, ui 110 |
| Dati | Chiavi esistenti non rinominate; nessun dato personale inviato | ✔ | review diff, a5_ui |
| Quiz | XP solo indiretto via Rapporti, mandati Quiz solo prestigio | ✔ (invariato) | catalogo §6–7 |
| Arcade | Solo prestigio; «Agente sul Campo» richiede 3–4 giochi | ⏳ | revisione soglie in macro-fase Arcade (Time Crisis rimosso, Multiverse Escape sospeso); sigilli ottenuti preservati |
| Contatore Stagioni | Fonte canonica v2 | ✔ | `stg-<n>` |
| Apple reale | Safari iOS/iPad: scroll, safe-area, offline, PWA, tastiera su iPhone nei moduli degli obiettivi | ◐ | da collaudare dall'utente |
| Limite noto | Eredità: l'identificazione delle chiavi già premiate è canonica (ordine cronologico), perché il registro classico non conserva quali chiavi hanno premiato quale Stagione; i conteggi restano esatti, l'attribuzione chiave→Stagione è una convenzione dichiarata | ◐ | documentato nel report M5.1 |
| Difetti noti irrisolti | Verifiche legacy non eseguibili (`d3a_test` baseline mancante, `tva_old.py`, FAIL storici in `tests/KNOWN_FAILS.json`) e avviso crawl `index.html`: elencati in `docs/MISSIONI_EVOLUTION_2_0_DIPENDENZE_E_VERIFICHE.md`, non legati a Missioni | ◐ | documento dedicato |
| Residuo | «Obiettivi personali» oltre M5.1 e Friends/Rankings leggono Missioni solo in macro-fase futura | ⏳ | documento dedicato |
