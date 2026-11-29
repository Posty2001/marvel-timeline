# Missioni ed Evolution 2.0 — Analisi e progetto (macro-fase 5)

Data: 29/11/2026 · Stato: **SOLO ANALISI E PROGETTAZIONE, in attesa di approvazione** · Nessuna riga di codice dell'app modificata · Budget 0 € · Solo TEST · Produzione congelata.
Skill usate: `tva-gamification`, `tva-architecture`, `tva-design-system`, `tva-data-guardian`, `tva-marvel-knowledge`, `tva-performance`, `frontend-design`, `ui-ux-pro-max`.
Anteprima grafica: `docs/missioni2/anteprima.html` (con PNG in `docs/missioni2/anteprime/`).

Convenzione: **[OPERATIVO]** funziona nel codice e si usa oggi · **[INCOMPLETO]** esiste ma non è collegato o ha un limite · **[PROGETTATO]** esiste solo in documenti. I numeri vengono dal codice (`index.html` build `20261129-1400-t91img`), non dai documenti storici. Ogni valore di bilanciamento di questo documento è una **proposta da approvare**, non una regola.


---

## REVISIONE 3 (29/11/2026 15:37) — decisioni APPROVATE e stato M0; prevale su tutto ciò che segue

Stato: **direzione grafica v2 e catalogo iniziale M16 APPROVATI; M0 (persistenza e protezione dati) ESEGUITA in TEST, in attesa di approvazione; M1 NON avviata.**

**Decisioni**: D-A Arcade solo prestigio e ricompense esclusive · D-B tetto 300 XP/settimana per Rapporti, Ordine, sostitute, sempre mostrato; le missioni completate dopo il tetto restano valide (registrate con 0 XP dichiarato) · D-C i capitoli contano per le Stagioni · D-D Stagione **+500 sempre** · D-E XP retroattivi dei sigilli e solo prestigio per i capitoli retroattivi · **Stagioni a sigilli (DEFINITIVA, 29/11 16:22, Opzione B)**: 10 sigilli = Stagione, +500 XP sempre; sigilli = 3 Rapporti completati nello stesso giorno (max 1/giorno e 3/settimana), missione classica, sostitutiva, Ordine settimanale, capitolo, campagna conclusa; gli altri Rapporti restano validi per ricompense e progressi. Nastro completo = 4 Ordini; Assiduità 5/14/30 giorni senza bloccare Variante Prima. Nuove soglie campagne/mandati APPROVATE · Quiz: percorso di backup dedicato integrato nell'export generale.

**Tempi (obiettivi indicativi)**: intensivo 30–45 giorni, veterano attivo 30–45, regolare 60–90, occasionale 120–180; il veterano non impiega più del regolare; Assiduità e obiettivi a tempo non bloccano Variante Prima; nessun obbligo di rivedere titoli. Simulazione ricalibrata (`SIMULAZIONI_XP.md`): intensivo 35, veterano 42, regolare 61, occasionale 150 giorni (ipotesi dichiarate, non misure).

**Catalogo**: 24 Rapporti, 10 Ordini, 8 sostitute, 5 campagne, 4 specializzazioni, 11 Mandati permanenti, 4 leggendari, 8 obiettivi segreti; alternative rinnovabili, regole anti-farming e Road to Doomsday senza doppio XP in `CATALOGO_INIZIALE.md` §9–§11.

**M0 — strategia dati per tipo (implementata in `missioni2/core.js` + `index.html`)**
- *Registri a sola crescita* (missioni v2, Atlas: ricompense/esplorati/XP per giorno, Quiz: progressi, banco XP classico): unione/massimo; mai in calo con un backup più vecchio.
- *Dati modificabili* (Atlas: preferiti e raccolte; Tessera: personalizzazioni e vetrina): strategia **a tre vie con base** nel nucleo (rimozione voluta rispettata, la modifica prevale sulla cancellazione, conflitto → più recente/locale; senza base → unione). Nel flusso di importazione/ripristino/sync attuale resta valida la scelta dell'utente (il file sostituisce i dati modificabili), mentre sblocchi permanenti e registri non scendono mai.
- *Migrazione tecnica* (copia delle chiavi del registro classico, nessun XP, `src: classic/derived`, verificata con `verifyMigration`) **separata** da eventuali crediti retroattivi (nessuno in M0): si verifica che nulla sia perso o duplicato.
- Orologio robusto (fuso, regressioni fino a 7 giorni, futuro ≤ 400 giorni), registro illimitato (tetto di 200 voci rimosso), Road to Doomsday derivata dal flag e protetta anche prima che il core sia caricato.
- Nuove chiavi nel profilo (backup/sync/export): `missioniV2`, `atlanteV2`, `tesseraV2`, `quiz` (assenti nel file = dato locale intatto; il Quiz non importa mai la partita in corso). Arcade: verificato il backup esistente; aggiunto il salvataggio Draft v2.
- Verifiche (solo profili sintetici, nessun ripristino su dati reali): `node tests/m0_core_test.js` (31), `python3 tests/m0_ui_test.py` (17), guardie Tessera T0 (56) e censimento, `tessera2_core_test.js`, `a5_test.js` (46), `release_packaging_test.py` (17), `sw_cold_offline_test.py`. Report: `docs/MISSIONI_EVOLUTION_2_0_M0_REPORT.md`.

---

## REVISIONE 2 (29/11/2026, dopo la tua revisione) — prevale sulle parti in conflitto più sotto

Stato: **ancora SOLO analisi e progettazione. M0 NON avviata, nessuna modifica al runtime.** Allegati: `docs/missioni2/CATALOGO_INIZIALE.md` (catalogo da approvare, M16), `docs/missioni2/SIMULAZIONI_XP.md` (simulazioni, `python3 tools/missioni2_sim.py --md …`), anteprime v2 in `docs/missioni2/v2/` (HTML + 16 PNG in `png/`, galleria `index`: generatore `python3 tools/missioni2_anteprime.py`). L'anteprima v1 (`docs/missioni2/anteprima.html`) è superata.

