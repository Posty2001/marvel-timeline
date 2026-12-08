# Quiz Marvel 2.0 — Q5 «Prove Supreme» · Piano definitivo (SOLO PROGETTAZIONE)

Checkpoint: commit `dd8b8c4` · build `20261208-1500-q4` · branch `test/tva-archives` · 08/12/2026.
**Nessun codice Q5 scritto.** Unici file nuovi: questo piano, `tools/quiz_q5_capienza.js` (strumento di misura, non entra nel runtime) e `docs/quiz5/capienza_prove.tsv`. Q4 chiusa operativamente su decisione dell'utente (audit tecnico favorevole); verifiche Apple ancora in sospeso. Q6/Q7 NON avviare. Non dichiarare «completata».

## 0. Esito in una pagina
1. **Le 9 Prove Supreme × 3 atti ESISTONO già e funzionano** nel motore legacy (`TVAQuiz 0.3.0-3b-lab`): 9 tipi, 3 atti, punteggio 0–100 per atto, media dei tre atti, soglia 70, medaglie 70/85/95, Leggenda, record cronometrato/libero/leggenda, ricompense `boss-*`/`legend-*`. Q5 **non è una riscrittura**: è integrazione, protezione, capienza e predisposizione dei marcatori.
2. **Misura sul motore reale** (40 semi × 9 boss × 3 atti × normale/Leggenda/senza tempo × 4 impostazioni spoiler = 324 combinazioni): **tutti i 27 atti si costruiscono sempre**, tranne l'Ultimatum (Vendicatori) quando l'utente è in «già visti» **senza aver segnato alcun titolo come visto** (9 righe su 324).
3. **Due lacune reali di profondità**, entrambe già presenti oggi: **Cerebro** pesca solo dai 29 profili legacy (ignora la categoria X-Men; i 557 profili Q2 non sono usati) e **Collegamenti del Ragno** ha solo 7 «centri» (4 da fatti + 3 da universi). L'Ultimatum usa già il pool esteso Q2/Q3; le altre prove usano catalogo titoli e 1.135 fatti legacy.
4. **Decisioni realmente mancanti: 5** (§9), ciascuna con raccomandazione. Nessuna nuova fonte XP, nessuna nuova ricompensa nominale, nessun contenuto Marvel inventato.

## 1. Requisiti originali recuperati (non reinterpretati)
| Fonte | Requisito |
|---|---|
| Q0 §0.1 «Campagna» | 9 Prove Supreme × 3 atti con **soglie originali**; ID e sblocchi esistenti immutabili |
| Q0 R16 (Q5) | 9 mondi + Prove Supreme 9×3 atti, **bronzo 70 / argento 85 / oro 95, Leggenda da 85**; «regole atto-per-atto attuali da mantenere» |
| Q0 §1 (censimento) | 9 tipi: cronologia, memoria, collegamenti, cerebro, ultimatum, continuity, paradosso, identita, giudizio; 3 atti; soglia 70; record cronometrato/libero/leggenda |
| Q0 §0.2 (D7, bonus in Q6) | per ciascuna Prova: primo superamento +25 PC, primo oro +15 PC, prima vittoria Leggenda +30 PC (max 630) con **registro permanente `pv:*`, una sola volta per chiave** — i PC sono Q6; il registro è il lato dati |
| D4 | Prove Supreme **escluse** dalla Missione Quiz; nessuna nuova fonte di XP |
| D8 | integrazione in sola lettura con Timeline/Episodes; prudenza con collegamenti incerti e pool insufficienti; fumetti con controllo dedicato |
| D9 | 12 formati: meccaniche ≠ tipologie tematiche (le Prove usano le proprie meccaniche, §3) |
| D11 | Ruota invariata |
| Q4 §4.4 / D-Q4-1 | boss invariati; cancello = stelle dei **53 livelli legacy** (`worldStarsLegacy`); le Prove non rientrano tra i 90 livelli |
| MASTER_ROADMAP (Quiz) | «preservare e ampliare ruota, campagne, Prove Supreme, boss, combo, difficoltà e timer da 30 secondi»; controllare correttezza/ambiguità/duplicati |
| Q0 §8 | nuove ricompense solo titoli/trofei/medaglie estetiche, **nessun XP**; i 60 trofei sono Q6 |
| Vincoli utente | TEST, 1 €/mese, catalogo Q2 protetto, Q3/Campagna 90 preservate, Arena 2.0 e Squadre Marvel escluse |

