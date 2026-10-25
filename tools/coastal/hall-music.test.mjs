import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {createHallMusic} from './hall-music.mjs';
function fixture(){
 const handlers={};
 const audio={paused:true,currentTime:0,readyState:1,src:'',playCalls:0,load(){},pause(){this.paused=true;},play(){this.paused=false;this.playCalls++;return Promise.resolve();},addEventListener(name,fn){handlers[name]=fn;}};
 const saved=new Map(),storage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};
 return {audio,handlers,saved,music:createHallMusic({audio,storage,baseURL:'https://nrpg.business/hall/view/'})};
}
test('no load or playback until explicit sound gesture; quiet arrival remains quiet',()=>{
 const {music,audio}=fixture();music.setZone('lounge');assert.equal(audio.src,'');assert.equal(audio.playCalls,0);music.enter(false);assert.equal(audio.playCalls,0);
 music.setEnabled(true);assert.equal(audio.src,'https://nrpg.business/hall/view/media/ash-and-timber/smoke-black-sky.mp4');assert.equal(audio.paused,false);
});
test('welcome, gathering areas and spoken rooms share one music element without repeat',()=>{
 const {music,audio,handlers}=fixture();music.enter(true);assert.match(audio.src,/know-our-name/);music.setZone('l2coffee');assert.match(audio.src,/smoke-black-sky/);
 music.setZone('theatre');assert.equal(audio.paused,true);music.setZone('foyer');assert.match(audio.src,/know-our-name/);
 audio.paused=true;handlers.ended();const count=audio.playCalls;music.setZone('blvd');assert.equal(audio.playCalls,count);music.replay();assert.equal(audio.playCalls,count+1);
});
test('mute, hidden page and spoken video pause and preserve position',()=>{
 const {music,audio}=fixture();music.enter(true);audio.currentTime=23;music.setHidden(true);assert.equal(audio.paused,true);music.setHidden(false);assert.equal(audio.currentTime,23);
 music.setPresenting(true);assert.equal(audio.paused,true);assert.match(music.state().pauseReason,/presentations/);music.setPresenting(false);assert.equal(audio.paused,false);
 music.setEnabled(false);music.setZone('lounge');assert.equal(audio.paused,true);music.setEnabled(true);assert.match(audio.src,/smoke-black-sky/);
});
test('volume and quiet preference persist; unavailable storage does not stop music',()=>{
 const {music,audio,saved}=fixture();music.setVolume(.4);music.enter(false);assert.equal(JSON.parse(saved.get('nrpg-hall-music-v1')).muted,true);
 music.enter(true);music.setZone('lounge');assert.equal(audio.volume,.26);music.setVolume(99);assert.equal(music.state().volume,1);
 const other=createHallMusic({audio,baseURL:'https://nrpg.business/hall/view/',storage:{getItem(){throw Error()},setItem(){throw Error()}}});other.enter(true);assert.equal(audio.paused,false);
});
test('rejected stale playback cannot overwrite a newer track state',async()=>{
 const {music,audio}=fixture();let reject;audio.play=()=>{audio.paused=false;return new Promise((_,r)=>reject=r);};
 music.enter(true);const oldReject=reject;music.setZone('lounge');oldReject(Error());await Promise.resolve();await Promise.resolve();assert.equal(music.state().error,'');
 reject(Error());await Promise.resolve();await Promise.resolve();assert.match(music.state().error,/Select Play/);
});
test('party zone plays Terms & Conditions quietly, replays it and never auto-repeats',()=>{
 const {music,audio,handlers}=fixture();music.enter(true);music.setZone('party');
 assert.equal(audio.src,'https://nrpg.business/hall/view/media/ash-and-timber/terms-and-conditions.mp4');assert.equal(audio.paused,false);assert.equal(audio.volume,.55*.65);assert.equal(music.state().selected,'party');
 audio.paused=true;handlers.ended();const count=audio.playCalls;music.setHidden(true);music.setHidden(false);assert.equal(audio.playCalls,count);assert.equal(audio.paused,true);
 music.replay();assert.equal(audio.playCalls,count+1);assert.match(audio.src,/terms-and-conditions/);
});
test('other zones keep their songs; party pauses for presentations',()=>{
 const {music,audio}=fixture();music.enter(true);assert.match(audio.src,/know-our-name\.mp4$/);
 for(const z of ['lounge','l2coffee','meet1'])music.setZone(z),assert.match(audio.src,/smoke-black-sky\.mp4$/);
 music.setZone('party');assert.match(audio.src,/terms-and-conditions\.mp4$/);
 music.setPresenting(true);assert.equal(audio.paused,true);assert.match(music.state().pauseReason,/presentations/);music.setPresenting(false);assert.equal(audio.paused,false);
 music.setZone('theatre');assert.equal(audio.paused,true);
});
test('manifest pins the Terms & Conditions party track to the file on disk',()=>{
 const manifest=JSON.parse(fs.readFileSync(new URL('../../media/ash-and-timber/manifest.json',import.meta.url))),track=manifest.tracks.find(t=>t.title==='Terms & Conditions');
 assert.ok(track);assert.equal(track.placement,'party');assert.equal(track.filename,'terms-and-conditions.mp4');
 const bytes=fs.readFileSync(new URL('../../media/ash-and-timber/'+track.filename,import.meta.url));assert.equal(createHash('sha256').update(bytes).digest('hex'),track.sha256);assert.equal(bytes.length,track.bytes);
});
test('accepted web recordings match the pinned local assets',()=>{
 const manifest=JSON.parse(fs.readFileSync(new URL('../../media/ash-and-timber/manifest.json',import.meta.url)));
 for(const track of manifest.tracks){const bytes=fs.readFileSync(new URL('../../media/ash-and-timber/'+track.filename,import.meta.url));assert.equal(createHash('sha256').update(bytes).digest('hex'),track.sha256);assert.ok(bytes.length>1000000);}
});
test('main-viewer story screens stay silent under music and spoken rooms retain priority',()=>{
 const html=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
 const start=html.indexOf('function screenTick(s)'),end=html.indexOf('\n\n/* seat rows:',start);
 assert.ok(start>=0&&end>start,'exercise the actual main-viewer screen playback function');
 const {music,audio,handlers}=fixture();
 const context=vm.createContext({music,started:true,soundOn:true,curZone:'plaza',zoneEl:{querySelector:()=>null}});
 vm.runInContext(html.slice(start,end),context);
 const screen={zones:['plaza','foyer','party','break1'],i:0,list:[['story','Industry story']],v:{paused:true,muted:true,play(){this.paused=false;return Promise.resolve();},pause(){this.paused=true;}}};
 music.enter(true);
 for(const zone of ['plaza','foyer','party']){
  context.curZone=zone;music.setZone(zone);context.screenTick(screen);
  assert.equal(audio.paused,false,zone+' music plays');assert.equal(screen.v.paused,false,zone+' screen remains visible');assert.equal(screen.v.muted,true,zone+' screen cannot overlap the song');
 }
 context.curZone='break1';music.setZone('break1');context.screenTick(screen);
 assert.equal(audio.paused,true);assert.equal(screen.v.muted,false,'spoken-room screen owns sound');
 context.curZone='foyer';music.setZone('foyer');audio.paused=true;handlers.ended();context.screenTick(screen);
 assert.equal(screen.v.muted,false,'story audio can play after the entrance song finishes');
 context.soundOn=false;music.setEnabled(false);context.screenTick(screen);assert.equal(screen.v.muted,true,'quiet entry mutes the screen');
 context.soundOn=true;context.curZone='blvd';music.setZone('blvd');context.screenTick(screen);assert.equal(screen.v.paused,true);assert.equal(screen.v.muted,true,'out-of-room screen stays silent');
});