### R2.1 Registro delle decisioni M1–M16 (come da tua revisione)
| # | Decisione |
|---|---|
| M1 | approvata |
| M2 | approvata: classiche mantenute, sostitute da 100 XP se l'originale non è raggiungibile, nessuna duplicazione |
| M3 | **3 Rapporti/giorno da 5 XP, max 15/giorno**, separati dal tetto Atlas |
| M4 | approvata in via preliminare (Ordine 100, capitoli 20–40, campagne 150; Road to Doomsday invariata) |
| M5 | **nessun limite di 200**; le Stagioni contano classiche, sostitute, Ordini e campagne concluse, non i Rapporti (v. R2.3: proposta D-C sui capitoli) |
| M6 | solo integrazioni additive con la Tessera (XP e ricompense in vetrina), nessun restyling |
| M7 | Quiz: prestigio, progressione e XP indiretto **solo via Rapporti**; nessun XP diretto per partita; da correggere le diciture incompatibili (R2.4) |
| M8 | Arcade: prestigio e progressione, nessun XP diretto, nessun confronto competitivo da dati locali non verificati |
| M9 | approvata: ricompense nuove, additive, curate, tematiche, esclusive |
| M10 | 4 specializzazioni tutte completabili, 3 sigilli + Variante Prima, requisiti diversificati e soglie calibrate (R2.5) |
| M11 | priorità assoluta: verifica backup (R2.2); correzione progettata in M0 |
| M12–M15 | approvate |
| M16 | **da approvare: catalogo effettivo** (`CATALOGO_INIZIALE.md`) prima di qualunque sviluppo di funzioni |

### R2.2 M11 — verifica backup: PERDITA CONFERMATA (riprodotta con test di andata e ritorno)
- Il profilo esportabile/sincronizzabile (`PROFILE_OBJ_KEYS`/`PROFILE_STR_KEYS`) **non include** `marvel-ultimate-timeline-tessera-v2`, `tva-atlante-v2` (progressione Atlas), né i progressi di Quiz (`tvaquiz-lab-v1`, nessun backup proprio) e Arcade (backup proprio in `arcade-backup.js`, separato). Su dispositivo nuovo o dopo importazione di un profilo, queste chiavi **si perdono**; sullo stesso dispositivo restano. Reset totale: toglie solo le chiavi del profilo. Importazione: transazionale ma sostitutiva, richiede conferma.
- **Correzione progettata per M0** (additiva, nessuna chiave rinominata): inserire nel profilo `missioni-v2` (nuova), `tessera-v2` e `tva-atlante-v2`, ciascuna con validatore/normalizzatore (whitelist) e test di esportazione/importazione prima/dopo su profili ricchi, vuoti e corrotti; copia `…-bak` prima di ogni migrazione; **escluse** foto locale e ritratti privati; Quiz: percorso di backup dedicato da decidere (oggi inesistente), Arcade: integrazione col backup esistente senza duplicarlo. Distinguere **backup manuale** (file) da **sync** (codice account): in entrambi il ledger Missioni è ad **unione solo-crescita** (mai sovrascrive progressi più avanzati). Dopo ogni importazione: nessuna ricompensa revocata, nessun doppio accredito.

### R2.3 M5 — verifica del registro classico
Confermato: `provaRicompensaMissione` mantiene `slice(-200)`; il contatore Stagioni è `floor(length/10)`, quindi **si ferma alla 20ª Stagione** e, soprattutto, le chiavi più vecchie (es. Road to Doomsday) possono uscire dal registro e **rischiare di essere riaccreditate**. Correzione (M0): nuovo ledger `marvel-ultimate-timeline-missioni-v2` senza limite, con migrazione da `ricompensate.length` e copia `…-bak`; il registro classico resta in sola lettura.
Con la regola stretta (solo classiche/sostitute/Ordini/campagne concluse) la prima Stagione arriva al **giorno 21** (obiettivo 7–14 ✗); contando anche i **capitoli di campagna** arriva al giorno 14 (✓). Resta **decisione D-C** per te.

### R2.4 M7 — diciture da correggere in fase di implementazione
`quiz/index.html` (~r.3360) dice «non cambiano XP…»: va riscritta per riflettere XP indiretti tramite Rapporti e prestigio; verificare ogni testo che parli di XP/progressi Quiz e Arcade.

### R2.5 Segnali affidabili, orologio, cambio dispositivo
- **Sentinella**: istantanee di insiemi di ID (titoli visti, dossier, relazioni, partite…) confrontate in sola lettura, così le azioni si riconoscono **anche se la Centrale Operazioni non viene aperta**; ogni ID conta **una sola volta** (`consumed`), quindi nessun doppione per differenze di contatori.
- **Orologio**: timestamp UTC + scarto fuso; tetti giornalieri su data di calendario reale; se l'orologio va avanti e viene corretto, il ledger solo-crescita non blocca né duplica; nessun blocco a tempo indeterminato. Cambio dispositivo/fuso: valgono unione del ledger e data di calendario locale.
- **Ricompense permanenti ed XP**: mai revocate; non si rendono permanenti XP storici reversibili. Retroattività: capitoli = solo prestigio; sigilli e chiusure = XP una tantum.

### R2.6 Filosofia dei tempi e soglie v2
Riferimenti di bilanciamento (non attese obbligatorie) per un utente attivo: prima ricompensa 5–15 min · primo sigillo 1–3 g · prima campagna 3–7 g · prima specializzazione 7–14 g · prima Stagione 7–14 g · tutte le specializzazioni 30–45 g · tutte le campagne 30–60 g · Variante Prima 45–60 g · catalogo iniziale 60–90 g. Nessun blocco a tempo, nessun grinding, nessuna penalità per inattività, nessuna ricompensa da centinaia di azioni identiche, avanzamento parallelo, nessun reset stagionale del progresso permanente, nessun obbligo di rivedere le opere; chi usa di più finisce prima.
Soglie v1 **respinte** (profilo regolare: prima specializzazione g.30, tutte g.118). **Soglie v2 proposte** (Provvisorio/Autorizzato/Certificato): Cronista 3/14/30 titoli (+ saghe, note, voti, episodi); Cartografo 6/30/70 dossier (+ universi, relazioni, gesti); Analista 1/5/12 partite (+ mondi); Agente sul Campo 1/3/5 completamenti (+ giochi). Esito simulato, profilo regolare: g.2 / 7 / 13 / 14 / 37 / 48 / 54 / 76 — **tutti i traguardi rispettano l'obiettivo** (tranne la Stagione con regola stretta, D-C). Altri profili (giorni, catalogo completo): occasionale 301, regolare 76, intensivo 45, veterano 79 (con riconoscimento retroattivo). Chi gioca 2 giorni a settimana impiega mesi: dichiarato, nessuna penalità.
Catalogo iniziale (completabile) ≠ attività rinnovabili (Rapporti, Ordini, Stagioni) che restano dopo la padronanza. Inflazione: la Stagione +500 è la maggiore fonte rinnovabile → **D-B** tetto 300 XP/settimana su Rapporti+Ordine+sostitute, **D-D** +250 dalla 7ª Stagione (opzionale). Sensibilità ×0,7/×1,0/×1,5 in `SIMULAZIONI_XP.md`.

