# Quiz Marvel 2.0 — Q4 «Campagna 90» · Piano unico di progettazione

Data 08/12/2026 · Base: build TEST `20261208-0100-q3f` (commit `609c966`) · Stato: **SOLO PIANO, nessun codice Q4**; per la revisione di ChatGPT e l'approvazione dell'utente. Non «completata». Solo TEST, produzione congelata, 0 €/mese, catalogo Q2 protetto, funzionalità Q3 preservate, Arena 2.0 e Squadre Marvel escluse, Q5/Q6/Q7 non avviate.

## 0. Registrazione dello stato di Q3 (richiesta dell'utente, 08/12)
- Q3 **chiusa operativamente** per decisione dell'utente, sulla base dell'audit tecnico favorevole e del Q3 FINAL FIX (`q3f`). Non è «approvata e congelata»: il **collaudo su dispositivi Apple reali resta da eseguire** e viene registrato come verifica in sospeso in `docs/QUIZ_MARVEL_2_0_VERIFICHE_IN_SOSPESO.md` (nuovo, §A). Non bloccante per la progettazione; **bloccante per dichiarare Q4 «completata»** se un difetto Apple toccasse il motore di Campagna.
- Riferimento tecnico per Q4: `q3f`. `quiz2/core.js`, `missioni2/core.js`, catalogo Q2 e Ruota restano non modificabili.

## 1. Requisiti originali recuperati (nessuno reinterpretato)
| Fonte | Requisito Q4 |
|---|---|
| Q0 §0.1 «Campagna» | 90 livelli = 45 principali + 45 facoltativi: **+37 opzionali agli 8 esistenti**; **ID originali immutabili, nessuno sblocco revocato, nessun livello nuovo obbligatorio** |
| Q0 R15 / §8 | stelle 8/9/10 su 10 domande; regole di sblocco per stelle cumulative «da ricalcolare con 270 stelle» (le soglie attuali restano valide per i principali); ricompense di mondo e medaglie boss esistenti preservate; **nuove ricompense solo titoli/trofei/medaglie estetiche, nessun XP** |
| Q0 §1 (6) | i totali di stelle mostrati passano da 159 a 270: dichiararlo, nessun progresso perso |
| Q0 §12 | Q4 dipende da Q2 e Q3; uscita: **53 livelli esistenti intatti, stelle/sblocchi non regrediti, manifest Missioni rigenerato** |
| Q0 R01, R02, R03, R24 | tutti i progressi preservati; Missione Quiz invariata; nessun XP nuovo; nessuna regressione sulle macro-fasi congelate |
| D4 | Campagna è già modalità valida per la Missione Quiz (≥10 domande, ≥80 %, conteggio univoco, max 5 vittorie/settimana) |
| D8 / Q3 | protezione spoiler a tre livelli, prudenza senza collegamento certo, capienza dichiarata, mai riapertura automatica del filtro |
| D9 / Q3 | formati e tipologie come filtri (additivi) |
| D11 | Ruota intoccata |
| D10 / Q7 | hub e redesign (Gioca/Campagna/Collezione/Statistiche, chiaro/scuro, iPad) sono di **Q7**: Q4 non ridisegna l'interfaccia |
| Q5 / Q6 | Prove Supreme 9×3 (soglie 70/85/95, Leggenda) = Q5; Carriera, 60 trofei (10 «Campagna»), PC = Q6: **non anticipati** |
| Roadmap/CLAUDE.md | solo `test/tva-archives`; nessun deploy; Missioni ed Evolution congelate (modifiche minime dichiarate); Friends/Arcade esclusi; report brevi e un solo macro-intervento |

