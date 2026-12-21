# Consegna D — D1.2 «Final Polish» (21–22/12/2026, build `20261222-0100-d12`)

Stato: IN TEST, in attesa di valutazione dell'utente nell'app TEST. **Consegna D NON dichiarata completata.** R-001 APERTA. E/F non avviate. Nessun deploy.

## Modifiche (solo `atlante2/d.js`, `atlante2/d.css`, build in `index.html`/`sw.js`)
- **Home**: desktop con testo/statistiche/ricerca/pulsanti a sinistra, astrolabio a destra con didascalia sotto (griglia con righe esplicite); cinque portali invariati; categorie ad arco grandi, 4 colonne su desktop standard (3 su iPad, 2 su iPhone, 6 oltre 1700 px); spazi verticali ridotti.
- **Osservatorio**: mappa più alta (fino a 78 dvh), sfondo attenuato, etichette progressive (nodo selezionato e connessioni sempre; gli altri con zoom/ricerca), chip duplicato «Continuità principale» rimosso, filtri a capo su desktop e a scorrimento su iPhone, elenco «Identità principali» richiudibile (chiuso di default), nota «Conteggi: anteprima rev.3 e dati reali» (le cifre di censimento delle anteprime — 2.171 voci, 77 universi — differiscono dai dati caricati: 79 nodi = 79 ID universo, 77 = dedup Wikidata di due duplicati Limbo; nessun nodo eliminato).
- **Nexus**: una sola funzione colore per filtri, archi e legenda; conteggi separati (relazioni narrative / controparti multiversali / associazioni editoriali, nascoste di default); anelli fino a 16 e «Mostra altri» fino a 480 per i personaggi con centinaia di collegamenti.
- **Dossier (trasversale a tutti i dossier compatibili)**: pulsante «Percorso da qui», sezioni Equipaggiamento (stato vuoto dichiarato se manca il dato), Costellazione delle varianti (SVG interattivo, solo varianti/controparti documentate), Relazioni documentate dalla stessa fonte del Nexus (`GD`/`ADJ`, editoriali escluse), tab «Poteri e abilità»; «Controllo dei dati» richiudibile. La storia editoriale resta separata e non viene applicata a tutta la scheda.
- Invariati: Atlas a70 (fallback con `tva-atlante-d=off`), dati, XP/ranghi/progressione, Tessera, Friends, Atelier, Miss Minutes, Arcade, FC, resolver asset (solo Atlante).

## Verifiche ESEGUITE (Chromium emulato)
`tests/d_test.py` 70/70 · `tests/tessera_t0_test.py` 77/0 + censimento OK · `tests/f13_open_test.py` 98/0 · `tests/release_packaging_test.py` 21 ok · ZIP estratto: 884 file, build coerente, `d.js` identico, nessuna cartella docs/tests/tools/.claude. Catture prima/dopo e confronto con rev.3 in `docs/consolidamento/consegna-d12/` (iPhone, iPad verticale, desktop, wide; scuro e chiaro, selezione).
## NON eseguito
Safari/iPad/iPhone reali; locandine TMDB (403 nel sandbox: nel dossier risultano vuote); suite a70 con D spento (a3/a5_ui/a7) non rieseguite perché i file a70 e i punti di aggancio non sono cambiati.

## Rubrica (autovalutazione, non sostituisce il giudizio dell'utente)
Identità 9, composizione 9, tipografia 9, cromatica 9, gerarchia 9, usabilità 8,5, responsive 8,5, animazioni 8,5, dettagli 8,5, leggibilità 9 ≈ 8,8.
## Riserve aperte
Etichette del Nexus ancora vicine in alcune configurazioni dense (centro con linee tratteggiate); Home desktop: ultima riga di categorie con una sola scheda (13 categorie su 4 colonne); locandine e collaudo Apple reali da fare dall'utente.
