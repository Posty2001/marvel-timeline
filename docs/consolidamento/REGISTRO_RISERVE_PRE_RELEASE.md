# REGISTRO RISERVE PRE-RELEASE — CP0 (15/12/2026)

Nessuna riserva è dichiarata risolta in CP0. Severità: **B** = bloccante per la release consolidata, **A** alta, **M** media, **N** nota/limite dichiarato. Colonna «CP» = fase che la tratta.

| ID | Area | Riserva | Sev | CP |
|---|---|---|---|---|
| R-001 | Friends | Privacy degli ascoltatori dopo blocco/revoca (nessun dato dell'altro membro deve restare visibile/aggiornarsi) | **B** | CP10 |
| R-002 | Friends | F3-R3 pulizia sessioni `rt` (richiede modifica regole + nuovo collaudo ufficiale) | A | CP10 |
| R-003 | Friends | Punteggi duelli fidati lato client; sessioni `rt` non cancellabili | M | CP10 |
| R-004 | Friends | R-C1 ripristino classico; F3B→F4 su dati reali non verificato | A | CP10 |
| R-005 | Friends | F4: collaudo reale (Safari/iPad/due account) non eseguito; redesign non al livello 9,5 | A | CP10 |
| R-006 | Sicurezza | SRI assente sugli script Firebase/gstatic; CSP con `unsafe-inline`; Firestore compat residuo nel guscio — **PARZIALE 15/12 (Consegna A): SDK locali con SRI, gstatic/firestore fuori dalla CSP; restano `unsafe-inline` e ramo Firestore dormiente** | **B** | CP12 |
| R-007 | Sicurezza | 118+16+5+6 `innerHTML` da audit puntuale | A | CP12 |
| R-008 | Arcade | D-ARC-1 non implementata (5 giochi in UI/SW/pacchetto) | **B** | CP8 |
| R-009 | Missioni | «Agente sul Campo» dipende da Time Crisis/Escape | A | CP6/CP8 |
| R-010 | Missioni | Integrità dati reali non confermata → M0/M1/M2 non congelate; `m2_ui_test` #13/#15, Veterani #9 intermittenti | M | CP6 |
| R-011 | Tessera | Bug slot sovrapposti Tessera/Stile, causa non accertata | A | CP5 |
| R-012 | Quiz | Collaudo Apple reale Q3–Q7 non eseguito; `q4_core_test` A6 FAIL preesistente; 7 avvisi crawl | A | CP7 |
| R-013 | Quiz | Manutenzione Q2/Q3 (A1–A5, M1–M5); 0/10.000+ fatti verificati; «indicata» 350 | M | CP7 |
| R-014 | Quiz | `qp:` in crescita; `er:/qa:` non monotoni; compattazione storico tra dispositivi; capacità 3 MiB | M | CP7/CP12 |
| R-015 | Atlas | Verifiche Apple reali (`ATLANTE_2_0_VERIFICHE_IN_SOSPESO.md`) | M | CP4 |
| R-016 | Database | Varianti 0 verificate (D12), universi 43/100+, relazioni 8.372/10.000+ | M | CP4 |
| R-017 | Immagini | 0/120 ritratti con diritti verificati; D-IR-14…16 aperte; ritratti nuove identità assenti | A | CP4 |
| R-018 | Miss Minutes | Valutazione reale non raccolta; quota Gemini; gateway da ridistribuire; 077/125 mancanti | A | CP3 |
| R-019 | Timeline | 7 locandine TMDB e logo mancanti; target tattili <36 px (9–18) | M | CP11 |
| R-020 | Design | Palette/font divergenti (Rankings viola, Friends marrone, Quiz/Arcade) | A | CP1 |
| R-021 | Test | KNOWN_FAILS: 19 suite/30 controlli; 8 BLOCKED + 10 NOT RUN legacy | M | CP12 |
| R-022 | Packaging | Avviso crawl `index.html` preesistente; verifica Apple del precache | N | CP12 |
| R-023 | Piattaforma | Chromium emulato ≠ Safari/iPad reali per tutte le aree | A | CP13 |
| R-024 | Processo | Tag Git di rilascio: push rifiutato dal server (403) per più aree | N | CP13 |


### Consolidamento Premium — Consegna B, FASE DI PROGETTAZIONE GRAFICA (15/12/2026): SOLO ANTEPRIME, in attesa di valutazione; NON completata
Consegna A approvata come fondazione tecnica con riserve. Palette del DS affinata in `assets/tva-tokens.css` (antracite `#101114`, pannelli `#191A1E`, card `#24252A`, oro `#DDBB82`, ambra `#F59A23`, bordeaux `#781F32`; AA verificato, `tests/ca_ds_test.py` FAIL 0). Anteprime statiche con dati sintetici di Home (Centrale operativa), Arcade (3 giochi, D-ARC-1) e Rankings (Hall of Fame, Archivio + Editor Tier List) su iPhone/iPad verticale/iPad orizzontale/desktop: `docs/consolidamento/consegna-b/` (generatore `tools/cb_build_anteprime.py`, catture `tests/cb_shots_proposta.py`, baseline `tests/cb_shots_attuale.py`). Report `docs/consolidamento/CONSEGNA_B_PROGETTO_GRAFICO.md` (autovalutazione ≈ 9,3/10, sotto il target 9,5). **Nessuna modifica al runtime** (Home/Arcade/Rankings/temi invariati). Domande aperte: interpretazione di «Rete Ragnatele», spazio riservato a Miss Minutes, onboarding unico, unificazione dei temi (adattatori su aree congelate = serve autorizzazione). Collaudo F4 ancora aperto; riserve Consegna A (CSP, innerHTML, R-001) invariate; Consegne C–F e revisione Atlante/Mappa (Consegna D) NON anticipate; nessun deploy. Implementazione solo dopo l'approvazione delle anteprime; non dichiarare «completata».

| R-025 | Qualità | Consegna B: aspetto con font web reali (Spectral/Plex) e locandine reali non verificato (sandbox senza rete); da collaudare su iPhone/iPad | N | Collaudo B |
| R-026 | Funzionale | «Rete Ragnatele» = sfondo Tessera: l'anteprima dello sfondo è un requisito da decidere (Tessera congelata) | N | Decisione utente |
| R-027 | Funzionale | Hub Arcade senza HUD «Agente sul Campo» (serve contratto di lettura Missioni→Arcade); Who Am I?/Draft non tematizzati | N | Consegna successiva |
| R-028 | Test | A7 «long task > 700 ms dopo catalogo iPhone»: intermittente anche sul commit precedente (705 ms) | N | Manutenzione prestazioni |
| R-029 | UX | Maniglia Miss Minutes nascosta dentro Rankings per non coprire i comandi: da confermare | N | Collaudo B |


### Aggiornamento 15/12/2026 20:25 (chiusura riserve Consegna B; dettaglio in `CONSEGNA_B_CHIUSURA_RISERVE.md`). Nessuna riserva rimossa.
| ID | Area | Riserva | Sev | CP |
|---|---|---|---|---|
| R-026 | Funzionale | Decisione presa: «Rete Ragnatele» (anteprima sfondo Tessera) → Consegna C, preservando ricompensa/emblema/sblocchi; resta aperta fino all'implementazione | N | Consegna C |
| R-027 | Funzionale | Decisione presa: HUD «Agente sul Campo» via contratto di sola lettura (nessun doppio calcolo/XP) + tema unico per Who Am I?/Draft → Consegna E (RES-B6/B7); aperta fino all'implementazione | N | Consegna E |
| R-029 | UX | Maniglia nascosta in Rankings: approvata; verifica automatica eseguita (Chromium emulato); resta il collaudo su dispositivo reale | N | Collaudo B |
| R-030 | UX/Difetto | Dopo l'uscita da Rankings la maniglia restava nascosta fino al ricaricamento: **corretto nel branch, presente nello ZIP B consegnato** | A | Prima build successiva |
| R-031 | UX/Difetto | In intro la maniglia agganciata in basso copriva il bordo del pulsante «Inizia il viaggio» (iPhone 390×844): **corretto nel branch, presente nello ZIP B consegnato** | M | Prima build successiva |
| R-032 | Qualità | Rankings: revisione completa delle 11 viste (non solo palette) e confronto con le anteprime approvate (RES-B2/B3) | A | Consegna E (Confronto Friends: C) |
| R-033 | Qualità | Obiettivo estetico 9,5/10 non raggiunto (autovalutazione B ≈ 8,8, non autorevole); non abbassato | A | Consegne C–E |
| R-005/R-023 | Collaudo | Collaudo Apple reale e Friends F4 NON dichiarati superati | A | CP10/CP13 |

| R-034 | Home | Accessi prioritari Arcade/Rankings riordinati in alto (solo CSS, nel branch, non nello ZIP consegnato); da collaudare su iPhone/iPad reali (Chromium emulato) | N | Collaudo B / prossima build |


**Consegna C (16/12/2026): SOLO PROGETTAZIONE, in attesa di valutazione dell'utente (e di ChatGPT); nessun codice runtime, nessuna build, nessun deploy.** Progetto `docs/consolidamento/CONSEGNA_C_PROGETTO.md`, 80 anteprime in `docs/consolidamento/consegna-c/` (`tools/cc_build_anteprime.py`, dati sintetici, Chromium emulato). Causa strutturale della sovrapposizione Tessera: tre sistemi di personalizzazione paralleli con categorie duplicate (ricompense RW, `tessera-style-v1`, `tessera-v2`) e precedenze implicite nel renderer (pixel da misurare in C1). R-001: proposta «epoca di canale» + pulizia `rt` (F3-R3) con un solo collaudo ufficiale a cura dell'utente; basi F0–F3 e lockfile invariati. RES-B1…B9 e Consegne D/E/F preservate. Non dichiarare «completata».


**Consegna C rev.2 (16/12/2026): SOLO PROGETTAZIONE, in attesa di approvazione grafica (utente + ChatGPT).** Architettura funzionale C1/C4 favorevole; anteprime rev.1 NON approvate (6,6/10) e sostituite da `docs/consolidamento/consegna-c2/` (palette antracite, render reali della Tessera, 9 schermate × 4 formati). Specifiche: `docs/consolidamento/CONSEGNA_C_PROGETTO_REV2.md` (contratto di migrazione a scrittore unico con chiavi storiche come proiezioni; combinazioni nel profilo/backup; epoca di canale R-001 con 12 punti + F3-R3 + kit unico `fc/` da produrre dopo l'approvazione). DT6 40/40/20 mantenuta. Nessun codice/build/deploy; schermate mancanti (Nexus, Match, Serate, Duelli, Live Room, Raccolte, Comunicazioni) in rev.3 se richiesto; Atlante/Mappa prima della Consegna D. Non dichiarare «completata».

- 16/12/2026 — Consegna C rev.3 (solo progettazione): direzione rev.2 approvata (8,5/10); anteprime mancanti e perfezionamenti in `docs/consolidamento/consegna-c3/`, specifica `CONSEGNA_C_PROGETTO_REV3.md` (R-001: 10 condizioni obbligatorie, prova con ascoltatore agganciato; z-order e 30 profili con conservazione separata dalla correzione). In attesa di approvazione finale; nessun requisito, riserva o microfase rimossi; D–F non anticipate.


### Aggiornamento 16/12/2026 (build c1)
- **R-001**: soluzione implementata (epoche del canale, regole `fc`); verificata SOLO su simulatore; collaudo ufficiale `fc/collaudo-fc.ps1` e prova FC-12 da eseguire dall'utente — NON superata.
- **C2 Friends visual redesign**: aperta (non eseguita in c1).
- **Nuova**: UI Friends non provata con Nexus dotato di epoca (mock senza `ep`); dati di vecchie epoche non cancellabili.

**Consegna C — build `20261216-1700-c2` (16/12/2026): IN TEST, in attesa di collaudo ufficiale FC, collaudo Apple, due account e approvazione; NON completata; R-001 NON superata.** Audit FC chiuso lato codice: FC-A01 registro immutabile delle epoche `eps` (FC-17…FC-24), FC-A02 prova FC-12 con conferme osservabili + controllo F3 misurato, FC-A03 patch Windows autonoma (`fc\` con copie locali CJS, nessun `npm ci`; script PS NON eseguito), regressioni F0 49/F1 8/F2 14/F3 17 senza eccezioni «attese» (solo simulatore NON ufficiale). Atelier: Livelli attivi + carte combinazione; Friends: storico delle sessioni precedenti con doppio consenso, ascoltatore obsoleto ignorato, `tests/fc_ui_test.py` (26) con Nexus a epoca attiva. NON fatto: restyling Friends rev.3 (resta F4), matrice ✓/◐/✕ in UI, layout Atelier a tre colonne. Report `docs/consolidamento/CONSEGNA_C_REPORT.md`; `tools/cc_shots.py`. Consegne D–F e RES-B1…B9 invariate; nessun deploy.


**Consegna C — FC c2.1 (17/12/2026): collaudo ufficiale NEGATIVO al passo 5/9 e correzione; R-001 APERTA; Consegna C NON completata.** L'emulatore ufficiale (PC Windows dell'utente) ha rifiutato le regole fc c2 (`108:18: Invalid indexOn expression`; SHA-256 rifiutato `52b7ab82…682eb`); i passi 0–4 (baseline, hash, generatore, lint) erano passati. Causa radice nel GENERATORE (`fc/make-rules.mjs`, `xform()`): gli array sono `typeof 'object'` e `Object.entries` trasformava `".indexOn": ["ts"]` in `{"0":"ts"}` (legacy e canale a epoche `c/$e`); il lint di c2 saltava `.indexOn` e il simulatore non valida la forma delle regole. Correzione: array copiati come array (altri tipi inattesi = errore), diff delle regole = solo il formato dei due `.indexOn` (nessuna protezione R-001, registro `eps`, FC-12 o test negativo toccati o indeboliti); nuovo SHA-256 regole fc `0602328cca79811b…5eef1`. Nuovi controlli: `fc/rules-structure.mjs` (forma ricorsiva su fc, sospensione e baseline F0–F3; ambito dei wildcard; fedeltà degli `.indexOn` a F3) con autotest a 18 casi provato rosso/verde, cleanup dei test robusto se `initializeTestEnvironment` fallisce (provato con backend finto), `MANIFEST_FC.json` + `manifest-fc.mjs --check` nel passo 0b. Simulatore (NON ufficiale): fc 27/27; F0 49, F1 8, F2 14, F3 17; `r001_client_test` 8 gruppi; patch provata in copia del solo kit. Baseline F0, regole F1/F2/F3, `package-lock.json` e dipendenze INVARIATI; runtime e build `20261216-1700-c2` invariati (nessun nuovo ZIP Netlify). **Il simulatore non è una prova di compatibilità con Firebase ufficiale: il compilatore si ferma al primo errore e solo un NUOVO collaudo ufficiale (`fc\collaudo-fc.ps1`) può dimostrare che le regole sono accettate.** Restano obbligatori e NON fatti in questa consegna: restyling Friends sulle anteprime rev.3 (nessun nuovo prototipo), Atelier a tre colonne, matrice di compatibilità grafica ✓/◐/✕, storico delle epoche tra dispositivi (richiede una modifica delle regole, es. registro `eps` leggibile dai soli membri: da fare SOLO dopo un collaudo FC positivo, per non spostare il bersaglio), verifica dei tre temi sulle nuove schermate, collaudo Apple e due account reali. Consegne D–F, revisione Atlante/Mappa, RES-B1…B9 e microfasi future invariate; solo TEST, produzione congelata, nessun deploy, budget ≤ 1 €/mese.

| R-035 | Regole fc rifiutate dal compilatore ufficiale (`.indexOn` appiattito) e lint/simulatore incapaci di vederlo | **Corretta in c2.1 (generatore + lint strutturale + autotest + manifest); NON dimostrata finché l'emulatore ufficiale non accetta le regole** | Nuovo collaudo ufficiale `fc\collaudo-fc.ps1` a cura dell'utente; il compilatore si ferma al primo errore: altri difetti di forma non coperti dal lint potrebbero emergere |

**Consegna C — C3 (17/12/2026, build `20261217-2000-c3`): IN TEST, in attesa di collaudo Apple/due account e approvazione; Consegna C NON completata; R-001 NON superata.** Autorizzato il completamento grafico cumulativo parallelamente al collaudo FC; `fc/` invariato (regole c2.1, SHA `0602328c…eef1`). Atelier a tre colonne (≥1180×600) con colonna combinazioni, miniature e matrice ✓/◐/✕ calcolata sul dry-run reale (nessuna regola inventata), Friends rev.3 con schede orizzontali e carte affiancate, 4 formati × 3 temi (96 schermate prima/dopo, audit 0), `tests/c3_ui_test.py` 114/114, guardia T0 G1 ammette solo la riga `/* C3 */`. Non fatto: riquadri-categoria con icone e sezioni di Insieme senza dati (affinità, campi condivisi, match, raccolte); storico epoche tra dispositivi (riserva, dopo collaudo FC positivo); Apple/due account. Report `docs/consolidamento/CONSEGNA_C3_REPORT.md`. Consegne D–F e RES-B1…B9 invariate; non dichiarare «completata»; nessun deploy.


### R-036 — Collaudo FC: fragilità dell'harness (17/12/2026) — corretta in c2.2, in attesa di nuovo collaudo ufficiale
FC-12c presupponeva l'esito; l'asserzione fallita lasciava l'ambiente ripulito (cascata FC-13…24) e handle aperti (blocco > 3 h). Corretto con osservazione + controlli positivo/negativo, isolamento ambienti, timeout e kill dell'albero. Non chiude R-001 (APERTA). Dettaglio in `CONSEGNA_C_FC_C22_REPORT.md`.

**R-036 aggiornamento (18/12/2026):** collaudo ufficiale c2.2 = 26/26 PASS; falso «NEGATIVO» dovuto alla lettura degli esiti in PowerShell 5.1 → corretto in c2.3 (verdetto TAP + exit code in Node). R-001 resta aperta.

**R-036 aggiornamento (18/12/2026):** collaudo c2.3 118/118 in più esecuzioni; difetti harness c2.4 corretti (ERRORLEVEL, copie CJS). Verifica integrale unica del kit c2.4 raccomandata prima della pubblicazione; R-001 aperta fino al collaudo reale con due account (`CONSEGNA_C_PUBBLICAZIONE_TEST_E_COLLAUDO.md`).


**Kit FC c2.4 CONGELATO (18/12/2026):** collaudo ufficiale integrale 118/118 (passi 0–9, zero regressioni; riferito dall'utente/ChatGPT), FC-12c `cancellato-PERMISSION_DENIED` 0 eventi; regole SHA `0602328c…eef1` e manifest di riferimento (`docs/consolidamento/CONSEGNA_C_FC_C24_CONGELAMENTO.md`). **Rollback corretto:** dopo l'attivazione delle epoche solo regole di sospensione (`firebase.suspend.json`), mai ripristino diretto di F3 (`firebase.f3.json` rimosso). Pubblicazione su TEST e collaudo build c3 a cura dell'utente; R-001 APERTA fino alla prova con due account; produzione congelata; Consegna C NON completata.

| R-037 | Audit visivo c3 | Criticità visive AV-01…AV-34 (doppia chiusura/«✕» sovrapposto, layout desktop vuoti, navigazione duplicata, Atlas/Osservatorio, Draft) registrate da immagini; elenco ChatGPT da fondere | A | C (Friends/Atelier) → D → E |
| R-038 | Consegna E | Revisione profonda di Who Am I? e Secret Wars Draft (grafica + funzionale, layout dedicati) aggiunta alla Consegna E | A | E |
| R-039 | Consegna D | Progettazione condivisa con ChatGPT e approvazione delle anteprime di Atlante e Mappa PRIMA del codice | A | D (CP4) |

| R-040 | Audit ChatGPT 20/12 | Segnalazioni S1–S12 da screenshot reali (copertine Arcade, Who Am I?, Draft, Atlante, Osservatorio, Nexus, Dossier, Timeline, schede film, Centrale TVA, Miss Minutes, coerenza di navigazione) registrate in `AUDIT_VISIVO_C3.md`; nessuna implementata; riproducibilità da verificare per sezione | A | D/E/F |
| R-041 | AV-01 | «✕» flottante NON riprodotto in Atelier/Friends (8 larghezze, emulato): resta aperta fino alla riproduzione nelle altre sezioni | A | trasversale |

**Consegna C — C5 «verifiche mirate dopo C4» (20/12/2026, nessuna build/ZIP/deploy): IN TEST nel branch, in attesa di collaudo reale e approvazione; Consegna C NON completata; R-001 APERTA.** Confermato con test (`python3 tests/fc_queue_test.py`, 4 difetti prima → 14/14 dopo) che le code offline delle Attività (`ST.mq`, `ST.ps`, `reconcileMine`) non ricordavano epoca e account di origine e ripubblicavano nella nuova epoca / a nome di un altro account; corretto solo lato client (`friends3/act.js`: voci con `ep`/`u`, `purgeStale`, scelte di epoca precedente conservate come «Da riconfermare»); regole FC, kit c2.4, baseline e lockfile INVARIATI. Messaggi d'errore resi neutri (nessun `PERMISSION_DENIED` attribuito automaticamente a regole mancanti); Affinità: pesi effettivi ridistribuiti dichiarati in interfaccia (punteggio invariato); matrice di compatibilità dell'Atelier verificata con 4 combinazioni e corretta la colonna «Effetto» tagliata (solo CSS di `combo.js`, `tessera2.css` invariato). 90 confronti prima/dopo a parità di condizioni (3 temi × 5 formati) con rumore di fondo misurato = 0. **Le regole FC sono già state pubblicate dall'utente su `tva-friends-test` (riferito dall'utente, non verificato da Claude): non richiedere una nuova pubblicazione.** Riserve nuove R-042/R-043 (preferenze locali per account; pulizia code dopo revoca). Report `docs/consolidamento/CONSEGNA_C5_VERIFICHE.md`. D–F non avviate; non dichiarare «completata».

| R-042 | Friends / Attività | Preferenze locali Match (`ST.pf`) indicizzate per `pid` e non per account: su un dispositivo condiviso un secondo account dello stesso Nexus le vedrebbe (IPOTESI dalla lettura del codice, non corretta: serve una decisione sulla partizione per account) | M | CP10 |
| R-043 | Friends / Attività | Dopo una revoca le code offline restano sul dispositivo (non partono mai) finché non c'è un nuovo ciclo attivo; la chat le ripulisce subito. Da decidere l'allineamento; `finishGame` con epoca ruotata ha la guardia ma nessun test dedicato | B | CP10 |


**Consegna C — build C5 cumulativa `20261220-1130-c5` (20/12/2026): IN TEST, in attesa del collaudo reale con due account e dell'approvazione; Consegna C NON completata; R-001 APERTA.** Approvate da ChatGPT/utente: R-042 (preferenze per account), R-043 (invalidazione immediata delle code alla revoca) e una sola build cumulativa C1–C5. `friends3/act.js`: stato `a[uid][pid]` (pf/mq/ps/rem) con migrazione dalla v1 (copia `…-v1bak`; dati senza account/epoca in quarantena `lg`, mai eseguibili, nemmeno nei Nexus senza epoca; ripresa solo con gesto esplicito), backup per account `pid~uid`, `settle()` che rende non eseguibili le voci di una sessione revocata/bloccata/ruotata (intenzione conservata «da riconfermare»), token di sessione sulle risposte asincrone (nessuna modifica allo stato corrente da risposte di un account/epoca precedente; difetto del flag `mbusy` trovato dal test e corretto). Regole FC, kit c2.4, baseline, lockfile INVARIATI; **le regole FC risultano già pubblicate dall'utente su Firebase TEST: non richiedere una nuova pubblicazione**. Test `python3 tests/fc_queue_test.py` 60/60 (+ regressioni Friends verdi; simulatore, NON ufficiale; Safari/iPad e due account reali NON eseguiti). ZIP `NETLIFY_TEST_20261220-1130-c5.zip` (14,85 MB, 881 file). Report `docs/consolidamento/CONSEGNA_C5_REPORT.md`, checklist `CONSEGNA_C5_CHECKLIST_COLLAUDO_DUE_ACCOUNT.md`, riserve `CONSEGNA_C5_RISERVE_APERTE.md`. D–F NON avviare; produzione congelata; nessun deploy; non dichiarare «completata».

| R-042 | Friends / Attività | **Corretta in TEST (build C5)**: preferenze Match, code, punteggi e promemoria per account × Nexus; backup `pid~uid`; dati storici senza proprietario in quarantena (mai usati/inviati; ripresa esplicita). Resta il collaudo reale con due account | M | Collaudo C5 |
| R-043 | Friends / Attività | **Corretta in TEST (build C5)**: alla revoca/blocco/chiusura/rotazione le voci della sessione non sono più eseguibili (intenzione conservata «da riconfermare»; punteggi scartati con avviso); risposte asincrone legate alla sessione; test dedicati incluso duello oltre la rotazione. Resta il collaudo reale | B | Collaudo C5 |
| R-044 | Friends / Attività | `settle()` agisce con il modulo Attività attivo: voci di un Nexus chiuso con app chiusa restano sul dispositivo ma non eseguibili; voci di Nexus non correnti non toccate | B | Decisione utente |
| R-045 | Friends / Attività | Ripresa delle «scelte precedenti» dalla quarantena: gesto + conferma; su dispositivo condiviso potrebbero appartenere ad altri | B | Decisione utente |
| R-046 | Friends / Collaudo | Regole FC con due account reali e Safari/iPad reali per questo comportamento NON provate (simulatore, regole non applicate) | A | Collaudo C5 |


**C5.1 (20/12/2026, build `20261220-1800-c51`, in TEST, sostituisce la C5):** backup per account allineato in tutti i validatori (`pid~uid` + storico), export limitato all'account corrente, R-045 chiusa in TEST (quarantena senza interfaccia), `save()` bloccato se la copia di migrazione fallisce, R-044 accettata provvisoriamente con prova (T8; `mineIt` verifica anche l'account); nuova riserva R-047 (marcatore `cu`). Regole FC, kit c2.4, grafica invariati; R-001 e Consegna C APERTE. Report: `CONSEGNA_C5_REPORT.md` (addendum).


### C5.2 (21/12/2026, build `20261221-0200-c52`): IN TEST, in attesa di collaudo e approvazione; Consegna C NON completata; R-001 APERTA
Avatar/emblemi reali della Tessera in Friends (avatar ≠ emblema, foto locale mai condivisa), testate iPhone e barra sezioni opaca agganciata alla testata, spiegazione di «Collega», Atelier: tessere con icona da 768 px (causa: soglia ≥1180×600 con desktop scalati), R-047 risolta con la sessione Friends verificata invece del marcatore `cu`. Regole FC/kit c2.4/baseline invariati; nessuna pubblicazione. Collaudo reale parziale riferito dall'utente (OK i flussi elencati; sicurezza non eseguita, non dichiarata superata). Report `docs/consolidamento/CONSEGNA_C52_REPORT.md`.

### Consegna D (21/12/2026, build `20261221-2300-d1`): IN TEST, NON completata
Riserve R-D1 (2.171 distribuiti vs registro 2.174: differenza non riconciliabile dai soli dati), R-D2/R-D3 (Nexus/Osservatorio piccoli su schermi stretti, da collaudare su iPhone reale), R-D4 (etichette a70 nelle viste non ridisegnate), R-D5 («Storia editoriale» non è un blocco autonomo senza toccare `a3.js`), R-D6 (resolver non ancora collegato ad Atelier/Friends/Miss Minutes/Arcade), R-D7 (Safari/iPad reali, tema chiaro). Preesistenti: `a41_test` lazy A4 e `a43_test` colori catalogo/mappa falliscono già a `01f4c92`. R-001 APERTA.

- 21/12/2026 — Consegna D D1.1 (build 20261221-2359-d11, IN TEST, non completata): correttiva grafica dopo D1; riserve nuove R-D8 (Apple reale), R-D9 (locandine TMDB non osservabili), R-D10 (etichetta centro Nexus sulle linee). Vedi CONSEGNA_D11_REPORT.md.

**Consegna D — D1.2 Final Polish (22/12/2026, build `20261222-0100-d12`): IN TEST, in attesa di valutazione dell'utente; Consegna D NON completata; R-001 APERTA; nessun deploy; E/F NON avviare.** Home (griglia desktop, archi a 4 colonne), Osservatorio (mappa protagonista, etichette progressive, elenco richiudibile, spiegazione conteggi rev.3/dati reali), Nexus (colori unificati, conteggi separati, hub grandi), Dossier trasversale (Percorso da qui, equipaggiamento, costellazione varianti, relazioni dalla stessa fonte del Nexus). Atlas a70, dati, XP e aree congelate invariati. Test: d_test 70/70, T0 77/0, f13 98/0, packaging 21. Report `docs/consolidamento/CONSEGNA_D12_REPORT.md`. Safari/iPad reali non eseguiti.

- 22/12/2026 · Consegna D2 Mobile Experience — build `20261222-0600-d2` IN TEST, in attesa di collaudo Apple reale e approvazione; NON completata; R-001 aperta. Report `docs/consolidamento/CONSEGNA_D2_REPORT.md`.

**Consegna D — D3 Immersive Experience (22/12/2026, build `20261222-1200-d3`): IN TEST, in attesa di valutazione dell'utente; Consegna D NON completata; R-001 APERTA; nessun deploy; E/F NON avviare.** Navigazione interna Atlante (Home/Osservatorio/Catalogo/Raccolte/Progressione), Home compatta con carosello, Catalogo autonomo, Osservatorio immersivo a tutto schermo, Nexus rifinito, dossier a schede reali, Progressione/Raccolte a schede. Solo presentazione: XP/regole/dati/Atlas a70 invariati. d3_test 114/114, d_test 70/70, T0 77/0, f13 98/0. Safari/iPad reali non eseguiti. Report `docs/consolidamento/CONSEGNA_D3_REPORT.md`.


**Consegna D — D4 «Immersive Observatory & Final Polish» (22/12/2026, build `20261222-1800-d4`): IN TEST, in attesa di valutazione; Consegna D NON completata; R-001 APERTA; nessun deploy; E/F NON avviare.** Osservatorio a mondo fisso con camera adattiva e livelli di dettaglio, universi differenziati, pannello richiudibile su smartphone, breakpoint unico 900 px, menu Impostazioni in Home, `a7_test` riallineato. d4_test 110/110, d3 114/114, d 70/70, a7 110/110, T0 77/0, f13 98/0. Safari/iPad reali non eseguiti. Report `docs/consolidamento/CONSEGNA_D4_REPORT.md`.


**Consegna D CONGELATA e Consegna E avviata (22/12/2026, build `20261222-1200-e1`): E IN TEST, in attesa di collaudo e approvazione; NON completata; Consegna F NON avviare; nessun deploy; R-001 APERTA.** Consegna D approvata dall'utente (D4.2) e congelata; D4.1 integrata (d.js/d.css); i file D4.2 NON sono stati ricevuti (solo D4.1 nello ZIP): da riconfermare. Consegna E: matrice requisiti CP6+CP7 recuperata integralmente, revisione Centrale/Quiz, corretta la sezione «Da dove arrivano i PC» della Carriera Quiz (solo CSS); Archivio sigillato, copy Evolution, AV-04 non modificati (aree congelate/decisioni). Obiettivi personali NON implementati; RES-B2/B6/B7, Who Am I?/Draft, Rankings, Arcade, A1–A5/M1–M5 e verifiche Apple restano aperti. Report `docs/consolidamento/CONSEGNA_E_REPORT.md`.


**Consegna E2 (22/12/2026, build `20261222-1900-e2`): IN TEST, in attesa di collaudo; Consegna E NON completata; Consegna F NON avviata; R-001 APERTA; nessun deploy.** D4.2 integrata e Consegna D congelata definitivamente. Corretti Carriera Quiz (sovrapposizioni, parole spezzate), copy Evolution, pulsanti Dossier→Dettagli, AV-04, hamburger iPhone, layout tablet/desktop di Who Am I? e Draft (solo CSS). Obiettivi personali NON implementati; 8 voci Archivio mantenute. Preesistenti falliti: m51 O14, b2 T12. Report `docs/consolidamento/CONSEGNA_E2_REPORT.md`.