**«Piano 3B»**: nel repository **non esiste un documento con questo titolo**. L'unico riferimento è l'etichetta del motore (`0.3.0-3b-lab`). Ho quindi trattato come specifica 3B il **comportamento effettivo del motore** (§2–3) e il censimento Q0 §1. Se esiste un file 3B esterno, va allegato: ogni scostamento dal codice sarebbe un requisito aggiuntivo (nessuno rilevato finora).

## 2. Stato attuale: già implementato / mancante
| Area | Stato | Prova |
|---|---|---|
| 9 boss, 3 atti, giudizio a 8 parti | **Implementato** | `trialPlan`, `buildAct`, `GIUDIZIO` in `quiz/index.html` |
| Punteggio per atto 0–100, totale = media arrotondata dei 3 atti | **Implementato** | `trialSummary`, `g*` per prova |
| Soglia 70; medaglie bronzo 70 / argento 85 / oro 95; Leggenda: oro→«Medaglia del Multiverso» | **Implementato** | `trialMedal`, `TRIAL_PASS` |
| Record per modalità (`bests` n/l × t/u), `best`, `medal`, `tries`, `defeated`, `legendDefeated`, `first` | **Implementato** (formato v1, sanificato fino a 100 boss) | `trialApply` |
| Ricompense `boss-*` (≥70) e `legend-*` (Leggenda ≥85), una sola volta | **Implementato** | `claim`, `ST.unlocked` |
| Leggenda sbloccata dopo il primo superamento; senza tempo (solo Ultimatum/Giudizio) | **Implementato** | `startBoss` |
| Protezione spoiler D8 | **Implementato in Q3F** per catalogo, fatti, profili legacy e Ultimatum (`spoilOkLegacy`, `spoilOkQ`) | Q3 FINAL FIX |
| Esclusione da Missione Quiz (D4) | **Implementato** (`MISSION_MODES`) | Q1 |
| Persistenza partita in corso (atto, semi, punteggi, `ch` già costruiti) | **Implementato** | `ST.game.trial` |
| Backup/sync/ripristino di `campaign.bosses` | **Implementato** (`quiz`/`quizV2`; `unionMax` in `missioni2/core.js`) | Q1 |
| Cancello boss con stelle legacy | **Implementato** | Q4 |
| Uso di Q2 nelle Prove | **Parziale**: solo Ultimatum (pool Q3 esteso). Cerebro **non** usa i 557 profili Q2; Memoria/Collegamenti/Paradosso/Identità usano i 1.135 fatti legacy; Cronologia/Continuity il catalogo (139 titoli) | codice + misure §4 |
| Capienza dichiarata prima dell'avvio (come Q4 per i livelli) | **Mancante**: `startBoss` restituisce `null` e la UI mostra solo «Impossibile avviare la Prova.» | `btnBossGo` |
| Esclusione di ripetizioni tra atti nella stessa partita | **Parziale**: solo Cerebro (`usedProfiles`); Collegamenti può riusare lo stesso centro tra atti | `bLink`, `buildAct` |
| Marcatori permanenti `pv:*` (+ recupero) | **Mancante** (il lato dati per i bonus di Q6) | — |
| Test automatici dedicati alle Prove | **Mancante** (esiste solo copertura indiretta in `q3_ui_test.py`) | `grep startBoss tests/` |

## 3. I 9 boss e i 27 atti (parametri REALI del codice)
Punteggi per atto: tra parentesi i valori Leggenda. Nome / identità tematica = nome, descrizione, emblema (`bossSvg(cat)`) e accento del mondo, **già presenti e da non toccare**.

