# Valutazione e installazione Agent Skills (29/11/2026)
Costo 0 €, nessun servizio a pagamento, nessuna modifica a interfaccia/dati/funzionalità/produzione (solo `.claude/skills/`, `CLAUDE.md`, docs sul branch `test/tva-archives`).

| Repository | Commit analizzato | Licenza | Esito |
|---|---|---|---|
| anthropics/skills | e4bb5d9 (16/11/2026) | Apache-2.0 per skill (LICENSE.txt in ogni cartella; `THIRD_PARTY_NOTICES.md` per terze parti) | installate `frontend-design` (28 KB), `webapp-testing` (44 KB). `canvas-design` valutata e NON installata (arte statica, 5,6 MB di font OFL, nessun beneficio per UI/SVG originali); le altre skill fuori scopo |
| nextlevelbuilder/ui-ux-pro-max-skill | 968fb31 (29/11/2026) | MIT (LICENSE, `skill.json`) | installata solo `ui-ux-pro-max` (3,5 MB, dati CSV locali); scripts Python senza rete/subprocess (le occorrenze di URL sono validazioni/anteprime di Google Fonts; i `subprocess` sono solo nei test, rimossi dalla copia); escluse banner/brand/design/design-system/slides/ui-styling (duplicati) e CLI |
| vercel-labs/agent-skills | 5a37a63 (20/11/2026) | MIT (README; package.json) — nessun file LICENSE nella root | installata solo `web-design-guidelines` (20 KB); regole in `references/command.md` con sha256 `d246b026…e0234` verificato = quello dichiarato; nessuna fetch di rete. Escluse le skill React/React Native/Vercel (deploy, CLI, token: stack e servizi non pertinenti) |

## Sicurezza
Lette SKILL.md e script installati: nessuna esfiltrazione, nessun download, nessuna istruzione di prompt-injection (`ignore previous` ecc. non presenti). `webapp-testing/scripts/with_server.py` usa `subprocess` con `shell=True` per avviare server locali: usare solo con comandi scritti da noi. Nessun `npx`/`pip install`/auto-update.

## Compatibilità
Formato SKILL.md con frontmatter `name`/`description`, posizione `.claude/skills/<nome>/` (skill di progetto Claude Code). Verificato: le 5 skill compaiono nell'elenco skill della sessione; `ui-ux-pro-max/scripts/search.py` e gli strumenti TVA girano offline con Python 3 + Playwright già presenti.

## Limiti
- Le skill generiche spingono verso «scelte audaci»/nuove palette: in TVA sono subordinate a TVA Design System.
- Attivazione automatica via `description` (non garantita al 100%): per questo `CLAUDE.md` rende obbligatorio invocarle.
- Controlli visivi = Chromium emulato, non Safari iOS/iPad reali.
- Il contrasto stimato salta gli elementi su sfondi a gradiente (non valutabili automaticamente).
