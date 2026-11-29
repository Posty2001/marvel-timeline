# Verifica build Quiz / Arcade / Service Worker — 29/11/2026 (build `20261129-1300-t91sw`)

**Esito: difetto confermato e corretto (shell); comportamento intenzionale documentato (immagini).**

## Causa radice
- `sw.js` (regola C26b, 23/10) salva una shell precaricata solo se `tva-build` == `SW_BUILD`.
- Build dichiarate: `index.html` = build corrente; `quiz/` e `arcade/` = `20261127-2200-a70`; 4 giochi Arcade = `20261125-1200-a3`. Solo `index.html` segue il bump, quindi il confronto era sempre falso per Quiz/Arcade.
- Prova (profilo pulito, SW installato, Quiz/Arcade mai aperti): 0/7 pagine in cache, 7/7 risposte 503 offline. Il precaricamento era realmente impedito; l'offline del packaging passava perché il crawl visitava già le pagine.

## Correzione (minima, solo `sw.js` + bump build)
`precacheQuiz`/`precacheArcade`: salvataggio se 200 e meta `tva-build` presente (qualsiasi valore). L'uguaglianza resta solo per la shell principale. Nessun file di gioco, domanda, punteggio, progressione, interfaccia o salvataggio modificato.

## Evidenza
- Prima (rosso): `sw_cold_offline_test` 7 FAIL. Dopo (verde): 7/7 `cache=True offline=200`.
- Offline a freddo: titoli corretti, 0 errori JS, 0 risposte ≥400 per pagine/script/dati.
- ZIP estratto: stesse verifiche + offline Home/Tessera/Atlante OK, cache equivalente al repository, 0 errori.

## Aggiornamento 29/11 (build `20261129-1400-t91img`): immagini precaricate
Decisione dell'utente: precaricare le immagini operative (234 file, 3,72 MB). Manifest `arcade/assets/precache.json`, `precacheArcadeImages` non bloccante (concorrenza 6, budget 20 s, catch per file). Verifica a freddo: 354/354 immagini necessarie in cache, 0 risposte ≥400 offline; guasti simulati senza effetti su installazione e Home. Il paragrafo seguente descrive la situazione precedente.

## Intenzionale (superato dall'aggiornamento)
Le immagini dei giochi (carte, identikit, scene ≈ 3,9 MB) sono catturate alla prima visita (commento di `sw.js` dal 20/11); a freddo restano 503 finché il gioco non è stato aperto online una volta. Precaricarle è una decisione di peso (+≈ 4 MB) da prendere solo su richiesta.

## Anti-ricorrenza
`cold_offline_check()` in `tools/release_package.py` (errore bloccante); `tests/sw_cold_offline_test.py`; 3 controlli statici in `tests/release_packaging_test.py` (13/13).
Limite: emulazione Chromium, non Safari/iPad reale (verifica Apple da fare dall'utente).
