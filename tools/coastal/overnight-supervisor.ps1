param([ValidateRange(0,57600)][int]$DurationSeconds=0,[ValidateRange(1,60)][int]$IntervalSeconds=60,[switch]$NoFinalVerification)
$ErrorActionPreference='Stop'
$root=(Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$stateDir=Join-Path $root 'work/overnight'
New-Item -ItemType Directory -Force $stateDir | Out-Null
try{$lock=[IO.File]::Open((Join-Path $stateDir 'supervisor.lock'),[IO.FileMode]::OpenOrCreate,[IO.FileAccess]::ReadWrite,[IO.FileShare]::None)}catch{Write-Output 'Coastal overnight supervisor is already active.';exit 0}
$stop=Join-Path $stateDir 'STOP'
Remove-Item $stop -ErrorAction SilentlyContinue
$localNow=[DateTimeOffset]::UtcNow.ToOffset([TimeSpan]::FromHours(10))
$target=$localNow.Date.AddHours(7)
if($target -le $localNow.DateTime){$target=$target.AddDays(1)}
if(!$DurationSeconds){$DurationSeconds=[Math]::Min(57600,[Math]::Max(1,[int]($target-$localNow.DateTime).TotalSeconds))}
$began=[DateTimeOffset]::UtcNow
$ends=$began.AddSeconds($DurationSeconds)
$runId=$began.ToString('yyyyMMdd-HHmmss')+'-'+$PID
$runDir=Join-Path $stateDir $runId
New-Item -ItemType Directory -Force $runDir | Out-Null
$node=(Get-Command node.exe).Source
$services=@(
 @{name='expo';entry='tools/coastal/expo-server.mjs';port=8896;address='127.0.0.1';restarts=0},
 @{name='renderQueue';entry='tools/coastal/render-queue.mjs';port=8899;address='192.168.2.38';restarts=0}
)
$record=[ordered]@{runId=$runId;supervisorPid=$PID;startedAt=$began.ToString('o');startedLocal=$localNow.ToString('o');endsAt=$ends.ToString('o');endsLocal=$ends.ToOffset([TimeSpan]::FromHours(10)).ToString('o');durationSeconds=$DurationSeconds;status='starting';scope='Private PC Expo and source-based render queue only; no spending or publication';checks=0;services=@();verification=@{status='pending'};events=@()}
function Save-State($name='status.json'){
 $dest=Join-Path $stateDir $name
 $tmp=$dest+'.'+$PID+'.tmp'
 [IO.File]::WriteAllText($tmp,($record | ConvertTo-Json -Depth 12),(New-Object Text.UTF8Encoding($false)))
 Move-Item -Force $tmp $dest
}
function Event($message){$row=@{at=[DateTimeOffset]::UtcNow.ToString('o');message=$message};$record.events+=,$row;[IO.File]::AppendAllText((Join-Path $runDir 'events.jsonl'),(($row|ConvertTo-Json -Compress)+[Environment]::NewLine),(New-Object Text.UTF8Encoding($false)))}
function Owns($process,$service){
 if(!$process -or $process.ExecutablePath -ne $node){return $false}
 $cmd=$process.CommandLine.Trim()
 $prefix='"'+$node+'" '
 if(!$cmd.StartsWith($prefix,[StringComparison]::OrdinalIgnoreCase)){return $false}
 $arg=$cmd.Substring($prefix.Length).Trim().Trim('"').Replace('\','/')
 $full=(Join-Path $root $service.entry).Replace('\','/')
 return ($arg -ieq $full) -or (($arg -ieq $service.entry) -and ($process.ProcessId -in @(55488,48756)))
}
function Check-Service($service){
 $listeners=@(Get-NetTCPConnection -State Listen -LocalPort $service.port -ErrorAction SilentlyContinue | Where-Object {$_.LocalAddress -eq $service.address})
 $all=@(Get-CimInstance Win32_Process -Filter "Name='node.exe'")
 $owned=@($all | Where-Object {Owns $_ $service})
 $pidSeen=$null
 $healthy=$false
 if($listeners.Count){
  $pidSeen=$listeners[0].OwningProcess
  $process=$all | Where-Object {$_.ProcessId -eq $pidSeen} | Select-Object -First 1
  if(!(Owns $process $service)){return @{name=$service.name;status='unowned-listener-untouched';pid=$pidSeen;restarts=$service.restarts;entry=$service.entry}}
  $healthy=$true
 }elseif(!$owned.Count -and $service.restarts -lt 2){
  $service.restarts++
  $p=Start-Process -FilePath $node -ArgumentList ('"'+(Join-Path $root $service.entry)+'"') -WorkingDirectory $root -RedirectStandardOutput (Join-Path $runDir ($service.name+'-'+$service.restarts+'.out.log')) -RedirectStandardError (Join-Path $runDir ($service.name+'-'+$service.restarts+'.err.log')) -PassThru
  Event ($service.name+' restarted missing owned service; PID '+$p.Id)
  $pidSeen=$p.Id
  return @{name=$service.name;status='started-awaiting-health';pid=$pidSeen;restarts=$service.restarts;entry=$service.entry}
 }else{return @{name=$service.name;status= $(if($owned.Count){'owned-process-not-listening-untouched'}else{'restart-limit-reached'});pid=$null;restarts=$service.restarts;entry=$service.entry}}
 $result=@{name=$service.name;status='healthy';pid=$pidSeen;entry=$service.entry;executable=$node;restarts=$service.restarts}
 if($service.name -eq 'expo'){
  try{
   $floor=Invoke-RestMethod 'http://127.0.0.1:8896/api/visual-status' -TimeoutSec 8
   $catalogue=Invoke-RestMethod 'http://127.0.0.1:8896/api/catalogue' -TimeoutSec 8
   $result.floorBakeCurrent=($floor.floorBake.current -eq $true)
   $result.catalogueReadable=($null -ne $catalogue)
   if(!$result.floorBakeCurrent){$result.status='healthy-bake-needs-review'}
  }catch{$result.status='owned-http-health-failed-untouched'}
 }else{
  try{$job=Get-Content (Join-Path $root 'work/render-queue/latest-job.json') -Raw | ConvertFrom-Json;$result.jobId=$job.id;$result.sourceHash=$job.inputSha256;$result.processorHash=$job.processorSha256}catch{$result.status='queue-listening-no-job-yet'}
 }
 return $result
}
function Fingerprint{
 $files=@('coastal-expo.html')+@(Get-ChildItem (Join-Path $root 'tools/coastal') -File | Where-Object {$_.Extension -in '.mjs','.css','.cjs','.py'} | ForEach-Object {'tools/coastal/'+$_.Name})+@(Get-ChildItem (Join-Path $root 'models/coastal') -File | ForEach-Object {'models/coastal/'+$_.Name})
 $files+=@((Get-Content (Join-Path $root 'docs/coastal-assets/expo-verification.json') -Raw|ConvertFrom-Json).artifactHashes.PSObject.Properties.Name)
 $proof=[ordered]@{}
 foreach($file in ($files|Sort-Object -Unique)){$proof[$file]=(Get-FileHash (Join-Path $root $file) -Algorithm SHA256).Hash.ToLower()}
 return $proof
}
function Busy{
 if(Test-Path (Join-Path $stateDir 'BROWSER-BUSY')){return $true}
 $processes=@(Get-CimInstance Win32_Process | Where-Object {$_.Name -in 'node.exe','blender.exe','python.exe'})
 return [bool]($processes | Where-Object {$_.CommandLine -match 'verify-expo\.cjs|capture-[\w-]+\.cjs|render-study\.py|bake-world-floor\.py|build_pavilion\.py|complete_pavilion\.py|polish_pavilion\.py'})
}
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class CoastalAwake {
 [DllImport("kernel32.dll", SetLastError=true)]
 public static extern uint SetThreadExecutionState(uint flags);
}
'@
try{
 if([CoastalAwake]::SetThreadExecutionState([uint32]2147483649) -eq 0){throw 'Scoped awake request failed'}
 $record.status='running'
 Event 'Scoped system awake request active; display policy unchanged.'
 Save-State
 $previous=$null;$stableChecks=0
 while([DateTimeOffset]::UtcNow -lt $ends -and !(Test-Path $stop)){
  $cycleBegan=[DateTimeOffset]::UtcNow
  $record.services=@($services | ForEach-Object {Check-Service $_})
  $record.checks++
  $record.lastCheck=[DateTimeOffset]::UtcNow.ToString('o')
  $record.pcRenderOrCaptureBusy=Busy
  $meta=@(Get-ChildItem (Join-Path $root 'models/coastal'),(Join-Path $root 'tools/coastal') -File | ForEach-Object {$_.FullName+':'+$_.Length+':'+$_.LastWriteTimeUtc.Ticks}) -join '|'
  $extra=@(Get-Item (Join-Path $root 'coastal-expo.html'))+@(Get-ChildItem (Join-Path $root 'docs/coastal-assets') -Filter '*provenance.json' -File)
  $meta+='|'+(($extra|ForEach-Object {$_.FullName+':'+$_.Length+':'+$_.LastWriteTimeUtc.Ticks}) -join '|')
  if($meta -eq $previous){$stableChecks++}else{$stableChecks=0;$previous=$meta}
  $record.stableChecks=$stableChecks
  Save-State
  $wake=$cycleBegan.AddSeconds($IntervalSeconds)
  while([DateTimeOffset]::UtcNow -lt $wake -and [DateTimeOffset]::UtcNow -lt $ends -and !(Test-Path $stop)){Start-Sleep -Milliseconds 250}
 }
 if(Test-Path $stop){$record.status='stopped';$record.verification=@{status='skipped-stop-request'}}
 elseif($NoFinalVerification){$record.status='completed-test';$record.verification=@{status='skipped-bounded-test'}}
 elseif($stableChecks -lt 1 -or (Busy)){$record.status='completed-review-needed';$record.verification=@{status='skipped-PC-busy-or-source-unstable'}}
 else{
  $record.status='verifying'
  $browserLease=[IO.File]::Open((Join-Path $stateDir 'BROWSER-BUSY'),[IO.FileMode]::CreateNew,[IO.FileAccess]::ReadWrite,[IO.FileShare]::None)
  $before=Fingerprint
  [IO.File]::WriteAllText((Join-Path $runDir 'source-before.json'),($before|ConvertTo-Json -Depth 4),(New-Object Text.UTF8Encoding($false)))
  Save-State
  $verify=Start-Process -FilePath $node -ArgumentList ('"'+(Join-Path $root 'tools/coastal/verify-expo.cjs')+'"') -WorkingDirectory $root -RedirectStandardOutput (Join-Path $runDir 'verification.out.log') -RedirectStandardError (Join-Path $runDir 'verification.err.log') -PassThru
  $limit=[DateTimeOffset]::UtcNow.AddSeconds(240)
  while(!$verify.HasExited -and [DateTimeOffset]::UtcNow -lt $limit -and !(Test-Path $stop)){Start-Sleep -Milliseconds 500;$verify.Refresh()}
  if(!$verify.HasExited){
   $fresh=Get-CimInstance Win32_Process -Filter ('ProcessId='+$verify.Id)
   if((Owns $fresh @{entry='tools/coastal/verify-expo.cjs'}) -and !$verify.HasExited){& (Join-Path $env:SystemRoot 'System32/taskkill.exe') /PID $verify.Id /T /F 2>&1|Out-Null;[void]$verify.WaitForExit(10000)}
   $record.verification=@{status='aborted-owned-verifier-timeout-or-stop';pid=$verify.Id;ownedTreeExited=$verify.HasExited}
  }
  else{
   $verify.WaitForExit()
   $after=Fingerprint
   [IO.File]::WriteAllText((Join-Path $runDir 'source-after.json'),($after|ConvertTo-Json -Depth 4),(New-Object Text.UTF8Encoding($false)))
   $unchanged=($before|ConvertTo-Json -Compress) -ceq ($after|ConvertTo-Json -Compress)
   $record.verification=@{status=$(if($verify.ExitCode -eq 0 -and $unchanged){'passed-exact-sources'}else{'failed-or-source-changed'});exitCode=$verify.ExitCode;pid=$verify.Id;sourceUnchanged=$unchanged}
   if($verify.ExitCode -eq 0 -and $unchanged){Copy-Item (Join-Path $root 'docs/coastal-assets/expo-verification.json') (Join-Path $runDir 'expo-verification.json')}
  }
  $record.status=$(if($record.verification.status -eq 'passed-exact-sources'){'completed'}else{'completed-review-needed'})
 }
}catch{$record.status='error';Event ('Supervisor failure: '+$_.Exception.GetType().Name)}
finally{
 [void][CoastalAwake]::SetThreadExecutionState([uint32]2147483648)
 if($browserLease){$browserLease.Dispose();Remove-Item (Join-Path $stateDir 'BROWSER-BUSY') -ErrorAction SilentlyContinue}
 $record.finishedAt=[DateTimeOffset]::UtcNow.ToString('o')
 $record.finishedLocal=[DateTimeOffset]::UtcNow.ToOffset([TimeSpan]::FromHours(10)).ToString('o')
 $record.scopedAwakeReleased=$true
 Save-State
 Save-State 'morning-report.json'
 [IO.File]::WriteAllText((Join-Path $runDir 'final-report.json'),($record|ConvertTo-Json -Depth 12),(New-Object Text.UTF8Encoding($false)))
 $lock.Dispose()
 Write-Output ($record|ConvertTo-Json -Depth 12)
}

