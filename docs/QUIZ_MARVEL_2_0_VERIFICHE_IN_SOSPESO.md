# Quiz Marvel 2.0 — Verifiche in sospeso (registro)

## A. Collaudo Apple reale di Q3 (build `20261208-0100-q3f`) — DA ESEGUIRE dall'utente
Q3 è stata chiusa operativamente il 08/12 sulla base dell'audit tecnico favorevole; il collaudo su dispositivi Apple reali **non è stato eseguito** e non è sostituibile dall'emulazione Chromium. Esito attuale: **non eseguito**.
| # | Verifica | Esito |
|---|---|---|
| A1 | iPhone Safari: modalità Rapida, Ascesa, Sopravvivenza, Allenamento (avvio, termine, risultato) | da eseguire |
| A2 | iPad Safari: stesse modalità, orientamento verticale/orizzontale | da eseguire |
| A3 | Livelli spoiler (già visti / moderato / libero) e controllo fumetti: capienza e messaggi | da eseguire |
| A4 | Giornaliera su due dispositivi: stesse 5 domande; sostituzione dichiarata dopo una segnalazione | da eseguire |
| A5 | Offline a freddo (installazione, modalità aereo, riapertura del Quiz) | da eseguire |
| A6 | Backup → ripristino con progressi Quiz; quota di archiviazione Safari | da eseguire |
| A7 | Ruota invariata (animazione, suono, esito = settore) | da eseguire |

## B. Collaudo reale di Q4 «Campagna 90» (build `20261208-1500-q4`) — DA ESEGUIRE dall'utente
Eseguiti solo test automatici e controlli su Chromium EMULATO (non Safari/iPad). Nessuna delle voci seguenti è stata verificata su dispositivo Apple reale.
| # | Verifica | Esito |
|---|---|---|
| B1 | iPhone Safari: mappa dei 10 livelli per mondo (nodi e etichette senza sovrapposizioni, tocco sui nodi opzionali, scorrimento) | da eseguire |
| B2 | iPad Safari (verticale/orizzontale): mappa dei mondi e scheda livello | da eseguire |
| B3 | Avvio di un livello tematico (tipologia «artefatti/eventi») e di uno a formato (indizi, numerico, completa, ordinamento, intruso, associazione) | da eseguire |
| B4 | Messaggio di capienza sotto «già visti» (livello non avviabile, preferenza mai riaperta) e dopo il cambio di protezione | da eseguire |
| B5 | Cancello del boss: con stelle dei soli livelli nuovi il boss resta bloccato; mondi sbloccati da tutte le stelle | da eseguire |
| B6 | Offline a freddo con la Campagna a 90 livelli | da eseguire |
| B7 | Backup → ripristino con progressi sui livelli nuovi (stelle, record, marcatori `cp:`) e rollback alla build precedente | da eseguire |
| B8 | Percezione di difficoltà e durata dei livelli nuovi (ipotesi 37 × 4 min = 148 min, NON misurata) | da eseguire |
| B9 | Missioni TVA su dispositivo: «un livello nuovo» / «un mondo mai giocato» con i livelli nuovi, nessun credito da dati ripristinati | da eseguire |

## C. Collaudo reale di Q5 «Prove Supreme» (build `20261208-2000-q5`) — DA ESEGUIRE dall'utente
Eseguiti solo test automatici e controlli su Chromium EMULATO (non Safari/iPad). Nessuna voce è stata verificata su dispositivo Apple reale.
| # | Verifica | Esito |
|---|---|---|
| C1 | iPhone Safari: schermata di presentazione di una Prova con il messaggio di capienza («già visti» senza titoli: Ultimatum e Giudizio) e pulsante disattivato; nessuna deroga alla preferenza | da eseguire |
| C2 | iPhone/iPad: Prova degli X-Men (Cerebro) con i nuovi profili a cinque indizi: leggibilità, scelta, esito | da eseguire |
| C3 | Collegamenti (boss Spider): 3 atti, nessun centro ripetuto nello stesso atto né di seguito | da eseguire |
| C4 | Partita in corso salvata con la build q4 e ripresa con la q5 (stesso atto, stessi contenuti) | da eseguire |
| C5 | Backup → ripristino: i marcatori `cp:` e `pv:` si ricostruiscono (stato `ok`), nessun duplicato né cancellazione | da eseguire |
| C6 | Offline a freddo: Prove giocabili senza rete (profili Q2 già in cache) | da eseguire |
| C7 | Quota di archiviazione piena: nessuna falsa conferma, riconciliazione `errore` poi riprova | da eseguire |
| C8 | Percezione di difficoltà/durata delle Prove con i nuovi profili (nessuna stima nuova) | da eseguire |
