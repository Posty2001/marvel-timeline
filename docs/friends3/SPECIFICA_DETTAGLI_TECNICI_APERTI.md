# Friends 3.0 — Specifica dei dettagli tecnici ancora aperti (con raccomandazioni)

Solo progettazione (09/12/2026). Ogni punto: **modello → regola/limite proposto → rischio dichiarato → da approvare**. Le regole RTDB qui sono **principi da verificare sull'emulatore ufficiale** (non ancora eseguito); i test sul simulatore non valgono come verifica. Core congelati (Missioni, Evolution, Quiz, Rankings, Tessera) **non modificati**: Friends legge solo tramite API di sola lettura già esposte (`tvaIdentity`, `tvaRankInfo`) e contratti additivi.

## 1. Isolamento dei progetti Firebase (D12)
- Progetto **`tva-friends-test`** distinto dalla produzione; configurazione scelta **per host** (host TEST → config TEST; qualunque altro host → Friends cloud spento). Guardia anti-produzione: all'avvio, se `projectId` ≠ atteso per l'host, il cloud non si inizializza e la UI mostra «Friends non disponibile in questo ambiente».
- Nessun file di config reale nel repository oltre alla config web **pubblica** (apiKey web non è un segreto; la sicurezza sta nelle regole). Nessuna chiave di servizio, nessun token.
- Il dominio autorizzato di Auth è solo l'host TEST. Da approvare: nome progetto e regione (v. procedura).

## 2. Appartenenza al Nexus, massimo due membri, concorrenza (D8)
Modello (R-B): `invites/{hash}` · `pairs/{pid}/{meta,join,members,card,chat,read,rank,match,duel,live,archive}` · `userPairs/{uid}/{pid}`.
- **Invito**: codice 12 caratteri base32 (≈ 60 bit), mostrato al creatore; nel database si salva **solo l'hash SHA-256** come chiave `invites/{hash}` = `{pid, owner, exp, used:false}`; `exp` ≤ 24 h. Nessuna regola di lettura su `invites` (solo per chiave nota) → nessuna enumerazione.
- **Accettazione**: l'invitato (e-mail verificata) scrive `pairs/{pid}/join/{uid}` con l'hash del codice; non ha lettura sulla coppia.
- **Conferma**: il creatore esegue **un unico aggiornamento multi-percorso atomico**: `members/{uidB}=true`, `meta/b=uidB`, `meta/state='active'`, `invites/{hash}/used=true`, entro la finestra `exp`. Regole: `members/{uid}` scrivibile solo dal creatore, solo se esiste `join/{uid}` e invito non usato/non scaduto.
- **Massimo 2 membri anche con richieste concorrenti**: (1) `.validate` su `members`: `newData.numChildren() <= 2`; (2) `meta/b` scrivibile **una sola volta** (`!data.exists()`); (3) `invites/{hash}/used` passa false→true una volta. Le scritture RTDB sono valutate dal server **in sequenza sullo stato corrente**: due conferme concorrenti → la seconda trova `used:true` / `b` già presente e fallisce. Da confermare con test di concorrenza sull'emulatore (matrice §A di `SICUREZZA_E_TEST_EMULATORE.md`, estesa con «due conferme simultanee»).
- **Anti-replay**: invito monouso + scadenza + hash; un codice usato o scaduto non produce `join`. **Rischio dichiarato**: nessun rate limit server → tentativi di indovinare il codice non sono bloccabili; mitigazioni: ≈ 60 bit di entropia, durata ≤ 24 h, nessun listing, `join` richiede e-mail verificata, il creatore vede ogni richiesta e può revocare.
- **Revoca/blocco/uscita**: `meta/state` passa a `'closed'` in modo **irreversibile** (`!data.exists() || newData.val()==='closed'`; da `closed` non si torna); ogni lettura/scrittura sotto `pairs/{pid}` richiede `state != 'closed'` **e** `members/{uid}` esistente. `block/{uid}` scritto dal solo bloccante chiude l'accesso dell'altro. Uscita = `closed` + rimozione `userPairs` proprio. Nuovo legame = nuovo `pid` e nuovo invito; il vecchio spazio non si riapre.
- **Da approvare**: durata 24 h; uscita irreversibile (nessun «riapri»).

