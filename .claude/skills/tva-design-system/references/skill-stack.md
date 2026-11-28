# Come usare le skill installate (tutte in `.claude/skills/`)
| Skill | Origine / licenza | Uso in TVA |
|---|---|---|
| `tva-design-system` | personalizzata | **Sempre per prima** in ogni attività grafica: vincoli, token, flusso, rubrica |
| `ui-ux-pro-max` | nextlevelbuilder, MIT | Solo consultazione tecnica: `scripts/search.py "<query>" --domain ux|style|color|typography|chart -n 3` per regole UX/accessibilità/touch/animazione. NON adottarne palette/stili: il design TVA è già deciso. Dati locali, nessuna rete |
| `web-design-guidelines` | vercel-labs, MIT (regole pinnate @434b7f9, sha256 verificato) | Revisione del codice UI su un file/pattern: output `file:line`; applicare solo i rilievi compatibili con le decisioni approvate |
| `webapp-testing` | anthropics, Apache-2.0 | Playwright locale: `scripts/with_server.py` per avviare il server e script di verifica; in TVA preferire l'harness esistente `tests/t2_common.py` e `visual_check.py` |
| `frontend-design` | anthropics, Apache-2.0 | Principi di qualità e anti-template; **subordinata** a TVA Design System (niente nuova direzione artistica) |

Non installate (motivi): `canvas-design` (poster/arte statica con 5,6 MB di font, non serve a UI né a scene SVG già originali), `algorithmic-art`, `theme-factory`, `brand-guidelines` (marchio Anthropic), `web-artifacts-builder` (React/Tailwind/shadcn: stack diverso), `slack-gif-creator`, skill documentali (docx/pdf/pptx/xlsx: già disponibili nell'ambiente), skill Vercel su React/React Native/deploy/CLI (stack e servizi non pertinenti, deploy Vercel vietato), le altre skill del repo UI/UX Pro Max (design/brand/slides/banner/ui-styling: duplicati o fuori scopo).
Aggiornamento delle skill esterne: solo su richiesta, rileggendo licenza e codice prima di copiare (nessun auto-update, nessun `npx`).
