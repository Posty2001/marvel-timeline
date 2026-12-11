# Collaudo ufficiale F1 — PowerShell (Windows). Esegue, in ordine e fermandosi al primo errore:
#  0) prova del lettore degli esiti di node --test (senza emulatore; formato reale di Node 24)
#  1) verifica baseline F0 (hash invariati)      2) generatore regole F1 (--check)
#  3) lint regole baseline e regole F1           4) 8 nuovi test F1 sull'EMULATORE UFFICIALE
#  5) 49 test di regressione F0 sulle regole F1, sull'EMULATORE UFFICIALE
# Uso (dalla cartella del kit, dopo `npm ci`):   powershell -ExecutionPolicy Bypass -File .\f1\collaudo-f1.ps1
# Scrive l'esito in f1\ESITO_COLLAUDO_F1.txt (da rimandare indietro). Non usa mai il simulatore.
$ErrorActionPreference = 'Continue'
Set-Location (Split-Path -Parent $PSScriptRoot)
$log = Join-Path $PSScriptRoot 'ESITO_COLLAUDO_F1.txt'
Start-Transcript -Path $log -Force | Out-Null
"Node: $(node -v)   npm: $(npm -v)   Java: $((java -version 2>&1 | Select-Object -First 1))   Data: $(Get-Date -Format s)"
$steps = @(
  @{ n = '0/5 lettore esiti node --test (prova)';       c = { node f1/parse-selftest.mjs } },
  @{ n = '1/5 verifica baseline F0';                    c = { npm run baseline } },
  @{ n = '2/5 generatore regole F1 (--check)';          c = { node f1/make-rules.mjs --check } },
  @{ n = '3/5 lint regole (baseline + F1)';             c = { npm run lint:rules; if ($LASTEXITCODE -eq 0) { node f1/lint-f1.mjs } } },
  @{ n = '4/5 8 test F1 su emulatore ufficiale';        c = { npx firebase emulators:exec --only database --project demo-tva-friends3 "node --test f1/f1.rules.test.mjs" } },
  @{ n = '5/5 49 test F0 sulle regole F1 (emulatore)';  c = { npx firebase emulators:exec --only database --project demo-tva-friends3 "node f1/regress-baseline-on-f1.mjs" } }
)
$bad = $null
foreach ($s in $steps) {
  "`n===== $($s.n) ====="
  & $s.c
  if ($LASTEXITCODE -ne 0) { $bad = $s.n; break }
}
"`n=================================================="
if ($bad) { "COLLAUDO F1: NEGATIVO al passo $bad" } else { "COLLAUDO F1: POSITIVO (passi 0–5 superati; i test di regole sull'emulatore ufficiale)" }
Get-FileHash f1\database.rules.f1.json -Algorithm SHA256 | ForEach-Object { "SHA-256 regole F1: $($_.Hash.ToLower())" }
Get-FileHash database.rules.json -Algorithm SHA256 | ForEach-Object { "SHA-256 baseline:   $($_.Hash.ToLower())" }
Stop-Transcript | Out-Null
if ($bad) { exit 1 } else { exit 0 }