## 3. Identità (D7) — fonte unica
La `card/{uid}` è una **proiezione di sola pubblicazione** (≤ 2 KB) calcolata da Tessera + Variante + Evolution, scritta solo dal proprietario, validata per whitelist di campi e lunghezze. Visibilità per campo: default **privato**; i campi non condivisi **non sono scritti** nel cloud (non basta nasconderli in UI). Foto locale: mai nel cloud (stesso criterio di sync/backup della Tessera); l'avatar condiviso è l'emblema/avatar della Tessera. Nessun editor di profilo in Friends: «Apri in Tessera». Evolution (sigilli, specializzazione, titolo di prestigio) condivisibili per campo, sola lettura da `tvaTessera3`/ledger. **Da approvare**: elenco dei campi di default ON (proposta: nome, VAR-ID, avatar, motto, titolo, emblema, livello e rango; il resto OFF).

## 4. Messaggi: creazione, modifica, cancellazione (D3)
- **Creazione**: `chat/{mid}` **create-only** (`!data.exists()`); `mid` generato dal client (ID ordinabile per tempo + casuale); validate: `from === auth.uid`, `ts === now` (timestamp server), `text` 1–1000 caratteri (stringa), `replyTo` opzionale (≤ 40, deve riferire un `mid` della stessa coppia), nessun campo extra.
- **Modifica**: **non prevista** (nessuna modifica del testo inviato) — evita riscritture silenziose. **Da approvare** (alternativa: modifica con marcatura «modificato»).
- **Cancellazione dei propri messaggi**: solo dal mittente, come **tombstone visibile** (`del:true`, testo svuotato): l'altro vede «messaggio eliminato». Nessuna cancellazione fisica né dell'altro né automatica; svuotare il testo libera spazio.
- **Reazioni**: `chat/{mid}/rx/{uid}` ∈ whitelist di 6 emoji, scrivibile solo dal proprio `uid`. **Conferme di lettura**: `read/{uid}` = ultimo `mid` letto, scrivibile solo dal proprio `uid`; «consegnato» = scritto nel cloud, «letto» = `read` dell'altro ≥ `mid`.
- **Ricerca**: locale sui messaggi caricati/archiviati nel dispositivo (nessuna query server); per la cronologia non ancora scaricata, caricamento a pagine fino al risultato (§5).
- **Stati**: in coda → invio → consegnato → letto; errore con «Riprova»; nessun messaggio scompare senza avviso.

## 5. Limiti e paginazione dei listener
- Primo caricamento: `limitToLast(50)`; scorrimento verso l'alto: pagine da 50 con `endBefore(chiave più vecchia)`; listener realtime **solo sul nuovo** (`startAfter(ultimo mid)` / `limitToLast(1)`), mai su tutto `chat`. Un solo listener per `read`, `meta`, `card` partner (nodi minuscoli).
- Stop dei listener quando la scheda non è visibile; ripresa con riallineamento dall'ultimo `mid` locale.
- Tetto di sostenibilità **proposto**: **20.000 messaggi per coppia** (≈ 6 MB), applicato da un contatore `meta/seq` incrementato nella stessa scrittura (`newData.val() === data.val()+1`, ≤ 20000). Al 90 % avviso in-app con esportazione in file; al tetto la chat resta leggibile ma la scrittura si ferma finché non si archivia. **Da approvare** (valore e comportamento al tetto).

## 6. Coda offline, deduplicazione, comunicazioni (D11)
- **Fatto tecnico da verificare in TEST**: nell'SDK web di Realtime Database le scritture in attesa vivono in memoria e **non sopravvivono alla chiusura della pagina**. Quindi serve una **outbox applicativa persistente** (chiave additiva `…-friends3-outbox`, IndexedDB/localStorage) con `mid` già assegnato.
- **Deduplicazione**: l'ID client + regola create-only rendono il reinvio **idempotente**; su «permission denied» per nodo già esistente il client verifica l'esistenza e marca «consegnato». Ricezione: dedupe per `mid`.
- **Comunicazioni**: eventi (nuovo messaggio, richiesta di legame, match, sfida, promemoria) derivati dai nodi della coppia e mostrati nel Centro Comunicazioni in-app all'apertura; promemoria serate = calcolo locale. Nessuna push.

