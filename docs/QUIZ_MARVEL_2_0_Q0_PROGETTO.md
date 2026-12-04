# Quiz Marvel 2.0 — Macro-fase 6 · Q0 «Analisi, progetto e pianificazione»

Data 04/12/2026 · Revisione 2 (decisioni dell'utente recepite, 04/12 00:52). Stato: **Q0 approvata nell'architettura generale con le decisioni della sezione 0; Q1 consegnata e Q1.1 (consolidamento tecnico, 04/12 01:48) consegnata, entrambe in attesa di approvazione; Q2 NON avviare.** Le voci della sezione 0.3 restano da approvare. Non «completata».

Fonti: `01_PROGETTO_Q0.md` (pacchetto utente), `quiz/index.html` (misurato nel codice), `missioni2/`, `tools/friends/`, `sw.js`, roadmap, CLAUDE.md, skill TVA (architecture, data-guardian, gamification, design-system, performance, marvel-knowledge, release). Anteprime: `docs/quiz2/anteprima_q0.html`, `docs/quiz2/ruota_q0.html`.

---

## 0. Decisioni dell'utente (04/12/2026) — recepite in questa revisione

### 0.1 Approvate
| ID | Decisione approvata | Dove si applica |
|---|---|---|
| D1 | 3.000+ domande editoriali (concetti distinti) · **5.000+ concetti giocabili distinti complessivi** (concilia la roadmap con Q0; concetti condivisi tra banca editoriale e generatore **non si sommano due volte**) · 10.000+ fatti strutturati verificati · 500+ profili indizi. Politica db9 invariata; nessuna fonte singola generica presentata come verifica completa; contenuti non verificati in staging/archivio senza cancellare ID né invalidare progressi; **il Quiz non deve diventare inutilizzabile durante la transizione**; Misto S30/P20/W15/V15/M15/X5 con correzione di Allenamento e della sottorappresentazione di Animazione e Non MCU | Q2 |
| D1-rev (04/12) | **Nuovi obiettivi D1 ricevuti (Q2 NON avviata, in attesa della conferma del collaudo Q1.1):** 3.100+ domande editoriali · 5.000+ concetti giocabili distinti · 10.000+ fatti strutturati verificati · 500+ profili indizi; prevalenza cinema/TV. Distribuzione approvata (totale 3.100): MCU 1.200 · Spider-Man (Raimi/Webb/Sony) 500 · X-Men/Deadpool/Wolverine Fox 500 · serie live-action Marvel 350 · Blade/Ghost Rider/Fantastici Quattro/altri adattamenti 300 · animazione 150 · fumetti 100 (marginali anche nel generatore). Mix editoriale 35/25/20/10/5/5 (trama/personaggi/poteri/varianti/citazioni/produzione). Politica db9 invariata; nessun obiettivo numerico si considera raggiunto con contenuti inventati, duplicati o non verificati; `mem` riferito ai concetti, non ai fatti. Ondate Q2.0–Q2.7; Q3 solo preparazione metadati profili (Cinema e serie, Marvel completo, Solo fumetti, Selezione personalizzata), nessuna modalità implementata | Q2 |
| D2–D3 | Chiave `tvaquiz-v2`, modularizzazione additiva, vecchia UI come fallback; **una sola fonte canonica dei nuovi progressi**, nessuna divergenza tra i due salvataggi, nessun progresso del fallback perso; migrazione idempotente e recuperabile | **Q1 (eseguita)** |
| D4 | Idonee alla Missione Quiz: Partita rapida ≥10 domande, Allenamento ordinario, Ascesa, Ruota, Duelli, Campagna. Escluse: Sopravvivenza, ripasso mirato degli errori, Giornaliera, Prove Supreme, partite <10. Restano soglia 80 %, partita completata, conteggio univoco; collegamenti M0–M5.2b intatti; nessuna nuova fonte di XP | **Q1 (eseguita)** + Q3 |
| D5 | Modifiche minime ai moduli congelati per integrare Quiz v2 nel sistema TVA; nessun backup separato; verifica di TUTTI i punti di import/export/sync/ripristino; IndexedDB ammesso per lo storico esteso ma i dati personali devono stare nel backup generale (un estratto parziale non basta); test di migrazione, rollback, backup vecchi, sync divergente, duplicati, ricompense; nessun progresso perso dopo rollback; generatore e cataloghi legacy dei duelli Friends preservati | **Q1 (eseguita)** |
| D6 | Gradi interni del Quiz approvati, chiaramente distinti dai ranghi Tessera; nessuna duplicazione di identità o progressione generale | Q6 |
| D8 | Integrazione in SOLA LETTURA con Timeline ed Episodes; tre opzioni: contenuti già visti · spoiler moderati · nessuna restrizione; prudenza con domande senza collegamenti certi e con pool insufficienti; fumetti con controllo dedicato fino alla Comics Library | Q3 |
| D9 | 12 formati (scelta multipla, vero/falso, ordinamento, indizi, associazione, risposte multiple corrette, intruso, citazioni, identificazione universo, personaggio e artefatto, varianti, ricostruzione eventi); distinguere meccaniche di interazione da tipologie tematiche; i 60 trofei saranno progettati e approvati in Q6 | Q3, Q6 |
| D10 | Gioca, Campagna, Collezione, Statistiche; **Regole accessibili dalle impostazioni e dalle rispettive modalità, non nascoste nella Collezione** | Q7 |
| D11–D12 | Riferimento M5.2; **D11 MODIFICATA (04/12): la Ruota del Multiverso attuale è il riferimento estetico DEFINITIVO, restyling meccanico annullato** (grafica, colori, simboli, animazioni, effetti sonori e meccaniche originali preservati; solo ritocchi marginali preventivamente approvati); motore, animazione, probabilità degli eventi (18 % e 10 %), persistenza e accessibilità preservati integralmente | Q3, Q7 |
| Campagna | 90 livelli (45 principali + 45 facoltativi): +37 opzionali agli 8 esistenti; ID originali immutabili, nessuno sblocco revocato, nessun livello nuovo obbligatorio; 9 Prove Supreme × 3 atti con soglie originali | Q4–Q5 |

### 0.2 Formula Carriera (D7): direzione e bonus decisi (04/12 01:48), implementazione in Q6
La formula «risposte corrette + bonus vittoria + tetto giornaliero rigido» è **respinta**. Formula alternativa dell'utente (valori ancora preliminari, **NON implementare la Carriera prima di Q6**): nuovo concetto Principiante +1 / Intermedia +2 / Esperto +3 / Leggenda +4 · errore realmente consolidato +2 · primo completamento livello +5 · ripetizione di concetti già padroneggiati: nessun PC.
**Bonus una tantum CONFERMATI, per ciascuna delle 9 Prove Supreme:** primo superamento **+25 PC** · primo oro **+15 PC** · prima vittoria Leggenda **+30 PC** → massimo complessivo 9 × 70 = **630 PC** (registro permanente `pv:*`, una sola volta per chiave).
**Soglie:** il raddoppio indiscriminato NON è approvato. Soglie indicative da simulare in Q6: **0 / 100 / 250 / 500 / 850 / 1.500 / 2.500 / 4.000 PC**. **Onnisciente** avrà anche requisiti qualitativi di conoscenza e completamento (da definire in Q6). Restano da definire in Q6: «concetto padroneggiato», «errore realmente consolidato», regole di deduplica (unità = concetto), tempi e soglie con la simulazione sul motore reale.
Simulazione preliminare nella sezione 10 (strumento `tools/quiz_q0_sim_carriera.py`).

### 0.3 Ancora da approvare (nessuna decisione presa)
1. **D7** (rinviato a Q6): definizione di «concetto padroneggiato» e di «errore realmente consolidato» (proposte in sezione 10); requisiti qualitativi di Onnisciente; verifica delle soglie 0/100/250/500/850/1.500/2.500/4.000 con la simulazione sul motore reale.
2. **D9**: classificazione dei 12 formati in meccaniche e tipologie (proposta in sezione 4.1) e quali formati arrivano in Q3.
3. **D8**: comportamento esatto per domande senza collegamento certo e per pool insufficienti (proposta: escluse in «già visti»; avviso e fallback guidato se il pool scende sotto la soglia).
4. **Q1**: nessuna decisione bloccante; scelta dell'identificativo delle modalità «rapida»/«ascesa» (riservati nella whitelist D4) da confermare in Q3.

---

## 1. Censimento reale del Quiz esistente (verificato nel codice, non da documenti)

| Elemento | Valore misurato |
|---|---|
| Struttura | un solo `quiz/index.html` (~989 KB, 3.404 righe): CSS + 4 blocchi JSON (`quizBankData`, `quizCatalogData`, `quizCampaignData`, `quizFactsData`) + motore UMD `window.TVAQuiz` (`0.3.0-3b-lab`) + UI |
| Salvataggio | solo `localStorage` `tvaquiz-lab-v1` (+ `-bak` = istantanea precedente); nessun IndexedDB, nessun fetch, nessun SW interno |
| Modalità (10) | allenamento, sfida, categoria, misto, ruota, duello, cpu, giornaliera, campagna, boss (Prove Supreme) |
| Banca curata | 216 domande (mc 165, tf 25, ord 14, who 12); 8 categorie ≈ 26–27 + tva 4; difficoltà 1:21 / 2:55 / 3:103 / 4:37; 212 «pubblica», 4 «app» |
| Fatti | 1.135 (indicata 1.082 / consultata 50 / parziale 3), tutti a **fonte singola**, tutti en.wikipedia.org, **23 URL distinti** (pagine generiche); 29 profili indizi (5 indizi, fonte singola); 161 curiosità; 139 titoli catalogo |
| Pool a runtime | 216 + 561 (da catalogo/app) + 2.838 (da fatti) = **3.615 istanze** = **1.792 concetti distinti** |
| Campagna | 9 mondi, **53 livelli = 45 principali + 8 segreti (`-S`)**; sblocco per stelle cumulative 0/3/6/10/14/18/22/26/45; boss `needStars` 8 (w09: 9); stelle massime mostrate 159 |
| Prove Supreme | 9 tipi (cronologia, memoria, collegamenti, cerebro, ultimatum, continuity, paradosso, identita, giudizio), 3 atti, soglia 70, record cronometrato/libero/leggenda |
| Ruota | SVG, 24 lampadine, `wheelProg` (tabella N=400), 5,2 s, ≥5 giri, `sectorAt`, esito deciso da `E.spin` PRIMA dell'animazione (`g.wheel`), eventi: 18 % doppio, 10 % 50/50, reduced-motion con salto diretto, SFX |
| Missione Quiz | win ≥80 %, ≥10 domande, max 5 vittorie, `counted[gid]` (≤300), esclusi giornaliera/boss |
| Altro | serie giornaliera, sigilli ◈, titoli (`equipped.title`), 17 achievement (9 + 8 «Esperto: categoria»), duelli CPU 4 livelli, duelli Friends (codice, `legacyDuel`), spoiler 0/1/2, segnalazioni, tab Gioca/Campagna/Collezione/Statistiche/Regole |
| Tema | un solo tema scuro marrone (`--bg:#100e0b --panel:#221d17`, accento arancio), nessun chiaro, nessuna `prefers-color-scheme` |

### Discrepanze tra documenti e codice (da conoscere, non da «sistemare» in silenzio)
1. **Obiettivo domande**: roadmap storica «5.000+», pacchetto Q0 «≥3.000 editoriali». → decisione D1.
2. **«216 domande editoriali»** sono solo la banca curata; le 3.615 istanze nascono da modelli applicati a 1.135 fatti (≈1.792 concetti). Il numero «editoriale» va definito per **concetto**, non per istanza.
3. **Verifica fonti**: con la politica db9 (fonte primaria inequivocabile OPPURE due secondarie indipendenti) le domande attuali sono **0 «verificate»**: tutte fonte singola Wikipedia. Non vanno presentate come verificate.
4. **Squilibri**: TVA 4 domande curate (163 derivate dall'app); nonmcu/animazione ≈ 4 % nel Misto; 61 % del pool è «meta» (anno/regista/interprete) e solo ~1.394 istanze sono narrative; formati: riempimento 45,6 % + vero/falso 37,8 % = 83 %; Allenamento non bilanciato (X 62 %).
5. **Campagna**: i 45 livelli principali esistono già; per arrivare a 90 servono **37 nuovi opzionali** (gli 8 segreti sono già opzionali): 45 + 45 = 90 con 8 già presenti.
6. **Stelle**: 9 mondi × livelli × 3 = 159 oggi → 270 a 90 livelli: i totali mostrati cambieranno (dichiararlo, nessun progresso perso).

---

## 2. Analisi del motore e dei salvataggi — criticità

| # | Criticità | Effetto | Mitigazione proposta |
|---|---|---|---|
| C1 | `sanitize` scarta campi sconosciuti e **azzera lo stato se `v!==1`** | un cambio di schema in `tvaquiz-lab-v1` cancellerebbe tutto | **Non toccare mai** `tvaquiz-lab-v1`: nuova chiave additiva `tvaquiz-v2` (stato nuovo) + migrazione idempotente in sola lettura del vecchio |
| C2 | `missioni2/core.js` `validateQuiz` ha **whitelist** dei campi di primo livello (max 3 MB) e `mergeQuiz` aggrega per massimo | un campo nuovo nel vecchio salvataggio verrebbe **rifiutato** da backup/sync; `stats.hist` (array) non si fonde | la chiave v2 vive **fuori** dal vecchio; per entrare in backup/sync serve un validatore (eccezione minima a modulo CONGELATO → decisione D5) |
| C3 | `missioni2/segnali.js` legge `tvaquiz-lab-v1` (`stats.hist`, `campaign.levels`, `daily`) | se la storia migra solo in IndexedDB le Missioni non vedono più le partite | il vecchio salvataggio resta **scritto in parallelo** (adattatore «ponte») finché D5 non è deciso; IndexedDB solo per storico esteso aggiuntivo |
| C4 | `validaQuiz` conta **qualsiasi modalità** ≠ giornaliera/boss con n≥10 e ≥80 % | le nuove modalità (Ascesa, Sopravvivenza…) varrebbero automaticamente Missioni | decisione D4: elenco esplicito delle modalità valide, guardia nel ponte |
| C5 | Nuovi livelli → eventi `liv`/`mondo` e manifest `missioni2/data/quiz.json` (53 livelli, `sig`) | Missioni/Evolution potrebbero reagire; il manifest va rigenerato | rigenerare con `tools/missioni2_dati.py`; verificare che Evolution (`evq`, `evm`) e Campagne M2 non cambino i conteggi già acquisiti |
| C6 | Friends: `genQuiz(seed,n)`/`quizHash` in `tools/friends/friends_core.js` rispecchiati dal motore (`legacyDuel`) | cambiare banca/selezione rompe la riproducibilità dei duelli | **congelare** generatore e banca dei duelli (`legacyDuel`) finché Friends 3.0; nuovi contenuti solo in pool nuovi |
| C7 | Limiti storici: `counted` ≤300, `hist` ≤30, `seen` ridotto a 2.000 su errore di scrittura | niente storico lungo, rischio di rivedere domande | storico esteso nuovo (chiave v2/IndexedDB) senza cambiare i limiti legacy |
| C8 | Un solo documento da ~1 MB con tutti i dati | avvio lento, nessun lazy | modularizzare progressivamente (shard dati lazy, `quiz2/`), shell invariata finché i test non passano |
| C9 | SW: shell `quiz/` precaricata solo se dichiara `tva-build` | già corretto in t91sw; nuovi file quiz2 vanno precaricati | aggiungere manifest precache quiz2 + test `cold_offline_check` |
| C10 | Spoiler `settings.spoil` non è legato alla Timeline (documento separato) | l'utente deve impostarlo a mano | opzionale: **leggere** la modalità spoiler dell'app in sola lettura (decisione D8) |
| C11 | Nessun tema chiaro; palette marrone ≠ DS M5.2 antracite | incoerenza con le macro-fasi chiuse | restyling con token M5.2 (sezione 6) |

---

## 3. Matrice dei requisiti

Legenda: **L** = esistente da preservare · **N** = nuovo richiesto dal pacchetto Q0 · **P** = proposta mia, NON approvata · **?** = specifica mancante.

| ID | Requisito | Tipo | Fase | Note |
|---|---|---|---|---|
| R01 | Tutti i progressi, stelle, medaglie, titoli, sigilli, serie, duelli, partite in corso, preferenze preservati | L | Q1 | migrazione idempotente + rollback |
| R02 | Missione Quiz: ≥10 domande, ≥80 %, 1 volta, esclusioni attuali | L | Q1/Q3 | D4 per nuove modalità |
| R03 | Nessun XP diretto/indiretto nuovo | N | tutte | PC (punti carriera) separati dall'XP |
| R04 | Duelli Friends preservati; integrazione solo nella macro-fase Friends | L | Q1 | C6 |
| R05 | Ruota: motore e animazione originali preservati | L | Q3/Q7 | §7 |
| R06 | Arcade escluso | N | — | |
| R07 | Immagini protette mai nel repository | N | tutte | |
| R08 | Pipeline gratuita incrementale | N | Q2 | 0 € |
| R09 | ≥3.000 domande editoriali (distribuzione per categoria) | N | Q2 | D1: definire «editoriale» |
| R10 | ≥10.000 fatti verificati; ≥500 profili indizi | N | Q2 | oggi 1.135 fatti (0 verificati), 29 profili |
| R11 | Stati verificata / da revisionare / contestata; policy db9 | N | Q2 | |
| R12 | Deduplica per concetto | N | Q2 | oggi già per `tag||id` |
| R13 | Modalità: Rapida 5/10/20/30, Allenamento 2.0 (ripetizione spaziata), Ascesa 20, Ruota 2.0, Sopravvivenza 3 vite, Duelli CPU 4 livelli, Giornaliera 5 deterministica senza penalità, Campagna, Prove Supreme | N | Q3 | Ascesa/Sopravvivenza = nuove |
| R14 | 12 formati proposti (distinguere interazione da tema) | N | Q3 | elenco formati completo del pacchetto: **?** vedi D9 |
| R15 | Campagna 90 livelli (45 + 45), stelle 8/9/10 su 10 | N | Q4 | 37 nuovi opzionali |
| R16 | 9 mondi + Prove Supreme 9×3 atti, bronzo 70 / argento 85 / oro 95, Leggenda da 85 | N | Q5 | regole atto-per-atto attuali da mantenere |
| R17 | Carriera 8 gradi in Punti Carriera | N | Q6 | D7: formula preliminare dell'utente in simulazione (§10); soglie da ricalibrare (×2 candidata); NON implementare |
| R18 | 60 nuovi trofei (12/8/10/9/6/5/5/5) | N | Q6 | elenco da approvare (§8) |
| R19 | Maestria per categoria, registro errori con ripetizione spaziata locale | N | Q3/Q6 | |
| R20 | Ruota 2.0: rAF, 5,2 s, 5–6 giri, easing, tick, lampadine, audio opz., esito allineato, ×2 e 50/50, persistenza prima dell'animazione, reduced motion | N/L | Q3 | quasi tutto già esistente |
| R21 | Hub: Gioca / Campagna / Collezione / Statistiche; iPad a due pannelli | N | Q7 | |
| R22 | Offline a freddo | N | Q1/Q8 | |
| R23 | Tema chiaro e scuro, coerenza M5.2, qualità ≥9/10 | N | Q7 | giudizio finale dell'utente |
| R24 | Nessuna regressione sulle 5 macro-fasi congelate | N | tutte | guardie |
| R25 | Titoli di prestigio coordinati con i ranghi Tessera | N | Q6 | collisioni di nome (D6) |
| R26 | IndexedDB valutato senza rompere backup/import/export/sync | N | Q1 | §5 |
| R27 | Obiettivi personali / altro non specificato | ? | — | non inventare |
| R28 | Limiti residui di compattazione dello storico tra dispositivi (stima per difetto; partita in mese già compattato con orologio arretrato non alza la vista) | ? | macro-fase 12 | registrato 04/12; non bloccante; **Q1.1 approvata e congelata 04/12** |
| R29 | Persistenza a quota esaurita (stato in memoria + avviso, nulla sovrascritto; quota reale Safari iOS non misurata) e capacità fisica (limite d'ingresso 3 MiB, 685 KB–1,3 MB agli obiettivi D1, localStorage ≈5 MB condiviso) | ? | Q1.1 / collaudo Apple | registrato 04/12 |
| R30 | Protezione delle ricompense permanenti garantita già in Q6 | N | Q6 | richiesta dell'utente 04/12 |
| R31 | Catalogo Q2 (3.100+ domande, distribuzione per gruppo editoriale, classificazioni indipendenti, profili indizi, pipeline incrementale a 0 €) | N→Q2 in TEST: 2896/3.100 domande, 341/500 profili, 5307/5.000 concetti, 3487 fatti documentati (non verificati) / 10.000 verificati (vedi report Q2, 04/12 pipeline parallela) | Q2.0–Q2.7 | avviata 04/12 dopo il collaudo Q1.1 |

---

## 4. Progetto tecnico

**Principio: strangler additivo con fonte canonica unica (D2–D3, realizzato in Q1).** `quiz/index.html` resta il fallback funzionante; il nuovo codice vive in `quiz2/` (lazy) e si attiva per preferenza (`tvaquiz-ui=v2`), come per Atlas.

```
quiz/index.html            (invariato fino a Q7; riga additiva di bootstrap lazy)
quiz2/core.js              (puro, testabile in Node: stato v2, migrazione, PC, maestria, ripetizione spaziata)
quiz2/engine2.js           (selezione 2.0 sopra il pool; riusa E.spin / wheelProg / sectorAt senza copiarli)
quiz2/ui.js, quiz2.css     (hub, campagna 90, prove, carriera, collezione, statistiche)
quiz2/data/<categoria>.json (shard lazy; indice leggero)
quiz2/data/legacy-duel.json (congelato: generatore duelli Friends)
```

- **Salvataggio (REALIZZATO in Q1)**: `tvaquiz-lab-v1` = fonte canonica di tutto ciò che ha già una forma legacy (statistiche, stelle, medaglie, titoli, sigilli, serie, duelli, partita in corso, impostazioni; scritta da entrambe le UI); `tvaquiz-v2` = fonte canonica dei SOLI progressi nuovi (archivio storico esteso + registro permanente). Nessun dato in due copie ⇒ nessuna divergenza; il rollback non perde nulla. v1 non viene mai riscritta dalla migrazione; copia di sicurezza pre-migrazione `tvaquiz-v2-pre` (una sola volta, locale, rimossa da «Resetta tutto»). Dettagli in `docs/QUIZ_MARVEL_2_0_Q1_REPORT.md`.
- **Ponte Missioni (transitorio)**: finché D5 non è deciso, `quiz2` continua ad aggiornare in modo additivo i campi attesi di `tvaquiz-lab-v1` (`stats.hist`, `campaign.levels`, `daily`) tramite un adattatore con whitelist; nessun nuovo campo in v1.
- **Backup/sync (REALIZZATO in Q1)**: `quizV2` entra in `PROFILE_OBJ_KEYS` con validatore e protezione propri in `quiz2/core.js` (nessuna modifica a `missioni2/core.js`; unica modifica a un modulo congelato: whitelist D4 in `missioni2/segnali.js`). Backup, import, ripristino, sync, copia automatica e reset passano tutti dallo stesso canale.
- **IndexedDB**: valutato solo per lo **storico esteso** e gli shard dati in cache; mai come unica copia dei progressi (le Missioni leggono localStorage). Quota/corruzione: fallback automatico a localStorage, nessun blocco.
- **Dati**: shard per categoria, hash di contenuto, lazy-load, nessun `JSON.parse` >1 MB all'avvio; ID domande immutabili (alias per quelle sostituite).
- **Friends**: `legacyDuel` e banca duelli congelati e coperti da test di riproducibilità (stesso seed → stesse domande, byte per byte).
- **Missioni/Evolution**: rigenerare `missioni2/data/quiz.json`; test che i conteggi di `evq`/`evm`/Campagne M2 non variano per profili sintetici.
- **SW/pacchetto**: manifest precache quiz2, allowlist runtime, `cold_offline_check`.
- **Sicurezza**: nessun `innerHTML` da dati, whitelist in `sane()`, codice duello validato, nessuna rete nuova.

### 4.1 Formati: meccaniche di interazione e tipologie tematiche (PROPOSTA di classificazione, D9 da confermare in Q3)
| Meccaniche (come si risponde) | Tipologie tematiche (che cosa si chiede) |
|---|---|
| Scelta multipla · Vero/falso · Ordinamento · Associazione · Risposte multiple corrette · Intruso · Indizi progressivi | Citazioni · Identificazione universo · Personaggio e artefatto · Varianti · Ricostruzione eventi (usa la meccanica Ordinamento) |
Ogni domanda avrà una meccanica e, se serve, una tipologia: la tipologia guida la selezione per concetto, la meccanica guida l'interfaccia. Oggi nel motore esistono: scelta multipla, vero/falso, riempimento, numerico, associazione, ordinamento, linea del tempo, «chi sono», intruso.

---

## 5. Valutazione IndexedDB (decisione tecnica proposta)
**Decisione D5 recepita.** In Q1/Q1.1 NON si usa IndexedDB: lo storico (dettaglio recente senza perdita + aggregati mensili dopo la compattazione, v. `docs/QUIZ_MARVEL_2_0_Q1_1_REPORT.md`) e il registro permanente stanno in `tvaquiz-v2` (localStorage) ed entrano per intero nel backup generale; con gli obiettivi D1 al 100 % lo stato pesa ≈ 0,7 MB (layout compatto), 1,3 MB nel caso conservativo. IndexedDB potrà ospitare uno storico più grande o gli shard dati in cache solo se, nella stessa fase, l'esportazione/importazione/sync includono l'INTERO contenuto (non un estratto) e il fallback a localStorage è testato; i segnali delle Missioni continuano a leggere localStorage. Quota/corruzione: nessun blocco, nessuna perdita.

---

## 6. Progetto grafico

- **Base M5.2** (riferimento ufficiale): antracite `#101014/#16161c`, accenti bronzo/oro; il marrone attuale (`#100e0b`) viene sostituito **solo** nella skin v2; arancio del pulsante Ruota ridotto a oro/bronzo (restyling visivo proposto, da approvare).
- **Chiaro/scuro**: token a due set, `prefers-color-scheme` + preferenza dell'app (`marvel-skin-v2-dark`), superfici tematiche con colori fissati come in M5.2 (lezione dei contrasti).
- **Hub**: 4 sezioni (Gioca, Campagna, Collezione, Statistiche); Regole dentro Collezione/Impostazioni (proposta: oggi sono una scheda propria — D10).
- **iPad**: due pannelli (elenco a sinistra, dettaglio a destra) ≥768×600, come Missioni M2.
- **Ambientazioni cinematiche** dei 9 mondi: originali (gradienti + emblemi vettoriali), nessuna locandina, nessuna immagine protetta.
- **Celebrazioni** (livello, prova, grado): breve, `transform/opacity`, pausa fuori schermo, statico e reduced-motion (skill performance).
- **Anteprime** (`docs/quiz2/anteprima_q0.html`): hub iPhone/iPad in scuro e chiaro, campagna, prove, carriera. **Sono direzione estetica, non grafica finale.**
- Rubrica a 10 criteri: applicata alla build (non a questo documento); target ≥9/10, giudizio finale dell'utente.

---

## 7. Ruota 2.0 — preservare il motore, adottare l'estetica

Il pacchetto mostra una ruota a canvas con anelli metallici e lampadine; il codice reale è SVG con le stesse idee (24 lampadine, puntatore, tick). **Strategia:** il motore resta quello esistente (`E.spin` decide e salva in `g.wheel` PRIMA; `wheelProg` N=400; `sectorAt`; durata 5,2 s; 5 giri + 0/1; reduced-motion; SFX), cambia solo il **rivestimento** (anelli metallici, gradienti per settore, simboli, nomi). Il prototipo `docs/quiz2/ruota_q0.html` usa le funzioni `wheelProg`/`sectorAt` copiate dal codice reale, esito estratto prima dell'animazione, verifica che il settore sotto il puntatore coincida con l'esito.
Differenza dichiarata: la richiesta «5–6 giri» è già soddisfatta (5 o 6). La ruota 2.0 NON cambia probabilità degli eventi (18 % ×2, 10 % 50/50) senza decisione.

---

## 8. Catalogo iniziale — livelli e ricompense (PROPOSTA, da approvare)

**Livelli** 90 = 45 principali (5/mondo, esistenti) + 45 opzionali (5/mondo): 8 segreti esistenti + 37 nuovi. Stelle 8/9/10 su 10 domande. Regole di sblocco per stelle cumulative: da ricalcolare con 270 stelle (le soglie attuali 0/3/…/45 restano valide per i principali: **nessun giocatore perde sblocchi**). Ricompense mondo: titolo esistente per mondo (preservato); medaglie boss esistenti (preservate); **nuove ricompense solo come titoli/trofei/medaglie estetiche, nessun XP**.

**Trofei nuovi (60)**: elenco di nomi/condizioni NON scritto in Q0 (non inventare): proposta di procedura = elenco nominale in Q6 sulle categorie del pacchetto (conoscenza 12, precisione 8, campagna 10, specializzazioni 9, combo 6, prove 5, duelli 5, esplorazione 5), da approvare prima dell'implementazione.

**Titoli**: Iniziato del Multiverso → Custode della Conoscenza → Maestro del Multiverso → Enciclopedia Vivente → Onnisciente. **Collisione**: «Custode», «Maestro» ecc. richiamano nomi di Tessera/Missioni (Custode delle Stagioni, Maestro…) → D6.

---

## 9. Strategia editoriale e fattibilità

- **Unità di conto**: concetto (non istanza). Oggi 1.792 concetti; obiettivo 3.000 realistico come concetti **solo** con nuovi fatti; 3.615 istanze oggi non vanno presentate come «3.000+ editoriali».
- **Fonti** (policy db9): verificata = fonte primaria inequivocabile (es. titolo/anno da fonte ufficiale; MCU Wiki/Marvel Database con attribuzione CC BY-SA come fonti secondarie) OPPURE ≥2 secondarie indipendenti; «documentata-fonte-singola» = visibile ma etichettata non verificata; mai trattata come verificata.
- **Riutilizzo**: il Database Expansion congelato (db9: canon 6.599 voci, relazioni 8.372 documentate / 993 verificate) è la **fonte naturale** di fatti: generare domande per modelli da voci verificate, con ID di provenienza. Nessuna modifica al database.
- **Lacune**: TVA (4 curate), animazione, non-MCU, narrativa (S/V/W), formati oltre riempimento/VF. Piano per categoria in Q2 con quota minima narrativa ≥50 % (proposta).
- **Limiti onesti**: i 10.000 fatti verificati non sono raggiungibili con le sole fonti attuali a fonte singola; l'obiettivo si misura in fatti **verificati secondo db9**, non nel totale grezzo. Un traguardo orientativo, nessun contenuto inventato; pipeline incrementale (`tools/quiz_*`, branch dati, 0 €).
- **Revisione**: stato `da revisionare` per ogni domanda nuova; segnalazioni utente già esistenti (`reports`) alimentano la coda; `contestata` esclusa dalle partite.
- **Spoiler**: campo `spoil` già esistente per ogni domanda; collegamento facoltativo alla modalità spoiler dell'app in sola lettura (D8).

---

## 10. Simulazioni (misurate sul motore reale; progressione = proposta)

**Selezione (200 partite seed fisso)**: bilanciamento Misto rispetta le quote (S30 P20 W15 V15 M15 X5); nessuna ripetizione di concetto nella stessa partita (0 duplicati); dopo 4.000 partite 1.405 di 3.615 istanze viste → il pool attuale si esaurisce per i giocatori assidui (motivo per Q2).
**Allenamento attuale** non bilanciato (X 62 %): da correggere in Allenamento 2.0.
**Durata Campagna (ipotesi 4 min/livello, 12 min/Prova)**: principali 45×4 + 9×12 = **288 min**; con 45 opzionali **468 min** (~8 h).
**Carriera — formula PRELIMINARE indicata dall'utente (D7, 04/12; valori non definitivi).** Modello del giocatore e parametri = ipotesi (strumento `tools/quiz_q0_sim_carriera.py`, 120 giocatori simulati per profilo, 85 % di giorni attivi, 0,4 min/domanda, probabilità di risposta corretta 93/85/75/55 % per Principiante/Intermedia/Esperto/Leggenda, **75 % di concetti nuovi finché ne restano — ipotesi non ancora misurata sul motore reale**, 90 livelli a ~1 ogni 2 giorni attivi, una nuova Prova ogni ~9 giorni dopo 20 giorni; bonus Prova/oro/Leggenda interpretati PER CIASCUNA delle 9 Prove). «Padroneggiato» = risposta corretta in un giorno successivo alla prima; «errore consolidato» = risposta corretta in un giorno successivo all'ultimo errore (+2 una volta per concetto). Deduplica: unità = concetto (`tag||id`), PC una sola volta per concetto.

| Soglie | Giorni mediani a **Onnisciente** (pool 5.000 concetti) 10 / 20 / 45 min al giorno | Note |
|---|---|---|
| attuali 0/100/250/500/850/1.300/1.900/2.500 | **73 / 39 / 18** | troppo rapido: in 2,5 mesi a soli 10 min/giorno |
| ×2 (0/200/500/1.000/1.700/2.600/3.800/5.000) | 148 / 79 / 36 | candidata: 5 mesi casual, ~1 mese intenso |
| ×3 (0/300/750/1.500/2.550/3.900/5.700/7.500) | 225 / 119 / 55 | con pool 3.000 solo il 28–80 % lo raggiunge (saturazione): serve il pool a 5.000 |
Lettura: con questa formula i PC maturano soprattutto dai concetti nuovi, quindi la progressione dipende dal ritmo con cui il motore propone concetti non ancora visti e non dalla ripetizione (nessun grind da ripetizione); i tempi sono indipendenti dalla dimensione del pool finché il pool non si esaurisce. Le soglie attuali, pensate per la formula respinta, sono troppo basse; **il ×2 indiscriminato NON è stato approvato (04/12 01:48)**: in Q6 si simulano le soglie 0/100/250/500/850/1.500/2.500/4.000 con requisiti qualitativi per Onnisciente. **Nulla è implementato; decisione in Q6 dopo misurazione del tasso reale di concetti nuovi.**

**Anti-farming**: PC una sola volta per concetto e per livello/prova (registro permanente idempotente `led`), nessun tetto giornaliero rigido, ripetizioni di concetti padroneggiati = 0 PC.

---

## 11. Piano di migrazione senza perdite
1. Q1: lettura in sola lettura di `tvaquiz-lab-v1` → scrittura `tvaquiz-v2` (copia derivata, chiave `mig:1`, idempotente).
2. Backup prima della prima scrittura (`…-bak`); rollback = disattivare `tvaquiz-ui=v2` (il vecchio salvataggio è intatto).
3. Test prima/dopo su profili sintetici: vuoto, medio, pieno, corrotto, `v≠1`, quota piena; confronto campo per campo di stelle, medaglie, titoli, sigilli, serie, duelli, partita in corso.
4. Ponte Missioni attivo e testato (stesse partite contate, stesse stelle).
5. Niente ripristini su dati reali; test solo con profili sintetici.

---

## 12. Piano Q1–Q8 (dipendenze e criteri di uscita)

| Fase | Contenuto | Dipende da | Criteri di uscita |
|---|---|---|---|
| Q1 | Architettura, `quiz2/core.js`, migrazione v2, ponte Missioni/Friends, validatore backup (D5), SW | Q0 approvata, D2–D5 | prima/dopo identico; round-trip backup; guardie T0/Missioni/Atlas; duelli riproducibili |
| Q2 | Database Expansion Quiz: pipeline fatti/domande, stati db9, deduplica, shard | Q1 | N concetti definiti (D1); % verificate misurata; nessun dato inventato |
| Q3 | Modalità e formati (Rapida, Allenamento 2.0, Ascesa, Ruota 2.0, Sopravvivenza, CPU, Giornaliera) | Q1, Q2 (parziale) | D4 applicata; Missione Quiz invariata; ruota con esito = settore |
| Q4 | Campagna 90 livelli | Q2, Q3 | 53 livelli esistenti intatti; stelle/sblocchi non regrediti; manifest rigenerato |
| Q5 | Prove Supreme 9×3 | Q4 | soglie 70/85/95, Leggenda, record preservati |
| Q6 | Carriera, trofei, maestria, errori | Q3–Q5, D6/D7 | nessun XP; titoli coordinati con Tessera |
| Q7 | Design, chiaro/scuro, iPad, integrazioni | Q3–Q6 | rubrica ≥9 (giudizio utente), contrasto AA, offline a freddo |
| Q8 | Test finale, regressioni, congelamento | tutte | approvazione esplicita; aggiornamento skill/DS |

Regressioni sempre eseguite: `tessera_t0_test.py`, censimento, suite Missioni M0–M5, Atlas A5, packaging, `cold_offline_check`; suite non ripetute se il codice non cambia.

---

## 13. Rischi principali
1. Eccezione a `missioni2/core.js` (congelato) per il backup di v2 → richiede la tua autorizzazione (D5).
2. Nuove modalità contate automaticamente dalle Missioni (D4).
3. Duelli Friends: qualsiasi modifica al generatore li rompe (C6).
4. Obiettivi quantitativi (3.000/10.000/500) superiori a ciò che le fonti attuali permettono con qualità verificata (D1).
5. Palette: restyling di un'area che oggi ha un'identità propria (marrone/arancio).

---

## 14. Stato delle decisioni (aggiornato 04/12/2026)
Vedi la sezione 0: D1–D6, D8–D12 e Campagna approvate (con le precisazioni indicate); **D7 non approvata** (alternativa in simulazione); restano da approvare i punti della sezione 0.3. Q1 è stata eseguita senza richiedere decisioni aggiuntive; Q1.1 recepisce la revisione tecnica del 04/12 01:48 (storico scalabile, registro senza tetto, `gid`, capacità/quota/corruzione, D7 bonus, KNOWN_FAILS); **Q2 non parte prima dell'approvazione di Q1/Q1.1.**

## Modifica D11 (04/12/2026 11:24, decisione dell'utente)
Preferito lo stile grafico originale della Ruota del Multiverso. Il restyling meccanico proposto è **annullato**; la ruota attuale è il riferimento estetico definitivo. Preservati grafica, colori, simboli, animazioni, effetti sonori e meccaniche originali (oltre a motore, probabilità 18 %/10 %, persistenza, accessibilità). Eventuali miglioramenti estetici: solo marginali e approvati prima. Nessun intervento sulla Ruota ora; Q2 prosegue.
