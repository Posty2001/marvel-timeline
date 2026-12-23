# Consegna E4 — residui della Consegna E (23/12/2026, build `20261223-0100-e3` → `20261223-0500-e4`)

**Stato: IN TEST, in attesa di approvazione. Consegna E NON dichiarata «completata» finché non approvi; Consegna F NON avviata; nessun deploy; produzione e `main` intatti; R-001 APERTA.**
Verifiche su Chromium emulato (iPhone 390×844 e 320×568, iPad 820×1180 e 1180×820, desktop 1440×900). **Safari/iPad reali: NON eseguiti** (rinviati al collaudo integrato di F, come da tua indicazione).
Scope: solo i 6 residui richiesti. Nessun restyling delle sezioni approvate; D4.2, motori, dati, progressi, salvataggi, regole XP/PC/soglie, FC, baseline e lockfile invariati.

## 1. Hub Arcade uniformato alla palette TVA
- `arcade/index.html` (CSS inline) rimappato con `tools/arcade_palette_tva.py` esteso al hub; **la Ruota SVG del Quiz non viene toccata** (le parti `<svg>` sono escluse). 29 colori freddi → palette ufficiale.
- `arcade/hub-b.css`: accenti per gioco = oro (Quiz, Who Am I?), bordeaux/oro (Draft); tag, bordi, pulsanti, timbro «RISERVATO» e sezione «ultima simulazione» senza blu/viola/ciano. Illustrazioni (copertina Who Am I?, ritratti Draft, Ruota) invariate.
- Guardia: `tests/e3_palette_test.py` ora scansiona anche l'hub (stile calcolato iPhone/desktop); **rosso su sorgente precedente (29 residui; accenti viola #b98bff), verde ora (0)**.

## 2. Card dei giochi compattate
Altezza minima 15,5 → 12 rem su mobile (17 → 14 rem Quiz iPad verticale; 25 → 22 rem desktop), padding e spaziature ridotti, stesse tipografia e illustrazioni. Su iPhone 390×844 le **tre card sono ora tutte visibili senza scorrere** (fondo terza card 825 px < 844): ripristinato il criterio originale più forte in `tests/arcade/ux.py` (U1, che in E3 avevo allentato). Su altezze ≤ 640 px (es. 320×568) la descrizione cede il posto (tag, titolo, pulsante ≥ 44 px restano). Nessun overflow orizzontale su 4 formati.

## 3. Rankings — Modelli, Immagini, Cestino, Backup (+ «Statistiche»)
Rilevate e corrette 2 incoerenze reali (`assets/rankings-b.css`, solo presentazione):
- card di **Modelli** (e Cestino) con sfumatura blu-navy storica (`rgba(26,26,46) → rgba(24,43,56)`) → stesso materiale grafite delle altre card;
- testi di servizio di Immagini/Cestino/Backup/Modelli in **serif** (la regola globale del tema scuro impone Spectral ai paragrafi) → font UI (`!important` scoped a `.rk-root`, motivato nel CSS).
Nessun overflow orizzontale e nessun bersaglio < 36 px nelle 5 schede × 3 formati (misura in pagina). **«Statistiche» non esiste come sezione di Rankings** (le schede sono Archivio, Modelli, Immagini, Cestino, Backup; nessuna voce «Statistiche» nel codice): non l'ho inventata. Non osservati con dati: Cestino con elementi, Immagini con immagini caricate (solo stati vuoti nel sandbox).

## 4. HUD «Agente sul Campo» nell'Arcade
**Verifica: l'HUD NON è presente nell'hub** (né nel DOM né nel codice dell'hub); esistono solo le regole in Evolution (`missioni2/evolution.js`, 1/2/3 giochi diversi con Quiz incluso). Nel registro B risultava «approvato via contratto di sola lettura, da approvare prima dell'implementazione»: **non l'ho implementato** perché mi hai chiesto di verificare, non di aggiungere, e il contratto di lettura Missioni→Arcade non risulta approvato. Regole verificate invariate: `node tests/m3_core_test.js` e `b4_arcade_test.py` (esiti nella sezione 7). Per implementarlo servirebbe approvare il contratto (lettura dei marcatori `eva:` dal registro v2, nessun calcolo e nessun XP nell'hub).

## 5. Pulsante «Recluta» di Draft
Test nuovo `tests/e4_recluta_test.py` (5 formati): tutte le carte colpibili e sopra la barra a fine pagina, la prima offerta è preselezionata, il tocco cambia selezione, Recluta ≥ 44 px, conferma e turno avanza, seconda selezione ok → **nessun ostacolo operativo**. **Problema reale trovato:** su iPad orizzontale (1180×820) il banner decorativo spingeva le miniature delle altre offerte sotto la barra nella prima schermata (si vedeva solo la carta preselezionata). Corretto con una regola CSS (`@media (min-width:768px) and (max-height:900px){ body.playing main::before{display:none} }`, solo durante il draft). **Limite residuo:** su 320×568 (classe iPhone SE) le miniature restano sotto la piega, raggiungibili scorrendo (nessuna sovrapposizione a fine pagina).

## 6. Design System, skill TVA, registri
Aggiornati con le decisioni approvate (palette Arcade E3, Onnisciente separato, Miss Minutes nella Centrale, Rankings, correzione Obiettivi personali, lezioni di packaging/test): `tva-design-system` (approved-decisions, anti-patterns), `tva-architecture`, `tva-release-engineering`, `tva-performance`, `tva-gamification`, `tva-data-guardian`; sette registri del progetto.

## 7. Verifiche (eseguite)
Eseguite (Chromium emulato), tutte verdi: T0 78/0, censimento OK, `q2_freeze`, `e3_palette` (iPhone/desktop: who, draft, hub), `e4_recluta` (5 formati, 30 controlli), Arcade hub 13/13, int1 13/13, ux 20/20, offline 10/10, ritratti 25/25, draft3 97/97, `b4_arcade` 0 FAIL, `b5_rankings` 0 FAIL, `b6_mmfab` 0 FAIL, `m3_core_test` 19/0.
Rosso: `r3_ui_test` B21 (richiesta all'avvio verso il feed TVA Live; **identico su una copia pulita di HEAD** → preesistente, whitelist del test troppo stretta come già noto da t8rc). Pre-esistenti non correlati: `m51_ui_test` O14, `b2_test` T12.
Eseguita anche `f13_open_test` (exit 0). Non rieseguite perché il codice non è cambiato (protocollo token): a7, d3, d4 (index.html: solo build bump), quiz_csp/q7*/q6/m5.

## 8. Aperto (non fatto)
Apple reali (collaudo integrato F); HUD Agente sul Campo (serve contratto); Rankings con dati nel Cestino/Immagini; miniature Draft su 320×568 sotto la piega; Obiettivi personali (nessuna espansione senza specifica); soglie «Agente sul Campo» (revisione programmata); R-001/FC.
