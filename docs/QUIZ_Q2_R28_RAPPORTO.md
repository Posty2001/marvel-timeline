# Quiz Marvel 2.0 — Q2 R28 (06/12/2026) — IN TEST, NON approvata, NON completata

Checkpoint: commit `13c3563`. Nessun deploy, nessuna nuova fonte esterna, motore Quiz/Ruota/Arena/aree congelate invariati. Q3 NON avviata.

## 1. Blade (84 riferimenti)
`Blade_(disambiguation)` ripuntato a **Blade II** (oldid 1386661138) o **Blade: Trinity** (oldid 1388576276) dopo ricerca dei passi per chiave (`tools/quiz_r28_blade*.py`, `tools/quiz_r28_correzioni.py`, idempotente). Giudizi in `data/quiz/q2/r28/r28_blade_giudizi.tsv`: 53 concordanti, 29 deboli (corrispondenza minima, da rileggere), 1 parziale (`c9-bl-ii-origine-reaper`), 1 senza passo (`c9-bl-ii-nyssa-fine`, scesa a **indicata**). Stati altrimenti invariati; `fonti_rev.json` BL senza disambigua. La pagina del film del 1998 non è in quiz-raw: nessuna domanda ne dipende, resta fonte necessaria da concordare.
Giudizio di un solo lettore, lessicale: NON è una verifica indipendente.

## 2. Otto domande riassegnate in R27
Domanda e spiegazione riscritte con universo/continuità e film espliciti (op. `Q`/`EX` append-only in `revisioni.tsv`); risposta, ID e stato invariati. Famiglia = relazione di parentela, partner = legame sentimentale, antagonista = limitato al film/serie.

## 3. Metriche profili
557 = record nel catalogo; **542 = nomi distinti** (15 nomi in due record, es. Bruce Banner MCU/ALT, elenco in `r28/r28_profili_duplicati.tsv`; nessuna unificazione di identità). `concetti.json` ha ora `profili_catalogo`, `profili_nomi_distinti`, `profili_nome_duplicato`; `conteggi.json` ha `profili_nomi_distinti`. I concetti restano calcolati per nome (stima prudente).

## 4. Coda P2/P3 (138)
`tools/quiz_r28_p2p3.py` (nomi propri di domanda/risposta cercati nelle pagine dell'opera): 47 candidati forti, 19 parziali, 21 deboli, 51 senza candidato. I 47 forti letti uno per uno (`quiz_r28_giudizi.py`, `r28/r28_p2p3_giudizi.tsv`): **27 D, 6 P, 13 N, 1 A** (Fantastic Four 2005: il passo era di Rise of the Silver Surfer). Promosse a «documentata» solo le 3 D che erano «indicata» (`w3g-sx-hel-esther`, `w3g-sx-inh-origine-mcu`, `w3-spx-cw`); 0 «verificata». Restano da leggere 91 casi (parziali, deboli, senza candidato).

## 5. Pipeline candidati (655 / 532)
`tools/quiz_r28_candidati.py` → `r28/r28_candidati_pipeline.tsv`, `r28_candidati_riepilogo.json`. 1.192 righe: 655 da lettura-fonte, **532 sovrapposizioni = 421 priorità + 56 manuali + 55 lessicali**, 3 bozze R08 (staging), 2 evidenze insufficienti. Dei 655: 10 passi lessicali, 118 parziali, 527 senza passo (euristica stretta, non esito). Nessuna importazione; concetto «nuovo potenziale» finché non si legge la fonte; nessun doppio conteggio con le quote.

## 6. Piano R24 a lotti
`tools/quiz_r28_piano_r24.py` → `r28/r28_piano_lotti.tsv`, `r28_piano_opere.tsv`, `r28_piano_riepilogo.json`: L0 prerequisiti (20 opere <10 domande, 126 domande INCLUSE nelle quote), L1 SER 300, L2 SPI 250, L3 XMN 250, L4 MCU 180, L5 ALT 170, L6 ANI 100, L7 FUM 350 (**BLOCCATO: serve la tua approvazione per nuove fonti**) = 1.600. Deficit concetti ricalcolato: 5.000 − 3.672 = **1.328**. La resa in concetti nuovi non è assunta: si ricalcola dopo ogni lotto. 0 nuove domande/fatti prodotti.

## Test
`python3 tests/q2_test.py` 16/16 ok; lint 0; similarità A/B/C/E 0 (2 «dubbi» B non bloccanti, da rivedere); motore Quiz e `quiz2/core.js` invariati.

## Metriche
3.371 domande (MCU 1.233, SER 421, ALT 336, ANI 185, FUM 17, SPI 531, XMN 648) · documentata 2.897, indicata 398, verificata 73, catalogo 3 · giocabili distinti 3.672 · concetti da domande 3.326 · profili 557 (542 nomi) · fatti verificati 0/10.000 · obiettivi D1 NON raggiunti.

## Problemi residui
29 Blade deboli + 91 P2/P3 da leggere; 527 candidati senza passo; pagina Blade (1998) e fumetti senza fonte acquisita; opere con <5 domande (AAA 3, AN5 2, BA1 3, CF2 2, CF3 3, CF4 3, CF5 3, EC 4, HE 3, MK 3, MSM 2, SHL 1, SI 2, WI1 2); difficoltà euristica; revisione indipendente delle promozioni (un solo lettore).
