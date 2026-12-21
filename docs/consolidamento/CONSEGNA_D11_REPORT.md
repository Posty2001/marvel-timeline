# Consegna D — build correttiva D1.1 (`20261221-2359-d11`)

**Stato: IN TEST, in attesa di valutazione dell'utente; NON completata; nessun deploy; R-001 APERTA.** Sostituisce la build D1 (`20261221-2300-d1`). Nessuna modifica a Firebase, kit FC, regole, budget, XP, dati privati, Atelier/Friends/Miss Minutes/Arcade. Atlas a70 invariato (`a3.js/a4.js/a5.js/a3.css/a4.css`); fallback `tva-atlante-d=off` verificato.

## Cause della resa inferiore alle rev.3 (accertate dal confronto affiancato)
Asset usati da D1 = `atlante2/img` (vecchi) invece delle illustrazioni di `assets/images/tva/`; palette `--a3-*` marrone; mappa con mondo fisso 1240 px ridotto a k≈0,47 (nodi minuscoli, niente orbite visibili); Nexus con nodi piccoli, senza distinzione di tipo/verifica; dossier a70 senza apertura cinematografica.

## Correzioni (solo `atlante2/d.js`, `d.css`, `d-asset.js`)
- **Home**: medaglione astrolabio con `home_hero.webp` e anelli rotanti, cinque portali illustrati (Osservatorio, Nexus, Percorsi, Preferiti e raccolte, Progressione), categorie ad arco con emblema, «Dossier in evidenza»; link invariati.
- **Osservatorio**: mondo = dimensione reale del riquadro; orbite ellittiche e graduazioni visibili; nodi min. 7–8 px con area di tocco trasparente; etichette con anti-sovrapposizione per priorità (modalità auto/tutte/nessuna); **connessioni multiversali** = solo relazioni di classe «controparte» con verifica ≥1 tra identità di universi diversi, nessuna inventata (3 coppie sul nodo MCU); selezione iniziale = continuità principale; pannello con tre riquadri, azioni, elenco identità (righe compatte, correzione delle tessere sovrapposte).
- **Nexus**: layout a anelli ellittici dimensionati in pixel (capacità = perimetro/spaziatura) ⇒ nessuna sovrapposizione oltre 48 nodi, «Mostra altri» fino a 120; colore per tipo di relazione, spessore per livello di verifica, tratteggio per controparte, puntinato grigio per editoriali (nascoste di default); etichette sui collegamenti, legenda, filtri per tipo, ricerca.
- **Dossier**: apertura cinematografica (sfondo per tipo, medaglione, azioni), fascia locandine con stato di uscita, schede a 3 colonne, scheda «Storia editoriale» (viola, con avviso) separata da «Questa Variante» (etichetta «Variante · universo»). **Stato di uscita**: letto dal testo documentato del Nastro («già uscita», «in sala», «annunciata», date esplicite); l'anno corrente senza data NON è dato per confermato (chip «da verificare»; es. Brand New Day). Progressione a5 e azioni invariate; «Controllo dei dati» in coda.
- **Palette/tema**: nero–oro–bordeaux; variabili `--a3-*` rimappate (niente marrone dominante); blocchi interni a70 con fondo scuro rigido corretti nel tema chiaro.

## Verifiche ESEGUITE (Chromium emulato, non Safari/iPad reali)
`tests/d_test.py` **70/70** (aggiornato: 5 portali, 6 classi); `tests/tessera_t0_test.py` **77/0**; `tessera_censimento --verifica` OK; `tests/f13_open_test.py` **98/0**; regressioni a70 con D spento: `a3_test` **32/32**, `a5_ui_test` **17/17**, `a7_test` **110/110**. Audit di contrasto stimato sul dossier in tema chiaro: corrette le zone chiare/scure incoerenti; non è una misura WCAG completa su tutte le schermate.
Catture a parità di schermata/dispositivo con le rev.3 (`tools/cd11_shots.py`): `docs/consolidamento/consegna-d11/` (`*_vs_rev3.png` = rev.3 a sinistra, D1.1 a destra): Home, Osservatorio, Nexus, Dossier su iPhone 390×844, desktop 1440×900, iPad verticale, widescreen 2560×1440, scuro e chiaro.

## NON eseguito / limiti
Safari iOS/iPad reali; locandine TMDB (403 in sandbox: appare il ripiego a gradiente nelle catture); tutte le combinazioni dispositivo×tema (sono coperte quelle elencate); misura WCAG sistematica; iPad orizzontale completo. Le anteprime rev.3 mostrano asset più ricchi (illustrazioni dedicate per ogni scheda) non presenti nel repository: la resa è vicina, non identica.

## Rubrica a 10 criteri (autovalutazione, non sostituisce il giudizio dell'utente)
Identità visiva 8,5 · Composizione 8 · Tipografia 8,5 · Coerenza cromatica 8,5 · Gerarchia 8 · Usabilità 8 · Responsive 7,5 (iPhone Osservatorio ancora affollato) · Animazioni 8 · Cura dei dettagli 7,5 · Accessibilità 7,5. Target 9/10 NON dichiarato raggiunto.

## Riserve
R-D1…R-D7 invariate; nuove: R-D8 verifica Apple reale della resa; R-D9 locandine TMDB non osservabili in sandbox; R-D10 centro del Nexus: etichetta sovrapposta alle linee di controparte (cosmetico). A4.2/A5/E/F non avviate.
