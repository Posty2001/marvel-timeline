# Report esecuzione kit Friends 3.0 — F0 Security Audit — COLLAUDO UFFICIALE SUPERATO (49/49)
Data: 10/12/2026  Node: v24.21.0  npm: 11.19.0  Java: Temurin 21.0.13 LTS  firebase-tools: 13.29.1 (versione bloccata in package.json)  emulatore DB: v4.11.2  OS: Windows (PC dell'utente)
Comando: `npm test` (lint + emulatore ufficiale)  ·  `package-lock.json` generato sul PC dell'utente: sì — acquisito nel repository il 10/12 (SHA-256 in `BASELINE_F0.json`)  ·  `npm audit` allegato: no (32 vulnerabilità segnalate, analisi in riserva)

**Cronologia**: 10/12 mattina — 1ª esecuzione: errore di compilazione delle regole (`numChildren`), 0 test eseguiti. Corretto (vedi RUN.md). 2ª esecuzione (dopo numChildren): 48 voci, 38 PASS / 10 FAIL (9 `undefined` = bug dell'harness `adm()`, 1 = attesa errata di 14a). 3ª esecuzione (dopo PATCH_ROUND2, 10/12): **49 voci, 49 PASS, 0 FAIL, 0 skipped, 0 cancelled, 18924,3218 ms, exit code 0**; lint 63 espressioni, 0 problemi; backend = emulatore ufficiale. Esito riferito dall'utente e confermato dal terzo controllore sul log completo; il log non è nel repository.

Legenda: **Sim.** = eseguito sul simulatore (evidenza NON ufficiale, già compilata) · **Emulatore** = da compilare (PASS / FAIL / NON ESEGUIBILE).

| # | Test | Scritto | Sim. | Emulatore | Note |
|---|------|---|---|---|---|
| L | `npm run lint:rules` (compatibilità sintattica) | sì | PASS | PASS (ufficiale 10/12) | |
| C | Caricamento regole nell'emulatore senza errori | sì | n/d | PASS (ufficiale 10/12) | |
| 01 | creazione: solo e-mail verificata, coppia atomica | sì | PASS | PASS (ufficiale 10/12) | |
| 02 | invito monouso: creazione, richiesta, conferma congiunta, riuso negato | sì | PASS | PASS (ufficiale 10/12) | |
| 03 | invito scaduto rifiutato alla richiesta | sì | PASS | PASS (ufficiale 10/12) | |
| 04 | concorrenza: due richiedenti, conferme simultanee → un solo membro entra | sì | PASS | PASS (ufficiale 10/12) | |
| 05 | messaggi: autore/ts immutabili, nessun altro modifica, nessuna cancellazione fisica, tombstone | sì | PASS | PASS (ufficiale 10/12) | |
| 06 | reazioni e letture: solo la propria | sì | PASS | PASS (ufficiale 10/12) | |
| 07 | estranei: nessuna lettura né scrittura | sì | PASS | PASS (ufficiale 10/12) | |
| 08 | uscita: revoca immediata; riattivazione solo con doppio consenso, nuova revisione, senza blocco | sì | PASS | PASS (ufficiale 10/12) | |
| 09 | blocco: impedisce la riattivazione anche con consensi validi | sì | PASS | PASS (ufficiale 10/12) | |
| 10 | nessun terzo membro | sì | PASS | PASS (ufficiale 10/12) | |
| 11a | due cicli consecutivi: i consensi di un ciclo non valgono per il successivo | sì | PASS | PASS (ufficiale 10/12) | |
| 11b | chiusura: la revisione deve aumentare di 1; consensi solo a coppia chiusa e per se stessi | sì | PASS | PASS (ufficiale 10/12) | |
| 11c | la riattivazione richiede un partner registrato e non lo cambia | sì | PASS | PASS (ufficiale 10/12) | |
| 12a | blocco: taglia chat, reazioni, letture, contatore, archivio per ENTRAMBI; meta/block restano leggibili | sì | PASS | PASS (ufficiale 10/12) | |
| 12b | blocco: niente archiviazione, consensi o conferme; chi blocca può sbloccare, l’altro no | sì | PASS | PASS (ufficiale 10/12) | |
| 12c | blocco: dopo sblocco con coppia ancora attiva l’accesso riprende | sì | PASS | PASS (ufficiale 10/12) | |
| 12d | blocco: nessuna nuova richiesta/conferma di membri | sì | PASS | PASS (ufficiale 10/12) | |
| 13a | nessun membro/partner/invito consumato con scritture separate o parziali | sì | PASS | PASS (ufficiale 10/12) | |
| 13b | richiedente errato: nessuna richiesta, conferma di uno sconosciuto o join di un altro | sì | PASS | PASS (ufficiale 10/12) | |
| 13c | invito scaduto DOPO la richiesta: la conferma è rifiutata | sì | PASS | PASS (ufficiale 10/12) | |
| 13d | invito già usato / revocato / di un’altra coppia | sì | PASS | PASS (ufficiale 10/12) | |
| 13e | revoca: solo il creatore, mai su inviti usati; nessuna modifica di exp/pid/by | sì | PASS | PASS (ufficiale 10/12) | |
| 13f | durata massima 24 h effettiva e inviti solo per la propria coppia | sì | PASS | PASS (ufficiale 10/12) | |
| 13g | nessun invito per una coppia già completa; nessun nuovo partner | sì | PASS | PASS (ufficiale 10/12) | |
| 13h | membri immutabili: nessuna rimozione, sostituzione o riscrittura del nodo | sì | PASS | PASS (ufficiale 10/12) | |
| 13j | max 2 membri senza numChildren: solo creatore + partner, nessuna seconda conferma | sì | PASS | PASS (ufficiale 10/12) | |
| 13i | creazione: nessun «squatting» di una coppia altrui o orfana | sì | PASS | PASS (ufficiale 10/12) | |
| 14a | l’autore del messaggio non può toccare le reazioni altrui in nessun modo | sì | PASS | PASS (ufficiale 10/12) | |
| 14b | reazioni: solo proprie, valori ammessi, solo su messaggi esistenti e non eliminati | sì | PASS | PASS (ufficiale 10/12) | |
| 14c | risposte e reazioni restano coerenti con tombstone e modifiche | sì | PASS | PASS (ufficiale 10/12) | |
| 15a | modifica del testo: serve ed valido e crescente; ts/autore/risposta immutabili | sì | PASS | PASS (ufficiale 10/12) | |
| 15b | riscrittura dell’intero messaggio: stesso vincolo di autore, ts, ed, risposta | sì | PASS | PASS (ufficiale 10/12) | |
| 15c | messaggio eliminato: congelato, non ripristinabile né modificabile | sì | PASS | PASS (ufficiale 10/12) | |
| 15d | eliminazione logica: t deve diventare vuoto, del solo true, serve ed | sì | PASS | PASS (ufficiale 10/12) | |
| 15e | creazione: forma, id, ts, campi non ammessi, risposta esistente | sì | PASS | PASS (ufficiale 10/12) | |
| 15f | letture: solo il proprio indicatore, valore numerico non futuro | sì | PASS | PASS (ufficiale 10/12) | |
| 16a | contatore accoppiato al messaggio: nessun incremento o decremento isolato | sì | PASS | PASS (ufficiale 10/12) | |
| 16b | soglia 20.000: nessuna scrittura oltre il limite | sì | PASS | PASS (ufficiale 10/12) | |
| 16c | concorrenza alla soglia: due invii simultanei sull’ultimo posto → uno solo riesce | sì | PASS | PASS (ufficiale 10/12) | |
| 16d | ticket di archiviazione: solo membri, parametri validi, uno alla volta, non modificabile | sì | PASS | PASS (ufficiale 10/12) | |
| 16e | conferme: ciascun membro conferma solo per sé con l’hash del ticket | sì | PASS | PASS (ufficiale 10/12) | |
| 16f | cancellazione fisica: solo con ticket + doppia conferma, entro upTo e n, accoppiata al contatore | sì | PASS | PASS (ufficiale 10/12) | |
| 16g | «removed» non si azzera né si altera; il ticket si chiude senza perdere messaggi | sì | PASS | PASS (ufficiale 10/12) | |
| 16h | ripresa: dopo la liberazione controllata si può inviare di nuovo | sì | PASS | PASS (ufficiale 10/12) | |
| 16i | archivio inaccessibile a estranei/non verificati e a coppia chiusa | sì | PASS | PASS (ufficiale 10/12) | |
| 17 | userPairs: solo il proprio indice e solo per coppie di cui si è membri | sì | PASS | PASS (ufficiale 10/12) | |
| 18 | default negato: nessun percorso non previsto è scrivibile o leggibile | sì | PASS | PASS (ufficiale 10/12) | |

## Ipotesi da confermare
| Ipotesi | Confermata? | Note |
|---|---|---|
| 1 newData.parent() riflette l'intero aggiornamento multi-percorso | PASS (ufficiale 10/12) | 02, 04, 13a, 13j, 16a, 16f |
| 2 .validate degli antenati valutato; non valutato su null | PASS (ufficiale 10/12) | 13h, 14a, 15b |
| 3 .write propagato ai discendenti (reazioni separate) | PASS (ufficiale 10/12) | 14a |

## Altro
| Voce | Esito |
|---|---|
| `npm run sdk`: SHA-384 in PROVENANCE.json | PASS (ufficiale 10/12) |
| Test falliti: correzione proposta (regola, non test) | PASS (ufficiale 10/12) |

Un test non eseguito resta «NON ESEGUIBILE/NON ESEGUITO»: mai PASS per analogia con il simulatore.


## Esito ufficiale 10/12/2026 e ambito
La suite preliminare di sicurezza delle regole `pairs/*` è **superata sull'emulatore ufficiale** (49/49). Non certifica funzionalità non ancora implementate (vedi «Riserve» in `RUN.md`). Baseline congelata in `BASELINE_F0.json` (hash SHA-256 di regole e suite; verifica: `npm run baseline`).
