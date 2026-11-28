# Animazioni
Principi: fluide, leggere, funzionali; il movimento comunica significato (stato, profondità), non decora. Solo `transform` e `opacity` (mai width/height/top/left animati).
## Durate e curve
Micro-interazioni 120–200 ms; transizioni di pannello 200–300 ms; flip carta .6 s `cubic-bezier(.3,.7,.2,1)` (durante il tilt `.1s ease-out`); cicli ambientali 3–16 s lineari/ease-in-out; scene sfondo: loop lunghi e sfasati (delay diversi).
## Ottimizzazioni obbligatorie (non rimuovere)
- Classe `t2a-*` per tutte le animazioni delle scene; regole globali in `tessera2.css` su `[class^="t2a-"]` per: `statico`/`off`, scheda nascosta (paused), `prefers-reduced-motion`, elementi fuori schermo (`.t2-offscreen`).
- Miniature di catalogo: animazioni disattivate (`.t2-tile-th svg [class^="t2a-"] { animation:none }`); animazioni elaborate solo su carta principale e anteprime attive.
- Nessun `filter` su antenati del contesto 3D (rompe `preserve-3d`); niente `feTurbulence` statico nelle scene (costo iOS).
- Nessuna ricostruzione DOM al flip: si alterna `.t2-back` sulla stessa carta.
- Riflessi olografici collegati all'inclinazione (`--hx/--hy`), fermi = lento scorrimento; mai lampeggi.
## Aggiungere una nuova animazione
Classe `t2a-nome` + `@keyframes` + riga di mappatura `.t2 svg .t2a-nome { animation-name }` in `tessera2.css`; verificare che statico/reduced-motion la fermino.
