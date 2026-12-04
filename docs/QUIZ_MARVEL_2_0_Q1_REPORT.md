# Quiz Marvel 2.0 — Q1 «Architettura, migrazione, persistenza, backup/sync, compatibilità» — Report

Data 04/12/2026 · Build TEST `20261204-0130-q1` · Branch `test/tva-archives` · Stato: **IN TEST, in attesa di collaudo e approvazione; NON completata. Q2 NON avviata.**
Skill usate: tva-architecture, tva-data-guardian, tva-gamification (solo regole invariate), tva-performance, tva-release-engineering, verification-before-completion. Nessuna modifica grafica, nessun nuovo XP, Arcade escluso, produzione intatta, 0 €.

## 1. Che cosa è stato realizzato
| Punto richiesto | Esito |
|---|---|
| Fonte canonica unica (D2–D3) | `tvaquiz-lab-v1` = fonte di tutto ciò che ha già una forma legacy; `tvaquiz-v2` = fonte dei SOLI progressi nuovi. **Nessun dato in due copie**, quindi nessuna divergenza possibile tra i due salvataggi |
| Progressi del fallback non persi | La vecchia UI scrive solo v1 e v1 resta canonico: nulla da recuperare. L'archivio storico (`hist`) si riallinea a ogni salvataggio del Quiz e a ogni avvio dell'app |
| Migrazione idempotente e recuperabile | `sync()`: crea il marcatore (una volta) e archivia le partite; rieseguirla non cambia nulla; v1 mai riscritto (byte-identico, provato); copia di sicurezza `tvaquiz-v2-pre` (una volta, mai sovrascritta); `-bak` di v2; chiave illeggibile → recupero da `-bak`; chiave assente non resuscita dal `-bak` (azzeramento voluto) |
| Rollback senza perdite | Progressi legacy post-migrazione = in v1 (provato); registro nuovo di v2 resta salvato anche se la UI v2 viene disattivata |
| Backup / import / ripristino / sync / copia automatica / reset | `quizV2` in `PROFILE_OBJ_KEYS`: tutti i percorsi passano da lì (verificato nel codice: export, import, ripristino, sync cloud con `sostituisciProfilo`, copia automatica pre-import, confronto cloud, reset). Validatore che RIFIUTA (non ripara), protezione in sostituzione a unione monotona (nulla scende), campo assente = dato locale intatto. «Resetta tutto» elimina anche `-bak` e `-pre` |
| Storico esteso | Archivio fino a 8.000 partite (≈320 KB) in localStorage **dentro il backup generale per intero** (non un estratto). IndexedDB non usato in Q1 (decisione D5 recepita: ammesso solo con export/import/sync dell'INTERO contenuto) |
| D4 Missione Quiz | Elenco ESPLICITO di modalità valide in tre copie allineate e verificate da test (core v2, motore del Quiz `MISSION_MODES`, `missioni2/segnali.js` `QUIZ_MODI`). Per i dati esistenti il risultato è identico a prima; modalità nuove (Sopravvivenza, ripasso mirato…) non contano mai per errore; soglia 80 %, ≥10 domande, partita completata, conteggio univoco invariati |
| Duelli Friends | Generatore e cataloghi legacy invariati: hash golden di 40 semi (`legacy().genQuiz`) calcolato PRIMA delle modifiche e verificato dopo |
| Moduli congelati toccati | Solo le modifiche minime autorizzate da D5: `index.html` (chiave profilo, validatore/protezione, caricamento lazy, reset) e `missioni2/segnali.js` (whitelist D4). **`missioni2/core.js` non modificato.** Atlas, Tessera, Miss Minutes, Database, Evolution/Stagioni non toccati |

## 2. File
Nuovi: `quiz2/core.js` (nucleo puro, UMD), `tests/q1_core_test.js`, `tests/q1_ui_test.py`, `tools/quiz_q0_sim_carriera.py` (simulazione D7), questo report. Modificati: `index.html` (+ ~20 righe), `missioni2/segnali.js`, `quiz/index.html` (whitelist, caricamento del core, accodamento sync dopo il salvataggio), `sw.js` (precache `quiz2/core.js` + build), `tools/release_allowlist.json` (`quiz2/**`), `docs/QUIZ_MARVEL_2_0_Q0_PROGETTO.md` (decisioni recepite, D7 simulata), roadmap e `CLAUDE.md`.

## 3. Verifiche eseguite (output letto)
| Verifica | Esito |
|---|---|
| `node tests/q1_core_test.js` | **21/21** (nuovi) |
| `python3 tests/q1_ui_test.py` (app reale, Chromium emulato, profili sintetici) | **16/16** (nuovi) |
| Prova rosso→verde | whitelist D4 alterata in `segnali.js` → 2 test falliscono; rimozione della pulizia `-pre` nel reset → test 7b fallisce (difetto di privacy reale evitato); bug trovato dai test e corretto (limite dei timestamp nei valori del registro) |
| Missioni: `m0_core_test.js` 32 · `m1_engine_test.js` 31 · `m2_core_test.js` 12 · `m2_guard_test.js` 5 · `m0_ui_test.py` 17/17 | tutti verdi (collegamenti M0–M5.2b intatti) |
| Atlas `a5_test.js` 46 · Tessera `tessera2_core_test.js` 13 · `tessera_censimento.py --verifica` · `tessera_t0_test.py` **62/62** (incl. E1 blocco XP identico) | verdi |
| `release_packaging_test.py` 17 · `sw_cold_offline_test.py` 0 fail (offline a freddo, immagini 354/354) | verdi |
| `friends_test.py`, `f2_t3_quiz_ritorno_test.py` | **FAIL preesistenti**: identici sul commit precedente (`friends_test`: 3 FAIL su M6/PRIVACY legate al registro Missioni; `f2_t3`: locator `#hhPlayQuiz` assente). Non causati da Q1; non erano registrati in `KNOWN_FAILS.json` → da registrare/sistemare in una fase dedicata |
Limiti dichiarati: Chromium emulato, non Safari/iPad reali; la sincronizzazione cloud reale non è stata eseguita (nessun dato reale, `CLOUD_ENABLED` come da progetto): si è provato il codice comune `sostituisciProfilo`/`proteggiRegistri` che usano import, ripristino e sync.

## 4. Rischi verificati (richiesti prima di chiudere Q1)
| Rischio | Esito |
|---|---|
| Doppio salvataggio | Escluso per costruzione: nessun dato in due copie; test «v2 non contiene stelle/medaglie/titoli/sigilli/statistiche di v1» |
| Integrità dei dati | v1 byte-identico dopo sync ripetuti; v2 validato (rifiuta campi estranei, voci malformate, `__proto__`, caratteri di controllo, eccessi di dimensione); merge commutativo/associativo/idempotente su 300 casi casuali; nessuna voce scende (200 casi) |
| Retrocompatibilità | Backup vecchi senza `quizV2` lasciano il registro locale intatto; v1 invariato nel formato; vecchia UI funziona senza `quiz2/`; modulo non caricato → import di `quizV2` rifiutato con messaggio come per le Missioni (nessuna scrittura non protetta) |
| Ricompense | Registro permanente idempotente (prima registrazione vale); unione monotona; nessuna revoca |
| Quota/corruzione | `sync()` non lancia mai; quota piena → `ok:false`, v1 intatto |

## 5. Matrice requisiti Q1 (aggiornata)
| ID | Requisito | Stato |
|---|---|---|
| R01 | Progressi/stelle/medaglie/titoli/sigilli/serie/duelli/partite in corso preservati | Verificato (v1 invariato) |
| R02 | Missione Quiz ≥10 domande, ≥80 %, univoca, esclusioni | Verificato; D4 applicata con elenco esplicito |
| R03 | Nessun XP nuovo | Rispettato (nessuna ricompensa/XP aggiunti; `led` vuoto) |
| R04 | Duelli Friends e generatore legacy | Verificato (hash golden) |
| R22 | Offline a freddo | Verificato (`sw_cold_offline_test`) |
| R24 | Nessuna regressione sulle macro-fasi congelate | Verificato (suite sopra); 2 FAIL preesistenti non correlati |
| R26 | IndexedDB senza rompere backup/sync | Non usato in Q1; regola D5 fissata |
| R05, R09–R21, R23, R25 | Ruota, banca, modalità, campagna, prove, carriera, grafica | Non iniziati (Q2–Q7) |
| R27 | Obiettivi personali / non specificato | Non specificato, non inventato |

## 6. Non fatto / aperto (onestà)
- Nessuna UI v2, nessuna modalità nuova, nessuna ricompensa/PC (fasi successive). Il registro `led` è un contenitore vuoto con regole (`prefisso:id`, valore piccolo).
- Gli identificativi `rapida` e `ascesa` sono **riservati** nella whitelist D4 (oggi non esistono nel motore): da confermare in Q3.
- Tetto dell'archivio: 8.000 partite; oltre, le più vecchie verrebbero scartate in unione (a ~3 partite/giorno ≈ 7 anni). Compattazione = decisione futura se servirà.
- `KNOWN_FAILS.json` non include `friends_test` / `f2_t3_quiz_ritorno`: da registrare.
- Verifiche Apple reali (Safari/iPad) non eseguite: da fare dal collaudo.
- D7 (formula Carriera) non implementata e non approvata: simulazione in Q0 §10.

## 7. Prossima attività
Collaudo di Q1 sul tuo dispositivo (apri il Quiz, gioca una partita, esporta/importa un backup) e approvazione; solo dopo, Q2 «Database Expansion Quiz».
