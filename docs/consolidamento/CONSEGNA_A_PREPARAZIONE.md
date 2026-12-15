# CONSEGNA A — FONDAZIONI: PREPARAZIONE (15/12/2026) — NON AVVIATA

**Avvio subordinato** a: (1) conferma dell'utente del collaudo funzionale di Friends F4; (2) conferma delle decisioni delle proposte tecniche (`PROPOSTE_TECNICHE_CP0_REV.md`). Questo documento prepara soltanto: nessuna modifica al runtime.

## 1. Perimetro e vincoli
Design System come **fondazione runtime condivisa** (non solo documento); cambio palette ≠ redesign; nessuna riscrittura indiscriminata del monolite (`index.html` ~4,7 MB); CSP più stretta **senza rompere il caricamento del Quiz** (guardia `python3 tests/quiz_csp_test.py`); non eliminare Firestore o altri componenti prima di aver verificato tutti gli usi (funzioni storiche, sync, migrazione, rollback); TEST only, 0 €, nessun deploy; guardie T0/censimento sempre.

## 2. Design System runtime condiviso — piano
| Elemento | Stato attuale (da codice) | Piano A |
|---|---|---|
| Token | `references/palette.json` (skill) + variabili `:root` sparse in `index.html`, `tessera2.css`, `atlante2/*.css`, `quiz2/ui.css`, `friends3/f4.css`, `missioni2.css` (non unificate) | nuovo `assets/tva-tokens.css` (additivo, caricato prima degli altri) con alias **che puntano ai valori già in uso** (nessun cambio visivo); mappa token→palette.json con test di allineamento (`tools/tokens_audit.py` esteso) |
| Tipografia | font Google (Spectral, ecc.) dichiarati per modulo | scala tipografica unica (`--t-*`) e `font-family` condivisi; invariati i font approvati |
| Tema scuro/chiaro/auto | Quiz (preferenza `tva-quiz-theme`), Friends (tema proprio), Atlas/Tessera per mondi | strato `data-tva-theme` + `prefers-color-scheme`; ogni modulo mappa i propri token; nessuna perdita delle scelte esplicite salvate |
| Safe area | `env(safe-area-inset-*)` in molti moduli, non uniformi | variabili `--safe-t/b/l/r` condivise; barre fisse via componenti |
| Focus visibile | assente/variabile | `:focus-visible` globale con anello token (contrasto ≥3:1) |
| Contrasto | `tests/tessera_contrasto_t91.py` (12 sfondi), `visual_check.py` | audit globale dei token testuali ≥4,5:1 (AA) |
| Componenti | pulsanti, schede, pannelli, chip, barre duplicati per modulo | libreria `assets/tva-ui.css` (classi `tva-btn`, `tva-card`, `tva-chip`, `tva-sheet`, `tva-bar`) **adottata gradualmente** (nuovi moduli e schermate toccate), non sostituzione di massa |
Test: `visual_check.py` prima/dopo, `compare_shots.py`, rubrica 10 criteri, guardie T0/Quiz CSP/Friends open (`f13_open_test`). Il pacchetto Netlify: aggiungere i due file all'allowlist (`tools/release_allowlist.json`).

## 3. Censimento flussi `innerHTML` (strumento `tools/cp_innerhtml_census.py`, dati `evidenze/innerhtml_censimento.json`)
144 sink: letterali 74 · con escaper 8 · **dinamici da revisionare 62** (`index.html` 49, `tessera2/tessera2.js` 7, Arcade 6). Euristica, **non** esito di sicurezza. Priorità di revisione manuale (dati di altri utenti/ricerca): `index.html` ≈27840 (query di ricerca in «Nessun risultato per…»), ≈26993/27042/27111/27172 (classifica/gruppi Friends **classico**: nomi dal cloud), ≈29743 (presenza Live Room), ≈31310, ≈23611, ≈26312, ≈23713/23850/23879. Azione A: per ogni sink D classificare origine (costante, dato locale sanificato, **dato di terzi**), sostituire con `textContent`/nodi per i soli casi con dati di terzi o ricerca; test di regressione per ciascuno; nessuna riscrittura di massa. Friends 3.0 e Quiz 2.0 usano già solo nodi/`textContent` (0 sink dinamici rilevati in `friends3/`, `quiz2/`).

