# MICRO ROADMAP POST-CONSOLIDAMENTO — registro delle microfasi future (15/12/2026)

Scopo: **nessuna microfase futura dimenticata**. Ogni voce: fonte · stato · dipendenze · decisioni approvate · requisiti di accettazione. Stati: **RINVIATO** (previsto, in attesa del suo turno) · **SOSPESO** (fermo per condizione esterna/decisione) · **CANCELLATO** (decisione esplicita, non reinserire) · **DA DECIDERE**. Numerazione B (ufficiale)/A (storica) come da `MATRICE_CORRISPONDENZA_MACROFASI.md`. Vincoli comuni: solo TEST, 0 € (tetto 1 €/mese), nessun deploy autonomo, ID/salvataggi/ricompense preservati, Arena 2.0 e Squadre Marvel esclusi, nessun «completata» senza approvazione.

## 0. Cancellato (non reinserire)
Multiverse Arena 2.0 · Squadre TVA/gruppi 2–6/TVA Group/Squadre Marvel · «Modalità Prima di Doomsday» come modalità separata (si migliora Road to Doomsday) · Time Crisis dalla versione distribuita (sorgenti conservati) · switch a Firestore/servizi a pagamento (Fonte: DECISIONI 24/11, D-ARC-1).
**Sospeso (non cancellato)**: Multiverse Escape (D-ARC-1) · connettori TMDB/Comic Vine/Marvel per immagini (termini non chiariti) · grounding Gemini (solo con fatturazione disattivata confermata) · push notification (da valutare senza costi).

## 1. TVA Comics Library (B9 / A08) — RINVIATA, non avviata
Fonte: roadmap §08; DB Expansion W8/W9 («Comics Library futura separa»); decisioni D7 (Comic Vine solo piano gratuito, chiave nei Secret) e D12.
| Micro | Requisito | Stato | Dipendenze | Accettazione |
|---|---|---|---|---|
| CL1 | Catalogo fumetti con attenzione alle **edizioni italiane** | RINVIATO | fonti per edizioni IT da individuare (nessuna decisa) | catalogo con fonte per voce; nessun dato inventato |
| CL2 | Ordini di lettura | RINVIATO | CL1, Atlas | ordini con fonte, spoiler gestiti |
| CL3 | Saghe ed eventi | RINVIATO | 1.391 eventi/saghe in staging (D12, seconda fonte mancante) | solo voci verificate/documentate dichiarate |
| CL4 | Universi fumettistici | RINVIATO | universi 79 (Atlas) + 4.088 in staging | coerenza con Atlas |
| CL5 | Collezione personale: posseduti/letti/da acquistare | RINVIATO | chiave salvataggio additiva (data-guardian), backup | nessuna perdita dati, backup/ripristino |
| CL6 | Progressi di lettura | RINVIATO | CL5 | XP/ricompense solo se approvati |
| CL7 | Collegamenti con Atlante | RINVIATO | CL1–CL4 | link ID-based, nessun omonimo fuso |
Decisioni aperte: fonti per edizioni italiane; modello XP della lettura (nessuno approvato); termini Comic Vine per metadati oltre l'ID (D7: solo ID/nome).

## 2. Timeline Immersive (B10 / A09) — RINVIATA, non anticipata
Fonte: roadmap §09. Micro: TI1 schede avanzate film/serie · TI2 personaggi e attori · TI3 curiosità/easter egg · TI4 scene post-credit · TI5 riferimenti ai fumetti · TI6 collegamenti narrativi · TI7 integrazione Atlante ed Episodes · TI8 **protezione intelligente dagli spoiler** (collegare alla politica D8 a tre livelli del Quiz). Dipendenze: dati Atlas/DB, CL (riferimenti fumetti), Design System (CP1). Accettazione: dati con fonte, spoiler configurabili, nessuna regressione Timeline numerata (138 titoli, D4 DB).
**Road to Doomsday (miglioramento, decisione 24/11)**: RD1 tre livelli Essenziale/Consigliato/Facoltativo · RD2 distinguere collegamenti confermati/narrativi dimostrabili/ipotesi editoriali · RD3 coerenza missione, 16 opere (N°015…125), +300 XP, badge · RD4 nessuna assegnazione duplicata se la classificazione cambia · RD5 risolvere i punti dell'audit 15/10: 16 titoli «essenziali» fuori dal percorso (32/35 schede se estesa) → decisione utente (dichiarare «ripasso» o estendere) · RD6 N°136/N°139 = preparazione editoriale, non prerequisiti · RD7 peso contestuale N°069/073/094 · RD8 date Doomsday: «Confermato» per mercato, data italiana prioritaria. Stato: RINVIATO; decisioni RD5/RD7 DA DECIDERE.