## 7. Backup, conflitti, revoche, migrazioni (D10)
- **Contenuto**: stato locale Friends (id coppia, partner, revisioni, outbox, preferenze **locali** «Forse/Non ora», impostazioni di visibilità) + **istantanea in sola lettura** di chat/archivio/sfide della coppia. Chiave additiva versionata (decisa all'implementazione se nel profilo o separata); i dati cloud restano **autoritativi**.
- **Ripristino**: scrive solo localmente; **non scrive mai** su `pairs/*` e non riattiva `members`; un legame `closed` o un blocco restano tali. Il ripristino non ricrea messaggi nel cloud (nessuna duplicazione: ID univoci, unione per `mid`).
- **Conflitti**: contatore di revisione per elemento locale; vince la revisione maggiore, a parità l'istante; la copia scartata resta come file `.conflict` scaricabile (nessuna perdita silenziosa).
- **Migrazione**: campo `v` nello schema; migrazioni sempre con copia `…-bak` precedente; backup storici (profilo senza Friends 3.0) importabili senza errori.
- **Registro Missioni v2 e revisioni cloud** (F-A2): il registro `missioni-v2` (e lo stato `…-oggi`) cambia all'avvio e fa salire la revisione cloud del profilo sincronizzato (causa dei FAIL di `fa2_test`). **Raccomandazione**: i dati Friends **non passano** dal profilo F-A2 (spazio `pairs/*` separato, nessuna interferenza); per il profilo F-A2, quando verrà attivato, calcolare lo «sporco» su un hash canonico che **esclude le chiavi rigenerabili all'avvio**, con modifica nel solo modulo sync di `index.html` (non nei core congelati) — da decidere in F2. Fino ad allora F-A2 resta spento e i test vanno riallineati (`ANALISI_TEST_FALLITI.md`).

## 8. Live Room adattata (D2)
Percorso `pairs/{pid}/live/*` (accesso per appartenenza, come ogni altro nodo); le funzioni esistenti (stanza, punteggi, classifica realtime) vengono **ricondotte** all'adattatore di percorso senza riscrivere la logica; niente codici-stanza pubblici né link di ingresso; la Live Room parte da Attività. Dati legacy locali intatti; la cronologia storica resta consultabile in «Archivio». **Rischio dichiarato**: la logica attuale assume stanze a più partecipanti: da limitare a 2 nell'adattatore. Da approvare: nessuna rimozione del vecchio percorso `rooms` nel progetto di produzione (non toccato).

## 9. Nodi legacy `rooms` e `sync`, e Squadre (D1)
Nel progetto **TEST** nuovo, regole a negazione per default: `rooms` e `sync` **non esistono** e restano negati finché non servono; nessuna migrazione di dati reali da produzione. In **produzione** (congelata) i nodi legacy restano con le regole attuali e non vengono toccati. Squadre/gruppi: schede e voci di menu rimossi dalla nuova UI; codice `friends-group-*`, chiavi di salvataggio e import/export di backup storici conservati e testati (nessun test storico cancellato); nessuna cancellazione automatica.

## 10. Duelli (D4)
- **Asincrono**: la sfida = `{seme, impronta, n, creatore, scadenza}` in `pairs/{pid}/duel/{did}`; l'altro la gioca; entrambi pubblicano il proprio risultato `{punteggio, tempi, impronta}`; l'esito si calcola localmente da entrambi e deve coincidere. **Realtime**: nodo `duel/{did}/live` con indice domanda corrente, ancoraggio temporale (offset server `.info/serverTimeOffset`) e risposte; ciascuno calcola il proprio punteggio.
- **Disconnessioni**: heartbeat ogni 5 s con `onDisconnect`; assenza > 30 s → sfida «sospesa»; ritorno entro 2 min → riprende; oltre → «abbandonata» senza penalità né XP.
- **Rivincita**: stessa configurazione, nuovo seme. **Storico**: `duel/*` conclusi finiscono in Archivio.
- **Limiti dichiarati**: nessun arbitro server → un client modificato può dichiarare un punteggio falso; l'impronta verifica solo l'identità delle domande, non l'onestà del punteggio (fiducia reciproca, coerente con spazio a due). Il generatore esistente **non applica la politica spoiler D8** del Quiz 2.0 e non assegna PC/ricompense. Nessuna modifica a `quiz2/*`.

## 11. Nexus Match (D5) — proposte definitive
- Dati: `match/{uid}/{titoloId}` = `1` solo per «Lo voglio vedere» (condiviso, **non segreto** per il partner: dichiarato in UI); «Forse» e «Non ora» **solo locali**. Match = entrambi `1`. Titoli = ID della Timeline (riuso).
- **Modifica della scelta**: tornare da «Lo voglio vedere» a «Forse/Non ora» **cancella** il valore dal cloud e ritira il match (con avviso in Comunicazioni).
- **Titoli già visti**: se uno dei due segna il titolo visto (stato Timeline), il match passa in Archivio come «già visto» e non propone serata.
- **Scadenza**: un match non trasformato in serata resta **attivo senza scadenza automatica** (evita cancellazioni silenziose); dopo 60 giorni compare un promemoria «Pianificare o archiviare?». **Da approvare** (60 giorni).
- Serata: dal match si crea una serata Marvel (riuso Serate) con data scelta da uno e accettata dall'altro.

## 12. Rankings (D6) — formule trasparenti
Condivisione per singola classifica (flag `rank/{uid}/{rid}/shared`); si pubblicano solo ID titolo, ordine, fasce (mai note né immagini). Per due liste A, B (sui titoli comuni C = A∩B; n = |C|):
- **Sovrapposizione** = |A∩B| / |A∪B| (Jaccard).
- **Somiglianza delle posizioni** = (ρ+1)/2 con ρ = 1 − 6·Σd_i² / (n(n²−1)) (Spearman), d_i = differenza di rango del titolo comune i dopo averlo riordinato tra i soli titoli comuni.
- **Fasce Tier** = quota di titoli comuni nella **stessa fascia**; fasce adiacenti = 0,5.
- **Affinità complessiva** = media ponderata 40 % sovrapposizione, 40 % posizioni, 20 % fasce (se entrambe Tier List; altrimenti 50/50 sui primi due). Pesi **proposti**, da approvare.
- **Incomplete / lunghezze diverse / pochi dati**: n < 3 → «Non confrontabile» (nessun numero); liste di lunghezza diversa → confronto sui soli titoli comuni, con numero di esclusi mostrato; classifiche vuote → stato vuoto con invito a crearne una.
- **Integrazione**: lettura tramite API di sola lettura additiva su Rankings (nessun secondo motore, motore non riscritto), coordinata col redesign della fase 11.

## 13. Account (D9)
Auth F-A1 riusato (e-mail/password + verifica e-mail); nel progetto TEST il dominio autorizzato è solo l'host TEST; sessioni persistenti con uscita dal dispositivo; recupero password via e-mail Firebase (modello senza dati personali oltre l'indirizzo); collegamento VAR-ID↔uid tramite la proiezione `card` (mai un VAR-ID alternativo). L'e-mail verificata è condizione di ogni regola (`email_verified`). Da verificare in console: limiti giornalieri e-mail di verifica/recupero (non verificati finora).