### R2.7 Decisioni aperte per te
D-A Arcade senza XP neppure indiretto (proposta prudente) · D-B tetto 300 XP/settimana · D-C capitoli di campagna nelle Stagioni · D-D Stagione +500 sempre o +250 dalla 7ª · D-E XP retroattivi dei sigilli (100 XP al veterano) e capitoli retroattivi solo prestigio · percorso di backup del Quiz · titoli di lavoro e campagna «Oltre il Tempo» (bozza) · **M16: approvazione del catalogo**.

### R2.8 Revisione grafica
Concetto mantenuto (ordini di servizio, fascicoli perforati, bobine, timbro) con identità più forte: scheda-modulo con perforazioni e timbri («URGENTE», «PRIORITÀ», «COMPIUTA»), nastro a bobine per i passi, **4 emblemi originali** (clessidra / rosa dei venti / cubo analitico / mirino) con **tre livelli di sigillo** (anello tratteggiato → puntinato → tacche → doppio anello stellato) e **Variante Prima** a quattro archi cromatici; **5 copertine cinematografiche originali** (ragnatela doppia, doppia elica, orologio frantumato, nastro infinito con 6 sfere, due mondi che si sovrappongono) con scrim e titolo; accenti oltre il marrone (ciano, viola, corallo dai token esistenti); stati completato/disponibile/in corso/bloccato/segreto (pill con icona + forma, mai solo colore); linea capitoli con numeri romani; anteprime sfondi esclusivi; timbro di completamento. **16 schermate**: iPhone (390×844 @3x) Oggi, Fascicolo, Campagne, Campagna dettaglio, Capitolo dettaglio, Stagione+Archivio sigillato, Evoluzione, Specializzazione, Mandati+Leggendari, Ricompense, Completamento; iPad verticale (820×1180), orizzontale Campagne master-detail e Evoluzione (1180×820), Split View 2/3 (694) e 1/3 (375).
Audit su Chromium emulato: 0 overflow orizzontali, 0 bersagli < 44 px (tab, bottoni, indietro), contrasto minimo testo/sfondi **4,9:1** (≥ 4,5), inchiostro su oro 9,9–11,4:1. **Limiti dichiarati**: font Lora al posto di Spectral e IBM Plex Mono locale (sandbox senza rete; nell'app valgono i font reali); emulazione ≠ Safari/iPad reali (da collaudare); animazioni non incluse nelle anteprime statiche (nell'implementazione: solo transform/opacity, pausa fuori schermo, reduced-motion).
**Rubrica 10 criteri (autovalutazione, giudizio finale tuo)**: identità visiva 9 · composizione 9 · tipografia 9 · coerenza cromatica 9 · gerarchia 9 · usabilità 9 · responsive 9 · animazioni 8 (non dimostrabili in statico) · cura dei dettagli 9 · accessibilità 9 → **media 8,9; sotto il 9 solo le animazioni, da verificare in M-fase grafica**. Non sostituisce collaudo e approvazione.

---

## 1. Analisi del sistema attuale

### 1.1 Missioni [OPERATIVO]
Quattro missioni **settimanali** (settimana ISO, lun–dom), ruotate con un seme deterministico dalla settimana (`updateMissioni`, ~riga 23958):

| Missione | Condizione | XP | Chiave nel registro |
|---|---|---|---|
| Settimanale | 3 titoli segnati come visti nella settimana | 250 | `<settimana>-settimanale` |
| Tematica | 1 titolo non ancora visto a inizio settimana della categoria scelta (X-Men, Spider-Man, Fox, Sony, Legacy) | 150 | `<settimana>-tematica-<cat>` |
| Saga | completare una saga di 2–18 titoli (esclusi i «Canone MCU») | 300 | `<settimana>-saga-<saga>` |
| Segreta | vedere un titolo «rosso + legacy» scelto dal seme (testo nascosto finché non scoperta) | 500 | `<settimana>-segreta-<id>` |

- **Stagioni TVA**: ogni 10 ricompense registrate la stagione si chiude: +500 XP e un titolo (6 stagioni con nome e titolo, poi ciclo). Anche la ricompensa di Road to Doomsday conta come «missione» nel conteggio.
- **Celebrazione** a schermo (`mostraCelebrazioneMissione`) con barra livello della Tessera.
- Esposizione in sola lettura: `window.marvelMissioniInfo`, eventi `tva:missioni` e `tva:missioni2`; la «Centrale TVA» disegna blocchi, chip dei titoli mancanti e rete di collegamenti.
- Non esistono missioni giornaliere, missioni multi-sezione, campagne, obiettivi progressivi o traguardi personali.

### 1.2 Road to Doomsday [OPERATIVO]
Percorso speciale di 16 titoli (`RTD_IDS`) con classificazione Essenziale/Consigliato/Facoltativo sul N°136. Completarlo assegna **una sola volta** +300 XP (chiave `road-to-doomsday-v1` nel registro missioni) e il titolo «Sorvegliante delle Incursioni». Non ha stato proprio: legge lo stesso stato dei titoli visti.

### 1.3 XP e livelli [OPERATIVO]
Il totale XP è **ricalcolato** a ogni aggiornamento Tessera (non è un libro mastro unico):
`XP = Σ titoli visti per priorità (verde 30 · blu 20 · giallo 15 · rosso 10) + serie animate viste ×8 + voti ×5 + note ×10 + preferiti ×3 + distintivi ×40 + registro missioni (permanente) + XP Atlas (registro permanente, max 30/giorno)`.
Livello: il costo del livello *n* è `100 + 30·(n−1)` XP (livello 10 ≈ 1.980 XP cumulati, 20 ≈ 7.030, 30 ≈ 15.080). Tra i sei titoli XP, solo missioni e Atlas hanno un registro permanente; gli altri dipendono dallo stato attuale dei titoli.

### 1.4 Ranghi [OPERATIVO]
Otto gradi a **percentuale** di guida completata (`TESSERA_TIERS`: Recluta 0 · Analista Junior 1 · Analista TVA 15 · Agente Junior 30 · Agente Specializzato 50 · Cacciatore di Varianti 70 · Veterano del Multiverso 90 · Quasi Leggendario 100) più il grado apicale «Custode Supremo del Multiverso» al completamento assoluto. Rango e livello sono scale separate, esposte in sola lettura da `window.tvaRankInfo`.

### 1.5 Carriera TVA [OPERATIVO]
Sezione della Tessera 3.0 (approvata e congelata): passaporto di carriera, rango ≠ livello, scala dei ranghi, solo dati reali. Non contiene missioni.