## 2. La Campagna attuale (misurata nel codice, build q3f)
- 9 mondi, **53 livelli** = 45 principali (5 per mondo) + **8 segreti `-S`** (uno per mondo da w01 a w08, sbloccati con ≥1 stella nel livello `after` = L3). **w09 «La Fine del Tempo» non ha segreto.** Ogni livello: `n`=10, `pool {cats, dmin, dmax}`, stelle 8/9/10 su 10 (`stars`), ricompensa solo sui segreti (medaglia `secret-*`).
- Sblocco mondo: stelle cumulative `starsTotal` 0/3/6/10/14/18/22/26/45 (somma di **tutte** le stelle, opzionali incluse); livello principale = precedente ≥1 stella; opzionale = livello `after` ≥1 stella.
- Boss (Prove Supreme) uno per mondo: sbloccato se mondo sbloccato + tutti i principali ≥1 stella + **stelle del mondo ≥ `needStars`** (8; w09: 9). Ricompense: titolo di mondo (`world-*`), medaglie boss (`boss-*`, Leggenda).
- Persistenza (canonica, formato v1 invariato): `tvaquiz-lab-v1` → `campaign.levels[id] = {stars,best,plays,first}` (sanificazione fino a 400 livelli, 100 boss ⇒ **90 livelli rientrano senza modifiche**). Backup/sync/ripristino già coprono `quiz` e `quizV2`.
- Link con Missioni: manifest `missioni2/data/quiz.json` (generato da `tools/missioni2_dati.py` dal blocco `quizCampaignData`, 53 livelli, `sig`), usato da `segnali.js` per gli eventi `liv`/`mondo` (istantanea) e per la fattibilità di Q2/Q3; Evolution legge `evq`/`evm`.
- Meccanica: `startLevel` → `newGame({mode:'campagna', cats})` → `candidates()` (filtro D8 Q3 attivo); il codice dei dati dichiara «nuovi mondi/livelli = nuovi blocchi, mai modifica degli ID esistenti» (`campaignVersion` 1).
- Capienza misurata (concetti distinti nel pool reale 14.434 istanze): **tutti i 53 livelli esistenti ≥156 concetti (≥136 con spoiler moderato)** per 10 domande: nessun problema di esaurimento.

## 3. Già implementato / mancante
| Già presente (da preservare) | Mancante per Q4 |
|---|---|
| 9 mondi, 53 livelli, regole di stelle 8/9/10, ID stabili | **37 livelli opzionali nuovi** (4 per w01–w08, 5 per w09) |
| Sblocco per stelle cumulative, `after` per gli opzionali | Estensione dei dati additiva (`pool.fmt`/`pool.tipo`, catena `after`) |
| Filtro spoiler D8 anche sui livelli, formati/tipologie Q3 (`newGame fmt/tipo`) | Collegare `fmt`/`tipo` alla definizione del livello; **verifica di capienza all'avvio** del livello con messaggio dichiarato |
| Persistenza v1 (stelle) + registro permanente v2 (Q1.1) | Marcatori di primo completamento `cp:<id>` nel registro v2 (nessuna modifica a `quiz2/core.js`: chiave già valida) |
| Manifest Missioni, `levelsCleared`, titoli di mondo, medaglie | Rigenerazione manifest 53→90; contatori e totali (159→270) |
| Mappa del mondo con segreto agganciato a un nodo | Mappa con 5 opzionali per mondo (ritocco minimo di layout; il redesign resta Q7) |
| — | Dichiarazione dei totali, riepilogo di mondo, messaggi di capienza |

## 4. Progetto
### 4.1 Struttura
90 livelli = **45 principali (invariati)** + **45 opzionali** = 8 segreti esistenti (invariati) + **37 nuovi**. Ogni mondo ha 10 livelli (5 principali + 5 opzionali): w01–w08 = 5 + 1 segreto + 4 nuovi; w09 = 5 + 5 nuovi. I 9 boss restano 9 e **non** contano tra i 90 (Prove Supreme = Q5, non modificate).

### 4.2 I 37 livelli nuovi (proposta di struttura; le etichette sono testi editoriali da approvare)
Tutti: `n`=10, stelle 8/9/10, `optional:true`, nessun obbligo, nessuna ricompensa con nome (vedi D-Q4-3). Selezione solo con strumenti già esistenti (categoria, difficoltà, tipologia/formato Q3). Misure sul pool reale (concetti distinti; **tutti ≥29 con spoiler moderato**, soglia consigliata 2n=20):

