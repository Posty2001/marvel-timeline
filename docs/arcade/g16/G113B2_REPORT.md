# Secret Wars Draft — G1.13b.2 «Chiusura del percorso mpClear» (26/12/2026, build `20261226-2300-g113b2`)

Stato: **IN TEST, in attesa del collaudo reale e dell'approvazione; NON approvata, NON completata.** Nessun deploy, nessun costo, produzione intatta, R-001 APERTA.
Motore 4.2/4.1.0, roster, statistiche, costi, estetica, salvataggi storici e regole Firebase invariati. Nessuna funzionalità aggiunta.

## Difetto (audit indipendente sulla G1.13b.1)
`mpClear()` in `store42.js` rimuoveva la chiave della partita in corso senza controllare cosa contenesse. Un salvataggio illeggibile/non valido la cui copia integrale era fallita (quota) poteva quindi essere eliminato:
- da `recordResult()` a fine partita (percorso più probabile: esito registrato, partita a metà del giocatore cancellata);
- da «Scarta», da «Inizia la nuova» (guardia partita in corso) e dall'abbandono Coppa.

## Correzione
- `mpClear(st, known)`: contenuto assente → `true`; versione futura → `false` (mai toccata); contenuto **valido** (stessa validazione di `mpLoad`) → rimosso; contenuto illeggibile/non valido/con ID ignoti → rimosso **solo dopo** una copia integrale verificata (`preserve`, slot `-mp-corrupt`, `-2`, `-3`); se la copia non riesce → `false`, `why() === 'protected'`, originale intatto byte per byte. La rimozione è riletta (`getItem == null`).
- `arena.js`: un solo helper `clearMp()` usato da tutti i cinque chiamanti (recordResult x2, Scarta, guardia partita in corso, abbandono Coppa); se la pulizia fallisce lo stato in memoria viene riletto dallo storage (mai «nessuna partita» dichiarato a vuoto). Scarta mostra un avviso esplicito; il menu mostra l'avviso «salvataggio non leggibile e non conservabile: resta com'è, intatto» (anche al ricaricamento).
- L'esito della partita resta registrato (archivio + RID atomici, G1.13b.1): la protezione riguarda solo il salvataggio illeggibile.

## Test (rosso → verde)
- `node tests/g113b1_test.js`: **60/60** (10 nuovi, sezione 7: copia fallita, copia ignorata in silenzio, copia riuscita, ID ignoti, valido senza spazio, `removeItem` che lancia, assente, futuro, esito registrato con mp illeggibile). Sullo store precedente: **5 rossi** (`STORE42=…`).
- `python3 tests/g113b1_ui_test.py`: **40/40** (CSP reale; nuovo: partita finita con mp illeggibile e copie impossibili → esito registrato una volta, originale intatto byte per byte, nessuna copia parziale; ricaricamento con avviso). Sul codice precedente: **2 rossi**.
- Regressioni eseguite verdi: g113b 421/0, g113b_ui 50/0, g113_ui 38/38, g113_engine 1129/0, g112_engine 174/174, g112_ui 73/73, g1121_ui 166/166, Arcade hub 13/13 (+ draft3/ux/offline v. registro finale), T0 79/0, censimento ok, f_arcade_csp 0 violazioni, e3_palette, release_packaging 21/21.
- Chromium emulato; Safari/iPad reali e due account NON eseguiti.

## Residui dichiarati (non risolti)
Stato `protected` = solo avviso, nessun recupero guidato; con i tre slot di copia occupati da altri originali la copia fallisce → protezione (sicura, ma l'utente deve liberare spazio); Hulk/Galactus/Strange/Thanos/Capitan America forti in 1v1 (non toccati).

## Congelamento tecnico del Draft 4.2 (PREPARAZIONE, subordinata al collaudo reale)
Non eseguito: il congelamento (tag, branch di rilascio, ZIP «APPROVATA», annotazione in CLAUDE.md) avverrà **solo dopo** il tuo collaudo reale e l'approvazione esplicita. Checklist pronta in `docs/arcade/g16/G113B2_CONGELAMENTO_CHECKLIST.md` (perimetro, riferimenti, guardie permanenti, criticità conservate). Nessuna ulteriore fase di sviluppo del Draft è aperta.