| # | Boss (mondo) | Prova | Atto 1 → 2 → 3 | Punteggio atto | Dati usati oggi |
|---|---|---|---|---|---|
| 1 | Frattura Temporale (w01) | Cronologia, cat. mcu | ordina 5 → 7 → 9 titoli (+1 in Leggenda); distanza minima 60 gg (20 in Leggenda); variante 0 tutti / 1 film / 2 serie | % coppie in ordine corretto | catalogo titoli mcu (94) |
| 2 | Memorie Perdute (w02) | Memoria, cat. fumetti | memorizza 5 → 7 → 9 fatti (+1), poi richiamo a 4 opzioni | % richiami corretti | fatti fumetti (179, 4 con spoil) |
| 3 | Connessioni del Ragno (w03) | Collegamenti, cat. spider | 3 round per atto; candidati 6 → 7 → 8 (+1); scegli quelli collegati al centro | per round: max(0, giusti−errati)/attesi | centri: 4 da fatti + 3 da universi (7); se <4 ripiega su tutte le categorie |
| 4 | Protocollo Cerebro (w04) | Cerebro, cat. xmen | 3 → 4 → 5 personaggi da indizi (Leggenda 4 → 4 → 5); pesi per n. indizi usati 1/.85/.7/.55/.4 (Leggenda 1/.75/.5/.25/.1) | media pesata delle risposte esatte | **29 profili legacy, categoria ignorata** |
| 5 | Ultimatum (w05) | Ultimatum, cat. avengers | 16/20/24 domande in 60/75/90 s (−10 s Leggenda) oppure senza tempo 10/12/14; difficoltà 1–3 → 2–4 → 3–4 (Leggenda 3–4) | punti (+10, +2/serie fino a +8, −4 errore) / (obiettivo×14), tetto 100 | `POOL` esteso Q2/Q3 (formati mc/tf/fill/false/odd) |
| 6 | Realtà Frammentate (w06) | Continuity, cat. multiverso | 2 → 3 → 3 universi (+1 negli atti 2–3 in Leggenda), 3/3/4 titoli ciascuno, da classificare | % assegnazioni giuste | catalogo titoli (universi con ≥2 titoli: 12; ≥3: 7) |
| 7 | Il Paradosso (w07) | Paradosso, cat. nonmcu | 4 → 5 → 6 affermazioni (+1), una falsa: individuarla (60) + scegliere la correzione (40) | 0/60/100 | titoli (11) + fatti nonmcu (103) |
| 8 | Identità Segrete (w08) | Identità, cat. animazione | abbina 4 → 5 → 6 coppie (atto 1 e 3: voce; atto 2: serie-anno) | % coppie giuste | fatti animazione (46 voce / 27 serie-anno) |
| 9 | Giudizio del Multiverso (w09) | Giudizio, 8 categorie | atto 1 = cronologia+memoria+collegamenti · atto 2 = cerebro+ultimatum(×0,4)+continuity · atto 3 = paradosso+identità | media delle parti | come le singole prove |

Cancelli: mondo sbloccato, tutti i principali ≥1 stella, stelle legacy del mondo ≥ `needStars` (8; w09: 9). **Invariati.**

