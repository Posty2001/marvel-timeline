# AT1.1 — Integrità del database (build `20261225-0500-at11`)

**Stato: IN TEST, in attesa di collaudo reale e approvazione. NON completata. Nessun deploy. R-001 APERTA. Safari/iPad reali NON eseguiti (Chromium emulato).**

## Causa radice
Lo stesso `id` canonico (es. `id-quicksilver`, `id-storm`) compariva in più ondate (MCU, Fox-Verse, animazione, fumetti) con universo diverso ma con lo stesso QID Wikidata del personaggio dei fumetti. Il runtime deduplicava per ID unendo interpreti, alias e fatti di continuità diverse (es. Quicksilver 616 con Evan Peters). Anche archivio Miss Minutes e dossier usavano un primo-record-vince diverso dal runtime.

## Correzione (deterministica, nessun dato inventato)
- `tools/at11_correggi_canon.py` (idempotente, step 0 di `tools/db_ricostruisci.py`): 67 conflitti di identità → 68 varianti `var-<nome>-<continuità>` (`variante_di` = identità primaria 616, stato `documentata-fonte-singola`, mai XP/completamenti), 1 duplicato fuso come alias (Quicksilver Fox → Peter Maximoff), 0 interpreti non collocati; secondo passaggio = 0 conflitti. Registro append-only `data/atlante/espansione/at11_registro.json`. ID esistenti invariati.
- `dedup_canon` unico in `tools/db_w1_build.py`, usato da runtime, `db_dossier.py` e `mm_atlas_db.py`; l'universo dichiarato non si perde.
- Omonimi nella stessa continuità: nome con descrittore (da titolo Wikipedia o alias distinto); mai fusi.
- Relazioni invariate (8.127 su id primari); `rel.json` rigenerato identico (`db_rel_build.py --da-registro`).
- Atlante: etichetta «Interpretato in altre produzioni da» per le identità dei fumetti; blocco «Versioni in altre continuità»; omonimi anche con nome a descrittore (`a3.js`).
- Miss Minutes: archivio rigenerato (Quicksilver «Earth-616», variante Fox separata). Engine/gateway/quote invariati.
- Draft: `g110_censimento.py` — 9 combattenti ex «continuità in conflitto» ora `esatta-616` con ponte **solo «conferma»** (mai auto); altri 12 problemi documentati in `at11_audit.json`, non inventati. Motore 4.1.0, statistiche, costi, kit, salvataggi invariati.

## Conteggi
identità 1.976 (invariate), varianti 171→239, registro ID 7.184 (+68), voci canoniche 6.869.

## Verifiche eseguite (Chromium emulato)
`at11_test` 27/27 (dati A1–A8, Draft B1–B5, Miss Minutes C1, UI iPhone/iPad/desktop D1–D4) · `a3_unif` 61/61 · `db_test` 18/0 · `db_w5` 12/0 · `db_w8` 18/0 · `db_integrazione` 24/0 (una asserzione D12 «esattamente una fonte» ammette le varianti AT1.1, che conservano le fonti d'origine, mai «verificata») · `g110_map` 14/14 · `q2_freeze` ok · T0 78/0 + censimento ok · `f13_open` 98/0 · `a7` 110 · `d` 70 · `d3` 114 · `d4` 110 · `db_ui` 0 FAIL · `e3_palette` · `f_arcade_csp` 0 violazioni.

## Preservati
Ritratti privati, salvataggi, preferiti/raccolte, progressione (`eligible()` invariata: le varianti non danno XP), ID e chiavi.

## Aperto / non fatto
Piano di arricchimento: `docs/consolidamento/AT11_PIANO_ARRICCHIMENTO.md` (nessuna espansione avviata). Conflitti non-identità in coda (artefatti 25, luoghi 23, organizzazioni 6, altri 3). 6 identità 616 mancanti per il Draft. Collaudo Apple reale non eseguito.
