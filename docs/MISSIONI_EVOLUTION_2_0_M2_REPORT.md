# M2 «Campagne» — report (build 20261129-2359-m2d, ZIP definitivo)

Stato: in TEST, in attesa di approvazione. Grafica M2b APPROVATA (9,2/10): nessun ulteriore restyling. Epiloghi tematici, 30 XP/capitolo, 150 XP alla chiusura e nomi editoriali confermati. M3 NON avviata; non dichiarata «completata».

## m2d — interventi
- **Personaggio preferito, fonte unica in tutta l'app:** l'identità condivisa è canonica; anche la vista classica della Tessera mostra la stessa scelta, pure se fuori dall'elenco classico (opzione di sola visualizzazione `data-tva-canon`, mai scritta in `fav-char`, mai accettata dall'importazione); svuotamento rispettato ovunque; vecchi salvataggi compatibili (flag additivo `chx`, nessuna riscrittura). Durante la verifica la guardia di migrazione F2 ha intercettato un mio errore (la sincronizzazione rilanciava la migrazione dopo un rollback): corretto con una lettura senza effetti. Test `tests/tessera_pref_ch_test.py` (19, rosso sul codice precedente).
- **Conteggio capitoli uniforme:** «N essenziali · M facoltativi · epilogo» ovunque; chip «Capitolo II di N» (N = capitoli non-epilogo); «Epilogo» distinto. Eliminati «di 6» e «di 7» discordanti.
- **Capitoli riservati:** chip «Riservato» (mai «Aperto»/«In corso»), nessun obiettivo, titolo, XP o intervallo N° nella scheda. Test 20a–20c in `m2_ui_test.py` (31).
- **Test M1:** i falsi negativi NON risultano causati dalla concorrenza: non riprodotti in esecuzione isolata (×3), in parallelo con altre tre suite UI né con CPU saturata (load 9). Erano controlli a tempi fissi (10 s di osservazione hub), ora con attesa a polling. Causa precisa dei due fallimenti iniziali: non determinata.

## Verifiche (Chromium emulato, profili sintetici; NON Safari/iPad reale)
T0 56/56, censimento, tessera2 core + UI 110, identità F2B (24/54/48), migrazione F2 21/21, friends_release, m1_engine 31, m1_ui 21, m2_core 12, m2_guard 5, m2_ui 31, a5_ui 17, tessera_pref_ch 19, packaging e offline a freddo.

## Decisione per M5 (da non implementare ora)
Navigazione attuale (pulsante «Centrale Operazioni» dentro Missioni) = temporanea. In M5: un'unica sezione Missioni integrata nella Centrale TVA con quattro schede — Oggi, Campagne, Stagioni, Evolution — con missioni classiche, speciali, Road to Doomsday e archivio storico nelle sezioni pertinenti, senza perdite di funzioni, progressi o ricompense e senza passaggi o navigazioni duplicate.

---
Report precedente (m2b/m2c):

Stato: in TEST, in attesa di collaudo Apple e approvazione. Non dichiarata «completata». M0/M1 non congelate. M3 non avviata. **m2c = m2b (revisione grafica) + correzione del bug «personaggio preferito» emerso nel collaudo reale; nessuno ZIP intermedio.**

## Bug collaudo reale: personaggio preferito del Passaporto (causa radice e correzione)
- **Sintomo:** scegliendo un personaggio nel Passaporto continuava a comparire il valore precedente (Charles Xavier).
- **Causa radice (riprodotta con test rosso):** `tvaIdentity.get()` restituiva `fav-char || identity.ch`, cioè lo specchio del profilo classico aveva SEMPRE la precedenza. La scelta del Passaporto (`set({ch},{fromTessera:true})`) salvava solo `identity-v1` e non riscriveva `fav-char` (il flag `fromTessera` serviva a evitare il ciclo col selettore classico ma escludeva anche la Tessera); inoltre il selettore classico accetta solo i nomi del suo elenco, quindi per nomi d'Atlante diversi lo specchio non poteva essere allineato. Valeva per qualsiasi personaggio e anche per lo svuotamento.
- **Correzione generale (nessun caso speciale):** l'identità condivisa è la fonte canonica; `fav-char` resta specchio legacy usato solo se l'identità non ha valore e non è stata svuotata esplicitamente. `set({ch})` marca la scelta come esplicita (`chx:1`, additivo, anche nel validatore di importazione e nel profilo/backup) e riallinea lo specchio quando il nome esiste nell'elenco classico; il selettore classico usa `fromClassic` (nessun ciclo). Nessun dato cancellato o azzerato; i dati già divergenti (identità = nuova scelta, specchio = vecchio) tornano corretti senza riscritture. Design della Tessera invariato.
- **Verificato** (`tests/tessera_pref_ch_test.py`, 13 controlli, rosso sul codice precedente: 10 FAIL; verde ora): salvataggio e visibilità immediata, nomi dentro/fuori dall'elenco classico, specchio non corrotto, persistenza dopo ricarica, secondo cambio, selettore classico, svuotamento, dati legacy divergenti, esportazione (`identity.ch`+`chx`) e importazione/ripristino, nessun errore. Guardie: T0 56/56, censimento, tessera2 core/UI 110, identità F2B (24/54/48), migrazione F2 21/21, `friends_release` (whitelist delle chiavi M0/M1 resa coerente: i due FAIL erano preesistenti, dovuti a `missioni-v2*` e `live-state-v1`).
- **Limite noto:** per un nome d'Atlante fuori dall'elenco classico, la vista classica della Tessera può mostrare ancora il vecchio specchio finché non si sceglie lì un personaggio; Passaporto, carta, profilo e Friends usano l'identità canonica.

