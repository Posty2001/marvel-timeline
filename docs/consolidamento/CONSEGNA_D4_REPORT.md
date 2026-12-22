# Consegna D — D4 «Immersive Observatory & Final Polish» (22/12/2026, build `20261222-1800-d4`)

Stato: **IN TEST, in attesa di valutazione dell'utente. Consegna D NON completata; R-001 APERTA; nessun deploy; E/F NON avviate.**
D3 = base strutturale approvata: Home, Catalogo e navigazione D3 **non** sono stati ristilizzati.

## Cosa è cambiato (solo presentazione, `atlante2/d.js`, `atlante2/d.css`)
1. **Osservatorio a mondo fisso** (causa radice delle orbite «ovalizzate»: la geometria era calcolata sui pixel del riquadro). Ora il mondo ha dimensione fissa, rapporto d'orbita costante (0,9), raggi degli anelli calcolati da numero e dimensione dei nodi (nessuna sovrapposizione per costruzione); la camera (`fit`) si adatta al formato. Soglie di zoom e dettaglio relative allo zoom base (`k0`).
2. **Profondità e livelli di dettaglio**: classi `d-far`/`d-near` (lontano: niente texture/atmosfere/lune; vicino: orbite attenuate, etichette con numero di voci), etichette progressive per classe, alone di lettura, pulsante «◎ Centra sul nodo», limiti di pan/zoom, doppio tocco per ingrandire.
3. **Universi differenziati proceduralmente** (da hash dell'ID, solo illustrativo, nessun dato di canone): tinta, continenti, calotte, bande, crateri, lune, anelli.
4. **Smartphone**: pannello dettagli chiuso all'ingresso, `×` per chiuderlo del tutto, pillola «Dettagli del nodo/della relazione» per riaprirlo; mappa a tutta altezza a pannello chiuso (Osservatorio e Nexus).
5. **Breakpoint unico a 900 px** (prima: barra a 900, ispettore laterale a 980): sotto = barra in basso + tendina; da 900 = fascia in alto + ispettore laterale.
6. **Menu «Impostazioni»** nella Home (Confronto universi, Ritratti privati, Come leggere i numeri, Animazioni attive/ridotte, Interfaccia classica a70) al posto della riga tecnica in fondo.
7. **Nexus**: anelli con proporzione stabile (1,12) e stesso comportamento del pannello.
8. **`a7_test` riallineato** alla nuova interfaccia: controlli funzionali invariati; solo l'aspettativa di layout tiene conto della skin D (Nexus `.d-app`, dossier a schede, due colonne da 900 px).

## Invarianti
79 nodi, classificazioni, relazioni documentate, XP/regole/salvataggi/dati, Atlas a70 (`tva-atlante-d=off` lo ripristina; verificato), Tessera/Friends/Atelier/Arcade/Miss Minutes, regole FC, produzione: invariati.

## Verifiche ESEGUITE (Chromium emulato)
- `tests/d4_test.py` 110/110 (8 formati: 320, 390, 820, 900, 979, 1180, 1440, 2560): mondo/orbite, nessun pianeta sovrapposto, pannello (chiuso/×/riapri; laterale da 900), menu impostazioni, D off.
- `tests/d3_test.py` 114/114, `tests/d_test.py` 70/70 (adattati solo i selettori dei pulsanti, ora per etichetta), `tests/a7_test.py` 110/110 (D acceso), T0 77/0, censimento OK, `tests/f13_open_test.py` 98/0, `tests/release_packaging_test.py` 21.
- Catture in `docs/consolidamento/consegna-d4/` (iPhone, iPad vert./oriz., desktop, widescreen; scuro; chiaro per Osservatorio iPhone/desktop).
## NON eseguito
Safari/iPad reali; verifica visiva delle schermate Nexus in tema chiaro; test a3/a5_ui (falliscono già prima di D4, preesistenti); prestazioni misurate su dispositivo.

## Riserve
R-D8: le lune/anelli procedurali sono decorativi (non codificano dati); R-D9: su iPhone la mappa è limitata dalla larghezza (mondo quadrato), quindi resta spazio libero sotto: valutare su dispositivo reale; R-D1…D7 invariate.
