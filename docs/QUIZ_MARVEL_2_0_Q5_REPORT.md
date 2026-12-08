# Quiz Marvel 2.0 · Q5 «Prove Supreme» — Rapporto tecnico

**Build TEST:** `20261208-2000-q5` · branch `test/tva-archives` · riferimento precedente: q4 (`dd8b8c4`) · piano: `QUIZ_MARVEL_2_0_Q5_PIANO.md` (D-Q5-1…5 confermate dall'utente, A3 riformulato dopo l'audit).
**Stato: IN TEST, in attesa di collaudo Apple reale e di approvazione. NON completata.** Nessun deploy. Q6/Q7 non anticipate.

## 1. Cosa è stato fatto (e cosa NO)
Le 9 Prove × 3 atti, la soglia 70, le medaglie 70/85/95, i punteggi, i pesi, i record e le ricompense sono **identici a q4** (test differenziale q4↔q5 su profili vuoto/medio/pieno/corrotto/v≠1). Non è stato aggiunto alcun XP, PC, ricompensa o segnale Missioni.

| # | Intervento | File |
|---|---|---|
| 1 | **Cerebro**: pool = profili legacy + profili Q2 a cinque indizi **validati** (328 ammessi su 344), categoria del boss privilegiata (gli altri solo se non bastano), nessun profilo né nome ripetuto nella partita; distrattori = le opzioni già presenti nel dato (nessun contenuto nuovo) | `quiz/index.html` (`bCer`), `quiz2/engine2.js` (`q5build`, `CFG.q5profiles`, `CFG.q5info`) |
| 2 | **Collegamenti**: centri distinti tra gli atti (`centerSeq` nel salvataggio della partita), ripetizione controllata solo a pool esaurito | `bLink`, `buildAct` |
| 3 | **Capienza dichiarata** `trialCapacity()`: controllo preventivo SENZA effetti (giochi-sonda locali, 8 semi × 3 atti); `startBoss` non parte se la Prova non è completabile; messaggio e pulsante disattivato nell'interfaccia | `trialCapacity`, `bossIntro` |
| 4 | **Marcatori `pv:<idBoss>\|pass\|gold\|legend`** nel registro permanente v2 (tempo reale + retroattivi) | `pvRealtime`, `pvRetro`, `pvRecord` |
| 5 | **`reconcileMarkers()`** per `cp:` e `pv:` con verifica della scrittura, nuovi tentativi, riavvio dopo ripristino | `reconcileMarkers`, `q2note`, evento `storage` |

Non toccati (hash/diff verificati nel test): `quiz2/core.js`, `missioni2/core.js`, catalogo Q2 (`quiz2/data`), Ruota, Tessera, Atlas, Miss Minutes, Arcade, Friends, `missioni2/segnali.js`.

## 2. Difetto preesistente scoperto (da dichiarare)
La misura di capienza del piano (315/324) era **sovrastimata**: contava un atto come costruito anche quando `trialCur` restituiva l'atto precedente. Corretto il controllo (`c.act === a`): **306/324**. Con «già visti» e **nessun titolo visto** non sono completabili né l'Ultimatum né il **Giudizio** (il suo atto 2 contiene un Ultimatum): il Giudizio partiva ma restava **bloccato all'atto 1** (`trialAdvance` annulla l'avanzamento). Ora entrambi sono dichiarati non avviabili PRIMA dell'avvio, con motivo e senza deroga automatica (D8 intatto). Da 10 % di titoli visti in su tutte le Prove sono costruibili (`docs/quiz5/capienza_parziale.tsv`, 0/10/25/50/75/100 %).

## 3. Decisioni di progetto
- **Chiavi dei marcatori**: il registro ammette solo `[A-Za-z0-9_.|-]` dopo il prefisso → `pv:boss-mcu|pass` (non `pv:boss-mcu:pass`).
- **Valore** `{ts, l, u, sc[, rt]}`: `l` Leggenda 1/0, `u` senza tempo 1/0, `sc` punteggio. **`-1` = non ricostruibile** dai dati storici (mai inventato), `ts:0` = istante ignoto, `rt:1` = registrato a posteriori.
  - *pass* = primo superamento normale; *gold* = primo totale ≥ 95 in qualsiasi modalità; *legend* = Leggenda **≥ 85** (il flag legacy `legendDefeated`, a ≥ 70, non viene toccato né usato come prova).
  - Retroattivo: pass da `defeated` (ts = `first` reale); gold da `bests` (flag noti solo se una sola chiave ≥ 95) o medaglia oro/multiverso (flag ignoti); legend da `bests` Leggenda ≥ 85 o ricompensa di Leggenda reclamata (ts = istante reale).
