# Quiz Marvel 2.0 · Q7 «Design, Hub e iPad» — Report tecnico

Build `20261209-0100-q7` (TEST). **Stato: implementata in TEST, in attesa di audit indipendente, collaudo Apple reale e approvazione dell'utente. NON completata; Quiz Marvel 2.0 NON chiuso.** Riferimento funzionale: `20261208-1430-q6f` (commit `e0c5692`; checkpoint piano `8d1b1f4`).

## 1. Cosa è stato fatto
Approccio *strangler*: il motore disegna le schermate come in Q6; un livello di presentazione additivo le rifinisce. Se `ui.js` non si carica, il Quiz resta quello di Q6 (4 voci di navigazione comprese).

| File | Ruolo |
|---|---|
| `quiz2/ui.css` (13 KB) | token `--qv-*` mappati sui token storici, temi scuro/chiaro, componenti piatti, navigazione, rail e pannelli iPad |
| `quiz2/ui-icons.js` (14 KB) | 45 icone SVG (griglia 24, tratto 1,75), 8 emblemi dei gradi, grammatica dei 60 trofei, 9 copertine dei mondi |
| `quiz2/ui.js` (17 KB) | rifinitura per schermata, route `settings`, tema, Carriera a sezioni |
| `quiz/index.html` | **solo righe additive**: `<link>` + script di tema nell'`<head>`, 2 `<script>`, riga `after()` in `shell()`, route `settings`, `install()` prima di `TVAQuizLab`, `TAB` ridotto a 4 voci |
| `sw.js`, `index.html` | precache dei 3 file; bump build |

