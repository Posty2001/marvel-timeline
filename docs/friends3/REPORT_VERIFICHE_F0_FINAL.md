# Friends 3.0 — F0 Final Polish: report delle verifiche (09/12/2026)

Prototipo: `docs/friends3/prototipo/index.html` (file unico, nessuna dipendenza esterna, locandine = segnaposto SVG originali, avatar locali). Il confronto grafico prima/dopo è in `docs/friends3/confronto/` (v1 conservata in `prototipo_v1/`).

## A. Verificato davvero (eseguito, esito letto)
| Verifica | Esito |
|---|---|
| 30 schermate × 3 viewport (iPhone 390×844, iPad verticale 820×1180, iPad orizzontale 1180×820) + 15 stati speciali (chat offline/selezione/modifica/tastiera simulata, tema chiaro, legame chiuso, riattivazione, archivio chat, Match, Tessera con XP nascosti, 3 Rankings, filtro Archivio): **133 catture** | generate |
| Overflow orizzontale del documento | 0 |
| Elementi interattivi < 44 px | 0 |
| Errori di pagina/console, richieste fallite (nessuna risorsa esterna) | 0 |
| Tema scuro predefinito con sistema operativo in modalità chiara | `rgb(16,16,20)` ✔ (scelta manuale scuro/chiaro/auto persistita in localStorage con try/catch) |
| Affinità mostrate = formule DT6 ricalcolate in Python (`python3 tests/friends3_affinita_proto_test.py`) | film 74, serie 77, media 76 — identici |
| Revisione visiva sistematica su tutte le schermate (fogli di contatto) | difetti trovati e corretti: tap target, overflow di 3 px (colonna grid), avatar collassati, etichette «Top 5» → «Top 8» |
| Regole Firebase: sintassi JSON, sintassi dei test e dello script SDK | `json ok`, `node --check` ok |

## B. Simulato nel prototipo (comportamento mostrato, non reale)
Invio/modifica/eliminazione/reazioni dei messaggi, coda e stati di rete, tastiera di sistema (riquadro disegnato), risposte del partner, conferme, avanzamento di riattivazione/archiviazione/invito/duello, creazione di serate e raccolte. Nessun dato esce dal browser.

## C. Statico (solo presentazione)
Locandine segnaposto, avatar, testi, date, elenchi di Serate/Archivio/Comunicazioni, domande del Duello (il motore Quiz non è toccato).

## D. NON verificato (non va dichiarato superato)
- **Regole Firebase con emulatore ufficiale:** NON ESEGUITO (npm 403 nella sandbox; Java non disponibile). Il kit `firebase/friends3-kit/` è pronto per il PC dell'utente (RUN.md + REPORT_TEMPLATE.md); i 10 test sono **scritti ma mai lanciati**: le regole potrebbero richiedere correzioni al primo avvio.
- Comportamento su Safari iPhone/iPad reali (le catture sono Chromium emulato); tastiera iOS reale, safe area reali, scorrimento e animazioni.
- Coda offline persistente e dedupe, riconciliazione, backup/ripristino, archivio chat con impronta: da implementare e provare in F2.
- Contrasto WCAG misurato sul prototipo: non eseguito in questa consegna (i token sono quelli M5.2; verifica in F4).
- Nessuna configurazione Firebase reale, nessun deploy, nessuna modifica al runtime dell'app o ai core congelati.

## E. Limiti dichiarati del prototipo
Tessera = riproduzione SVG del linguaggio della Tessera reale (cornice oro doppia, TIME VARIANCE AUTHORITY, finestra avatar, VAR-ID), non il renderer dell'app; carattere serif di sistema al posto di Spectral (nessun font remoto). Le immagini reali delle locandine arrivano da TMDB a runtime.
