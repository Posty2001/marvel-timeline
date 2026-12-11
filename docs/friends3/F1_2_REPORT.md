# Friends 3.0 — F1.2 (build `20261211-1700-f12`) — correzioni dopo il collaudo ufficiale

Stato: **IN TEST, in attesa di collaudo e approvazione. F1/F1.1/F1.2 NON dichiarate «completate». F2 non autorizzata. Nessun deploy.**
Branch `test/tva-archives`. Regole Firebase, baseline F0, suite di sicurezza e `package-lock.json`: **non modificati** (hash invariati; `npm run baseline` = 10 file integri; `make-rules.mjs --check` = coerenti).

## Esito del collaudo dell'utente (11/12, Node v24.21.0, Temurin 21, emulatore ufficiale)
Lint 63+83 espressioni, 0 problemi · 8 test F1: 8/8 · 49 test F0 sulle regole F1: **49/49, 0 falliti** (57/57 in totale). Il passo 5 risultava «NEGATIVO» per un difetto del mio script, non delle regole (log in `ESITO_COLLAUDO_F1_UTENTE_11122026.txt`).

## Correzioni
1. **Lettore degli esiti** (`f1/parse-node-test.mjs`). Causa radice: lo script cercava `^# pass N` (formato TAP); Node 24 stampa `ℹ pass 49` → `-1/-1`. Ora riconosce spec e TAP, CRLF e codici ANSI; senza riepilogo conta le righe di esito dichiarandolo; se non riconosce nulla l'esito è «non determinabile» (mai un passaggio per default). Prova senza emulatore sul formato reale: `node f1/parse-selftest.mjs` (6 casi), inserita come passo 0 di `collaudo-f1.ps1`.
2. **Ritiro con Friends chiuso.** Nuova sincronizzazione senza interfaccia (`tvaF3.sync()` → `tvaF3UI.sync()`): carica il modulo, riusa la sessione Firebase già salvata e riallinea la card. La attiva `tessera2/pubread.js` (sola lettura della chiave locale di Friends): al cambio di privacy della Tessera (confronto leggero ogni 3 s, attivo solo se esiste un consenso) e all'avvio se resta una revoca non confermata (anche dal caricatore di Friends dopo 5 s). Si ferma da sola dopo 30 s senza lavoro. Mai ritiri per un dato mancante: se la Tessera non è ancora leggibile, la card non viene toccata. Se la sessione è scaduta, la revoca resta «locale» e riprende al prossimo accesso.
3. **Ripetizione automatica.** Scritture della card fallite (timeout/rete): nuovi tentativi con attesa crescente 4 s → 10 s → 30 s → 1 min → 2 min → 5 min; subito alla riconnessione (`online`, `tva-f3-conn`). Difetto trovato: dopo un errore la stessa chiave bloccava ogni riprova — corretto. `PERMISSION_DENIED` (regole non aggiornate) non si ripete e viene mostrato.
4. **Tre stati della revoca**, persistenti (`out` nella chiave locale di Friends, additiva) e mostrati in «Le Tessere»: **registrata su questo dispositivo** (decisa, invio in corso) → **in attesa di connessione** (offline o fallita, riprova da sola, con n. tentativi) → **confermata dal server** (scrittura accettata, con data). «Confermata» solo dopo la risposta del server.
5. **Anteprime nere.** Causa: sotto l'overlay la pagina dell'app è alta ~25.000 px e Chromium restituiva a volte un frame vuoto (18 su 54 erano vuote, non quattro). Lo script nasconde il resto dell'app, ripete lo scatto e FALLISCE se l'immagine resta vuota. Ora 72 immagini (aggiunte le schermate 10–12 delle revoche), 0 vuote (controllo sui pixel).

## Modifiche a codice condiviso (tutte additive)
- `index.html`: nel solo caricatore di Friends, funzione `sync()` + ripresa delle revoche in attesa. La guardia T0 ha la nuova verifica **G5** (ammette solo queste due aggiunte; G1–G4 invariate: Tessera congelata identica a `6ed96e4` salvo la riga D-LS-3).
- `tessera2/pubread.js` (file di F1.1), `friends3/ui.js`, `sw.js`/build.

## Verifiche eseguite (Chromium EMULATO, rete simulata)
`tests/f12_ui_test.py` **22/22** (nuovo: ritiro con Friends mai aperto su iPhone e iPad verticale, due errori consecutivi + ripetizione, offline → riconnessione) · `f11_ui_test` 57/57 · `f1_ui_test` 34/34 · `f11_pubread_test` 30/30 · `f1_core_test` 42 · config guard 19 · `quiz_csp_test` 14 · T0 **71/71** · censimento OK · `tessera2_core_test` 13 · `tessera2_ui_test` 110/110 · `sw_cold_offline_test` 0 errori · `release_packaging_test` 21/0 · kit: `parse-selftest` 6/6, regressione F0 sul simulatore 49/49 (NON ufficiale).
**Non eseguito da me:** emulatore ufficiale con i file corretti (lo esegue l'utente con `f1\collaudo-f1.ps1`), Firebase TEST reale, prova a due dispositivi, Safari/iPad reali.

## Limiti dichiarati
- Il risveglio per cambio di privacy richiede che la Tessera sia caricata (lo è quando la si modifica); la ripresa delle revoche pendenti all'avvio non lo richiede.
- Con sessione Firebase scaduta o rete assente la revoca non può raggiungere il server: resta «locale»/«in attesa» e lo dice.
- I tempi di attesa dei tentativi sono una scelta tecnica, modificabile.
