# Missioni ed Evolution 2.0 — M0 «Persistenza e protezione dei dati» (build `20261129-1630-m0`)

Stato: **eseguita in TEST, in attesa di approvazione**. Nessuna nuova interfaccia runtime; XP, ranghi, distintivi, ricompense e catalogo congelato invariati. M1 NON avviata.

## Cosa è stato fatto (priorità dell'utente)
1. **Backup/sync completi**: il profilo (export, backup automatico, ripristino, sync) include ora `missioniV2`, `atlanteV2`, `tesseraV2`, `quiz` (prima assenti: perdita reale confermata). Campo assente in un file vecchio = dato locale intatto. Quiz: percorso dedicato nell'export generale, la partita in corso non si importa mai.
2. **Protezione** di `tessera-v2`, `tva-atlante-v2`, progressi Quiz: `proteggiRegistri` dentro `sostituisciProfilo` (unico punto di ingresso di import/ripristino/sync). Registri a sola crescita (unione/massimo): un backup più vecchio non abbassa XP, ricompense, stelle, sblocchi.
3. **Arcade**: backup esistente verificato; trovato e corretto un buco (`tva-draft-save-v2` non incluso).
4. **Registro permanente illimitato** `marvel-ultimate-timeline-missioni-v2` (nuova chiave additiva) + **migrazione sicura**: copia tecnica delle chiavi del registro classico, nessun XP, verificata (`verifyMigration`) prima del salvataggio.
5. **Niente riaccredito storico**: tetto di 200 voci del registro classico rimosso; `provaRicompensaMissione` controlla anche il registro permanente (lettura diretta se il core non è ancora caricato — difetto trovato dal test d'integrazione e corretto); Road to Doomsday derivata dal flag.
6. **Orologio e dispositivi**: fuso, regressioni fino a 7 giorni, futuro ≤ 400 giorni, giorno/settimana ISO.
7. **Motore idempotente** (`missioni2/core.js`, senza DOM/rete/XP): `grant` idempotente, tetti (Rapporti 15 XP/giorno, 300 XP/settimana, voci oltre il tetto registrate con 0 XP).
8. **Dati modificabili** (preferiti/raccolte Atlas, personalizzazioni Tessera): niente unione cieca; strategia a tre vie con base nel core (rimozione voluta rispettata, modifica > cancellazione, conflitto → più recente; senza base → unione). Nell'import il file sostituisce i modificabili (scelta dell'utente), sblocchi permanenti e registri non scendono.
9. **Migrazione tecnica separata dai crediti retroattivi**: in M0 nessun credito retroattivo; `src` = `classic`/`derived`/`v2`, `totalXp` conta solo `v2` (= 0 in M0).

## Verifiche (solo profili sintetici, nessun ripristino sui dati reali)
`node tests/m0_core_test.js` 31/31 · `python3 tests/m0_ui_test.py` 17/17 (migrazione, idempotenza, anti-riaccredito, export/import dispositivo nuovo, file vecchio, file con campo non ammesso rifiutato, registri non in calo) · T0 Tessera 56/56 · censimento OK · `tessera2_core_test.js` 12 · `a5_test.js` 46 · `release_packaging_test.py` 17 · `sw_cold_offline_test.py` 0 fail. ZIP `NETLIFY_TEST_20261129-1630-m0.zip`: 15,67 MB, 823 file, 0 errori, 1 avviso preesistente (crawl index.html).
Difetti trovati dal test e corretti: `oggettoVuoto` fuori ambito nella validazione (import sempre rifiutato); anti-riaccredito inattivo prima del caricamento asincrono del core.

## Conseguenze dichiarate
Il reset totale rimuove ora anche le chiavi nuove (con copia nel backup automatico); un backup più vecchio non può ridurre XP/ricompense; la fusione a tre vie non è collegata alla sync (i conflitti restano scelti dall'utente; sync account disattivata); la fonte degli XP resta il registro classico; la dimensione del backup automatico cresce. Safari/iPhone reali NON verificati.

## Progetto, catalogo, simulazioni, grafica
Aggiornati con le decisioni D-A…D-E: `docs/MISSIONI_EVOLUTION_2_0_PROGETTO.md` (Revisione 3), `docs/missioni2/CATALOGO_INIZIALE.md` (§9–§13: alternative rinnovabili, anti-farming, Incursione senza doppio XP, coerenza), `docs/missioni2/SIMULAZIONI_XP.md` (intensivo 35, veterano 42, regolare 61, occasionale 150 giorni; veterano ≤ regolare). Anteprime v2: soli sfondi esclusivi rifatti a più livelli; tutte le 16 schermate riviste; valori di mandati/campagne allineati al catalogo. Font delle anteprime = sostituti (Lora/IBM Plex Mono), non quelli reali dell'app.
