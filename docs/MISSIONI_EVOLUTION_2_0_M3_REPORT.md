# Missioni ed Evolution 2.0 — M3 «Evolution 2.0» (build `20261202-1900-m3`)

Stato: **IMPLEMENTATA in TEST, in attesa di collaudo Apple e approvazione; NON completata.** M4 non avviata.

## Chiusura sotto-fasi (registrata senza attribuire verifiche non eseguite)
M2d = riferimento stabile (commit `820914f`). Esito reale del collaudo: grafica M2b approvata 9,2/10; il bug «personaggio preferito» è emerso nel collaudo reale su iPhone ed è stato corretto. **Integrità dei dati reali NON confermata esplicitamente dall'utente** → M0/M1/M2 NON congelate. Nessuna verifica Apple dichiarata.

## Cosa è stato fatto
Nuovi moduli lazy `missioni2/evolution.js` (core puro), `evolution_art.js`, `evolution_ui.js`, `evolution.css`; scheda «Evoluzione» in Missioni (panoramica 4 specializzazioni, dossier, Mandati, Variante Prima, Collezione esclusiva, celebrazioni sigillo e Variante Prima, iPad a due pannelli). Ledger additivo nello stesso registro v2 (`evo-sig-*`, `evo-man-*`, `evo-leg-*`), nessuna nuova chiave. Tessera: emblemi e60–e63, 8 titoli, sfondo `variante-prima` (additivi, catalogo esistente intatto).

## Verifiche (Chromium emulato)
core 13/13, UI M3 38/38, guardia M2 5/5, M0 core 32 / UI 17, M1 engine 31 / UI 21, M2 core 12 / UI 31, Tessera T0 62/62, censimento OK, tessera2 core 11 / UI 110/110, packaging 17, SW offline a freddo OK.

## Differenza spiegata nelle guardie (nessuna perdita di XP)
- T0 D1: il valore baseline (376/1117) era stato catturato prima del primo refresh della Tessera: all'avvio `updateTessera()` gira prima che `RATINGS_KEY` sia definita, quindi i voti non venivano contati finché non arrivava un refresh (su HEAD: 376→391, 1117→1187 con l'evento `tva:m1-xp`, senza modifiche di codice). Il test ora confronta l'XP classico dopo refresh (misurato su HEAD) e sottrae l'XP del registro v2; il profilo «ricco» riceve +55 XP di riconoscimento retroattivo Evolution (regole approvate). Difetto latente di avvio segnalato, non corretto (area congelata).
- tessera2_ui_test e m2_guard_test: conteggi aggiornati (15 sfondi, 64 emblemi, 58 ricompense, mappa guard 8 emblemi).

## Limiti e decisioni aperte
Vedi matrice `docs/missioni2/M3_MATRICE_EVOLUTION.md`. Nelle anteprime lo sfondo animato nella Collezione può comparire dopo il caricamento lazy. Safari iOS/iPad reali da collaudare dall'utente. Valutazione estetica (≥9/10) spetta all'utente; screenshot in `docs/missioni2/m3/`.
