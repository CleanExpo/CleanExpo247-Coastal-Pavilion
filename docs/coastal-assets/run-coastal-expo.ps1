$ErrorActionPreference = 'Stop'
$coastalRoot = Resolve-Path (Join-Path $PSScriptRoot '../..')
Set-Location $coastalRoot
node tools/coastal/expo-server.mjs
