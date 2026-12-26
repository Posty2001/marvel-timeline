# FE.4 — TVA Premium Identity & Evolution (26/12/2026, build `20261226-1500-fe4`)

**Stato: IN TEST, in attesa di collaudo Apple reale e approvazione. NON completata. R-001 APERTA. Nessun deploy, nessun costo. FE.5 NON avviare.** Base: fe3 `934d7fa`. Skill integrate: `tva-tessera-premium`, `tva-progression-fidelity`, `tva-friends-privacy` (kit FE2–FE4).

## Cosa è stato fatto (solo presentazione, tutto additivo)
1. **Tessera premium** — nuovo `tessera2/fe4.js` (CSS iniettato, agganciato in coda a `combo.js`; i file congelati `tessera2.css/core/sfondi/scene5` sono byte-identici, guardia T0 79/0). Otto cornici materiali per grado (grafite → bronzo → rame → argento → oro → oro olografico), anello conico mascherato, filetto interno, ornamenti d'angolo, riflesso guidato dal puntatore, emblema del grado sul fronte, rifiniture anche sul retro. «Targa Prestigio» sotto la carta: grado, «Guida al X% · prossimo grado», barra di avanzamento, sigilli della Stagione (solo se la fonte è pronta), interruttore «Luce» (preferenza locale `tva-fe4-fx`). Celebrazione della promozione solo a grado effettivamente salito, una volta, senza retroattività (`tva-fe4-rk`, locale). Animazioni solo per i gradi 6–7, in pausa fuori schermo / `.t2-paused`, assenti con `prefers-reduced-motion`.
2. **Missioni/Evoluzione** — nuovo `missioni2/fe4.js`: cruscotto «La tua carriera» in testa alla Centrale (grado, %, prossimo grado, chip Stagione/Evoluzione solo se i dati sono pronti e non già mostrati nella scheda aperta), regole dei sigilli («Cosa genera un sigillo») richiudibili (chiuse di default, tastiera/aria), titoli in griglia: meno «listone» e meno ripetizioni. Sola lettura: nessuna soglia, ricompensa o meccanica nuova.
3. **Friends** — nuovo `friends3/fe4.css`: targa di coppia, avatar con doppio anello metallico (oro per sé, azzurro per il partner), nomi serif, KPI con barra colorata, schede con filetto, navigazione attiva sottolineata; regole di rete, privacy, consenso, epoche FC invariate.

## Invarianti verificati
XP, PC, ranghi, soglie, ricompense, Rune, salvataggi, autenticazione, motori Draft/Quiz, `quiz2/core.js`, `missioni2/core.js`, `friends3/net.js|act.js|f4.css`, regole Firebase FC, palette: **file protetti non modificati** (`tests/fe4_test.py`, `git diff HEAD`). Nuove preferenze solo locali, fuori da profilo/backup/sync. Nessuna dipendenza, nessun asset non autorizzato, nessun servizio.

## Verifiche (Chromium EMULATO; sintetico)
`fe4_test` 43/43 (8 gradi distinti, cornice su fronte/retro, targa, emblema, interruttore, reduced-motion, celebrazione una-tantum, nessuna scrittura su registri, nessun overflow a 390/820/1440, nessun errore JS, cruscotto e regole richiudibili). Guardie: T0 79/0, censimento ok, `tessera2_core` 13, `tessera2_ui`, `quiz_csp` 14/0, `f_arcade_csp` 0 violazioni, `e3_palette`, `q2_freeze`, `m5_ui` 52/0, `m2_ui` 31/0, `f13_open`, `f4_ui` 57/0, `f4_sync` 11/0, `f3_ui` 105/0, `fc_ui` 26/0, `a7` (Home/Atlante), `fe2` 28/0, `fe3` 40/0, packaging 21/21. Catture prima/dopo: `FE4_catture_prima_dopo.zip` (iPhone, iPad verticale/orizzontale, desktop; Tessera, 8 gradi, Missioni, Friends).

## Rubrica (autovalutazione, il giudizio è dell'utente)
Identità visiva 9 · Composizione 9 · Tipografia 9 · Coerenza cromatica 9 (palette invariata) · Gerarchia 9 · Usabilità 9 · Responsive 9 · Animazioni 9 (leggere, disattivabili) · Cura dei dettagli 9 · Accessibilità 8,5 (contrasto della targa non misurato su tutti i temi). Media indicativa ≈ 9.

## Limiti onesti
- Nessun Safari/iPad reale, nessun due-account reale, nessuna misura di fps su dispositivo: effetti olografici valutati solo a vista in Chromium emulato.
- Il **tema chiaro** non è stato verificato in modo significativo (l'app resta scura con `color_scheme=light` nell'emulazione): targa e cruscotto usano colori pensati per il tema scuro; da collaudare.
- Nessun fixture con profilo vuoto/estremi per la celebrazione oltre ai casi testati; nessuna schermata Friends con dati reali (SDK finto).
- `friends3/fe4.css` è catturato dalla cache dinamica (come `f4.css`), non precaricato in install.
- R-001 e riserve precedenti invariate; collaudo Apple, due account e dati reali restano a cura dell'utente. Dopo l'approvazione: aggiornare TVA Design System e skill TVA.

File: `tessera2/fe4.js`, `tessera2/combo.js` (hook), `missioni2/fe4.js`, `missioni2/missioni2.js` (hook), `friends3/fe4.css`, `friends3/ui.js` (link), `sw.js`, `index.html` (build), 3 pagine Draft (build), `tests/fe4_test.py`, `tools/fe4_shots.py`, 3 skill FE.4.