- **Riconciliazione**: scrive solo ciò che manca (il registro è una-tantum: non sovrascrive e non cancella mai); stato `ok` solo se la scrittura si dichiara riuscita **e** ogni chiave attesa risulta presente. Altrimenti `errore` / `incompleto` / `in-attesa`, nessun completamento falso, nuovo tentativo al prossimo salvataggio (fino a 5, con attesa crescente), a ogni avvio (`init`) e quando il registro cambia in un altro documento (evento `storage`).
- **Collegamenti**: il pool tematico (boss Spider) ha **6 centri** (non 7: dato misurato) per 9 round → la non-ripetizione assoluta è impossibile; garantiti: nessun centro ripetuto nello stesso atto, nessuna ripetizione consecutiva, ripetizione solo se nessun centro tematico utilizzabile per quell'atto è ancora libero.
- **Cerebro, pool reale**: X-Men 14 legacy + 39 Q2 = **53** (il «54» del piano era prima della validazione).
- **Spoiler**: i profili Q2 non hanno il campo `spoil`; il dato mancante **non** è «senza spoiler». Esclusi con «già visti», ammessi con «moderato»/«libero» (limite dichiarato e registrato in manutenzione incrementale S1–S3).
- **Compatibilità**: partite salvate con q4 riprendono (stesso atto, stessi contenuti); `centerSeq` assente nei vecchi salvataggi = sequenza vuota.
- **Prestazioni**: il controllo preventivo costa 1–42 ms a freddo in Node (memorizzato per combinazione di impostazioni); su iPhone reale non misurato.
- **Piano 3B esterno non disponibile**: comportamento legacy e requisiti Q0 recuperati mantenuti, nessuna ricostruzione arbitraria.

## 4. Collaudo automatico (Chromium/Node, profili sintetici)
| Test | Esito |
|---|---|
| `node tests/q5_core_test.js` (A1–A7, nuclei protetti) | **60 PASS / 0 FAIL** |
| `python3 tests/q5_ui_test.py` (capienza, ripresa, `pv:` reali, 320/390/768, reduced-motion) | **23 PASS / 0 FAIL** |
| Regressioni q2_freeze, q1, q11 (core+capacity+ui), q3 (core, ui, offline), q4 (core, ui), m1, packaging (17), sw_cold_offline | **tutte verdi** (esclusa 1 guardia obsoleta di q2_test, registrata) |

| Criterio | Esito |
|---|---|
| A1 9 boss/27 atti/soglia/medaglie/record/ricompense identici a q4 | ✔ differenziale su 5 profili |
| A2 capienza (semi × modalità × spoiler) + nessun effetto del controllo | ✔ 306/324, 0 effetti su 108 controlli |
| A3 Cerebro/Collegamenti (riformulato), punteggi invariati | ✔ 80 partite ciascuno |
| A4 D8 uniforme, Q2 esclusi in «già visti», qualità profili | ✔ |
| A5 `pv:*` idempotenti, retroattivi onesti, 0 XP/ricompense | ✔ |
| A6 errori di scrittura, ripristino, corruzione, mai duplicati/cancellati | ✔ |
| A7 partita in corso | ✔ (Collegamenti, Cerebro, Giudizio) |
| A8 regressioni, hash dei nuclei | sezione 5 |
| A9 packaging | sezione 5 |
| A10 verifiche Apple | **NON eseguite**: elencate in `QUIZ_MARVEL_2_0_VERIFICHE_IN_SOSPESO.md` §C |

## 5. Regressioni e packaging
Esiti completi in `docs/quiz5/regressioni_q5.txt`. Pacchetto: `NETLIFY_TEST_20261208-2000-q5.zip` 16,52 MB (q4: 16,52 MB), 859 file, errori 0, avvisi 5 (i 5 crawl preesistenti `index.html` e `quiz2/*`, identici nel repository); verifiche sull'estratto (completezza, riferimenti, Service Worker, offline a freddo) superate; dimensioni invariate (+0,02 MB decompresso).

## 6. Criticità ereditate (tutte mantenute registrate)
1. Recupero marcatori `cp:` → **chiusa in Q5** (riconciliazione comune), da verificare su dispositivo (C5).
2. `m2_ui_test` #13/#15: causa non accertata, in `tests/KNOWN_FAILS.json`.
3. Veterani #9 intermittente. 4. Cinque avvisi del crawl. 5. Verifiche Safari/iPhone/iPad reali (§C). 6. Manutenzione Q2/Q3 (R1–R4, S1–S3).

## 7. Residui
Giudizio e Ultimatum non avviabili con «già visti» e nessun titolo visto (dichiarato); 3–4 ripetizioni di centri nei Collegamenti Spider (9 round su 5–6 centri distinti usabili), inevitabili; classificazione spoiler dei profili Q2 da fare; difficoltà/durata non misurate; nessuna verifica su Apple reale.
