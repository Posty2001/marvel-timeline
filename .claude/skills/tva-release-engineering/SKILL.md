---
name: tva-release-engineering
description: Procedura di rilascio e chiusura di TVA Archives: bump build, guardie, commit/push, ZIP Netlify tramite TVA Release Packaging System, registri roadmap/CLAUDE.md, protocollo di chiusura macro-fase. Usare ogni volta che si prepara una build, uno ZIP, un commit di fase o la chiusura di una macro-fase. Integra il Packaging System senza duplicarlo.
---

# TVA Release Engineering

Fonte unica per ZIP/deploy: `docs/TVA_RELEASE_PACKAGING.md` e `tools/release_package.py` (**non riscrivere né duplicare**: qui solo il processo attorno). Precedenza: utente > `CLAUDE.md`/roadmap > questa skill.

## Vincoli
Solo branch `test/tva-archives`; `main` (produzione) congelato; 0 €; **nessun deploy, pubblicazione o attivazione di servizi esterni senza autorizzazione esplicita** (anche il deploy del gateway è dell'utente); push senza `--force`; mai committare segreti, `.env`, raw/staging ignorati. Mai `zip -r .`. Le skill e `.claude/` **non entrano mai** nel pacchetto Netlify.

## Sequenza di una build
1. **Leggere roadmap**, verificare aree congelate e autorizzazioni della richiesta.
2. Lavorare in modo additivo; per debug: `systematic-debugging`; prima di dichiarare un esito: `verification-before-completion` (comando eseguito, output letto).
3. **Bump build** (tre luoghi, mantenere coerenti): `index.html` riga `<meta name="tva-build" …>`, `sw.js` `SW_BUILD` e `CACHE_NAME`. Formato `AAAAMMGG-HHMM-<tag>`. Esito 29/11 (verificato): le shell di Quiz/Arcade hanno build proprie e NON vanno allineate al bump; il SW le salva se dichiarano un `tva-build` (solo `index.html` deve uguagliare `SW_BUILD`). Dal 29/11 anche le immagini operative di Arcade sono precaricate (`arcade/assets/precache.json`: dopo aver aggiunto/rimosso un'immagine nelle cartelle di gioco rigenerarlo con `python3 tools/arcade_precache.py --scrivi`, altrimenti `release_packaging_test` fallisce). Guardie: `tests/sw_cold_offline_test.py` e `cold_offline_check` nel packaging (offline a freddo senza aver visitato Quiz/Arcade: pagine, immagini necessarie ricavate dalle pagine, nessuna risposta ≥400).
4. **Guardie** (solo le pertinenti, niente suite ripetute se il codice non è cambiato; niente test manuali ripetitivi): sempre `python3 tests/tessera_t0_test.py` (56) + `python3 tools/tessera_censimento.py --verifica` se si tocca Tessera/catalogo; poi le suite dell'area. Le suite lente girano in background con log (`> /tmp/x.log &`) e si attende il marcatore di fine. Fallimenti noti: `tests/KNOWN_FAILS.json`. Rumori attesi della sandbox: 403 del proxy su `image.tmdb.org`/`gstatic`/`posty2001.github.io`; `CancelledError` Playwright dopo «ok».
5. **ZIP Netlify**: `python3 tests/release_packaging_test.py` poi `python3 tools/release_package.py netlify --nome NETLIFY_TEST_<build> --prima <zip precedente in /home/claude/release/>`; riportare dimensioni prima/dopo, file esclusi, verifiche sull'estratto (completezza, riferimenti, SW, crawl, offline) e avvisi (preesistente: «crawl index.html FAILED identico nel repository»). Nuova cartella runtime → `include` in `tools/release_allowlist.json`.
6. **Registri**: `docs/MASTER_ROADMAP.md` (storico + registro: stato, versione, commit, ZIP, problemi aperti, approvazione) e `CLAUDE.md` (paragrafo di fase), report `docs/…_REPORT.md`. Mai eliminare requisiti futuri.
7. **Commit** con trailer: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` e `Claude-Session: <url sessione>` (come indicato dal sistema), `git push origin test/tva-archives`, consegna con `SendUserFile` (ZIP + report packaging + report di fase).

## Protocollo di chiusura macro-fase (invariato)
Nessun problema noto irrisolto · nessuna funzionalità approvata incompleta · nessuna regressione · **approvazione esplicita dell'utente** (test superati ≠ approvazione) · **aggiornare TVA Design System e le skill TVA pertinenti** (`references/update-protocol.md`; checklist «Aggiornare questa skill» in ciascuna) · tag Git di rilascio solo dopo l'approvazione (`release/<area>-<build>`), area congelata e annotata in `CLAUDE.md`. Verifiche Apple reali non eseguite = elencate come «da fare dall'utente»; mai «verificato su Safari/iPad» da Chromium emulato.

## Workflow esterni
`gh workflow run tmdb-sync.yml -R Posty2001/marvel-timeline --ref test/tva-archives -f <modalità>=true -f solo_episodi=false` (raccolte dati, solo branch `db-raw`); il gateway Miss Minutes sta in un altro repo e si ridistribuisce solo dall'utente.

## Rilasci congelati
`release/miss-minutes-1.0-mm6`, `release/atlante-2.0-a70`, `release/database-expansion-db9`, `release/tessera-3.0-t91img` (+ ZIP `…_APPROVATA_…` conservato in `/home/claude/release/`). Chiusura Tessera 29/11: tag, ZIP approvato, registri, skill e Design System aggiornati.

## Aggiornare questa skill
Dopo ogni macro-fase approvata: nuove guardie, nuove cartelle runtime, nuovi incidenti di rilascio, esito della verifica del punto 3.
**Aggiornamento 03/12:** build M4 `20261203-1700-m4`; nuovi file runtime `missioni2/stagioni*.js/.css` nel precache `A3_FILES`; test legacy con `|| true` resi reali; `tessera2_core_test.js` aggiornato (15 sfondi, emblemi fino a e64). Non eseguire le suite in parallelo.
**Aggiornamento 03/12 (M4.1):** build `20261203-2100-m41`; test legacy corretti (tva_test, fy_test), tva_old documentato come non eseguibile; non reintrodurre `|| true`.

## M5 (03/12/2026)
I test UI usano server locale sulla porta 8124 (`python3 -m http.server 8124 --bind 127.0.0.1` dalla radice del repo) da avviare prima delle suite. `d3a_test` richiede una baseline mancante (preesistente).

**Aggiornamento 03/12/2026:** congelamento = tag e branch `release/<area>-<build>` sul commit approvato + ZIP definitivo (copia del pacchetto Netlify della build approvata, rinominato) + report. Lezioni: un test automatico che salta i contenitori tematici può nascondere difetti (caso «Conclusa», `tests/m52_chip_test.py`); CSS `:is()` eredita la specificità dell'argomento più forte (usare `:where()` nei pin). Regressione ridotta ammessa se le modifiche sono solo CSS, dichiarandolo.

**Aggiornamento 09/12/2026 — Quiz Marvel 2.0 chiuso operativamente con riserve (build `20261209-1200-q7dp`, commit `59da69b`, branch `release/quiz-marvel-2.0-q7dp`, ZIP `QUIZ_MARVEL_2_0_APPROVATA_q7dp.zip`).** Congelamento Quiz: branch `release/quiz-marvel-2.0-q7dp` pubblicato; tag locale `release/quiz-marvel-2.0-q7dp-approvata` (push del tag rifiutato 403); ZIP = copia del pacchetto Netlify della build. Guardie del Quiz da eseguire solo se si tocca la pagina Quiz: `quiz_csp_test`, `q7dp_test`, `q2_freeze_test`. Report `docs/QUIZ_MARVEL_2_0_CONGELAMENTO_REPORT.md`.

### Aggiornamento Consegna E (E3–E4)
Il controllo «cold offline» del packaging ha intercettato un asset escluso ma referenziato: dopo ogni modifica a CSS/HTML che referenzia immagini, rigenerare il manifest di precache e rieseguire `tests/release_packaging_test.py` (21). Per i test Arcade che usano `ROOT` passare l'URL radice (`http://127.0.0.1:8124/`).



## Consegna F (23/12/2026) — lezioni
- Prima di una RC eseguire `python3 tools/rc_static_audit.py` (CSP, SRI, sink, segreti, progetto Firebase) e `python3 tools/rc_perf_probe.py` (misure emulate, da confrontare col collaudo reale). Le pagine Arcade attive hanno CSP propria (`tests/f_arcade_csp_test.py`): i test legacy con espressioni-stringa in `wait_for_function` usano `bypass_csp=True` (limite del harness, non dell'app).
- Un test rosso preesistente non si «accetta»: cercare la causa (nel 100 % dei casi di F era il test: ingresso Friends 3.0, whitelist del feed approvato, XP di un Rapporto legittimo, confronti storici obsoleti, percorsi d'ambiente).
