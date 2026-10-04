param([ValidateRange(0,57600)][int]$DurationSeconds=0,[ValidateRange(1,60)][int]$IntervalSeconds=60,[switch]$NoFinalVerification)
$ErrorActionPreference='Stop'
$root=(Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$dir=Join-Path $root 'work/overnight'
New-Item -ItemType Directory -Force $dir | Out-Null
try{$probe=[IO.File]::Open((Join-Path $dir 'supervisor.lock'),[IO.FileMode]::OpenOrCreate,[IO.FileAccess]::ReadWrite,[IO.FileShare]::None);$probe.Dispose()}
catch{Write-Output 'Coastal overnight supervisor is already active. Read work/overnight/status.json for its receipt.';exit 0}
$arguments=@('-NoProfile','-ExecutionPolicy','Bypass','-File',('"'+(Join-Path $PSScriptRoot 'overnight-supervisor.ps1')+'"'),'-DurationSeconds',$DurationSeconds,'-IntervalSeconds',$IntervalSeconds)
if($NoFinalVerification){$arguments+='-NoFinalVerification'}
$run=Start-Process -FilePath (Join-Path $PSHOME 'powershell.exe') -ArgumentList $arguments -WorkingDirectory $root -RedirectStandardOutput (Join-Path $dir 'launcher.out.log') -RedirectStandardError (Join-Path $dir 'launcher.err.log') -PassThru
Write-Output ('Started scoped Coastal supervisor PID '+$run.Id+'. Default stop is tomorrow 07:00 Brisbane, capped at 16 hours. Receipt: work/overnight/status.json')
