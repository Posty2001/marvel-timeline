# Consegna E3 — Finalizzazione Gioco e Progressione (build `20261223-0100-e3`)

Stato: **IN TEST, in attesa di collaudo Apple reale e approvazione. Consegna E NON completata. Consegna F NON avviata. Nessun deploy. R-001 APERTA.**
Base: E2 approvata come base; D4.2 integra e Consegna D congelata (nessun file di `atlante2/` toccato). Motori, salvataggi, XP, PC, sigilli, soglie e ricompense invariati (guardie: T0 78/0, censimento, `q2_freeze_test`).
Verifiche su Chromium EMULATO (iPhone 390×844, iPad 820×1180, desktop 1440×900); Safari/iPad reali NON eseguiti.

## 1. Palette TVA su Who Am I? e Secret Wars Draft (priorità grafica)
- Interfaccia ora solo nero/antracite (`#101114`/`#191a1e`/`#24252a`), bordeaux (`#781f32`/`#a8324a`) per i secondari, oro/beige dorato (`#ddbb82`/`#ecd2a2`) per pulsanti, bordi, selezioni, avorio (`#f3ead7`) per i testi. Token ufficiali in `:root` di entrambi i giochi; `theme-color` e barra condivisa `arcade/shared/arcade-nav.css` allineati.
- Applicata a TUTTE le schermate, non solo all'iniziale: setup (anche anteprime scenari), offerte, selezione, modale di uscita, assegnazione ruoli, battaglia, esito; Who Am I? setup, partita, aiuti, errore, vittoria, modale di uscita.
- Strumento `tools/arcade_palette_tva.py` (rimappa le tonalità 170°–330° dai sorgenti; `--verifica` = guardia; idempotente, token ufficiali in whitelist). 116 colori rimappati.
- **Preservate** (come richiesto): illustrazioni delle carte (ritratti procedurali `hsl`), scenari SVG di Draft (`sceneSvg`), payload dati, immagini webp. Restano quindi toni freddi dentro carte e scenari: sono arte, non interfaccia. Indicatori funzionali (sinergie verdi, +%/−%) invariati.
- Guardia `python3 tests/e3_palette_test.py`: statico + stile calcolato di ogni elemento UI (iPhone e desktop, setup/partita/offerte). Provata ROSSA sul sorgente precedente (5 FAIL) e VERDE ora (0).
- Non toccato: hub Arcade (`arcade/hub-b.css`, accenti viola/ciano per gioco, approvato in Consegna B) — da decidere se uniformarlo.

## 2. Quiz
Rivisti con catture a viewport reale (non full-page): setup di tutte le modalità, domanda, risultati, Campagna, mondo, Prova Suprema, Carriera, Statistiche.
- **Carriera compatta**: i requisiti dell'Onnisciente escono dal Grado e diventano una sezione separata «Onnisciente» (sesta scheda), richiamata da una riga «Requisiti dell'Onnisciente · n / 11» nel Grado (`quiz2/ui.js`, `quiz2/ui.css`). Dati e regole identici.
- Mappa livelli: alone di fondo sulle etichette (il percorso rosso attraversava «Frattura Temporale»).
- Test aggiornati per il cambio voluto (6 sezioni): `q7dp_test`, `q7_ui_test`.
- Osservazioni NON modificate (design approvato Q7): barra «Inizia» fissa sopra la navigazione; coriandoli del risultato possono coprire per un istante il titolo.

## 3. Miss Minutes sulla Centrale
Nella Centrale (`html[data-tva-view="centrale"]`) la linguetta resta ancorata al bordo (come in Atlante/Tessera), intera con tocco/focus; solo CSS di `missioni2/missioni2.css`, nessuna logica né posizione salvata modificata. Verificato iPhone e iPad: non copre più «+5 XP» e le frecce.

