# Friends 3.0 — F3 «Attività condivise» e correzione F2-01 (consegna corretta: build `20261212-1700-f3b`; prima consegna `20261212-0600-f3`, commit `adf1008`)

Stato: IN TEST (consegna corretta dopo l'audit indipendente del 12/12 16:04), in attesa di collaudo ufficiale delle regole e reale con due account e approvazione. F3 NON completata; F4 e Consolidamento Premium NON avviati; nessun deploy.

## 0. Correzioni dell'audit F3 (A01–A05) — consegna `f3b`
Regole F3 **rigenerate**: `firebase/friends3-kit/f3/database.rules.f3.json` SHA-256 `970493fb04c13a7e4d1e743ab64c1d48d0944c9407cc72c853ff15f88994af41` (prima consegna: `2b28b933…`). Baseline F0, regole F1, regole F2 (`5dbb09ed…f45ab`) e `package-lock.json` **invariati**; F3 = F2 + estensioni, tutte documentate in `f3/make-rules.mjs` e `f3/RUN_F3.md`.

| ID | Problema | Correzione | Prova |
|---|---|---|---|
| A01 | le letture di `pm/ev/duel/dsc/rk/lr/col` controllavano solo l'appartenenza | `.read` = membro verificato **+ Nexus attivo + nessun blocco** (come la scheda `card`); il ritiro del proprio «Sì»/classifica resta possibile a Nexus chiuso (privacy). Client: `guard()` stacca **tutti** gli ascoltatori e butta la copia in memoria quando il Nexus non è più attivo/bloccato/revocato (a ogni rendering e ogni 5 s) | F3-11 (10 nodi × estraneo, e-mail non verificata, blocco, chiusura/revoca, riattivazione), F3-12; UI «A04-4» (`state().pid==''`, copia del partner vuota) |
| A02 | cancellazioni parziali di `meta`/membro/indice `userPairs`; richieste orfane; contesa | `meta` si cancella solo se la **stessa scrittura** toglie ultimo membro, **tutte** le `join` e l'indice del creatore; `userPairs/$uid/$pid` si toglie solo insieme a `meta`; contesa con invito: il server rifiuta e il client rilegge l'elenco e **riprova fino a 4 volte** | F3-13 (6 cancellazioni parziali negate, richiesta in arrivo durante l'annullamento, conferma già avvenuta), F3-14; UI «A02» (rifiuto → rilettura → successo, nessun orfano) |
| A03 | i duelli erano solo «stesse domande in momenti diversi»: D4 copriva solo la parte differita | **Duelli dal vivo** completi: sala d'attesa, presenza/«pronto», avvio sincronizzato (`t0` del server, conto alla rovescia comune), partita con avanzamento dell'altra persona, disconnessione segnalata (battito scaduto > 45 s, nessun abbandono automatico), abbandono in un solo aggiornamento (duello `a` + sessione `x`), risultato in `dsc/` con la stessa regola write-once. Nodo `rt/<id>` e campo `duel.m='r'`. **Quiz Marvel 2.0, motore, XP e PC non toccati** (si usa solo `tvaFriendsQuiz.gen/hash`) | F3-15 (sessione, avvio solo dal creatore e solo con entrambi pronti, `t0` plausibile e immutabile, avanzamento solo proprio, abbandono, Nexus chiuso); core «Duelli dal vivo»; UI «A03» (due persone: sala → pronto → avvio automatico → 10 domande → risultati → sessione conclusa; disconnessione; abbandono) |
| A04 | `run()` ingoiava l'errore e `setPref` aggiornava lo stato locale dopo una scrittura fallita; nessuna sincronizzazione tra dispositivi; ascoltatori non staccati | `run()` ora **propaga** il rifiuto (`fire()` solo dove non c'è stato locale da proteggere); coda di intenzioni `mq` con «in attesa di conferma»: errore di rete → riprova da sola (idempotente); `PERMISSION_DENIED` → scartata con messaggio; togliere un «Sì» richiede prima il cloud. Indice privato `pmi/<uid>/<film>` accoppiato a `pm` nella stessa scrittura: un secondo dispositivo adotta i «Sì» e propaga i ritiri. `matchWatch.setFids` stacca gli ascoltatori dei film non più «Sì» e butta il valore del partner. Anche `newDuel` non parte più se la creazione è rifiutata | F3-16; core costruttori; UI «A04-1…5» |
| A05 | preferenze Match fuori dal backup; punteggi fidati lato client; riserve | Backup D10: `friendsV3.mp` = solo Sì/Forse/Non ora per film e per Nexus (validato **sia** in `index.html` `normF3` **sia** in `chatcore.sanitizeBackup`, stessi esiti; la scelta locale prevale; mai nella sincronizzazione account). Il ripristino vale solo per il Nexus **attivo** con lo stesso `pid`, non scrive nulla nel cloud e riporta i «Sì» a **«da riconfermare»** (`rs`): nessuna autorizzazione revocata viene riattivata. Forse/Non ora restano privati. Riserve registrate sotto | `f2_backup_test` 44/44 (parità normF3↔chatcore, whitelist, locale prevale, sync senza `mp`); UI «A05» |

### Riserve dopo l'audit (nessuna dichiarata risolta)
1. **Punteggi dei duelli fidati lato client**: le regole garantiscono forma, scrittura unica, `s ≤ tot` e coerenza di `tot` con il duello, non la correttezza delle risposte; un membro modificato può scrivere un punteggio arbitrario (e un `pg` arbitrario nel dal vivo). Nessuna ricompensa/XP/PC dipende da questi valori.
2. **Ascoltatori già attivi**: RTDB valuta le regole di lettura al momento dell'aggancio; un ascoltatore già agganciato non è revocato in modo garantito dal server. Mitigazione solo lato client (`guard()`, ≤ 5 s); un client alterato di un membro revocato potrebbe continuare a ricevere aggiornamenti di un nodo già agganciato finché non si riconnette. Nessun nuovo aggancio è possibile (regole A01).
3. **Sessioni `rt` mai cancellate** (le regole non consentono la cancellazione: `st` finale `d`/`x`); crescita trascurabile. La scadenza della sala (10 min) è applicata in vista, non dal server; la disconnessione (45 s) è euristica; niente `onDisconnect`.
4. **Sincronizzazione Match tra dispositivi**: per i «Sì» prevale l'ultima scrittura; Forse/Non ora non viaggiano tra dispositivi (privati per scelta); la coda `mq` vive in `localStorage` (cancellarlo prima della riuscita perde l'intenzione, non il cloud).
5. Richieste `join` orfane: dopo A02 non possono nascere durante l'annullamento; resta il caso di un invitato che scrive la richiesta con un codice non revocato dopo l'annullamento (il Nexus non esiste più: non leggibile, non confermabile, ritirabile dall'invitato per A3).
6. Anteprime grafiche (`docs/friends3/f3/anteprime/`) **non rigenerate** per la nuova sezione «Duello dal vivo»; interventi di design desktop F4 invariati (F3-D).
7. Collaudo **ufficiale** delle regole F3 corrette (`f3\collaudo-f3.ps1`), Safari/iPad reali e prova reale a due account NON eseguiti.
8. Deviazione di regressione F1-02 invariata (il creatore può ritirare una richiesta senza partner).

### Test eseguiti da Claude in questa consegna (esiti reali)
- Regole sul **simulatore NON ufficiale**: F3 **17/17** (rosso→verde: contro le regole della prima consegna 7 di questi test falliscono), F2 14/14, F1 8/8, F0 49/49 sulle regole F3; lint regole 180 espressioni/0 problemi; `make-rules.mjs --check` coerente.
- `node tests/f3_core_test.mjs` **15 gruppi**; `node tests/f2_backup_test.mjs` 44; `node tests/f2_core_test.mjs` 20; `python3 tests/f3_ui_test.py` **104/0** (SDK finto; regole emulate solo in quattro condizioni: annullamento, richieste orfane, lettura Match, lettura punteggio, errori `pm`).
- Regressioni (log finale in fondo al messaggio di consegna).

## 1. F2-01 (priorità)
- Sintomo (collaudo reale): crea Nexus senza partner → revoca codice → impossibile tornare a «Ho un invito»; nessun comando di annullamento.
- Causa radice: (a) la vista restava `solo` perché l'indice `userPairs` esiste; (b) nessun comando client di annullamento/ritiro; (c) le regole F2 non prevedevano cancellazioni di `meta`/`members`/`join`; (d) il vecchio «Annulla la richiesta» azzerava solo lo stato locale, lasciando `join` sul server; (e) dopo l'annullamento `nexusView` restituiva `kind:'none'` e la Home non mostrava la scelta iniziale (trovato dai test, corretto).
- Correzione: `ops.cancelPair` (scrittura atomica multi-percorso), `ops.dropJoin`, comandi «Annulla il Nexus», «Ritira la richiesta», «Rifiuta»; regole A1–A3 (solo creatore e solo senza partner / solo il richiedente o il creatore finché non è membro). Account, Tessera, XP, progressi e ricompense non vengono toccati.
- Prove: `tests/f3_ui_test.py` sezione F2-01 (riproduzione, annullamento negato con partner, ritiro reale, rifiuto, conferma, impossibilità di annullare con partner); `f3.rules.test.mjs` F3-00…F3-03 (simulatore).

## 2. Attività
Match Film · Serate · Duelli · Rankings/affinità DT6 · Live Room a due · Raccolte · Archivio condiviso (dettagli in roadmap). Nessun XP/PC; Quiz 2.0, motore Rankings, Tessera e nuclei congelati non modificati (unica aggiunta a `index.html`: `window.tvaFriendsQuiz`, ammessa dalla guardia G7).
Privacy Match: nel cloud solo i «Sì»; il partner legge il mio «Sì» solo se ha detto «Sì» sullo stesso film. Punteggio duello leggibile dall'altro solo dopo aver giocato.

## 3. Regole e sicurezza
`firebase/friends3-kit/f3/database.rules.f3.json` SHA-256 `970493fb…4af41` (consegna corretta; la prima era `2b28b933…`), generate da F2 (invariate). Baseline F0, F1, F2 e lockfile invariati. Unica deviazione di regressione: F1-02 (il creatore non poteva eliminare un `join`) ora permesso per A3. Pubblicazione e `f3/collaudo-f3.ps1` a cura dell'utente.

## 4. Test eseguiti da Claude (esiti reali)
- lint regole 155/0; simulatore NON ufficiale: F3 11/11, F2 14/14, F1 8/8, F0 49/49.
- `node tests/f3_core_test.mjs` 14 gruppi; `python3 tests/f3_ui_test.py` 72/0 (SDK finto, regole non applicate tranne tre condizioni emulate).
- Regressioni: Tessera T0 73/0, censimento, tessera2_core, f11_pubread, f1_core, config guard, f2_core, f2_backup, quiz_csp, f2_ui 110/0, f2_open 31/0 (le restanti nel log finale).
Limiti: simulatore ≠ emulatore ufficiale; Chromium emulato ≠ Safari/iPad; nessun collaudo reale a due account.

## 5. Riserve aperte
1) punteggi duello fidati lato client (nessun XP/PC); 2) `join` orfani possibili; 3) ascoltatori Match non staccati al cambio preferenza (lettura comunque negata dalle regole); 4) preferenze Match locali fuori dal backup D10 (da decidere); 5) interventi di design desktop OBBLIGATORI in F4 (spazio vuoto, pulsanti sproporzionati, tipografia, impatto); 6) «Funzioni classiche» da rimuovere solo dopo verifica; 7) collaudo ufficiale regole F3 e reale a due account.
