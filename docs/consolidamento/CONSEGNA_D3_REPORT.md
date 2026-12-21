# Consegna D3 — Immersive Experience (22/12/2026, build `20261222-1200-d3`)
Stato: **IN TEST, in attesa di valutazione dell'utente nell'app TEST. Consegna D NON completata. R-001 APERTA. Nessun deploy. E/F non avviate.**

## Cosa è cambiato (solo presentazione/navigazione, `atlante2/d.js` + `d.css`)
- **Navigazione interna Atlante**: Home · Osservatorio · Catalogo · Raccolte · Progressione. iPhone: barra in basso (icone + nomi, safe-area); ≥900 px: fascia in alto. Nexus/Percorsi/Confronto = barra segmentata «Mappa · Nexus · Percorsi · Confronto». Nascosta a schermo intero; non interferisce con la barra principale dell'app.
- **Home compatta**: apertura (astrolabio, statistiche, ricerca), portale Osservatorio, Nexus|Percorsi affiancati, accessi Raccolte/Progressione, 6 categorie con «Esplora tutto», carosello «Dossier in evidenza». Le 13 categorie complete sono nel Catalogo.
- **Catalogo** (nuova vista): tutte le categorie illustrate, ricerca immediata, navigazione per universo (16 principali) e categoria, «Personaggi senza ritratto»; filtri/posizione conservati al ritorno da un dossier (vista Atlas esistente).
- **Osservatorio immersivo**: stage a tutta altezza, cielo stellato con parallasse leggera, nebulose, orbite inclinate con scarti naturali, pianeti procedurali con atmosfera, volo animato di centratura (istantaneo con reduced-motion), barra strumenti compatta (ricerca + filtri a pannello), comandi ridotti, scheda richiamabile dal basso. 79 nodi e classificazioni invariati; connessioni solo quelle documentate.
- **Nexus**: filtri in pannello, nomi su piatto leggibile (collegamenti dietro il testo), troncamenti ridotti (clamp CSS, `title` completo), transizione di volo al personaggio, precedente/successivo, dettaglio relazione nel pannello senza scorrere la pagina.
- **Dossier a schede reali**: Panoramica · Biografia · Poteri ed equipaggiamento · Apparizioni · Relazioni · Varianti · Fonti (solo schede con contenuto); si mostra solo la scheda scelta.
- **Progressione / Raccolte** a schede (Oggi · Statistiche · Distintivi · Regole; Preferiti · Raccolte).

## Invarianti
XP, ricompense, regole di progressione, dati, chiavi di salvataggio, Atlas a70 (`a3/a4/a5.js|css`), aree congelate: non toccati. Preferenza `tva-atlante-d=off` ripristina l'a70 (la barra D3 viene rimossa). **Progressione A5**: il tracciamento «esplorato» (≥10 s, scorrimento, ≥2 sezioni) è invariato; con le schede, il criterio di scorrimento è soddisfatto banalmente perché ogni scheda è corta, resta richiesto il passaggio tra ≥2 schede. Verificato: consultazione per schede → dossier registrato (+2 XP, iPhone e desktop).

## Verifiche ESEGUITE (Chromium emulato, non Safari/iPad reali)
`tests/d3_test.py` **114/114** (5 formati: 320/390/820/1180/1440; barra, Home, Catalogo, Osservatorio, Nexus, schede, overflow, D off, reduced-motion); `tests/d_test.py` 70/70 (adattato: filtri nel pannello, Home a 3 portali); T0 77/0; censimento OK; `f13_open_test` 98/0; `a7_test` 110/110 con D spento; `release_packaging_test` 21/0.
**Preesistenti non correlati**: `a3_test` (Home) e `a5_ui_test` (2 controlli) falliscono anche sul commit precedente con D spento; con D acceso `a7_test` presuppone il layout D2 (6 controlli tablet), non aggiornati.
## NON eseguito
Safari iPhone/iPad reali; locandine/ritratti reali (TMDB 403 in sandbox); misure di fluidità su dispositivo; due account.
## Riserve
R-D8: `a7_test` da riallineare al layout D3; R-D9: bottom sheet in stato intermedio copre parte della mappa su iPhone (comportamento D2); R-D10: Home carosello «in evidenza» mostra monogrammi se i ritratti privati mancano.
Catture: `docs/consolidamento/consegna-d3/` (iPhone, iPad vert./oriz., desktop; scene home, osservatorio, nexus, dossier, progressione, raccolte, catalogo).