## 4. SRI degli SDK
Stato: tre `<script>` statici (`firebase-app-compat`, `-database-compat`, `-auth-compat`, v10.13.0, `www.gstatic.com`) **senza `integrity`**, caricati all'avvio anche con `CLOUD_ENABLED=false`. Hash non calcolabili dalla sandbox (proxy 403 su gstatic). Procedura per l'utente: `powershell tools/sri_firebase.ps1` → incollare gli hash → `python3 tools/apply_sri.py` → verificare nel browser (avvio, login, nessun errore CSP/SRI). Alternative da decidere: (a) SRI su gstatic (richiede `crossorigin="anonymous"`); (b) **vendoring locale** degli SDK classici come già fatto per Friends 3 (`friends3/vendor/firebase/10.13.0`): elimina la dipendenza da gstatic e permette CSP `script-src 'self'` (con `'unsafe-inline'` ancora presente per gli script inline del monolite) — scelta tecnica + peso (+~400 KB) da approvare. Nessuna dipendenza aggiornata.

## 5. Revisione CSP (fatti)
`index.html`: `script-src 'self' 'unsafe-inline' https://www.gstatic.com`; `connect-src` include `firebaseio`, `identitytoolkit`, **`firestore.googleapis.com`**; `style-src 'unsafe-inline'`. `quiz/index.html`: `default-src 'none'; script-src 'self' 'unsafe-inline'…` (regressione storica 04–09/12 risolta; guardia permanente). Passi: (1) rimuovere `gstatic` da `script-src` **solo dopo** vendoring (§4b); (2) rimuovere `firestore.googleapis.com` da `connect-src` **solo dopo** il censimento Firestore (§6) e dopo aver provato che nessuna funzione storica/rollback lo usa; (3) valutare nonce/hash per eliminare `'unsafe-inline'` — fuori da A (richiede estrarre gli script inline del monolite: rischio alto, rinviare con decisione); (4) test: `quiz_csp_test.py`, `f13_open_test.py`, crawl del packaging, `webapp-testing` con CSP reale (non `bypass_csp`).

## 6. Censimento dipendenze Firestore residue
Fatti (grep su `index.html` e moduli): ramo F1 **neutralizzato** nel Friends classico (righe ≈41680–41757) con `SDK_URL` di `firebase-firestore-compat.js` caricato **solo a richiesta**; 4 occorrenze `firebase.firestore` nel guscio; `CLOUD_ENABLED=false`; Friends 3.0 non usa Firestore (decisione D, solo RTDB+Auth); regole/kit `firebase/` non contemplano Firestore. **Da verificare prima di toccare**: (a) funzioni storiche classiche (Friends classico, gruppi/Squadre conservati per D1: codice e dati NON eliminati), (b) migrazione/ripristino da backup che contengano strutture Firestore, (c) rollback alla produzione (`marvel-timeline-2d97d`, congelata). Proposta A: **non rimuovere codice**; limitare a rimuovere `firestore.googleapis.com` dalla CSP **solo se** i test (sync, backup, apertura Friends classico dal ripiego) passano con la CSP ristretta; altrimenti documentare come residuo accettato (R-006).

## 7. Ordine di esecuzione proposto per A (dopo via libera)
A1 token e tipografia condivisi (`tva-tokens.css`, nessuna variazione visiva) → A2 focus/safe-area/tema auto → A3 componenti condivisi adottati nelle sole schermate toccate → A4 revisione sink `innerHTML` prioritari → A5 SRI/vendoring (con azione dell'utente per gli hash) → A6 CSP (passi 1–2) → A7 censimento Firestore con esito → A8 test, rubrica, report, aggiornamento Design System/skill dopo approvazione. Una sola consegna cumulativa.

## 8. Cosa NON si fa in A
Redesign di schermate; riscrittura del monolite; rimozione di Firestore/codice storico; modifica delle regole Firebase (F3-R3 accorpata a una modifica necessaria futura); aggiornamento dipendenze; deploy; modifica di XP/PC/soglie/ricompense/salvataggi/ID.