## 14. SRI e dipendenze Firebase
App usa SDK **compat 10.13.0** da `gstatic` (app, auth, database). **Proposta**: bloccare la versione, aggiungere `integrity="sha384-…"` + `crossorigin="anonymous"` a ogni script Firebase; calcolo hash **dal PC dell'utente** (la sandbox non raggiunge gstatic; comando nella procedura); in alternativa, copia locale dei tre file nel repository (nessuna dipendenza esterna, precache SW). Nessun upgrade di versione senza ricalcolo e test. Da approvare: SRI da CDN (leggero) vs copia locale (+~280 KB, controllo totale).

## 15. Costi (aggiornamento con chat persistente) — v. `QUOTE_E_COSTI.md`
Stima prudente: 100 messaggi/giorno × 400 B ≈ 40 KB/giorno ≈ 15 MB/anno; al tetto di 20.000 messaggi ≈ 8 MB. Download: caricamento iniziale 50 messaggi ≈ 20 KB × 100 sessioni/mese ≈ 2 MB + realtime ≈ 10 MB/mese. Costo previsto **0 €**, ampiamente sotto 1 GB / 10 GB / 100 connessioni.

## 16. Questioni residue per l'utente (nessuna blocca le anteprime)
Q1 durata invito 24 h · Q2 uscita irreversibile · Q3 nessuna modifica dei messaggi · Q4 tetto 20.000 messaggi · Q5 promemoria match a 60 giorni · Q6 pesi affinità 40/40/20 · Q7 campi condivisi di default · Q8 SRI vs copia locale · Q9 nessuna esecuzione dell'emulatore da Claude finché non c'è rete autorizzata.
