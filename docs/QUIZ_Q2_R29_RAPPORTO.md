# Quiz Marvel 2.0 — Q2 · R29 «Avvio espansione effettiva» (07/12/2026)

**Stato: IN TEST. Q2 NON completata, Q3 NON avviata, nessun deploy.** Checkpoint di partenza: `0e3b952`. Motore Quiz, Ruota, Arena, aree congelate: invariati.

## Attività 1–5 (qualità)
1. **Coppie dubbie (2)**: `bw-yelena` ritirata (ridondante/inversa rispetto a `q2g-famig-natasha-romanoff-vedova--85c2d`); coppia T'Challa madre/partner accettata come distinta (`similarita_ok.tsv`).
2. **Tre promozioni a «documentata»** (R28): riverificate sul passo letterale; confermate (fonte singola secondaria = mai «verificata»).
3. **Blade (29 deboli + 1 parziale)**: letti i passi sul testo integrale (12 evidenze R29 in `evidenze_w3q.tsv`); 2 domande retrocesse a «indicata» (`c9-bl-ii-origine-reaper`, `w3e-bl-tr-drake-progetto`); giudizi in `r29_blade_giudizi.tsv` (`tools/quiz_r29_blade.py`).
4. **Coda P2/P3 (91)**: giudizio per ciascuna in `r29/r29_p2p3_giudizi.tsv` (19 documentabili, 12 parziali, 60 senza passo trovato → stato invariato).
5. **Candidati (10 lessicali + 118 parziali)**: triage deterministico in `r29/r29_candidati_giudizi.tsv` (`tools/quiz_r29_candidati.py`): 113 con soggetto e oggetto presenti nel passo (candidati a domande future, lettura umana necessaria), 15 incompleti scartati. **Nessuna promozione, nessuna importazione.**

## Attività 6 — primo lotto di espansione (194 importate, 190 attive dopo 4 ritiri per duplicato semantico)
| Gruppo | Obiettivo | Prodotte | Scarto |
|---|---|---|---|
| Fumetti | 50 | 46 | −4 |
| Serie TV (Disney+) | 50 | 50 | 0 |
| Spider-Man | 25 | 26 | +1 |
| X-Men | 25 | 23 | −2 |
| Animazione | 20 | 20 | 0 |
| Altre produzioni | 20 | 14 | −6 |
| MCU | 10 | 11 | +1 |
| **Totale** | **200** | **190** | **−10** |

Deficit registrati e non colmati artificialmente: **Altre produzioni** (−6: le pagine acquisite di HU/GR/DDF/FF/AX offrono pochi fatti non già coperti), **Fumetti** (−4: solo 17 pagine Wikipedia acquisite, nessuna nuova fonte), **X-Men** (−2). Le 14 opere con meno di 5 domande sono tutte ora ≥5 (`quiz_q2_copertura.py`).
Ogni domanda ha: chiave, opera, universo/continuità, difficoltà (euristica 1–3: 17/92/85), risposta, 3 alternative, spiegazione, **passo letterale verificato per corrispondenza esatta** sul testo integrale della pagina e **permalink (titolo + oldid)**. Stato di tutte: **«documentata»** (fonte singola secondaria Wikipedia CC BY-SA); nessuna «verificata». Rimosse 9 domande duplicate prima dell'import (validatore: concetto già coperto) e, dopo il controllo di similarità B, ritirate 4 nuove (`r29-hu-harper`, `r29-ddf-typhoid`, `r29-cf1-kirby-simon`, `r29-dph-dbari`: stesso fatto di domande già presenti); altre 5 coppie giudicate distinte (`similarita_ok.tsv`).

## Metriche ricalcolate (protocollo originale, `quiz_q2_concetti.py`)
| | Prima | Dopo |
|---|---|---|
| Domande attive | 3.371 | **3.559** |
| Stato: documentata / indicata / verificata / catalogo | 2.867 / 389 / 67 / 3 | **3.053 / 390 / 67 / 3** |
| Concetti da domande distinti | — | 3.513 |
| Profili (nomi distinti) | 542 | 542 |
| **Concetti giocabili distinti** | 3.672 | **3.854** (+182; obiettivo 5.000+ NON raggiunto) |
| **Fatti verificati** (≥2 fonti indipendenti o primaria) | 0 | **0 / 10.000+** |

Obiettivo domande 3.100+: superato in numero, ma resta **non** completato (la qualità di 390 «indicata» non è ancora verificata e i fatti verificati sono 0). Nessun obiettivo ridimensionato.

## Archivio fonti e registro
- Registro domande prodotte: `data/quiz/q2/r29/r29_registro_domande.tsv` (194 righe; 4 poi ritirate, vedi `revisioni.tsv`).
- Archivio nuove fonti: `data/quiz/q2/r29/r29_fonti_archivio.tsv` — **65 pagine Wikipedia** già acquisite in `quiz-raw` (permalink con oldid, tipo secondaria, nessuna indipendenza dichiarata: fonte singola). **Nessuna nuova acquisizione esterna in R29**; Marvel.com, Marvel Database, MCU Wiki, GCD, IMDb/TMDB non interrogati (nessuna copia di testo; Marvel.com/Disney/Sony primarie da acquisire in un lotto autorizzato).
- Strumenti: `tools/quiz_r29_lotto.py` (import idempotente con controllo del passo), `quiz_r29_blade.py`, `quiz_r29_giudizi.py`, `quiz_r29_candidati.py`, `quiz_r29_dump.py`; lotti in `data/quiz/q2/r29/lotto1_*.txt`.

## Residui e prossimi passi
- Fatti verificati = 0: servono seconde fonti indipendenti (Marvel.com, Marvel Database, MCU Wiki, albi originali) → richiede acquisizione autorizzata.
- Fumetti ancora 63 domande (obiettivo 350): serve acquisire pagine/ID nuovi (autorizzazione esplicita, vincolo di R28).
- 113 candidati pipeline pronti per un secondo lotto dopo lettura.
- Budget: 0 €. Nessun servizio a pagamento.
