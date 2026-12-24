# Secret Wars Draft — G1.9 «Immersione» (build `20261225-1200-g19`)

**Stato: IN TEST, in attesa di collaudo e approvazione. NON approvata, NON completata. Nessun deploy. R-001 APERTA.**
Motore 4.1.0 (`combat.js`), 120 combattenti, statistiche, costi, regole e modalità: **congelati e invariati** (nessuna modifica al bilanciamento: servono i dati del collaudo umano). Classica, Tattico G1.2, Carriera, XP/PC, Tessera, Missioni, salvataggi esistenti: non toccati. Nessun consumo Canva, nessun nuovo costo.

## 1. Consolidamento del sistema di ripresa (prima del congelamento della G1.8)
| Punto | Intervento (`store.js`, `tattico.js`) |
|---|---|
| Salvataggi di revisioni future | `mpFuture`: versione, regole major o revisione > 4.1 ⇒ il file non viene letto come corrotto né sovrascritto né cancellato (`mpSave`/`mpClear` rifiutano). Pannello in hub con scelta **esplicita** «Elimina quella partita (ne conservo una copia)» → `…-mp-future-bak`. |
| Validazione profonda | PV/PV max/energia/usi/scudo nei limiti, stati ammessi (7) con durate intere, statistiche finite ≥ 0, coerenza esito↔combattenti vivi, squadre = configurazione, round nei limiti, combattenti in campo vivi. Impronta FNV-1a (`ck`): file alterato/troncato ⇒ copia in `…-mp-corrupt`, nessuna ripresa. I salvataggi G1.8 senza `ck` restano leggibili. |
| Round salvato prima delle animazioni | `play()`: dopo `C.resolve` (RNG già avanzato) si salva lo stato post-round con la cronaca, **poi** si anima. Chiudere l'app durante l'animazione non perde né ripete il round. |
| Doppia registrazione | Identificativo di esito `seme:conteggio-RNG:duelli:modalità` in `…-done` (ultimi 40). Ripresa dopo un arresto fra registrazione e cancellazione ⇒ statistiche/Coppa non aggiornate una seconda volta, messaggio esplicito. |
| Errori di salvataggio | Avviso persistente `role=alert` (quota, archivio non disponibile, dati non validi, revisione futura); la partita prosegue; avviso rimosso al salvataggio successivo; per l'esito, «Riprova a salvare» (la partita in corso resta ripristinabile finché l'esito non è salvato). |
Difetto trovato dai test e corretto: la coerenza dell'ordine confrontava indici con ID; i PV a fine duello possono essere negativi (sovradanno) — ora ammessi entro −400.

## 2. Immersione (solo presentazione)
1. **Card System** (`immersione.css`, sopra `tva-card.css`): profondità (bordo interno, luce di taglio per classe D…S+), cornici a doppio filo per A/S/S+, nome in foglia oro per S/S+, caselle abilità differenziate, respiro luminoso (solo opacità), sollevamento al puntatore. Palette TVA nero/oro/bordeaux invariata.
2. **Ritratti sostituibili + immagini autorizzate**: `window.TvaDraftPortraits` e manifest locale `tva-draft-portraits-v1` (solo metadati/riferimenti). Un riferimento vale solo con `auth:true` e solo se è `data:image` ≤ 300 KB o un percorso sotto `assets/draft_portraits/`; altrimenti si usa il ritratto predefinito. **Nessuna immagine è inclusa o scaricata**, nessun ritratto approvato viene sovrascritto o rimosso.
3. **Animazioni originali** (`tva-fx.js`, solo DOM/SVG generati da codice, transform/opacity): fisico (tagli + onda), tuono (fulmine + lampo), magia (sigillo runico), tecnologia (griglia + esagono + raggio), magnetismo (archi + limatura), cosmico (raggi + alone + scintille), abisso (vortice + fumo); cura, scudo, stato alterato, schivata; colpi grossi (≥25 % PV max) e speciali con scossa e effetto ampliato. Rispettano `prefers-reduced-motion` e la modalità rapida.
4. **Ambientazioni e duello**: polvere/particelle per scenario, introduzione «VS» con i nomi, banner di fine duello (vinto/perso/doppio KO, KO o punti).
5. **Tabellone Coppa Battleworld**: tre incontri con scenario, stato (vinto/in corso/da giocare/perso), collegamenti e trofeo; nel pannello Coppa e nella schermata d'esito. Legge `S.db.cup`, nessuna scrittura.
6. **Esito**: hero (vittoria con coriandoli, sconfitta, pareggio), riepilogo, **miglior combattente** con carta, **scheda individuale** per ogni combattente (PV residui, danni, KO), tabella completa conservata.
7. **Smartphone**: verificati 320×568 e 390×844 su catalogo, battaglia, esito, tabellone (nessuno scorrimento orizzontale).

## 3. Verifiche eseguite (Chromium emulato con CSP reale; Safari/iPad reali NON eseguiti)
Vedi la sezione «Esiti» in fondo (compilata dopo la batteria finale). Nuovo test: `python3 tests/g19_ui_test.py` (51 controlli: revisioni future, validazione profonda, checksum, round prima delle animazioni, doppia registrazione, errori di salvataggio, effetti, esito, tabellone, 320/390 px).

## 4. Limiti e residui
- Nessun collaudo su Safari/iPhone/iPad reali; gli effetti sono verificati come presenza/assenza nel DOM e a vista su screenshot, non come fluidità (60 fps) su dispositivi reali.
- Taratura del bilanciamento (Galactus, ecc.) rinviata ai dati del collaudo umano.
- Punto di integrazione delle immagini autorizzate predisposto ma **non popolato**; nessun import automatico.
- `g16_proto_test`, `g162_proto_test`, `g161_proto_test` restano obsoleti (copertura in `g17_ui`/`g18_ui`/`g19_ui`).
- Collaudo definitivo G1.8/G1.9 aperto; la G1.9 non è dichiarata completata.

Catture: `docs/arcade/g16/g19/*.webp` (iPhone 390, iPhone SE 320, iPad verticale/orizzontale, desktop; catalogo, VS, effetto, esito, tabellone). Generatore: `tools/g19_shots.py`.

## Esiti (eseguiti sulla build `20261225-1200-g19`, Chromium emulato)
`node`: g18_recruit 20/20, g17_engine 20/20, g162_engine 17/17, g161_engine 14/14 (g16_combat 56/56 eseguito in precedenza, motore invariato) · `g19_ui` **51/51** · `g18_ui` 89/89 · `g17_ui` 54/54 · Arcade `draft3` 97/97, `ux` 20/20, `offline` 10/10, `hub` 13/13 · `e3_palette` 0 FAIL (nessuna tonalità fredda) · `e4_recluta` 0 FAIL · `f_arcade_csp` 8 viste / 0 violazioni · `b4_arcade` 0 FAIL · `tessera_t0` 78/0 + censimento OK · `sw_cold_offline` 0 fail (341/341 immagini) · `q2_freeze` OK · `release_packaging_test` 21/21.
Non eseguiti: Safari/iPhone/iPad reali; collaudo umano del bilanciamento.
