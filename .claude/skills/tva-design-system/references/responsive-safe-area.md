# Responsive, safe-area, overlay
## Breakpoint reali del progetto
- Tablet: `(min-width: 768px) and (min-height: 600px)` (`assets/tablet.css`, regole Tessera). Sotto = layout telefono.
- Altri: ≤ 360 px (iPhone stretti), ≥ 560, ≥ 820, ≥ 1180. Il resto del progetto ragiona su viewport reali, non su device.
## Viewport di verifica obbligatori
iPhone 390×844 · iPad verticale 820×1180 · iPad orizzontale 1180×820 (+ 320 px per iPhone minimi). Split View: verificare larghezze 320–700 con la stessa logica (media query su larghezza reale).
## Safe-area
Variabili app: `--sat`, `--sab`, `--tabbar-h: calc(3.25rem + var(--sab))`. Ogni elemento fisso/sticky somma `env(safe-area-inset-*)` al proprio bordo; padding inferiore dei contenuti ≥ altezza navigazione + safe-area. Gutter laterale `max(14px, env(safe-area-inset-left/right))`.
## Spazio e overlay
- La navigazione inferiore, l'hamburger (angolo alto-sinistra) e il launcher Miss Minutes (linguetta laterale) sono **intoccabili**: nessun contenuto o controllo sotto/sopra di loro (la barra alta Tessera lascia libero l'hamburger ≤ 820 px).
- Barre sticky: atbar (alto) → categorie → filtri (solo tablet); non devono mai coprire contenuto a riposo né filtri.
- Nessuno scorrimento orizzontale involontario (solo `.t2-ladder`, `.t2-cats`, `.t2-fchips` sono scorrevoli per scelta).
- Tastiera virtuale: campi di testo non coperti (usare `scrollIntoView` su focus se necessario); orientamento verificato in entrambe le direzioni.
- iPad: Tessera e anteprima persistenti a sinistra, catalogo scorrevole a destra; NESSUNA navigazione laterale generale nuova.
## Limite dichiarato
Safari iOS/iPad reali non sono disponibili in ambiente: `visual_check.py` usa Chromium con emulazione touch. Mai dichiarare «verificato su Safari».
