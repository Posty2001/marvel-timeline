# Collaudo ufficiale FC (R-001, epoche del canale) - PowerShell (Windows PowerShell 5.1). Patch c2.4. Esegue, in ordine e fermandosi al primo errore:
#  0) lettore esiti  0b) file del kit, copie locali e MANIFEST_FC.json (SHA-256)  1) baseline F0 invariata  2) regole F2 e F3 invariate (SHA-256)  3) generatore fc (--check)  4) lint (baseline, fc, sospensione)
#  5) 26 test fc (registro epoche FC-A01, prove FC-12/12b con conferme osservabili)   5b) 4 CONTROLLI della prova (fc.control.test.mjs, processo separato): FC-12c OSSERVAZIONE sulle regole F3,
#     FC-12d controllo POSITIVO indipendente (regole volutamente divulganti), FC-12e controllo negativo del rilevatore, FC-12f canarino di isolamento
#  6) regressione F0 (49)  7) regressione F1 (8)  8) regressione F2 (14)  9) regressione F3 (17)   (5-9 su EMULATORE UFFICIALE)
# c2.2: ogni passo con l'emulatore ha un TIMEOUT (kill dell'intero albero di processi, java compreso) e c'e' un timeout complessivo; l'output integrale finisce SEMPRE nel report, anche se il passo e' interrotto.
#  I test node girano con --test-timeout (per test) e --test-force-exit (nessun socket/ascoltatore aperto puo' tenere vivo il processo).
# PATCH AUTONOMA: si copia la cartella fc\ dentro il kit gia' installato (friends3-kit-f11). NON serve `npm ci`, non tocca lockfile, baseline, package.json, regole F0-F3 ne' regole fc.
# Uso (dalla cartella del kit):   powershell -ExecutionPolicy Bypass -File .\fc\collaudo-fc.ps1
# Scrive l'esito in fc\ESITO_COLLAUDO_FC.txt (da rimandare indietro). Non usa mai il simulatore. Nessuna nuova dipendenza.
# IMPORTANTE: FC-12 non e' una prova di chiusura di R-001 da sola. Un esito POSITIVO di questo script NON chiude R-001 (serve la prova sul client reale con due account).
$ErrorActionPreference = 'Continue'
Set-Location (Split-Path -Parent $PSScriptRoot)
$log = Join-Path $PSScriptRoot 'ESITO_COLLAUDO_FC.txt'
Start-Transcript -Path $log -Force | Out-Null
"Node: $(node -v)   npm: $(npm -v)   Java: $((java -version 2>&1 | Select-Object -First 1))   Data: $(Get-Date -Format s)"
$h2 = '5dbb09ed54ea0847aba14344b6186888af427d5a998c7a6334c48d4d448f45ab'
$h3 = '970493fb04c13a7e4d1e743ab64c1d48d0944c9407cc72c853ff15f88994af41'
$GLOBAL_SEC = 2700            # timeout complessivo: 45 minuti
$t0 = Get-Date
$script:LAST = 0
$script:LASTLOG = $null
# Esegue una riga di comando in un file .cmd (niente problemi di virgolette), ne mostra l'output man mano e lo riporta INTEGRALE a fine passo; allo scadere termina l'albero dei processi.
function Invoke-Timed([string]$cmdline, [int]$sec) {
  $rest = [int]($GLOBAL_SEC - ((Get-Date) - $t0).TotalSeconds)
  if ($rest -le 0) { Write-Host "TIMEOUT COMPLESSIVO ($GLOBAL_SEC s) gia' superato: passo non eseguito"; $script:LAST = 124; return }
  if ($sec -gt $rest) { $sec = $rest }
  $id = [guid]::NewGuid().ToString('N')
  $bat = Join-Path $PSScriptRoot ("_step_$id.cmd"); $o = Join-Path $PSScriptRoot ("_step_$id.log")
  $cf = Join-Path $PSScriptRoot ("_step_$id.code")
  # c2.4: `echo 0> file` e' interpretato da cmd come redirezione dell'handle 0 (il file resta vuoto): il codice va in una variabile e la redirezione precede `echo`. c2.3: il codice di uscita reale viene scritto su file dal .cmd (ExitCode di Start-Process -PassThru puo' risultare $null in PowerShell 5.1 e farebbe dichiarare NEGATIVO un passo riuscito)
  $body = "@echo off`r`ncall $cmdline > `"$o`" 2>&1`r`nset RC=%ERRORLEVEL%`r`n>`"$cf`" echo %RC%`r`nexit /b %RC%`r`n"
  [System.IO.File]::WriteAllText($bat, $body, (New-Object System.Text.ASCIIEncoding))
  $p = Start-Process -FilePath $bat -PassThru -NoNewWindow -WorkingDirectory (Get-Location).Path
  $seen = 0; $ts = Get-Date; $timeout = $false
  while (-not $p.HasExited) {
    Start-Sleep -Seconds 2
    if (Test-Path $o) { $l = @(Get-Content $o -ErrorAction SilentlyContinue); if ($l.Count -gt $seen) { $l[$seen..($l.Count - 1)] | ForEach-Object { Write-Host $_ }; $seen = $l.Count } }
    if (((Get-Date) - $ts).TotalSeconds -gt $sec) { $timeout = $true; break }
  }
  if ($timeout) { & taskkill /PID $p.Id /T /F 2>&1 | Out-Null; Start-Sleep -Seconds 2 }
  if (Test-Path $o) { $l = @(Get-Content $o -ErrorAction SilentlyContinue); if ($l.Count -gt $seen) { $l[$seen..($l.Count - 1)] | ForEach-Object { Write-Host $_ } } }
  if ($timeout) { Write-Host "INTERROTTO: timeout di $sec s superato; albero dei processi terminato (taskkill /T /F). Output sopra = parziale ma integrale fino all'interruzione."; $script:LAST = 124 }
  else {
    $p.WaitForExit()
    $script:LAST = 1
    if (Test-Path $cf) { $raw = (Get-Content $cf -ErrorAction SilentlyContinue | Select-Object -First 1); if ($raw -match '^\s*(\d+)\s*$') { $script:LAST = [int]$Matches[1] } }
    elseif ($null -ne $p.ExitCode) { $script:LAST = [int]$p.ExitCode }
  }
  $script:LASTLOG = Join-Path $PSScriptRoot '_ultimo_passo.log'
  if (Test-Path $o) { Copy-Item $o $script:LASTLOG -Force }
  Remove-Item $bat, $o, $cf -Force -ErrorAction SilentlyContinue
}
$em = 'npx firebase emulators:exec --only database --project demo-tva-friends3'
$steps = @(
  @{ n = '0/10 lettore esiti node --test (prova)';       c = { node f1/parse-selftest.mjs; if ($LASTEXITCODE -eq 0) { node fc/verdict-selftest.mjs } } },
  @{ n = '0b/10 file del kit e copie locali (SHA-256)';   c = { $need = @('tests\\backend.mjs','tests\\pairs.rules.test.mjs','tests\\rules-lint.mjs','database.rules.json','f1\\parse-node-test.mjs','f1\\f1.rules.test.mjs','f2\\f2.rules.test.mjs','f2\\database.rules.f2.json','f3\\f3.rules.test.mjs','f3\\database.rules.f3.json'); $m = @($need | Where-Object { -not (Test-Path $_) }); if ($m.Count -gt 0) { "File del kit mancanti: $($m -join ', ')"; exit 1 }; node fc/sync-lib.mjs --check; if ($LASTEXITCODE -eq 0) { node fc/manifest-fc.mjs --check } } },
  @{ n = '1/10 verifica baseline F0';                    c = { npm run baseline } },
  @{ n = '2/10 regole F2 e F3 invariate (SHA-256)';      c = { $x = (Get-FileHash f2\database.rules.f2.json -Algorithm SHA256).Hash.ToLower(); $y = (Get-FileHash f3\database.rules.f3.json -Algorithm SHA256).Hash.ToLower(); "SHA-256 F2: $x"; "SHA-256 F3: $y"; if ($x -ne $h2 -or $y -ne $h3) { Write-Host 'REGOLE F2/F3 MODIFICATE: collaudo interrotto'; exit 1 } } },
  @{ n = '3/10 generatore regole fc (--check)';          c = { node fc/make-rules.mjs --check } },
  @{ n = '4/10 lint regole (baseline + fc + sospensione)'; c = { npm run lint:rules; if ($LASTEXITCODE -eq 0) { node fc/lint-fc.mjs } } },
  @{ n = '5/10 26 test fc su emulatore ufficiale';          t = "$em `"node --test --test-reporter=tap --test-timeout=120000 --test-force-exit fc/fc.rules.test.mjs`""; s = 600; v = 26 },
  @{ n = '5b/10 4 controlli della prova (FC-12c..12f)';      t = "$em `"node --test --test-reporter=tap --test-timeout=120000 --test-force-exit fc/fc.control.test.mjs`""; s = 300; v = 4 },
  @{ n = '6/10 49 test F0 sulle regole fc (emulatore)';      t = "$em `"node fc/regress-on-fc.mjs f0`""; s = 1000 },
  @{ n = '7/10 8 test F1 sulle regole fc (emulatore)';       t = "$em `"node fc/regress-on-fc.mjs f1`""; s = 1000 },
  @{ n = '8/10 14 test F2 sulle regole fc (emulatore)';      t = "$em `"node fc/regress-on-fc.mjs f2`""; s = 1000 },
  @{ n = '9/10 17 test F3 sulle regole fc (emulatore)';      t = "$em `"node fc/regress-on-fc.mjs f3`""; s = 1000 }
)
$bad = $null
foreach ($s in $steps) {
  "`n===== $($s.n) ====="
  if ($s.t) {
    Invoke-Timed $s.t $s.s; $code = $script:LAST
    if ($s.v -and $code -ne 124) {
      # c2.3: verdetto SOLO da riepilogo TAP + conteggio atteso + exit code reale (riga ASCII), letto da file in Node: nessuna dipendenza dalla codifica di PowerShell
      node fc/verdict.mjs $script:LASTLOG --attesi $s.v --exit $code
      if ($LASTEXITCODE -ne 0) { $code = 1 } else { $code = 0 }
    }
  } else { & $s.c; $code = $LASTEXITCODE }
  if ($code -ne 0) { $bad = $s.n; break }
}
"`n=================================================="
$obsf = Join-Path $PSScriptRoot 'OSSERVAZIONE_FC12C.json'
if (Test-Path $obsf) { "OSSERVAZIONE FC-12c (comportamento effettivamente osservato sulle regole F3):"; Get-Content $obsf }
if ($bad) { "COLLAUDO FC: NEGATIVO al passo $bad" } else { "COLLAUDO FC: passi 0-9 superati sull'emulatore ufficiale. R-001 NON e' chiusa da questo esito: FC-12c e' solo un'osservazione e serve la prova sul client reale con due account." }
Get-FileHash fc\database.rules.fc.json -Algorithm SHA256 | ForEach-Object { "SHA-256 regole fc:        $($_.Hash.ToLower())" }
Get-FileHash fc\database.rules.suspend.json -Algorithm SHA256 | ForEach-Object { "SHA-256 regole sospensione: $($_.Hash.ToLower())" }
Get-FileHash f3\database.rules.f3.json -Algorithm SHA256 | ForEach-Object { "SHA-256 regole F3:        $($_.Hash.ToLower())" }
Stop-Transcript | Out-Null
if ($bad) { exit 1 } else { exit 0 }
