export const SONGS=Object.freeze({
 welcome:{title:'Know Our Name',file:'know-our-name.mp4'},
 lounge:{title:'Smoke Black Sky',file:'smoke-black-sky.mp4'},
 party:{title:'Terms & Conditions',file:'terms-and-conditions.mp4'}
});
const gathering=new Set(['lounge','meet1','meet2','l2coffee','l2lunch']);
const presentations=new Set(['theatre','carsi','break1','break2','demo','l2demo']);

// One media element owns all music. No audio is requested before a visitor gesture.
export function createHallMusic({audio,baseURL,onChange=()=>{},storage}){
 const positions={welcome:0,lounge:0,party:0},finished=new Set();
 let enabled=false,entered=false,zone='foyer',hidden=false,presenting=false,selected=null,revision=0,error='';
 let volume=.55;
 try{const saved=JSON.parse(storage?.getItem('nrpg-hall-music-v1')||'null');if(Number.isFinite(saved?.volume))volume=Math.max(0,Math.min(1,saved.volume));}catch{}
 audio.preload='none';audio.loop=false;
 const pauseReason=()=>hidden?'Music pauses while this tab is hidden.':presenting||presentations.has(zone)?'Music pauses here for presentations. Visit the foyer or lounge to listen.':selected&&finished.has(selected)?'Song finished. Select Replay to hear it again.':!enabled?'':!audio.paused?'':'Starting music…';
 const notify=()=>onChange({pauseReason:pauseReason(),enabled,entered,zone,selected,title:selected?SONGS[selected].title:'Ash and Timber',playing:!audio.paused,volume,error});
 const save=()=>{try{storage?.setItem('nrpg-hall-music-v1',JSON.stringify({muted:!enabled,volume}))}catch{}};
 const desired=()=>!entered||!enabled||hidden||presenting||presentations.has(zone)?null:zone==='party'?'party':gathering.has(zone)?'lounge':finished.has('welcome')?null:'welcome';
 function stop(){revision++;audio.pause();if(selected&&!finished.has(selected))positions[selected]=audio.currentTime||0;}
 function sync(){
  const target=desired();
  if(!target){stop();notify();return;}
  if(selected===target&&!audio.paused){audio.volume=volume*(target==='welcome'?1:.65);notify();return;}
  if(selected!==target){
   stop();selected=target;error='';
   audio.src=new URL('media/ash-and-timber/'+SONGS[target].file,baseURL).href;
   audio.load();
  }
  if(finished.has(target)){notify();return;}
  const run=++revision;
  // Browsers permit seeking to a remembered position after metadata is available.
  if(audio.readyState>=1)audio.currentTime=positions[target];
  audio.volume=volume*(target==='welcome'?1:.65);
  const result=audio.play();
  result?.then(()=>{if(run===revision)notify();}).catch(e=>{if(run===revision){error=e?.name==='NotSupportedError'?'This browser cannot play the audio format.':'Select Play to hear the song.';notify();}});
  notify();
 }
 audio.addEventListener('loadedmetadata',()=>{if(selected)audio.currentTime=positions[selected];});
 audio.addEventListener('ended',()=>{if(selected){finished.add(selected);positions[selected]=0;}notify();});
 audio.addEventListener('error',()=>{if(selected){error=audio.error?.code===4?'This browser cannot play the audio format.':'Song unavailable. Try Play again.';notify();}});
 return {
  enter(withSound){entered=true;enabled=!!withSound;save();sync();},
  setEnabled(value){enabled=!!value;save();sync();},
  setZone(value){if(zone!==value){zone=value;sync();}},
  setPresenting(value){presenting=!!value;sync();},
  setHidden(value){hidden=!!value;sync();},
  setVolume(value){if(!Number.isFinite(value))return;volume=Math.max(0,Math.min(1,value));save();sync();},
  replay(){const target=zone==='party'?'party':gathering.has(zone)?'lounge':'welcome';finished.delete(target);positions[target]=0;if(selected===target)audio.currentTime=0;entered=true;enabled=true;error='';save();sync();},
  mutePreference(){try{return JSON.parse(storage?.getItem('nrpg-hall-music-v1')||'null')?.muted===true;}catch{return false;}},
  state(){return {pauseReason:pauseReason(),enabled,entered,zone,selected,playing:!audio.paused,volume,error};},
  destroy(){stop();}
 };
}

export function mountHallMusic({host=document.body,baseURL=document.baseURI,onEnabledChange=()=>{}}={}){
 const audio=document.createElement('audio'),box=document.createElement('section');
 box.className='hall-music';box.setAttribute('aria-label','Ash and Timber music');
 const title=document.createElement('span'),toggle=document.createElement('button'),replay=document.createElement('button'),label=document.createElement('label'),slider=document.createElement('input'),message=document.createElement('span');
 toggle.type=replay.type='button';toggle.textContent='Play music';replay.textContent='Replay';slider.type='range';slider.min='0';slider.max='1';slider.step='.05';slider.setAttribute('aria-label','Music volume');label.textContent='Volume ';label.append(slider);message.setAttribute('role','status');
 box.append(title,toggle,replay,label,message);host.append(box,audio);
 let storage;try{storage=localStorage;}catch{}
 const music=createHallMusic({audio,baseURL,storage,onChange:s=>{title.textContent=s.selected?s.title+' · Ash and Timber':s.title;toggle.textContent=s.enabled&&!s.error?'Mute music':'Play music';toggle.setAttribute('aria-pressed',String(s.enabled));slider.value=String(s.volume);message.textContent=s.error||s.pauseReason;onEnabledChange(s.enabled);}});
 toggle.onclick=()=>{const s=music.state();if(s.error)music.replay();else if(!s.entered)music.enter(true);else music.setEnabled(!s.enabled);};
 replay.onclick=()=>music.replay();slider.oninput=()=>music.setVolume(Number(slider.value));
 document.addEventListener('visibilitychange',()=>music.setHidden(document.hidden));music.setHidden(document.hidden);
 return music;
}
