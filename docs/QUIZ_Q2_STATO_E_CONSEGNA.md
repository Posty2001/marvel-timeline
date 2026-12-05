# Q2 — stato e consegna (05/12/2026, produzione e agenti sospesi)
Q2 NON completata, NON approvata. Q3 NON avviata. Motore Quiz, Ruota, `quiz2/core.js` e aree congelate intoccati.

## Numeri (build locale dei dati)
- Domande **3.373** (MCU 1.235, SER 421, ALT 336, ANI 185, FUM 17, SPI 531, XMN 648). Verifica: verificata 73 · documentata 2.878 · indicata 419 · catalogo 3. In staging fuori pool: ~130 (non supportate dalla fonte acquisita; es. 16 domande Ultimate Spider-Man 2012).
- Profili **557**. Fatti documentati ~4.950 (0 verificati su 10.000).
- Concetti giocabili distinti (opera+risposta, + nomi profili non già risposte): **3.677** (obiettivo 5.000 NON raggiunto); 6.729 era il conteggio cumulativo, non confrontabile.
- «verificata» = seconda fonte editoriale indipendente con URL reale (Collider/Deadline, 9 nuove); «documentata» = fonte singola Wikipedia con permalink (mai conteggiata come verificata).

## Cataloghi e percorsi
- Sorgenti domande: `data/quiz/q2/src/*.tsv`, `src_doc/` (documentate), `src_gen/`; revisioni append-only `revisioni.tsv` (OPZ/Q/EX/RITIRA/DIFF); ID `registro_id.json`; verifiche `verifiche*.tsv` (+ `verifiche_w3q.tsv` generato); evidenze lette `evidenze_w3q.tsv`; profili `src/profili/pd_*.tsv` (righe ritirate = commento `# RITIRATO`); fatti `fatti/`; staging `staging/`; assegnazioni agenti `assegnazioni/`; esiti agenti `ver/`.
- Output generati: shard lazy `quiz2/data/q2/`; metriche `conteggi.json`, `concetti.json`, `qualita.json`, `similarita.json`, `copertura.json`.

## Strumenti
`python3 tools/quiz_q2_build.py --scrivi|--verifica|--conteggi` · `quiz_q2_applica_ver.py [--scrivi]` (applica `ver/ver_*.tsv` e `pr_*.tsv`, idempotente) · `quiz_q2_qualita.py` (lint; falsi positivi motivati in `lint_ok.tsv`) · `quiz_q2_similarita.py` (~10 min; coppie accettate in `similarita_ok.tsv`) · `quiz_q2_concetti.py --scrivi` · `quiz_q2_copertura.py` · `python3 tests/q2_test.py` (~5 min, in background).

## Criticità residue
1. Lint: 0 segnalazioni; similarità: A=0, C=0, B bloccanti=0, **9 coppie B «dubbie»** e **1 E** (`Q2-MCU-aa315cc4`/`10f485a9`, MoM) da decidere (ritirare o `similarita_ok.tsv`). Il build segnala 1 quasi-duplicato (`doc_w3d.tsv:66`/`xmn_a.tsv:38`), scartato automaticamente.
2. 419 «indicata»: nessuna fonte indipendente; 148 confermate sull'opera ma senza permalink (opere trasversali AX, LK2, MCX, SPX, SX).
3. Ondata 2 (2.632 documentate): letta sola Wikipedia per quasi tutte; seconda fonte per sole ~66 chiavi (le fonti crowdsourced – BTVA, SpoilerTown, WhatsAfterTheMovie – escluse). Esiti applicati: 404 correzioni, ~50 ritiri, 82 staging.
4. Campione stratificato (306 domande, `assegnazioni/ass_c1..c3`): NON eseguito (limiti d'uso); `ver_c*` assenti.
5. Profili: revisione p1 senza lettura delle fonti complete («ok» = nessun problema trovato). Ritirati 6, corretti ~170.
6. Quote: MCU/ANI sopra quota, SPI/XMN/ALT/SER sotto; fumetti marginali (17); difficoltà non forzata (euristica); varianti, poteri, armi, artefatti, scene iconiche da colmare solo per lacune concrete.
7. Obiettivi non raggiunti: 5.000 concetti, 10.000 fatti verificati, 500+ profili con indizi tutti documentati.
8. `tests/q2_test.py`: 16 controlli ok a fine sessione (build senza errori).
