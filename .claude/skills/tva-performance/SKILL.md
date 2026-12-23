---
name: tva-performance
description: Prestazioni, compatibilità Safari/WebKit e PWA di TVA Archives (iPhone/iPad, offline, Service Worker, animazioni, caricamento lazy, dimensioni). Usare per lavori su animazioni/sfondi, scorrimento, caricamento dati/moduli, sw.js, viewport iOS, memoria, o quando si valuta un peso/regressione.
---

# TVA Performance (e WebKit/PWA)

Precedenza: utente > `CLAUDE.md`/roadmap > questa skill > skill generiche. Le soglie generiche (es. «JS < 300 KB», «pagina < 1,5 MB» della skill `accessibility-wcag`/Lighthouse) **non valgono**: l'app è per scelta un singolo `index.html` da ~4,7 MB offline-first. Valgono i vincoli sotto.

## Fatti misurati nel repo
- `index.html` ≈ 4,7 MB; `atlante2/data` ≈ 9 MB (shard letti on demand), `arcade` ≈ 9,5 MB, `assets` ≈ 3,2 MB, `miss-minutes/knowledge/atlas_db.json` ≈ 2,8 MB, `tessera2` ≈ 260 KB. ZIP Netlify t9.1: 15,66 MB / 821 file (obiettivo indicativo < 25 MB, storico in `tools/release_history.json`).
- Service Worker (`sw.js`): **network-first con ripiego su cache**, cattura dinamica delle GET same-origin; precache esplicito solo di shell, quiz, arcade, Miss Minutes, moduli Atlas/Tessera, avatar, font. solo la shell principale deve avere `tva-build` == `SW_BUILD`; Quiz/Arcade si precaricano con build propria (corretto 29/11); le immagini operative di Arcade (234 file, ~3,7 MB, elenco generato in `arcade/assets/precache.json` da `tools/arcade_precache.py`) si precaricano in install con concorrenza 6, budget 20 s e catch per file (decisione utente 29/11; mai bloccante: ritratti Draft già in `ARCADE_FILES`, `arcade_hub.webp` non referenziato = escluso, il Quiz non ha immagini locali). Ogni bump di build riscarica il pacchetto nella nuova cache.
- Animazioni: gli sfondi/effetti si mettono in pausa fuori schermo (`IntersectionObserver` → `.t2-offscreen`), hanno modalità statica e rispettano `prefers-reduced-motion` (CSS di Tessera, Atlas).

## Regole
1. **Carico**: niente nuovo codice nel percorso di avvio della Home. Funzioni nuove = modulo lazy; dati grandi = shard + indice leggero; mai `JSON.parse` di file > 1 MB nel thread di avvio.
2. **Animazioni**: solo `transform`/`opacity` (compositor); `filter`/`mix-blend-mode`/`backdrop-filter` solo statici o su aree piccole (precedente: riflesso carta ridotto a solo transform in t8rc). Ogni animazione infinita deve avere pausa off-screen, variante statica e reduced-motion. Evitare layer enormi (>1 viewport) e gradienti con molti stop animati.
3. **Memoria WebKit/iOS**: immagini ritratto private in IndexedDB come `Blob`, mai `data:` base64 in `localStorage`; rilasciare `URL.createObjectURL`; nessuna tela > ~16 MP; ripulire listener `resize`/`visualViewport` alla chiusura di overlay.
4. **Scorrimento/layout iOS**: barra inferiore e linguetta Miss Minutes seguono `visualViewport`; l'overlay resta a schermo intero, solo l'iframe segue il viewport (fix mm2e.1); safe-area con `env(safe-area-inset-*)`; usare `tvaSettleScroll` per riposizionare dopo navigazioni; testare 320×568, 390×844, 768×1024 e orizzontale.
5. **PWA/WebKit**: Safari non ha `beforeinstallprompt` (installazione manuale «Aggiungi a Home»); la cache del Service Worker può essere ripulita dal sistema dopo inattività → l'app deve funzionare anche con cache vuota (dati in `localStorage`/IndexedDB sono distinti; vedi `tva-data-guardian`). Non promettere push/background sync su iOS.
6. **Rete**: nessuna richiesta nuova all'avvio; richieste esterne con `catch` e ripiego locale (es. immagini TMDB mancanti non devono rompere il layout). Sandbox senza rete → i 403 del proxy su `image.tmdb.org`/`gstatic`/`github.io` nei test sono attesi, non difetti.
7. **Misurare, non indovinare**: `tests/ui_audit.py`, `visual_check.py` (overflow/tap/fuori schermo), `tests/tessera_contrasto_t91.py`, crawl del packaging; per tempi usare `performance.now()` in Playwright su 3 run e riportare la mediana. Emulazione Chromium ≠ Safari reale: dichiarare sempre il limite e mettere in lista le verifiche Apple.

## Problemi già incontrati (non ripetere)
- Riflessi `soft-light` animati sulla carta → costosi e sfocati: ridotti a transform.
- Dimensioni del pacchetto cresciute da cartelle di sviluppo nello ZIP (167 MB): ora allowlist.
- Test `CancelledError` Playwright = rumore di chiusura, non un difetto.
- Sfondi animati: la misura del contrasto richiede di mettere in pausa le animazioni su più istanti (CSS `getAnimations()` + SMIL `setCurrentTime`).

## Stato 29/11/2026
Tessera 3.0 approvata: ZIP Netlify 15,66 MB / 822 file (`tools/release_history.json`); offline a freddo di Quiz/Arcade con immagini garantito e verificato dal packaging. Baseline audit visivo: `docs/tessera2/anteprime/t91img/audit.json` (0 overflow, 0 tap<36, 0 contrasti<4,5).

## Aggiornare questa skill
Dopo ogni macro-fase approvata: aggiornare «Fatti misurati» con i numeri nuovi (`release_history.json`), aggiungere i colli di bottiglia incontrati e i risultati dei collaudi Apple.
**Aggiornamento 03/12:** celebrazioni Evolution/Stagioni e anelli SVG animano solo transform/opacity, con reduced-motion; moduli stagioni lazy.

**Aggiornamento 03/12/2026:** Missioni ed Evolution 2.0 congelata: moduli lazy, `coerenza.css` solo colore (nessun costo di layout), `scroll-padding-top`/`scroll-margin-top` per le ancore sotto il pulsante ☰. ZIP Netlify m52b: 15,81 MB, 847 file. Safari/iPad reali ancora da collaudare dall'utente.

**Aggiornamento 09/12/2026 — Quiz Marvel 2.0 chiuso operativamente con riserve (build `20261209-1200-q7dp`, commit `59da69b`, branch `release/quiz-marvel-2.0-q7dp`, ZIP `QUIZ_MARVEL_2_0_APPROVATA_q7dp.zip`).** Pacchetto Netlify q7dp 16,59 MB / 868 file. Lezione CSP: `quiz/index.html` deve consentire `'self'` per script/stili/fetch; i test con `bypass_csp` non lo rilevano → guardie `tests/quiz_csp_test.py` e `tests/q7dp_test.py` (CSP reale). Verifiche Safari/iPad reali ancora aperte (barra URL, safe-area, `:has()` per la pausa).

### Aggiornamento Consegna E (E4)
Precache Arcade 222 file ≈ 2,0 MB (con `arcade_hub.webp` +257 KB). Test sotto carico: `a7_test` può dare long task > 700 ms se eseguito in parallelo ad altre suite (instabilità di carico, non difetto): rieseguire da solo.

