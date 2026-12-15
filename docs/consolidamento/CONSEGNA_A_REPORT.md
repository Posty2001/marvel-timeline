# Consolidamento Premium — Consegna A (15/12/2026) — build `20261215-1200-ca1`

Stato: **IN TEST, in attesa di collaudo e approvazione; NON completata.** Collaudo funzionale Friends F4 NON dichiarato superato. Consegne B–F non anticipate.

## A1 — Design System globale (runtime)
- `assets/tva-tokens.css`: token `--tva-*` (antracite, oro, ambra, bordeaux, semantici, tipografia Spectral/IBM Plex Mono/sistema, spaziature, raggi, movimento, z-index, safe-area, bersagli 44 px). Tema **scuro predefinito**, chiaro e auto (`data-tva-theme`). 
- `assets/tva-ui.css`: componenti `.ds-*` (pulsanti, carte, tab, barra inferiore, menu, modale, ricerca/chip/campi, tabelle, distintivi, progresso, toast, stati vuoto/caricamento/errore/bloccato, layout per 4 formati, focus visibile, reduced-motion, forced-colors). Prefisso `.ds-` perché `.tva-*` è già usato da componenti esistenti.
- `assets/tva-ds.js`: `window.tvaDS` (tema con preferenza locale `tva-ds-theme`, non in profilo/backup; toast via `textContent`).
- **Additivo:** nessuna schermata esistente adotta ancora i token → nessun cambiamento visivo (confronti sotto). Adozione sistematica = Consegne B–F, dopo l'approvazione grafica. Il tema classico (`#darkModeToggle`) è indipendente.
- Contrasto WCAG AA: 18 coppie × 3 temi ≥ 4,5:1, focus ≥ 3:1 (`python3 tests/ca_ds_test.py`, 15/0).

## A2 — Sicurezza essenziale
Vedi `CONSEGNA_A_REPORT_SICUREZZA.md` e `CONSEGNA_A_REGISTRO_DIPENDENZE_SDK.md`: SDK classici locali con SRI (byte-identici a npm), gstatic e firestore fuori dalla CSP, 2 difetti reali sui sink HTML corretti, 61 sink dinamici revisionati + guardia, Firestore dormiente censito. Regole Firebase, baseline e lockfile invariati.

## A3 — Fondamenta tecniche
- Nessuna duplicazione: SDK in una sola copia; un solo set di token. Frammentazione misurata (`python3 tools/ca_css_census.py`): 23 blocchi `<style>` / ~591 KB di CSS inline in `index.html`, 283 colori esadecimali distinti; **riduzione progressiva rimandata a B–F** (si fa sezione per sezione migrando ai token, non con una riscrittura del monolite).
- Peso pacchetto Netlify: prima `20261214-2230-f4` 16.786.610 B / 886 file → dopo **16.794.303 B / 889 file** (+7.693 B ZIP, +3 file: token, componenti, API). Offline: SW precache aggiornato; `sw_cold_offline_test` e `cold_offline_check` del packaging superati.
- Usabilità del DS per B–F verificata: la pagina `docs/consolidamento/ds/anteprima.html` usa solo i file runtime reali.

## A4 — Anteprime
`docs/consolidamento/ds/anteprima.html` (apribile da file; `?t=dark|light|auto`) e schermate nello ZIP di audit (`anteprime/`, non nel repository per il peso) (scuro/chiaro × iPhone 390×844, iPad vert. 820×1180, iPad orizz. 1180×820, desktop 1440×900): palette, tipografia, pulsanti, carte, navigazione, menu, modale, ricerca/filtri/moduli, tabella, toast, stati di sistema. Audit: nessun overflow orizzontale, nessun bersaglio < 35 px. Confronti prima/dopo nello ZIP di audit (`confronti/`) (Home 4 formati: 0,1–0,2 % pixel, rumore di animazione dell'intro) e Tessera (16 schermate: 0,0 %). **Limite:** Chromium emulato, non Safari/iPad reali. Valutazione estetica = dell'utente (con ChatGPT) prima dell'estensione sistematica.
Rubrica 10 criteri (autovalutazione, non sostituisce l'approvazione): identità 9 · composizione 9 · tipografia 9 · coerenza cromatica 9 · gerarchia 9 · usabilità 9 · responsive 9 · animazioni 8 (solo stati/ingresso modale/toast) · cura dei dettagli 9 · accessibilità 9.

## A5 — Regressioni (eseguite davvero, Chromium emulato, SDK Firebase FINTO dove previsto)
| Area | Esito |
|---|---|
| Tessera T0 (ora G8 per le modifiche dichiarate) | 74 PASS / 0 FAIL |
| `tessera_censimento --verifica`, `tessera2_core_test.js`, `tessera2_ui_test.py` | superati |
| CSP Quiz `quiz_csp_test` | 14/0 |
| Friends aperto dalla Home reale `f13_open_test` | 98/0 |
| Friends f1_ui, f11_ui, f12_ui, f2_ui, f2_open, f2_backup_ui, f3_ui, f4_ui, f4_sync (11/0), core f2/f3 | superati |
| Missioni m0–m5, Atlante a5_ui / a7 (110), Quiz q1 core, q4, q5, q6, q7dp (36/0) | superati |
| Packaging 21/0, SW offline a freddo | superati |
| Guardie Consegna A (`ca_ds_test`, `ca_innerhtml_guard`) | superate |
Eventi: (1) T0 G3 falliva per le modifiche dichiarate → aggiunta guardia G8 che ammette SOLO quelle (SDK locali+SRI, CSP, link DS, 2 escaping). (2) f2/f3/f4 UI fallivano perché l'SDK reale locale sovrascriveva l'SDK finto: artefatto di test (prima gstatic era bloccato dal proxy), corretto nei test; in produzione Friends riusa l'SDK condiviso (`haveSdk()`). (3) `a7_test` ha dato 1 FAIL temporale (long task 757 ms > 700) sotto carico concorrente; rieseguito da solo: superato.
**Non eseguiti:** Arcade e Miss Minutes suite dedicate (nessuna modifica; stessi file), emulatore ufficiale regole (regole invariate), Safari/iPad reali, due account reali, Firebase TEST reale (403 dalla sandbox).

## Riserve aperte
R-001 (privacy ascoltatori Friends, obbligatoria prima della release) · R-006 parziale (`unsafe-inline`) · F4 collaudo funzionale reale da confermare (tessere, chat, Match Film, persistenza) · verifiche Apple reali · verifica gstatic non possibile · revisione sink dinamici non tracciata fino alla sorgente per i meno rischiosi · D-ARC-1 (build mostra ancora 5 giochi: Consegna Arcade).
