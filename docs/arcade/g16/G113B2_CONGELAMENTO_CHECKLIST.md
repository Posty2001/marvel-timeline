# Draft 4.2 — checklist di congelamento tecnico (preparata, NON eseguita)

Subordinata a: (1) collaudo reale dell'utente su iPhone/iPad (Safari) e, dove previsto, due account; (2) approvazione esplicita. Fino ad allora: nessun tag, nessun branch di rilascio, nessun «APPROVATA».

## Perimetro da congelare dopo l'approvazione
`arcade/draft/tattico/g113.html`, `g112.html`, `g112/{combat12,recruit12,store42,arena,cine,finale}.js/css`, kit/roster 120 (`roster120.json`, `tools/g113/`), archivio `tva-draft-tattico-v42` (+ `-mp`, `-corrupt*`, `-future-bak`). Motore 4.1.0, `store.js`, Classica e salvataggi storici restano congelati come prima.

## Riferimenti da registrare al momento dell'approvazione
build `20261226-2300-g113b2`, commit (da fissare), tag `release/draft-4.2-g113b2`, ZIP `NETLIFY_TEST_20261226-2300-g113b2.zip`.

## Guardie permanenti (da non modificare senza motivo)
`node tests/g113b1_test.js` (60), `g113b_test.js` (421), `g113_engine_test.js`, `g112_engine_test.js` (TVA_PILOT_ONLY=1), UI `g113b1/g113b/g113/g112/g1121` (CSP reale), Arcade hub/draft3/ux/offline, `f_arcade_csp_test`, `e3_palette_test`, T0 + censimento, `release_packaging_test`.

## Da chiudere o conservare come riserve
Verifiche Safari/iPad reali e due account (R-001 aperta); stato `protected` senza recupero guidato; squilibri 1v1 noti; ritratti autorizzati mancanti (G1.10); ritratti privati mai nel pacchetto.

## Dopo l'approvazione
Aggiornare TVA Design System e le skill TVA pertinenti, registri, tag e ZIP «APPROVATA». Nessuna espansione (nuove modalità, bilanciamento, roster) senza richiesta esplicita.
