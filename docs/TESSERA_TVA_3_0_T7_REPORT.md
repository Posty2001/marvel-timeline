# Tessera TVA 3.0 — build t7 (Final Edition)
Build `20261129-0100-t7` — base t6 (`5833f6c`). Solo branch `test/tva-archives`; `main` non toccato. Stato: **pronta per approvazione definitiva — NON conclusa**. Il voto estetico spetta all'utente.

## Analisi t6 → lacune individuate
Sfondi ancora schematici (Multiverso a «palline», Specchio a cubi, Oscura a diagramma, Quantico ad atomo scolastico, Bifrost ad arcobaleno, Infinito centrato sul simbolo, Yggdrasil non «intrecciato»); carta senza microtexture/riflessi legati all'inclinazione; «Nessun distintivo» troppo vistoso; catalogo Atelier con vuoti sotto le schede disponibili e senza «In uso» esplicito; filtri tablet non fissi; Carriera senza progresso verso il prossimo rango; Passaporto con universi tutti uguali e senza link all'Atlante.

## Confronto sintetico t6 → t7
- **Sfondi**: 7 riscritti (Multiverso: finestre-portale su nebulose + galassie lontane + lente gravitazionale; Yggdrasil: tronco a fili intrecciati e chioma doppia verde/oro; Specchio: sala di monoliti in prospettiva con pavimento riflettente e schegge con frange cromatiche; Oscura: squarcio cremisi, isole sospese, tentacoli, luna morta; Quantico: cellule bioluminescenti, filamenti, bokeh; Bifrost: strada iridescente convergente verso la porta dei mondi; Infinito: sei flussi a spirale dal nucleo, simbolo solo come segno sottile). Il Vuoto: aggiunti colosso/torri e figura per la scala. Sacra Linea, Terminale, Archivio, Spider-Verse invariati. Peso markup (elementi): Yggdrasil 1.560→712, Multiverso 388→333, Quantico 143→280, Bifrost 152→221 (solo carta/anteprime attive pesano di più; byte totali delle 12 scene comparabili o inferiori).
- **Carta**: microtexture metallica, doppio filetto inciso, luce di taglio, riflesso olografico che segue il puntatore (fermo = scorrimento lento), transizione di inclinazione più reattiva (.1 s) e ritorno morbido; «Nessun distintivo» discreto (corpo ridotto, opacità .5) sulle tre disposizioni; layout, palette e proporzioni invariati.
- **Atelier**: catalogo a colonne dense (2 su iPhone, auto ≥176 px su tablet: 2 in verticale / 3 in orizzontale), chip «In uso», filtri sticky su tablet sotto la barra categorie.
- **Carriera**: XP nel livello, soglie % dei ranghi, barra «Verso il prossimo rango» da dati reali (`tvaRankInfo`), rango corrente evidenziato.
- **Passaporto**: 5 motivi di universo × tinta × anello per natura, 4 motivi di luogo, ritratto privato se presente, pulsante «scheda nell'Atlante» (best effort), Rimuovi icona.

## Checklist di accettazione (§14)
Legenda: **C** completato · **S** già soddisfatto dalla t6 e verificato · **N** non completato · **V** non verificabile qui.
1. Carta premium fronte/retro — **C** (finiture comuni a fronte e retro; valutazione estetica all'utente).
2. Rotazione 3D — **C** (nessun filtro su antenati 3D, niente ricostruzione DOM al flip, statico/reduced-motion rispettati); fluidità su dispositivo **V**.
3. 12 sfondi distintivi e leggibili — **C** (anteprime reali allegate).
4. Cornici/temi/effetti coerenti — **S** (catalogo congelato, miniature fedeli); nessuna modifica ai disegni delle cornici (richiesta «non solo cambiare colore» NON affrontata in profondità: **N** per un ridisegno delle singole cornici/temi, rimasto invariato per non toccare il catalogo congelato).
5. Atelier uniforme e compatto — **C**.
6. Anteprima temporanea sicura — **S** (test UI: mai equipaggiata/salvata).
7. Salva/Annulla — **S** (test UI superati).
8. iPhone senza sovrapposizioni — **C** per emulazione (390×844); Safari reale **V**.
9. iPad verticale — **C** per emulazione (820×1180); **V** su iPad reale/Split View (solo media query).
10. iPad orizzontale — **C** per emulazione (1180×820).
11. Carriera con dati reali — **C**.
12. Collezione — **S** (t6: tessere uniformi, nessun pallino); nessun nuovo intervento sui materiali degli emblemi: **N** per ulteriore rifinitura grafica.
13. Passaporto/Atlas — **C** con limite: il link alla scheda dipende dal caricamento lazy del modulo Atlante (best effort, non verificato end-to-end); ritratto reale non testabile (nessun archivio privato nell'ambiente).
14. Privacy invariata — **S** (interruttori e valori intatti).
15. Identità unica Friends 3.0 — **S** (requisito registrato in roadmap e `CLAUDE.md`).
16. Dati personali preservati — **C** (nessuna migrazione, nessuna chiave rinominata).
17. Catalogo/regole congelati — **C** (T0 56/56, censimento OK).
18. Nessuna regressione significativa — **C** (suite sotto).
19. Prestazioni — **C** parziale: conteggio elementi/animazioni misurato (sopra); nessuna misura su Safari/Apple reali **V**.
20. Design generale preservato — **C**.

## Verifiche eseguite (Chromium/Playwright, emulazione)
T0 56/56 · censimento catalogo congelato OK · core 12/12 · UI Tessera 110/110 · f2b Tessera 48/48 · A5 46/46 + a5_ui 17/17 · A7 110/110 · db_integrazione 24/24 · db_test 18/18. Il solo problema noto del feed TVA Live (Rankings N1) è preesistente e non è stato toccato.
Diff rispetto a t6 limitato a: `tessera2/*`, `index.html` (build + testo/dimensione «NESSUN DISTINTIVO» sulle tre carte), `sw.js`, docs.

## Limiti residui reali
Safari iOS/iPad reali e Split View non verificati; ritratto del personaggio preferito e link all'Atlante non verificati con dati reali; cornici/temi/effetti non ridisegnati individualmente; nessuna misura di tempo di apertura confrontata con t6 oltre al conteggio degli elementi; gli screenshot allegati ai prompt non sono stati ricevuti.

## Dati e produzione
Nessun dato utente modificato, nessuna chiave di salvataggio nuova o rinominata, XP/ranghi/livelli/sblocchi/rarità invariati; `main` congelato; nessun deploy.
