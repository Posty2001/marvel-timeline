# Chiusura (o gestione dichiarata) delle riserve F0–F3

Nessuna regola Firebase è stata modificata in F4: baseline F0, F1, F2, F3 (SHA-256 `970493fb…af41`) e `package-lock.json` sono **invariati**; **nessuna patch Windows** è necessaria e il collaudo ufficiale 88/88 resta valido. Ogni punto sotto dichiara se è risolto, mitigato o limite strutturale.

| Riserva | Stato F4 | Come |
|---|---|---|
| F3-R1 punteggi duelli fidati lato client | **Limite accettato e documentato** | Le regole garantiscono forma, scrittura unica e `s ≤ tot`, non la correttezza delle risposte. Un client alterato può scrivere un punteggio arbitrario. **È accettabile solo perché nessun XP, PC, ricompensa, titolo o classifica competitiva dipende da questi valori** (verificato: i duelli di Friends non scrivono nel profilo). Se in futuro un duello desse una ricompensa, il punteggio andrebbe calcolato lato server (Cloud Functions, a pagamento: non ammesse) o verificato con commit-reveal: decisione da riaprire in quel caso |
| F3-R2 ascoltatori già attivi dopo revoca | **Mitigato; limite strutturale RTDB** | Nessun *nuovo* aggancio è possibile dopo revoca/blocco/chiusura (regole A01, verificate). Un ascoltatore già agganciato da un client alterato può ricevere aggiornamenti finché non si riconnette: il server non offre revoca garantita. Mitigazioni: `guard()` stacca tutto e butta la copia in memoria ≤ 5 s; F4 rende `on()` ripartente **ma ogni riaggancio rivaluta le regole** (quindi un client onesto o alterato che riparte viene rifiutato). Dati già ricevuti legittimamente prima della revoca (messaggi, card) restano nella memoria/cache del dispositivo dell'ex partner: è un limite non eliminabile, dichiarato all'utente |
| F3-R3 sessioni `rt` terminate non cancellabili | **Predisposto, NON applicato** | Soluzione progettata: consentire a un membro di cancellare `rt/$did` solo se `st` ∈ {d,x}. Richiede una modifica delle regole (nuovo kit F4, nuovo collaudo ufficiale e patch Windows): non eseguita per non invalidare il collaudo 88/88 senza autorizzazione. Crescita trascurabile (un nodo piccolo per duello dal vivo). Da decidere con l'utente |
| F3-R5 richieste `join` orfane | **Mitigato** | L'annullamento atomico (A02) non ne lascia; il caso residuo (codice non revocato usato dopo l'annullamento) non è leggibile né confermabile e l'invitato può ritirarla |
| F3-R4 Match tra dispositivi, coda `mq` | **Invariato, dichiarato** | «Sì» = ultima scrittura; Forse/Non ora restano privati |
| Concorrenza / disconnessione / riconnessione | **Verificata (SDK finto)** | `f3_ui_test` (ripetizione scritture, coda offline, `FLAGS['down']`), `f4_sync_test` (rifiuti ripetuti, riaggancio) |
| Backup/ripristino/revoca | **Verificata (SDK finto)** | `f2_backup_test` 44/44; F4: un backup ripristinato a modulo già caricato viene ora adottato senza ricaricare (difetto trovato dai test, corretto in `act.js`) |
| Separazione TEST/produzione | **Invariata** | solo `tva-friends-test`; guardia `friends3_config_guard_test` 19/19 |
| Test del server con client alterato | **NON eseguibile qui** | richiede l'emulatore ufficiale / progetto reale: nessuna regola è stata indebolita; la suite ufficiale 88/88 (utente) copre l'accesso non autorizzato |

Collaudo reale ancora da fare dall'utente: Safari/iPad reali, due account su Firebase TEST (checklist `F4_CHECKLIST_COLLAUDO_REALE.md`).