## 4. Capienza e realizzabilità (misura sul motore reale)
Strumento: `node tools/quiz_q5_capienza.js` → `docs/quiz5/capienza_prove.tsv`. Stessa strada della partita (`startBoss` → costruzione atto → `trialSubmit` → `trialAdvance`), Q3 installato, 40 semi, varianti 0–2, spoiler `moderato`, `libero`, `visti` senza titoli visti, `visti` con tutti i titoli visti; modalità normale, Leggenda, senza tempo.
- **~~315 su 324~~ CORREZIONE (Q5, 08/12):** la misura iniziale contava un atto come «costruito» anche quando `trialCur` restituiva l'atto precedente (costruzione dell'atto successivo fallita). Dati corretti con il controllo `c.act === a`: **306 su 324** combinazioni (324 − 18); i 27 atti sono realizzabili in `moderato`, `libero` e `visti` con titoli segnati.
- **Eccezioni (correzione):** con «già visti» **e nessun titolo visto** falliscono l'**Ultimatum** (`startBoss` = `null`) **e il Giudizio**, il cui atto 2 contiene un Ultimatum scalato 0,4: il Giudizio partiva ma restava **bloccato all'atto 1** (`trialAdvance` annulla l'avanzamento). Difetto preesistente scoperto in Q5; ora entrambe sono dichiarate non avviabili PRIMA dell'avvio (D-Q5-3), senza deroga automatica.
- Il numero di contenuti distinti su 40 semi è sempre 40 (i semi cambiano la scelta), **ma non misura la profondità del pool**: la profondità è il vero limite.

| Prova | Profondità reale | Giudizio |
|---|---|---|
| Cronologia | 94 titoli mcu | adeguata |
| Memoria | 179 fatti fumetti, 28 valori distinti su «debutto-anno» e 26 su «creatori» | adeguata |
| Collegamenti | **7 centri** (spider) | **debole**: gli stessi centri tornano nelle repliche e tra atti |
| Cerebro | **29 profili, 12–13 per partita (≈41–45 %)** | **debole**: ripetizione rapida tra partite |
| Ultimatum | pool esteso (Q2/Q3, migliaia di istanze) | solida |
| Continuity | 12 universi con ≥2 titoli | accettabile |
| Paradosso | 14 titoli+14 fatti candidati per atto da 103+11 | adeguata |
| Identità | 46 voci / 27 serie-anno distinti | accettabile (varietà modesta nelle repliche) |

**Non si garantisce l'assenza di ripetizioni tra partite** (come D-Q4: pool piccoli); si garantisce l'assenza di ripetizioni **dentro la stessa partita** per Cerebro e, con Q5, per Collegamenti.

## 5. Punteggi, medaglie, progressione (regole da MANTENERE, nessun cambiamento)
- Punteggio di atto 0–100 per prova (§3); **totale = media arrotondata dei tre atti**; **superamento ≥ 70**.
- Medaglie: bronzo 70 · argento 85 · oro 95; in Leggenda l'oro = «Medaglia del Multiverso». `rec.medal` = migliore mai ottenuta.
- Ricompensa `boss-*` al primo superamento normale; Leggenda sbloccata al primo superamento; ricompensa `legend-*` con **Leggenda ≥ 85**. Record separati per Normale/Leggenda × Cronometrato/Libero.
- Nessun XP, nessuna nuova medaglia, nessuna penalità. Prove escluse dalla Missione Quiz (D4).
- **Osservazione da conoscere (non è un difetto introdotto)**: oggi `legendDefeated=true` scatta con Leggenda ≥ 70, mentre la ricompensa e il requisito Q0 («Leggenda da 85») parlano di 85. I campi esistenti restano com'è; la questione riguarda solo la definizione del marcatore (D-Q5-2).

## 6. Compatibilità
| Sistema | Esito del progetto |
|---|---|
| Campagna 90 | invariata: stessi cancelli (stelle legacy), 90 livelli, `cp:` intatti |
| Q3 | invariato; le Prove restano fuori da formati/tipologie dei livelli; si riusano `spoilOkLegacy`/`spoilOkQ`, `capacity`/`LAST_CAP` |
| Catalogo Q2 | nessuna modifica (`q2_freeze_test`); si **legge** soltanto (profili) |
| D8 | stessa uniformità di Q3F; nessuna deroga automatica |
| Missioni/Evolution | nessuna modifica: `missioni2/core.js` e `segnali.js` non cambiano; le Prove non generano segnali (D4); Evolution/Tessera non leggono `bosses` |
| Tessera/Friends/XP | nessuna nuova fonte di XP; schema `campaign.bosses` invariato |
| Ruota, Arcade, Atlas, Miss Minutes | non toccati |

## 7. Piano tecnico (un solo macro-intervento, dopo l'approvazione del piano)
1. **Registro `pv:<bossId>:<pass|gold|legend>`** nel registro permanente v2 (`award`, idempotente, valore `{ts, rt:1?, l, u}` con flag Leggenda/senza tempo): scrittura al primo evento; **`pvSync` retroattivo** da `campaign.bosses` e `ST.unlocked` (pass da `defeated`, gold da `medal` oro/multiverso, legend da `legend-*` reclamata), **senza XP, PC, ricompense né doppi conteggi** (stesso schema del `cp:` di Q4).
2. **Riconciliazione dei marcatori** (criticità ereditata n.1, vedi §8): funzione unica `reconcileMarkers()` che riscrive i marcatori mancanti `cp:`/`pv:` a ogni avvio e dopo ripristino/errore di scrittura; mai cancella; test su ripristino, errore di scrittura simulato, `v≠1`, profilo corrotto.
3. **Capienza delle Prove** (`trialCapacity(bossId, opts)`): prova a costruire i 3 atti con le impostazioni correnti (stessa strada reale), restituisce motivi dichiarati (`caricamento`, `filtri-non-caricati`, `capienza`, `nessun-titolo-visto`); la UI mostra il messaggio al posto di «Impossibile avviare la Prova.»; **nessuna deroga automatica agli spoiler**; nessun cambiamento ai cancelli.
4. **Cerebro**: pool = profili legacy + **profili Q2 a 5 indizi (344)**, filtrati per categoria del boss (X-Men: 14 legacy + 40 Q2 = 54), distrattori = le 4 opzioni già presenti nel dato (nessun contenuto nuovo); pesi e punteggio invariati; Giudizio atto 2 usa lo stesso pool con la sua categoria. Ripiego su pool misto solo se la categoria non basta, come gli altri costruttori.
5. **Collegamenti**: centri non ripetuti tra atti della stessa partita (come `usedProfiles`); nessun nuovo centro inventato.
6. **Ultimatum/Giudizio**: solo il messaggio di capienza (punto 3); regole di punteggio e tempi invariati.
7. **Test**: `tests/q5_core_test.js` (vedi §10), `tests/q5_ui_test.py`; riuso di `tools/quiz_q5_capienza.js` come test di realizzabilità.
8. **Documentazione**: report Q5 breve, roadmap/CLAUDE.md, verifiche Apple in `QUIZ_MARVEL_2_0_VERIFICHE_IN_SOSPESO.md` (§C).
Tocchi al motore: aggiunte localizzate in `quiz/index.html` (+ eventualmente una riga in `quiz2/engine2.js`); **`quiz2/core.js` e `missioni2/core.js` non modificati**; nessuna modifica a Ruota, Q2, grafica approvata. Build prevista `20261208-…-q5`, un solo ZIP Netlify con il Packaging System.

## 8. Criticità ereditate (registrate, non riaperte)
| # | Criticità | Stato | Dove si risolve |
|---|---|---|---|
| 1 | **Recupero dei marcatori `cp:`** dopo errori di scrittura o ripristini | **aperta, da risolvere prima di Q6** | punto 2 del piano (riconciliazione comune `cp:`/`pv:`), se approvato (D-Q5-5); altrimenti passo dedicato prima di Q6 |
| 2 | `m2_ui_test.py` #13 «capitolo I vivo: +30 XP» e #15 «nessun doppio credito 35»: falliscono uguali sulla build `q3f` | **causa NON accertata** (ipotesi: dipendenza dalla data) | manutenzione; registrata in `tests/KNOWN_FAILS.json`; M2 congelata |
| 3 | `m1_veterani_test.py` #9 intermittente (anche sulla baseline) | aperta, non bloccante | manutenzione |
| 4 | **Cinque avvisi crawl** del packaging (`index.html`, `quiz2/core.js`, `engine2.js`, `formats.js`, `spoiler.js` → FAILED), identici nel repository | preesistenti, non bloccanti | verificare in manutenzione se sono limiti dello strumento di crawl o riferimenti reali |
| 5 | Verifiche **Safari/iPhone/iPad reali** (Q3 §A, Q4 §B, nuove Q5 §C) | **da eseguire dall'utente**, mai dichiarate fatte | collaudo |
| 6 | Manutenzione incrementale Q2 (M1–M5, A1–A5) e Q3 (R1–R4) | aperta, nessuna riapertura delle fasi | `docs/QUIZ_Q2_MANUTENZIONE_INCREMENTALE.md` |

## 9. Decisioni realmente mancanti (con raccomandazione)
**D-Q5-1 — Cerebro: profili Q2 e categoria.** Oggi 29 profili mescolati, categoria ignorata. *Raccomandata:* profili Q2 a 5 indizi (344) + legacy, **filtrati per la categoria del boss** (X-Men 54; ripiego misto), distrattori dal dato. Alternativa: lasciare i 29 profili (ripetizione rapida, nessun rischio). Il cambio di categoria è un riallineamento al requisito tematico («Protocollo Cerebro» = X-Men), non una nuova meccanica.

**D-Q5-2 — Definizione dei marcatori `pv:*` (nessun PC in Q5).** (a) *pass* = primo superamento normale (`defeated`); (b) *gold* = primo totale ≥ 95 in **qualsiasi** modalità (normale/Leggenda, cronometrato/libero), con i flag registrati così Q6 potrà decidere; (c) *legend* = prima vittoria Leggenda **≥ 85** (coerente con «Leggenda da 85» e con la ricompensa), **non** ≥ 70. *Raccomandata:* come indicato, retroattivo dove i dati lo permettono (timestamp 0 se ignoto); nessun PC/XP/ricompensa in Q5. Da confermare in particolare (b) e (c).

**D-Q5-3 — Capienza e spoiler.** *Raccomandata:* stessa regola di D-Q4-2: la Prova non parte se la capienza è insufficiente (messaggio con il motivo; es. «già visti» senza titoli segnati); nessuna deroga automatica; i cancelli (stelle) non cambiano.

**D-Q5-4 — Spoiler dei profili Q2.** I 557 profili Q2 **non hanno il campo `spoil`**. *Raccomandata:* ammessi in `moderato` e `libero`, **esclusi in «già visti»** (prudenza D8: nessun collegamento certo ai titoli visti); in «già visti» Cerebro usa solo i 29 legacy (`spoil` 0). Alternativa: escluderli ovunque finché non esistono i collegamenti (Cerebro resterebbe a 14 X-Men legacy / 29 totali).

**D-Q5-5 — Riconciliazione dei marcatori dentro Q5.** *Raccomandata:* includere `reconcileMarkers()` per `cp:` e `pv:` nel macro-intervento (stesso codice, stessa collaudabilità), così la criticità n.1 è chiusa prima di Q6. Alternativa: passo dedicato separato prima di Q6.

Non servono decisioni su: soglie, medaglie, punteggi, nomi, grafica, XP, ricompense nominali (restano invariati o fuori ambito).

## 10. Criteri di accettazione
- **A1** I 9 boss, i 27 atti, soglia 70, medaglie 70/85/95, ricompense e record esistenti sono **identici** alla build `q4` (hash per ID e per regola) su profili sintetici (vuoto, medio, pieno, corrotto, `v≠1`).
- **A2** Ogni atto di ogni boss si costruisce (40 semi × normale/Leggenda/senza tempo) con `moderato`, `libero` e «già visti» con titoli segnati; con «già visti» e nessun titolo, l'Ultimatum **non parte** con motivo dichiarato; nessuna deroga automatica.
- **A3** *(riformulato dopo l'audit del 08/12; verificabile)* **Cerebro**: pool della categoria del boss = legacy + profili Q2 validati (numero reale misurato, non una soglia fissa), nessun profilo né nome ripetuto nella stessa partita, categoria del boss privilegiata (gli altri solo se non bastano). **Collegamenti**: il pool tematico ha 6 centri e servono 9 round → la non-ripetizione assoluta è impossibile; criterio: (a) nessun centro ripetuto nello stesso atto, (b) nessuna ripetizione consecutiva, (c) una ripetizione avviene SOLO quando nessun centro tematico utilizzabile per quell'atto è ancora inutilizzato (verificato con `linkViability`), solo dati esistenti. Punteggi e pesi invariati (test su risposte sintetiche note).
- **A4** Spoiler D8 uniforme in tutte le Prove e nel Giudizio (profili Q2 esclusi in «già visti» se D-Q5-4).
- **A5** `pv:*` idempotenti: nessun doppio marcatore dopo ricarica/ripristino/sync; retroattività corretta; **0 XP, 0 PC, 0 nuove ricompense, 0 segnali Missioni**.
- **A6** Ripristini/errori di scrittura simulati: `reconcileMarkers()` ricostruisce `cp:` e `pv:` senza duplicare né cancellare.
- **A7** Partita in corso salvata prima dell'aggiornamento: riprende dallo stesso atto con i contenuti già costruiti.
- **A8** Regressioni mirate: `q2_freeze_test`, `q1_core`, `q11_core`, `q3_core`/`q3_ui`/`q3_offline`, `q4_core`/`q4_ui`, `missioni2` sui segnali Quiz (`m1_*` pertinenti); `quiz2/core.js`, `missioni2/core.js`, Ruota, catalogo Q2: **hash invariati**.
- **A9** Packaging Netlify con verifiche sull'estratto; peso e avvisi riportati (i 5 crawl preesistenti dichiarati).
- **A10** Verifiche Apple reali **elencate come da eseguire** (mai dichiarate fatte); nessun «completata» senza approvazione.

Durata/giocabilità: nessuna stima nuova (le Prove non cambiano); tempi misurati solo dopo il collaudo reale.

## 11. Residui dichiarati
Profondità debole di Collegamenti (7 centri) anche dopo Q5 (nessun centro inventato); ripetizioni tra partite non eliminabili con i dati attuali; i profili Q2 sono «indicata» (non verificati); Safari/iPad non verificati; «Agente sul Campo» da rivedere nella macro-fase Arcade; trofei e PC → Q6.


## 12. Decisioni confermate dall'utente (08/12) e stato di implementazione
D-Q5-1…D-Q5-5 confermate secondo le raccomandazioni; implementazione in TEST nella build `20261208-2000-q5` (v. `docs/QUIZ_MARVEL_2_0_Q5_REPORT.md`). Pool reale X-Men: 14 legacy + 39 Q2 validati = **53** (il «54» del piano contava 40 Q2 prima della validazione dei distrattori e della deduplica dei nomi).
