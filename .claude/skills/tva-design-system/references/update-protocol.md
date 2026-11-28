# Aggiornare TVA Design System dopo ogni macro-fase approvata
Obbligatorio **dopo l'approvazione esplicita dell'utente** di ogni macro-fase (non prima):
1. Rieseguire l'estrazione dei token: `python3 .claude/skills/tva-design-system/scripts/tokens_audit.py <css modificati>`; aggiungere a `references/palette.json` solo colori approvati.
2. Aggiornare `references/approved-decisions.md` (nuove aree approvate/congelate, build di riferimento, tag Git) e `components.md` (componenti nuovi/modificati, classi).
3. Aggiornare `responsive-safe-area.md` / `motion.md` / `accessibility-states.md` se sono cambiate regole o breakpoint.
4. Salvare le anteprime approvate come baseline in `docs/<modulo>/anteprime/` e citarle in `approved-decisions.md`.
5. Aggiornare `CLAUDE.md` e roadmap (registro + storico). Commit sul branch `test/tva-archives`.
Una macro-fase non è chiusa finché questa skill non è aggiornata.
