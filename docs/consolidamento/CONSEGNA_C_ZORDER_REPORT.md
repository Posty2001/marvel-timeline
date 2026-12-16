# Consegna C — Correzione z-order della carta (C1b)

**Stato:** implementata in TEST (branch `test/tva-archives`), NON approvata. Verifiche: Chromium emulato (non Safari/iPad reali).

## Causa radice (misurata)
Nel layout **verticale** del renderer (`A.build`, `index.html`) l'effetto SVG e i due veli di leggibilità (`scrim`: 0–215 e 628–828) erano disegnati **dopo** emblema e testi della testata («TIME VARIANCE AUTHORITY», «ARCHIVI TEMPORALI…»). Ordine SVG misurato: testi 698/700, veli 705/712 → veli e effetto sopra la testata, che risultava oscurata (opacità fino a .72).
Verificato anche (pixel, 3 layout compact/wide/vertical, effetto «particelle cosmiche» + scena animata): l'overlay HTML `.t2-fxl` altera avatar e testi per una differenza media < 6/255 (2,0–4,2) — non è la causa, resta com'è.

## Correzione (additiva, una sola)
Effetto e veli spostati prima di emblema e testi della testata. Nessun colore, font, effetto o regola modificati.

## Prove
- `python3 tests/c1_zorder_test.py` → 11 PASS / 0 FAIL (ordine SVG nel verticale + 6 misure a pixel).
- `tests/tessera_t0_test.py` 76/0 (nuova G10: ammette solo questa differenza), censimento OK, `tessera2_core_test.js` OK, `tessera2_ui_test.py` 110/110.
- Non eseguito: Safari/iPad reali; confronto visivo prima/dopo con `compare_shots.py` (da fare nel collaudo finale di Consegna C).
