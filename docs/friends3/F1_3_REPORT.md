# Friends 3.0 — F1.3 (11/12/2026, build `20261211-2000-f13`)
Stato: **IN TEST, in attesa di collaudo reale con due account e approvazione. F1 NON completata. F2–F4 NON autorizzate. Nessun deploy.**

## 1. Causa radice di F01 (pannello generato ma invisibile)
`#f3Root` è creato come figlio diretto del `body`. Il guscio di `index.html` (blocco «Cancello iniziale», ~righe 1943–2000) nasconde con `display:none !important` ogni figlio del `body` che non appartenga a una **lista bianca di classi** (`.a2`, `.home-hub`, `.friends-overlay`, `.tessera-overlay`, `.rk-root`, …), con selettori fratello del tipo `#journeyStarted:checked ~ #homeHubExited:not(:checked) ~ *:not(…)` e uno per ogni interruttore di overlay (11 selettori). `#f3Root` non era in lista: dalla Home reale (`homeHubExited` non spuntato) il suo `display` calcolato era `none` (hidden:false, 0×0), esattamente come nell'audit.
**Perché i test non lo vedevano:** `f1/f11/f12_ui_test` spuntavano `homeHubExited` prima di aprire Friends, e le anteprime nascondevano a mano i fratelli: il percorso reale non era mai provato.
**Correzione (non un `display:block` forzato):** classe dedicata `f3-overlay` su `#f3Root` (`friends3/ui.js`) e `:not(.f3-overlay)` aggiunto agli 11 selettori della lista bianca. Non si riusa `.friends-overlay` per non importare gli stili del Friends classico. Il ciclo apri/chiudi non cambia (`hidden` + `overflow` del documento ripristinato alla chiusura).
**Difetto collaterale trovato dal nuovo test:** dopo un ridisegno (arrivo dell'esito di rete) il focus usciva dal pannello modale; ora `paint()` lo riporta dentro (pulsante «Chiudi Friends»).

## 2. Ingressi e navigazione
- Barra («Friends») e link «Condividi con gli amici» della Tessera → **nuovo Friends** (se abilitato nell'ambiente TEST); se il modulo non si carica, ripiego automatico sul Friends classico.
- Il nuovo Friends ha il pulsante «Funzioni classiche: Varianti, Serate, Duelli, Archivio» → Friends classico (preservato). La Live Room della Tessera (`openSala`) continua a usare il percorso classico (D2).
- Friends classico: tab **Squadre rimosso dalla navigazione** (D1) senza toccare codice, dati, backup o notifiche storiche (una notifica con riferimento a Squadre apre ora «Comunicazioni»); statistica «squadre» tolta dall'intestazione; pulsante «Nexus» del classico rinominato «Nuovo Friends» (niente più due voci «Nexus» equivalenti).
- Non toccati: regole Firebase, baseline, lockfile, Quiz, Missioni, Atlas, Database, Miss Minutes, Image Resolver, XP.

## 3. Verifiche eseguite (Chromium EMULATO; rete Firebase SIMULATA)
- **Nuovo** `python3 tests/f13_open_test.py`: **97/97** sull'app intera (CSS, caricatore, cancelli, navigazione veri; stato Home reale con `homeHubExited` non spuntato): iPhone / iPad verticale / iPad orizzontale × tema scuro, chiaro, automatico; apertura da pulsante barra, chiusura, riapertura, Esc, focus nel pannello, uno solo `#f3Root`, scorrimento ripristinato, funzioni classiche, assenza di Squadre, dal classico al nuovo, dalla Tessera, con Service Worker attivo.
- Prova rosso→verde: prima della correzione la stessa apertura dava `display:none`, 0×0 (riproduzione locale); dopo, 390×844 `display:block`.
- Guardia T0 **72/72** (nuova sezione G6: ammette solo le modifiche F1.3 al guscio, invertibili esattamente), censimento OK, `tessera2_core` 13, `f11_pubread` 30, `f1_core` 42, config guard 19, `quiz_csp` 14, `f1_ui` 34/34; `f11_ui`, `f12_ui`, `tessera2_ui`, `sw_cold_offline`, `release_packaging`: vedi nota di consegna.
- Anteprime reali (nessun elemento nascosto a mano): `docs/friends3/f13_anteprime/` (13 immagini).

## 4. Limiti dichiarati
Non eseguiti: collaudo reale con due account su Firebase TEST, Safari/iPad reali, emulatore ufficiale con kit aggiornato (non servito: regole invariate). Audit generale: `docs/TVA_ARCHIVES_AUDIT_GENERALE_11122026.md`.
