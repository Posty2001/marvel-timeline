# Collaudo ufficiale F2 — PowerShell (Windows). Esegue, in ordine e fermandosi al primo errore:
#  0) prova del lettore degli esiti di node --test (senza emulatore; formato reale di Node 24)
#  1) verifica baseline F0 (hash invariati)      2) generatore regole F2 (--check)
#  3) lint regole baseline, F1 e F2   4) 14 test F2   5) 8 test F1 sulle regole F2   6) 49 test F0 sulle regole F2 (tutti sull EMULATORE UFFICIALE)
# Uso (dalla cartella del kit, dopo `npm ci`):   powershell -ExecutionPolicy Bypass -File .\f2\collaudo-f2.ps1
# Scrive l'esito in f2\ESITO_COLLAUDO_F2.txt (da rimandare indietro). Non usa mai il simulatore.
$ErrorActionPreference = 'Continue'
Set-Location (Split-Path -Parent $PSScriptRoot)
$log = Join-Path $PSScriptRoot 'ESITO_COLLAUDO_F2.txt'
Start-Transcript -Path $log -Force | Out-Null
"Node: $(node -v)   npm: $(npm -v)   Java: $((java -version 2>&1 | Select-Object -First 1))   Data: $(Get-Date -Format s)"
$steps = @(
  @{ n = '0/7 lettore esiti node --test (prova)';        c = { node f1/parse-selftest.mjs } },
  @{ n = '1/7 verifica baseline F0';                     c = { npm run baseline } },
  @{ n = '2/7 generatore regole F2 (--check)';           c = { node f2/make-rules.mjs --check } },
  @{ n = '3/7 lint regole (baseline + F1 + F2)';         c = { npm run lint:rules; if ($LASTEXITCODE -eq 0) { node f1/lint-f1.mjs }; if ($LASTEXITCODE -eq 0) { node f2/lint-f2.mjs } } },
  @{ n = '4/7 14 test F2 su emulatore ufficiale';        c = { npx firebase emulators:exec --only database --project demo-tva-friends3 "node --test f2/f2.rules.test.mjs" } },
  @{ n = '5/7 8 test F1 sulle regole F2 (emulatore)';    c = { npx firebase emulators:exec --only database --project demo-tva-friends3 "node f2/regress-f1-on-f2.mjs" } },
  @{ n = '6/7 49 test F0 sulle regole F2 (emulatore)';   c = { npx firebase emulators:exec --only database --project demo-tva-friends3 "node f2/regress-baseline-on-f2.mjs" } }
)
$bad = $null
foreach ($s in $steps) {
  "`n===== $($s.n) ====="
  & $s.c
  if ($LASTEXITCODE -ne 0) { $bad = $s.n; break }
}
"`n=================================================="
if ($bad) { "COLLAUDO F2: NEGATIVO al passo $bad" } else { "COLLAUDO F2: POSITIVO (passi 0–6 superati; i test di regole sull'emulatore ufficiale)" }
Get-FileHash f2\database.rules.f2.json -Algorithm SHA256 | ForEach-Object { "SHA-256 regole F2: $($_.Hash.ToLower())" }
Get-FileHash database.rules.json -Algorithm SHA256 | ForEach-Object { "SHA-256 baseline:   $($_.Hash.ToLower())" }
Stop-Transcript | Out-Null
if ($bad) { exit 1 } else { exit 0 }
