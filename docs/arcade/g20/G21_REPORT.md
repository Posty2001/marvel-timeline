# Who Am I? — G2.1 «Rifinitura» (25/12/2026, build `20261225-2100-g21`)

Stato: **IN TEST, in attesa di collaudo reale e approvazione; NON completata.** Nessun deploy, nessun costo, nessun nuovo XP/PC. Sei modalità, chiavi `tva-who-v2-*`, record `tva-who-daily-v1-*` e salvataggi invariati; Atlante, Draft, Quiz, Tessera, Friends non toccati.

## Risultati
| Richiesta | Esito |
|---|---|
| Sei storici ripristinati | Spider-Man (Peter Parker), Spider-Gwen, Drax, Elektra, Morbius, Kitty Pryde presenti. Causa dell'esclusione in G2.0: indizi che contenevano parti del nome e pochi indizi puliti. Spider-Gwen ancorata a `id-gwen-stacy-spider-woman`, Morbius a `id-michael-morbius`, Elektra a `id-elektra-earth-616` (prima senza dossier: ora collegata). Indizi da dati documentati dell'Atlante (poteri, fumetti, opere, interpreti, relazioni verificate), mai dalle categorie «sporche» di Wikidata. |
| Indagini tematiche povere | Guardiani 10→16, Cosmiche 11→15 (+ Simbionti 11, Spider-Verse 13: restano i temi più piccoli; non gonfiati). 13 schede editoriali dichiarate (`data/wai/editoriale_g21.json`), indizio marcato «editoriale G2.1 (verifica primaria in sospeso)»: **non sono fatti verificati**. |
| Difficoltà | 172 / 221 / 220 / 173 (livelli 1–4; erano 436 al livello 4 su 767). Quantili sul numero di indizi puliti; storici ed editoriali limitati ai livelli 1–2. |
| Primo indizio vario | storia 163, origine 163, affiliazione 163, apparizioni 149, poteri 148 (nessun caso apre con continuità, interpreti o relazioni). |
| Identikit facoltativo | Disponibile solo se esiste un'immagine utilizzabile (80 storici, SVG astratti già nell'archivio, mai ritratti). Costo **proposto: 100 punti** (−5 s a Contro il tempo): non era specificato, da confermare. Nascosto negli altri casi e nel Multiverso. |
| Nessuna ripetizione | Per sessione: identità canonica mai ripetuta (60 casi × 3 semi: 0 ripetizioni), famiglia non ripetuta nelle ultime 6; tra partite: memoria di sessione `sessionStorage` (`tva-who-v2-recent`, fuori da backup/sync). Il vincolo si rilassa solo se il pool si esaurisce (tematiche piccole). |
| Smartphone | Barra inferiore fissa con «Rivela indizio», «Identikit», risposta, tentativi e suggerimenti verso l'alto; storico errori fuori dalla barra; bersagli ≥ 44 px; verificato a 320×568, 390×844, 430×932 (nessun overflow, barra < 42 % dell'altezza). |
| Tutorial | 3 passi (modalità · costo indizi con prova · risposta con prova) su un caso di esempio: nessuna partita, statistica, record o salvataggio di gioco; flag `tva-who-v2-tut` (preferenza, fuori da statistiche/backup); saltabile e riapribile da «Come si gioca». |

Correzioni collaterali: 55 indizi di G2.0 mostravano id grezzi (es. «org-x-men»); rimossi. Test `verifica` aggiornato: il primo indizio può essere di qualunque categoria ammessa.

## Compatibilità
Le partite G2.0 salvate si riprendono (campi nuovi opzionali: `cur.ik`, `rc`); poiché l'ordine degli indizi è cambiato, una partita ripresa mostra la nuova scala di indizi per lo stesso personaggio. Casi totali 786 (da 767): qualità e riconoscibilità prima del numero.

## Test eseguiti (Chromium emulato, CSP reale; NON Safari/iPad reali)
`node tests/wai_g20_engine_test.js` 29/29 · `node tests/wai_g21_engine_test.js` 31/31 · `python3 tests/wai_g20_ui_test.py` 34/34 · `python3 tests/wai_g21_ui_test.py` 52/52 · `tools/wai_g20_build.py --verifica` OK · T0 79/0 · censimento OK · `f_arcade_csp` 0 violazioni · `e3_palette` 0 · `arcade/ux` 20/20 · `offline` 10/10 · `hub` 13/13 · `release_packaging_test` 21/21. Catture in `docs/arcade/g20/g21/`.

## Limiti e decisioni aperte
- Costo identikit (100 punti) da confermare; editoriali da verificare con fonte primaria; Simbionti e Spider-Verse restano temi piccoli.
- Collaudo su iPhone/iPad reali non eseguito; tastiera virtuale iOS con barra fissa da verificare.
- Duplicati nominali (legacy + identità Atlante) gestiti dal selettore di disambiguazione esistente.