## 3. Completamento TVA Live (B11 / A10) — PARZIALE
Fonte: roadmap §10; `docs/TVA_LIVE.md`, `TVA_LIVE_AUTOMATION.md`, `TVA_LIVE_ROLLBACK.md`. Fatto in TEST: 1.0 (calendario, trailer, avvisi interni) e 1.1 (aggiornamento automatico via scheduler in repo separato; commit bot «TVA Live: aggiornamento catalogo»). Micro aperte: TL1 **verifica dello scheduler automatico** (esito reale, permessi minimi, run ricorrenti) · TL2 calendario uscite (completamento) · TL3 trailer ufficiali (solo canale `@marvel` verificato; `@MarvelHQ` disabilitato) · TL4 avvisi/promemoria · TL5 **TVA News solo se esiste una fonte adeguata** (oggi: non sviluppate) · TL6 push notification da valutare senza costi (oggi: solo avvisi interni; Safari iOS: nessuna promessa) · TL7 Live Room a due (adattata in Friends F3) · TL8 collegamenti Timeline. Accettazione: catalogo valido mai sostituito da dati dubbi, rollback documentato, 0 €.

## 4. Cloud & Data Security residuo (B12 / A11-requisiti recuperati) — PARZIALE, parte «essenziale» anticipata nel Consolidamento
Fonte: roadmap §11 «Requisiti recuperati (24/11)»; F-A1/F-A2; Friends; Quiz Q1.1. Micro:
| ID | Requisito | Stato | Nota |
|---|---|---|---|
| CS1 | **SRI** degli SDK Firebase classici (`tools/sri_firebase.*`, `tools/apply_sri.py`) | PRO, hash da calcolare dall'utente (sandbox senza accesso a gstatic) | anticipata in Consegna A |
| CS2 | Regole di sicurezza per utente **F-A2** (`users/{uid}`) e autenticazione e-mail/password F-A1 | PAR | connessa a Friends; non dichiarata chiusa |
| CS3 | Unicità Variant ID, App Check se a costo 0 € | DA DECIDERE | compatibilità costo |
| CS4 | Sincronizzazione cloud/backup/ripristino coerenti (profilo, `tessera-v2`, `tva-atlante-v2`, `missioni-v2`, `tvaquiz-v2`, `friendsV3`) | PAR | test su dati sintetici; mai ripristini su dati reali |
| CS5 | **Compattazione storico Quiz tra dispositivi** (stima per difetto) e `qp:` crescita; `er:/qa:` non monotoni | RINVIATO | Quiz Q1.1/Q6 limiti dichiarati |
| CS6 | **Privacy ascoltatori dopo revoca/blocco (Friends)**; distinguere dati già ricevuti legittimamente da quelli ricevuti dopo la revoca; non dichiarare revoca lato server garantita senza prove | **OBBLIGATORIO prima della release consolidata** | CP10 |
| CS7 | **F3-R3 pulizia nodi `rt`**: NON modificare le regole solo per questo; accorpare alla prossima modifica necessaria compatibile con le priorità di sicurezza | RINVIATO (decisione 15/12) | nuovo collaudo ufficiale a ogni modifica regole |
| CS8 | Test BLOCKED (8)/NOT RUN (10) di `RESULTS_C26.md` + FAIL preesistenti: riscrivere o ritirare in modo documentato | RINVIATO | senza alterare i risultati |
| CS9 | Sicurezza account, CSP (rigidità senza rompere il Quiz: guardia `quiz_csp_test`), censimento Firestore residuo | Consegna A (census) | non eliminare Firestore prima di verificare tutti gli usi (storico, sync, migrazione, rollback) |
| CS10 | Installazione/aggiornamento PWA, Safari/iPhone reali, VoiceOver | DA FARE dall'utente | nessun esito è superato finché non riferito |