Sostanza (cosa vede l'utente): navigazione **Gioca · Campagna · Collezione · Statistiche** (barra inferiore su telefono, rail laterale ≥768×600) e **Impostazioni** dall'intestazione; Impostazioni = Aspetto (Sistema/Chiaro/Scuro), audio e movimento, filtro spoiler, segnalazioni, azzeramento, con scheda «Regole»; **Hub** con grado in evidenza, orbita originale (nucleo + 8 categorie) e Ruota in arancione; **Campagna** con 9 copertine dei mondi reali; **Carriera** con emblema del grado e sezioni Grado · Maestria · Sala dei trofei · Registro errori · Statistiche; **Sala dei trofei** (60) con link dalla Collezione; iPad a due pannelli (Hub, Campagna, Carriera, Statistiche); icone SVG al posto delle emoji; tema chiaro e scuro (prima apertura = tema di sistema, poi preferenza locale `tva-quiz-theme`, solo su questo dispositivo, fuori da profilo/backup/sync).

## 2. Cosa NON è stato modificato (verificato)
Motore e regole, catalogo Q2, economia PC, gradi e soglie, condizioni dei 60 trofei, Campagna 90/270 stelle, 9 Prove Supreme/27 atti, spoiler, persistenza, Ruota (stesso markup con e senza il livello Q7), XP TVA, nuclei protetti. `git diff` vuoto su `quiz2/core.js`, `missioni2/core.js`, `quiz2/data`, `tessera2`.

## 3. Verifiche (Chromium EMULATO, non Safari/iPad reali)
- `python3 tests/q7_ui_test.py`: **307 PASS, 0 FAIL** — 4 voci di nav, Impostazioni complete, temi (sistema/salvato), 9 copertine, 60 trofei, 8 emblemi distinti, orbita 8+nucleo, 0 emoji (Hub, Campagna, Mondo, Statistiche, Collezione, Carriera, Impostazioni, Regole, Categorie, Setup, Prova Suprema, Domanda), nessuna scrittura sui dati del Quiz durante la navigazione, Ruota identica, ripiego senza `ui.js`, overflow orizzontale 0 a 320/375/390/430, iPad verticale/orizzontale e desktop in entrambi i temi, bersagli ≥44 px (390 e iPad verticale; 320 chiaro), contrasto AA (0 coppie sotto 4,5:1 / 3:1 testo grande a 390 e iPad verticale, due temi).
- Regressioni: `q1_ui` 16, `q11_ui` 14, `q3_ui` 28, `q4_ui` 60, `q5_ui` 23, `q6_ui` 20, `q3_offline` 4, `q2_freeze` ok, `q1/q11/q3/q5/q6 core`, `q6_invariance` 3, `tessera_t0` 62/0, censimento ok, `sw_cold_offline` 0 fail, `release_packaging` 17 ok: tutti verdi.
- **`node tests/q4_core_test.js`: 71 PASS, 1 FAIL (A6)** — presente **identico anche senza le modifiche Q7** (verificato con stash): non correlato a Q7, **non risolto**; da indagare (probabile dipendenza dalla data) prima della chiusura.
- Prestazioni: tempo fino all'Hub, mediana su 5 run, iPhone emulato: 333 ms senza livello Q7 → 305 ms con Q7 (nessun rallentamento).
- ZIP Netlify TEST `NETLIFY_TEST_20261209-0100-q7.zip`: 16,55 MB, 866 file (Q6f: 16,54 MB, 863; +3 moduli, +44 KB), errori 0, **avvisi crawl 10** (erano 7: i tre nuovi `ui.css`, `ui.js`, `ui-icons.js` sono file statici non-HTML segnalati dallo stesso meccanismo di `carriera*.js`; il Packaging li etichetta «identico nel repository, preesistente» anche se nuovi — da chiarire/correggere, non nascosto). Offline a freddo e precache verdi.
- Schermate: `docs/quiz2/q7/dopo_scuro/`, `dopo_chiaro/` (60 + 60), confronti prima/dopo in `docs/quiz2/q7/confronti/`.

## 4. Rubrica a 10 criteri (autovalutazione provvisoria; il giudizio estetico è dell'utente)
Identità visiva 9 · Composizione 8,5 · Tipografia 9 (font originali) · Coerenza cromatica 9 · Gerarchia 8,5 · Usabilità 9 · Responsive 8,5 · Animazioni 9 (invariate, reduced-motion preservato) · Cura dei dettagli 8,5 · Accessibilità 9. **Media 8,8: sotto il target 9 su composizione, gerarchia, responsive e dettagli (vedi limiti).** Il punteggio non sostituisce il collaudo.

## 5. Limiti dichiarati
- La grafica è stata derivata dall'immagine di concept come *direzione*, non copiata; le anteprime del concept non sono pixel-perfect rispetto all'app: i layout reali seguono le schermate esistenti.
- Allenamento 2.0, Ascesa, Sopravvivenza, Duelli CPU, Sfida giornaliera, Domande/formati, Risultati, Prove Supreme e Maestria sono **restilizzati tramite token e componenti** (superfici piatte, tema, icone, tipografia), non riorganizzati schermata per schermata; i pannelli affiancati iPad sono applicati a Hub, Campagna, Carriera e Statistiche, non a setup/domanda/Prove.
- La Maestria riusa le barre per categoria esistenti (nessun emblema di categoria dedicato).
- Le 60 icone-trofeo condividono medaglia e anelli di rango (1–3 per posizione nel gruppo) e un glifo per gruppo (8): sono distinguibili per gruppo e rango, **non individuali** (60 glifi unici non specificati).
- Sulla mappa del Mondo, la scheda fissa si sovrappone al percorso nelle catture a pagina intera (effetto della cattura, già presente nella baseline).
- La preferenza di tema è una chiave locale nuova `tva-quiz-theme` (non segue la chiave `marvel-skin-v2-dark` dell'app principale).
- Chromium emulato ≠ Safari/iPad reali: **verifiche Apple reali Q3–Q7 da eseguire dall'utente** (safe area, rail iPad, tema di sistema, scorrimento, tastiera su iPad).

## 6. Criticità ereditate (registrate, NON dichiarate risolte)
Verifiche Apple Q3–Q6; crescita delle chiavi `qp:` e strategia sostenibile del registro; `er:`/`qa:` non monotoni tra dispositivi; avvisi crawl del packaging (ora 10: 7 + i 3 nuovi file `ui*`); manutenzione Q2/Q3; `q4_core A6`; `m2_ui_test` #13/#15 e Veterani #9 (storici); guardia `q2_test` obsoleta.

## 7. Criteri di accettazione (§11 del piano)
1 funzionale: verde salvo `q4_core A6` (preesistente) · 2 invarianza: verde · 3 Ruota: markup identico + `q3_ui` 9a/9b · 4 layout: verde (emulazione) · 5 accessibilità: contrasto/tap/overflow verdi; focus visibile ripristinato con token (verifica manuale su dispositivo da fare) · 6 iconografia: 0 emoji decorative, emblemi/trofei/copertine presenti (limite sopra) · 7 prestazioni/offline: verdi, peso ZIP nel §3 · 8 rubrica: 8,8 · 9 documentazione: questo report + roadmap + CLAUDE.md · 10 chiusura: **in attesa** di audit, collaudo Apple e approvazione; TVA Design System e skill TVA **non** aggiornati finché non approvata.
