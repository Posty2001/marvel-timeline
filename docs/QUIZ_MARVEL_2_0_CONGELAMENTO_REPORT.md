# Quiz Marvel 2.0 — Chiusura operativa e congelamento (09/12/2026)

Autorizzazione dell'utente (09/12/2026 11:19): chiusura operativa **con riserve documentate**. Questo documento è solo registrazione: nessun file del Quiz (motore, cataloghi, presentazione) è stato modificato.

## 1. Riferimento congelato
| Voce | Valore |
|---|---|
| Versione | Q7 Final Device Polish, build `20261209-1200-q7dp` |
| Commit build | `59da69b` |
| Branch di recupero | `release/quiz-marvel-2.0-q7dp` (pubblicato su origin) |
| Tag locale | `release/quiz-marvel-2.0-q7dp-approvata` (il push del tag è rifiutato dal server, come per i congelamenti precedenti) |
| ZIP | `QUIZ_MARVEL_2_0_APPROVATA_q7dp.zip` (copia identica di `NETLIFY_TEST_20261209-1200-q7dp.zip`, 16,59 MB; SHA-256 `235e5fa1…ccf472`) |
| Checkpoint documentale | `86bf413` (e successivi di questo intervento) |

## 2. Approvazione operativa
Registrata l'approvazione operativa delle fasi **Q0, Q1/Q1.1, Q2, Q3, Q4, Q5, Q6, Q7** (con Q7 Final Polish e Final Device Polish). «Operativa» = chiusura con riserve: **non** equivale a verifiche Apple complete né a risoluzione delle criticità elencate al §4.
Non modificare: `quiz2/*` (core, engine, formati, carriera, ui), `quiz/index.html`, catalogo Q2 (`python3 tests/q2_freeze_test.py`), Ruota (D11), `missioni2/core.js`.

## 3. Verifiche Apple effettivamente svolte (solo ciò che l'utente ha confermato)
- **iPhone, Safari, build q7dp** (collaudo dell'utente): Ruota 5/10; PC 0→7 nel riepilogo risultati; trofeo 2/5→3/5; persistenza dei progressi confermata.
- **iPhone e iPad (09/12, 11:09)**: collaudo generale con osservazioni su Arcade, Rankings, Tessera e rifinitura globale (registrate in roadmap §12 e fase 11). Tra queste, la distribuzione dell'Hub Quiz su iPad verticale è una **osservazione da migliorare**, non una verifica superata.
- **Collaudo VISIVO reale su iPad, verticale e orizzontale (confermato dall'utente il 09/12, registrato il 09/12 16:25).** Riguarda **solo l'aspetto e la disposizione** delle schermate su iPad reale; **non** costituisce verifica funzionale (persistenza, modalità di gioco, backup, offline, sincronizzazione), che restano non confermate. Le osservazioni già registrate (distribuzione dell'Hub su iPad verticale) restano **da migliorare** finché l'utente non indica diversamente; nessun esito aggiuntivo è stato comunicato e nessuno è dedotto.
- **Non confermati dall'utente e quindi NON dichiarati**: backup e ripristino con progressi Quiz, offline a freddo reale, collaudo delle singole modalità (Rapida, Ascesa, Sopravvivenza, Allenamento, Giornaliera, Campagna, Prove Supreme), quota di archiviazione Safari, sincronizzazione tra dispositivi.

## 4. Criticità e verifiche aperte (preservate integralmente)
| Area | Stato | Dove è documentata |
|---|---|---|
| Crescita delle chiavi `qp:` (strategia sostenibile del registro, senza compromettere la deduplicazione) | aperta | Q6 FINAL FIX report; roadmap |
| Fusione/limiti di `er:` e `qa:` (non monotoni tra dispositivi) | aperta, limite dichiarato | Q6 FINAL FIX report |
| Manutenzione incrementale Q2/Q3 (M1–M5, segnalazioni A1–A5, rinvii R1–R4) | aperta | `docs/QUIZ_Q2_MANUTENZIONE_INCREMENTALE.md` |
| Collegamenti Quiz ↔ Atlante (domanda→dossier) | aperta | manutenzione Q2/Q3, Q7 report |
| Collegamenti ai singoli episodi (domanda→episodio) | aperta | manutenzione Q2/Q3 |
| Classificazione spoiler dei profili a indizi | aperta | manutenzione Q2/Q3 (Q5) |
| Limiti del riepilogo PC nelle partite riprese (dopo riavvio il guadagno può risultare «non disponibile») | aperta, limite dichiarato | `docs/QUIZ_MARVEL_2_0_Q7_DEVICE_POLISH_REPORT.md` |
| Test Missioni ed Evolution problematici (`m2_ui_test` #13/#15, Veterani #9 intermittente) | aperta, causa non accertata | `tests/KNOWN_FAILS.json`, Q5 piano |
| `q4_core_test` A6 (1 FAIL preesistente non correlato), guardia `q2_test` obsoleta, sette avvisi crawl | aperta | report Q4/Q6/Q7 |
| Verifiche Apple reali (A–C di `QUIZ_MARVEL_2_0_VERIFICHE_IN_SOSPESO.md` + nuove di Q6/Q7) | aperte | `docs/QUIZ_MARVEL_2_0_VERIFICHE_IN_SOSPESO.md` |
| Obiettivo incrementale **10.000+ fatti verificati** (oggi 73 «verificata» su 4.791 domande; `quiz_q2_cert_incrementale.py`) | obiettivo permanente, NON raggiunto | roadmap; manutenzione M1 |
| Compattazione storico tra dispositivi, capacità fisica 3 MiB, quota esaurita Safari | aperte | Q1.1 report |
| B04 sostituto, soglie dei gradi (indicative, decise dall'utente) | decise; da rivalutare con dati reali | Q6 FINAL FIX report |

## 5. Design System e skill TVA
Aggiornati con le decisioni grafiche approvate del Quiz (v. `.claude/skills/tva-design-system/references/approved-decisions.md` e le sezioni «Stato 09/12/2026» delle skill pertinenti).

## 5. Conferma dell'utente (09/12/2026 16:25)
Congelamento operativo di Quiz Marvel 2.0 **con riserve** confermato dall'utente. Nessun file del Quiz modificato; le riserve del §4 restano aperte.
