# FE.1 — Global Refinement (26/12/2026, build `20261226-0155-fe1`)

**Stato: IN TEST, in attesa di collaudo Apple reale e approvazione. NON completata. R-001 APERTA. Nessun deploy, nessun costo, produzione intatta. FE.2 NON avviata.**
Base: build `20261226-2300-g113b2`, commit `7dbf4b0`. Chromium emulato (iPhone 390×844, iPad 820×1180 / 1180×820, desktop 1440×900, wide 2560×1440; temi chiaro/scuro/automatico): **non** Safari/iPad reali.

## Cosa è stato fatto
1. **Who Am I? archiviato** (nessun accesso pubblico): card rimossa dall'hub Arcade (hub a 2 giochi: Quiz Marvel + Secret Wars Draft, layout 1 colonna / 2 a ≥1024 px), testo dell'hub e «Ultima simulazione» aggiornati, esclusione da SW (pagine/file) e da precache immagini (`tools/arcade_precache.py`, manifest rigenerato: 61 file), esclusione dal pacchetto Netlify (allowlist + `release_package.py`), etichetta Home «Quiz e Draft». **Preservati**: sorgenti in `arcade/who-am-i/`, chiavi `tva-who-v2-*` / `tva-who-daily-v1-*` / `tva-who-progress-v1-*`, tile «WHO AM I? · ARCHIVIO STORICO» nel dossier dei progressi dell'hub, lettura storica in Missioni/Evolution (`missioni2/segnali.js`) e nel ponte ricompense. Nessuna statistica, salvataggio o ricompensa toccati o revocati.
2. **Dipendenza con Missioni/Progressione (decisione da prendere)**: «Agente sul Campo» richiede 1/2/3 giochi **diversi**. Con due soli giochi attivi (Quiz, Draft) il terzo sigillo (3 giochi) non è raggiungibile da **nuovi** utenti; i sigilli già ottenuti e le vittorie storiche di Who Am I? restano validi e contati. **Soglie NON modificate** (regola vigente: nessuna modifica senza approvazione). Proposta (una riga, `missioni2/evolution.js` B4): sigillo 3 = `R('gio', 2)` con `arc ≥ 5` — da approvare prima.
3. **Home** (solo CSS, nessuna nuova sezione, markup/id/JS invariati): «Nessun voto» su una riga e mai più sotto la linguetta Miss Minutes (hero/missione più compatti su iPhone ≥760 px: statistiche chiuse a y=704, linguetta da y=728), contatore missione leggibile nel tema chiaro (prima 1,12:1 → token `--tva-text-dim`), titolo del prossimo titolo bilanciato (niente «Spider-/Man»), intestazione agente staccata dal pulsante menu su iPhone/iPad.
4. **Coerenza globale**: link dell'indice della Timeline da 24 px a 40/44 px (`assets/tva-ui.css`).
5. Strumenti nuovi: `tools/fe1_shots.py` (Home+Arcade 5 formati × 3 temi), `tools/fe1_tabs.py` (sezioni principali), `tests/fe1_test.py` (13 controlli).

## Non modificato (vincoli)
Motori, bilanciamento, database, salvataggi, account, ritratti personali; Draft 4.1/4.2 (solo il tag `tva-build` nelle pagine, come per ogni build); regole Firebase FC, kit c2.4, baseline, lockfile; aree congelate (Atlante, Tessera, Quiz, Friends, Miss Minutes).

## Test essenziali (eseguiti)
`tests/fe1_test.py` 13/13 · T0 79/0 + censimento ok (guardia aggiornata solo per l'etichetta «Quiz e Draft») · b1_theme 0 · b2_home 0 · b6_mmfab 0 · b7_home_access 0 · b4_arcade 0 (aggiornato a 2 giochi + controlli di archiviazione) · arcade/hub 13/13 · arcade/ux 20/20 (aggiornato) · f_arcade_csp 0 violazioni · release_packaging 21/21 · f13_open 98/0 · a7 110/110 · m3_core 19/19.
Preesistenti non correlati: `tests/m34_test.py` (percorso assoluto `/home/claude/work/...` fuori repository), `tests/arcade/int1.py` (SyntaxError di virgolette dalla G1.11). Non rieseguiti: suite Draft/Who (codice non cambiato). Safari/iPad reali, due account reali: NON eseguiti.

## Rubrica a 10 criteri (autovalutazione, il giudizio finale è dell'utente)
Identità visiva 9 · composizione 9 · tipografia 9 · coerenza cromatica 9 · gerarchia 9 · usabilità 9 · responsive 9 · animazioni 9 (invariate) · cura dei dettagli 9 · accessibilità/leggibilità 9. Intervento volutamente conservativo.

## Residui
Nessuna nuova funzionalità; verifiche Apple reali; decisione sul sigillo 3 di «Agente sul Campo»; revisione di dialoghi/notifiche/transizioni oltre i difetti misurati non eseguita (nessuna incoerenza misurata nelle sezioni catturate; l'Atlante congelato non è stato toccato).

## Pacchetto
`NETLIFY_TEST_20261226-0155-fe1.zip`: 14,34 MB, 759 file (prima 15,60 MB / 926: −8,1 %, escluso Who Am I? e relativi asset), errori 0, 1 avviso (crawl index.html ERR_ABORTED, identico nel repository, non un file mancante). Confronto prima/dopo: `FE1_confronto_prima_dopo.zip` (Home e Arcade, 5 formati × 3 temi; le uniche variazioni >25 % sono l'hub Arcade senza la card archiviata). Ultima rifinitura: carte del Draft attenuate su iPhone (non coprono più titolo ed etichetta); fe1/b4/ux/palette/csp/packaging rieseguiti dopo.
