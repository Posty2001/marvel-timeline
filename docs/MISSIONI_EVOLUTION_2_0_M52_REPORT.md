# Missioni ed Evolution 2.0 — M5.2 «Coerenza cromatica» (build `20261203-1930-m52`)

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
