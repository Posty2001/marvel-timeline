# Friends 3.0 — Piano di separazione Firebase TEST / produzione (D12 approvata)

Stato: **piano**, nessuna azione eseguita. Produzione non modificata. Piano gratuito (Spark), nessun metodo di pagamento. Claude non riceve credenziali.

## 1. Perché un progetto separato
- Oggi l'app usa **un solo progetto Firebase** (Realtime Database + Auth) per produzione e TEST: pubblicare regole nuove cambierebbe le regole condivise con l'app in produzione (rooms/sync).
- Sul piano gratuito **non si possono avere più database nello stesso progetto** (riga «Multiple databases per project» non inclusa in Spark), quindi la separazione richiede un **progetto distinto**, non una seconda istanza.
- Utenti, dati e regole di TEST non devono mai toccare quelli di produzione (e viceversa).

## 2. Schema
| Elemento | Produzione (invariata) | TEST (nuovo) |
|---|---|---|
| Progetto Firebase | quello attuale, **non toccato** | nuovo (nome proposto `tva-friends-test`), piano Spark |
| Auth e-mail/password | utenti attuali | utenti di prova distinti; domini autorizzati = solo host di TEST |
| Realtime Database | regole `rooms`/`sync` attuali | regole Friends 3.0 (solo `pairs`, `invites`, `userPairs`) provate sull'emulatore, poi pubblicate **solo qui** |
| Configurazione web (`apiKey`, `databaseURL`…) | quella attuale | nuova, scelta in base all'host (`TEST_HOSTS`, già presente) |
| Kill-switch | — | `friends3-off` locale (già presente) |
| Costo | invariato | 0 € |

## 3. Azioni (chi fa cosa)
**Utente (console Firebase, con il proprio account, senza carta):**
1. Crea il progetto TEST; **non** attivare il piano a pagamento; non collegare fatturazione.
2. Abilita Authentication → e-mail/password; in «Domini autorizzati» inserisci solo l'host di TEST.
3. Crea il Realtime Database (regione EU, es. `europe-west1`, vicina all'Italia) in **modalità bloccata** (tutto negato).
4. Mi invia **solo** la configurazione web pubblica del progetto TEST (non chiavi privilegiate, mai service account).
**Claude (dopo autorizzazione):** aggiunge un file di configurazione TEST separato (con segnaposto nel repository), selezione per host con **guardia di build** che fallisce se la configurazione TEST coincide con quella di produzione; prepara le regole `pairs` e i test emulatore; **non pubblica regole**.
**Utente:** esegue i test sull'emulatore sul PC (Node + Java, nessun account) e, solo se superati, pubblica le regole nel progetto TEST dalla console o con la CLI **dopo aver verificato `firebase use` sul progetto TEST**.

## 4. Protezioni anti-errore
- Il codice Friends 3.0 si attiva **solo** su host di TEST (già in `TEST_HOSTS`); in produzione resta spento.
- Test automatico: nessuna stringa di configurazione di produzione compare nei file di build di Friends 3.0; la CLI è sempre invocata con progetto esplicito.
- Le regole di produzione (`rooms`, `sync`) non vengono mai incluse nei file TEST e viceversa.
- Nessuna migrazione utenti: gli account di produzione non vengono copiati; account di prova creati a mano.
- Rientro: cancellare il progetto TEST non ha effetti sulla produzione.

## 5. Limiti dichiarati
- Il passaggio finale a produzione è una decisione futura separata (non autorizzata; nessun deploy).
- Quota Auth/e-mail di verifica e comportamento al raggiungimento dei limiti Spark: da riconfermare in console (v. `QUOTE_E_COSTI.md`).
- Non posso verificare da qui lo stato della console né la configurazione attuale della produzione.
