# MICRO ROADMAP CONSOLIDAMENTO (nessuna voce eliminata; stato iniziale: tutte «da fare» salvo CP0)

**CP0**: [x] audit codice/metriche · [x] 36 catture · [x] 8 documenti · [ ] approvazione utente del piano.
**CP1**: token runtime (`assets/tva-tokens.css`) · tipografia unica (Spectral/Inter/Plex Mono) · scala spaziature/raggi/ombre · componenti: bottoni, icone, card, menu, tab, modali, badge, tabelle, filtri, ricerca, navigazione, animazioni, stati vuoti, loader, errori, notifiche · safe-area · focus visibile globale · contrasto AA · adozione additiva · test `tokens_audit`, `visual_check`.
**CP2**: layout iPhone · iPad v · iPad o · desktop dedicati · menu laterali/accessi rapidi · spazi vuoti/sovrapposizioni · onboarding ripetuto · pulsanti ridondanti · header coerente · Rete Ragnatele · Road to Doomsday (3 livelli, XP invariati) · elementi fluttuanti (linguetta MM).
**CP3**: contesto/identificazione personaggio-variante · link Atlas/scheda · qualità/ambiguità · UI/overlay · set ≥50 domande reali (senza piani a pagamento) · lettura limiti AI Studio.
**CP4**: link tutte le categorie · associazioni errate personaggio/universo/interprete · profondità dossier · coerenza conteggi · ritratti approvati preservati · D-IR-7…16 · D12 varianti · piano Comic Vine/TMDB solo con autorizzazione.
**CP5**: indagine bug slot · livelli indipendenti (sfondo, cornice, colori, emblemi, titoli, effetti, animazioni, vetrina, altri) · anteprima/applica/annulla/ripristina · combinazioni salvabili · conflitti · integrazione Friends · sblocchi/XP/titoli/ricompense preservati.
**CP6**: rifinitura Centrale · Obiettivi personali (se specificati) · Agente sul Campo (dopo decisione) · congelamento M0–M2 dopo conferma dati reali.
**CP7**: hub · Ruota (invariata) · Rapida · Ascesa · Sopravvivenza · Allenamento · Giornaliera · Campagna · Mappa · Boss · Prove Supreme · Carriera · Trofei · Statistiche · Risultati · Collezione · link Atlas · fonti · spoiler · qualità domande · riserve Q7 · manutenzione A1–A5/M1–M5 · collaudo reale.
**CP8**: UI 3 giochi · SW/allowlist/precache · copertine · identità TVA · salvataggi/stat/XP/ricompense preservati · onboarding · link missioni · compatibilità backup · offline freddo.
**CP9**: redesign UI/UX · via il viola · classifiche preservate · integrazione Friends/affinità.
**CP10**: privacy ascoltatori · F3-R3 · R-C1 · F3B→F4 · revisione Insieme/Chat/Attività/Rankings/Archivio · Tessera sync · chat realtime · Match · duelli · Serate · Live Room · affinità · archivio · raccolte · comunicazioni · offline · backup · privacy · collaudo reale.
**CP11**: ordinamento · speciali · duplicati · stagioni · episodi · visto · voti/medie · persistenza · link Quiz/Atlas · dati mancanti · date incoerenti · target tattili ≥44.
**CP12**: dimensioni · peso index · avvio · lazy · immagini · memoria · SW/cache · fluidità · Safari · accessibilità/contrasto/tastiera · backup/restore · sicurezza · privacy · migrazioni (misure etichettate emulate/reali).
**CP13**: pacchetto consolidato · collaudo Apple reale · checklist · rollback · approvazione · tag.
**Macro-fasi future (preservate)**: TVA Comics Library · Timeline Immersive · TVA Live completamento · Cloud & Data Security residuo · Final Release.


## ERRATA CP0.1 — CP4 e CP3 con conteggi effettivi
**CP4 (aggiunte)**: riconciliare per ID canon↔runtime le Δ2 (entità cosmiche 22/24, universi 77/79) · riconciliare livelli A/B/C (6.793 vs 6.801) · decidere come contare dimensioni/realtà alternative (oggi solo categoria `universo`) · rendere coerenti i contatori Atlas classico (27/300/138) e Atlas v2 (79/2.171/6.801) (F06) · mostrare nell'UI «verificata / documentata fonte singola» · progredire verso 100+ universi e 300+ varianti **solo** con la verifica incrementale D12 (vedi `PROPOSTE_TECNICHE_CP0_REV.md`).
**CP3 (aggiunte)**: verificare con domande reali la copertura delle 315 identità storiche (solo 53 trovate per nome nell'archivio statico `core+atlas_db`) e delle 357 voci arricchite; test di coerenza MM↔Atlas.
**CP7 (aggiunta)**: controllo referenziale profili/domande Q2 ↔ alias Atlas (nessun legame ID oggi).


## CP4 — REQUISITO OBBLIGATORIO «Revisione Atlante e Mappa del Multiverso» (15/12/2026, decisione utente)
Revisione progettuale **prima** dell'implementazione (struttura funzionale + anteprime da approvare; l'utente rivede con ChatGPT): gerarchia dati; universi vs dimensioni vs realtà alternative vs raggruppamenti editoriali; navigazione per livelli; scalabilità oltre 79 universi; ricerca/filtri/collegamenti narrativi (nessun collegamento canonico inventato); schede universo; confronto; integrazione personaggi/varianti/opere/Timeline; layout iPhone/iPad/desktop; direzione artistica premium. Include la riconciliazione 2.147 (modello ritratti) ↔ 2.171 (24 entità cosmiche) e le Δ2 canon/runtime. Dettaglio in `DECISIONI_CP0_1.md`. Si esegue in Consegna D, non prima.


