# Quiz Marvel 2.0 — Q2 · R30 (07/12/2026) — Espansione e certificazione documentale

**Stato: IN TEST. Q2 NON completata. Q3 NON avviata. Nessun deploy. Nessun «verificata» nuovo.** Punto di partenza: commit `041bc28` (fine R29).

## Fonti acquisite (0 €)
- Acquisizione via GitHub Actions (modalità `r30` di `tools/quiz_src_harvest.py`, branch dati `quiz-raw`): **164 pagine, 0 mancanti** (`data/quiz/q2/r30_titoli.tsv`): MCU Wiki (film/serie), Marvel Database (numeri storici e personaggi, per i Fumetti), Wikipedia (fumetti/eventi/adattamenti). Permalink con `oldid`.
- **Non accessibili**: marvel.com e comics.org (Grand Comics Database) rispondono HTTP 403 dalla sandbox; sonypictures.com raggiungibile ma non usato come fonte probatoria; TMDB/IMDb solo robots (nessun metadato nuovo). Nessuna fonte primaria è quindi stata acquisita.

## Risultati
| Attività | Esito |
|---|---|
| 1. Lettura dei 113 candidati R29 | `r30/r30_candidati_lettura.tsv`: **45 convertiti** in domande, 68 non convertiti (passo parziale che non sostiene la relazione alla lettera) |
| 2/3. Domande «indicata» senza sostegno | **21 promosse a «documentata»** con passo letterale + permalink (`promozioni_a/b.tsv`); 3 promozioni respinte da me (il passo non provava l'affermazione). Indicata: 358 → 343 (attive) |
| 4. Secondo lotto (obiettivo 300) | **213 nuove domande** (non 300): Fumetti 35 (obiettivo 100), Serie TV/MCU 124 (serie Disney+ contate in MCU; 60+15), Spider-Man 17 (40), X-Men 17 (40), Altre produzioni 14 (25), Animazione 2 (20), SER 2. Ogni domanda ha passo letterale in `r30/r30_registro_domande.tsv`. Quote non forzate |
| 5. Pilota di certificazione (100 fatti) | `r30/r30_fatti_certificati.tsv`: 100 fatti con ≥2 siti che riportano la risposta, **0 certificati «verificata»**: la seconda fonte è sempre una wiki secondaria non indipendente (richiesta dell'utente) e nessuna fonte primaria è accessibile. Definizione di «verificata» invariata |
| 6. Controlli | similarità: A 0, B bloccanti 0 (69 dubbi, 25 C, 1 E già censiti); qualità: 5 spiegazioni povere, 13 alternative sproporzionate (da rivedere); difficoltà 2:151, 3:61, 4:3 (euristica, sbilanciata verso 2) |

## Metriche effettive
- Domande attive **3.771** (R29: 3.559; +212 nette (3.771 verificati dal registro ID: 3.771 attivi)), concetti giocabili distinti **4.061**, profili 557 record / 542 nomi, fatti verificati **0/10.000+** (invariato).
- Stati: documentata 3.309, verificata 67, indicata 343, catalogo 3 (conteggio sulle domande attive).
- Obiettivi D1 (3.100+ domande; 5.000+ concetti; 10.000+ fatti; 500+ profili) **non ridimensionati**: domande raggiunte, concetti/fatti/profili no.

## Criticità residue
1. Nessuna fonte primaria: la verifica indipendente richiede accesso (marvel.com, GCD, albi) fuori dalla sandbox.
2. Le nuove domande di Fumetti e di cast/regia sono schede-credito: valide ma poco varie; da bilanciare con temi narrativi.
3. Difficoltà sbilanciata verso 2; copertura per dimensione ancora incompleta (102/103 opere con una dimensione vuota).
4. Animazione, X-Men, Spider-Man, Fumetti sotto quota; Serie TV non mappata come gruppo SER (conteggiata in MCU).
5. Revisione indipendente richiesta (ChatGPT) sull'archivio `docs/R30_ARCHIVIO_REVISIONE.zip`.

Strumenti: `tools/quiz_r30_lotto.py`, `quiz_r30_ricerca.py`, `quiz_r30_promuovi.py`, `quiz_r30_gen_cast.py`; dati `data/quiz/q2/r30/`.