## 5. Final Release (B13 / A11) — RINVIATA (dopo Consolidamento Premium)
Fonte: roadmap §11; ordine operativo 12/12. Micro: FR1 coerenza grafica generale · FR2 Home e Centrale TVA · FR3 prestazioni · FR4 compatibilità Safari/iPhone/iPad · FR5 PWA install/aggiornamenti · FR6 collaudo generale (integrato) · FR7 pubblicazione stabile **solo dopo approvazione esplicita**, con **piano di rollback** (ZIP produzione corrente + tag pre-consolidamento) · FR8 aggiornamento skill TVA e Design System dopo l'approvazione · FR9 risoluzione di tutte le riserve del registro (nessuna dichiarata risolta senza evidenza). Il Consolidamento Premium (CP0–CP13) esegue la maggior parte di FR1–FR6; FR7 resta con l'utente.

## 6. Espansione incrementale del database (B3, dopo db9) — RINVIATA, solo su richiesta
Fonte: `DATABASE_EXPANSION_INCREMENTALE.md`, `…_VERIFICHE_IN_SOSPESO.md`, `…_W9_CHIUSURA_REPORT.md`. Obiettivi di crescita (non raggiunti, **nessun dato inventato**): varianti 300+ (171 documentate fonte singola, 0 verificate, 2.520 in staging) · universi 100+ (79 consultabili: 43 verificati+34 fonte singola+2 da riconciliare; 4.088 staging) · relazioni 10.000+ (8.372 documentate, 993 verificate) · eventi/saghe 1.391 in staging · ritratti nuove identità (solo import privato, termini TMDB non confermati) · completare relazioni Comic Vine dei 305 personaggi mancanti · Livelli A/B da completare (449/469) · Comics Library separata. Sistema: `tools/db_ricostruisci.py`, `tools/db_w9_chiusura.py`, `tools/db_relverify.py`. Accettazione: standard D12 invariato (verificata = ≥2 fonti indipendenti OPPURE 1 primaria inequivocabile; fonte singola secondaria = «documentata», mai XP/completamenti).

## 7. Crescita incrementale del Quiz — RINVIATA (obiettivo permanente)
Fonte: `QUIZ_Q2_MANUTENZIONE_INCREMENTALE.md`, `QUIZ_Q2_CERTIFICAZIONE_INCREMENTALE.md`, CLAUDE.md. Micro: **M1** 10.000+ fatti verificati (oggi 0/10.000+ nel registro fatti; 73 domande «verificata») via `quiz_q2_cert_incrementale.py` solo con fonti realmente lette · **M2** convertire le 350 «indicata» (a «documentata» con passo letterale) · **M3** ricalibrare la difficoltà con dati reali (591/1.934/2.006/260 euristica) · **M4** margine concetti distinti 5.031 vs 5.000 (+31): compensare ogni ritiro · **M5** riequilibrio per opera/tema («trama» ≈69 %) · **A1–A5** cinque segnalazioni d'audit (domande `r33-fin-*`) · rinvii Q3 R1–R4 · spoiler dei profili a 5 indizi · collegamento domanda→episodio/dossier · fumetti: nuove fonti solo con approvazione. Accettazione: `q2_freeze_test` + registro ID append-only; nessuna modifica del catalogo congelato senza il processo incrementale.

