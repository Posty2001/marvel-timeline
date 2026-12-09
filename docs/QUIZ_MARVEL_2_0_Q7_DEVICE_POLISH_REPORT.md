# Quiz Marvel 2.0 — Q7 Final Device Polish · report tecnico

Build `20261209-1200-q7dp` · branch `test/tva-archives` · punto di partenza `9131eae` (build `20261209-0105-q7fp`).
Stato: **IN TEST, in attesa di audit indipendente, collaudo Apple reale e approvazione. Q7 e Quiz Marvel 2.0 NON completati.**
Le verifiche visive sono su Chromium EMULATO (non Safari/iPad reali). Nessuna regola, economia PC, XP, catalogo Q2, Ruota o nucleo protetto (`quiz2/core.js`, `missioni2/core.js`) è stato modificato (guardia `q2_freeze_test`).

> Nota: le schermate reali dell'iPhone citate nella richiesta non erano allegate; ho lavorato dal testo della richiesta, dal codice e da catture proprie dello stato precedente (`q7fp`, in `docs/quiz2/q7dp/confronti/`).

## 1. Punti della richiesta → esito

| # | Punto | Esito |
|---|---|---|
| 1 | Tema scuro predefinito | Primo avvio SEMPRE scuro (Quiz) senza scrivere la preferenza; scelte esplicite (`light`/`dark`/`auto`) preservate; selettore Scuro / Chiaro / Automatico; «Automatico» segue il dispositivo. App principale: già sempre scura (verificato con dispositivo chiaro). |
| 2 | Hub e modalità | Griglia unica `qv-modegrid` (8 modalità, pulsanti uniformi 4 col./2 col. sotto 360 px/8 col. iPad largo); Riprendi e Gira la Ruota con classi dedicate; nessuna modalità rimossa; Ruota invariata. |
| 3 | Nove copertine originali | `quiz2/ui-art.js` (`tvaQuizArt.cover`), una composizione per mondo con la grammatica Centrale TVA/Evolution; nomi, colori categoria e condizioni di sblocco invariati; stato bloccato desaturato. Test: 9 copertine DISTINTE. |
| 4 | Mappa Campagna | Nomi dei livelli COMPLETI (l'engine li tronca: ricostruiti dai dati), «Frattura Temporale» intera, etichette posizionate da `placeLabels` senza collisioni (nodi, altre etichette, bordi; 320/390/430, 9 mondi), nodi bloccati leggibili, scheda livello a dock compatto richiudibile («Dettagli»), non copre l'esplorazione. |
| 5 | Barra di avvio | Già compatta da q7fp (riepilogo su una riga + capienza + Inizia); nessuna impostazione nascosta. Il riepilogo è sempre ricostruibile dalle sezioni. |
| 6 | Statistiche | Riga `.stat` a griglia (etichetta / valore sopra, barra sotto a tutta larghezza): nessuna sovrapposizione (test geometrico). Nessun calcolo modificato. |
| 7 | Carriera e 8 gradi | Otto emblemi originali progressivi (`tvaQuizArt.grade`, 8 DISTINTI) sul modello delle specializzazioni Evolution; nomi/ID/soglie 0/150/375/750/1.275/2.250/3.750/6.000 invariati. Navigazione interna in griglia (3+2), nessuna voce tagliata. |
| 8 | Onnisciente | 8 schede per categoria con TRE valori separati (concetti padroneggiati / 25, risposte valide / 50, precisione / 75 %) + stato del requisito; nessuna precisione aggregata. Le 11 righe `.car-req` restano nel DOM (guardia `q6_ui_test`). |
| 9 | Sala dei trofei | 60 disegni conservati; finitura (riflesso, ombra, zoccolo), tre stati Ottenuto (spunta) / In corso (arco di avanzamento) / Bloccato (lucchetto), etichetta testuale per ognuno; filtri in griglia; nessuna nuova ricompensa. |
| 10 | Risultati | Scheda «Punti Carriera» con i PC REALI della partita (differenza del registro tra inizio e fine partita, scomposta per origine), mai stimati; se la partita non è tracciabile → «Non disponibile» con motivo. «Ricompense ottenute» al posto di «Sbloccato davvero…». Errori della partita distinti dagli errori disponibili al ripasso. |
| 11A | 7.048 «concetti disponibili» | Riconciliato (sotto). Etichetta ora «concetti distinti» + spiegazione in Regole; nessun dato modificato. |
| 11B | Pausa | Con il pannello «In pausa» la domanda e le risposte sono NASCOSTE (`#app{visibility:hidden}` via `:has`), non solo oscurate; test: nessun elemento della domanda raggiungibile. Ruota invariata. |
| 11C | CSP | Correzione q7fp mantenuta. Nuovo test `tests/q7dp_test.py` SENZA `bypass_csp`: tutti i moduli Q1–Q7 e i nuovi asset si caricano, 0 violazioni. |
| 11D | Persistenza | Le modifiche sono solo di presentazione; `tvaquiz-lab-v1`/`tvaquiz-v2` non cambiano durante la navigazione (`q7_ui_test` 494/0), PC/trofei/record intatti. |
| 12–13 | Registri | In coda (sezioni 4–5), non implementati. |

## 2. Riconciliazione dei 7.048 concetti (11A)

Misura in Chromium (`docs/quiz2/q7dp/riconciliazione_concetti.json`): il pool contiene 14.434 domande (Q2 4.791 + formati derivati V/F `Q3TF` 4.791 + contenuti precedenti + profili) e **7.819 chiavi concetto distinte** (`tag`), **7.656** escludendo la categoria `tva`. Con la protezione spoiler «moderato» (predefinita) restano **7.048**:

| Origine (prima fonte della chiave) | Concetti ammessi |
|---|---|
| Catalogo Q2 (+ derivati V/F, stessa chiave) | 4.190 (su 4.790; 600 esclusi dallo spoiler) |
| Profili / derivati Q3 | 1.237 |
| Contenuti precedenti: fatti/catalogo | 1.409 |
| Contenuti precedenti: base | 212 |
| **Totale** | **7.048** |

Non è un difetto: il numero è l'unione deduplicata di TUTTE le fonti giocabili, non le 4.791 domande Q2 né i 5.031 concetti giocabili del catalogo Q2 (definizione diversa: include profili e fatti). Le varianti dello stesso fatto (anche V/F) contano una volta. Corretta l'etichetta («concetti distinti»), aggiunto il paragrafo «Come si contano i concetti disponibili» in Regole.

## 3. Rubrica TVA Design System (10 criteri, autovalutazione; il giudizio finale è dell'utente)

Identità visiva 9 · composizione 9 · tipografia 9 · coerenza cromatica 9 · gerarchia 9 · usabilità 9 · responsive 9 · animazioni 9 (solo transform/opacity, pausa a movimento ridotto) · cura dei dettagli 9 · accessibilità/leggibilità 9 (bersagli ≥ 44 px verificati, contrasto AA su Hub/Mappa/Carriera/Trofei in chiaro e scuro, stato mai affidato al solo colore). Non sostituisce collaudo né approvazione.

## 4. Criticità e manutenzione registrate (NON riaprire Q2)

Qualità delle spiegazioni; collegamenti affidabili domanda ↔ dossier Atlas; associazione domanda ↔ episodio; classificazione spoiler dei profili; crescita delle chiavi `qp:` (strategia sostenibile da definire preservando la deduplicazione); limiti di fusione `er:`/`qa:` tra dispositivi (non monotoni); più tutte le criticità ereditate (verifiche Apple Q3–Q7, `m2_ui_test` #13/#15, Veterani #9, cinque/sette avvisi crawl, manutenzione Q2/Q3).

## 5. Da trattare nella macro-fase 11 (registrato, NON implementato)

Compattezza delle Missioni classiche; sovrapposizione del pulsante Miss Minutes; sovrapposizione del menu fluttuante; miglioramento dell'Archivio sigillato; caratterizzazione dei Mandati; layout delle ricompense in Evolution; ripetizioni in Road to Doomsday; anteprima dello sfondo «Rete di Ragnatele».

## 6. Test eseguiti (Chromium emulato)

`q7dp_test` 36/0 (nuovo, CSP reale) · `q7_ui_test` 494/0 · `q4_ui_test` 60/0 (adattato: i dettagli della scheda si aprono con «Dettagli») · `q6_ui_test` 20/0 · `q1/q11/q3/q5` UI e core 0 FAIL · `quiz_csp_test` 14/0 · `q2_freeze_test` · `sw_cold_offline_test` · T0 Tessera 62/0 · censimento · `release_packaging_test`. Esito dettagliato e ZIP: vedi consegna.

Test modificati: `q7_ui_test` (primo avvio scuro invece che «segue il sistema»: cambio di comportamento voluto), `q4_ui_test` (helper `expand()` per la scheda compatta). Nessun test indebolito: le asserzioni sulle collisioni delle etichette restano identiche e hanno guidato la correzione di `placeLabels`.

## 7. Limiti dichiarati

Chromium ≠ Safari iOS/iPad: da collaudare dal vivo barra URL espansa/ridotta, safe-area, scorrimento della scheda livello, rendering SVG animato, `:has()` per la pausa (Safari ≥ 15.4). I PC di una partita ripresa dopo un riavvio possono risultare «Non disponibili» (scelta onesta, nessuna stima).

## 8. File

Nuovi: `quiz2/ui-art.js`, `tests/q7dp_test.py`, `tools/q7dp_capture.py`, `docs/quiz2/q7dp/`. Modificati: `quiz2/ui.js`, `ui.css`, `ui-icons.js`, `ui-trophies.js`, `quiz/index.html` (script `ui-art.js`, tema scuro iniziale, build), `index.html` e `sw.js` (build; precache `ui-art.js`), `tests/q7_ui_test.py`, `tests/q4_ui_test.py`.
