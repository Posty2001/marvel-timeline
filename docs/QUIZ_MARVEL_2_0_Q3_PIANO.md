# Quiz Marvel 2.0 · Q3 «Modalità e formati» — Piano di implementazione cumulativo

**Stato (07/12/2026, aggiornato): Q2 e piano APPROVATI dall'utente (ID `rapida`/`ascesa` e decisioni §8 confermati); Q3 IMPLEMENTATA in TEST (build `20261207-2359-q3`), in attesa di collaudo e approvazione. Rapporto: `docs/QUIZ_MARVEL_2_0_Q3_RAPPORTO.md`.** Un unico ciclo di implementazione con pacchetti di lavoro interni (non revisioni intermedie): una sola consegna TEST, un solo collaudo. Vincoli: solo `test/tva-archives`, produzione congelata, 0 € (max 1 €/mese), Arcade, Arena 2.0 e Squadre Marvel esclusi, nessun nuovo XP (R03), tutte le decisioni precedenti valide.

## 1. Requisiti recuperati (fonte: `docs/QUIZ_MARVEL_2_0_Q0_PROGETTO.md`, CLAUDE.md, roadmap)
| Rif. | Requisito per Q3 | Fonte | Stato |
|---|---|---|---|
| R13 | Modalità: Partita rapida 5/10/20/30; Allenamento 2.0 (ripetizione spaziata); Ascesa 20; Ruota 2.0; Sopravvivenza 3 vite; Duelli CPU 4 livelli; Giornaliera 5 deterministica senza penalità; Campagna e Prove Supreme esistenti preservate | Q0 §3, §12 | approvato (nuove: Rapida, Ascesa, Sopravvivenza) |
| D4 | Idonee alla Missione Quiz: Rapida ≥10, Allenamento ordinario, Ascesa, Ruota, Duelli, Campagna. Escluse: Sopravvivenza, ripasso errori, Giornaliera, Prove Supreme, partite <10. Soglia 80 %, partita completata, conteggio univoco; nessuna nuova fonte di XP; id «rapida»/«ascesa» già riservati nella whitelist (`missioni2/segnali.js`) | Q0 §0.1 | approvata; **id da confermare in Q3** |
| D8 | Integrazione in SOLA LETTURA con Timeline ed Episodes: «contenuti già visti» · «spoiler moderati» · «nessuna restrizione»; prudenza con domande senza collegamento certo e pool insufficienti; fumetti con controllo dedicato fino alla Comics Library | Q0 §0.1 | approvata; **comportamento esatto da approvare** (§5) |
| D9 | 12 formati: scelta multipla, vero/falso, ordinamento, indizi, associazione, risposte multiple corrette, intruso, citazioni, identificazione universo, personaggio e artefatto, varianti, ricostruzione eventi; distinguere meccaniche da tipologie tematiche | Q0 §0.1, §4.1 | approvata; **classificazione e formati di Q3 da confermare** |
| D11/R05/R20 | Ruota del Multiverso attuale = riferimento estetico DEFINITIVO: grafica, colori, simboli, animazioni, suoni e meccaniche invariati; esito deciso PRIMA (`E.spin`/`g.wheel`), `wheelProg`, `sectorAt`, 5,2 s, eventi 18 % ×2 e 10 % 50/50, reduced-motion; solo ritocchi marginali preventivamente approvati | Q0 modifica D11 | approvata (nessun restyling) |
| D1-rev | Q3 prepara i metadati dei profili indizi: Cinema e serie, Marvel completo, Solo fumetti, Selezione personalizzata (nessuna modalità extra) | Q0 D1-rev | metadati `pf` già nel catalogo Q2 |
| R19 | Maestria per categoria e registro errori con ripetizione spaziata locale (Q3/Q6) | Q0 §3 | motore in Q3; carriera/PC in Q6 |
| R01/R02/R04/R22/R24 | Nessuna perdita di progressi; Missione Quiz invariata; duelli Friends byte-per-byte; offline a freddo; nessuna regressione sulle macro-fasi congelate | Q0 §3 | guardie |
| R30 | Ricompense permanenti protette (garantite in Q6) | utente 04/12 | non in Q3 |
| Fuori ambito Q3 | Campagna 90 (Q4), Prove Supreme 9×3 (Q5), Carriera/trofei/PC (Q6, D7 non implementabile prima), design/chiaro-scuro/iPad/hub (Q7), Friends (macro-fase dedicata), Comics Library | Q0 §12 | non toccare |

