# Consegna C — C4 «Friends e Atelier: completamento rev.3» (20/12/2026)

Build TEST `20261220-0100-c4` (solo TEST; produzione congelata; nessun deploy). **Consegna C NON completata** (resta R-001 e il collaudo reale). Questo report non dichiara nulla «completato».

## 1. Metodo
Confronto fra schermate **realmente implementate** nella build c3 (Agent Browser su app TEST, dati sintetici, Chromium emulato) e anteprime rev.3 (`consegna-c3/`). Harness riproducibile: `tools/ab_harness.py` (non entra nel pacchetto). Catture prima/dopo in `docs/consolidamento/consegna-c4/` (prima = c3, dopo = c4). Formati: iPhone 390×844, iPad vert. 820×1180, iPad orizz. 1180×820, desktop 1440×900, widescreen 2560×1440; tema scuro (il tema chiaro per Friends è coperto dai test `c3_ui_test`; non sono state rifatte catture chiare). **Nessun dispositivo reale.**

## 2. Lacune trovate (c3 vs rev.3) e interventi
| Area | Lacuna misurata in c3 | Intervento C4 |
|---|---|---|
| Match Film | Elenco di soli titoli, senza locandine; colonna destra vuota; stato vuoto muto | Locandine tramite il meccanismo già presente (`tvaTmdb.poster`, solo URL; riquadro con iniziale e tinta se assente), schede match con locandina e «Alla serata», riepilogo (titoli voluti / match / in attesa), layout a due colonne ≥1100 px, stato vuoto che spiega il passo successivo senza rivelare nulla dell'altra persona |
| Insieme | Mancavano le sezioni dichiarate non implementate in c3 | **Affinità** (solo da classifiche confrontabili; formula 40/40/20 mostrata; altrimenti invito a Rankings), **Campi condivisi** (da card realmente pubblicate), **Match in attesa**, **Raccolte condivise** con miniature; solo dati già osservati, nessuna scrittura, nessun valore simulato |
| Raccolte | Intestazione e card in colonne sbilanciate con buco | Intestazione a tutta larghezza + griglia di raccolte (2/3 colonne) |
| Locandine altrove | — | `film()` ora mostra la miniatura anche in Serate/Raccolte/Da pianificare |
| «Collega» spento | Nessuna spiegazione | Messaggio che spiega perché (Tessera non ancora leggibile) |
| Barra di sezione | Bordi del contenuto che traspaiono scorrendo | Sfondo opaco |
| Atelier | Categorie come pillole di solo testo | Tessere con icona originale (≥1180×600), la tessera «Combinazioni» resta nascosta (sta a destra); altri formati invariati |

Non modificati: consenso, privacy, identità unica, regole Firebase, kit FC c2.4, `tessera2.css`, progressione/XP/sblocchi/dati (solo `combo.js`, già additivo). `chatCtx` di Friends espone in **sola lettura** `cards` e `linked`.

## 3. Verifiche eseguite (esito reale)
`tessera_t0_test` 76/0 · `tessera_censimento --verifica` OK · `tessera2_core_test` 13 OK · `tessera2_ui_test` 110/110 · `c1_combo_ui_test` 30/0 · `c1_zorder_test` 11/0 · `c3_ui_test` 114/0 · `f3_core_test` 15 gruppi · `f3_ui_test` 104/0 · `f4_ui_test` 57/0 · `f4_sync_test` 11/0 · `fc_ui_test` 26/0 · `f13_open_test` 98/0 · `f2_ui_test` 110/0 · `ca_innerhtml_guard` OK (nessun sink nuovo). Dopo l'ultima modifica CSS (barra opaca) sono stati ripetuti i test indicati nella sezione «Ripetizioni» (vedi in fondo).

## 4. Limiti dichiarati
- Le **locandine reali non sono visibili in sandbox** (`image.tmdb.org` → 403): le catture mostrano solo il ripiego; il caricamento reale va collaudato dall'utente (con rete, sia con TMDB acceso sia con `tvaTmdbOff=1`).
- Nel harness l'account non ha una Tessera leggibile: la sezione «Campi condivisi» mostra l'etichetta «Collega la Tessera per scegliere»; l'elenco reale dei campi dipende dalla card pubblicata e non è stato osservato con un account collegato.
- «Affinità» con dati reali (classifiche confrontabili) non osservata a schermo (nessuna classifica seminata); la logica è quella di `A.compareAll` già testata.
- Non realizzati (richiederebbero decisioni/dati): matrice ✓/◐/✕ con più combinazioni salvate oltre ai test (verificata dal test c3, non rivista a schermo con dati), riquadri-categoria in iPhone/iPad verticale (scelta: invariati).
- **Da fare dall'utente:** Safari iPhone/iPad reali, due account reali sul progetto TEST, pubblicazione delle regole FC e collaudo R-001.

## 5. Rubrica a 10 criteri (autovalutazione, NON sostituisce l'approvazione)
Identità visiva 9 · composizione 8,5 · tipografia 8,5 · coerenza cromatica 9 · gerarchia 8,5 · usabilità 8,5 · responsive 8,5 · animazioni 8 (invariate) · cura dei dettagli 8,5 · accessibilità/leggibilità 8,5. Media ≈ 8,6: **sotto l'obiettivo 9,5**, che non viene abbassato; serve il giudizio dell'utente su dispositivo reale.

## Ripetizioni dopo l'ultima modifica (barra opaca + Raccolte in griglia)
`f3_ui_test` 104/0 · `f4_ui_test` 57/0 · `f2_ui_test` 110/0 · `c3_ui_test` 114/0 · `fc_ui_test` 26/0 · `f13_open_test` 98/0 · dopo il bump di build: `tessera_t0_test` 76/0 · `release_packaging_test` 21/0.

## Pacchetto
`NETLIFY_TEST_20261220-0100-c4.zip` — 14,84 MB, 881 file, 0 errori; 1 avviso del crawl (`index.html` interrotto dalla navigazione del crawl, identico nel repository: non è un file mancante). Verifiche eseguite sull'estratto dal Packaging System (completezza, riferimenti, Service Worker, offline).

## Cosa resta da verificare (elenco preciso)
1. Safari iPhone / iPad reali (verticale e orizzontale): Match Film, Insieme, Raccolte, tessere categoria Atelier.
2. Locandine reali con rete (e con `tvaTmdbOff=1`): in sandbox TMDB è bloccato.
3. Due account reali su `tva-friends-test` con le regole FC pubblicate dall'utente: Match con doppio «Sì», «Campi condivisi» e «Affinità» con dati veri, raccolte.
4. Tema chiaro e automatico di Friends/Atelier a schermo (coperto solo dai test, non da catture di questa consegna).
5. R-001 resta APERTA fino al collaudo reale; kit FC c2.4 non toccato.
