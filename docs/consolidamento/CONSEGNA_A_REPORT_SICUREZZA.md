# Consegna A — Report sicurezza essenziale (15/12/2026, build `20261215-1200-ca1`)

## Fatto
1. **SDK Firebase classici in locale con SRI.** `index.html` non carica più nulla da `gstatic.com`: app/database/auth compat 10.13.0 da `friends3/vendor/firebase/10.13.0/` con `integrity="sha384-…"`. Provenienza: file byte-identici al pacchetto npm `firebase@10.13.0` (Apache-2.0). Registro: `CONSEGNA_A_REGISTRO_DIPENDENZE_SDK.md`. Precache offline nel Service Worker.
2. **Isolamento classico/Friends invariato**: stessa copia SDK condivisa (stessa versione), Friends opera su app con nome `tva-friends3` e progetto TEST; l'app classica resta con `CLOUD_ENABLED=false`.
3. **CSP rivista** (`index.html`): `script-src 'self' 'unsafe-inline'` (rimosso `https://www.gstatic.com`); `connect-src` senza `https://firestore.googleapis.com`. Il ramo Firestore del Friends classico è dormiente (`ON=false`, 0 chiamate): se lo si riattivasse servirebbe riaprire la CSP (documentato). `unsafe-inline` resta (script/stili inline dell'app: rimozione = lavoro strutturale per una fase successiva, non anticipato). CSP del Quiz non toccata (`tests/quiz_csp_test.py` 14/0).
4. **Audit sink HTML (144 totali: 74 letterali, 9 con escaper, 61 dinamici).** Revisionati i 61 dinamici: 2 difetti reali corretti — ricerca globale («Nessun risultato per «…»»: la query digitata veniva inserita come HTML) e pannello info della Timeline unificata (`label`/`ref`, ora escapati). Gli altri: etichette/valori statici o numerici, costruttori SVG interni, oppure già passati da `rgEscAttr*` (nomi di classifiche/gruppi Friends classici, Live Room). Registro: `evidenze/innerhtml_revisione.json`; guardia `tests/ca_innerhtml_guard.py` (fallisce per ogni nuovo sink dinamico non rivisto). **Limite:** i punti a rischio sono stati letti nel contesto; i restanti dinamici sono stati classificati dall'espressione, non tracciati uno per uno fino alla sorgente.
5. **Censimento residui Firestore**: `firebase.firestore` compare solo nel blocco `friends3-js` dormiente (4 occorrenze); nessun altro file carica SDK da gstatic. Non rimosso (decisione: conservato, requisito storico).

## Non fatto / aperto (riserve)
- R-001 privacy ascoltatori Friends: resta obbligatoria prima della release; nessuna modifica alle regole Firebase in questa consegna (F3 SHA `970493fb…4af41` invariata).
- R-006 parziale: SRI e gstatic chiusi; `unsafe-inline` e CSP per-pagina restano.
- Verifica di provenienza solo contro npm (gstatic non raggiungibile dalla sandbox).
- Test con emulatore ufficiale delle regole: non rieseguito (regole invariate).