### 1.6 Distintivi [OPERATIVO]
14 condizioni (`BADGE_CONDITIONS`): primo passo, linea sacra, cacciatore di varianti, archivista, essenziale, nessuna divergenza, cinefilo, maratoneta, collezionista, weekend guerriero, metà strada, critico (10 voti), preferiti (5), cronista (3 note). Sono **derivati** dallo stato dei titoli, ma esiste uno **storico permanente** (`badges-earned`) che non li revoca. Ciascuno vale 40 XP nel totale. In più Atlas ha 8 badge propri (40 XP ciascuno), di cui 6 non ancora ottenibili per mancanza di dati (v. `ATLANTE_2_0_REGOLE_XP_BADGE.md`).

### 1.7 Ricompense [OPERATIVO]
Catalogo congelato `tvaRewards`: 48 voci (titoli, cornici, temi, effetti) in 5 rarità (comune → leggendario) con condizioni (`k`): titoli visti, livello, studi, distintivi, voti, note, missioni completate, stagioni concluse, Road to Doomsday, serie animate, tutti i titoli, ecc. Sblocchi **permanenti**. Quelle legate alle missioni: «Guardiano del Nexus» (1 missione), «Multiverso Cremisi» (3), «Distorsione Nexus» (5), «Incursione Rossa» (1 stagione), «Sovrano delle Linee Temporali» (2 stagioni), «Nexus Supremo» (tutti i titoli + 3 stagioni), «Sorvegliante delle Incursioni» (Road to Doomsday). La Tessera 3.0 aggiunge 12 sfondi (4 liberi, 8 con condizioni approvate, retroattivi, senza XP).

### 1.8 Obiettivi e traguardi
- Streak di giorni di visione (`watch-days`) **[INCOMPLETO]**: calcolato e mostrato nella Tessera, non collegato a nessuna ricompensa né missione.
- Obiettivi progressivi / traguardi personali: **[PROGETTATO]** (solo nel registro storico della roadmap).

### 1.9 Integrazioni con le altre sezioni

| Sezione | Cosa dà oggi al sistema XP/missioni | Stato |
|---|---|---|
| Timeline (titoli, note, voti, preferiti, serie animate) | Fonte principale di XP e di tutte le missioni | OPERATIVO |
| Atlante / TVA Atlas | XP di esplorazione (dossier +2, hub +15, universo +25, confronto +5, raccolta +5, relazione Nexus +1, badge +40; **tetto 30/giorno** con accredito differito), registro permanente `tva-atlante-v2` | OPERATIVO |
| Episodi (TVA Episodes) | Nessuno: voti/visti per episodio (`episodes-v1`) non entrano né in XP né in missioni | INCOMPLETO |
| Quiz Marvel LAB | Nessuno: dichiara esplicitamente di non toccare XP/badge/progressi. Ha un proprio sistema interno (partita «valida» = ≥10 domande e ≥80%, max 5 vittorie; stelle, mondi, titoli solo estetici; chiave `tvaquiz-lab-v1`) | OPERATIVO ma isolato |
| Arcade (4 giochi) | Nessuno: `arcade-reward-bridge.js` e `arcade-local-preview.js` producono solo «eventi candidati» (`xpAwarded: 0`, `rewardEligible: false`, dati locali non fidati) e non sono usati dall'app | INCOMPLETO |
| Rankings / Friends | Rankings leggono rango/identità; Friends 3.0 non sviluppata, cloud disattivato (`CLOUD_ENABLED=false`) | INCOMPLETO / PROGETTATO |
| TVA Live | Solo preferenze e avvisi (`live-v1`); nessuna progressione | OPERATIVO, non collegato |
| Miss Minutes | Congelata; nessun legame con missioni (A6 minima: pulsante «Chiedi a Miss Minutes» nei dossier Atlas) | CONGELATA |
| Tessera 3.0 | Legge livello, rango, XP, badge, ricompense; unica scrittura additiva di XP esterno: `leggiXpAtlante()` | OPERATIVO, congelata |

### 1.10 Chiavi di salvataggio coinvolte
Nel **profilo esportabile/sincronizzabile** (`PROFILE_OBJ_KEYS`): `missione-settimana`, `missione-snapshot`, `missioni-xp-bonus` (registro), `titoli-stagione`, `stagione-festeggiata`, `road-to-doomsday`, `badges-earned`, `rewards`, `tessera-look`, `identity-v1`, `tessera-style-v1`, `watch-days`, `episodes-v1`, `watched`, `watched-anim`, `ratings`, `notes`, `favorites`.
**Fuori dal profilo** (additive): `tessera-v2`, `tva-atlante-v2` (+ `-bak`), `tvaquiz-lab-v1`, chiavi Arcade (`tva-who-*`, `tva-crisis-*`, `tva-draft-save-*`), IndexedDB `tva-rankings`, ritratti privati.

### 1.11 Limiti e meccanismi anti-duplicazione/exploit presenti
- **Idempotenza**: ogni ricompensa missione ha una chiave nel registro; rieseguire non assegna due volte. Il render all'avvio è in sola lettura (`marvelMissioniSoloLettura`) per non assegnare per effetto collaterale.
- **Tematica**: snapshot a inizio settimana, così titoli già visti in passato non la completano.
- **Atlas**: tetto 30/giorno, «esplorato» = ≥10 s visibili + scorrimento ≥60 % + ≥2 sezioni nella stessa apertura, una volta per id canonico; alias/segnaposto/duplicati/voci non verificate (D12) non danno nulla.
- **Distintivi e sblocchi**: storico permanente, mai revocati.

### 1.12 Lacune e rischi trovati (da decidere, non corretti)
1. **Il registro missioni è troncato a 200 chiavi** (`slice(-200)`) e il contatore delle Stagioni è `ricompensate.length`: oltre 200 ricompense il contatore si ferma a 20 stagioni compiute e non avanza più (circa 4 anni a 1 missione/settimana, meno se si completano tutte e 4; per Atlas il limite è già stato rimosso).
2. **Le missioni classiche si esauriscono con il contenuto**: tematica, saga e segreta richiedono titoli non ancora visti; chi ha completato la guida non ha più nulla da fare, e il solo «settimanale» (3 titoli nuovi in settimana) non è più raggiungibile. Il sistema non ha un «dopo»: è il problema principale che Evolution deve risolvere.
3. **XP non monotono**: la parte di XP derivata dai titoli/voti/note/preferiti scende se l'utente toglie una spunta; i registri (missioni, Atlas, storico badge) invece non scendono mai.
4. **Il backup del profilo non include `tessera-v2` né `tva-atlante-v2`** (dal codice di `PROFILE_OBJ_KEYS`): esportando/importando, o ripristinando, si perdono vetrina, titolo libero, sfondi e **gli XP Atlas** (che fanno parte del totale). Va verificato con una prova di esportazione/importazione prima di correggerlo (decisione M11).
5. **L'orologio del dispositivo decide** settimana e giorno: nessuna guardia contro date retrodatate (vale anche per Atlas).
6. **La streak non è usata**: non è un difetto, ma un'occasione (da usare senza punizioni, v. §2.9).

