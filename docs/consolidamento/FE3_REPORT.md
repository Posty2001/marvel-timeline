# FE.3 — TVA Arcade Cinematic Edition (build `20261226-1200-fe3`)

Stato: **IN TEST, in attesa di collaudo Apple reale e approvazione. NON completata.** Base: build `20261226-0400-fe2`, commit `6520a90`. Nessun deploy, nessun costo, produzione intatta, FE.4 NON avviata, R-001 APERTA.

## Cosa è cambiato (solo presentazione)
**Secret Wars Draft** (`g113.html` 120 combattenti e `g112.html`):
- Reclutamento: carte premium per classe (D→S+, cornice/riflesso/badge classe/moneta potenza/pip di costo, stato bloccato leggibile), griglia 2/4 colonne, slot squadra numerati, entrata scaglionata.
- Arena: palco con faro e linea di pavimento, bordo carta per tier, flash e "punch" sul colpo (derivati dagli eventi `TvaFx`, mai dall'esito).
- VS con fendente e pillole di classe; Suprema con raggi, anello e titolo animato; K.O. con fendente; finale con raggi e nastro MVP.
- Audio originale sintetico (WebAudio, nessun file): master gain + compressore, tetto di voci (6 ogni 450 ms), nuovo suono `select`, pausa a tab nascosta, **spento di default**, pulsante «Suoni» con preferenza locale `tva-fe3-audio-v1`; gli effetti non influenzano mai il motore.
- Corretto un **difetto preesistente** (anche su fe2): nel finale titolo e MVP venivano compressi/tagliati (`.scr.fin>*{flex:none}`).
**Quiz Marvel** (`quiz2/fe3.js/css`, aggancio additivo a `tvaQuizUI.after`): tensione del timer (vignetta e impulso a ≤10 s), palco della Prova Suprema/boss, nodi boss pulsanti, celebrazione dei risultati (raggi, particelle, badge «Nuovo record»/«Nuovo traguardo» solo se il testo dei record lo dichiara). **Hub Arcade** (`arcade/fe3-hub.css`): card più alte, luce e ingresso, bagliore.
Reduced-motion rispettato (`prefers-reduced-motion` e `data-rm=on`), solo `transform`/`opacity`.

## Invarianti (verificati)
Impronte SHA-256 identiche a `6520a90` per `combat12.js, recruit12.js, store42.js, kits108.js, strength12/113.js, cfg113.js, combat.js, roster120.json, kits120.json, quiz2/core.js, missioni2/core.js` (`tests/fe3_test.py` + `tests/fe3_protected_sha256.json`). Ruota, XP, PC, salvataggi, palette, Tessera, Friends, Atlante non toccati. `cine.js` (presentazione) modificato solo per l'audio.

## Verifiche
Nuovo `python3 tests/fe3_test.py` 40/40 (5 viewport 320→1440: carte decorate, badge, nessun overflow/errore JS, audio OFF, reduced-motion, finale non compresso, impronte). Bug reale trovato dal test e corretto: le animazioni dei pseudo-elementi della carta non erano spente in reduced-motion. Altre guardie: vedi tabella in coda (compilata dall'esecuzione reale).

## Prima/dopo
Catture nello ZIP consegnato `FE3_catture_prima_dopo.zip` (non nel repository, 10 MB): hub, menu, reclutamento, in corso, schieramento, VS, battaglia, anteprima mossa, Suprema, K.O., finale, dettagli finale; Quiz hub/campagna/mondo/boss/domanda/tensione timer/risultati — su iPhone 390×844, iPad 820×1180 e 1180×820, desktop 1440×900. Ogni file `*.jpg` è prima (sinistra) | dopo (destra). **Il tema chiaro e il formato 2560 non sono stati catturati.** La celebrazione del Quiz (`quiz-08/09`) è una **simulazione DOM** su un risultato reale (non una partita vinta); la schermata introduttiva della Prova Suprema non è raggiungibile con profilo nuovo (livelli bloccati): il suo stile non è stato catturato.

## Rubrica (autovalutazione, non sostituisce il giudizio dell'utente)
Identità visiva 9 · Composizione 8,5 · Tipografia 8,5 · Coerenza cromatica 9 · Gerarchia 9 · Usabilità 8,5 · Responsive 8,5 · Animazioni 8,5 · Cura dei dettagli 8,5 · Accessibilità 8,5.

## Limiti e riserve (dichiarati)
- Chromium emulato: Safari/iPad reali, tocco, fps e memoria WebKit NON verificati. Audio non ascoltato su dispositivo (solo codice e assenza di errori).
- Nessuna misura di fps/frame time su hardware reale; non è stato fatto un confronto prestazionale numerico prima/dopo oltre alla correttezza.
- Audio solo nel Draft; nessun suono aggiunto al Quiz (Ruota invariata, D11).
- Hulk, Galactus, Strange, Thanos, Capitan America: squilibri noti non modificati. HUD «Agente sul Campo» e ulteriori residui di E invariati.
- Skill FE.4 non integrate. Nessun asset non autorizzato, nessun servizio a pagamento.

## Guardie eseguite (esecuzione reale, sequenziale; exit 0 tutte)
T0 79/0 · censimento catalogo ok · `quiz_csp_test` 14/0 · `f_arcade_csp_test` 8 pagine 0 violazioni · `e3_palette_test` · `q2_freeze_test` · `g113b_test` 421/0 · `g113b1_test` 60/0 · `g112_engine` 174/174 · `g113_engine` 1129/0 · `g113b_ui` 50/0 · `g113b1_ui` · `g113_ui` · `g1121_ui` · `g112_ui` · `b4_arcade` · `e4_recluta` · `q7dp` · `f13_open` · **`fe3_test` 40/0** · packaging 21/21.
ZIP: `NETLIFY_TEST_20261226-1200-fe3.zip` 14,35 MB, 764 file, errori 0, 1 avviso (crawl index.html ERR_ABORTED, identico al repository). Precache SW aggiornato con i nuovi file `fe3.*`. Rumore sandbox atteso: 403 del proxy (TMDB, github.io, Firebase TEST).
## Non eseguito
Tema chiaro e 2560×1440 catturati? NO. Collaudo Safari/iPad reali, ascolto audio reale, misure fps su dispositivo, due account: NO.