## 8. TVA Image Resolver / Portrait Bulk Import — SOSPESO (per base autorizzativa), obiettivo preservato
Fonti: `TVA_IMAGE_RESOLVER_PIANO.md`, `…_SONDA_REPORT.md`, `TVA_PORTRAIT_BULK_IMPORT_FATTIBILITA.md`, `…_IA_ILLUSTRAZIONI_FATTIBILITA.md`, `data/image_resolver/`. **Obiettivo (preservato)**: copertura dell'intero archivio personaggi (2.147 voci nel modello: 1.976 identità + 171 varianti; oggi ritratti pilota ≈ 10 + 40 + 296 candidati storici solo come metadati).
| Decisione | Contenuto | Stato |
|---|---|---|
| D-IR-1…6 | proposta automatica solo ≥0,85 come «proposta»; hotlink TMDB con attribuzione sì/Comic Vine dopo conferma; niente copia locale finché i termini non sono chiariti; varianti = emblema TVA o scelta manuale; onde R3→R5; sonda R1 con workflow additivo | CONFERMATE 09/12 |
| D-IR-7/8/9 | nessuna estensione Wikidata/Commons (resa ≈0 %); media = «Da cercare», non approvabile; foto interpreti solo nelle loro schede | CONFERMATE |
| D-IR-10 | Bulk Import = strumento **complementare**; obiettivo: automatizzare il reperimento, non solo l'importazione | CONFERMATA; NON avviato |
| D-IR-11 | modello esportabile 2.147 voci (`modello_voci.csv/json`) | FATTO (dati) |
| D-IR-12 | tre richieste di autorizzazione (TMDB/Comic Vine/Marvel) in inglese | NON INVIATE; connettori sospesi fino a risposta scritta |
| D-IR-13 | JPEG ≤1024 px, q 0,82, «conserva originale», mai ingrandire | CONFERMATA |
| **D-IR-14** | pilota illustrazioni AI «non ufficiali»? (10 voci note, 0 varianti, locale sul PC dell'utente, risultati solo nel Centro di revisione) | **DA DECIDERE** |
| **D-IR-15** | hardware disponibile (GPU?) | **DA DECIDERE** |
| **D-IR-16** | dicitura/stato visivo definitivi delle illustrazioni AI | **DA DECIDERE** |
Pilota ritratti (09/12): 10 voci (Maggott e Hypno-Hustler al posto di Knull/Doctor Doom), badge «AI», provenienza in file separato; **importazione sospesa**. Vincoli: nessuna immagine nel repository/ZIP/deploy; non sovrascrivere ritratti approvati; mai immagini di altre varianti/universi; nessun acquisire/distribuire senza base autorizzativa; Draft: 0/120 ritratti con diritti verificati; 0 €. Accettazione: ritratti sempre privati (IndexedDB), scelta dell'utente, copertura misurata sulle 2.147 voci.

## 9. Manutenzione futura del Design System — RINVIATA (processo permanente)
Fonte: skill `tva-design-system` (`references/update-protocol.md`), CLAUDE.md. Micro: DS1 dopo ogni macro-fase approvata aggiornare Design System e skill TVA pertinenti (una macro-fase non è chiusa finché non sono aggiornate) · DS2 `references/palette.json` come fonte unica dei token; dopo CP1 il token CSS runtime `assets/tva-tokens.css` e `palette.json` devono restare allineati (test di allineamento) · DS3 coerenza cromatica M5.2 = riferimento ufficiale · DS4 rubrica a 10 criteri (target ≥9, giudizio finale dell'utente) · DS5 baseline `visual_check.py`/`compare_shots.py` per ogni lavoro grafico · DS6 nuovi componenti/sezioni solo come estensione, non nuova direzione artistica · DS7 registrare incidenti grafici ricorrenti (cancelli CSS del guscio, linguetta MM, contrasto sfondi).

## 10. Altri requisiti futuri già nei registri (non persi)
Rifinitura globale (elenco 09/12): redesign Arcade e Rankings, revisione prioritaria Tessera/Stile (slot sovrapposti), Home/Centrale · quiz «da dove inizio», `preferredMode`, locandine per titolo (PUNTI DA CHIARIRE 8) · Miss Minutes: valutazione reale ≥50 domande, quota Gemini, archivio 077/125 · Atlas: verifiche Apple, 34 link ambigui risolti, ritratti in compilazione · Missioni: Obiettivi personali (CP6), soglie «Agente sul Campo» (proposta in `PROPOSTE_TECNICHE_CP0_REV.md`), integrità dati reali M0–M2 · Friends: R-C1, Match/Serate/Rankings revisione grafica per schermata, backup D10.


## Aggiornamento 15/12/2026 01:37 (decisioni CP0.1; nulla rimosso)
§8 Image Resolver: D-IR-14 = pilota di 10 personaggi; D-IR-15 = hardware da accertare; D-IR-16 = indicazione discreta «AI»; nessuna produzione massiva; riconciliazione 2.147 = 1.976 identità + 171 varianti (le 24 entità cosmiche del catalogo 2.171 non sono nel modello: decisione in CP4). §4 CS-SDK: vendoring locale degli SDK Firebase classici (verifica provenienza/licenza/integrità/compatibilità, isolamento da Friends). Nuova voce **Atlante/Osservatorio — revisione progettuale in CP4** (v. `DECISIONI_CP0_1.md`). Agente sul Campo: equivalenza 1/2/3 approvata, implementazione nella fase Arcade.


### Consolidamento Premium — Consegna B, FASE DI PROGETTAZIONE GRAFICA (15/12/2026): SOLO ANTEPRIME, in attesa di valutazione; NON completata
Consegna A approvata come fondazione tecnica con riserve. Palette del DS affinata in `assets/tva-tokens.css` (antracite `#101114`, pannelli `#191A1E`, card `#24252A`, oro `#DDBB82`, ambra `#F59A23`, bordeaux `#781F32`; AA verificato, `tests/ca_ds_test.py` FAIL 0). Anteprime statiche con dati sintetici di Home (Centrale operativa), Arcade (3 giochi, D-ARC-1) e Rankings (Hall of Fame, Archivio + Editor Tier List) su iPhone/iPad verticale/iPad orizzontale/desktop: `docs/consolidamento/consegna-b/` (generatore `tools/cb_build_anteprime.py`, catture `tests/cb_shots_proposta.py`, baseline `tests/cb_shots_attuale.py`). Report `docs/consolidamento/CONSEGNA_B_PROGETTO_GRAFICO.md` (autovalutazione ≈ 9,3/10, sotto il target 9,5). **Nessuna modifica al runtime** (Home/Arcade/Rankings/temi invariati). Domande aperte: interpretazione di «Rete Ragnatele», spazio riservato a Miss Minutes, onboarding unico, unificazione dei temi (adattatori su aree congelate = serve autorizzazione). Collaudo F4 ancora aperto; riserve Consegna A (CSP, innerHTML, R-001) invariate; Consegne C–F e revisione Atlante/Mappa (Consegna D) NON anticipate; nessun deploy. Implementazione solo dopo l'approvazione delle anteprime; non dichiarare «completata».


## Aggiornamento 15/12/2026 — Consegna B (build `20261215-1530-b`): IN TEST, non completata
Consegna B implementata in un'unica build (vedi `CONSEGNA_B_REPORT.md`): B1 tema unico, B2 Home, B3 Miss Minutes/onboarding, B4 Arcade a 3 giochi + Agente sul Campo 1/2/3, B5 Rankings, B6 verifiche e confronti. Restano a carico delle consegne/fasi successive (nessuna eliminata): anteprima dello sfondo «Rete Ragnatele» (Tessera, decisione specifica), tematizzazione di Who Am I?/Draft, HUD Agente sul Campo (serve contratto di lettura), rifinitura di Statistiche/Filtri/confronto Friends in Rankings, collaudo Apple reale, locandine reali su dispositivo. Consegne C–F e revisione Atlante/Mappa (D) NON avviate.


### Consegna B — chiusura delle riserve (decisioni dell'utente 15/12/2026 20:25): SOLO REGISTRAZIONE + 2 correzioni nel branch; build B ancora IN TEST, NON completata
Direzione favorevole, redesign non integralmente completato. Decisioni: (1) «Rete Ragnatele» → Consegna C (revisione Tessera/Atelier; preservare ricompensa, emblema, sblocchi); (2) maniglia Miss Minutes fuori dai Rankings a tutto schermo approvata e verificata (`tests/b6_mmfab_test.py`, 3 viewport, Chromium emulato); (3) HUD «Agente sul Campo» nell'hub Arcade approvato via contratto di sola lettura con Missioni/Evolution (niente doppio calcolo, niente XP); (4) armonizzazione di Who Am I? e Draft al tema unico autorizzata. Interventi residui RES-B1…B9 con destinazione (C/E/D/collaudo) in `docs/consolidamento/CONSEGNA_B_CHIUSURA_RISERVE.md`; nessuna micro-release solo grafica; obiettivo 9,5/10 non abbassato. Il test ha trovato due difetti reali della build B, corretti nel branch ma presenti nello ZIP consegnato: R-030 (maniglia nascosta dopo l'uscita da Rankings) e R-031 (maniglia sul bordo di «Inizia il viaggio» su iPhone 390×844). Collaudo Apple e F4 NON superati; riserve di sicurezza e microfasi future invariate; Consegna C subordinata all'autorizzazione; solo TEST, nessun deploy.
