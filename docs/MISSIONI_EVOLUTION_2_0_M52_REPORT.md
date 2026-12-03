# Missioni ed Evolution 2.0 — M5.2 «Coerenza cromatica» (build `20261203-2000-m52b`)

Stato: **in TEST, in attesa di collaudo Apple e approvazione definitiva; NON completata.** Solo colore: nessuna modifica a layout, navigazione, funzioni, salvataggi, soglie, XP.

## Causa
I moduli Missioni avevano superfici e variabili proprie (`#17120b`, `#1d1810`, `#3a3022`, `--gold/--mut/--ln` locali): dominante marrone, staccata dallo sfondo antracite del Design System generale e illeggibile o disomogenea in modalità chiara.

## Intervento (additivo, reversibile)
- `missioni2/coerenza.css` (generato da `tools/m52_gen_coerenza.py`, verifica `--verifica`), caricato per ultimo; selettori `:where(#cenPan-missioni)` (specificità 0: gli stati originali restano più forti).
- Token `--c5-*` per tema, ricavati dai token reali `--rs-*` (scuro: `#101014 / #16161c / #1d1d25`, linee ivory 10/18 %; chiaro: carta `#efe4c9`, inchiostro `#241d14`). Bronzo/oro/ambra restano accenti (bordi attivi, XP, tab attiva, pulsanti primari), non fondo.
- Uniformati: tab, pannelli, obiettivi personali, classiche, Archivio sigillato, moduli secondari, bordi, ombre, separatori, pulsanti, toast.
- Modalità chiara: testi su token inchiostro; ambra scurito (`#923f08`) per AA; corrette anche le missioni classiche della Centrale (titolo, `.cen-stab`, dossier).
- **Preservati**: copertine cinematografiche, medaglioni, sigilli, anello Stagioni, celebrazioni, cornici leggendarie, scene Evolution; i contenitori tematici ridefiniscono token scuri così il testo interno mantiene il contrasto originale anche in chiaro.
- Build `20261203-1930-m52` (`index.html`, `sw.js` con `coerenza.css` in `A3_FILES`).

## Verifiche
- Audit contrasto WCAG (`tests/m52_contrasto.py`, iPhone/iPad, scuro/chiaro, 940 misure): **0 sotto soglia** (M5.1: 59 casi distinti). 188 elementi su gradienti/immagini non misurabili automaticamente (controllo visivo).
- Screenshot prima/dopo affiancati: `docs/missioni2/m52/confronto/` (24 immagini: iPhone 390 e iPad 820, scuro e chiaro; Obiettivi, Classiche, Campagne, Stagione, Archivio, Evoluzione).
- Regressione: vedi esito nel messaggio di consegna (suite core, UI, guardie Tessera, packaging).

## Rubrica (TVA Design System, 10 criteri — autovalutazione, il giudizio è dell'utente)
Identità 9 · Composizione 9 (invariata) · Tipografia 9 · Coerenza cromatica 9,3 · Gerarchia 9 · Usabilità 9 · Responsive 9 · Animazioni 9 (invariate) · Dettagli 9 · Accessibilità 9,2.

## Limiti
Chromium emulato, non Safari/iPad reali (da collaudare). In chiaro alcune copertine/blocchi tematici restano scuri per scelta. Il pulsante ☰ si sovrappone al titolo di sezione su iPad: preesistente, non toccato. Roadmap, CLAUDE.md, Design System e skill NON aggiornati (dopo l'approvazione).

## m52b (03/12, dopo l'approvazione della direzione grafica, 9,5/10) — correzioni prima del congelamento
- **Pulsante ☰ sui titoli**: causa = scorrimento programmatico (`scrollIntoView`, ancore) che porta il titolo a ~20 px dal bordo, sotto il pulsante fisso. Correzione: `scroll-padding-top`/`scroll-margin-top` ≥ 4,4 rem sulle radici di Missioni (nessun cambio di layout a riposo).
- **«Conclusa» sulle copertine**: **difetto introdotto da me in m52** (il «pin» dei contenitori tematici usava `:is()`, che ha ereditato specificità e ha reso ivory il testo del chip su oro, rapporto 1,34, in scuro e chiaro). Corretto con `:where()`; ora #1a1208 su #E3C79B (≈10:1). L'audit automatico non lo vedeva perché salta le copertine → nuovo `tests/m52_chip_test.py` (rosso prima: 1,34 e titoli a 22 px; verde dopo: 38 controlli).
- Matrice requisiti estesa a M0–M5.2 (`docs/missioni2/M5_MATRICE_REQUISITI.md`) e dipendenze/verifiche legacy in `docs/MISSIONI_EVOLUTION_2_0_DIPENDENZE_E_VERIFICHE.md`.
- TVA Design System: aggiunto `references/coerenza-cromatica-m52.md` come riferimento ufficiale (richiesta esplicita dell'utente).
- Non eseguiti (dopo collaudo e conferma integrità dati): aggiornamento roadmap/CLAUDE.md/skill TVA, tag e branch di release, ZIP definitivo, congelamento.
