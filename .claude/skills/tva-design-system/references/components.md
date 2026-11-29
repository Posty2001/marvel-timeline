# Componenti riutilizzabili (mondo scuro / Tessera)
Riutilizzare, non ricreare. Classi in `tessera2/tessera2.css`; costruttori in `tessera2/tessera2.js`.

| Componente | Classe/funzione | Regole |
|---|---|---|
| Tab sezioni | `.t2-tabs` | 5 voci con icona, voce attiva piena oro; tap ≥ 36 px |
| Pannello/card | `card()` / `.t2-card` | fondo `--t2-pan`, bordo `--t2-line`, titolo Spectral oro |
| Pulsanti | `button()` `.t2-btn` `.t2-primary` `.t2-ghost` | primario = gradiente oro con testo `#1a1208`; ghost = trasparente con bordo; icona 16–18 px |
| Chip filtro | `chipsRow()` `.t2-fchip` | altezza ≥ 38 px, `aria-pressed`, selezionato pieno oro |
| Tessera catalogo | `tile()` `.t2-tile` | miniatura, nome ≤ 2 righe, stato in chip `.t2-tile-s`; bloccato = lucchetto + miniatura attenuata (colori visibili) |
| Scheda con anteprima | `ctile()` `.t2-ct` | arte, nome, chip rarità, «In uso», requisito + barra progresso + «Prova sulla mia Tessera» |
| Barra progresso | `.t2-pbar` `.t2-bar` | `role=progressbar`, valori reali, mai illustrativi |
| Interruttore | `label.t2-sw.t2-tog` | input `checkbox role=switch` reale |
| Vetrina | `renderVetrina()` | 6 slot, slot vuoto tratteggiato con `+` |
| Passaporto | `.t2-pass-card` `.t2-stamp` | riga = icona 44 px + etichetta mono + valore Spectral; «Rimuovi» solo icona con aria-label |
| Anello livello / scala ranghi | `.t2-lv` `.t2-ladder` `.t2-rung` | rango ≠ livello, valori da `tvaRankInfo`/XP reali |
| Scene sfondo | `tessera2/scene5.js` | SVG 320×200, id con prefisso uid, animazioni solo `t2a-*` |
| Barra salva | `.t2-atbar` | sticky, Salva/Annulla sempre raggiungibili |

## Regole di composizione
- Una sola azione primaria per vista; il resto ghost.
- Gerarchia: titolo Spectral → valore → etichetta mono → dettaglio attenuato.
- Elementi bloccati = **desiderabili**: colori visibili, requisito chiaro, progresso, anteprima temporanea.
- Elementi conquistati = sensazione di valore (oro, bordo, glow contenuto).
- Mai informazioni troncate o coperte da barre fisse; mai pallini decorativi ambigui o notifiche decorative.
- Griglie: 2 colonne iPhone; tablet `column-width` ~176 px (2 verticale / 3 orizzontale); cataloghi a colonne dense per evitare vuoti.
- Nessun nuovo menu/popup/avviso ridondante.

## Stato 29/11/2026
Tessera 3.0 approvata e congelata: componenti sopra = definitivi (build t91img). Il nuovo modulo Missioni/Evolution deve riusarli (nessun secondo sistema di card/pulsanti/barre) e aggiungere solo componenti propri con prefisso dedicato, documentati qui dopo la loro approvazione.
