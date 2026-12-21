# Consegna D2 — Mobile Experience (build `20261222-0600-d2`)

Stato: **IN TEST, in attesa di collaudo su iPhone/Safari reale e approvazione dell'utente. Consegna D NON completata. R-001 APERTA. E/F NON avviate.**
Nota: gli screenshot iPhone citati nella richiesta NON risultavano allegati (solo il testo); le valutazioni si basano sulle catture emulate (Chromium) in `consegna-d2/`.

## Cosa cambia (solo `atlante2/d.js`, `atlante2/d.css`; Atlas a70 e `tva-atlante-d=off` invariati)
- **Intestazione/Miss Minutes (solo con l'Atlante aperto)**: header più basso, bottoni 42 px, «App Marvel» solo icona sotto 560 px; la linguetta Miss Minutes è spostata nell'angolo dell'intestazione (riserva laterale), quindi non copre più alcun contenuto. Nessuna modifica al motore né fuori dall'Atlante.
- **Home mobile**: apertura compatta (titolo, medaglia ridotta, statistiche, ricerca, 2 CTA), portali 5 con proporzioni da smartphone, archi a 2 colonne con l'ultima categoria (Specie) a larghezza piena, «Dossier in evidenza» come tessere cinematografiche (ritratto privato se presente, altrimenti monogramma su fondo cromatico).
- **Osservatorio 2.0**: pianeti SVG procedurali originali (luce 3D, terminatore, riflesso, fasce/crateri, anelli per i raggruppamenti, alone per le continuità), orbite sottili, sfondo stellato discreto, evidenziazione del nodo selezionato (resto attenuato, vicini evidenziati), etichette a dimensione schermo costante con anti-collisione e comparsa progressiva, ricerca con centratura/zoom sul risultato, filtri compatti scorrevoli, interruttore Animazioni (pref. `tva-atlante-d-anim`, rispetta `prefers-reduced-motion`), pannello come **bottom sheet** (compresso/metà/esteso). 79 nodi e classificazioni invariati; le texture sono illustrative, non rappresentazioni ufficiali.
- **Nexus 2.0**: parte con 8 (mobile) / 12 relazioni, «Mostra altri (+12)» e «Mostra tutti», «Isola questa relazione», pannello dettagli come bottom sheet, navigazione tra personaggi con «Rendi centro», nomi su 2 righe, etichette di relazione nascoste su mobile (restano nel pannello/legenda), editoriali nascoste di default; nessuna relazione eliminata.
- **Dossier**: gerarchia più piatta (linee sottili al posto di riquadri annidati), striscia film con snap, costellazione adattiva.
- **Progressione**: cruscotto (barra XP giornaliera, tessere dossier/universi/hub/distintivi/relazioni, «Prossimi traguardi» dai requisiti reali di a5, regole XP in sezione richiudibile, distintivi richiudibili). **Regole XP, ricompense, tetti e registro `tva-atlante-v2` non toccati** (arricchimento del DOM a5 in sola lettura).
- **Uniformità**: pelle D su ricerca, catalogo, percorsi, confronto, preferiti, ritratti privati, stati vuoti, schede a5; residui della palette marrone sostituiti dai token; tema chiaro rivisto (header, etichette, stelle).

## Verifiche ESEGUITE
`tests/d_test.py` 70/70 (0 pageerror); T0 77/0 e censimento (vedi registri); `f13_open_test` 98/0; censimento OK; catture iPhone 320/390/430, iPad v/h, desktop, widescreen, tema scuro/chiaro in `consegna-d2/`.
## NON eseguito
Safari/iPhone/iPad reali, barre dinamiche iOS, prestazioni su dispositivo, locandine TMDB (403 in sandbox), suite a70 con D spento (file a70 non modificati), due account/Firebase.
## Riserve
Etichette Nexus ravvicinate in configurazioni molto dense; bottom sheet da collaudare con tastiera iOS; texture pianeti da valutare esteticamente dall'utente; rubrica 10 criteri: autovalutazione ~8,8/10 (giudizio finale dell'utente).
