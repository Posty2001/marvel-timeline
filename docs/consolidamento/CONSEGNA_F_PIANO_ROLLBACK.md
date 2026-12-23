# Consegna F — Piano di rollback della Release Candidate `20261223-1500-rc1` (23/12/2026)

Principio: la RC **non cambia nessuno schema di dati né chiave di salvataggio** (rispetto a `20261223-0500-e4` le modifiche runtime sono: una meta CSP nelle tre pagine Arcade attive e la build; il resto sono test e strumenti fuori dal pacchetto). Per questo il rollback applicativo non richiede alcuna conversione dei dati. Tutto ciò che segue si fa in TEST; la produzione non è toccata.

| Livello | Quando | Azione | Chi | Effetto sui dati |
|---|---|---|---|---|
| 0. Prevenzione | Prima dell'installazione | Backup del profilo (e backup Arcade) esportato fuori dal dispositivo | Utente | — |
| 1. App (Netlify TEST) | Difetto visibile o funzionale nella RC | Ripubblicare il deploy precedente (`NETLIFY_TEST_20261223-0500-e4.zip`, riferimento stabile della Consegna E) dalla cronologia dei deploy del sito TEST, oppure ricaricare quello ZIP | Utente | Nessuna: stesse chiavi e stessi formati |
| 2. Cache del dispositivo | Dopo il rollback il dispositivo mostra ancora la RC | Il Service Worker è network-first e rimuove le cache di build diverse all'attivazione: basta riaprire l'app online due volte. Se persiste: impostazioni Safari → rimuovi i dati del sito **solo dopo aver esportato il backup** | Utente | Rimuovere i dati del sito cancella i dati locali: ripristinare dal backup di livello 0 |
| 3. Arcade CSP | Un gioco non parte per una restrizione CSP | Rollback puntuale: rimuovere la riga `<meta http-equiv="Content-Security-Policy"…>` dalle tre pagine `arcade/index.html`, `arcade/who-am-i/index.html`, `arcade/draft/index.html` (unica modifica runtime della RC) | Sviluppo (Claude, su richiesta) | Nessuna |
| 4. Codice (Git) | Ritorno sorgente | Branch `test/tva-archives`: `git revert` del commit RC (il commit e4 resta `78b5680`); mai force-push | Sviluppo | Nessuna |
| 5. Friends / Firebase TEST | Comportamento anomalo del canale a epoche | Solo regole di sospensione (`firebase/friends3-test/firebase.suspend.json`). **Mai** ripristino diretto delle regole F3 dopo l'attivazione delle epoche (vedi `CONSEGNA_C_FC_C24_CONGELAMENTO.md`). Le regole FC (SHA `0602328c…eef1`) sono già pubblicate dall'utente su `tva-friends-test`: la RC non le modifica | Utente (console/CLI Firebase) | I dati Friends restano nel database TEST; nessuna cancellazione |
| 6. Produzione | — | **Non toccata.** `main` congelato; nessun deploy senza approvazione esplicita | — | — |

**Criteri per decidere il rollback (non l'approvazione):** perdita o regressione di XP/progressi/ritratti/preferiti; schermata bianca all'avvio o offline; gioco Arcade che non parte; privacy Friends violata (R-001); costo imprevisto sul piano gratuito. Ogni caso = rollback di livello 1 + segnalazione, poi correzione in TEST.

**Cosa NON si può annullare con un rollback:** i messaggi/azioni già scritti sul Firebase TEST dai due account di prova (restano nel database TEST; non è dato reale di produzione).
