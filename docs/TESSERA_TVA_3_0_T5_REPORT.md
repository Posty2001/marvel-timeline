# Tessera TVA 3.0 — build t5 (28/11/2026, `20261128-2130-t5`) — TEST, in attesa di approvazione

Restyling premium **evolutivo e additivo**: palette, font, navigazione inferiore (con Friends), intestazioni, menu, struttura a cinque sezioni, regole XP/ranghi/livelli, condizioni di sblocco, ID e chiavi di salvataggio sono invariati.

## Analisi t4.1 → t5 (riuso / rifacimento)
- **Riusati:** modulo `tessera2/`, stage 3D, vetrina, bozza/salva/annulla, anteprima temporanea dei bloccati, catalogo cosmetici, migrazione origine, contratti dati.
- **Rifatti graficamente:** i 12 sfondi (nuovo `tessera2/scene5.js`), finiture della carta, catalogo Atelier (2 colonne + filtri), Carriera, Collezione, Passaporto/privacy.

## Modifiche
1. **Tessera:** bisello inciso, riflesso olografico (intensità crescente con la rarità della cornice equipaggiata: comune → leggendaria), flip 3D fluido sulla stessa carta (prima ricostruiva la carta), azioni su una riga (Gira · 3D · Personalizza · Condividi), velatura centrale dello sfondo per la leggibilità. Retro senza QR code (non approvato).
2. **12 sfondi originali** (SVG vettoriali + CSS, nessuna immagine esterna, 0 €): Sacra Linea Temporale, Terminale TVA, Multiverso, Archivio Dorato, Yggdrasil, Dimensione Specchio, Dimensione Oscura, Regno Quantico, Bifröst, Il Vuoto, Spider-Verse, Infinito — composizione a strati (profondità, luce, dettagli, movimento propri). Nomi e ID del catalogo invariati; nessuna rarità inventata; condizioni di sblocco invariate. Animazioni solo `transform/opacity`, sospese con «Statico»/«Nessuno», con `prefers-reduced-motion`, a scheda nascosta e fuori vista (IntersectionObserver).
3. **Atelier:** catalogo a due colonne su iPhone, griglia adattiva su iPad (anteprima affiancata al catalogo come in t4.1), filtri disponibilità + rarità (cornici, temi, effetti, titoli) e disponibilità (sfondi). **L'ultima scelta esplicita prevale sulla sola proprietà interessata** (scegliere una cornice azzera solo `fr` dello stile personale; «Nessun effetto» solo `fx`); rimosso l'avviso intermedio. Salvataggio esplicito, Annulla ripristina (invariati).
4. **Carriera:** hero livello/rango, «Progressione dei ranghi» (scala degli 11 ranghi reali, distinta dal livello), «Prossimi obiettivi e ricompense» (da dati reali), registro di servizio e riconoscimenti mantenuti.
5. **Collezione:** testata con anello di completamento calcolato sui dati reali (ricompense + distintivi + sfondi; gli emblemi sono tutti disponibili e non gonfiano la percentuale), filtri di stato a chip, conteggi.
6. **Passaporto:** righe con rappresentazione grafica (emblema dell'Atlante se il modulo è caricato e il dato è nel registro, altrimenti emblema generico), privacy con interruttori coerenti (stesso significato, stesse chiavi).
7. **Friends 3.0:** requisito «identità digitale unica» confermato in roadmap (sez. 07) e CLAUDE.md. Non sviluppato.
8. Unico tocco al codice dell'app: `window.tvaRankInfo` (sola lettura dei ranghi esistenti) accanto all'assegnazione del rango; `TESSERA_TIERS` e formule non toccati.

## Controlli essenziali (tutti eseguiti)
T0 56/56 · censimento «catalogo congelato» OK · core 12/12 · UI Tessera 110/110 (iPhone 320/390/430, iPad vert./orizz./Split View) · f2b_f2 48/48 · a5 46/46 + UI · a7 110/110 · db_integrazione 24/24 · db_test 18/18 · Rankings 76/77 (l'unico KO, N1 «dipendenza esterna», è **identico alla t4.1**: fetch del feed TVA Live in ambiente di test; non causato da t5).

## Differenze dalle immagini di riferimento / limitazioni
- Le immagini sono direzione estetica: non replicati QR, navigazione laterale iPad, numeri illustrativi (72 %, 104/144).
- Carta: il materiale «metallico/olografico» è reso con gradienti e blend CSS (nessuna immagine/WebGL); le cornici restano quelle del catalogo (già distinguibili per forma/materiale) con finitura più ricca per rarità.
- Le animazioni non sono state misurate su Safari iOS reale (verifica da collaudo); testate in Chromium con movimento ridotto.
- Rarità degli sfondi: assente nella specifica approvata, non introdotta.
- Gli emblemi dell'Atlante nel Passaporto compaiono solo se il modulo Atlas è già caricato.

Anteprime: `docs/tessera2/anteprime/t5/` (iPhone 5 sezioni, iPad verticale/orizzontale, fronte/retro, 12 sfondi + tavola, cornici/temi/effetti/sfondi dell'Atelier).
