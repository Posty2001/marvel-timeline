# Quiz Marvel 2.0 · Q2 «Database Expansion Quiz» — report editoriale (build `20261204-1500-q2`)

Stato: **IN TEST, in attesa di collaudo e approvazione; NON completata. Obiettivi quantitativi NON raggiunti** (vedi sotto). Q3 non avviata; motore Quiz, `quiz2/core.js`, giochi, XP e Arcade non toccati.

## Conteggi reali (da `python3 tools/quiz_q2_build.py --conteggi`, `data/quiz/q2/conteggi.json`)
| Gruppo | Obiettivo | Realizzato |
|---|---|---|
| MCU | 1.200 | 481 |
| Spider-Man (Raimi/Webb/SSU/Spider-Verse) | 500 | 59 |
| X-Men / Deadpool / Wolverine | 500 | 68 |
| Serie live action | 350 | 61 |
| Altri adattamenti | 300 | 16 |
| Animazione | 150 | 6 |
| Fumetti | 100 | 8 |
| **Totale domande editoriali** | **3.100** | **699** (22,5 %) |
| Concetti giocabili distinti | 5.000 | 699 (= domande; nessun concetto doppio) |
| Fatti strutturati verificati | 10.000 | 212 relazioni «verificate» nel registro Atlas (161 usate nelle domande) |
| Profili a indizi | 500 | 31 |

Per tema: P 377, T 173, W 60, V 48, X 33, C 8 (mix editoriale richiesto non raggiunto: troppo peso su P). Difficoltà 1/2/3/4 = 42/186/352/119.

## Verifica (politica db9, nessuna gonfiatura)
- `verificata` 161: generate dal registro relazioni verificate dell'Atlas, con URL di fonte già presente nel repository.
- `indicata` 535: scritte a mano da conoscenza dell'opera e **non verificate in modo indipendente** (la shell non raggiunge Wikipedia/Wikidata). Non vengono mai presentate come verificate. Verifica editoriale effettiva ≈ 23 % (161/699).
- `catalogo` 3: dati interni del catalogo.
- Fonti: nessun URL inventato; per le «indicate» la fonte è `app://catalogo`. Per promuovere a «verificata» servono `fonti.tsv`/`verifiche.tsv` con evidenze reali.

## Qualità, deduplica, varietà
- Dedup: concetto unico per domanda; 5 scartate perché duplicate della banca legacy o quasi-duplicate (Jaccard ≥ 0,85 a pari risposta). Contenuti legacy intatti.
- Audit manuale: rimosse domande ambigue/poco valide (es. creatori dei fumetti con più co-creatori, tautologie), corretti ~20 errori nei lotti MCU/Spider-Man. Resta un debito di revisione sulle ondate F4/F5 e sulle ultime scritte in blocco: richiedono un secondo controllo editoriale prima di qualunque uso nel motore (Q3).
- Simulazione 300 partite × 10 domande (`tools/quiz_q2_sim.py`): 0 concetti ripetuti nella stessa partita, 3,25 gruppi, 3,52 temi e 9,15 opere medi; concetto più frequente 11/300 partite. Il campione è piccolo: la varietà reale cresce con il database.

## Perché gli obiettivi non sono raggiunti
Autoriale a mano (~100 token/domanda) senza accesso di rete alle fonti: raggiungere 3.100 domande **verificate** non è possibile in questa sessione senza inventare o gonfiare. Si è preferito consegnare meno contenuti, onesti e dichiarati, più pipeline incrementale gratuita.

## Pipeline incrementale (0 €)
Aggiungere righe TSV in `data/quiz/q2/src/*.tsv` (10 colonne, separatore `¦`) o profili in `src/profili/*.tsv`; `python3 tools/quiz_q2_gen.py` rigenera le domande da relazioni verificate; `python3 tools/quiz_q2_build.py --verifica|--scrivi` valida (codici, opzioni, dedup, indizi) e scrive gli shard lazy in `quiz2/data/q2/` (496 KB). Test: `python3 tests/q2_test.py` (12 controlli). Metadati Q3 pronti (`q2.pf`: cinema-serie, marvel-completo, solo-fumetti); il motore NON li usa ancora.

## Lacune residue / prossimi passi proposti (non avviati)
Ondate da riprendere: Spider-Man (441 mancanti), X-Men (432), MCU (719), serie (289), altri adattamenti (284), animazione (144), fumetti (92), profili (469). Servono: accesso a fonti per la verifica, secondo controllo editoriale, riequilibrio del mix per tema. Q3 NON avviata; non dichiarata «completata».
