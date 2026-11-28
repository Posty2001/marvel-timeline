# Tessera TVA 3.0 – build t4.1 (28/11/2026, `20261128-2000-t41`) – TEST, in attesa di approvazione

## Completato
- **Navigazione**: barra Salva/Annulla + anteprima compatta e striscia categorie sticky, senza sovrapposizioni con l'hamburger né coperture dei contenuti (iPhone, iPad vert./orizz.).
- **Atelier**: miniature dal vivo per Stili, Cornici, Temi, Effetti (6 effetti con strato animato, «Nessun effetto» corretto); rarità visibile; avatar più uniformi (upload/ritaglio invariati).
- **Sfondi**: 12 scene ricomposte dentro la carta (pannelli più trasparenti), ora realmente animate (mappatura `animation-name` mancante).
- **Elementi bloccati**: a colori, con rarità, requisito e progresso; «Prova sulla mia Tessera» = anteprima temporanea che non equipaggia né salva (verificato nei test); requisiti di sblocco invariati.
- **Passaporto**: separati Universo di origine / Luogo o regno di origine / Universo preferito / Personaggio preferito (Asgard = luogo); migrazione senza perdita delle scelte esistenti (classificazione dall'Atlante).
- **Friends 3.0**: requisito vincolante «identità digitale unica» registrato in roadmap (sez. 07) e CLAUDE.md. Friends non sviluppato.

## Verifiche
T0 56/56, censimento OK, core JS OK, UI Tessera 110/110, a5 17/17 + UI, db_integrazione 24/24, db_test 18/18, f2b_f2 48/48, a7 110/110.

## Note
- Gli sfondi non hanno rarità nella specifica approvata: non inventata.
- Gli screenshot di riferimento non mi sono arrivati (solo il testo): interventi basati sul testo.
- Anteprime in `docs/tessera2/anteprime/`. Safari iOS reale da ricollaudare.
- Macro-fase NON conclusa; Missioni/Evolution non avviate.
