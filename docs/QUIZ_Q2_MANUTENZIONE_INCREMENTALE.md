# Quiz Marvel 2.0 · Q2 — Manutenzione incrementale (catalogo congelato)

**Catalogo Q2 CONGELATO in TEST (07/12/2026):** 4.791 domande · 5.031 concetti giocabili distinti · 557 profili (542 nomi distinti). Manifest con hash: `data/quiz/q2/final/congelamento.json`; guardia: `python3 tests/q2_freeze_test.py` e `python3 tools/quiz_q2_congela.py --verifica`. L'espansione generalizzata NON è riaperta. Il congelamento non è l'approvazione di Q2 (serve la tua approvazione nell'app TEST).

## Regole
- ID immutabili e append-only; riduzioni solo con `RITIRA` + motivo; nessuna promozione a «verificata» senza standard db9.
- Una modifica al catalogo = intervento di manutenzione: `quiz_q2_build.py --scrivi` → `quiz_q2_concetti.py --scrivi` → `quiz_q2_congela.py --scrivi "motivo"` (registra data e motivo nella `storia`). Mai sotto 4.791 / 5.031 / 557 senza decisione esplicita.
- Obiettivo permanente (non bloccante): **10.000+ fatti verificati**, via `tools/quiz_q2_cert_incrementale.py` (v. `docs/QUIZ_Q2_CERTIFICAZIONE_INCREMENTALE.md`).

## Cinque criticità editoriali non bloccanti (registro)
| # | Criticità | Stato | Azione di manutenzione |
|---|---|---|---|
| M1 | Fatti verificati 73 domande «verificata» vs obiettivo permanente 10.000+; fonti primarie 403, wiki secondarie | aperta, permanente | popolare `cert/seconde_fonti.tsv` solo con fonti realmente lette; mai promuovere con wiki+wiki |
| M2 | 350 domande «indicata» non verificate in modo indipendente | aperta | convertire a «documentata» con passo letterale quando la fonte è disponibile; altrimenti restano dichiarate «indicata» |
| M3 | Difficoltà 1–4 euristica (591/1.934/2.006/260), non misurata su risposte reali | aperta | ricalibrare con i dati di gioco reali dopo Q3 (`scena`/statistiche locali), senza forzare le quote |
| M4 | Margine sottile sui concetti distinti (5.031 vs 5.000, +31) | aperta | ogni ritiro/deduplicazione futura va compensata con nuovi concetti distinti documentati |
| M5 | Squilibri per opera/tema: tema «trama» ≈ 69 % (mix approvato 35/25/20/10/5/5), Fumetti 366 e MCU/serie con copertura relativa minore; formato unico `mc4` | aperta | riequilibrio incrementale (personaggi, poteri, varianti, citazioni, produzione) senza riaprire l'espansione generale; i formati non-scelta-multipla si ottengono in Q3 dai dati esistenti, non con nuovo contenuto |

Nota di coerenza dei conteggi (corretta il 07/12): `concetti.json` ora distingue `per_stato_concetti` (per concetto) e `per_stato_domande` (per domanda: 4.365 documentata · 350 indicata · 73 verificata · 3 catalogo); `conteggi.json` riporta `nota_conteggi` (il metro dei 5.000 è `giocabili_distinti`, non `concetti_unici`/`concetti_complessivi`).

## Cinque segnalazioni dell'audit indipendente (registrate 07/12; catalogo NON modificato)
Da trattare solo come manutenzione incrementale (RITIRA/OPZ/Q con motivo, poi `quiz_q2_congela.py --scrivi "motivo"`), MAI durante Q3. Le criticità generali M1–M5 restano.
| # | Tag | Domanda (sintesi) | Rilievo da verificare |
|---|---|---|---|
| A1 | `r33-fin-an2-manspider` | Mostro in cui si trasforma Spider-Man (1994) | formulazione/ambito della serie; spiegazione generica |
| A2 | `r33-fin-an1-abscissa-d` | Mondo di videogioco di Abscissa (Jubilee anziana) → «Il mondo di Motendo» | risposta e contesto di continuità da riscontrare sul passo letterale |
| A3 | `r33-fin-an2-gwen99-d` | Numero di Ultimate Spider-Man in cui Gwen scopre l'identità → #99 | verificare la numerazione sulla fonte; distinguere dalla continuità Ultimate |
| A4 | `r33-fin-cf4-earth13` | Terra dello Spider-Man Cosmico che non perse l'Enigma Force → Terra-13 | designazione di Terra da riscontrare; spiegazione poco informativa |
| A5 | `r33-fin-sx-medusa` | Chi porta con sé Black Bolt in fuga con Medusa e Louise → Locus | risposta molto specialistica; contesto della serie da esplicitare |

## Rinviati dal Q3 FINAL FIX (08/12) — manutenzione incrementale, non Q3
| # | Tema | Stato |
|---|---|---|
| R1 | Vero/falso derivato: miglioramenti editoriali (formulazione dei distrattori, riequilibrio vero/falso) | rinviato; oggi attenuato con `TF_DAMP` |
| R2 | Formati senza dati sufficienti: risposte multiple corrette e cronologia narrativa (disattivati con motivo) | rinviati finché non esistono dati documentati |
| R3 | Collegamento domanda → singolo episodio (`ep` nel catalogo) per sfruttare TVA Episodes a livello di episodio | rinviato: richiede un campo editoriale nuovo; oggi regola prudente |
| R4 | Visualizzazione della maestria | prevista in Q6 |

## Q5 (08/12) — classificazione spoiler dei profili a indizi (da completare in manutenzione, catalogo NON modificato)
| # | Tema | Stato |
|---|---|---|
| S1 | I 557 profili Q2 NON hanno il campo `spoil`. Il dato mancante **non equivale a «senza spoiler»**: la derivazione Q3 `who` assegna `spoil: 0` per convenzione, ma nessuno ha classificato gli indizi. In Q5 sono **esclusi** con «già visti» e ammessi con «moderato» e «libero» (limite dichiarato: in «moderato» un indizio può accennare a sviluppi di trama). | aperto: classificare gli indizi per livello di spoiler (0/1/2) e aggiungere il campo in un lotto di manutenzione |
| S2 | Distrattori: validazione solo strutturale (4 opzioni distinte, risposta unica, nessun nome o distrattore negli indizi, nomi unici). La coerenza semantica (stessa continuità/universo del personaggio corretto) non è verificabile in automatico: restano «indicata». Dei 344 profili a 5 indizi: 6 scartati (1 con opzioni ambigue, 5 con nome o distrattore citato negli indizi), 10 nomi duplicati deduplicati → **328 ammessi**; 8 coincidono con profili legacy (nel pool resta quello legacy). | aperto: revisione editoriale a campione |
| S3 | 213 profili con meno di 5 indizi restano fuori da Cerebro (le Prove richiedono 5 indizi progressivi). | informativo |
