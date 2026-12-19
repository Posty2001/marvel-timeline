# Provenienza — agent-browser
- Fonte: https://github.com/vercel-labs/agent-browser
- Versione/commit verificato: bc164e7 (2026-12-19), CLI 0.45.1
- Licenza: Apache-2.0
- SHA-256 di SKILL.md installata: 7d46deeb0101e84f8d70fd2e5cd18e3b6017edfb973607ff23e95e22c92ce73e
- Verifica: 20/12/2026 (Agent Skills v3, richiesta dell'utente)
- Cosa è stato installato: Solo lo stub skills/agent-browser/SKILL.md + LICENSE. Le guide operative sono servite dal CLI (`agent-browser skills get core`). CLI installato FUORI dal repository (`npm i -g agent-browser@0.45.1`); `agent-browser install` (download di Chrome) NON usato: si usa Chromium esistente con AGENT_BROWSER_EXECUTABLE_PATH.
- Nessuna dipendenza nel runtime di TVA Archives; la cartella `.claude/` non entra mai nel pacchetto Netlify (allowlist).
- Skill esterna: non modificare il contenuto; le regole TVA stanno in `CLAUDE.md` e nelle skill `tva-*`.
