# Consolidamento Premium — Consegna B: revisione e implementazione (15/12/2026)

**Build TEST `20261215-1530-b`** · ZIP `NETLIFY_TEST_20261215-1530-b.zip` (14,82 MB, 878 file, 0 errori, 1 avviso noto del crawl; −11,8 % rispetto a ca1) · branch `test/tva-archives` · produzione e `main` intoccati · nessun deploy.
**Stato: IN TEST, in attesa di collaudo Apple reale e approvazione dell'utente. NON completata. L'obiettivo estetico NON è dichiarato raggiunto** (spetta all'utente).

## 1. Cosa è stato fatto (B1–B6)
| Blocco | Esito |
|---|---|
| **B1 Design System / tema unico** | Fonte unica `tva-ds-theme` (scuro | chiaro | auto) in `assets/tva-ds.js`, script pre-paint nell'`<head>` (nessun flash), adattatori verso classica (`marvel-skin-v2-dark`, classe `marvel-dark-mode`, checkbox), Quiz (`tva-quiz-theme`) e Friends (campo `theme` del solo store, resto intatto). Utenti esistenti: migrazione **in sola lettura** dalle preferenze storiche (classica → Quiz → scuro); nuovi utenti: scuro. Selettore Scuro/Chiaro/Automatico nelle impostazioni. Nessuna chiave storica cancellata o rinominata. |
| **B2 Home** | Hero con locandina reale (priorità storica manifest→TMDB, nessuna nuova richiesta; sfondo sfocato della stessa immagine), identità dell'agente (nome, VAR-ID, rango, motto da `tvaIdentity`/`tvaRankInfo` in sola lettura), Road to Doomsday (16 opere, prossima tappa, categoria Essenziale/Consigliato/Facoltativo letta dalla lista esistente, apre Missioni; **nessuna scrittura, nessun XP**), accessi rapidi Arcade/Rankings con carattere proprio, gerarchia e 4 layout dedicati (iPhone 1 colonna · iPad verticale 2 · iPad orizzontale/desktop 12). Indice capitoli laterale nascosto in Home ≥1024 (era una navigazione doppia). Regola A7 «colonna stretta» per iPhone orizzontale/split **preservata** (soglia di altezza). |
| **«Rete Ragnatele»** | Analisi di codice e documenti: è lo **sfondo esclusivo della Tessera** (`rete-di-ragnatele`, + emblema e56), ricompensa della campagna Spider-Verse; l'elenco fase 11 parla di «anteprima dello sfondo». **Non è un elemento della Home**: la rete decorativa vista nell'anteprima era un'interpretazione errata, ora rimossa. Il requisito reale («anteprima dello sfondo Rete di Ragnatele», area Tessera congelata) resta **registrato per una decisione specifica**, NON implementato. |
| **B3 Miss Minutes e onboarding** | Maniglia riposizionata solo da CSS (in basso a destra sopra la barra, 46 px; la posizione scelta trascinando resta valida); nascosta nelle schermate a tutto schermo di Rankings dove copriva le frecce delle righe. Motore di risposta **non toccato**. Onboarding unico: la registrazione compare una sola volta; per profili esistenti/ripristinati (flag `tva-onb-v1`, oppure nome o progressi già presenti) si entra direttamente in Home; **VAR-ID mai creato né modificato** in questo percorso. |
| **B4 Arcade** | Hub a **3 archivi** con identità distinte: Quiz Marvel (ruota segmentata, bordeaux/oro), Who Am I? (fascicolo/silhouette: immagine già approvata `who_am_i_hub.webp`, timbro «riservato»), Secret Wars Draft (ventaglio di carte con i ritratti già approvati). **D-ARC-1 applicata**: nessun link a Time Crisis/Escape, escluse da pacchetto Netlify e precache SW; sorgenti, salvataggi, chiavi, statistiche e backup invariati (le tessere dei progressi storici restano visibili come «archivio storico»). **Agente sul Campo = 1/2/3 giochi diversi con il Quiz incluso** (`missioni2/evolution.js`, completamenti/XP/ricompense invariati, sigilli già ottenuti mai revocati; i giochi storici già registrati restano contati). |
| **B5 Rankings** | Identità grafite/oro (token), tema chiaro/scuro, archivio a 1/2/3 colonne con copertine, podio oro/argento/bronzo, Top su 2 colonne ≥1024, Tier List e bacino leggibili in entrambi i temi; le altre viste (Modelli, Immagini, Cestino, Backup, finestre) ereditano gli stessi token ma **non sono state riviste una per una con catture** (visionate: Archivio, Top, Tier List; Statistiche, Filtri avanzati e confronto Friends non rivisti singolarmente). Alternative al trascinamento verificate: frecce su/giù per ogni riga, finestra con fasce/«Prima/Dopo» nella Tier List; trascinamento con impugnatura verificato con puntatore. **Motore intatto.** |
| **B6 Qualità** | Vedi §3. |

## 2. File
Nuovi: `assets/home-b.css/js`, `assets/rankings-b.css`, `arcade/hub-b.css`, `tests/b1_theme_test.py`, `b2_home_test.py`, `b4_arcade_test.py`, `b5_rankings_test.py`, `cb_rk_common.py`, `cb_shots_reale.py`. Modificati: `assets/tva-ds.js` (riscritto v1.1), `index.html` (tema pre-paint, selettore, onboarding, collegamenti; guardia T0 **G9** nuova), `arcade/index.html`, `quiz/index.html` (solo lettura del tema), `quiz2/ui.js` (tema), `friends3/ui.js` (tema), `missioni2/evolution.js` (due righe: Agente sul Campo), `sw.js`, `tools/release_allowlist.json`, `tools/release_package.py`, `tools/arcade_precache.py`, `arcade/assets/precache.json` (221 file), test aggiornati (`m3_core_test.js` soglie, `release_packaging_test.py`, `f13_open_test.py` visibilità, `tessera_t0_test.py` G9).

## 3. Verifiche eseguite (Chromium emulato, dati dai motori reali — non Safari/iPad reali)
- T0 Tessera **75/0** (incl. G3 e nuova G9), censimento OK, `tessera2_core` 13, `tessera2_ui` **110/110**, `ca_ds` 0 fail, `ca_innerhtml_guard` nuovi 0, `quiz_csp` 14/0, `q2_freeze` OK, `q7dp` 36/0.
- Missioni: `m3_core` 19/0 (soglie «Agente» aggiornate + test B4), `m4_core` 22/0, `m5_core` 14/0, `m3_ui` 38/0.
- Friends: `f13_open` 98/0, `f2_open` 31/0, `f4_ui` 57/0, `f4_sync` 11/0.
- Packaging: `release_packaging_test` 21/0, `sw_cold_offline_test` 0 fail (341/341 immagini in cache, nessuna risposta ≥400 offline).
- Nuovi: `b1_theme` 12/0, `b2_home` 20/0 (onboarding nuovo/esistente, VAR-ID invariato, 4 formati senza overflow), `b4_arcade` (3 giochi, nessun link ai due sospesi, ID di progressi/backup presenti, 2 temi × 4 formati), `b5_rankings` (2 temi × 4 formati, frecce, tocco, Tier List, 60 classifiche, cestino/ripristino, backup `collect`).
- A7: 109–110/110; l'unica voce che oscilla («nessun long task > 700 ms dopo l'apertura del catalogo iPhone») oscilla **anche sul commit precedente** (705 ms in una corsa, pass nella seconda): intermittente preesistente, non correlato.
- **Difetti reali trovati e corretti in corso d'opera**: selettore `#mmFab` (appeso a `<html>`, non a `<body>`) che impediva il riposizionamento; regole A7 `tablet.css` con specificità maggiore che annullavano la griglia desktop; layout Home senza soglia di altezza (violava il contratto A7 su iPhone orizzontale); carte del bacino Rankings illeggibili in tema chiaro; `f13_open_test` che assumeva la registrazione sempre visibile (ora salta per utenti registrati: comportamento B3 voluto).

