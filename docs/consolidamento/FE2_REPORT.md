# FE.2 — Atlante Final Evolution (26/12/2026, build `20261226-0400-fe2`)

**Stato: IN TEST, in attesa di collaudo Apple reale e approvazione. NON completata. R-001 APERTA. Nessun deploy, nessun costo, produzione intatta. FE.3 e FE.4 NON avviate.**
Base: build FE.1 `20261226-0155-fe1` (commit `db5989c`). Chromium emulato (iPhone 390×844, iPad 820×1180, desktop 1440×900; temi chiaro/scuro): **non** Safari/iPad reali.

## 1. Sigillo 3 «Agente sul Campo» (approvato dall'utente)
`missioni2/evolution.js`: sigillo 3 = **5 completamenti + 2 giochi diversi** (prima 3). Sigilli già ottenuti mai revocati; ledger idempotente `evo-sig-agente-N`; 0 XP/PC nuovi.
`tests/m3_core_test.js` (20/0): nuovo utente Quiz+Draft con 5 completamenti ottiene il sigillo; 4 completamenti o un solo gioco no; utente esistente a 3 giochi lo conserva senza ricompense doppie; storico Who/Time Crisis conteggiato; rosso-verde verificato sul codice precedente.

## 2. Strumenti e skill
- Disponibili e usati: Playwright (Python), `agent-browser` (presente, non necessario), script TVA (`fe2_shots.py`).
- Verificati solo con `npm view`, **NON installati** (kit: niente installazioni automatiche): axe-core (MPL-2.0), Chrome DevTools MCP, Context7. Rete della sandbox limitata (403 attesi su TMDB/github.io/gstatic/Firebase).
- Skill integrate (solo FE.2, senza sovrascritture): `tva-atlas-dossier`, `tva-miss-minutes-ux`, `tva-multiverse-visualization`. Skill FE.3/FE.4 **non** integrate.

## 3. Interventi (solo presentazione; dati, ID, XP, salvataggi, motori invariati)
| Area | Prima (misurato) | Dopo |
|---|---|---|
| Dossier iPad/desktop | contenuto in una colonna da ~387 px, metà schermo vuoto | pannello attivo a tutta larghezza (griglia `auto-fit`, `d.css`) |
| Dossier azioni | pulsanti a capo casuale | ordine: TVA Nexus (primario) → Percorso → Preferito/Raccolte → Miss Minutes |
| Dossier testo | «Odin (id-odin)» con ID tecnico | solo nomi, deduplicati (`a3.js`) |
| Dossier desktop | medaglia enorme | `max-width:min(560px,50vh)` |
| Nexus | pillole relazione sovrapposte ai nodi con 12 vicini | pillole solo con ≤6 vicini, altrimenti solo la relazione selezionata |
| Nexus/Mappa iPhone | segnaposto di ricerca troncato | testo breve sotto 560 px |
| Timeline | nessun avanzamento per sezione | barra «n / m visti» per sezione (sola lettura da `.watched`, nessuna chiave nuova; verde a sezione completa) |
| Miss Minutes | solo suggerimenti statici | sezione «Su ciò che stai guardando» con 3 domande quando è aperto un dossier (lettura di `tvaA3Ctx`, mai fuori dal dossier); gateway/motore/verificatore invariati |
Home e palette: invariate (decisione approvata). Focus-visibile e reduced-motion aggiunti ai nuovi controlli.

## 4. Verifiche eseguite (Chromium emulato)
- Nuovi: `python3 tests/fe2_test.py` **28/28**.
- Regressioni: T0 79/0, censimento OK; `d_test` 70, `d3` 114, `d4` 110, `fe1` 0 FAIL, `a7_test` exit 0, `a3_unif`, `at13d`, `f13_open`, `b2_home` exit 0; `m3/m4/m51/m5` 20/22/15/14 PASS; `ca_innerhtml_guard` 0 nuovi; `e3_palette`; `f_arcade_csp` 0 violazioni; `miss-minutes/tests/ui_viewport_test` 18/18; `release_packaging_test` 21/21.
- Audit visivo 78 catture prima/dopo (3 formati × 2 temi × 13 viste): 0 overflow orizzontale in entrambe, 0 errori; bersagli piccoli 185→185 (invariati, elementi di shell), testi troncati 585→572.
- **Problema a7 (long task su iPhone dopo l'apertura del catalogo): NON si ripresenta in questa build** (`a7_test` exit 0, «nessun long task > 700 ms» PASS). In precedenza era intermittente (109/110, causa non accertata): non dichiarato risolto, misura registrata come singola esecuzione sequenziale; eseguito in parallelo con altri browser va in timeout (carico del test, non dell'app).
- Nota di metodo: lanciare molti test Playwright in parallelo causa timeout di navigazione (carico sandbox), non difetti.

## 5. Rubrica a 10 criteri (autovalutazione, non sostituisce l'approvazione)
Identità 9 · Composizione 9 · Tipografia 9 · Coerenza cromatica 9,5 · Gerarchia 9 · Usabilità 9 · Responsive 9 · Animazioni 9 · Dettagli 9 · Accessibilità 9 → ~9,1/10. Giudizio finale dell'utente.

## 6. Limiti
Safari/iPad reali, due account reali e locandine TMDB reali NON verificati. Osservatorio: rifinito solo nel Nexus/ricerca (la mappa era già a livello D4). Skill FE.3/FE.4 e relativi kit in attesa di autorizzazione.

## 7. File modificati
`missioni2/evolution.js`, `tests/m3_core_test.js`, `atlante2/{a3.js,d.js,d.css}`, `assets/{tva-ui.css,tva-ds.js}`, `miss-minutes/{app.js,mm.css}`, `index.html`/`sw.js`/`arcade/draft/tattico/{index,g112,g113}.html` (solo tag build), nuovi `tests/fe2_test.py`, `tools/fe2_shots.py`, `.claude/skills/tva-{atlas-dossier,miss-minutes-ux,multiverse-visualization}/`.
