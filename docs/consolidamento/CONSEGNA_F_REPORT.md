# Consegna F — Release Candidate consolidata `20261223-1500-rc1` (23/12/2026)

**Stato:** IN TEST, in attesa di collaudo reale e approvazione. **Non** è una release: nessun deploy, produzione e `main` intoccati, nessuna nuova funzionalità, nessun restyling riaperto. Budget ricorrente: 0 €/mese previsto (limite 1 €). Consegna E congelata con riferimento build `20261223-0500-e4`, commit `78b5680`.

## 1. Cosa è cambiato rispetto a e4 (runtime)
Una sola modifica runtime: **Content-Security-Policy restrittiva** (`default-src 'none'`, solo risorse locali, nessun host esterno) nelle tre pagine Arcade attive (hub, Who Am I?, Draft). L'audit statico ha mostrato che erano le uniche pagine attive senza CSP. Nessun dato, motore, XP, ricompensa, grafica o chiave di salvataggio è cambiato. Time Crisis ed Escape (fuori dal deploy, D-ARC-1) non sono state toccate.

## 2. Revisione finale — esito per area (eseguito in questa consegna, Chromium emulato)
| Area | Controlli eseguiti | Esito |
|---|---|---|
| Sicurezza | `tools/rc_static_audit.py` (nuovo, solo lettura: 102 file runtime) → nessun segreto, `eval`, `new Function`, Firestore, script esterno senza SRI; Friends solo su `tva-friends-test`; `ca_innerhtml_guard` (sink 61, rivisti 59, nuovi 0); `quiz_csp_test`; nuovo `f_arcade_csp_test` (0 violazioni, flusso Draft con CSP) | Verde. Nota: l'`apiKey` web del progetto Firebase legacy è pubblica per progetto (la protezione sta nelle regole) |
| Offline / cache | `sw_cold_offline_test`, `tests/arcade/offline` (10/10), crawl + offline a freddo del packaging | Verde |
| Dati / backup / migrazioni | `m0`, `q1`, `q11`, `q5` core; `f2_backup_test`, `c5b_backup` (10/0), `r3_backup`, `f2_backup_ui`, `c1_migrazione30`, `f2_t3_migrazione` | Verde |
| Sync / Friends | `fc_queue_test` 63/0, `r001_client_test` (8 gruppi), `f1/f2/f3_core`, `f4_sync`, `f13_open` | Verde (simulatore/Chromium: NON sostituiscono emulatore ufficiale né due account reali) |
| Accessibilità | `tessera_contrasto_t91` (0 misure sotto 4,5:1 su 12 sfondi), `m52_contrasto`, `c4_contrast` (0 FAIL), bersagli/overflow nelle suite UI | Verde |
| Regressione funzionale | T0 78/0 + censimento, `a7`, `d`/`d3`/`d4`, `tessera2_ui/core`, `a5`, `m2_ui` 31/0, `m3_core`, `m5_ui` 52/0, `b2` 120/0, `r3_ui` 0 FAIL, Quiz `q6_ui`/`q7_ui`/`q7dp`, Arcade (hub 13, int1 13, ux 20, ritratti 25, draft3 97), `e3_palette`, `e4_recluta`, `b4`/`b6` | Verde |
| Prestazioni | `tools/rc_perf_probe.py` (nuovo; mediana di 3 avvii, Chromium emulato, nessuna limitazione CPU/rete, server locale) | Vedi §3 |

Non rieseguite perché il codice che toccano non è cambiato dall'ultima esecuzione verde (protocollo token): Atlas a70 (`a3`, `a5_ui`), `q2_freeze` (rieseguito in batteria 1, verde), Miss Minutes.

