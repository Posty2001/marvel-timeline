# Consegna D — Atlas / Osservatorio / Nexus (build `20261221-2300-d1`)

**Stato: IN TEST, in attesa di valutazione dell'utente nell'app TEST. NON completata. Nessun deploy. R-001 APERTA.**
Riferimento: rev.3 approvata (21/12/2026 20:22), piano `CONSEGNA_D_PIANO_IMPLEMENTAZIONE.md`. Un solo ciclo D1–D7, nessuna rev.4 delle anteprime.

## Cosa è stato fatto
| Fase | Esito | File |
|---|---|---|
| D1 resolver + token | `window.tvaAsset.resolve(tipo,id,{dimensione,contesto})`; ritratti privati dipinti **solo** nei contesti `atlas/osservatorio/nexus`; altrove emblema originale. Token/font del TVA Design System (Spectral, IBM Plex Mono, system-ui) | `atlante2/d-asset.js`, `atlante2/d.css` |
| D2 Home | Astrolabio, 3 portali cinematografici, categorie ad arco, ricerca, «Riprendi», accessi a Confronto/Preferiti/Progressione/Ritratti, commutatore a70 | `atlante2/d.js` |
| D3 Osservatorio | Planetario SVG interattivo: pan, zoom (rotella/pinch/pulsanti), ricerca (universi e identità), filtri per classe con conteggi, etichette dinamiche, schermo intero (Fullscreen API + ripiego CSS, Esc), ispettore con identità principali | `d.js` |
| D4 Nexus | Grafo centrato interattivo: ricerca/cambio centro, filtri per tipo, associazioni editoriali **nascoste di default** e mai narrative, co-apparizioni escluse, ritratti via resolver, ispettore con verifica per relazione, «Mostra altri», pan/zoom/schermo intero | `d.js` |
| D5 Dossier | Arricchimento additivo del dossier a70: schede (sostituiscono visivamente le chips, stessa funzione), apparizioni confermate vs titoli futuri (anno > corrente dal DOM della guida), «Controllo dei dati» richiudibile con regole generiche (equipaggiamento vuoto dichiarato, storia editoriale ≠ storia della Variante, hub con membri senza scheda, voci in verifica). **Progressione a5 non duplicata**: stesso `acts/track/attach` del dossier originale | `d.js` |
| D6 Classificazioni | Vista «Come leggere i numeri» (calcolata dai dati caricati) e correzione delle etichette: «nodi della mappa», categoria «Universi e luoghi» | `d.js` |
| D7 Rifinitura | Pelle D (font, bordi, token) su Catalogo, Ricerca, Percorsi, Confronto, Preferiti, Progressione, Ritratti **senza cambiare funzioni**; layout 4 formati senza overflow | `d.css` |

Aggancio minimo in `index.html` (`loadD` dopo `a3.js`, solo additivo) e `sw.js` (`A3_FILES` + build). Preferenza locale `tva-atlante-d = off` ripristina l'Atlas a70 identico (invito «Prova la nuova interfaccia» nella Home a70). Nessuna chiave di salvataggio nuova se non questa preferenza (locale, non nel profilo).

## Riconciliazione dei conteggi (dati reali, nessuna invenzione)
- **79 nodi della mappa** = 79 ID `universo` del registro canonico: 1 continuità principale, 5 diramazioni, 17 universi autonomi, 34 da fonte singola, 3 raggruppamenti editoriali, **19 luoghi narrativi (non universi)**.
- **77 nel registro** = 79 − 2: `uni-limbo-otherplace` e `uni-limbo-temporal` condividono il QID Wikidata di `uni-limbo-kang` e il conteggio canonico deduplica per QID. Nell'app restano nodi distinti, nulla è unificato.
- **Non riconciliato:** 2.171 «personaggi» distribuiti (catalogo runtime) vs. categorie del registro (1.976 identità + 171 varianti + 3 hub + 2 mantelli + 22 entità cosmiche = 2.174). La differenza di 3 e la composizione del «24» non sono dimostrabili dai soli dati: **riserva R-D1**, dichiarata nella vista «Come leggere i numeri».