| Mondo | ID proposto | Etichetta (proposta) | Selezione (additiva) | Si sblocca dopo | Concetti distinti: tutti / moderato / spoiler 0 / con collegamento certo |
|---|---|---|---|---|---|
| MCU | `mcu-A1` | Armeria | tipologia «artefatti» · diff 2–4 | `mcu-L2` | 60 / 59 / 30 / 60 |
| MCU | `mcu-A2` | Volti e voci | formato «indizi» (profili) · diff 2–4 | `mcu-L3` | 242 / 242 / 242 / 0 |
| MCU | `mcu-A3` | Cronologia di saga | formato «ordinamento» · diff 2–4 | `mcu-L4` | 92 / 92 / 92 / 80 |
| MCU | `mcu-A4` | Colpo di scena | solo diff 4 | `mcu-L5` | 81 / 70 / 24 / 64 |
| Fumetti | `fumetti-A1` | Cronache degli eventi | tipologia «eventi» · diff 2–4 | `fumetti-L2` | 201 / 201 / 0 / 0 |
| Fumetti | `fumetti-A2` | Cifre e date | formato «numerico» · diff 1–4 | `fumetti-L3` | 77 / 77 / 75 / 0 |
| Fumetti | `fumetti-A3` | Completa la tavola | formato «completa» · diff 2–4 | `fumetti-L4` | 160 / 160 / 156 / 0 |
| Fumetti | `fumetti-A4` | Edizione leggenda | solo diff 4 | `fumetti-L5` | 126 / 126 / 64 / 0 |
| Spider-Man | `spider-A1` | Arsenale del ragno | tipologia «artefatti» · diff 2–4 | `spider-L2` | 51 / 51 / 41 / 51 |
| Spider-Man | `spider-A2` | Maschere e identità | formato «indizi» · diff 2–4 | `spider-L3` | 78 / 78 / 78 / 0 |
| Spider-Man | `spider-A3` | Cronache del quartiere | tipologia «eventi» · diff 2–4 | `spider-L4` | 209 / 173 / 41 / 187 |
| Spider-Man | `spider-A4` | Tela leggenda | solo diff 4 | `spider-L5` | 100 / 98 / 55 / 25 |
| X-Men | `xmen-A1` | Cronache mutanti | tipologia «eventi» · diff 2–4 | `xmen-L2` | 182 / 142 / 15 / 182 |
| X-Men | `xmen-A2` | Poteri e armi | tipologia «artefatti» · diff 2–4 | `xmen-L3` | 99 / 96 / 67 / 99 |
| X-Men | `xmen-A3` | Chi si cela dietro la maschera | formato «indizi» · diff 2–4 | `xmen-L4` | 98 / 98 / 98 / 0 |
| X-Men | `xmen-A4` | Cerebro leggenda | solo diff 4 | `xmen-L5` | 72 / 71 / 56 / 18 |
| Avengers | `avengers-A1` | Completa il comunicato | formato «completa» · diff 1–4 | `avengers-L2` | 110 / 110 / 107 / 0 |
| Avengers | `avengers-A2` | Cifre della squadra | formato «numerico» · diff 1–4 | `avengers-L3` | 50 / 50 / 50 / 0 |
| Avengers | `avengers-A3` | Cronache delle missioni | tipologia «eventi» · diff 2–4 | `avengers-L4` | 69 / 45 / 12 / 69 |
| Avengers | `avengers-A4` | Ultimatum leggenda | solo diff 4 | `avengers-L5` | 42 / 42 / 42 / 0 |
| Multiverso | `multiverso-A1` | Atlante degli universi | tipologia «universo» · diff 1–4 | `multiverso-L2` | 31 / 29 / 15 / 21 |
| Multiverso | `multiverso-A2` | Varianti a confronto | tipologia «varianti» · diff 1–4 | `multiverso-L3` | 37 / 35 / 21 / 27 |
| Multiverso | `multiverso-A3` | Linee da ordinare | formato «ordinamento» · diff 1–4 | `multiverso-L4` | 251 / 251 / 251 / 240 |
| Multiverso | `multiverso-A4` | Intrusi del varco | formato «intruso» · diff 1–4 | `multiverso-L5` | 200 / 200 / 200 / 200 |
| Non-MCU | `nonmcu-A1` | Armi fuori canone | tipologia «artefatti» · diff 2–4 | `nonmcu-L2` | 79 / 73 / 39 / 49 |
| Non-MCU | `nonmcu-A2` | Volti del cult | formato «indizi» · diff 2–4 | `nonmcu-L3` | 55 / 55 / 55 / 0 |
| Non-MCU | `nonmcu-A3` | Cronache alternative | tipologia «eventi» · diff 2–4 | `nonmcu-L4` | 96 / 76 / 4 / 78 |
| Non-MCU | `nonmcu-A4` | Sipario leggenda | solo diff 4 | `nonmcu-L5` | 53 / 53 / 33 / 5 |
| Animazione | `animazione-A1` | Voci e volti | formato «indizi» · diff 2–4 | `animazione-L2` | 61 / 61 / 61 / 0 |
| Animazione | `animazione-A2` | Cronache animate | tipologia «eventi» · diff 2–4 | `animazione-L3` | 158 / 148 / 13 / 30 |
| Animazione | `animazione-A3` | Completa il fotogramma | formato «completa» · diff 1–4 | `animazione-L4` | 90 / 90 / 90 / 0 |
| Animazione | `animazione-A4` | Pellicola leggenda | solo diff 4 | `animazione-L5` | 80 / 80 / 40 / 10 |
| Mix | `varco-A1` | Rotta cronologica | formato «ordinamento» · 8 categorie | `varco-L1` | 412 / 412 / 412 / 320 |
| Mix | `varco-A2` | Intrusi dell’incursione | formato «intruso» · 8 categorie | `varco-L2` | 226 / 226 / 224 / 200 |
| Mix | `varco-A3` | Terre associate | formato «associazione» · 8 categorie | `varco-L3` | 288 / 288 / 277 / 160 |
| Mix | `varco-A4` | Identikit del multiverso | formato «indizi» · 8 categorie | `varco-L4` | 598 / 598 / 598 / 0 |
| Mix | `varco-A5` | Ultimo confine | solo diff 4 · 8 categorie | `varco-L5` | 598 / 581 / 342 / 138 |

