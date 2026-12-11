# Collaudo ufficiale F2 (Windows, PowerShell) — regole `f2/database.rules.f2.json`

Nessuna nuova dipendenza: stessa cartella del kit, `npm ci` (lockfile invariato). Il simulatore NON è una verifica ufficiale.

```powershell
cd <cartella>\firebase\friends3-kit
npm ci
powershell -ExecutionPolicy Bypass -File .\f2\collaudo-f2.ps1
```

Passi (si ferma al primo errore): 0 lettore esiti · 1 baseline F0 (hash invariati) · 2 generatore regole F2 `--check` · 3 lint (baseline, F1, F2) · 4 **14 test F2** su emulatore ufficiale · 5 **8 test F1** sulle regole F2 · 6 **49 test F0** sulle regole F2.
Esito scritto in `f2\ESITO_COLLAUDO_F2.txt` (rimandarlo indietro). Atteso: `COLLAUDO F2: POSITIVO`.

## Differenza F2 rispetto a F1 (solo regole; baseline F0 e regole F1 NON modificate)
1. **R1 – congelamento in archiviazione**: finché esiste `archive/pending`, non si può modificare né eliminare logicamente un messaggio con `ts <= pending/upTo` (un edit dopo l'hash non può più far divergere ciò che viene archiviato).
2. **R2 – `removed` accoppiato alla cancellazione**: `archive/pending/removed` può aumentare solo insieme all'effettiva cancellazione del messaggio `cnt/last`.

## Pubblicazione (a cura dell'utente, solo progetto TEST `tva-friends-test`)
Dopo il collaudo positivo: Firebase Console → Realtime Database → Regole → incolla il contenuto di `f2/database.rules.f2.json` → Pubblica. Claude non pubblica le regole.
