import json,hashlib,time,subprocess,urllib.request,os,signal,fcntl
from pathlib import Path
root=Path(__file__).resolve().parents[2];cfg=json.loads((root/'work/render-queue-config.json').read_text())
queue=root/'work/render-queue';queue.mkdir(parents=True,exist_ok=True)
statusfile=root/'docs/render-worker-status.json';script=root/'tools/coastal/render-study.py'
blender=root/'work/Blender.app/Contents/MacOS/Blender';download_errors={}
state={'status':'starting','scope':'Private local offline worker; zero cloud spending; manual promotion only'}
lock=queue/'worker.pid'
lockfile=lock.open('a+')
try:fcntl.flock(lockfile,fcntl.LOCK_EX|fcntl.LOCK_NB)
except BlockingIOError:raise RuntimeError('Worker already running')
lockfile.seek(0);lockfile.truncate();lockfile.write(str(os.getpid()));lockfile.flush()
proc=None
def stop_child():
 global proc
 if proc and proc.poll() is None:
  os.killpg(proc.pid,signal.SIGTERM)
  try:proc.wait(timeout=15)
  except subprocess.TimeoutExpired:os.killpg(proc.pid,signal.SIGKILL);proc.wait(timeout=15)
def shutdown(signum,frame):
 stop_child();raise SystemExit(0)
signal.signal(signal.SIGTERM,shutdown);signal.signal(signal.SIGINT,shutdown)
render_env={**os.environ,'BLENDER_USER_RESOURCES':str(root/'work/production-tools/blender-user-resources'),'BLENDER_USER_CONFIG':str(root/'work/production-tools/blender-config'),'BLENDER_USER_SCRIPTS':str(root/'work/production-tools/blender-scripts'),'BLENDER_USER_DATAFILES':str(root/'work/production-tools/blender-data'),'BLENDER_USER_EXTENSIONS':str(root/'work/production-tools/blender-extensions'),'DISABLE_TELEMETRY':'true','BLENDERMCP_NO_UPDATE_CHECK':'1'}
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def status(**changes):
 if changes.get('status')!='error':state.pop('error',None)
 if changes.get('status') in ['idle-current','completed','error']:state.pop('renderPid',None);state.pop('elapsedSeconds',None)
 if changes.get('status') in ['downloading','rendering']:state.pop('output',None)
 state.update(changes,heartbeat=time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()));temp=statusfile.with_suffix('.tmp');temp.write_text(json.dumps(state,indent=2));temp.replace(statusfile)
def completed(folder,job):
 try:
  r=json.loads((folder/'receipt.json').read_text())
  return set(r.get('files',{}))=={'arrival.png','supplier.png','theatre.png','lounge.png','coastal-floor-indirect.exr','bake-review.blend'} and r['status']=='completed' and r['inputSha256']==job['inputSha256'] and r['processorSha256']==job['processorSha256'] and all(sha(folder/n)==h for n,h in r['files'].items())
 except (OSError,ValueError,KeyError):return False
last=None;failed=set()
try:
 while True:
  try:
   with urllib.request.urlopen(cfg['url']+'/job',timeout=10) as response:job=json.load(response)['job']
   if not job:status(status='waiting-for-input');time.sleep(15);continue
   if sha(script)!=job['processorSha256']:raise RuntimeError('Processor hashes differ; synchronize reviewed script before rendering')
   folder=queue/'jobs'/job['id'];folder.mkdir(parents=True,exist_ok=True)
   prior=root/'work/render-studies/pilot-20261003'
   if completed(prior,job):status(status='idle-current',jobId=job['id'],output=str(prior));time.sleep(15);continue
   if completed(folder,job):status(status='idle-current',jobId=job['id'],output=str(folder));time.sleep(15);continue
   if job['id'] in failed or (folder/'failure.json').exists():status(status='failed-awaiting-review',jobId=job['id']);time.sleep(15);continue
   source=folder/'input.blend';status(status='downloading',jobId=job['id'])
   if not source.exists() or sha(source)!=job['inputSha256']:
    partial=folder/'input.partial'
    with urllib.request.urlopen(cfg['url']+'/input/'+job['id'],timeout=30) as response,partial.open('wb') as output:
     count=0
     while chunk:=response.read(1024*1024):
      count+=len(chunk)
      if count>128*1024*1024:raise RuntimeError('Input exceeds 128 MiB cap')
      output.write(chunk)
    if sha(partial)!=job['inputSha256']:raise RuntimeError('Downloaded snapshot hash differs')
    partial.replace(source)
   processor=folder/'processor.py';processor.write_bytes(script.read_bytes())
   if sha(processor)!=job['processorSha256']:raise RuntimeError('Processor changed while snapshotting')
   with (folder/'render.log').open('w') as log:
    proc=subprocess.Popen([str(blender),'-b','--disable-autoexec','--python-exit-code','1','--python',str(processor),'--',str(source),str(folder)],stdout=log,stderr=subprocess.STDOUT,cwd=root,env=render_env,start_new_session=True)
    began=time.monotonic()
    while proc.poll() is None:
     status(status='rendering',jobId=job['id'],renderPid=proc.pid,elapsedSeconds=round(time.monotonic()-began))
     if time.monotonic()-began>2700:
      stop_child();failed.add(job['id']);(folder/'failure.json').write_text(json.dumps({'error':'45 minute render limit reached'}));raise RuntimeError('45 minute render limit reached')
     time.sleep(5)
    if proc.returncode or not completed(folder,job):
     failed.add(job['id']);(folder/'failure.json').write_text(json.dumps({'error':'Render failed','returncode':proc.returncode}));raise RuntimeError('Render failed; inspect job log')
   status(status='completed',jobId=job['id'],output=str(folder))
  except Exception as error:
   if state.get('status')=='downloading' and job:
    download_errors[job['id']]=download_errors.get(job['id'],0)+1
    if download_errors[job['id']]>=3:(folder/'failure.json').write_text(json.dumps({'error':str(error),'downloadAttempts':3}))
   status(status='error',error=str(error))
  time.sleep(15)
finally:
 stop_child();fcntl.flock(lockfile,fcntl.LOCK_UN);lockfile.close()