---

## 2. Proposta funzionale — Missioni ed Evolution 2.0

### 2.0 Principi (non negoziabili)
1. **Il sistema attuale resta**: le 4 missioni settimanali, le Stagioni, Road to Doomsday, i distintivi, i valori XP e le chiavi esistenti non cambiano. Il 2.0 si affianca (strangler) e le estende.
2. **Missioni da azioni che l'utente fa già**: nessun «clicca X volte», nessun timer, nessun obbligo quotidiano, nessuna perdita per l'assenza. Se non c'è nulla di naturale da proporre, non si propone nulla.
3. **Mai una missione irrealizzabile**: il generatore offre solo missioni con contenuto disponibile (precondizione verificata) e rispetta la modalità spoiler dell'utente.
4. **Ricompense prevalentemente di prestigio** (sigilli, titoli, emblemi, sfondi); XP solo con valori proposti qui sotto e approvati; tetti espliciti.
5. **Nessun contenuto inventato**: le missioni a tema Marvel si ricavano dai dati esistenti (Timeline, mappa dipendenze, Atlas verificato); le voci `documentata-fonte-singola`/`da-verificare` non danno missioni né XP (D12).
6. **Nessuna penalità, nessuna perdita di progresso**; ricompense idempotenti e permanenti.

### 2.1 Struttura: «Operazioni TVA»
Un nuovo spazio, la **Centrale Operazioni**, raggiungibile dalla Centrale TVA (il blocco missioni attuale resta e rimanda qui). Quattro viste: **Oggi · Campagne · Stagione · Evoluzione**.

| Livello | Nome nel mondo TVA | Cadenza | Origine | Ricompensa (proposta) |
|---|---|---|---|---|
| Giornaliere | **Rapporti del giorno** | fino a 3 offerti, scegliere se farli | azioni naturali (un dossier, una nota, un titolo, una partita Quiz valida…) | 10 XP ciascuno, **tetto 30 XP/giorno** per i Rapporti; nessun accredito differito |
| Settimanali | **Ordini di servizio** | 1 nuovo + le 4 classiche invariate | percorso trasversale su 2–3 sezioni (es. Timeline → Atlante → Quiz) | Ordine nuovo: 100 XP; classiche: 250/150/300/500 invariati |
| Permanenti | **Mandati** | sempre aperti, progressivi | contatori reali (titoli, dossier, universi, partite, episodi) | sigilli e titoli; XP solo ai passi maggiori (v. §7) |
| Speciali | **Operazioni (campagne)** | a capitoli, con inizio/fine | storia Marvel/TVA in 4–8 capitoli | capitolo 20–40 XP; chiusura 150 XP + prestigio; **Operazione Incursione = Road to Doomsday**, +300 invariato, nessun doppio XP |
| Leggendarie | **Mandati leggendari** | rarissimi, non a scadenza | traguardi di lungo periodo (es. 3 specializzazioni certificate) | esclusivamente prestigio (titolo/sfondo/emblema), 0 XP |
| Segrete | **Archivio sigillato** | invisibili finché non scoperte | condizioni nascoste ma oneste (come la segreta attuale) | prestigio + 1 piccola ricompensa XP opzionale |

Corrispondenza con la roadmap (area 05): giornaliere ✓, settimanali ✓, **multiversali = Operazioni** (campagne che attraversano universi/Atlas/Nexus) ✓, **leggendarie** ✓, **segrete** ✓ (conservata), ricompense XP e personalizzazioni esclusive ✓, integrazione con tutte le sezioni ✓, conservazione di missioni/XP/ranghi/badge ✓.

