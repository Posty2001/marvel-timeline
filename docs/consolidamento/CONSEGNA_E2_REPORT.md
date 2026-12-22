# Consegna E2 — correzioni dopo E1 (22/12/2026, build `20261222-1900-e2`)
Stato: **IN TEST, in attesa di collaudo e approvazione. Consegna E NON completata. Consegna F NON avviata. R-001 APERTA. Nessun deploy.**
Chromium emulato (iPhone 390×844, iPad 820×1180, desktop 1440×900); Safari/iPad reali NON eseguiti.

## Consegna D
D4.2 integrata (`atlante2/d.js`, `d.css` identici byte per byte a quelli dello ZIP D42; hunk di `index.html`/`sw.js` scartati perché relativi al solo numero di build). **Consegna D congelata definitivamente, nessun restyling riaperto.** Da verificare su dispositivo reale: scorrimento del pannello Dettagli (D4.2: 81 controlli solo su DOM simulato).

## Correzioni (solo presentazione/testi/navigazione; motori, XP, PC, sigilli, soglie, ricompense, dati invariati)
- **Carriera Quiz**: causa radice della sovrapposizione = regola `.qv-sec:not(#carHero){grid-row:5}` che metteva `#carBreak` sulla stessa riga di `#carOnn`; categorie a 2 colonne in una colonna da ~290 px spezzavano le parole. Corretti: righe distinte, griglie a container-query, niente `word-break`, pulsante «Torna alle statistiche» non più esteso, riquadri statistiche senza a-capo, trofei 3–4 colonne. Verificate 5 schede × 3 viewport.
- **Evolution**: copy provvisorio sostituito («Provvisorio: 0 / 1 nota scritta»).
- **Centrale**: pulsanti «Dossier» ripetuti → link discreto «Dettagli ›» (tutta la riga è cliccabile, il pulsante resta per tastiera/screen reader); **AV-04** barra laterale duplicata su desktop eliminata (menu a scomparsa come su tablet); hamburger non più fisso su iPhone/iPad.
- **Who Am I?** e **Secret Wars Draft**: layout tablet/desktop (banner, Who Am I? a due colonne, colonna più larga), solo CSS; motori, regole e salvataggi invariati.
- Mantenute le **8 voci sigillate** dell'Archivio. **Obiettivi personali: NON implementati** (serve specifica approvata).

## Verifiche eseguite (esito)
T0 78/0 (nuova guardia G12 = solo presentazione Centrale) · censimento · d 70/70 · d3 114/114 · d4 110/110 · a7 110/110 · q7dp 36/0 · q6_ui 20/0 · quiz_csp 14/0 · q2_freeze ok · m5_ui 52/0 · b1/b2_home/b7 0 FAIL · b4/b5/b6 0 FAIL · arcade `draft3` 97/97 (un FAIL isolato a 320×568 non ripetuto in 3 esecuzioni).
**Falliti preesistenti, identici senza le mie modifiche (verificato con stash):** `m51_ui_test` O14, `b2_test` T12. `tests/arcade/int1.py` e `ux.py` non conclusi (attesa selettore `a.game`: non indagato).
NON eseguiti: Safari/iPad reali, due account Friends, collaudo FC ufficiale.

## Riserve aperte / non fatte
R-001; riserve D (R-D1…R-D9); RES-B2 (Rankings: nessun difetto visibile rilevato in questo giro, non rifatto il redesign), RES-B6/B7; schermate Quiz non ancora riesaminate una per una (hub, setup modalità, mappa, risultati); verifica elementi fissi iPhone del Quiz; allineamento di Who Am I?/Draft al tema unico solo parziale (banner + layout). Catture: `docs/consolidamento/consegna-e2/`.