## 3. Prestazioni misurate (emulate, indicative)
| Pagina | DCL / load (ms) | Long task (n · somma · max ms) | Heap JS | Richieste · peso |
|---|---|---|---|---|
| Home iPhone 390×844 | 1004 / 1118 | 4 · 954 · 446 | 22 MB | 50 · 11,3 MB* |
| Home iPad 820×1180 | 953 / 1111 | 10 · 1309 · 429 | 26 MB | 50 · 11,3 MB* |
| Hub Arcade | 71 / 81 | 0 | 1 MB | 9 · 0,4 MB |
| Quiz | 271 / 271 | 2 · 246 · 142 | 22 MB | 21 · 5,5 MB |
\* Il server di prova non comprime e non onora `Range`: la voce comprende due volte `index.html` (4,66 MB), ma la seconda è il controllo di build che legge solo i primi 8 KB e interrompe (`readHead`, `Range: bytes=0-8191`): **non è un doppio scarico reale** (verificato: trasferimento di 300 B). Su iPhone reale i long task saranno più lunghi (CPU più lenta): è la misura da raccogliere nel collaudo; nessuna ottimizzazione è stata applicata senza una misura reale (nessun restyling/ristrutturazione del percorso di avvio).

## 4. I tre test preesistenti falliti + due emersi (causa radice, nessuna toppa)
- `b2_test` T12: obsoleto — dopo F1.3 l'ingresso dalla barra apre `f3Root` (Friends 3.0), non `tfRoot`; il test ora accetta il nuovo ingresso. App invariata (120/0).
- `r3_ui_test` B21: la richiesta all'avvio verso il feed TVA Live `…/tva-live-scheduler/v1/` è approvata ed è già in `connect-src`; il test non la ammetteva. App invariata.
- `m51_ui_test` O14: ora 24/0 (intermittente nelle esecuzioni precedenti; non riprodotto, **non** dichiarato risolto per causa: monitorare).
- `m2_ui_test` #13/#15 (preesistenti da M2): causa trovata — il test sommava tutto l'XP v2, ma con i titoli seminati si completa anche un Rapporto del giorno (+5 XP legittimo, M1). Ora conta solo i capitoli: 31/0. Nessun difetto dell'app.
- `q5_core_test`: guardia storica «nessun file modificato rispetto a q4» resa obsoleta dalle consegne successive autorizzate → ristretta ai nuclei Quiz/Missioni e al catalogo Q2 (Atlas/Tessera/Arcade/Miss Minutes hanno le loro guardie).
- Dipendenze d'ambiente nei test (percorsi fuori repository): `c4_contrast`, `tessera_contrasto_t91` corretti.

## 5. Riserve
Classificazione completa in `CONSEGNA_F_RISERVE_CLASSIFICATE.md`. **Bloccanti per la pubblicazione (restano aperti, servono prove reali o decisioni dell'utente):** R-001/R-046/R-005 (due account reali), collaudo Apple reale (R-023 e correlate), integrità dei dati reali (R-010), decisioni R-044/R-045. Tutto il resto = chiuso in TEST o limitazione accettabile documentata. Rinviati per tua decisione: HUD «Agente sul Campo» (contratto non approvato), Obiettivi personali (nessuna espansione).

## 6. Cosa NON è stato eseguito
Safari/iPad/iPhone reali; due account Firebase reali; emulatore ufficiale Firebase (le regole FC risultano già pubblicate su TEST dall'utente, non ri-verificato; non ripubblicare); misure di consumo batteria/temperatura; VoiceOver; qualunque deploy.

## 7. Artefatti
Checklist `CONSEGNA_F_CHECKLIST_COLLAUDO_REALE.md`; rollback `CONSEGNA_F_PIANO_ROLLBACK.md`; riserve `CONSEGNA_F_RISERVE_CLASSIFICATE.md`; strumenti nuovi `tools/rc_static_audit.py`, `tools/rc_perf_probe.py`; guardia `tests/f_arcade_csp_test.py`. ZIP `NETLIFY_TEST_20261223-1500-rc1.zip` (dettagli nel report di packaging).

## 8. Pacchetto
`NETLIFY_TEST_20261223-1500-rc1.zip`: 15,15 MB, 885 file, 0 errori, 1 avviso (crawl: `index.html` ERR_ABORTED). Ipotesi coerente con la misura di §3 (non dimostrata): l'interruzione è la lettura a intervallo (`readHead`) del controllo di build, annullata di proposito dopo 8 KB; il file è presente nel pacchetto. Verifiche sull'ZIP estratto eseguite dal Packaging System (completezza, riferimenti statici, Service Worker, crawl dinamico, offline a freddo). Build RC precedente stabile: e4 (`NETLIFY_TEST_20261223-0500-e4.zip`).