Lettura: i livelli «indizi» (`who`) e quelli su formati derivati **non hanno collegamento certo ai titoli** (campo `lk` assente): sotto «già visti» sono esclusi per prudenza D8 (colonna «collegato» = 0). Lo stesso vale per i **Fumetti** (nessun collegamento; il controllo dedicato fumetti in «già visti/auto» li esclude): è un limite dei dati dichiarato in §6, non un difetto da «sistemare» in Q4.

### 4.3 Progressione e sblocco
- Catena: ogni nuovo livello si sblocca con **≥1 stella nel livello indicato in `after`** (tabella), mai prima del mondo; nessun principale dipende da un opzionale (**nessun livello nuovo obbligatorio**, `requiredPassed` invariato).
- Difficoltà: fasce 2–4 per i tematici, 1–4 per i formati con pochi concetti, **solo 4 (Leggenda)** per l'ultimo opzionale di mondo; i principali restano la scala 1–2 → 3–4.
- Mondi: soglie cumulative 0/3/6/10/14/18/22/26/45 **invariate** (D-Q4-1).
- Tempo (ipotesi Q0, 4 min/livello): 37 livelli nuovi × 4 min = **148 min aggiuntivi** (correzione d'audit 08/12: non 180); è un'ipotesi di calcolo, **non una durata misurata** su giocatori reali.

### 4.4 Boss
Invariati: stessi 9 boss, soglia 70, medaglie 70/85/95, Leggenda, record cronometrato/libero. Unica regola toccata (se approvata D-Q4-1): il requisito `needStars` continua a contare **le stelle dei 53 livelli esistenti**, così il cancello di ogni boss è identico a oggi. Niente da anticipare di Q5.

### 4.5 Ricompense
Preservate: 9 titoli di mondo, 8 medaglie segrete, medaglie boss/Leggenda, ricompense già ottenute. **Nessun XP** (R03). Nuove ricompense con nome: vedi D-Q4-3 (raccomandato: nessuna in Q4, i marcatori `cp:<id>` permettono a Q6 di assegnare i 10 trofei «Campagna» anche retroattivamente).

### 4.6 Persistenza
- Stelle/record: `ST.campaign.levels` in `tvaquiz-lab-v1` (formato v1, nessuna migrazione, ID nuovi = nuove chiavi; una build precedente li conserva senza leggerli).
- Primo completamento: `cp:<id>` nel registro permanente `tvaquiz-v2` (una tantum, idempotente, via `award()` già esistente; nessuna modifica a `quiz2/core.js`).
- Backup/import/sync/ripristino: nessuna nuova chiave; test di andata e ritorno con 90 livelli.
- Rollback: i progressi sui livelli nuovi restano nel salvataggio e ricompaiono alla riattivazione.

## 5. Come sfrutta i dati (misurato, 08/12)
- Pool runtime: **14.434 istanze** = 4.791 domande Q2 + 4.791 vero/falso derivati + 320 ordinamenti + 160 associazioni + 200 intrusi + 557 indizi + banca legacy.
- Concetti per mondo (distinti): MCU 2.574 · Fumetti 582 · Spider 912 · X-Men 1.074 · Avengers 326 · Multiverso 892 · Non-MCU 701 · Animazione 551. **Avengers e Fumetti sono i mondi più sottili**: per questo ai loro livelli tematici si usano i formati «completa»/«numerico» e la fascia Leggenda (≥42 concetti).
- 5.031 concetti giocabili distinti complessivi e 557 profili: i profili alimentano i livelli «indizi» (MCU 281, X-Men 107, Spider 80, Animazione 63, Non-MCU 57); il catalogo Q2 non viene toccato né esteso. Nessuna nuova domanda.
- Formati Q3: usati come **filtro del livello** (indizi, ordinamento, intruso, associazione, completa, numerico); tipologie: artefatti, eventi, universo, varianti. Vero/falso resta attenuato come in Q3. Citazioni (X-Men 18 concetti moderato) **non** usate: sotto il consigliato.
- Ripetizione: l'anti-ripetizione per concetto e il peso dei già visti di Q3 restano; rigiocare un livello propone concetti diversi finché il pool del livello lo consente. **Correzione (audit, 08/12):** nei pool più piccoli (min 29 concetti con spoiler moderato) NON si garantisce alcun numero di partite senza ripetizioni: oltre la prima partita i concetti possono tornare; la capienza è dichiarata in scheda (consigliati 20, minimo 10).

## 6. Compatibilità
| Area | Esito del progetto |
|---|---|
| **Missioni TVA** (congelate M5.2b) | Q2 «un mondo mai giocato» e Q3 «un livello nuovo» **non cambiano regola**: il manifest rigenerato (90 livelli, nuovo `sig`) offre solo più livelli nuovi; l'istantanea M0 non genera crediti retroattivi sui livelli non giocati. Nessuna nuova fonte di Rapporti/XP. Modifica richiesta: **solo dati** (`missioni2/data/quiz.json`, generato). Con la raccomandazione D-Q4-1 `segnali.js` **non** si modifica (il suo calcolo di sblocco mondo somma tutte le stelle ed è già identico al motore). |
| **XP / Tessera / Rankings** | Nessun XP, nessun distintivo, nessuna chiave Tessera; Tessera non legge i dati del Quiz (verificato: nessun riferimento ai titoli/medaglie Quiz fuori da `quiz/` e dal ponte Missioni). Guardie T0/censimento da rieseguire solo se un file Tessera cambiasse (non previsto). |
| **Spoiler D8** | I livelli passano da `candidates()` (filtro Q3). Sotto «moderato/libero» nessun problema (min 29/136 concetti). Sotto **«già visti»**: i livelli su profili, formati derivati e **tutto il mondo Fumetti (anche i 6 livelli esistenti, già oggi)** sono esclusi per mancanza di collegamento certo: la Campagna mostra la capienza prima di avviare e non scavalca mai la protezione (D-Q4-2). |
| **TVA Episodes** | Regola prudente di q3f invariata. |
| **Q3** | Modalità, Giornaliera, formati, capienza dinamica, SRS/maestria **invariati**; Campagna usa solo i loro punti di aggancio. |
| **Friends / duelli** | Invariati (hash golden). |
| **Arcade, Arena 2.0, Squadre Marvel** | Esclusi. |
| **Offline / SW / ZIP** | Dati nel blocco già in `quiz/index.html` (≈ +10 KB stimati), nessun nuovo file runtime; packaging, `cold_offline_check` e test SW da rieseguire. |

## 7. Decisioni funzionali realmente mancanti (le uniche)
Tutto il resto è già deciso (Q0, D4, D8, Q3). Per ciascuna è indicata la raccomandazione; «approvo le raccomandazioni» è una risposta valida.
1. **D-Q4-1 Economia delle stelle (Q0 §8 lascia «da ricalcolare»).** *Raccomandata (C)*: soglie mondo 0/3/6/10/14/18/22/26/45 **invariate** e calcolate su **tutte** le stelle (come oggi: i nuovi livelli possono solo anticipare, mai ritardare uno sblocco); `needStars` dei boss contato **solo sui 53 livelli esistenti** (cancello dei boss identico a oggi). Alternativa A: tutte le stelle ovunque (boss più facili: 3 stelle da un opzionale nuovo bastano a raggiungere 8). Alternativa B: soglie ricalibrate su 270 (richiederebbe nuove soglie e un test su profili esistenti; nessun dato che lo giustifichi).
2. **D-Q4-2 Campagna sotto «già visti».** *Raccomandata*: nessuna eccezione; il livello non parte se i concetti disponibili sono insufficienti, con messaggio dichiarato («concetti disponibili con questi filtri: N, servono M») e indicazione di quale impostazione cambiare (livello spoiler o controllo fumetti); la scelta resta all'utente. Il mondo Fumetti sotto «già visti/auto» è già oggi non giocabile: **non** si forza il livello moderato. Alternativa: livelli obbligatori sempre giocabili a «moderato» dichiarato (indebolisce D8).
3. **D-Q4-3 Ricompense dei livelli nuovi.** *Raccomandata*: nessuna ricompensa con nome in Q4 (solo stelle e totali; marcatori `cp:<id>`), i 10 trofei «Campagna» di Q6 le assegneranno anche retroattivamente. Alternativa: 9 medaglie estetiche di mondo in Q4 (nomi da approvare; rischio di duplicare i trofei Q6).
4. **D-Q4-4 Elenco dei 37 livelli** (§4.2): etichette, filtri e catena `after` come proposta editoriale da approvare o correggere. Nessuna etichetta è un fatto Marvel; nessun contenuto di dominio nuovo.

## 8. Piano unico di implementazione (un solo macro-intervento, una consegna)
1. **Dati**: blocco `quizCampaignData` → `campaignVersion` 2, +37 livelli opzionali additivi (`pool.fmt`/`pool.tipo`, `after`); i 53 esistenti byte-identici. Validatore: ID unici, `after` esistenti, nessun principale nuovo, ricompense duplicate.
2. **Motore** (`quiz/index.html`, ritocchi minimi): `startLevel` passa `fmt`/`tipo`; capienza all'avvio con i filtri correnti (riuso di `capacity` Q3, messaggio D-Q4-2); `bossState` conta le stelle dei livelli «legacy» (se D-Q4-1 = C); `campaignView` espone totali 90/270; marcatore `cp:<id>` via registro v2.
3. **Interfaccia** (ritocco, non redesign): mappa del mondo con 5 opzionali, totali aggiornati («stelle 0/270»), avviso di capienza sul nodo; stile e componenti esistenti (TVA Design System, M5.2); nessuna modifica a Ruota, hub, temi.
4. **Missioni**: rigenerazione manifest con `tools/missioni2_dati.py` (solo dato); nessuna modifica a `segnali.js`/`engine.js` (se D-Q4-1 = C).
5. **Test e registri**: nuovi test Q4 + regressioni pertinenti (§9); roadmap, CLAUDE.md, rapporto breve, verifiche in sospeso; build `…-q4`, una sola ZIP con Release Packaging; nessun deploy.
File toccati (previsti): `quiz/index.html` (dati + ritocchi), `missioni2/data/quiz.json` (generato), `tests/q4_*`, `tools/` (solo script di verifica), docs. **Non toccati**: `quiz2/core.js`, `missioni2/core.js` e logica Missioni, catalogo Q2, Ruota, Tessera, Atlas, Miss Minutes, Arcade, Friends.

## 9. Criteri di accettazione e collaudo
**Automatici (bloccanti)**
- A1 I 53 livelli, 9 mondi, 9 boss e le ricompense esistenti sono **identici** (hash per ID) alla build q3f; i 37 nuovi: ID unici, `optional:true`, 45 opzionali totali, 90 livelli, 270 stelle massime.
- A2 Test prima/dopo su profili sintetici (vuoto, medio, pieno, corrotto, `v≠1`): stelle, sblocchi di mondo/livello/boss, titoli, medaglie, serie, duelli, partita in corso **non regrediscono** (confronto campo per campo); con D-Q4-1=C il cancello dei boss è identico sui profili esistenti.
- A3 Capienza: ogni livello nuovo ≥20 concetti (moderato) e partita avviabile; sotto «già visti» messaggio dichiarato e nessuna domanda fuori filtro; mai riapertura automatica del filtro.
- A4 Formati: un livello con `fmt`/`tipo` produce solo quelle domande; catalogo Q2 invariato (`q2_freeze_test.py`); Q3 invariato (`q3_core_test.js` 80, `q3_ui_test.py`, `q3_offline_test.py`).
- A5 Persistenza: andata e ritorno backup/import/sync con 90 livelli; rollback a q3f conserva i dati; `cp:<id>` idempotente.
- A6 Missioni: manifest rigenerato valido (`sig`), `m1_engine_test.js`, `m1_veterani_test.py`, `m2_*`, `m5*` pertinenti verdi; nessun credito retroattivo; Missione Quiz invariata (stesse partite contate); 0 nuove fonti di XP.
- A7 Interfaccia: mappa senza sovrapposizioni a 320/390/768 px, `prefers-reduced-motion`, nessun errore di console; baseline visiva prima/dopo (`visual_check.py`) e rubrica a 10 criteri (giudizio finale dell'utente).
- A8 Packaging: `release_packaging_test.py`, ZIP estratta (completezza, riferimenti, SW, crawl, offline a freddo).
**Collaudo reale (a cura dell'utente, da registrare in `docs/QUIZ_MARVEL_2_0_VERIFICHE_IN_SOSPESO.md`)**: iPhone/iPad Safari: mappa dei 10 livelli per mondo, avvio di un livello tematico, messaggio di capienza sotto «già visti», offline a freddo, backup→ripristino con progressi sui livelli nuovi; più i controlli Apple di Q3 (§A del file).

## 10. Rischi e limiti dichiarati
- Collegamenti ai titoli assenti per profili, formati derivati e Fumetti: sotto «già visti» interi gruppi di livelli non sono giocabili (comportamento Q3/D8, non nuovo; miglioramento = manutenzione incrementale dei dati `lk`, fuori Q4).
- Durata e difficoltà dei livelli nuovi sono ipotesi (Q0) non misurate su giocatori reali; difficoltà euristica del catalogo (nota M3).
- Mondi Avengers e Animazione con pool sottili: i livelli «Leggenda» hanno 42–80 concetti; rigiocarli ripete concetti prima degli altri mondi.
- «Agente sul Campo» (Missioni) dipende da Arcade: non riguarda Q4.
- Nessuna verifica su Safari/iPad reali eseguita da me.
