# Identità visiva e token

## Identità
TVA Archives = archivio burocratico-cinematografico della Time Variance Authority: **retro-futuristico, ambrato, scuro, immersivo**, con tono da documento ufficiale (carta d'identità dell'agente, passaporto variante, schede d'archivio). Mai «dashboard SaaS» generica.

## Due mondi cromatici (non mescolarli nella stessa schermata)
1. **Mondo carta** (app base: Home, Timeline, Episodi): pergamena `--paper #efe4c9`, inchiostro `--ink #241d14`, accenti `--orange #c8600c`, `--teal #1f4a45`, `--rust #9c3b2e`, linee `--line #c3ad82`; colori per studio (`--studio-*`).
2. **Mondo scuro** (TVA Atlas, Nexus, **Tessera 3.0**): nero caldo `--t2-bg #0f0d0a`, pannelli `#17130e`/`#1e1912`, oro `#E3C79B`, ambra `#F59A23`, testo `#f1e8d8`, attenuato `#a8997f`; Atlante: `--a3-*` (`#0e0b08`, `#1c1812`, `#4a3f2f`, `#ede0c0`, rosso `#ff5c5f`, viola `#b48ae0`, ciano `#4fd0ff`). Testo su fondo oro: `#1a1208`.
Valori completi in `palette.json`. Colori nuovi: solo con approvazione dell'utente.

## Rarità (catalogo congelato — non cambiare)
Comune `#8b93a1` · Non comune `#4aa8ff` · Raro `#b07bff` · Epico `#ffb347` · Leggendario `#f6dc9c`. Gli sfondi della Tessera NON hanno rarità.

## Tipografia
- **Spectral** (serif, 400–700 + italic): titoli, nomi, voci d'archivio, valori protagonisti. 
- **IBM Plex Mono**: etichette tecniche, VAR-ID, XP, codici, micro-testo burocratico (maiuscolo, letter-spacing .06–.3em).
- **Special Elite**: macchina da scrivere, solo mondo carta/accenti d'archivio.
- Corpo UI: sans ereditato dell'app (var `--rs-sans` dove definito). Non aggiungere altri font.
- Scala (mondo scuro): label `.62–.7rem` maiuscolo tracciato · corpo `.82–1rem` · titolo sezione `1.25rem` Spectral oro · numeri eroe `2–3rem`.

## Spaziature e forme
Raggio standard `--t2-r: 16px` (carte/pannelli), pulsanti pill o 12–14px, carta 20px. Gap tipici `.4/.55/.75rem`; padding pannello `.8–1rem`. Gutter laterale ≥ `max(14px, safe-area)`.
Ombre: profonde e calde (`rgba(0,0,0,.4–.55)`), mai colorate se non per glow ambra su stato attivo/leggendario.

## Z-index (mondo Tessera)
Tab sezioni 5 · barra Atelier sticky 30 · categorie 29 · filtri tablet 28 · overlay Miss Minutes/hamburger/navigazione inferiore sopra tutto: non competere con loro.
