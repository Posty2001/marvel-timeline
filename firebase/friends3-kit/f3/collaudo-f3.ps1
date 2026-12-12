# Collaudo ufficiale F3 - PowerShell (Windows PowerShell 5.1). Esegue, in ordine e fermandosi al primo errore:
#  0) prova del lettore degli esiti  1) baseline F0 invariata  2) regole F2 invariate (SHA-256)  3) generatore F3 (--check)
#  4) lint (baseline, F1, F2, F3)  5) 17 test F3  6) 14 test F2 sulle regole F3  7) 8 test F1 sulle regole F3  8) 49 test F0 sulle regole F3  (5-8 su EMULATORE UFFICIALE)
# Uso (dalla cartella del kit, dopo `npm ci`):   powershell -ExecutionPolicy Bypass -File .\f3\collaudo-f3.ps1
# Scrive l'esito in f3\ESITO_COLLAUDO_F3.txt (da rimandare indietro). Non usa mai il simulatore. Nessuna nuova dipendenza.
$ErrorActionPreference = 'Continue'
Set-Location (Split-Path -Parent $PSScriptRoot)
$log = Join-Path $PSScriptRoot 'ESITO_COLLAUDO_F3.txt'
Start-Transcript -Path $log -Force | Out-Null
"Node: $(node -v)   npm: $(npm -v)   Java: $((java -version 2>&1 | Select-Object -First 1))   Data: $(Get-Date -Format s)"
$h2 = '5dbb09ed54ea0847aba14344b6186888af427d5a998c7a6334c48d4d448f45ab'
$h3 = '970493fb04c13a7e4d1e743ab64c1d48d0944c9407cc72c853ff15f88994af41'
$steps = @(
  @{ n = '0/8 lettore esiti node --test (prova)';        c = { node f1/parse-selftest.mjs } },
  @{ n = '1/8 verifica baseline F0';                     c = { npm run baseline } },
  @{ n = '2/8 regole F2 invariate (SHA-256)';            c = { $x = (Get-FileHash f2\database.rules.f2.json -Algorithm SHA256).Hash.ToLower(); "SHA-256 F2: $x"; if ($x -ne $h2) { Write-Host 'REGOLE F2 MODIFICATE'; cmd /c exit 1 } else { cmd /c exit 0 } } },
  @{ n = '3/8 generatore regole F3 (--check)';           c = { node f3/make-rules.mjs --check; if ($LASTEXITCODE -eq 0) { $y = (Get-FileHash f3\database.rules.f3.json -Algorithm SHA256).Hash.ToLower(); "SHA-256 F3: $y"; if ($y -ne $h3) { Write-Host 'REGOLE F3 DIVERSE DA QUELLE CONSEGNATE'; cmd /c exit 1 } else { cmd /c exit 0 } } } },
  @{ n = '4/8 lint regole (baseline + F1 + F2 + F3)';    c = { npm run lint:rules; if ($LASTEXITCODE -eq 0) { node f1/lint-f1.mjs }; if ($LASTEXITCODE -eq 0) { node f2/lint-f2.mjs }; if ($LASTEXITCODE -eq 0) { node f3/lint-f3.mjs } } },
  @{ n = '5/8 17 test F3 su emulatore ufficiale';        c = { npx firebase emulators:exec --only database --project demo-tva-friends3 "node --test f3/f3.rules.test.mjs" } },
  @{ n = '6/8 14 test F2 sulle regole F3 (emulatore)';   c = { npx firebase emulators:exec --only database --project demo-tva-friends3 "node f3/regress-f2-on-f3.mjs" } },
  @{ n = '7/8 8 test F1 sulle regole F3 (emulatore)';    c = { npx firebase emulators:exec --only database --project demo-tva-friends3 "node f3/regress-f1-on-f3.mjs" } },
  @{ n = '8/8 49 test F0 sulle regole F3 (emulatore)';   c = { npx firebase emulators:exec --only database --project demo-tva-friends3 "node f3/regress-baseline-on-f3.mjs" } }
)
$bad = $null
foreach ($s in $steps) {
  "`n===== $($s.n) ====="
  & $s.c
  if ($LASTEXITCODE -ne 0) { $bad = $s.n; break }
}
"`n=================================================="
if ($bad) { "COLLAUDO F3: NEGATIVO al passo $bad" } else { "COLLAUDO F3: POSITIVO (passi 0-8 superati; i test di regole sull'emulatore ufficiale)" }
Get-FileHash f3\database.rules.f3.json -Algorithm SHA256 | ForEach-Object { "SHA-256 regole F3: $($_.Hash.ToLower())" }
Get-FileHash f2\database.rules.f2.json -Algorithm SHA256 | ForEach-Object { "SHA-256 regole F2: $($_.Hash.ToLower())" }
Get-FileHash database.rules.json -Algorithm SHA256 | ForEach-Object { "SHA-256 baseline:   $($_.Hash.ToLower())" }
Stop-Transcript | Out-Null
if ($bad) { exit 1 } else { exit 0 }
