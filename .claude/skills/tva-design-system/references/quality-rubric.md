# Rubrica di qualità a 10 criteri + protocollo di chiusura

Da compilare nel report di ogni intervento grafico, con **evidenza** (screenshot reale della build, misura, riga di codice) per ogni voto. Scala 0–10. Obiettivo complessivo ≥ 9/10, ma:
- il punteggio **non sostituisce** i controlli funzionali né l'approvazione dell'utente;
- la valutazione estetica finale spetta all'utente; non autoassegnarsi «9/10» come esito;
- un criterio < 8 va corretto prima della consegna o dichiarato come limite.

| # | Criterio | Cosa si controlla (evidenza) |
|---|---|---|
| 1 | Identità visiva | Mondo cromatico corretto, tono TVA retro-futuristico/ambrato/cinematografico, nessun look da template, coerenza con schermate approvate (compare_shots) |
| 2 | Composizione | Griglia, allineamenti, respiro, nessuno spazio morto non voluto, proporzioni della carta intatte |
| 3 | Tipografia | Solo Spectral / IBM Plex Mono / Special Elite; scala rispettata; nomi lunghi senza tagli |
| 4 | Coerenza cromatica | Solo token (`tokens_audit.py`), rarità invariate, nessun mix dei due mondi |
| 5 | Gerarchia delle informazioni | Un solo primario per vista; valore > etichetta > dettaglio; stati leggibili a colpo d'occhio |
| 6 | Usabilità | Percorsi brevi, Salva/Annulla raggiungibili, nessun popup superfluo, anteprima sicura, nessun dato perso |
| 7 | Responsive design | iPhone 390/320, iPad verticale/orizzontale, Split View (larghezze), safe-area, nessuno scroll orizzontale, nulla sotto barre/hamburger/Miss Minutes (`visual_check.py`) |
| 8 | Animazioni | Fluide, solo transform/opacity, pausa/statico/reduced-motion/offscreen funzionanti, nessun lampeggio |
| 9 | Cura dei dettagli | Bordi, bevel, icone coerenti, miniature fedeli, nessun artefatto/taglio/sovrapposizione |
| 10 | Accessibilità e leggibilità | Contrasto ≥ 4.5:1, tap ≥ 36 px, aria-label, focus, stato non solo col colore |

Formato report: tabella `criterio | voto | evidenza | azione residua`, poi **limiti non verificabili** (Safari/iPad reali).

## Protocollo obbligatorio di chiusura macro-fase (invariato)
Una macro-fase si chiude solo se: **nessun problema noto irrisolto**, **nessuna funzionalità approvata incompleta**, **nessuna regressione** (suite + guardie del progetto), e **approvazione esplicita dell'utente**. Problemi preesistenti vanno distinti dalle regressioni. Prima della chiusura: aggiornare roadmap + `CLAUDE.md` e **aggiornare questa skill** (`update-protocol.md`).