## Aggiornamento 15/12/2026 — Consegna A (build `20261215-1200-ca1`)
Eseguita la Consegna A del Consolidamento Premium (Design System runtime additivo, sicurezza essenziale SDK/CSP/sink HTML, anteprime, regressioni): vedi `docs/consolidamento/CONSEGNA_A_REPORT.md`. In attesa di collaudo e approvazione; B–F non avviate.


### Consolidamento Premium — Consegna B, FASE DI PROGETTAZIONE GRAFICA (15/12/2026): SOLO ANTEPRIME, in attesa di valutazione; NON completata
Consegna A approvata come fondazione tecnica con riserve. Palette del DS affinata in `assets/tva-tokens.css` (antracite `#101114`, pannelli `#191A1E`, card `#24252A`, oro `#DDBB82`, ambra `#F59A23`, bordeaux `#781F32`; AA verificato, `tests/ca_ds_test.py` FAIL 0). Anteprime statiche con dati sintetici di Home (Centrale operativa), Arcade (3 giochi, D-ARC-1) e Rankings (Hall of Fame, Archivio + Editor Tier List) su iPhone/iPad verticale/iPad orizzontale/desktop: `docs/consolidamento/consegna-b/` (generatore `tools/cb_build_anteprime.py`, catture `tests/cb_shots_proposta.py`, baseline `tests/cb_shots_attuale.py`). Report `docs/consolidamento/CONSEGNA_B_PROGETTO_GRAFICO.md` (autovalutazione ≈ 9,3/10, sotto il target 9,5). **Nessuna modifica al runtime** (Home/Arcade/Rankings/temi invariati). Domande aperte: interpretazione di «Rete Ragnatele», spazio riservato a Miss Minutes, onboarding unico, unificazione dei temi (adattatori su aree congelate = serve autorizzazione). Collaudo F4 ancora aperto; riserve Consegna A (CSP, innerHTML, R-001) invariate; Consegne C–F e revisione Atlante/Mappa (Consegna D) NON anticipate; nessun deploy. Implementazione solo dopo l'approvazione delle anteprime; non dichiarare «completata».


## Aggiornamento 15/12/2026 — Consegna B (build `20261215-1530-b`): IN TEST, non completata
Consegna B implementata in un'unica build (vedi `CONSEGNA_B_REPORT.md`): B1 tema unico, B2 Home, B3 Miss Minutes/onboarding, B4 Arcade a 3 giochi + Agente sul Campo 1/2/3, B5 Rankings, B6 verifiche e confronti. Restano a carico delle consegne/fasi successive (nessuna eliminata): anteprima dello sfondo «Rete Ragnatele» (Tessera, decisione specifica), tematizzazione di Who Am I?/Draft, HUD Agente sul Campo (serve contratto di lettura), rifinitura di Statistiche/Filtri/confronto Friends in Rankings, collaudo Apple reale, locandine reali su dispositivo. Consegne C–F e revisione Atlante/Mappa (D) NON avviate.


### Consegna B — chiusura delle riserve (decisioni dell'utente 15/12/2026 20:25): SOLO REGISTRAZIONE + 2 correzioni nel branch; build B ancora IN TEST, NON completata
Direzione favorevole, redesign non integralmente completato. Decisioni: (1) «Rete Ragnatele» → Consegna C (revisione Tessera/Atelier; preservare ricompensa, emblema, sblocchi); (2) maniglia Miss Minutes fuori dai Rankings a tutto schermo approvata e verificata (`tests/b6_mmfab_test.py`, 3 viewport, Chromium emulato); (3) HUD «Agente sul Campo» nell'hub Arcade approvato via contratto di sola lettura con Missioni/Evolution (niente doppio calcolo, niente XP); (4) armonizzazione di Who Am I? e Draft al tema unico autorizzata. Interventi residui RES-B1…B9 con destinazione (C/E/D/collaudo) in `docs/consolidamento/CONSEGNA_B_CHIUSURA_RISERVE.md`; nessuna micro-release solo grafica; obiettivo 9,5/10 non abbassato. Il test ha trovato due difetti reali della build B, corretti nel branch ma presenti nello ZIP consegnato: R-030 (maniglia nascosta dopo l'uscita da Rankings) e R-031 (maniglia sul bordo di «Inizia il viaggio» su iPhone 390×844). Collaudo Apple e F4 NON superati; riserve di sicurezza e microfasi future invariate; Consegna C subordinata all'autorizzazione; solo TEST, nessun deploy.
