---
name: tva-design-system
description: Design system ufficiale di TVA Archives (PWA Marvel). Usare per OGNI attività grafica o UI/UX (nuove schermate, restyling, componenti, animazioni, sfondi, responsive iPhone/iPad, revisione visiva). Contiene identità, token, componenti, regole di composizione, rubrica di qualità a 10 criteri e strumenti di controllo visivo prima/dopo.
---

# TVA Design System

Fonte di verità del design di **TVA Archives**, estratta dal codice reale (`index.html`, `tessera2/`, `atlante2/`, `assets/`) e dalle decisioni approvate dall'utente. Il design approvato è **conservato**: questa skill serve a estenderlo con coerenza, non a reinventarlo.

## Precedenza (sempre)
1. Parole dell'utente nella richiesta corrente → 2. `CLAUDE.md` e `docs/MASTER_ROADMAP.md` (decisioni, «Funzionalità cancellate», aree CONGELATE) → 3. questa skill → 4. le skill generiche (`frontend-design`, `ui-ux-pro-max`, `web-design-guidelines`). Le skill generiche incoraggiano «rischio estetico» e palette nuove: in TVA **non si introduce una nuova direzione artistica**; si usano solo per tecnica, accessibilità e controllo qualità.

## Flusso obbligatorio per ogni lavoro grafico
1. Leggere roadmap + `references/approved-decisions.md` (cosa è approvato/congelato) e verificare che l'area sia modificabile.
2. Leggere i riferimenti pertinenti (sotto). Non caricarli tutti: solo quelli necessari.
3. **Baseline**: `python3 .claude/skills/tva-design-system/scripts/visual_check.py --out /tmp/prima` PRIMA di toccare il codice.
4. Implementare in modo additivo; nessun colore/font/componente fuori dai token (`references/palette.json`); riusare i componenti esistenti.
5. Rieseguire `visual_check.py --out /tmp/dopo`, poi `compare_shots.py /tmp/prima /tmp/dopo --out /tmp/confronto`; spiegare ogni differenza non voluta e correggerla.
6. Compilare la rubrica `references/quality-rubric.md` (10 criteri) nel report. Il punteggio NON sostituisce test funzionali né l'approvazione dell'utente; target ≥ 9/10 ma il giudizio finale è dell'utente.
7. Guardie bloccanti del progetto (T0 Tessera, censimento, suite pertinenti) e protocollo di chiusura (`references/update-protocol.md`).
8. Dichiarare sempre i limiti: l'emulazione Chromium non è Safari iOS/iPad reale.

## Riferimenti (leggere on demand)
- `references/identity-and-tokens.md` — identità, due mondi cromatici, tipografia, spaziature, raggi, ombre, z-index.
- `references/components.md` — componenti riutilizzabili e regole di composizione.
- `references/responsive-safe-area.md` — iPhone, iPad verticale/orizzontale, safe-area, barre fisse, overlay, Miss Minutes.
- `references/motion.md` — animazioni, durate, ottimizzazioni (pausa, statico, reduced-motion).
- `references/accessibility-states.md` — contrasto, bersagli, focus; stati vuoti/caricamento/errore/bloccato/ricompensa; iconografia.
- `references/anti-patterns.md` — cosa non fare (look da template AI, incoerenze).
- `references/quality-rubric.md` — rubrica 10 criteri + protocollo di chiusura.
- `references/coerenza-cromatica-m52.md` — **riferimento ufficiale della coerenza cromatica** (base antracite, token `--c5-*`, accenti, modalità chiara, contenitori tematici): vale per tutte le macro-fase successive.
- `references/approved-decisions.md` — decisioni grafiche approvate e aree congelate.
- `references/skill-stack.md` — come usare le altre skill installate.
- `references/update-protocol.md` — come aggiornare questa skill dopo ogni macro-fase approvata.
- `references/palette.json` — token (fonte unica, usata da `tokens_audit.py`).

## Strumenti (`scripts/`)
- `visual_check.py` — screenshot 3 viewport × 5 sezioni Tessera + audit (overflow orizzontale, tap < 36 px, elementi fuori schermo, contrasto stimato). Exit 1 se ci sono problemi bloccanti.
- `compare_shots.py` — affiancato prima/dopo + % pixel cambiati.
- `tokens_audit.py` — colori fuori palette nei CSS/JS indicati (informativo).