## 4. Font
Spectral e IBM Plex Mono da Google Fonts (già precaricati dal Service Worker), UI = stack di sistema. **Nella sandbox i font web non sono raggiungibili: le catture usano i ripieghi (Georgia/serif, monospace)**. L'aspetto con Spectral/Plex va controllato sul dispositivo reale.

## 5. Rubrica a 10 criteri (autovalutazione, NON sostituisce il giudizio dell'utente)
Identità visiva 9 · Composizione 9 · Tipografia 8,5 (font web non verificati) · Coerenza cromatica 9 · Gerarchia 9 · Usabilità 9 · Responsive 9 · Animazioni 8,5 (ruota lenta, reduced-motion rispettato) · Cura dei dettagli 8,5 · Accessibilità/leggibilità 9 (bersagli ≥ 40 px, focus visibile, contrasto da token AA; nessuna misura AA automatica nuova sulle schede Arcade/Rankings). Media ≈ 8,8: **sotto il target 9**, da migliorare dopo il collaudo reale.

## 6. Limiti e riserve (nulla dichiarato risolto)
1. **Locandine reali non visibili nelle catture** (TMDB e manifest non raggiungibili dalla sandbox): il layout con locandina è verificato solo con il segnaposto; da vedere su dispositivo.
2. Pagine **Who Am I? e Draft** restano scure per scelta storica (non tematizzate): solo l'hub Arcade segue il tema unico. Quiz segue il tema ma la sua grafica interna non è stata riprogettata (macro-fase congelata).
3. **HUD «Agente sul Campo» nell'hub Arcade NON aggiunto**: lo stato dei segnali sta nel registro Missioni e non è leggibile dall'hub senza accoppiare i moduli; l'equivalenza 1/2/3 è attiva nel motore e visibile in Missioni → Evoluzione.
4. Pagine `arcade/escape` e `arcade/time-crisis` non sono più raggiungibili nell'app distribuita (segnalibri diretti daranno 404): conseguenza voluta di D-ARC-1.
5. Maniglia Miss Minutes nascosta dentro Rankings (scelta di prudenza per non coprire i comandi): da confermare.
6. Ritratti/foto dei personaggi nelle copertine Rankings: solo se già presenti nei dati; nessuna nuova acquisizione di immagini.
7. Riserve aperte invariate: collaudo funzionale F4, R-001 (privacy ascoltatori), SRI/CSP residui, regole Firebase F3-R3, verifiche Apple, revisione Atlante/Mappa (Consegna D), Consegne C–F non avviate.

## 7. Prima/dopo
`docs/consolidamento/consegna-b/revisione/` — 12 confronti affiancati (Home, Arcade, Rankings × iPhone/iPad v./o./desktop) e 28 catture finali (scuro e chiaro).

## 8. Decisioni richieste all'utente
(a) «Rete Ragnatele»: confermare che è l'anteprima dello sfondo Tessera (e se implementarla in una revisione dedicata della Tessera congelata); (b) maniglia Miss Minutes nascosta in Rankings: ok?; (c) HUD Agente sul Campo nell'hub: serve un contratto di lettura approvato; (d) tematizzare Who Am I?/Draft in una consegna successiva?
