# Decisioni grafiche approvate / congelate (stato 29/11/2026)
Rimandi: `CLAUDE.md`, `docs/MASTER_ROADMAP.md`. Qui il riassunto operativo per il design.

## Congelato (non modificare senza richiesta esplicita)
- **Miss Minutes** (1.0 e 2.0 chiusa alla build mm2e.2): anche solo grafica no.
- **TVA Atlas / Atlante 2.0 a70** (Revisione 2 approvata: nero e oro, Spectral, emblema multiversale; Atlante 2.0 = «TVA Atlas», rete relazioni = «TVA Nexus», nella nav resta «Atlante»).
- **Database Expansion db9**.
- Catalogo Tessera (cornici, temi, effetti, ricompense, emblemi, rarità, requisiti di sblocco), regole XP/livelli/ranghi, chiavi di salvataggio.

## Tessera TVA 3.0 (in attesa di approvazione definitiva; ultima build t7 `20261129-0100-t7`)
- Nome visibile «Tessera TVA 3.0», sezione «La mia Tessera»; cinque sezioni: Tessera, Carriera, Atelier, Collezione, Identità.
- Carta: 3 disposizioni (wide/compact/vertical) generate da `tvaTessera3`, proporzioni e layout invariati; finiture t7 (microtexture, doppio filetto, olografia legata al tilt); «Nessun distintivo» discreto.
- 12 sfondi (ID/nomi/requisiti fissi): sacra-linea, terminale-tva, multiverso, archivio-dorato (liberi); yggdrasil, dimensione-specchio, dimensione-oscura, regno-quantico, bifrost, il-vuoto, spider-verse, infinito (sbloccabili, permanenti, nessun XP). Scene originali SVG; miniature leggere.
- Atelier: categorie Avatar, Stile, Titoli, Cornici, Temi, Effetti, Sfondi, Copie; due pannelli su iPad (carta+vetrina+controlli a sinistra, catalogo a destra); 2 colonne iPhone/iPad verticale, 3 orizzontale; «Prova sulla mia Tessera» = anteprima temporanea mai equipaggiata/salvata; ultima scelta esplicita prevale solo sulla propria proprietà.
- Carriera: rango ≠ livello; scala degli 11 ranghi + 3 apicali; solo dati reali.
- Collezione: Emblemi, Ricompense, Distintivi, Sfondi; emblemi esclusi dal conteggio di completamento; niente pallini decorativi.
- Identità/Passaporto: quattro campi distinti (Universo di origine, Luogo o regno di origine, Universo preferito, Personaggio preferito); ritratti privati; privacy a interruttori, nulla pubblico automaticamente.
- **Friends 3.0 (vincolo futuro)**: UNA sola identità digitale; la Tessera è il centro di gestione, Friends la rappresenta senza duplicare profilo/personalizzazione.
- Dopo l'approvazione: Tessera congelata → Missioni ed Evolution.

## Riferimenti visivi (anteprime reali nel repo)
`docs/tessera2/anteprime/` (t5, t6, t7) e `docs/atlante2/revisione2/`. Usarli come baseline per `compare_shots.py`.
