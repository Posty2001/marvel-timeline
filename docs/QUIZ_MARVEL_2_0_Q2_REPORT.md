# Quiz Marvel 2.0 — Q2 «Database Expansion Quiz» · Report (build `20261204-1800-q2b`)

**Stato: IN TEST, NON approvata, NON completata. Obiettivi quantitativi NON raggiunti e NON ridimensionati.** Q3 non avviata (motore Quiz, `quiz2/core.js`, Arcade non toccati).

## Conteggi (da `data/quiz/q2/conteggi.json`)
| Voce | Obiettivo | Attuale |
|---|---|---|
| Domande editoriali attive | 3.100+ | **726** (MCU 482, SPI 75, XMN 65, SER 50, ALT 23, FUM 18, ANI 13) |
| Concetti distinti | 5.000+ | 726 (un concetto per domanda; nessun doppio conteggio) |
| Fatti verificati | 10.000+ | 212 relazioni Atlas verificate (registro) + 4 fatti verificati dal pilota web |
| Profili a indizi | 500+ | 31 |
| ID emessi / ritirati | — | 842 / 116 (registro append-only, nessun ID cancellato; i ritirati hanno motivo) |

Distribuzione per universo vs obiettivo: MCU 482/1.200, Spider-Man 75/500, X-Men 65/500, serie 50/350, altri adattamenti 23/300, animazione 13/150, fumetti 18/100. Scostamenti dichiarati, nessuna forzatura.

## Revisione delle 699 domande iniziali
Controllate ambiguità, accuratezza, continuità, qualità delle alternative, spiegazioni. Ritirate (con motivo) le non difendibili (ambigue, soggettive, risposta nel testo, relazioni generate duplicate/reciproche); riscritte le alternative sproporzionate (difetto sistematico «la risposta più lunga è corretta»). Residuo lint: 10 segnalazioni, in gran parte risposte brevi legittime (nomi/citazioni) → in revisione editoriale.

## Anti-ripetizione A–E (`tools/quiz_q2_similarita.py`)
A duplicati testuali: **0** · B semantici bloccanti: **0**, dubbi 46 (in revisione) · C concettuali: 2 · E domande inverse: 0 · D concentrazione: risposte ripetute max 4 (Fantastic Four, Nick Fury); opere più dense IM1 35, TH 31, AV1 27. Le domande distinte sullo stesso personaggio non sono state eliminate.

## Difficoltà e temi
Difficoltà 30/40/25/5 (217/295/179/35) raggiunta per **assegnazione euristica** (popolarità opera, spoiler, tipo): da calibrare con dati di gioco reali. Distribuzione tematica non ancora sul 35/25/20/10/5/5 approvato (lo squilibrio è visibile in `copertura.json`).

## Copertura per opera (13 dimensioni)
`docs/quiz2/COPERTURA_Q2.md`: **104/104 opere con almeno una dimensione scoperta**; 40 opere con meno di 5 domande. Aggiunta una ondata mirata (WBN, EC, BA1, CF1, SPX, AN4: prima a zero) con alternative parallele. Ancora senza domande: WI2.

## Verifica e fonti
- Stati: **indicata 667** (non verificata in modo indipendente), **verificata 56** (52 da relazioni Atlas con URL + 4 dal pilota), catalogo 3. Nessuna promozione senza evidenza.
- **Pilota WebSearch (04/12):** 4 domande confermate da ≥2 fonti indipendenti concordi (T.A.H.I.T.I., collider di Kingpin, Visione e Mjolnir, Hive/Ward); URL presi dai risultati.
- **Accessibilità fonti:** shell senza Wikipedia/Wikidata (proxy 403); WebFetch solo su URL provenienti da WebSearch o dall'utente; WebSearch fornisce estratti reali ma lenti (≈1 verifica per ricerca). **Per verificare le ~667 restanti servono:** fetch consentito su Wikipedia/Wikidata/MCU Wiki, oppure un dump offline degli articoli, oppure ricerche in lotto.
- Domande editoriali (curate) distinte dalle istanze generate (`src_gen/`, 53 + 3).

## Regole di selezione Q3 (solo simulazione, `tools/quiz_q3_selezione_sim.py`)
200 partite × 10: casuale vs a regole → ripetizioni tra partite consecutive 22→0, temi consecutivi uguali 581→59, risposte uguali 1→0, max per opera 1,64→1,49. Eccezioni: pool insufficiente (regole rilassate), categorie specialistiche (pool SPI 72), modalità di apprendimento (ripetizione intenzionale).

## Cosa serve per proseguire
Capacità editoriale: ~2.370 domande, ~470 profili ancora da scrivere/verificare. Con la verifica web a una domanda per ricerca, serve un accesso a fonti in lotto (vedi sopra) o l'autorizzazione a procedere con «indicata» dichiarata.

Test: `python3 tests/q2_test.py` (0 FAIL).