## 4. Rankings (RES-B2, parte)
Rivisti Archivio, Top, Tier List (iPhone/desktop). Difetto corretto: i numeri delle medaglie 1–3 erano oro su oro (illeggibili) → `assets/rankings-b.css`. `b5_rankings_test` verde. NON eseguita la revisione di Modelli, Immagini, Statistiche, Cestino, Backup con dati reali; il confronto Friends (RES-B3) resta alla Consegna C/F4.

## 5. Test Arcade bloccati — causa radice
`tests/arcade/{hub,int1,ux,offline}.py` cercavano `a.game`/`nav.games`/5 card (hub pre-Consegna B). Dal redesign (D-ARC-1: 3 giochi, markup `nav.ab-games a.ab-g`) il selettore non esiste → timeout. Non erano difetti dell'app. Aggiornati ai contratti attuali **senza rimuovere controlli**:
- selettori e conteggio (3 giochi, link corretti), shell/offline del SW per i soli giochi attivi;
- `int1` I4: i registri v2 scrivono marcatori di libro mastro all'avvio (`sgi:/sgu:`, `qm:/tg:`): sostituito il confronto cieco con I4c (valori esistenti identici, voci solo aggiunte) — XP/missioni/watched/nome/Tessera/Friends restano verificati;
- `ux` U1: **criterio modificato** — con le card illustrate di Consegna B le tre card non stanno più in una schermata (390×844: fondo ultima card 993 px); ora si richiede colonna di 3, prime due visibili, nessun overflow. **Segnalato come scelta di design da confermare.**
Esiti: hub 13/13, int1 13/13, ux 20/20, offline 10/10, ritratti 25/25, draft3 97/97.

## 6. Correzione di registro — Obiettivi personali
Le voci precedenti (E2 e registri) «Obiettivi personali NON implementati» erano sbagliate: **esistono dalla M5.1** (`docs/MISSIONI_EVOLUTION_2_0_M51_REPORT.md`, build `20261203-1800-m51`: «I miei obiettivi» in Oggi, max 3 attivi/12 in elenco, nessun XP; `missioni2/obiettivi*.js/css`). Non espansi in E3 (serve specifica approvata).

## 7. Esiti regressioni (eseguite, Chromium emulato)
T0 78/0 · censimento OK · quiz_csp 14 · q2_freeze OK (catalogo, quiz2/core.js, missioni2/core.js invariati) · q7dp 36/0 · q7_ui 494/0 · q6_ui 20/0 · m5_ui 52/0 · a7 110/110 · d 70 (tutti PASS) · d3 114/114 · d4 110/110 · f13_open 98/0 · b1, b2_home, b4, b5, b6, b7 (0 fallimenti) · e3_palette 0 · arcade: hub 13/13, int1 13/13, ux 20/20, offline 10/10, ritratti 25/25, draft3 97/97.
Preesistenti NON risolti (identici senza modifiche, già registrati): `m51_ui_test` O14 (23 ok/1 fail), `b2_test` T12 (119/1). Un primo `a7_test` sotto carico ha dato un long task di 751 ms (soglia 700): rieseguito da solo 110/110 (sensibile al carico, non un difetto).

## 8. Aperto
Safari/iPad reali; RES-B6 (HUD «Agente sul Campo» nel hub: contratto di sola lettura già in B, collaudo reale); revisione completa Rankings (Modelli/Immagini/Statistiche/Cestino/Backup); uniformare l'hub Arcade alla palette; Obiettivi personali (espansione); soglie «Agente sul Campo»; R-001 e kit FC. Skill/Design System da aggiornare dopo l'approvazione.

## 9. Difetto di pacchetto trovato dal controllo offline a freddo (ereditato da E2)
Il banner tablet/desktop di Secret Wars Draft (E2) usa `arcade/assets/arcade_hub.webp`, escluso per errore dall'allowlist («non referenziata»): nel deploy sarebbe stato 404 (offline 503). Corretto: file incluso nel pacchetto e nel precache Arcade (`tools/arcade_precache.py`, manifest rigenerato, +257 KB). Anche lo ZIP E2 ne era privo.
