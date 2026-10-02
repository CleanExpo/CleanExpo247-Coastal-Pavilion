$logoRoot='C:\Users\Disaster Recovery 4\CleanExpo247-local-logo-preview-20261002'
$logoEvidence="$logoRoot\docs\local-logo-preview\evidence"
$logoUrl='http://127.0.0.1:8882/trade-hall/'
Set-Location -LiteralPath $logoRoot
python "$logoEvidence\check_candidate_live.py" C1
Write-Output ('C1_EXIT='+$LASTEXITCODE)
python "$logoEvidence\check_candidate_live.py" C5
Write-Output ('C5_EXIT='+$LASTEXITCODE)
node "$logoEvidence\probe_calc.cjs" $logoUrl
Write-Output ('CALC_EXIT='+$LASTEXITCODE)
node "$logoEvidence\smoke_hall.cjs" $logoUrl
Write-Output ('SMOKE_EXIT='+$LASTEXITCODE)
node "$logoEvidence\probe_booths.cjs" $logoUrl
Write-Output ('BOOTHS_EXIT='+$LASTEXITCODE)
node "$logoRoot\tools\test_startup.cjs" $logoUrl $logoEvidence
Write-Output ('STARTUP_EXIT='+$LASTEXITCODE)
& 'C:\Program Files\Git\bin\bash.exe' ./deploy.sh --check
Write-Output ('SYNTAX_EXIT='+$LASTEXITCODE)
