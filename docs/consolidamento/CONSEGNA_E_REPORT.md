# Consegna E — Gioco e progressione (CP6 + CP7) — build `20261222-1200-e1`

Stato: **IN TEST, in attesa di collaudo e approvazione; Consegna E NON completata; Consegna F NON avviata; nessun deploy; R-001 APERTA.**

## 1. Integrazione D4.1 / D4.2 e congelamento Consegna D
- D4.1 (ChatGPT, `NETLIFY_TEST_20261222-d41.zip`): verificato che differisce da D4 solo in `atlante2/d.js`, `atlante2/d.css`, `index.html`, `sw.js` (id build). Integrati `d.js`/`d.css` (etichette 14/12 px, anti-sovrapposizione, zoom iniziale stretto, «Centra sul nodo» relativo, alias Nexus a capo per parola).
- **D4.2: nessun file D42 ricevuto** (nell'allegato c'è solo D4.1). Non verificabile se sia già incluso: da rinviare se diverso. Non dichiarato integrato.
- Consegna D: **CONGELATA su decisione dell'utente** (approvazione D4.2). Riserve realmente aperte conservate (R-001, R-D1…R-D9, collaudo Safari/iPad reale, D42 da riconfermare).
- Verificato dopo l'integrazione: d4 110/110, d3 114/114, d 70/70, a7 110/110, T0 77/0, censimento OK, f13 98/0 (Chromium emulato).

## 2. Matrice requisiti recuperati (CP6 + CP7) — nessuno cancellato
CP6: Missioni M0–M5.2b (congelate, regole/XP/sigilli invariati), Evolution, Centrale (Oggi/Campagne/Stagione/Evoluzione), Agente sul Campo 1/2/3 con Quiz, Obiettivi personali = **NON implementati** (manca specifica approvata). CP7: Quiz hub, Ruota (D11 invariata), Rapida, Ascesa, Sopravvivenza, Allenamento, Giornaliera, Campagna 90, Mappa, Prove Supreme, Carriera, Trofei, Statistiche, Risultati, Collezione, link Atlas, fonti, spoiler D8, qualità domande. Aperti e NON toccati: RES-B2 (Rankings), RES-B6 (Arcade), RES-B7/R-038 (Who Am I?/Draft: revisione profonda), AV-04, R-027, R-032, manutenzione Q2/Q3 A1–A5/M1–M5, verifiche Apple.

## 3. Revisione (Agent Browser/Playwright emulato, 3 formati Centrale + 7 viewport Quiz)
Esaminate Centrale (Obiettivi, Classiche, Campagne, Stagione, Archivio, Evoluzione) e le schermate Quiz (hub, setup, mappa, risultati, Carriera, Statistiche).
**Corretto (solo CSS, nessuna regola):** Carriera Quiz → «Da dove arrivano i PC» aveva riquadri stirati a ~222 px e vuoti (blocco alto 1148 px su iPad); ora altezza naturale (361 px iPad, 326 desktop), titolo e note a tutta larghezza (`quiz2/ui.css`, sezione E1). Catture `docs/consolidamento/consegna-e/`.
**Verificato e NON modificato (scelta motivata):**
- Archivio sigillato: 8 righe «Voce sigillata» sono volute (M5.1, test `m5_ui_test` A4 le richiede) — nessuna modifica a un'area congelata e approvata.
- Hamburger/tab Centrale su iPhone: la sovrapposizione è solo il passaggio dello scorrimento sotto un pulsante fisso; non riprodotta come difetto di layout → non toccata.
- Copy Evolution («per il provvisorio»), pulsanti DOSSIER ripetuti nelle classiche, navigazione duplicata desktop (AV-04): segnalati, non modificati (Missioni/Evolution congelate; richiedono decisione).

## 4. Verifiche eseguite
Quiz: `q7dp_test` 36/0, `q7_ui_test` 494/0, `q6_ui_test` 20/0, `quiz_csp_test` 14/0, `q2_freeze_test` OK (core invariati). Guardie D/T0/f13 sopra. Non eseguiti: M-suite complete (nessun file Missioni modificato), Safari/iPad reali, collaudo con due account.

## 5. Non fatto / riserve
Revisione profonda Who Am I? / Secret Wars Draft, Rankings, Arcade (RES-B2/B6/B7); Obiettivi personali; decisioni su copy e navigazione duplicata. Consegna E resta aperta per questi punti.
