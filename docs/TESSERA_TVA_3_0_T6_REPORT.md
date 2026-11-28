# Tessera TVA 3.0 — build t6 (rifinitura finale)
Build `20261128-2230-t6` — base t5 (`b0936be`). Solo branch `test/tva-archives`. Stato: **pronta per approvazione finale** (NON conclusa).

## Interventi
- **Sfondi**: i 12 sfondi riscritti (stessi nomi, ID e condizioni di sblocco): Sacra Linea (fiumi di tempo, rami, particelle), Terminale TVA (CRT, quadranti con lancette, scansione), Multiverso (orbe a galassia, portali, nebulose), Archivio Dorato (navata in prospettiva, scaffali, lampade), Yggdrasil (albero ramificato verde/oro, nove regni), Dimensione Specchio (cristalli isometrici e riflesso), Dimensione Oscura (tunnel, fulmini cremisi, guglie), Regno Quantico (atomi, onde d'interferenza, griglia distorta), Bifrost (ponte iridescente, osservatorio), Il Vuoto (rovine, eclissi, nebbia, cenere), Spider-Verse (ragnatela, mezzetinte, portali glitch), Infinito (ciclo con sei gemme). Nuove animazioni `t2a-swing/ripple/fog/ash` coperte dalle regole globali di pausa/statico/movimento ridotto/fuori schermo.
- **Passaporto**: icone proprie e indipendenti dall'Atlante (universo con tinta/anello per natura, luogo esagonale, monogramma); ritratto privato del personaggio preferito letto da IndexedDB solo se esiste (nessuna apertura/creazione del DB se l'Atlante non è mai stato usato); «Rimuovi» ridotto a pulsante icona accessibile; privacy invariata.
- **Atelier/Collezione**: tessere uniformi (nome a 2 righe, stato in chip), selezione evidente, rimosso il pallino decorativo ambiguo in Collezione.
- **iPhone/iPad**: barra alta libera dall'angolo hamburger, safe-area laterali/inferiori.
- XP, livelli, ranghi, sblocchi, rarità, ricompense, ID e chiavi di salvataggio invariati.

## Verifiche eseguite (Chromium/Playwright simulato)
T0 56/56; censimento catalogo congelato OK; core 12/12; UI Tessera 110/110; f2b Tessera 48/48; A5 46/46; A7 110/110; db_integrazione 24/24; db_test 18/18. Anteprime generate dalla build reale in `docs/tessera2/anteprime/t6/` (iPhone, iPad vert./orizz., carta fronte/retro, 12 sfondi, foglio riepilogativo).

## NON verificato / limiti reali
- **Safari iOS e iPad reali non verificati**: usato solo Chromium con emulazione touch/viewport; safe-area e prestazioni delle animazioni su dispositivo da collaudare.
- Il test Rankings N1 (feed TVA Live) fallisce da prima (identico su t4.1/t5), non è una regressione.
- Rifiniture della carta (bevel/olografia) invariate rispetto a t5 salvo allineamenti CSS; nessuna regressione rilevata, nessuna revisione visiva su dispositivo.
- Non ricevuti gli screenshot allegati alla richiesta (solo testo).
Missioni ed Evolution e Friends NON avviati. Requisito Friends «una sola identità digitale» conservato.
