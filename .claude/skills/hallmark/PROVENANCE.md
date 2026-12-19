# Provenienza — hallmark
- Fonte: https://github.com/Nutlope/hallmark
- Versione/commit verificato: 04977e1 (2026-11-11), 2.0.0
- Licenza: MIT
- SHA-256 di SKILL.md installata: 25a1ff92d925b2389e8409f42fb8ad7e033fceca8b5d1f07ed4ca4c28da53dc3
- Verifica: 20/12/2026 (Agent Skills v3, richiesta dell'utente)
- Cosa è stato installato: Copiati SKILL.md, LICENSE, references/, agents/, scripts: sloplint.mjs, sloplint-render.mjs, theme.mjs, refcheck.mjs, capture.mjs, picture.mjs. ESCLUSI: install.mjs, install-hook.mjs, lint-hook.mjs (scrivono settings/hook), imagegen.mjs (API a pagamento Together AI), photos.json (elenco foto esterne), fixtures e test. Nessuna dipendenza npm (solo moduli Node); `--render` richiede puppeteer (non installato).
- Nessuna dipendenza nel runtime di TVA Archives; la cartella `.claude/` non entra mai nel pacchetto Netlify (allowlist).
- Skill esterna: non modificare il contenuto; le regole TVA stanno in `CLAUDE.md` e nelle skill `tva-*`.