### 2.2 Rapporti del giorno
Tre carte al giorno, scelte in modo **deterministico** (seme data + identificativo dispositivo, quindi non si rigenerano ricaricando) tra i modelli la cui precondizione è vera oggi. Esempi di modelli (illustrativi, il catalogo vero va approvato — decisione M16): «Apri e leggi il dossier di un personaggio che non hai ancora esplorato», «Aggiungi una nota a un titolo visto», «Valuta un titolo che non hai ancora votato», «Completa una partita Quiz valida», «Guarda un episodio di una serie animata». Un Rapporto **già completato per natura** (azione fatta prima di aprire l'app) conta se avviene nel giorno. Il conteggio dell'azione è sempre **letto dai registri esistenti** (mai un click «fittizio»).

### 2.3 Ordini di servizio (settimanali)
- **Le 4 classiche restano identiche** (stessi valori, stesse chiavi, stesso registro).
- **Ordine della settimana** (nuovo): una catena di 3 passi su sezioni diverse, tutti compiuti naturalmente nella settimana (es. «un titolo della saga in corso → il dossier di un personaggio apparso in quel titolo → una partita Quiz sulla stessa saga»). I collegamenti si ricavano dai dati esistenti, mai a mano.
- **«Fine corsa»**: se una classica non è generabile (guida completata, nessuna saga/segreta disponibile), al suo posto compare una missione equivalente del pool nuovo; **il valore XP non va deciso adesso** (decisione M2): la proposta è riconoscere un valore pari all'Ordine della settimana (100) e non quello della classica, per non gonfiare gli XP di chi ha già finito la guida.

### 2.4 Mandati (permanenti) e traguardi personali
Obiettivi progressivi a **tre passi** (Provvisorio → Autorizzato → Certificato), con soglie ricavate da contatori reali: titoli visti, dossier esplorati, universi visitati, partite Quiz valide, episodi, note/voti. Nessun mandato duplica un distintivo esistente: dove c'è già un badge (es. Esploratore/Archivista di Atlas, cronista, critico) il mandato lo **mostra** ma non assegna una seconda volta. I «traguardi personali» sono mandati scelti dall'utente (es. «voglio finire la saga X»), con progresso reale e nessuna scadenza.

### 2.5 Operazioni (campagne)
Capitoli che raccontano un filo Marvel/TVA usando **contenuto già nell'app**. Proposte di struttura (elenco e capitoli da derivare dai dati e verificare con `tva-marvel-knowledge` prima di approvare — nessun N° o personaggio è deciso qui):
1. **Operazione Incursione** — è Road to Doomsday: 16 opere, tre livelli Essenziale/Consigliato/Facoltativo; ogni livello è un capitolo; +300 una tantum invariato; titolo «Sorvegliante delle Incursioni» invariato.
2. **Un'operazione sulle Stagioni TVA** — le 6 stagioni attuali hanno già nomi narrativi (Guerra delle Incursioni, Concilio dei Kang, Linea Sacra Spezzata, Assedio Multiversale, Patto degli Osservatori, Oltre la Fine del Tempo): ciascuna può diventare un'operazione con capitoli reali costruiti dai titoli/universi corrispondenti.
3. **Operazioni di Atlas/Nexus** (multiversali): percorsi tra universi e identità già verificati nel registro (uso dei Percorsi A4.3); chiusura quando si completano i capitoli.
Spoiler: capitoli e testi rispettano `spoiler-mode`; il titolo dei capitoli futuri resta nascosto in modalità «senza spoiler».

### 2.6 Stagioni 2.0
- **Resta la regola attuale**: 10 missioni → stagione conclusa, +500 XP, titolo; i 6 nomi e titoli esistenti.
- **Il contatore passa a un registro senza limite** (risolve la lacuna 1.12.1); alla migrazione parte da `ricompensate.length` e `titoli-stagione` attuali.
- **Cosa conta come missione per la stagione** (decisione M5, importante per il bilanciamento): proposta = *classiche + Ordine della settimana + chiusura di una campagna*, **non i Rapporti giornalieri**; altrimenti 3 rapporti/giorno farebbero scattare una stagione (+500 XP) ogni 4 giorni.

### 2.7 Evolution: le Specializzazioni
Evolution è la **progressione a lungo termine che non si esaurisce con la guida**. Non è un terzo rango e non tocca rango/livello. Quattro **specializzazioni** che crescono dall'uso reale:

| Specializzazione | Cresce con | Sezione |
|---|---|---|
| Cronista del Tempo | titoli visti, note, voti, episodi | Timeline / Episodi |
| Cartografo del Multiverso | dossier esplorati, universi, hub, relazioni Nexus | Atlas / Nexus |
| Analista (Quiz) | partite valide, stelle, prove | Quiz |
| Agente sul Campo | giochi completati, esiti giornalieri | Arcade |

Ogni specializzazione ha tre **sigilli** (Provvisorio · Autorizzato · Certificato) con soglie da approvare (§7). Il primo sigillo di ciascuna arriva presto (premia l'inizio), il terzo richiede un uso prolungato ma non ripetitivo (nessuno richiede lo stesso gesto N volte nello stesso giorno: la regola «una volta per id/chiave» di Atlas vale ovunque). **Capstone leggendario**: «Variante Prima» = le quattro specializzazioni almeno Autorizzate (e Certificata in una) → solo prestigio.
Dove si vede: schermata Evoluzione e, previa approvazione (M6), come elementi esponibili nella **vetrina a 6 slot** della Tessera e come riga nel Passaporto; mai come nuovo rango.

### 2.8 Ricompense e personalizzazioni
- Riuso del catalogo esistente: nessuna voce cambia (test «catalogo congelato»).
- Nuove ricompense **additive** (decisione M9): titoli, emblemi da sigillo, sfondi di Operazione. Richiedono di estendere il test del catalogo in modalità «solo aggiunte» e di non cambiare ID/requisiti esistenti.
- Ogni ricompensa dichiara il requisito esatto prima di essere ottenuta («Non ancora ottenibile» + motivo se manca il dato), come in Atlas.

### 2.9 Streak e ritmo (usati senza punire)
Opzionale (M12): la streak mostrata nella Tessera può alimentare un **sigillo di costanza** una tantum (es. 7 giorni di visione, mai revocato). Nessuna notifica push, nessun «perdi la serie», nessun contatore che torna a zero come punizione: se la streak si interrompe, il sigillo già ottenuto resta.

### 2.10 Friends 3.0 (compatibilità futura)
Solo **un contratto dati** (nessuno slot vuoto in UI, nessuno sviluppo Friends): il modulo espone `publicSummary()` con campi aggregati e non sensibili (specializzazioni e sigilli, stagione, campagne concluse), disattivo per default e filtrato dalle impostazioni di privacy della Tessera (identità unica: Friends legge la stessa fonte). Nessuna missione condivisa/di coppia ora; un'eventuale «Operazione in due» sarebbe una sottofase di Friends 3.0, esclusi squadre e gruppi.

---

## 3. Proposta grafica

Anteprime: `docs/missioni2/anteprima.html`. Direzione: **mondo scuro** della Tessera/Atlas (nero caldo, oro `#E3C79B`, ambra `#F59A23`, Spectral + IBM Plex Mono), nessun colore o font nuovo.

**Concetto: «Ordini di servizio della TVA».** Le missioni non sono righe di una lista né quest da videogioco: sono **moduli d'ufficio** della Time Variance Authority — carte con bordo perforato, numero d'ordine, riga «Emesso da / Destinatario / Scadenza», e un **timbro** («CONFORME», «SIGILLATO») che si imprime quando l'ordine è eseguito. La progressione non è una barra ma un **nastro perforato**: ogni passo completato fora un cerchio dorato. Le campagne sono **bobine**; la Stagione è un **fascicolo** con dieci sigilli; l'Evoluzione è un **registro dei sigilli** per specializzazione.

| Vista | Contenuto | Gerarchia |
|---|---|---|
| **Oggi** | intestazione agente (livello, stagione), 3 Rapporti, Ordine della settimana (carta grande), campagna in corso (bobina compatta) | un solo elemento grande per schermata: l'Ordine della settimana |
| **Campagne** | elenco bobine; dettaglio con capitoli, livelli Essenziale/Consigliato/Facoltativo, spoiler protetto | capitolo corrente |
| **Stagione** | fascicolo con 10 sigilli, titolo in palio, storico stagioni concluse | sigillo successivo |
| **Evoluzione** | 4 specializzazioni con i 3 sigilli, prossimo passo, ricompensa visibile (desiderabile se bloccata, come in Atelier) | specializzazione più vicina al sigillo |

**Interazioni**: tap su una carta → *Fascicolo di missione* (cosa serve, dove si fa con collegamento diretto alla sezione, ricompensa, nota spoiler); completamento = timbro che si imprime una volta (≈0,5 s, solo transform/opacity), poi la riga d'ordine «+XP» nello stile di `mostraCelebrazioneMissione`; nessun popup aggiuntivo oltre a quello esistente. **Animazioni**: un solo momento orchestrato (il timbro); nastro che si perfora al progresso; tutto con variante statica e `prefers-reduced-motion`.
**iPhone**: tab superiori come in Tessera (4 voci, ≥ 44 px), una colonna, barra azioni sticky in basso solo se serve, nessun conflitto con barra inferiore e linguetta Miss Minutes (z-index e limiti già definiti). **iPad**: due pannelli (elenco a sinistra, fascicolo a destra) e orizzontale a tre colonne per la vista Oggi, riuso di `assets/tablet.css`.
**Accessibilità**: contrasto ≥ 4,5:1 (stesse misure di Tessera), stato mai affidato al solo colore (timbro + testo + icona), `aria-label` sui perforati, progressbar reali con valori reali, focus visibile.
**Rubrica TVA (auto-valutazione dell'anteprima, il giudizio è dell'utente)**: identità visiva 9 · composizione 9 · tipografia 9 · coerenza cromatica 10 (solo token) · gerarchia 9 · usabilità 9 · responsive 9 (verificato in emulazione, non su dispositivi Apple) · animazioni 9 · cura dei dettagli 9 · accessibilità 9.

---

## 4. Architettura tecnica

Nuovo modulo **lazy e additivo** `missioni2/`, nessun codice nel percorso di avvio della Home:

| File | Ruolo |
|---|---|
| `missioni2/core.js` | **nucleo puro** (Node-testabile): catalogo, selezione deterministica, valutazione condizioni, ledger idempotente, tetti, migrazione. Nessun DOM, nessuna rete |
| `missioni2/segnali.js` | **adattatori in sola lettura** verso le fonti (Timeline, Atlas `tva-atlante-v2`, Quiz `tvaquiz-lab-v1`, Episodi `episodes-v1`, Arcade); mai scrivono nelle chiavi altrui; parsing difensivo e schema-tolerante |
| `missioni2/missioni2.js` + `.css` | interfaccia (4 viste), componenti riusati da Tessera (`card`, `.t2-pbar`, `.t2-ladder`), solo `textContent` |
| `missioni2/data/catalogo.json` | modelli di missione, campagne e specializzazioni (contenuti da approvare, M16) |

- **Contratti**: `window.tvaMissioni2` (apri vista, riepilogo, `publicSummary()` opt-in); evento `tva:missioni3` (nuovo, per non disturbare `tva:missioni`/`tva:missioni2`). Nessuna API esistente rinominata.
- **Chiave nuova**: `marvel-ultimate-timeline-missioni-v2` = libro mastro `{v, rewards:{<chiave>:{d, xp}}, counters, seasons, legacy:{n, festeggiate}, lastDay}` senza limite di 200, con `…-bak` prima di ogni migrazione. Chiave ricompensa: `<tipo>|<periodo>|<id>` (come Atlas).
- **XP**: l'unica modifica a codice congelato è una **riga additiva** nel calcolo XP della Tessera (`leggiXpMissioni2()`, gemella di `leggiXpAtlante()`), in sola lettura sulla chiave nuova (M6). Le regole XP attuali restano invariate.
- **Selezione**: seme = data + id dispositivo (non rigenerabile con il ricaricamento); generatore **mai** offre missioni senza precondizione vera; rispetta spoiler.
- **Guardia sull'orologio**: si salva `lastDay` e un giorno precedente non apre nuovi accrediti; i tetti si contano sul giorno registrato (limite dichiarato: l'app è locale, un utente può sempre modificare i propri dati).
- **Prestazioni** (`tva-performance`): caricamento al primo ingresso, nessun `JSON.parse` > 1 MB all'avvio, catalogo < 100 KB, animazioni solo transform/opacity con pausa fuori schermo; nessuna rete; Service Worker: i nuovi file entrano in `ARCADE`-style precache con elenco generato e verifica nel packaging (`cold_offline_check`).
- **Packaging**: `missioni2/**` in `tools/release_allowlist.json`; test statici/dinamici aggiunti al Release Packaging System.
- **Test**: `tests/missioni2_core_test.js` (Node: idempotenza, tetti, monotonia, migrazione su profili vuoto/medio/pieno/corrotto, confronto XP prima/dopo), `tests/missioni2_ui_test.py`, `tests/missioni2_perf_test.py`, guardie T0 + censimento + `a5_test.js` + `release_packaging_test.py`.

## 5. Piano di integrazione con le altre sezioni

| Sezione | Segnale (sola lettura) | Prima/Poi | Condizione |
|---|---|---|---|
| Timeline | titoli, note, voti, preferiti, saga, categoria | M1 | già nello stato locale |
| Atlas/Nexus | dossier esplorati, hub, universi, relazioni (registro `tva-atlante-v2`) | M1 | solo voci verificate (D12) |
| Episodi | episodi visti/votati | M4 | aggiunge fonte, XP 0 per ora |
| Quiz | partite valide, stelle | M4 | **decisione M7**: il Quiz dichiara «non cambia XP»; propongo prestigio e XP solo nel tetto giornaliero dei Rapporti |
| Arcade | esiti completati (dati locali non fidati) | M4 | **decisione M8**: solo prestigio/progresso, mai XP o confronti condivisi; il ponte attuale (`rewardEligible:false`) resta la base |
| Tessera | livello/rango (lettura), vetrina e Passaporto (additivi, M6) | M3 | guardie T0 bloccanti |
| Rankings/Friends | `publicSummary()` opt-in | futuro | privacy e identità unica |
| TVA Live | nessuno | — | nessuna progressione da eventi live ora |
| Miss Minutes | nessuno (congelata); eventuale pulsante «Chiedi» già esistente nei dossier | — | nessuna modifica |

## 6. Migrazione e protezione dei dati
1. **Non si tocca nulla di esistente**: `missioni-xp-bonus`, `titoli-stagione`, `stagione-festeggiata`, `road-to-doomsday`, `badges-earned`, `rewards`, `tessera-v2`, `tva-atlante-v2` restano lette-solo dal 2.0.
2. **Importazione del passato** (idempotente, una volta): `legacy.n = ricompensate.length`, `legacy.festeggiate = stagione-festeggiata`; nessuna ricompensa ritrattata, nessuna nuova assegnata per il passato.
3. **Backup prima**: `…missioni-v2-bak` prima di ogni migrazione; confronto prima/dopo di XP totale, livello, rango, distintivi, ricompense su profili sintetici (vuoto, medio, pieno, corrotto) — qualunque differenza blocca.
4. **Backup/sync**: aggiungere `missioni-v2` a `PROFILE_OBJ_KEYS` con validatore a whitelist (M11) e valutare l'aggiunta di `tessera-v2` e `tva-atlante-v2` (lacuna 1.12.4) con **prova di esportazione/importazione** e senza includere foto o ritratti privati.
5. **Ripristino**: nessun ripristino cloud su dati reali nei test; profili sintetici.
6. **Nessun dato personale verso AI o terzi**; 0 €; nessuna nuova rete.
7. **Reversibilità**: una preferenza locale disattiva la Centrale Operazioni e riporta il solo blocco classico (strangler), senza perdere il registro.

## 7. Proposta di bilanciamento (tutti i valori da approvare)

Ancore reali: un titolo verde 30 XP; livello 10 costa 370 XP, livello 20 costa 670; Atlas ≤ 30 XP/giorno; classiche 250/150/300/500 a settimana (max 1.200 se c'è contenuto).

| Voce | Valore proposto | Tetto/regola | Effetto atteso |
|---|---|---|---|
| Rapporto del giorno | 10 XP | ≤ 3/giorno = 30 XP, nessun differimento, nessuna streak | ≤ 210 XP/settimana (≈ mezzo livello a livello 15) |
| Ordine della settimana | 100 XP | 1/settimana | in linea con «tematica» (150) |
| Classiche | invariate | — | invariate |
| Capitolo di campagna | 20–40 XP | una volta per capitolo | |
| Chiusura campagna | 150 XP + prestigio | una volta; Incursione 300 invariato | |
| Stagione | +500 XP, titolo (invariato) | conta classiche + Ordine + campagne chiuse, **non** i Rapporti | cadenza stagione invariata (≈ 10 settimane se si completano classiche+Ordine) |
| Sigillo Provvisorio/Autorizzato/Certificato | 0 / 25 / 50 XP + prestigio | una volta | 4 specializzazioni = max 300 XP totali in anni |
| Mandati leggendari, Archivio sigillato | 0–40 XP, soprattutto prestigio | una volta | |
| Soglie sigilli (proposta) | Provvisorio: 10 titoli · 10 dossier · 1 partita valida · 1 gioco; Autorizzato: 40 · 60 · 10 · 4; Certificato: 100 · 200 · 40 · 12 (da calibrare sui conteggi reali) | contatori monotoni | il primo sigillo arriva nella prima sessione |

Principi: **XP aggiuntivi massimi** della fascia giornaliera ≈ 30 XP, quindi al massimo **+210 XP/settimana** ≈ il 17 % di quanto le classiche possono dare; nessuna ricompensa ripetibile oltre la propria chiave; il prestigio (sigilli, titoli, sfondi) è la leva principale, per non sbilanciare livelli e ranghi (che restano invariati). Se un valore diventa troppo alto o basso dopo il collaudo si regola il catalogo, non le regole del nucleo.
Antiabuso: ricompense per chiave; un'azione conta una volta per id canonico/giorno; apri-e-chiudi non conta (stesso criterio di Atlas); unchecking non revoca; nessun accredito retrodatato; tetto giornaliero separato da quello di Atlas.

## 8. Sottofasi di sviluppo (con approvazione a ogni passo)
| Sottofase | Contenuto | Verifica di chiusura |
|---|---|---|
| **M0 Fondamenta** | `core.js`, ledger, migrazione, adattatori Timeline/Atlas, backup, riga XP additiva, test Node, nessuna UI | confronto XP prima/dopo identico su 4 profili; guardie T0 |
| **M1 Oggi** | Centrale Operazioni, Rapporti, Ordine della settimana, timbro, iPhone/iPad | rubrica 10 criteri, audit visivo, persistenza |
| **M2 Campagne** | Incursione + prime campagne verificate, spoiler | contenuti validati con fonti, nessun doppio XP |
| **M3 Evoluzione** | Specializzazioni, sigilli, vetrina/Passaporto (se M6 approvata) | catalogo «solo aggiunte», T0 56/56 |
| **M4 Fonti aggiuntive** | Episodi, Quiz, Arcade (secondo M7/M8) | nessuna modifica a giochi/quiz/punteggi |
| **M5 Stagioni 2.0 e rifinitura** | contatore senza limite, mandati leggendari, archivio sigillato, bilanciamento, collaudo Apple | packaging + offline a freddo, approvazione utente |

## 9. Decisioni che richiedono la tua approvazione
| N. | Decisione | Proposta |
|---|---|---|
| M1 | Nome e posto: «Centrale Operazioni» dentro la Centrale TVA, blocco attuale conservato | Sì |
| M2 | Missioni classiche invariate in parallelo; cosa succede a fine corsa (valore delle sostitute) | Restano; sostitute a 100 XP |
| M3 | Rapporti giornalieri: sì/no, 3 al giorno, 10 XP, tetto 30/giorno separato da Atlas | Sì |
| M4 | Ordine della settimana a 100 XP; capitoli 20–40; chiusura campagna 150 | Sì |
| M5 | Cosa conta per la Stagione (non i Rapporti) e contatore senza limite di 200 | Sì |
| M6 | Modifiche additive a Tessera congelata: riga XP, elementi in vetrina, riga nel Passaporto | Solo riga XP + vetrina |
| M7 | Quiz come fonte (oggi «non cambia XP») | Prestigio + XP solo nel tetto dei Rapporti |
| M8 | Arcade come fonte (dati locali non fidati) | Solo prestigio/progresso, mai XP o confronti |
| M9 | Catalogo ricompense: aggiunte (titoli, emblemi, sfondi di Operazione) con test «solo aggiunte» | Sì |
| M10 | Quattro specializzazioni, tre sigilli, soglie §7, capstone «Variante Prima» | Sì, soglie da calibrare |
| M11 | Backup: `missioni-v2` nel profilo; aggiungere `tessera-v2` e `tva-atlante-v2` (lacuna attuale) dopo prova | Sì, con prova di export/import |
| M12 | Streak: sigillo di costanza una tantum, nessuna punizione, nessuna push | Facoltativo |
| M13 | Spoiler: nessuna missione/capitolo rivela oltre la modalità scelta; segrete restano nascoste | Sì |
| M14 | Friends: solo `publicSummary()` opt-in, nessuna missione condivisa/di coppia ora | Sì |
| M15 | Nessuna notifica push né promemoria; solo indicatori in-app discreti | Sì |
| M16 | Catalogo iniziale (modelli di Rapporti/Ordini, elenco campagne) da approvare prima di M1/M2; contenuti derivati da dati verificati | Sì |

---
**Dopo l'approvazione del progetto**: inizio M0 (nessuna UI). Senza approvazione: nessuna implementazione. Missioni ed Evolution non vengono dichiarate «completate» senza approvazione esplicita; Friends 3.0, Arena 2.0 e Squadre Marvel restano fuori.
