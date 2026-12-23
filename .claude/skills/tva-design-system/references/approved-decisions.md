# Decisioni grafiche approvate / congelate (stato 29/11/2026)
Rimandi: `CLAUDE.md`, `docs/MASTER_ROADMAP.md`. Qui il riassunto operativo per il design.

## Congelato (non modificare senza richiesta esplicita)
- **Miss Minutes** (1.0 e 2.0 chiusa alla build mm2e.2): anche solo grafica no.
- **TVA Atlas / Atlante 2.0 a70** (Revisione 2 approvata: nero e oro, Spectral, emblema multiversale; Atlante 2.0 = «TVA Atlas», rete relazioni = «TVA Nexus», nella nav resta «Atlante»).
- **Database Expansion db9**.
- **Tessera TVA 3.0 (APPROVATA e CONGELATA 29/11/2026, build `20261129-1400-t91img`, commit `28b2cc3`, branch `release/tessera-3.0-t91img`)**: baseline `docs/tessera2/anteprime/t91img/`; modifiche solo su richiesta esplicita.
- Catalogo Tessera (cornici, temi, effetti, ricompense, emblemi, rarità, requisiti di sblocco), regole XP/livelli/ranghi, chiavi di salvataggio.

## Tessera TVA 3.0 (APPROVATA 29/11/2026; build definitiva t91img)
- Nome visibile «Tessera TVA 3.0», sezione «La mia Tessera»; cinque sezioni: Tessera, Carriera, Atelier, Collezione, Identità.
- Carta: 3 disposizioni (wide/compact/vertical) generate da `tvaTessera3`, proporzioni e layout invariati; finiture t7 (microtexture, doppio filetto, olografia legata al tilt); «Nessun distintivo» discreto.
- 12 sfondi (ID/nomi/requisiti fissi): sacra-linea, terminale-tva, multiverso, archivio-dorato (liberi); yggdrasil, dimensione-specchio, dimensione-oscura, regno-quantico, bifrost, il-vuoto, spider-verse, infinito (sbloccabili, permanenti, nessun XP). Scene originali SVG; miniature leggere.
- Atelier: categorie Avatar, Stile, Titoli, Cornici, Temi, Effetti, Sfondi, Copie; due pannelli su iPad (carta+vetrina+controlli a sinistra, catalogo a destra); 2 colonne iPhone/iPad verticale, 3 orizzontale; «Prova sulla mia Tessera» = anteprima temporanea mai equipaggiata/salvata; ultima scelta esplicita prevale solo sulla propria proprietà.
- Carriera: rango ≠ livello; scala degli 11 ranghi + 3 apicali; solo dati reali.
- Collezione: Emblemi, Ricompense, Distintivi, Sfondi; emblemi esclusi dal conteggio di completamento; niente pallini decorativi.
- Identità/Passaporto: quattro campi distinti (Universo di origine, Luogo o regno di origine, Universo preferito, Personaggio preferito); ritratti privati; privacy a interruttori, nulla pubblico automaticamente.
- **Friends 3.0 (vincolo futuro)**: UNA sola identità digitale; la Tessera è il centro di gestione, Friends la rappresenta senza duplicare profilo/personalizzazione.
- Tessera congelata (29/11). Decisioni definitive di collaudo: sfondo contenuto nella carta; testi ≥ 4,5:1 su tutti i 12 sfondi; Passaporto con righe compatte; linguetta Miss Minutes senza deriva (`tva-mm-fab-t`); personaggio preferito per identità/continuità. Prossima macro-fase: Missioni ed Evolution 2.0 (solo progetto finché non approvato), che dovrà riusare token, componenti (`card`, `.t2-pbar`, `.t2-ladder`, scene `scene5.js`) e linguaggio nero/oro/Spectral.

