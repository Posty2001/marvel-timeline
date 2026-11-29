# TVA Release Packaging System (procedura obbligatoria, dal 29/11/2026)

Script permanente: `tools/release_package.py` — allowlist: `tools/release_allowlist.json` — storico dimensioni: `tools/release_history.json` — test: `python3 tests/release_packaging_test.py`.

## Due pacchetti distinti
| Pacchetto | Comando | Contenuto |
|---|---|---|
| **NETLIFY (deploy)** | `python3 tools/release_package.py netlify --nome NETLIFY_TEST_<build> [--prima ZIP_PRECEDENTE]` | solo risorse runtime (allowlist): `index.html`, `sw.js`, `assets/`, `atlante2/`, `tessera2/`, `arcade/`, `quiz/`, `miss-minutes/` (senza test, gateway, README) |
| **DEVELOPMENT** | `python3 tools/release_package.py dev --nome DEV_<build>` | file tracciati e non tracciati non ignorati (docs, tests, tools, data, .claude, .github, firebase…); i materiali ignorati da `.gitignore` (raw rigenerabili dal branch `db-raw`, screenshot locali, backup) non entrano |

Output di default in `../release/` (fuori dal repository): `<nome>.zip`, `<nome>.report.md`, `<nome>.manifest.json` (percorso/dimensione/sha256; il manifest NON è dentro lo ZIP di deploy).

**Regola:** per Netlify non si usa mai `zip -r .` sul repository. Nulla viene eliminato dal repository: i contenuti esclusi restano fuori dal pacchetto di deploy.

## Verifiche automatiche sul pacchetto ESTRATTO (cartella pulita)
1. ZIP integro; file essenziali presenti; nessun file non ammesso (docs, tests, tools, data, `.claude`, `.github`, firebase, gateway, test, screenshot, zip).
2. **Completezza**: contenuto dell'estratto = allowlist calcolata dal repository (nessun file runtime mancante né extra) — protegge i file a nome dinamico (shard, episodi, candidati).
3. **Riferimenti statici**: ogni percorso letterale in JS/CSS/HTML dell'estratto che esista nel repository deve esistere nel pacchetto.
4. **Service Worker**: precache letterale e avatar presenti; JSON validi; build `index.html` = `sw.js`.
5. **Crawl dinamico** (Playwright, estratto vs repository): Home/Timeline/Missioni/Friends, Episodi, Rankings, Atlante (A3, dossier), Tessera (5 sezioni), Miss Minutes, Quiz, Arcade (hub + 4 giochi), feed Live; nessuna richiesta fallita nel pacchetto che riesca nel repository, nessun errore di pagina nuovo.
6. **Offline reale**: Service Worker installato, cache equivalente al repository, ricarica offline con avvio, Tessera e Atlante.

## Controllo dimensioni
Obiettivo indicativo ZIP < 25 MB (non imposto se richiede la rimozione di risorse necessarie). Avvisi automatici: crescita > 15 % (o > 3 MB) rispetto alla release precedente in `tools/release_history.json`, file singolo > 5 MB, ZIP oltre l'obiettivo. Il report elenca le cartelle e i 15 file più pesanti e il confronto prima/dopo (`--prima`). Con `--strict` un avviso dimensionale dà exit code 2.

## Come aggiungere una nuova risorsa runtime
Nuove cartelle runtime vanno aggiunte a `include` in `tools/release_allowlist.json`; un'esclusione di singolo file è ammessa solo in `esclusioni_file` con motivo documentato. Dopo ogni modifica: `python3 tests/release_packaging_test.py` e una build `netlify` con verifica.
