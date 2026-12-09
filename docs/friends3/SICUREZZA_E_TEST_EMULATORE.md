# Friends 3.0 — Strategia di sicurezza e test sull'emulatore ufficiale

Stato: progettazione. Regole **non** scritte nei file `rules.*.proposed.json` finché la struttura non è approvata; nulla è applicato.

## 1. Modello (requisito R-B: accesso solo per appartenenza allo spazio Nexus privato)
Scartato: qualunque nodo letto da «ogni utente verificato» (`handles/$vid`, `profiles/$uid` delle regole proposte il 12/11).
```
invites/{token}                 {pid, owner, exp}     token casuale ≥128 bit; lettura SOLO per chiave nota (nessun elenco)
pairs/{pid}/meta                {a:uidA, b:null|uidB, state:'open'|'active'|'closed'}
pairs/{pid}/join/{uid}          token usato (richiesta di ingresso)
pairs/{pid}/members/{uid}       true                  esattamente a e b
pairs/{pid}/card/{uid}          proiezione Tessera/Variante/Evolution (≤2 KB), scritta solo dal proprietario
pairs/{pid}/chat|inbox|rank|match/...                  create-only / per proprietario
userPairs/{uid}/{pid}           true
```
Formazione: A crea la coppia (sé stesso come `a`) e un invito monouso con scadenza → B, che conosce il token, scrive una **richiesta** `join/B` (senza accesso in lettura) → **A conferma** scrivendo `meta/b=B` e `members/B` (doppio consenso) → l'invito si chiude. B non può aggiungersi da solo; nessun terzo può entrare; nessuna ricerca per e-mail/VID.
Regole (principi): negato per default; `auth != null && auth.token.email_verified === true`; ogni accesso a `pairs/$pid/**` richiede `members/$uid` esistente; scrittura della propria `card` solo con `$uid === auth.uid`; messaggi create-only con `from === auth.uid` e `ts === now`; `.validate` su forma e lunghezze; `$other: false`; nessun nodo con `.read` a livello radice di `pairs`, `invites`, `userPairs`.
Limite strutturale dichiarato: RTDB non ha rate limit né conteggio di figli nelle regole; la garanzia «massimo due membri» deriva dal fatto che `members/$uid` si può scrivere solo se `$uid === meta/a` oppure `$uid === meta/b` (valore impostato dal solo creatore). Va **provata**, non assunta.

## 2. Altre protezioni (OWASP)
Broken access control → regole per appartenenza; injection/XSS → solo `textContent`, whitelist del codec `TVA1`; dati sensibili → nessun Diario/note/voti/progressi, ritratti e foto locale mai inviati; credenziali → nessuna chiave privilegiata nel repository (la `apiKey` web è pubblica per progetto, l'accesso dipende dalle regole; App Check opzionale); script Firebase → **SRI da calcolare** per `gstatic` (azione da autorizzare); logging → nessun dato personale; spam di inviti → limite lato client + scadenza/monouso (rate limit server impossibile senza funzioni).

## 3. Test sull'emulatore Firebase ufficiale
- Strumento: Local Emulator Suite (Realtime Database) + `@firebase/rules-unit-testing`, che permette di simulare utenti con `auth` e verificare i rifiuti con `assertFails`; richiede Node e Java 11+ (documentazione Firebase).
- Già presente: `firebase/emulator/` (script `merge`, test `users.rules.test.mjs`) — **mai eseguito**.
- **Stato in questa sandbox: BLOCKED**: `npm install` verso `registry.npmjs.org` è stato rifiutato dal proxy (HTTP 403 «no rule or network setting allows this host»), quindi firebase-tools e il jar dell'emulatore non sono installabili da qui. Evidenza: log npm del 09/12/2026. Java 11+ e Node 22 sono presenti. I test girano oggi solo su **simulatore** (`fa2_rtdb_sim.js`, 54+40 controlli) e mock: utili ma **non equivalenti** all'emulatore.
- Conseguenza: la matrice sull'emulatore va eseguita **dall'utente sul PC** (nessun account, progetto fittizio `demo-…`), oppure con un'autorizzazione di rete futura.

### Matrice minima da implementare in F1 (attori × operazione)
Attori: A (creatore verificato), B (invitato verificato), C (verificato estraneo), D (non verificato), anonimo.
| Operazione | A | B prima della conferma | B dopo | C | D / anonimo |
|---|---|---|---|---|---|
| leggere `pairs/pid/*` | sì | no | sì | **no** | no |
| enumerare `pairs`, `invites`, `userPairs`, `users` | no | no | no | no | no |
| scrivere `card/A` | sì | no | no | no | no |
| scrivere `card/B` | no | no | sì | no | no |
| leggere `invites/token` (token noto) | sì | sì | — | sì (chi conosce il token) | no |
| creare `join/B` con token valido/scaduto/riusato | — | sì/no/no | — | sì/no/no | no |
| scrivere `members/C` (terzo membro) | no | no | no | no | no |
| `meta/b` modificato dopo la chiusura | no | no | no | no | no |
| messaggio con `from` altrui / `ts` ≠ now / testo >500 / campo extra | no | — | no | no | no |
| cancellare i propri dati all'uscita | sì | — | sì | — | — |
Criteri: tutti PASS sull'emulatore ufficiale; esito da riportare integralmente; nessun «verificato» se eseguito solo sul simulatore.

## 4. Test applicativi (a due contesti Playwright con SDK mock) e regressioni
Coerenza identità Tessera↔Friends (nessun secondo editor), nessun riferimento a Firestore, guardie T0 e censimento Tessera, suite `friends_*`/`fa2_*` riallineate (v. `ANALISI_TEST_FALLITI.md`), Quiz/Rankings/Missioni invariati. Collaudo reale con due persone solo dopo, e solo ciò che l'utente conferma viene dichiarato.

> ⚠ **Aggiornamento F0 Security Audit (09/12)**: «create-only» per `chat/*` è superato: i messaggi sono creabili in coppia col contatore, modificabili dall'autore con `ed` valido, eliminabili solo come tombstone; le reazioni stanno in `rx/{mid}/{uid}`; consensi di riattivazione legati a `meta/rev`; il blocco taglia gli accessi lato regole. Modello e criteri: `SPECIFICA_DETTAGLI_TECNICI_APERTI.md` §18; regole e test: `firebase/friends3-kit/`.