## 2. Punto di partenza (misurato)
- Catalogo Q2 congelato: 4.791 domande tutte `mc4` (scelta multipla, corretta = `opts[0]`, da mescolare a runtime), tema trama 69 %, `spoil` 0/1/2 (1.393 / 2.798 / 600), `pf` profili per tutte, N° timeline in `q2.N`, 557 profili indizi (5 indizi, 4 opzioni).
- Il motore (`quiz/index.html`, `TVAQuiz 0.3.0-3b-lab`) è intatto e non legge ancora `quiz2/data/q2`; pool attuale 216 curate + derivate. Persistenza Q1.1 (`quiz2/core.js`, congelata) pronta: archivio, registro permanente, `gid`.
- Vincolo dati: i formati diversi dalla scelta multipla non hanno contenuto nativo; in Q3 si ottengono solo da dati esistenti (nessuna espansione di Q2).

## 3. Architettura (additiva, strangler)
`quiz2/engine2.js` (selezione 2.0 sopra il pool; riusa `E.spin`/`wheelProg`/`sectorAt` senza copiarli) · `quiz2/pool.js` (indice leggero + shard lazy `quiz2/data/q2/*.json`, hash, nessun parse >1 MB all'avvio, merge con banca legacy per concetto senza doppio conteggio) · `quiz2/formats.js` (renderer/valutatori per meccanica) · `quiz2/spoiler.js` (D8, sola lettura di watched/Timeline/Episodes) · `quiz2/ui.js` + `quiz2.css` (selettore modalità/regole, **senza** restyling: componenti e palette del Quiz esistente) · attivazione per preferenza `tvaquiz-ui=v2` con `quiz/index.html` come fallback (una riga additiva di bootstrap). `quiz2/core.js` e `missioni2/core.js` NON modificati; whitelist D4 già presente. SW/allowlist/manifest precache per i nuovi file.

## 4. Pacchetti di lavoro interni (un solo ciclo, una sola consegna)
1. **Pool e selezione**: caricamento shard, filtri (categoria, difficoltà 1–4, profilo `pf`, spoiler), anti-ripetizione per concetto, mescolamento opzioni deterministico per seed, bilanciamento del Misto S30/P20/W15/V15/M15/X5 con correzione di Allenamento e di Animazione/Non MCU.
2. **Modalità**: Rapida 5/10/20/30 · Allenamento 2.0 (ripetizione spaziata locale sul registro errori, maestria per categoria come dati) · Ascesa 20 · Sopravvivenza 3 vite · Duelli CPU 4 livelli sul nuovo pool · Giornaliera 5 deterministica (stesso giorno → stesse domande, nessuna penalità) · Ruota 2.0 · Campagna/Prove Supreme invariate.
3. **Formati** (Q3 realizza quelli ricavabili dai dati esistenti, §5): vero/falso (derivato da domanda + corretta/distrattore), risposte multiple, intruso, indizi progressivi (profili), ordinamento/ricostruzione eventi (dalla Timeline numerata), associazione, identificazione universo/personaggio-artefatto/varianti/citazioni quando il tema (`q2.st`) lo consente.
4. **Spoiler D8** in sola lettura; avviso e fallback guidato se il pool scende sotto la soglia.
5. **Ruota 2.0**: nessuna modifica estetica/meccanica; solo alimentazione dal nuovo pool; test esito = settore sotto il puntatore.
6. **Persistenza e Missioni**: partite registrate con `gid` nel registro v2; D4 applicata; verifica che i contatori di `evq`/`evm`/Campagne M2 non variano su profili sintetici; backup/import/sync già coperti da Q1.
7. **Test e pacchetto**: unit Node (selezione, determinismo, spoiler, spaced repetition, valutatori), UI Playwright (tutte le modalità), duelli Friends byte-per-byte, regressioni mirate (T0, Missioni, Atlas, packaging, offline a freddo), ZIP via Release Packaging System.

## 5. Decisioni da approvare insieme al piano (proposte, non decise)
1. **D9 – classificazione e formati in Q3**: proposta §4.1 del Q0 (meccaniche: scelta multipla, V/F, ordinamento, associazione, risposte multiple, intruso, indizi; tipologie: citazioni, universo, personaggio/artefatto, varianti, ricostruzione eventi). Proposta di perimetro Q3: tutte le meccaniche; le tipologie solo dove i dati bastano (`st`: varianti-universi 181, citazioni-scene 47, poteri-armi-artefatti 361), le altre restano per manutenzione.
2. **D8 – comportamento**: «già visti» = escludere le domande senza collegamento certo con un titolo/episodio; avviso e fallback guidato se il pool <soglia (soglia proposta: 50 domande per modalità/filtro).
3. **Id modalità** `rapida`/`ascesa` (già riservati) e nome visibile.
4. **Preferenza spoiler predefinita** (proposta: «spoiler moderati»).
5. **Capienza/difficoltà**: la difficoltà resta euristica 1–4 (M3); nessuna ricalibrazione in Q3.

## 6. Criteri di uscita (collaudo unico)
Nessun progresso/stella/medaglia/titolo/sigillo/serie/duello perso (prima/dopo su profili sintetici: vuoto, medio, pieno, corrotto); Missione Quiz invariata (D4); ruota con esito = settore; duelli Friends invariati; modalità giocabili offline a freddo; pool e spoiler corretti; test mirati verdi; 0 nuove fonti di XP; Safari/iPad reali da collaudare dall'utente (non dichiarabili dall'emulazione). Approvazione esplicita richiesta prima di Q4.

