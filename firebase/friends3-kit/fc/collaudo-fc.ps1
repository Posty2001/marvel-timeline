# Collaudo ufficiale FC (R-001, epoche del canale) - PowerShell (Windows PowerShell 5.1). Esegue, in ordine e fermandosi al primo errore:
#  0) lettore esiti  0b) file del kit, copie locali e MANIFEST_FC.json (SHA-256)  1) baseline F0 invariata  2) regole F2 e F3 invariate (SHA-256)  3) generatore fc (--check)  4) lint (baseline, fc, sospensione)
#  (4 include la FORMA ricorsiva delle regole: .indexOn, tipi, wildcard, con autotest; patch c2.1 dopo l'errore 'Invalid indexOn expression' dell'emulatore ufficiale)
#  5) 27 test fc (FC-A01 registro epoche + FC-A02 prove con conferme osservabili)  6) regressione F0 (49)  7) regressione F1 (8)  8) regressione F2 (14)  9) regressione F3 (17)   (5-9 su EMULATORE UFFICIALE)
# PATCH AUTONOMA: si copia la cartella fc\ dentro il kit gia' installato (friends3-kit-f11, che contiene gia' le patch F1.2/F2/F3B). NON serve `npm ci`, non tocca lockfile, baseline, package.json, regole F0-F3.
#  Sorgenti necessarie ai test = copie locali fc\lib\*.cjs (verificate con SHA-256 al passo 0b); il repository NON serve.
# Uso (dalla cartella del kit):   powershell -ExecutionPolicy Bypass -File .\fc\collaudo-fc.ps1
# Scrive l'esito in fc\ESITO_COLLAUDO_FC.txt (da rimandare indietro). Non usa mai il simulatore. Nessuna nuova dipendenza, nessun aggiornamento del lockfile.
# La PROVA DECISIVA e' FC-12: un ascoltatore tenuto agganciato sul VECCHIO canale non deve ricevere NESSUN evento dai contenuti pubblicati nelle nuove epoche
# (revoca e riattivazione); con le regole F3 lo stesso scenario si' (controllo negativo). Una scrittura rifiutata NON basta come prova.
$ErrorActionPreference = 'Continue'
Set-Location (Split-Path -Parent $PSScriptRoot)
$log = Join-Path $PSScriptRoot 'ESITO_COLLAUDO_FC.txt'
Start-Transcript -Path $log -Force | Out-Null
"Node: $(node -v)   npm: $(npm -v)   Java: $((java -version 2>&1 | Select-Object -First 1))   Data: $(Get-Date -Format s)"
$h2 = '5dbb09ed54ea0847aba14344b6186888af427d5a998c7a6334c48d4d448f45ab'
$h3 = '970493fb04c13a7e4d1e743ab64c1d48d0944c9407cc72c853ff15f88994af41'
$em = 'npx firebase emulators:exec --only database --project demo-tva-friends3'
$steps = @(
  @{ n = '0/9 lettore esiti node --test (prova)';       c = { node f1/parse-selftest.mjs } },
  @{ n = '0b/9 file del kit e copie locali (SHA-256)';   c = { $need = @('tests\\backend.mjs','tests\\pairs.rules.test.mjs','tests\\rules-lint.mjs','database.rules.json','f1\\parse-node-test.mjs','f1\\f1.rules.test.mjs','f2\\f2.rules.test.mjs','f2\\database.rules.f2.json','f3\\f3.rules.test.mjs','f3\\database.rules.f3.json'); $m = @($need | Where-Object { -not (Test-Path $_) }); if ($m.Count -gt 0) { "File del kit mancanti: $($m -join ', ')"; exit 1 }; node fc/sync-lib.mjs --check; if ($LASTEXITCODE -eq 0) { node fc/manifest-fc.mjs --check } } },
  @{ n = '1/9 verifica baseline F0';                    c = { npm run baseline } },
  @{ n = '2/9 regole F2 e F3 invariate (SHA-256)';      c = { $x = (Get-FileHash f2\database.rules.f2.json -Algorithm SHA256).Hash.ToLower(); $y = (Get-FileHash f3\database.rules.f3.json -Algorithm SHA256).Hash.ToLower(); "SHA-256 F2: $x"; "SHA-256 F3: $y"; if ($x -ne $h2 -or $y -ne $h3) { Write-Host 'REGOLE F2/F3 MODIFICATE: collaudo interrotto'; exit 1 } } },
  @{ n = '3/9 generatore regole fc (--check)';          c = { node fc/make-rules.mjs --check } },
  @{ n = '4/9 lint regole (baseline + fc + sospensione)'; c = { npm run lint:rules; if ($LASTEXITCODE -eq 0) { node fc/lint-fc.mjs } } },
  @{ n = '5/9 27 test fc su emulatore ufficiale';       c = { npx firebase emulators:exec --only database --project demo-tva-friends3 "node --test fc/fc.rules.test.mjs" } },
  @{ n = '6/9 49 test F0 sulle regole fc (emulatore)';  c = { npx firebase emulators:exec --only database --project demo-tva-friends3 "node fc/regress-on-fc.mjs f0" } },
  @{ n = '7/9 8 test F1 sulle regole fc (emulatore)';   c = { npx firebase emulators:exec --only database --project demo-tva-friends3 "node fc/regress-on-fc.mjs f1" } },
  @{ n = '8/9 14 test F2 sulle regole fc (emulatore)';  c = { npx firebase emulators:exec --only database --project demo-tva-friends3 "node fc/regress-on-fc.mjs f2" } },
  @{ n = '9/9 17 test F3 sulle regole fc (emulatore)';  c = { npx firebase emulators:exec --only database --project demo-tva-friends3 "node fc/regress-on-fc.mjs f3" } }
)
$bad = $null
foreach ($s in $steps) {
  "`n===== $($s.n) ====="
  & $s.c
  if ($LASTEXITCODE -ne 0) { $bad = $s.n; break }
}
"`n=================================================="
if ($bad) { "COLLAUDO FC: NEGATIVO al passo $bad" } else { "COLLAUDO FC: POSITIVO (passi 0-9 superati; i test di regole sull'emulatore ufficiale)" }
Get-FileHash fc\database.rules.fc.json -Algorithm SHA256 | ForEach-Object { "SHA-256 regole fc:        $($_.Hash.ToLower())" }
Get-FileHash fc\database.rules.suspend.json -Algorithm SHA256 | ForEach-Object { "SHA-256 regole sospensione: $($_.Hash.ToLower())" }
Get-FileHash f3\database.rules.f3.json -Algorithm SHA256 | ForEach-Object { "SHA-256 regole F3:        $($_.Hash.ToLower())" }
Stop-Transcript | Out-Null
if ($bad) { exit 1 } else { exit 0 }
