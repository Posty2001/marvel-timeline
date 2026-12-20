# Consegna C — build C5: checklist guidata per il collaudo reale con due account

**Scopo.** Verificare su dispositivi e account REALI ciò che i test automatici (Chromium emulato, SDK Firebase finto) non possono dimostrare: le regole FC già pubblicate su Firebase TEST, il comportamento di Safari/iPad e il passaggio dalla build c4 alla C5. **Non sostituisce l'approvazione**: R-001 e la Consegna C restano aperte finché l'utente non approva l'esito.

**Cosa NON fare.** Niente progetto di produzione (`marvel-timeline-2d97d`); niente account o dati reali di altre persone; nessuna nuova pubblicazione delle regole FC (risultano già pubblicate su `tva-friends-test`: se un passo fallisce con «permesso negato» NON ripubblicare: annota l'esito e segnala).

## 0. Preparazione (5 min)
| # | Azione | Atteso |
|---|---|---|
| 0.1 | Deploy dello ZIP `NETLIFY_TEST_<build C5>` sul sito **TEST** (a cura tua). | La build mostrata in Impostazioni/versione coincide con quella del report. |
| 0.2 | Dispositivo **X** (iPhone) e dispositivo **Y** (iPad o secondo browser), tutti e due sul sito TEST. Account **A** (su X) e **B** (su Y), verificati. | Entrambi vedono «Friends» con lo stesso Nexus attivo A↔B (se non esiste: creane uno con codice d'invito). |
| 0.3 | Su X **prima** di aggiornare: se hai ancora la build c4 con scelte Match salvate, NON cancellare i dati del sito. Poi aggiorna alla C5 (ricarica due volte l'app). | Nessuna perdita: il passo 6 verifica la migrazione. |
| 0.4 | Annota il dispositivo, il sistema, il browser e l'ora di inizio. | — |

Legenda: **A→** = azione sul dispositivo X con l'account A; **B→** = azione su Y con l'account B. «Offline» = modalità aereo su quel dispositivo.

## 1. Match base e ripetizione legittima (stessa epoca, stesso account)
1. **A→** Attività → Match: tocca «Lo voglio vedere» su un titolo. **Atteso:** compare la preferenza; dopo qualche secondo nessun «In attesa di conferma».
2. **A→** Passa a **offline**, tocca «Lo voglio vedere» su un secondo titolo. **Atteso:** chip «In attesa di conferma».
3. **A→** Torna **online** (senza chiudere l'app). **Atteso:** entro ~10 s il chip sparisce e il «Sì» risulta confermato (ripetizione legittima).
4. **B→** Voluto lo stesso titolo del passo 1 → **Atteso:** compare il Match solo quando lo scegliete entrambi.

## 2. Invalidazione alla rotazione (revoca + riattivazione da un altro dispositivo)
1. **A→** Offline. Tocca «Lo voglio vedere» su un titolo nuovo (in coda). Chiudi l'app senza tornare online.
2. **B→** Online: chiudi il Nexus («Esci dal Nexus» / chiusura) e riattivalo con il consenso di entrambi (nuova epoca). Se la procedura richiede entrambi i consensi, A può darlo da X **dopo** il passo 3.
3. **A→** Riapri l'app **online** e vai in Attività → Match. **Atteso:** compare l'avviso «una scelta in coda non è stata inviata: il legame è cambiato»; il titolo risulta **«Da riconfermare»** (non confermato nel cloud); **B non vede alcun «Sì» di A su quel titolo.**
4. **A→** Tocca di nuovo «Lo voglio vedere». **Atteso:** ora parte e viene confermato (nuova sessione).

## 3. Revoca senza riattivazione
1. **A→** Offline, scegli un titolo («Lo voglio vedere»), poi **online**.
   **Subito dopo B→** chiude il Nexus senza riattivarlo.
2. **A→** Attendi 10–15 s con l'app aperta, poi chiudi e riapri l'app. **Atteso:** nessun «Sì» di A compare nel cloud (B non vede nulla); sul dispositivo A la scelta compare come «Da riconfermare» quando il Nexus verrà riattivato; nessun errore.
3. **Non** riattivare ancora: passa al passo 4 con un altro Nexus, oppure riattiva alla fine del collaudo.

## 4. Duello iniziato prima della rotazione
1. Nexus attivo A↔B. **A→** Attività → Duelli → avvia un duello da 5 domande e rispondi a 2 domande.
2. **B→** chiudi e riattiva il Nexus (nuova epoca); **A→** attendi ~5 s e finisci la partita.
3. **Atteso (A):** il messaggio «il legame è stato riattivato durante la partita: il risultato non viene inviato»; **B non vede alcun punteggio di A** nella nuova sessione; nessun risultato «da inviare» resta in coda.

## 5. Dispositivo condiviso fra due account (privacy)
1. **A→** su X, scegli «Forse» su un titolo e «Non ora» su un altro (restano locali). Esci da Friends (Esci dall'account).
2. Su **X** accedi con l'account **B** (stesso Nexus). Attività → Match. **Atteso:** B **non** vede «Forse»/«Non ora» di A; le sue scelte non toccano quelle di A.
3. Esci e rientra come **A**. **Atteso:** le scelte private di A sono ancora lì.

## 6. Passaggio dalla c4 alla C5 (dati storici senza proprietario)
Solo se su X c'erano scelte Match salvate **dalla build c4 o precedente**.
1. Dopo l'aggiornamento, apri Attività → Match come A. **Atteso (C5.1):** NON compare alcuna scheda o pulsante per le scelte precedenti; nessuna scelta storica è visibile né attribuita ad A o B.
2. Controlla che nulla sia partito da solo (nessun nuovo «Sì» visibile all'altro). **Atteso:** nessuna scrittura; i dati storici restano sul dispositivo (non esportati, copia `…-v1bak`).
3. Se **non** vuoi riprenderle: lasciale. **Atteso:** restano conservate (non cancellate), ma mai usate né inviate.

## 7. Backup e ripristino
1. **A→** con alcune scelte («Sì» confermato, «Forse», «Non ora»): esporta il backup generale dell'app.
2. Su un browser **pulito** (o dopo aver ripulito i dati del sito TEST su Y) importa il backup e accedi come A. **Atteso:** i «Sì» ritornano **«Da riconfermare»** (non vengono ripubblicati), le scelte private tornano private; B non vede alcun «Sì» nuovo di A finché A non lo riconferma.

## 8. Cosa mandare indietro
Per ogni sezione: **OK / NON OK**, build, dispositivo, ora, una schermata se NON OK e (se c'è) il testo esatto dell'errore. In particolare segnala:
- qualunque «Sì»/punteggio comparso al partner **senza** una tua azione nella nuova sessione (difetto grave);
- avvisi mancanti o ripetuti;
- «permesso negato» inatteso sulle azioni dei passi 1–4 (NON ripubblicare le regole: segnala e basta);
- differenze fra Safari iPhone e iPad.

**Esito.** Non dichiarare «completata» né R-001 chiusa: la decisione è dell'utente dopo questo collaudo.
