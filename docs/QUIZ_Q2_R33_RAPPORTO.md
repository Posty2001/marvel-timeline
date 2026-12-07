# Quiz Marvel 2.0 — Q2 · R33 — Espansione mirata delle lacune

**Stato: IN TEST. Q2 NON completata. Q3 NON avviata. Nessun deploy.** Branch `test/tva-archives`; motore Quiz, Ruota, Arena e aree congelate non toccati. Obiettivi storici invariati e non ridimensionati.

## 1. Sei mancati riscontri documentali (registro dei 100 fatti)
- Tutti i 100 passaggi della prima fonte risultano ora presenti letteralmente nel testo integrale acquisito (`riscontro_letterale = si`, `r31/r31_fatti_candidati.tsv`, strumento `tools/quiz_r31_certificati.py`).
- Cause individuate (corrette nello strumento): virgolette iniziali nel passaggio (`pulisci`) e passaggi di infobox Marvel Database, presenti nel testo grezzo come «Chiave: valore» e nel wikitext come «| Chiave = valore» (`wikitext`). Incluso `r30-fumetti-hom1-coipel`.
- Dichiarazione onesta: per cinque dei sei casi non so dire con certezza quale delle due cause fosse in gioco; l'esito verificabile è il riscontro letterale 100/100, non la ricostruzione della causa.
- Questo NON promuove nulla a «verificata»: wiki secondarie non indipendenti.

## 2. Difficoltà e qualità
- `r31/difficolta_audit.tsv` aggiornato al catalogo di 4.069 domande (scala motore 1–4): 1 = 630 (15,5%), 2 = 1.801 (44,3%), 3 = 1.531 (37,6%), 4 = 107 (2,6%). Euristica, non misurata sui giocatori.
- Le due segnalazioni di qualità residue e quelle dei nuovi lotti sono corrette con operazioni append-only in `revisioni.tsv`; resta solo `risposta_piu_lunga` (64, non bloccante).

## 3. Nuovo lotto di lore (obiettivo 250): +191 nette, 207 righe r33 nei lotti
Tutte «documentata» (fonte singola secondaria, passo letterale inglese + permalink). Nessuna quota forzata.

| Gruppo | Obiettivo | Ottenute (righe r33) | Scarto |
|---|---|---|---|
| Fumetti | 80 | 43 | −37 |
| Serie TV | 70 | 73 | +3 |
| Spider-Man | 40 | 38 | −2 |
| X-Men | 20 | 24 | +4 |
| Animazione | 20 | 22 | +2 |
| Altre produzioni | 10 | 7 | −3 |
| MCU | 10 | 0 | −10 |

Totale righe 207 contro 191 domande nette attive: la differenza (16) è dovuta a ritiri/esclusioni registrati nelle revisioni; il dettaglio per chiave è in `r30/r30_registro_domande.tsv` (non l'ho riconciliato riga per riga in questo ciclo: da verificare nell'audit). Il totale dei gruppi non coincide con la tabella dell'obiettivo (alcuni codici opera ricadono in più gruppi).
- MCU: 0/10 perché le fonti già acquisite non offrivano passaggi nuovi non coperti; non forzato.
- Fumetti: collo di bottiglia le fonti (marvel.com e comics.org = 403, nessuna fonte primaria; non aggirato).
- Acquisizione prioritaria serie TV e Spider-Man via Actions (`quiz-r30`, +25 titoli in `r30_titoli.tsv`). Anomalie di risoluzione pagina (Iron Legion, Edward Brock Earth-21619): segnalate, NON usate per domande.
- Cast/regia di massa: sospesi come richiesto.

## 4. Catalogo e concetti (ricalcolati dal catalogo effettivo)
- Domande attive: **4.069** (era 3.878). Per tipologia: film 2.914, animazione 256, fumetto 177, serie TV 676, trasversale 46.
- Stato: documentata 3.643, indicata 350, verificata 73, catalogo 3 (conteggio sul catalogo attivo; `quiz_q2_concetti.py` dà 3.600/343/67/3 perché conta concetti distinti, non domande).
- Concetti da domande distinti 4.013; profili 542 nomi distinti (557 record, 15 duplicati documentati); **concetti giocabili distinti 4.339** (obiettivo 5.000+, non raggiunto).
- Similarità: A 0, B bloccanti 0, B dubbi 109 (+37 coppie da revisionare, tutte nella stessa opera), C 29, E 6.
- Fatti: documentati e verificati restano separati; fatti «verificati» 0/10.000+ come definizione invariata.

## 5. Le 350 «indicata»
Documentazione proseguita: nessuna nuova promozione in questo ciclo (14 candidati, nessuno supportato da un passo letterale sufficiente). Nessuna «verificata» promossa: servono due fonti indipendenti o una primaria inequivocabile, e le fonti primarie non sono raggiungibili.

## 6. Strumenti e archivio
`tools/quiz_r31_certificati.py`, `quiz_r30_lotto.py` (esclusione `r33-`), `quiz_r31_difficolta.py`, `quiz_q2_concetti.py`, `quiz_r31_metriche.py`; lotti `data/quiz/q2/r30/lotto4_*.txt`, `lotto5_*.txt`. Archivio per l'audit: `R33_ARCHIVIO_REVISIONE.zip`.

**Q2 non completata. Q3 non avviata. Nessun deploy.**