## 7. Rischi
Nuove modalità contate dalle Missioni (D4) · duelli Friends (generatore legacy congelato) · pool con domande «indicata» (350) mostrate con etichetta onesta · formati senza dati sufficienti (non inventare contenuti) · peso dei dati (shard lazy, 4,3 MB totali) e quota localStorage (R29).

## 8. Specifica Q3 ricevuta (07/12) — IN ATTESA del via
Ricevuta la specifica «Quiz Marvel 2.0 · Q3» (rif. `a2baa8f`): un solo macro-intervento, avviabile **solo dopo l'approvazione esplicita di Q2 (app TEST) e del presente piano**. Decisioni in essa contenute, che sostituiscono le proposte del §5:
- **D8 spoiler**: tre livelli (già visti / moderato = predefinito / nessuna restrizione), sola lettura; «già visti» esclude le domande senza collegamento certo; controllo dedicato per i fumetti; la protezione non si disattiva mai da sola se il pool è insufficiente.
- **Capienza dinamica** (nessuna soglia universale di 50): minimo = domande sufficienti a completare la partita senza ripetizioni; il doppio del richiesto = soglia di varietà raccomandata, non blocco; Ascesa verifica per fascia di difficoltà; Sopravvivenza gestisce l'esaurimento; difficoltà 1–4.
- **Modalità**: Rapida 5/10/20/30, Allenamento 2.0 (ripetizione dilazionata), Ascesa 20, Ruota 2.0 (invariata, solo alimentazione), Sopravvivenza (3 vite), Duelli CPU (4 livelli), Giornaliera (deterministica, 5 domande, senza penalità); id `rapida`/`ascesa` da confermare; Campagna e Prove Supreme preservate.
- **Formati**: 7 meccaniche (scelta multipla, V/F, ordinamento con criterio esplicito [cronologia narrativa / ordine Timeline / uscita], associazione, risposte multiple, intruso, indizi progressivi) + 5 tipologie tematiche solo dove i dati bastano; formati non supportati disattivati con motivo dichiarato; nessun contenuto inventato.
- **Vincoli**: non modificare `quiz2/core.js` né `missioni2/core.js`; catalogo Q2 non alterato; D4/whitelist, soglia 80 %, conteggio unico, nessun nuovo XP; Friends e aree congelate protette; una build TEST con Release Packaging; un rapporto, un audit, un collaudo; no Q4–Q7, no deploy.
- Le cinque segnalazioni d'audit editoriale sono in `docs/QUIZ_Q2_MANUTENZIONE_INCREMENTALE.md` (A1–A5).
