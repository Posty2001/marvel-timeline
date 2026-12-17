# Consegna C — C3 «Completamento grafico cumulativo» (17/12/2026, build `20261217-2000-c3`)
**IN TEST, in attesa di collaudo Apple, due account reali e approvazione. Consegna C NON completata. R-001 NON superata (dipende solo dal collaudo ufficiale FC dell'utente).**
Regole FC c2.1 **non toccate**: `firebase/friends3-kit/fc/` identico (`make-rules.mjs --check` ok, `manifest-fc.mjs --check` ok, SHA regole `0602328c…eef1`). Nessun nuovo prototipo statico: sono stati implementati i sette punti autorizzati.

## Realizzato
1. **Atelier a tre colonne** (≥1180×600: iPad orizzontale e desktop): carta + «Livelli attivi» | catalogo | colonna destra «Combinazioni» (`#t2Aside`). Sotto i 1180 px nulla cambia (scheda «Combinazioni» come prima; si torna alla scheda ridimensionando). CSS iniettato da JS (`combo.js`), `tessera2.css` identico alla baseline (G4).
2. **Matrice di compatibilità onesta** (✓/◐/✕/–): calcolata sul dry-run reale `constrain`/`realOk` con ciò che l'utente ha sbloccato oggi — ✓ usabile, ◐ applicabile in parte (gli elementi non sbloccati restano come prima), ✕ non ancora sbloccato, – non impostato. Nessuna regola di «riduzione» inventata (i 930 abbinamenti misurati restano: 720 applicate, 210 rifiutate per sblocco, leggibilità OK in tutti).
3. **Miniature**: ogni combinazione salvata mostra la propria carta (stessi componenti, elementi bloccati non applicati) con stato Completa/Parziale/Bloccata.
4. **Friends rev.3**: testata + **barra a schede orizzontale** su tutti i formati (la rail F4 è superata, nessun elemento/gestore cambiato), «Insieme» con due carte affiancate e simbolo del Nexus al centro, livello e azioni «Apri la tua/sua Tessera» (solo dati già disponibili; «sua» = schermata «Le Tessere»).
5. **Layout dedicati ai 4 formati** (390×844, 820×1180, 1180×820, 1440×900) e **6. tre temi** (scuro/chiaro/auto): 96 schermate prima + 96 dopo, audit overflow/tap/fuori schermo = 0.
7. **Confronti prima/dopo**: `docs/consolidamento/consegna-c3-impl/` (12 confronti chiave + audit; il set completo da 96 si rigenera con `tools/cc_shots.py` + `compare_shots.py`). La chat iPhone cambia >25 % perché la barra passa dal fondo alla testata (voluto).

## Non fatto / limiti (dichiarati)
- **Non implementati**: riquadri-categoria con icone dell'Atelier e le sezioni di Insieme che richiedono dati/regole inesistenti (affinità 40/40/20 in Insieme, «Campi condivisi», «Match in attesa», «Raccolte condivise» nel cruscotto): nessun dato inventato; restano riserva di Consegna C/F4.
- Storico delle epoche tra dispositivi: **riserva obbligatoria**, richiede una modifica delle regole, solo dopo un collaudo FC positivo.
- Chromium emulato ≠ Safari/iPad reali; due account reali e collaudo ufficiale FC non eseguiti.
- Modifiche a test esistenti (dichiarate): `f2_ui_test` (la barra sta sopra il composer: accettata come «non coperto»), `c1_combo_ui_test` (a ≥1180 le combinazioni sono in `#t2Aside`), G1 di `tessera_t0_test` (ammessa la sola riga marcata `/* C3 */`).

## Verifiche eseguite (esito)
T0 76/0 · censimento ok · `tessera2_core` 13 · `tessera2_ui` 110/110 · `c1_zorder` 11/0 · `c1_combo_ui` 30/0 · `fc_ui` 26/0 · `f2_ui` 110/0 · `f3_ui` 104/0 · `f4_ui` 57/0 · `f4_sync` 11/0 · `f13_open` 98/0 · `ca_innerhtml_guard` ok · nuovo `c3_ui_test` **114/114** · `release_packaging_test` 21/0. ZIP `NETLIFY_TEST_20261217-2000-c3.zip` 14,84 MB, 881 file, errori 0, 1 avviso crawl noto.

## Rubrica (autovalutazione, giudizio finale dell'utente)
Identità 9 · Composizione 8,5 · Tipografia 9 · Coerenza cromatica 9 · Gerarchia 8,5 · Usabilità 9 · Responsive 9 · Animazioni 8,5 (invariate) · Cura dei dettagli 8,5 · Accessibilità 9 (bersagli ≥44 px misurati, legenda testuale oltre ai glifi). Media ≈ 8,8: **sotto il target 9,5**, nessuna dichiarazione di obiettivo raggiunto.
