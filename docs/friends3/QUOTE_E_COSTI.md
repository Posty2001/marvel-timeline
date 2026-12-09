# Friends 3.0 — Verifica delle quote gratuite e dei costi (09/12/2026)

Fonte: pagina prezzi ufficiale Firebase, consultata via ricerca web il 09/12/2026 (risultati parziali; le righe non ritrovate sono indicate). **Da riconfermare nella console del progetto TEST prima dell'attivazione.**

## Limiti verificati
| Voce | Piano senza costo (Spark) | Oltre (Blaze) |
|---|---|---|
| Realtime Database – connessioni simultanee | **100** | 200.000 per database |
| Realtime Database – archiviazione | **1 GB** | 5 $/GB |
| Realtime Database – download | **10 GB/mese** | a pagamento oltre soglia |
| Database multipli per progetto | **non inclusi in Spark** | inclusi |
| Authentication (e-mail/password e altri servizi non telefonici) | inclusa in Spark | — |
| Autenticazione telefonica / SMS | non disponibile in Spark | a pagamento per SMS |
| Spark | «nessun metodo di pagamento richiesto» | — |
Non verificati in questa sessione (da controllare in console): quote giornaliere di invio e-mail di verifica/reset, comportamento esatto al superamento di una soglia Spark (blocco del servizio vs. addebito: senza carta collegata non è possibile addebitare), regioni disponibili per il database.

## Stima per due utenti (assunzioni dichiarate)
| Dato | Stima | Rispetto al limite |
|---|---|---|
| Chat: 200 messaggi × ≤500 caratteri | ≈100 KB | trascurabile |
| Carte identità, match, snapshot ranking, inviti, sfide | < 1 MB per coppia | < 0,1 % di 1 GB |
| Download: 2 persone × ~50 sessioni/mese × ~100 KB | ≈10 MB/mese | ≈0,1 % di 10 GB |
| Connessioni: 2 utenti × 2 dispositivi | ≤ 4 | 4 % di 100 |
| Immagini nel database | nessuna (ritratti e foto restano locali) | — |
Costo ricorrente previsto: **0 €**. Rischi: passare a Blaze (non autorizzato), caricare immagini o cronologie illimitate, errori di ascolto (listener senza `limitToLast`) che moltiplicano i download.

## Conseguenze della separazione TEST/produzione
Con un progetto TEST separato le quote di TEST **non si sommano** a quelle di produzione (le soglie sono per progetto); la produzione, congelata, non è influenzata. Un progetto aggiuntivo su Spark non ha costo; l'eventuale limite sul numero di progetti per account non è stato verificato.

## Aggiornamento 09/12/2026 17:19 — chat persistente (D3)
Assunzioni prudenti dichiarate: 100 messaggi/giorno per coppia × 400 B (con overhead JSON) = 40 KB/giorno ≈ 15 MB/anno; tetto proposto 20.000 messaggi ≈ 8 MB. Download: caricamento iniziale di 50 messaggi ≈ 20 KB × 100 sessioni/mese ≈ 2 MB, più realtime ≈ 10 MB/mese in totale ≈ 0,1 % di 10 GB. Archiviazione ≈ 0,8 % di 1 GB al tetto. Connessioni ≤ 4 (4 % di 100). Nessuna immagine nel database. Costo previsto: **0 €/mese**. Rischi: listener senza `limitToLast` (moltiplicano il download), passaggio non autorizzato a Blaze, caricamento di immagini. Le stime sono calcoli, non misure: da verificare in TEST con l'uso della console (Utilizzo).
