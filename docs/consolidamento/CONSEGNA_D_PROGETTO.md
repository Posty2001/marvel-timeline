# Consegna D — Atlante (TVA Atlas) e Osservatorio del Multiverso: progettazione condivisa

**Stato (21/12/2026): SOLO PROGETTAZIONE, in attesa di valutazione e approvazione delle anteprime (utente + ChatGPT). Nessun codice runtime, nessuna build, nessun deploy.** Atlas a70 resta CONGELATO; si interviene solo dopo l'approvazione, con modifiche additive (strangler, fallback classico invariato).

## Obiettivo
Rivedere presentazione e navigazione di Atlante (Home, dossier) e Osservatorio del Multiverso (mappa) mantenendo l'identità approvata: nero e oro, Spectral, emblema multiversale originale, motto «Ogni universo. Ogni identità. Ogni connessione.».

## Vincoli (invarianti)
ID, chiavi `tva-atlante-*`, percorsi `atlante2/` e `data/atlante/` NON rinominati · progressione A5/XP/badge, ritratti privati, preferiti, raccolte preservati · dati: nessuna invenzione; verificata ≠ documentata ≠ da verificare, mostrate distinte · co-apparizioni ≠ relazioni · Miss Minutes non modificata (solo posizione linguetta se serve) · 0 €, solo `test/tva-archives`.

## Direzione proposta (da approvare)
1. **Osservatorio come carta celeste**: universo-radice al centro, satelliti su anelli concentrici, fili sottili (pieno = relazione verificata, tratteggiato = documentata), punto freddo = universo verificato. Tinte degli universi desaturate, mai campiture.
2. **Pannello di dettaglio** a destra (desktop/iPad orizzontale) e **scheda a fondo schermo** (iPhone) con tre azioni: Apri il dossier · Nel Nexus · Confronta.
3. **Home di Atlante** con tre porte (Osservatorio, Nexus, Percorsi), ricerca in evidenza, striscia dei conteggi canonici (dati reali: `python3 tools/db_conteggi.py`; nelle anteprime i valori sono illustrativi/sintetici).
4. Etichette rade, niente testo in maiuscolo spaziato nelle superfici nuove; bersagli ≥ 44 px; supporto tema chiaro/scuro/auto da definire con i token del DS.

## Materiali (in `docs/consolidamento/consegna-d/`)
`FILOSOFIA_VISIVA_CARTOGRAFIA_DORATA.md` (movimento visivo, Canvas Design) · `osservatorio_desktop.png` (1440×900) · `osservatorio_iphone.png` (390×844) · `atlante_home_desktop.png` (1440×900) · `attuale/` (baseline dell'app corrente: Home Atlas iPhone/iPad/desktop) · `build.py` (rigenera le anteprime).

## Limiti dichiarati delle anteprime
- Dati **sintetici** (12 universi con ID illustrativi, conteggi esemplificativi): non sono dati dell'app.
- Render Chromium emulato; font Spectral non installato nella sandbox → ripiego su Crimson Text (serif): il rendering finale userà Spectral dei token.
- Home: area inferiore vuota e porte con grafica minimale: da rifinire dopo il primo giudizio.
- Mancano: dossier, Nexus, Percorsi, Confronto, iPad verticale/orizzontale, widescreen 2560×1440, tema chiaro, stati vuoto/caricamento/errore. Si producono nella revisione successiva se la direzione è approvata.
- La baseline `attuale/atlante_home_*` è stata catturata in fase di preparazione: la schermata mostra l'introduzione dell'app (l'ingresso ad Atlante non è stato raggiunto dallo script); da ricatturare prima dell'implementazione.

## Decisioni richieste
D-D1 direzione «carta celeste» sì/no · D-D2 layout pannello/scheda · D-D3 composizione della Home (porte vs. contenuto) · D-D4 tema chiaro da prevedere o solo scuro · D-D5 quali schermate aggiuntive anteprimare.

Consegne E (incl. revisione profonda di Who Am I? e Secret Wars Draft) e F, RES-B1…B9, riserve e microfasi invariate. Non dichiarare «completata».
