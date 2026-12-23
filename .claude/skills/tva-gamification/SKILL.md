---
name: tva-gamification
description: Regole XP, ranghi, livelli, distintivi, ricompense e progressione approvate di TVA Archives (Tessera, Atlas A5, Arcade, Rankings, Road to Doomsday). Usare prima di toccare qualunque calcolo XP, ricompensa, sblocco, badge, classifica o progresso; NON usare per progettare Missioni ed Evolution (non ancora decise).
---

# TVA Gamification

Questa skill **preserva** ciò che l'utente ha approvato. Non è un manuale generico di gamification e non autorizza nuove meccaniche. Precedenza: utente > `CLAUDE.md`/roadmap > questa skill > skill generiche di game design (non installate di proposito).

## Regole approvate (fonti: roadmap, `docs/ATLANTE_2_0_REGOLE_XP_BADGE.md`, `docs/TESSERA_TVA_2_0_ANALISI_E_PROGETTO.md`)
- **Ranghi e livelli sono due scale separate**: rango = 8 gradi a percentuale (`TESSERA_TIERS`, esposti in sola lettura da `window.tvaRankInfo`), livello = XP. Soglie, calcoli, ricompense e regole **invariati**; la Tessera li affianca solo nella presentazione («Passaporto di carriera»). Livelli senza nome restano numerici.
- **Catalogo ricompense/titoli** in `window.tvaRewards` (chiavi `R('id', nome, …)`), distintivi (14), Stagioni TVA, banca missioni (limite 200 della banca; non toccare). Chiavi profilo: `rewards`, `badgesEarned`, `missioneXpBank`, `titoliStagione`, `roadToDoomsday`.
- **Atlas (A5, registro `tva-atlante-v2`)**: dossier +2, hub +15, universo +25, confronto +5, raccolta +5, badge +40 (8 badge), relazione Nexus +1 (max 10/giorno dentro il tetto); **tetto 30 XP/giorno** con accredito differito (nulla si perde); ricompensa unica e permanente per chiave; nessun farming apri/chiudi; nessuna revoca quando il registro cresce; alias/segnaposto/duplicati non danno nulla; dossier «esplorato» = nella stessa apertura ≥10 s visibili + scorrimento ≥60 % + ≥2 sezioni. Unica modifica a Tessera: riga additiva `leggiXpAtlante()` (somma `xp[d]` con `d ≤ oggi`).
- **Voci Database Expansion**: la progressione vale per le voci **verificate** (`eligible()` in `a5.js`); `documentata-fonte-singola` e `da-verificare` **mai** XP né completamenti; ricompense già ottenute mai revocate.
- **Sfondi animati Tessera**: 12 (4 subito, 8 sbloccabili con condizioni approvate), sblocchi **retroattivi e permanenti, nessun XP nuovo**; l'ultima scelta esplicita dell'utente prevale.
- **Road to Doomsday**: nessuna modalità separata; miglioramento futuro con tre livelli Essenziale/Consigliato/Facoltativo, preservando missione, 16 opere, progressi, badge e XP, **nessuna assegnazione duplicata**.
- **Arcade/Rankings**: preservare tutti i giochi, progressi e funzioni; Multiverse Arena 2.0 è cancellata. Rankings leggono la stessa identità della Tessera (requisito Friends: una sola identità digitale).
- Una funzionalità non è «completata» finché l'utente non approva.

## Regole di sviluppo
1. **Nessuna nuova fonte di XP, valore, soglia, badge o ricompensa** senza richiesta/approvazione esplicita; proporre in un documento, non nel codice.
2. Ogni ricompensa ha **chiave unica idempotente** (rieseguire = nessun effetto); il calcolo è puro e testabile (Core Node, vedi `tests/a5_test.js`).
3. **Confronto prima/dopo** dell'XP totale su profili sintetici (vuoto, medio, pieno, con missioni) per ogni modifica che sfiori la Tessera; qualunque differenza non spiegata blocca.
4. Mai penalità, mai perdita di progresso, mai conteggi che scendono per ricalcolo dei dati (usare ledger).
5. Etichette oneste: «Non ancora ottenibile» + motivo quando manca il dato; conteggi derivati dai dati, mai fissi.

## Missioni ed Evolution (macro-fase 5) — NON ANTICIPARE
Non decisi: XP per missione, definizione di «completato» per singolo dossier/titolo, curve di evoluzione, ricompense, cadenza. Se un lavoro li richiede: **non inventare**, elencare le domande all'utente. Sono ammesse solo predisposizioni di contratti dati già approvate (nessuno slot vuoto in UI). Per progettarle, dopo l'approvazione dell'avvio, si potranno consultare riferimenti esterni, subordinati alle regole sopra.

- **Tessera 3.0 approvata e congelata (29/11)**: regole di rango/livello, vetrina, 12 sfondi (sblocchi retroattivi, nessun XP) = definitive.
- **Macro-fase 5 avviata solo come progetto (29/11)**: vedi `docs/MISSIONI_EVOLUTION_2_0_PROGETTO.md`; fino all'approvazione nessuna regola nuova entra nel codice.

## Guardie
`python3 tests/tessera_t0_test.py`, `node tests/a5_test.js`, `python3 tests/a5_ui_test.py`, `node tests/tessera2_core_test.js`, suite Arcade/Rankings pertinenti.