## Verifiche
**Eseguite (Chromium emulato, non Safari/iPad reali):**
- `python3 tests/d_test.py` — suite nuova (Home/Osservatorio/Nexus/Guida/Dossier su iPhone 390×844, iPad 820×1180, desktop 1440×900, wide 2560×1440; zoom, schermo intero, ricerca, filtri, selezione, toggle editoriali, privacy del resolver, ripiego a70, assenza overflow).
- Regressioni Atlas a70 con interfaccia D disattivata (`tests/d_off_runner.py`): vedi registro risultati sotto.
- Revisione visiva unica: `docs/consolidamento/consegna-d-impl/` (4 formati × Home, Osservatorio, Nexus, Numeri, Dossier).

Risultati verifiche (21/12/2026, Chromium emulato): `python3 tests/d_test.py` 70/70; Atlas a70 con D disattivata (`tests/d_off_runner.py`): `a3_test` 0 FAIL, `a5_ui_test` 17/17, `a7_test` 110/110, `a5_test.js` 46/0; `f13_open_test` 98/0; `tessera_t0_test` 77/0 (nuova G11 che ammette SOLO l'aggancio `loadD`; Tessera non toccata); `tessera_censimento --verifica` OK; `release_packaging_test` 21/0. **Fallimenti preesistenti (verificati identici sul commit `01f4c92`, prima di D):** `a41_test` «modulo A4 non caricato prima dell'uso (lazy)» e `a43_test` «Colori coerenti tra catalogo e mappa»: non causati da D, non risolti. Un run di `a7_test` in parallelo ad altre suite ha dato falsi positivi di long-task (carico): rieseguito da solo 110/110. ZIP `NETLIFY_TEST_20261221-2300-d1.zip` (14,87 MB, 884 file, 0 errori).

**Non eseguite:** Safari iOS/iPad reali; locandine/TMDB reali (403 in sandbox); ritratti privati reali (nessun ritratto salvato nei profili di test, il percorso «approvata» è coperto solo come tentativo); tema chiaro/automatico non verificato schermata per schermata (l'Atlas è scuro per design a70).

## Rubrica a 10 criteri (autovalutazione, non sostituisce il giudizio dell'utente)
Identità 8,5 · Composizione 8 · Tipografia 8,5 · Coerenza cromatica 9 · Gerarchia 8,5 · Usabilità 8,5 · Responsive 8,5 · Animazioni 8 (astrolabio lento, reduced-motion rispettato) · Cura dettagli 8 · Accessibilità 8,5. Media ≈ 8,4: sotto il target 9; margini di rifinitura nelle riserve.

## Riserve aperte
- **R-D1** riconciliazione 2.171 vs registro (sopra).
- **R-D2** Nexus su iPhone: grafo piccolo nel riquadro (si usa pinch); da collaudare su dispositivo reale.
- **R-D3** Osservatorio: sfere piccole a zoom 1 su schermi stretti; etichette progressive.
- **R-D4** Titoli delle viste non ridisegnate (es. catalogo «Universi») mantengono le etichette a70; solo la Home e l'Osservatorio usano «Universi e luoghi».
- **R-D5** «Storia editoriale» come scheda separata non è un blocco autonomo: il Controllo dei dati ne segnala la distinzione; riorganizzare il contenuto richiederebbe di toccare `a3.js` (congelato).
- **R-D6** Resolver trasversale pronto ma collegato solo ad Atlante/Osservatorio/Nexus; Atelier, Friends, Miss Minutes, Arcade non toccati (fasi proprie).
- **R-D7** Tema chiaro/automatico e Safari reale da collaudare.
Atlas a70 (file `a3/a4/a5.js/css`), FC, regole Firebase, kit, baseline, Tessera, Miss Minutes, XP, progressione: **invariati**. E/F non anticipate.
