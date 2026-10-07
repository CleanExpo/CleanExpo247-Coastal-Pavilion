import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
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
test('accepted web recordings match the pinned local assets',()=>{
 const manifest=JSON.parse(fs.readFileSync(new URL('../../media/ash-and-timber/manifest.json',import.meta.url)));
 for(const track of manifest.tracks){const bytes=fs.readFileSync(new URL('../../media/ash-and-timber/'+track.filename,import.meta.url));assert.equal(createHash('sha256').update(bytes).digest('hex'),track.sha256);assert.ok(bytes.length>1000000);}
});
