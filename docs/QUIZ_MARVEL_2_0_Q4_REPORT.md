# Quiz Marvel 2.0 — Q4 «Campagna 90» · Rapporto tecnico

Build TEST `20261208-1500-q4` · branch `test/tva-archives` · **in attesa di collaudo Apple e approvazione; NON completata.** Q5/Q6/Q7 non avviate. Nessun deploy.

## 1. Realizzato
- 9 mondi, **90 livelli** (45 principali + 45 facoltativi), 270 stelle; +37 livelli facoltativi (§4.2 del piano), 53 esistenti invariati (hash legacy verificato da `tools/quiz_q4_campagna.py --verifica`), 9 boss invariati. `campaignVersion` 2.
- D-Q4-1 (C): soglie mondo invariate (0/3/6/10/14/18/22/26/45); **tutte** le stelle sbloccano i mondi, per i cancelli boss contano **solo** le stelle dei 53 livelli legacy (`worldStarsLegacy`, `bossState`).
- D-Q4-2: nessuna deroga automatica agli spoiler. Il livello non parte se la capienza è insufficiente (motivi dichiarati: `caricamento`, `filtri-non-caricati`, `capienza`), via percorso reale `ctxFor → pickOne → candWiden → candidates` con `fmt`/`tipo` del livello.
- D-Q4-3: nessuna ricompensa nominale nuova. Marcatori `cp:<levelId>` nel registro permanente v2 (`award`, idempotente), registrazione retroattiva dei livelli già completati senza XP, credito o ricompensa (`cpSync`).
- Formati: `fill` e `num` sono supportati nativamente → nessuna sostituzione. Validatore esteso (`fmt`, `tipo`, `q4`); etichette UI e filtri nel pannello livello («Percorso opzionale»); mappa con nodi facoltativi non sovrapposti a 320/390 px.
- Manifest Missioni `missioni2/data/quiz.json` rigenerato (90 livelli); eventi `liv`/`mondo` dipendono dal salvataggio, non dal manifest.

## 2. File
Modificati: `quiz/index.html`, `quiz2/engine2.js` (1 riga: `CFG.q3ready`), `missioni2/data/quiz.json`, `index.html`/`sw.js` (solo build). Nuovi: `tools/quiz_q4_campagna.py`, `tools/quiz_q4_capienza.js`, `docs/quiz4/capienza_livelli.tsv`, `tests/q4_core_test.js`, `tests/q4_ui_test.py`. **Non toccati:** `quiz2/core.js`, `missioni2/core.js`, catalogo Q2, Ruota, Tessera, Atlas, Miss Minutes, Arcade, Friends, `segnali.js`, `engine.js`.

## 3. Test (A1–A8)
| Suite | Esito |
|---|---|
| `node tests/q4_core_test.js` | 72 PASS (struttura, soglie C, boss, capienza, registro `cp:`, retroattività senza doppi crediti, manifest/segnali invariati) |
| `python3 tests/q4_ui_test.py` | 60 PASS (mappa 320/390/768, nessuna collisione nodi/etichette, filtri, messaggio capienza, retry/next) |
| Guardie `q2_freeze`, `q3_*`, `q1_*`/`q11_*`, `m1_*`, T0 Tessera, censimento | superate (§5 per le eccezioni) |
| `release_packaging_test.py` + ZIP | 0 errori, vedi §6 |

## 4. Capienza (`docs/quiz4/capienza_livelli.tsv`)
Sui 37 nuovi livelli, moderato: min 29 (multiverso-A1), mediana 151; libero: min 31. Con «già visti» esclusi, **13 livelli nuovi** hanno <10 candidati e non partono: mcu-A2, fumetti-A1…A4, spider-A2, xmen-A3, avengers-A1/A2, nonmcu-A2, animazione-A1/A3, varco-A4. Il minimo tra i giocabili è 21. Per D-Q4-2 non c'è deroga: il messaggio è dichiarato. **Non si garantiscono 3 partite senza ripetizioni** nei pool piccoli. Anche livelli legacy Fumetti possono bloccarsi sotto «già visti» per il nuovo gate (limite noto, vedi §7).

## 5. Fallimenti preesistenti (non causati da Q4)
- `m2_ui_test.py` #13 «capitolo I vivo: +30 XP» e #15 «nessun doppio credito 35»: identici sulla baseline q3f con stash di Q4; registrati in `tests/KNOWN_FAILS.json` (possibile dipendenza dalla data; M2 congelata, indagine in manutenzione).
- `m1_veterani_test.py` #9: flake di temporizzazione (anche sulla baseline); poi 15/15 due volte.
- Rumori sandbox attesi (403 proxy immagini, `CancelledError`).

## 6. Durata e pacchetto
Durata: 37 livelli × 4 min = **148 minuti extra stimati, non misurati**. Pacchetto `NETLIFY_TEST_20261208-1500-q4.zip`: 16,52 MB, 859 file, verifiche sull'estratto (completezza, riferimenti, SW, crawl, offline) senza errori; dettagli nel `.report.md`.

## 7. Limiti residui
- Emulazione Chromium soltanto: **nessuna verifica Apple eseguita** (B1–B9 in `docs/QUIZ_MARVEL_2_0_VERIFICHE_IN_SOSPESO.md`).
- Livelli Fumetti, profili e formati derivati bloccati sotto «già visti» (capienza), per scelta D-Q4-2.
- Rubrica grafica A7: baseline prima/dopo solo in Chromium; il giudizio estetico è dell'utente.
- «Agente sul Campo» (Time Crisis/Escape): da rivedere nella macro-fase Arcade.
- Assegnazione retroattiva dei trofei da `cp:` in Q6.
