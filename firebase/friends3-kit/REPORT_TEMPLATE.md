# Report esecuzione kit Friends 3.0 — F0 Security Audit (da compilare dall'utente)
Data: ____  Node: 24.21.0  npm: 11.19.0  Java: Temurin 21.0.13  firebase-tools: 13.29.1(?) emulatore DB: v4.11.2  OS: Windows
Comando: `npm test` (lint + emulatore ufficiale)  ·  `package-lock.json` generato e committato: sì / no  ·  `npm audit` allegato: sì / no

**Cronologia**: 10/12 mattina — 1ª esecuzione: errore di compilazione delle regole (`numChildren`), 0 test eseguiti. Corretto (vedi RUN.md). Esito della 2ª esecuzione: ____

Legenda: **Sim.** = eseguito sul simulatore (evidenza NON ufficiale, già compilata) · **Emulatore** = da compilare (PASS / FAIL / NON ESEGUIBILE).

| # | Test | Scritto | Sim. | Emulatore | Note |
|---|------|---|---|---|---|
| L | `npm run lint:rules` (compatibilità sintattica) | sì | PASS | ____ | |
| C | Caricamento regole nell'emulatore senza errori | sì | n/d | ____ | |
| 01 | creazione: solo e-mail verificata, coppia atomica | sì | PASS | ____ | |
| 02 | invito monouso: creazione, richiesta, conferma congiunta, riuso negato | sì | PASS | ____ | |
| 03 | invito scaduto rifiutato alla richiesta | sì | PASS | ____ | |
| 04 | concorrenza: due richiedenti, conferme simultanee → un solo membro entra | sì | PASS | ____ | |
| 05 | messaggi: autore/ts immutabili, nessun altro modifica, nessuna cancellazione fisica, tombstone | sì | PASS | ____ | |
| 06 | reazioni e letture: solo la propria | sì | PASS | ____ | |
| 07 | estranei: nessuna lettura né scrittura | sì | PASS | ____ | |
| 08 | uscita: revoca immediata; riattivazione solo con doppio consenso, nuova revisione, senza blocco | sì | PASS | ____ | |
| 09 | blocco: impedisce la riattivazione anche con consensi validi | sì | PASS | ____ | |
| 10 | nessun terzo membro | sì | PASS | ____ | |
| 11a | due cicli consecutivi: i consensi di un ciclo non valgono per il successivo | sì | PASS | ____ | |
| 11b | chiusura: la revisione deve aumentare di 1; consensi solo a coppia chiusa e per se stessi | sì | PASS | ____ | |
| 11c | la riattivazione richiede un partner registrato e non lo cambia | sì | PASS | ____ | |
| 12a | blocco: taglia chat, reazioni, letture, contatore, archivio per ENTRAMBI; meta/block restano leggibili | sì | PASS | ____ | |
| 12b | blocco: niente archiviazione, consensi o conferme; chi blocca può sbloccare, l’altro no | sì | PASS | ____ | |
| 12c | blocco: dopo sblocco con coppia ancora attiva l’accesso riprende | sì | PASS | ____ | |
| 12d | blocco: nessuna nuova richiesta/conferma di membri | sì | PASS | ____ | |
| 13a | nessun membro/partner/invito consumato con scritture separate o parziali | sì | PASS | ____ | |
| 13b | richiedente errato: nessuna richiesta, conferma di uno sconosciuto o join di un altro | sì | PASS | ____ | |
| 13c | invito scaduto DOPO la richiesta: la conferma è rifiutata | sì | PASS | ____ | |
| 13d | invito già usato / revocato / di un’altra coppia | sì | PASS | ____ | |
| 13e | revoca: solo il creatore, mai su inviti usati; nessuna modifica di exp/pid/by | sì | PASS | ____ | |
| 13f | durata massima 24 h effettiva e inviti solo per la propria coppia | sì | PASS | ____ | |
| 13g | nessun invito per una coppia già completa; nessun nuovo partner | sì | PASS | ____ | |
| 13h | membri immutabili: nessuna rimozione, sostituzione o riscrittura del nodo | sì | PASS | ____ | |
| 13j | max 2 membri senza numChildren: solo creatore + partner, nessuna seconda conferma | sì | PASS | ____ | |
| 13i | creazione: nessun «squatting» di una coppia altrui o orfana | sì | PASS | ____ | |
| 14a | l’autore del messaggio non può toccare le reazioni altrui in nessun modo | sì | PASS | ____ | |
| 14b | reazioni: solo proprie, valori ammessi, solo su messaggi esistenti e non eliminati | sì | PASS | ____ | |
| 14c | risposte e reazioni restano coerenti con tombstone e modifiche | sì | PASS | ____ | |
| 15a | modifica del testo: serve ed valido e crescente; ts/autore/risposta immutabili | sì | PASS | ____ | |
| 15b | riscrittura dell’intero messaggio: stesso vincolo di autore, ts, ed, risposta | sì | PASS | ____ | |
| 15c | messaggio eliminato: congelato, non ripristinabile né modificabile | sì | PASS | ____ | |
| 15d | eliminazione logica: t deve diventare vuoto, del solo true, serve ed | sì | PASS | ____ | |
| 15e | creazione: forma, id, ts, campi non ammessi, risposta esistente | sì | PASS | ____ | |
| 15f | letture: solo il proprio indicatore, valore numerico non futuro | sì | PASS | ____ | |
| 16a | contatore accoppiato al messaggio: nessun incremento o decremento isolato | sì | PASS | ____ | |
| 16b | soglia 20.000: nessuna scrittura oltre il limite | sì | PASS | ____ | |
| 16c | concorrenza alla soglia: due invii simultanei sull’ultimo posto → uno solo riesce | sì | PASS | ____ | |
| 16d | ticket di archiviazione: solo membri, parametri validi, uno alla volta, non modificabile | sì | PASS | ____ | |
| 16e | conferme: ciascun membro conferma solo per sé con l’hash del ticket | sì | PASS | ____ | |
| 16f | cancellazione fisica: solo con ticket + doppia conferma, entro upTo e n, accoppiata al contatore | sì | PASS | ____ | |
| 16g | «removed» non si azzera né si altera; il ticket si chiude senza perdere messaggi | sì | PASS | ____ | |
| 16h | ripresa: dopo la liberazione controllata si può inviare di nuovo | sì | PASS | ____ | |
| 16i | archivio inaccessibile a estranei/non verificati e a coppia chiusa | sì | PASS | ____ | |
| 17 | userPairs: solo il proprio indice e solo per coppie di cui si è membri | sì | PASS | ____ | |
| 18 | default negato: nessun percorso non previsto è scrivibile o leggibile | sì | PASS | ____ | |

## Ipotesi da confermare
| Ipotesi | Confermata? | Note |
|---|---|---|
| 1 newData.parent() riflette l'intero aggiornamento multi-percorso | ____ | 02, 04, 13a, 13j, 16a, 16f |
| 2 .validate degli antenati valutato; non valutato su null | ____ | 13h, 14a, 15b |
| 3 .write propagato ai discendenti (reazioni separate) | ____ | 14a |

## Altro
| Voce | Esito |
|---|---|
| `npm run sdk`: SHA-384 in PROVENANCE.json | ____ |
| Test falliti: correzione proposta (regola, non test) | ____ |

Un test non eseguito resta «NON ESEGUIBILE/NON ESEGUITO»: mai PASS per analogia con il simulatore.