## Missioni ed Evolution 2.0 — direzioni grafiche approvate
- Campagne M2d (9,2/10): copertine immersive, completamento cinematografico, iPad a due pannelli.
- Evolution M3.1 (APPROVATA 03/12, 9,3/10): medaglie/sigilli a tre livelli, specializzazioni, emblema e64 «Onorificenza», celebrazioni a livelli; **nessun ulteriore restyling**.
- Stagioni M4 (APPROVATA 03/12, 9,4/10, design invariato; M4.1 aggiunge solo pannelli «Titoli delle Stagioni» e «Dalle Stagioni classiche» con lo stesso stile): identità ambra/oro (#F59A23/#E3C79B su #0b0a08), anello a dieci segmenti, percorso dei dieci sigilli, celebrazione con barre/raggi (z 2700, nasconde la linguetta Miss Minutes), solo transform/opacity, reduced-motion, iPad due colonne. Coerente con Campagne ed Evolution; nessuna navigazione ridondante (integrazione in M5).

## Riferimenti visivi (anteprime reali nel repo)
`docs/tessera2/anteprime/` (t5, t6, t7) e `docs/atlante2/revisione2/`. Usarli come baseline per `compare_shots.py`.

## Coerenza cromatica M5.2 (direzione APPROVATA 03/12/2026, 9,5/10)
Riferimento ufficiale per le macro-fase successive: `references/coerenza-cromatica-m52.md`. **Macro-fase Missioni ed Evolution 2.0 APPROVATA e CONGELATA il 03/12/2026** (build `20261203-2000-m52b`, commit `799a65d`, branch `release/missioni-evolution-2.0-m52b`); baseline visiva `docs/missioni2/m52/confronto/`. Componenti: Oggi/Campagne/Stagione/Evoluzione, Archivio sigillato, obiettivi personali.

## Quiz Marvel 2.0 — direzioni grafiche approvate (Q7, chiusura operativa 09/12/2026)
- Tema scuro predefinito al primo avvio (preferenza locale `tva-quiz-theme`: sistema→scelta esplicita; le scelte esplicite si preservano); oro piatto, arancione SOLO per Ruota e stati; nome «Varco del Multiverso»; navigazione a 4 voci + Impostazioni; Sala dei 60 trofei in Carriera (trofei a tre stati).
- Hub a griglia uniforme; 9 copertine e 8 emblemi di grado originali SVG (`quiz2/ui-art.js`); mappa con nomi completi, etichette senza collisioni (`placeLabels`) e scheda livello richiudibile; risultati con PC reali (mai stimati) e «Ricompense ottenute»; pausa che nasconde la domanda; rail e pannelli iPad.
- **Ruota del Multiverso = riferimento estetico DEFINITIVO (D11): non toccare.**
- Osservazioni aperte dal collaudo 09/12 (da trattare in fase 11, NON risolte): distribuzione dell'Hub Quiz su iPad verticale, parole spezzate nei pulsanti modalità, etichette dei trofei, uso dello spazio nelle mappe.
- Direzione per fase 11 (registrata, non implementata): redesign Arcade e Rankings con antracite/oro/ambra, tema scuro predefinito, iconografia SVG TVA; Friends 3.0 deve rispettare lo stesso sistema (v. piano).

## Consegna E (E1–E4) — decisioni grafiche approvate (E3 approvata 23/12/2026; E4 in attesa di approvazione)
- **Palette Arcade (E3, approvata):** nessuna tonalità blu/viola/ciano nell'INTERFACCIA di Who Am I?, Secret Wars Draft e hub Arcade: sfondi nero/antracite (#101114/#191a1e/#24252a), bordeaux come secondario, oro/beige-oro (#ddbb82/#ecd2a2) per pulsanti, bordi e selezioni, avorio per i testi. **Preservati**: illustrazioni, scenari, ritratti procedurali, Ruota del Quiz (SVG), indicatori funzionali (verde/rosso). Strumento e guardia: `python3 tools/arcade_palette_tva.py --verifica`, `tests/e3_palette_test.py` (stile calcolato su setup, partita, offerte e hub). Mai eseguire lo script senza `--verifica` se non per un rimappaggio voluto (scrive i file; la whitelist dei token ufficiali evita di alterarli).
- **Hub Arcade (E4):** tre card compatte (min-height 12 rem iPhone, 22 rem desktop; su altezze ≤ 640 px la descrizione cede il posto), tutte e tre visibili senza scorrere su iPhone 390×844; accenti per gioco = oro (Quiz, Who Am I?) e bordeaux/oro (Draft).
- **Carriera Quiz (E3, approvata):** «Onnisciente» è una sezione separata (sesta scheda) con riga di rimando nel Grado; etichette della mappa livelli con alone di sfondo.
- **Miss Minutes nella Centrale TVA (E3):** ancorata al bordo (`html[data-tva-view="centrale"]`, solo CSS), intera al tocco/focus.
- **Rankings (E3–E4):** numeri medaglia 1–3 leggibili; card di Modelli/Cestino sullo stesso materiale grafite (niente sfumatura blu-navy storica); testi di servizio (`p.rk-help/.rk-sub/.rk-empty`, h3) nel font UI (richiede `!important`: la regola globale del tema scuro in `index.html` impone il serif ai paragrafi).
- **Draft (E4):** durante il draft, a schermi bassi (≥768 px, altezza ≤ 900 px) il banner decorativo cede spazio perché le altre offerte restino sopra la barra «Recluta» (`tests/e4_recluta_test.py`). Limite noto: su 320×568 le miniature restano sotto la piega (raggiungibili con lo scorrimento).
- **Lezione ricorrente:** i test di layout vanno scritti sul markup REALE corrente (l'hub a 3 giochi non ha più `a.game`); un test che cerca selettori ormai inesistenti va riallineato, mai disattivato.

