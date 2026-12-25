# AT1.1 — Piano di arricchimento progressivo (schede incomplete)

Stato: **piano, nessuna espansione avviata**. Fonte dei numeri: `docs/consolidamento/at11_audit.json` (`python3 tools/at11_audit.py --verifica`). Regole: nessun dato inventato; una voce si arricchisce solo da fonti attendibili con attribuzione (Wikidata, articolo Wikipedia, MCU Wiki / Marvel Database / Comic Vine come fatti con attribuzione); omonimi mai fusi; ID immutabili; ritratti, salvataggi e progressione preservati; 0 €; solo TEST.

## Misura di partenza
- Schede con 0–1 campi: 394 · 2–3 campi: 739 · 4+ campi: 767.
- Combattenti del Draft con meno di 3 campi: 108 su 120.
- Identità senza universo dichiarato: 40.
- Gruppi di omonimi: 22 (16 disambiguati con descrittore; 6 non risolti).
- Possibili duplicati per alias condiviso, NON fusi: 7 (whizzer, wraith, baron zemo, black widow, gladiator, hawkeye/Kate Bishop, human torch).
- Conflitti di continuità residui su tipi non-identità (in coda, non modificati): artefatti 25, luoghi 23, organizzazioni 6, universo 1, specie 1, pianeta 1.
- Draft senza identità 616 nel database (non inventata): Thor, Miles Morales, Knull, Doctor Doom, Drax, Odin (solo altra continuità); Vision e Phoenix ambigui; Rune King Thor e Nova (Richard Rider) senza identità.

## Ondate (ognuna autorizzata separatamente)
1. **E1 — Combattenti del Draft (120)**: portare ogni bersaglio a ≥3 campi verificabili; creare solo le identità 616 mancanti con QID verificato (Thor, Miles Morales, Knull, Doctor Doom, Drax, Odin); risolvere Vision/Phoenix. Aggiornare `portrait_map.json` con `python3 tools/g110_censimento.py` (ponte «auto» solo con identità 616 unica).
2. **E2 — Omonimi e duplicati**: decidere i 6 gruppi non risolti e i 7 possibili duplicati con prove (QID distinti, interpreti, anno di debutto); fusioni solo con evidenza, altrimenti etichetta di disambiguazione.
3. **E3 — Schede con 0–1 campi, per priorità**: personaggi con più relazioni documentate → con più consultazioni → resto. Lotti piccoli, ripresa da checkpoint.
4. **E4 — Conflitti non-identità**: stesso schema di `tools/at11_correggi_canon.py` esteso ad artefatti/luoghi/organizzazioni, con revisione dei casi dubbi prima di applicare.
5. **E5 — Interpreti per continuità**: attribuzione alle incarnazioni (già regolata dalla proprietà alla prima ondata che le elenca); estendere ai restanti casi con fonte.

## Controlli per ogni lotto
`python3 tools/db_ricostruisci.py` (incrementale, idempotente) · `python3 tools/at11_audit.py --verifica` · `python3 tests/at11_test.py` · `db_test`, `db_integrazione_test`, `g110_map_test`, `a3_unif_test` · confronto conteggi `python3 tools/db_conteggi.py`. Nessun lotto senza richiesta esplicita dell'utente.
