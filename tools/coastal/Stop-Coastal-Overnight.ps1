$ErrorActionPreference='Stop'
$root=(Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$dir=Join-Path $root 'work/overnight'
New-Item -ItemType Directory -Force $dir | Out-Null
[DateTimeOffset]::UtcNow.ToString('o') | Set-Content -Encoding UTF8 (Join-Path $dir 'STOP')
Write-Output 'Stop requested. The supervisor releases its scoped awake request and writes its final receipt. Expo and the source queue are left running.'