## Missioni ed Evolution 2.0 (decisioni approvate 29/11/2026)
D-A Arcade solo prestigio · D-B tetto 300 XP/settimana (Rapporti, Ordine, sostitute; sempre mostrato, missioni valide anche oltre il tetto con 0 XP) · D-C capitoli contano per le Stagioni · D-D Stagione +500 sempre · D-E retroattivi dei sigilli; Incursione/capitoli senza XP (nessun doppio +300). M0 = solo dati (`missioni2/core.js`, `totalXp` conta solo `v2`); catalogo in `docs/missioni2/CATALOGO_INIZIALE.md`. Nessuna regola XP esistente modificata.

## Aggiornare questa skill
Dopo ogni macro-fase approvata: riportare nuovi valori/regole **solo se approvati** (con data e riferimento al documento), spostare «Missioni ed Evolution» da «non anticipare» a regole definitive quando l'utente le avrà decise.
**Aggiornamento 03/12 (M3.1/M4):** Evolution = ledger additivo `evo-*`; Stagioni = registro permanente (`sgs:<attività>`, `sgi:<settimana>`, `stg-<n>`, +500 idempotente, 10 sigilli, max 3 sigilli Rapporti/settimana, nessuna penalità); migrate/retroattive/importazioni NON generano sigilli; Variante Prima/Due Stagioni leggono `stagFatte`. Aperto (M5): sovrapposizione con la Stagione TVA classica. Dipendenza Arcade: Time Crisis rimosso/Multiverse Escape sospeso → soglie «Agente sul Campo» da rivedere (non modificate).
**Aggiornamento 03/12 (M4.1):** sistema stagionale UNICO = Stagioni v2 (+500 una volta, 10 sigilli, max 3 Rapporti/settimana); la Stagione TVA classica non assegna più nulla di nuovo dopo `sgu:1` (storico/XP/titoli intatti); tratto classico in corso trasferito come sigilli ereditati (`sge:`, max 9, disgiunti dai già contati); attivazione = settimana più antica; autenticità: giorno valido, ts>0, non futura; classiche della settimana di attivazione NON riconosciute (nessuna evidenza); titoli di prestigio 1/3/6/10 Stagioni, nessun XP. Aperto: Stagioni classiche e mandati Variante Prima/Due Stagioni.

## M5 (03/12/2026, build m5, in attesa di approvazione)
Archivio sigillato: 8 voci × 10 XP (`arc-<id>`, idempotenti, retroattivo una tantum, non genera sigilli di Stagione). Stagioni classiche non contano per Variante Prima/Due Stagioni. Eredità continua dei sigilli classici (max 9). «Agente sul Campo»: soglie da rivedere nella macro-fase Arcade; sigilli già ottenuti preservati. Obiettivi personali: non decisi.

**Aggiornamento 03/12/2026 — Missioni ed Evolution 2.0 APPROVATA e CONGELATA (m52b, `799a65d`).** Regole definitive: 24 Rapporti/10 Ordini/8 sostitute; 3 Rapporti/giorno da 5 XP (max 15); Ordine 100 XP; tetto 300 XP/settimana sempre mostrato (oltre il tetto: valide a 0 XP); campagne 30 XP/capitolo + 150 alla conclusione (retroattivi senza XP, niente doppio +300); Evolution 4 specializzazioni × 3 sigilli + Variante Prima (prestigio, nessun XP diretto salvo dichiarato); Stagioni v2 uniche: 10 sigilli = +500 una sola volta, max 3 sigilli Rapporti/settimana, migrate/retroattive/importate non danno sigilli, Stagione classica congelata; trasferimento `sgu:1`; obiettivi personali senza XP; Arcade/Quiz solo prestigio (Quiz XP solo indiretto via Rapporti). Matrice: `docs/missioni2/M5_MATRICE_REQUISITI.md`. Dipendenza aperta: soglie «Agente sul Campo» nella macro-fase Arcade. Nessuna nuova regola XP senza approvazione.

**Aggiornamento 09/12/2026 — Quiz Marvel 2.0 chiuso operativamente con riserve (build `20261209-1200-q7dp`, commit `59da69b`, branch `release/quiz-marvel-2.0-q7dp`, ZIP `QUIZ_MARVEL_2_0_APPROVATA_q7dp.zip`).** Regole Quiz approvate/confermate: PC separati dall'XP TVA (nessuna nuova fonte di XP), totale PC derivato dal registro permanente a voci idempotenti; soglie dei gradi 0/150/375/750/1.275/2.250/3.750/6.000 PC (Onnisciente = 6.000 + requisiti qualitativi; gradi ottenuti mai tolti); B04 = «Serie Inarrestabile»; bonus per Prova +25/+15/+30 PC; nessuna revoca di ricompense. Aperti: `qp:` crescita, `er:`/`qa:` non monotoni, riepilogo PC nelle partite riprese. «Agente sul Campo» invariata (D-ARC-1: Arcade = 3 giochi attivi; soglie da rivedere solo con autorizzazione). Friends 3.0: nessuna modifica a XP/PC; duelli Friends invariati (hash golden).

### Aggiornamento Consegna E (E3–E4)
«Obiettivi personali» (M5.1): max 3 attivi / 12 in elenco, nessun XP, non espandere senza specifica approvata. «Agente sul Campo»: soglie 1/2/3 giochi diversi con Quiz incluso, **invariate** (verificate in `tests/m3_core_test.js` e `b4_arcade_test.py` in E4). L'HUD nell'hub Arcade è approvato nel principio (contratto di sola lettura con Missioni/Evolution) ma NON ancora implementato: serve l'approvazione del contratto; l'hub non deve calcolare né assegnare nulla.