## Report m2b

Stato: in TEST, in attesa di collaudo Apple e approvazione. Non dichiarata «completata». M0/M1 non congelate (attesa conferma dati reali). M3 non avviata. Decisioni funzionali approvate il 29/11 20:33; grafica 2100-m2 NON approvata (7/10) → revisione profonda in m2b.

## m2b — decisioni funzionali applicate (nessuna meccanica, soglia, XP o ricompensa modificata)
- **Epiloghi tematici**: l'attività conclusiva deve essere legata alla campagna (Spider-Verse: personaggi/universi/relazioni Spider-Verse; Genesi Mutante: universo mutante; Infinito: Infinity Saga; Oltre il Tempo: multiverso/TVA/timeline; Incursione: elementi della campagna). Vie per i veterani: oltre alle azioni nuove (dossier, hub, relazione) vale il **ripasso tematico** (rileggere un dossier o un hub già esplorato, ≥10 s con sezioni): nessun obbligo di contenuti mai consultati. Un evento chiude un solo epilogo.
- **Ricompense esclusive protette anche in validatori, import e sync**: `window.tvaCampGuard` (sola lettura, deriva il blocco dal registro `ric['camp-<id>']`) applicato a identità, stile Tessera, `sane()` di Tessera, `isUnlocked` delle ricompense e `normalizzaProfilo` (quindi importazione e sincronizzazione). Sblocchi legittimi preservati; nessun equipaggiamento non autorizzato. Test `tests/m2_guard_test.js` (5).
- **XP confermati**: 30 XP/capitolo valido, 150 alla chiusura, fuori dal tetto settimanale dei rinnovabili; Incursione 0 XP; retroattivi invariati (prestigio, 0 XP). Verificato: capitoli facoltativi non coltivabili, chiusura una sola volta, nessuna dipendenza da titoli non usciti (`tests/m2_core_test.js`, 12).
- **Progressione**: Oltre il Tempo si apre dopo una campagna conclusa; tempi approvati invariati.
- Introduzioni narrative originali e senza spoiler per 25 capitoli (`INTRO`).

## m2b — revisione grafica (modulo `campagne_art.js`, `campagne_ui.js`, `campagne.css` riscritti)
- **Copertine**: cinque illustrazioni procedurali originali (SVG, solo transform/opacity): Infinito (energia cosmica, sei Gemme che si accendono col progresso, profondità e luce), Spider-Verse (ragnatele multidimensionali, portali, universi sovrapposti, energia rossa/blu), Genesi Mutante (doppia elica viola/oro), Oltre il Tempo (orologi, rami temporali, estetica TVA), Incursione (collisione di universi, fratture dimensionali). Titolo, stato, capitoli e barra integrati nella copertina.
- **Capitoli**: percorso narrativo numerato con stati (essenziale/facoltativo/compiuto/chiuso/in corso), XP, intro senza spoiler, obiettivi con barre e collegamenti diretti a Timeline/Atlante, schede titolo, vie alternative dell'epilogo.
- **Completamento**: schermata opaca a tutto schermo (nessuna Timeline visibile, linguetta Miss Minutes nascosta), copertina cinematografica, timbro COMPIUTA animato con onda d'inchiostro, XP con conteggio, ricompense presentate una per una con **anteprima reale** (emblema da `tvaEmblems`, sfondo animato da `tvaT2Scenes`, titolo), pulsanti nello stile TVA. Reduced-motion rispettato.
- **iPad**: elenco laterale con miniature, testata ampia, percorso e pannello del capitolo affiancati (orizzontale); in verticale striscia di campagne + colonna unica.
- Confronti prima/dopo di tutte le schermate principali: `docs/missioni2/m2b/*_prima-dopo.jpg` (sinistra 2100-m2, destra m2b).

## Verifiche m2b (Chromium emulato, profili sintetici; NON Safari/iPad reale)
Superate: Tessera T0 56/56, censimento, `tessera2_core`, `tessera2_ui` 110, M0 core + UI, `m1_engine` 32, `m1_relkey`, `m1_ui` 21 (un'esecuzione parallela ha mostrato 3 falsi negativi di tempistica, ripetuta pulita), `a5_test` 46, `a5_ui` 17, `m2_core` 12, `m2_guard` 5, `m2_ui` 28, `release_packaging` 17, `sw_cold_offline`.

## Rubrica 10 criteri (autovalutazione indicativa; il giudizio estetico finale è dell'utente)
Identità visiva 9 · Composizione 9 · Tipografia 9 · Coerenza cromatica 9 · Gerarchia 9 · Usabilità 9 · Responsive 9 · Animazioni 9 · Cura dei dettagli 9 · Accessibilità 9 (bersagli ≥44 px, focus visibile, `aria-label`/`progressbar`, stato mai affidato al solo colore; contrasto dei testi su copertina garantito dallo scrim, da confermare su dispositivo). Limiti dichiarati: copertine procedurali, non illustrazioni disegnate a mano; impatto cinematografico da valutare dal vivo su iPhone/iPad.

## Assunzioni da confermare
Epilogo = una attività tematica (nuova o di ripasso); 30 XP uniformi per capitolo; capitolo I di Oltre il Tempo su un pool editoriale; nomi dei capitoli di Genesi/Oltre editoriali; Incursione cap. III = 1 dossier facoltativo; la protezione di import/sync passa da `normalizzaProfilo` (cloud disattivato).

---
Report build precedente (2100-m2):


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
