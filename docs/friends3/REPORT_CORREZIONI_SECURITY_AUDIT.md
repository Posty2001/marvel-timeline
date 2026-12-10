# Friends 3.0 — F0 Security Audit: report sintetico delle correzioni (09/12/2026)
Solo kit Firebase (`firebase/friends3-kit`) e specifiche; nessuna modifica al runtime, alle 133 catture, a D1–D13/DT1–DT9. **F1 NON avviata. Emulatore ufficiale NON eseguito (npm 403).**

| # | Criticità | Correzione nelle regole | Prova (suite 46 test) |
|---|---|---|---|
| 1 | Consensi `reactivate` persistenti | `meta/rev` +1 a ogni chiusura/riattivazione; consenso valido solo se = revisione corrente a coppia chiusa; riattivazione richiede i due consensi = revisione; partner fisso | 11a (3 cicli, consensi obsoleti di uno o dell'altro), 11b, 11c |
| 2 | Blocco non applicato a chat/lettura | Condizione «nessun `block`» in lettura/scrittura di chat, rx, read, cnt, archive, join, conferme, consensi, riattivazione; meta/block restano leggibili | 12a–12d, 09 |
| 3 | Membro confermabile senza consumare l'invito | Conferma = scrittura atomica `members` + `invites/used=uid` + `meta/partner`, accoppiamento bidirezionale; `exp` ≤ now+24 h; revoca; membri/partner immutabili; creazione coppia senza «squatting» | 13a–13i, 02, 04 |
| 4 | Reazioni ereditate dal `.write` del messaggio | Reazioni spostate in `rx/{mid}/{uid}`; nessun `rx` ammesso dentro al messaggio (regola esplicita + `$o`) | 14a–14c |
| 5 | Modifiche senza timestamp valido | `ed` > max(ts, ed precedente) e ≤ now+5 min; from/ts/reply immutabili; delete = `del`+`t:''`+`ed`; tombstone congelato; `reply` esistente | 15a–15f, 05 |
| 6 | Limite 20.000 non applicato | `cnt` accoppiato (+1 con creazione, ≤ 20.000; −1 con cancellazione fisica); archivio: ticket + doppia conferma hash, cancellazione solo ≤ `upTo`, ≤ `n`, una per volta | 16a–16i |

**Stato 20.000**: regole implementate nel kit; **operazioni app (esportazione, hash, UI, ritentativo, ripresa) = F2, non implementate.** Il server non verifica il file dell'archivio: «verificato» = conferma di entrambi i membri con lo stesso hash.

## Evidenza (distinta)
- **Scritti**: 46 test (47 voci con il marcatore backend). **Eseguiti**: sul **simulatore** `tests/sim-backend.mjs`, 46/46 superati (evidenza NON ufficiale). **Emulatore ufficiale: non eseguito → nessun test dichiarato superato in via ufficiale.**
- **Mutazioni** (7 modifiche volontarie alle regole): 4 catturate subito; 1 (consenso del solo creatore) non catturata → aggiunto il caso e ricontrollata (catturata); 2 restano «ridondanti» per difesa a strati (limite 20.000 anche in `cnt/active` validate; `rx` nel messaggio anche in `$o`).
- Non ottenibili qui: `package-lock.json` (si crea con `npm install` sul PC, da committare), `npm run sdk`.

## Rischi residui dichiarati
1. Le 3 ipotesi sul comportamento dell'emulatore (RUN.md): multi-percorso su `newData.parent()`, validate degli antenati/null, propagazione di `.write`. Se un test fallisce: correggere le regole.
2. Contesa sul contatore: invii simultanei dei due membri possono dare «permission denied» e richiedere un ritentativo lato client (F2).
3. Invito: `exp` deve usare l'ora server (`serverTimeOffset`); ts messaggi tollerati fino a +5 min.
4. Nessun limite di frequenza server-side; campo `t` ≤ 2000 caratteri.

---
## Addendum 10/12 — errore del compilatore ufficiale (`numChildren`)
- Primo `npm test` reale (Windows, Node 24.21, npm 11.19, Java 21, emulatore DB 4.11.2): **errore di caricamento delle regole**, 0 test eseguiti. Causa radice: `numChildren()` non esiste nelle Security Rules (`members/.validate` e `members/$uid/.write`).
- Correzione senza indebolimento: max 2 membri reso strutturale (chiavi ammesse = `createdBy`/`partner`; partner una sola volta; conferma solo con creatore unico presente e `$uid` ≠ creatore). Nuovo test 13j; totale **47 test**, tutti conservati.
- Discrepanza simulatore↔compilatore: il simulatore esegue JavaScript libero e aveva persino `numChildren()` implementato (ereditato dal kit precedente) → nessun controllo sull'insieme di metodi ammessi. Rimedio: `numChildren` rimosso dal simulatore, nuovo `tests/rules-lint.mjs` (elenco ufficiale; sulle vecchie regole riproduce esattamente i 2 errori dell'emulatore; sulle nuove 0 problemi su 63 espressioni). Il lint è in `npm test` prima dell'emulatore. Rimane valido: solo l'emulatore ufficiale è il giudice.
- Mutazioni sulle nuove regole strutturali: 3 non catturate perché ridondanti (difesa a strati: partner-once, invito unico, chiave `$uid`). Registrato.
- Dipendenze: avvisi di `npm install` registrati in `RUN.md` (superstatic/Node 24, 32 vulnerabilità transitive di firebase-tools, script di `protobufjs`/`re2`); nessun aggiornamento forzato.
- **Stato**: nessun test ufficiale ancora eseguito. F1 non autorizzata.

## Addendum round 2 emulatore ufficiale (10/12)
Esito reale dell'utente (emulatore v4.11.2): 48 voci, 38 PASS, 10 FAIL. **Non eseguito da me**: nessun test ufficiale dichiarato superato.
- **Causa radice dei 9 `undefined`** (04, 13a, 13j, 14c, 15a, 16a, 16c, 16f, 16g): l'helper `adm()` del test scartava il risultato di `env.withSecurityRulesDisabled()`, che nella libreria ufficiale restituisce `Promise<void>`; `dbval()` ritornava sempre `undefined`. Il simulatore restituiva invece il risultato del callback e nascondeva il difetto. Nessuna regola era coinvolta. Riprodotto: con il vecchio helper e il simulatore reso fedele al contratto → 38 PASS / 11 FAIL (le stesse 9 + 14a-lettura + nuovo test di integrità).
- Correzione: `adm` cattura il valore in una variabile di chiusura; `sim-backend.mjs` ora restituisce `void` come la libreria; nuovo test **00b** (scalare, oggetto, nodo inesistente → `null`).
- **Test 14a riga 312** (`set(chat/m1, {...m('alice'), rx: {}})` atteso fallimento): `rx: {}` è un oggetto vuoto = nodo inesistente in RTDB, quindi la scrittura riscrive lo stesso messaggio senza toccare reazioni (le reazioni vere stanno in `rx/<mid>/<uid>`). Non è una violazione di autorizzazione: l'emulatore ha ragione, l'attesa era errata. Regola invariata; ora `assertSucceeds` + verifica che `chat/m1/rx` non esista e che `rx/m1/bob` resti `'heart'`. Restano `assertFails` i casi reali (`rx:{bob:'flame'}` nel messaggio, `update rx/bob`, `set chat/m1/rx`). Il simulatore è stato reso fedele anche su questo (scarta gli oggetti vuoti come RTDB).
- Totale atteso: **49 voci** (47 test + 00b + marcatore `00 backend`). Simulatore: 49/49 (evidenza non ufficiale); lint 63 espressioni, 0 problemi.
