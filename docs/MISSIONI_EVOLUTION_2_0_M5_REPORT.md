# Missioni ed Evolution 2.0 — M5 «Integrazione definitiva e consolidamento»

Build `20261203-2330-m5` (commit `cf0f34c`) · branch `test/tva-archives` · ZIP `NETLIFY_TEST_20261203-2330-m5.zip` (15,79 MB, 843 file, 0 errori; avviso preesistente «crawl index.html»). **IN TEST, in attesa di collaudo Apple e approvazione. NON completata.** Verifiche: Chromium emulato, NON Safari/iPad reali.

## 1. Navigazione definitiva
- Missioni è una sezione della Centrale TVA con **quattro schede dirette: Oggi · Campagne · Stagione · Evoluzione**. Eliminati il pulsante/passaggio «Centrale Operazioni» e l'overlay: i moduli v2 si rendono *inline* (host `.m2-emb`).
- Redistribuzione senza perdite: **Oggi** = Rapporti/Ordine/Obiettivi v2 + 4 missioni classiche (stessi id); **Campagne** = campagne v2 + Road to Doomsday; **Stagione** = Stagione v2 + Archivio sigillato (con storico classico `#cenArchive`); **Evoluzione** = specializzazioni, mandati, leggendari.
- Compatibilità: alias `attive→oggi`, `stagioni/archivio→stag`, `speciali→camp`, `openMission(rtd|saga|…)`, hash, `getState/setState`, tastiera (frecce/Home/End), stato conservato tra sezioni.
- Correzione trovata dai test: nella griglia a 2 colonne della Centrale su tablet le schede venivano compresse (Campagne 452 px, scroll orizzontale 1400>1180): ora occupano l'intera larghezza (`missioni2.css`), layout a due pannelli preservato. Corretta anche la sovrapposizione dell'intestazione «Capitoli · avanzamento» nelle colonne strette (`campagne.css`).

## 2. Archivio sigillato (catalogo §7, 8 voci × 10 XP)
Quattro viste: **Traguardi** (titolo sigillato finché non si apre, area sempre dichiarata) · **Operazioni** (campagne, Road to Doomsday, Ordini) · **Riconoscimenti** (ricompense Tessera ottenute + titoli Stagioni classiche) · **Storico** (totali e storico classico). Sola lettura: aprirla non assegna XP. Chiavi `arc-<id>` permanenti e idempotenti; riconoscimento retroattivo una tantum (`arc:init`); le voci **non generano sigilli di Stagione** né contano per altri mandati; nessuna voce legata a Quiz/Arcade (nessuna eccezione «solo prestigio» necessaria).
Effetto da sapere: la prima campagna conclusa vale ora 30+150 XP **+10** (voce «Ultimo capitolo»): previsto dal catalogo approvato; aggiornati i valori attesi dei test M2.

