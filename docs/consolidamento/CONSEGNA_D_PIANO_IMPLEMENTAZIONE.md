# Consegna D — Piano di implementazione (rev.3, direzione ibrida)

Stato: **SOLO PROGETTAZIONE + PIANO**, in attesa di approvazione finale. Nessun codice runtime, nessuna build, nessun deploy. Atlas a70 congelato; solo branch `test/tva-archives`; produzione congelata; budget invariato; kit FC intatto; Consegne E ed F non anticipate; R-001 resta aperta. Non dichiarare «completata».

Anteprime (una sola revisione mirata, dati reali del catalogo, Chromium emulato): `docs/consolidamento/consegna-d3/` (`html/` 7 pagine, `shots/` 23 WebP; generatori `build3.py`, `style3.css`, `shots3.py`). Overflow orizzontale misurato: 0.

## 1. Identità ibrida (un'unica direzione)
Base A «Archivio celeste»: astrolabio circolare, cornici dorate doppie, nero/oro/bordeaux. Innesti B «Osservatorio cinematografico»: portali con letterbox e movimento lento, apertura dossier cinematografica. Innesto A: categorie ad arco. Token e font = TVA Design System (Spectral → fallback Crimson Text/Inter nelle anteprime). Nessuna nuova palette.

## 2. Schermate (specifica)
| Schermata | Requisiti dell'utente → soluzione |
|---|---|
| Home | astrolabio + portali cinematografici (4 colonne ≥900 px) + categorie ad arco; Osservatorio/Nexus/Percorsi in primo piano |
| Osservatorio | planetario interattivo: sfere illuminate, zoom, trascinamento, ricerca, filtri per classe con conteggi, etichette dinamiche (solo selezionato/vicini), schermo intero con pannelli vetro; sfondo attenuato e sfocato per non interferire con nodi/relazioni |
| Nexus | ritratto approvato se presente (altrimenti monogramma/emblema), nodi 42 px, etichette-pillola sulle relazioni, stile linea per tipo e spessore per verifica, controparti tratteggiate; **associazioni editoriali nascoste di default** e mai mostrate come narrative (banner «N nascoste») |
| Dossier | apertura cinematografica + corpo enciclopedico a colonne (masonry, nessuno spazio inutilizzato): ritratto, locandine (da TMDB a runtime, segnaposto), biografia, abilità, equipaggiamento, relazioni, varianti, fonti; **schede separate «Questa Variante» / «Storia editoriale del personaggio»** con avviso esplicito |
| Controllo dei dati | segnalazione delle incongruenze senza riscritture di massa (v. §4) |
| Classificazioni e conteggi | spiega universi / luoghi / raggruppamenti editoriali / fonte singola e perché i numeri differiscono (2.171, 1.976, 452, 6.801, 79, 77) |
| Asset | v. §3 |
| Percorsi, Confronto, Catalogo/ricerca, Preferiti/raccolte, Progressione, Dossier universo | adottano gli stessi token e componenti ibridi (nessuna logica nuova) |

## 3. Sistema di asset trasversale
- Punto unico `tvaAsset.resolve(tipo, id, {dimensione, contesto})` (additivo, lazy).
- Catena: ritratto privato approvato (IndexedDB `tva-atlante-ritratti`, mai sovrascritto) › emblema originale SVG (sprite unico, Canvas Design, 0 €) › monogramma. Chiave sempre ID di Variante.
- Scale 28/40/56/88/140 px; stati monogramma → emblema → candidato → approvato.
- Contesti: Atlas (dossier/Nexus/catalogo); Atelier (solo emblemi, ritratti separati); Friends (solo identità Tessera già condivisa; nessun ritratto privato nel cloud); Miss Minutes (chip 28 px, mai immagini inviate all'AI); Arcade (segno neutro finché la risposta non è svelata).
- **Vincolo di perimetro:** Atelier, Friends, Miss Minutes e Arcade sono aree congelate o con guardie: l'estensione avviene solo come riga/aggancio additivo minimo, dichiarato, e **richiede l'autorizzazione esplicita dell'utente prima di toccarle** (guardie T0 per Tessera). In Consegna D il resolver viene implementato e collegato ad Atlas; gli altri contesti restano predisposti (contratto + test) finché non autorizzati.

## 4. Incongruenze rilevate nei dati (solo segnalate)
1. Alias di Peter Parker (MCU) unisce Holland/Maguire/Garfield → da separare per Variante.
2. «Nei fumetti» (Amazing Fantasy #15, 1962) è storia editoriale generale mostrata come storia della Variante.
3. Hub «Peter Parker / Spider-Man»: 1 membro non risolto (ID grezzo Terra-616).
4. Nessun dato di equipaggiamento → stato vuoto dichiarato, mai testo inventato.
5. Da riconciliare: 77 universi nel canon vs 79 nodi mappa; scomposizione dei «24» della cifra 2.171.
Nessuna correzione automatica: ogni intervento sui dati è una proposta approvata dall'utente (politica db9).

## 5. Implementazione (strangler, solo dopo approvazione finale)
- Fasi: D1 resolver + token/CSS ibridi (`atlante2/d.css`) · D2 Home + portali + categorie · D3 Osservatorio planetario (SVG/canvas, input pointer/touch/tastiera, schermo intero) · D4 Nexus (ritratti, filtri relazioni, editoriali nascoste) · D5 Dossier (apertura, colonne, schede Variante/Editoriale, Controllo dati) · D6 guida Classificazioni · D7 rifinitura transversale (Percorsi, Confronto, Catalogo, Preferiti, Progressione).
- Moduli additivi lazy `atlante2/d*.js`; l'Atlante classico e Atlas a70 restano fallback (preferenza additiva `tva-atlante-ui`); ID, chiavi `tva-atlante-*`, registro `tva-atlante-v2`, XP e regole **invariati**; nuova chiave locale solo per «Animazioni» (fuori profilo, dichiarata).
- Prestazioni/Safari: moduli lazy, dati a shard esistenti, animazioni solo transform/opacity con pausa fuori schermo e reduced-motion; planetario con 79 nodi e canvas ≤ viewport.
- Privacy: nessun asset nel repository/ZIP/cloud; nessuna richiesta di rete nuova.

## 6. Test (solo pertinenti)
Guardie T0 (`tessera_t0_test.py`, censimento) solo se si tocca la Tessera; `a3/a4/a5` e `a7_test` per invarianza Atlas; test nuovi D (resolver, filtri Nexus «editoriali nascoste», conteggi); un'unica serie visiva prima/dopo su 4 formati × 3 temi con `visual_check.py`/Agent Browser; ZIP con il Packaging System (non ora). Collaudo Safari/iPad reali: a cura dell'utente.

## 7. Autovalutazione (10 criteri, indicativa; giudizio finale dell'utente)
Identità 9 · composizione 9 · tipografia 8,5 · coerenza cromatica 9 · gerarchia 9 · usabilità (da misurare con interazione reale) 8 · responsive 9 · animazioni (anteprima statica, non valutabile) — · dettagli 8,5 · accessibilità (contrasto di testi su immagine non misurato) 8.

## 8. Limiti dichiarati
Chromium emulato, non Safari/iPad; locandine TMDB e ritratti assenti in sandbox (403, privati); Spectral sostituito; interazioni (zoom/drag/ricerca) mostrate come stato statico; nessun test runtime perché nessun codice runtime.