## 3. Consolidamento dati (caso «due dispositivi»)
Causa radice: il trasferimento classico→v2 (`sgu:1`) era *una tantum*, quindi missioni classiche arrivate da un altro dispositivo dopo l'unificazione non diventavano mai sigilli. Soluzione: **eredità continua** (`stagioni.js`): le missioni classiche non ancora registrate, di settimane ≤ attivazione, diventano sigilli ereditati (`sge:`/`sgs:`), max 9 contati, disgiunti da quelli già contati, idempotenti; il blocco classico +500 resta sospeso/gestito solo per una Stagione classica «matura» (`legacyMatura`), così non si perde un +500 legittimo né si duplica. Limite documentato: dopo l'unione delle banche l'ordine posizionale non distingue alcuni casi (cautela: nessun conteggio doppio, prevale la prudenza). Storico classico, XP, titoli e Stagioni festeggiate **intatti** (test E3).
Notifiche: corretto un difetto latente (i crediti Evolution comparivano come «Missione sostitutiva compiuta»); ora toast dedicato per l'Archivio.
Integrazioni verificate: Tessera (guardie T0), Timeline/Episodi (segnali M1), Atlante (a5_ui), Quiz/Arcade (nessun segnale da Arcade; Quiz solo come da catalogo), Variante Prima/Due Stagioni leggono solo `stg-<n>` v2 (decisione dell'utente: Stagioni classiche non contano; numerazione v2 riparte da 01).

## 4. Verifiche eseguite (esito fresco)
| Suite | Esito |
|---|---|
| `m5_core_test.js` (nuovo) | 14 PASS |
| `m5_ui_test.py` (nuovo: navigazione, alias, Archivio, due dispositivi, 320/390/iPad v/o) | 52 PASS |
| `m4_core_test.js` (+3 M5) / `m3_core` / `m2_core` / `m2_guard` / `m1_engine` / `m1_relkey` / `m0_core` | tutti PASS (22/18/12/5/31/1276/32) |
| UI adattate alla nuova navigazione: `b2_test` 121 · `m1_ui` 21 · `m1_veterani` 15 · `m1_a6` 3 · `m2_ui` 31 · `m3_ui` 38 · `m31_ui` 20 · `m4_ui` 42 · `m0_ui` 17 · `a5_ui` 17 | tutti OK |
| Guardie Tessera: `tessera_t0_test` 62/62 · `tessera_censimento --verifica` OK · `tessera2_core` 13 · `tessera2_ui` 110 | OK |
| `release_packaging_test` 17 · pacchetto: errori 0 | OK |
| Design System `visual_check.py` (Tessera, 3 viewport × 5 sezioni): nessun problema bloccante; confronto con baseline t91img 0,0–2,4 % pixel (dati/animazioni) | OK |
Modifiche ai test (spiegate): selettori nuovi (`.cen-stab`, niente overlay); `m1_ui`/`m1_veterani` misurano solo i crediti dei Rapporti (escludono evo-/camp-/cap-/arc-/stg-: già stale dal M2, `m1_veterani` falliva 11/12 prima di M5); `a5_ui` esclude la copia di sicurezza del registro Missioni; test M2 aggiornati al +10 d'Archivio. `d3a_test` non eseguibile (baseline `/tmp/claude-0/t/index.3c.frozen.html` assente: preesistente).

## 5. Grafica (TVA Design System)
Direzioni approvate conservate (Campagne 9,2 · Evoluzione 9,3 · Stagioni 9,4): nessun cambio a copertine, anello, sigilli. Rubrica 10 criteri (autovalutazione, il giudizio è dell'utente): identità 9 · composizione 9 · tipografia 9 · cromia 9 · gerarchia 9 · usabilità 9 · responsive 9 · animazioni 9 · dettagli 9 · accessibilità 9 (bersagli ≥ 44 px verificati). Screenshot: `docs/missioni2/m5/` (iPhone, iPad v/o, 4 viste Archivio).

## 6. Matrice requisiti M0–M5 → `docs/missioni2/M5_MATRICE_REQUISITI.md`
## 7. Limiti e decisioni aperte
- **Obiettivi personali** («I miei obiettivi», fino a 3, catalogo §1): **non implementati** in nessuna fase e senza specifica operativa → residuo, serve decisione/specifica.
- **Agente sul Campo** (Arcade): con Time Crisis rimosso e Multiverse Escape sospeso i requisiti «3–4 giochi diversi» diventano irraggiungibili per i nuovi utenti: **soglie NON modificate**; revisione programmata nella macro-fase Arcade; sigilli già ottenuti preservati.
- «Cinque sigilli» = sigilli di specializzazione (come nella simulazione approvata): da confermare.
- Contatore Stagioni: fonte canonica = registro v2 (`stg-<n>`).
- Verifiche Apple reali (Safari iOS/iPad, scroll, safe-area, PWA offline) da fare dall'utente.
- Quiz Marvel NON avviato; produzione non toccata; nessun deploy.
