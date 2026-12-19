#!/usr/bin/env bash
# Independent checks for w_fc43a885d3e4 (Terms & Conditions party-zone song). Usage: checks.sh <name>
set -u
export PATH="$HOME/.local/node24/bin:/usr/local/bin:/usr/bin:/bin"
ROOT="$(git rev-parse --show-toplevel)" || exit 90
cd "$ROOT" || exit 90
BASE=origin/feat/coastal-authored-assets-20261003
M=media/ash-and-timber
case "${1:-}" in
assets)
  test "$(sha256sum $M/terms-and-conditions.mp4 | cut -d' ' -f1)" = 9ca67042835760983e4c85517be429ad9f4fa352aed7b0e5d39768944560afb0 &&
  test "$(stat -c %s $M/terms-and-conditions.mp4)" = 4417681 &&
  test "$(sha256sum $M/terms-and-conditions.webm | cut -d' ' -f1)" = 54d6692fb961b512bf3f236570754b64ff15cfe83f46c4b0ccd2244f8a97d4b8 &&
  test "$(stat -c %s $M/terms-and-conditions.webm)" = 2873593 &&
  git ls-files --error-unmatch $M/terms-and-conditions.mp4 $M/terms-and-conditions.webm >/dev/null ;;
manifest)
  node -e '
const fs=require("fs"),c=require("crypto");const m=JSON.parse(fs.readFileSync(process.argv[1]+"/manifest.json"));
const t=m.tracks.filter(x=>x.title==="Terms & Conditions");if(t.length!==1)throw Error("track count "+t.length);const x=t[0];
const want={artist:"Ash and Timber",filename:"terms-and-conditions.mp4",placement:"party",sourceSha256:"cd157a99939087242bba5ee16377766cde0395345903b6322c0e531c768f072f",sha256:"9ca67042835760983e4c85517be429ad9f4fa352aed7b0e5d39768944560afb0",bytes:4417681,durationSeconds:178.155,codec:"aac"};
for(const k in want)if(x[k]!==want[k])throw Error(k+"="+x[k]);
const b=fs.readFileSync(process.argv[1]+"/"+x.filename);if(b.length!==x.bytes||c.createHash("sha256").update(b).digest("hex")!==x.sha256)throw Error("disk mismatch");
if(!m.playback||!m.playback.party||!/Terms & Conditions/.test(m.playback.party))throw Error("playback.party note");
if(m.tracks.length!==3)throw Error("tracks "+m.tracks.length);
for(const k of ["entrance","controls","loading"])if(!m.playback[k])throw Error("lost playback."+k);
' "$M" ;;
player)
  node --input-type=module -e '
const {createHallMusic,SONGS}=await import(process.argv[1]+"/tools/coastal/hall-music.mjs");
const ok=(c,m)=>{if(!c)throw Error(m)};
function fx(){const h={};const a={paused:true,currentTime:0,readyState:1,src:"",playCalls:0,preload:"",load(){},pause(){this.paused=true},play(){this.paused=false;this.playCalls++;return Promise.resolve()},addEventListener(n,f){h[n]=f}};return {a,h,m:createHallMusic({audio:a,baseURL:"https://x.invalid/v/",storage:{getItem(){},setItem(){}}})};}
let {a,h,m}=fx();m.setZone("party");ok(a.src===""&&a.playCalls===0,"no load before gesture");ok(a.preload==="none","preload none");
m.enter(true);ok(/media\/ash-and-timber\/terms-and-conditions\.mp4$/.test(a.src),"party src "+a.src);ok(!a.paused,"party plays");
ok(Math.abs(a.volume-.55*.65)<1e-9,"party reduced volume "+a.volume);ok(m.state().title===undefined||true,"");
m.setZone("lounge");ok(/smoke-black-sky\.mp4$/.test(a.src),"lounge src "+a.src);
for(const z of ["meet1","meet2","l2coffee","l2lunch"]){m.setZone(z);ok(/smoke-black-sky\.mp4$/.test(a.src),z+" src "+a.src);}
m.setZone("party");ok(/terms-and-conditions/.test(a.src),"back to party");m.setPresenting(true);ok(a.paused,"presentation pauses");m.setPresenting(false);ok(!a.paused,"resumes");
m.setZone("theatre");ok(a.paused,"theatre pauses");m.setZone("party");m.setHidden(true);ok(a.paused,"hidden pauses");m.setHidden(false);
a.paused=true;h.ended();m.setZone("blvd");a.paused=true;h.ended();const n=a.playCalls;m.setZone("party");ok(a.paused&&a.playCalls===n&&/terms-and-conditions/.test(a.src),"no auto-repeat in party");m.replay();ok(/terms-and-conditions/.test(a.src)&&a.playCalls===n+1,"replay in party replays T&C");
({a,m}=fx());m.enter(true);ok(/know-our-name\.mp4$/.test(a.src),"entrance still Know Our Name");
ok(Object.values(SONGS).some(s=>s.title==="Terms & Conditions"&&s.file==="terms-and-conditions.mp4"),"SONGS entry");
' "$ROOT" ;;
server)
  node -e '
const s=require("fs").readFileSync(process.argv[1],"utf8");const i=s.indexOf("if(!/^\\/(coastal-expo");if(i<0)throw Error("allowlist not found");
const line=s.slice(i,s.indexOf("\n",i));const src=line.slice(line.indexOf("/^"),line.lastIndexOf("$/")+2);const re=eval(src);
for(const p of ["/media/ash-and-timber/terms-and-conditions.mp4","/media/ash-and-timber/terms-and-conditions.webm","/media/ash-and-timber/know-our-name.mp4","/media/ash-and-timber/smoke-black-sky.webm"])if(!re.test(p))throw Error("denied "+p);
for(const p of ["/media/ash-and-timber/manifest.json","/media/ash-and-timber/terms-and-conditions-master.wav","/media/ash-and-timber/SONG-CATALOGUE.md"])if(re.test(p))throw Error("allowed "+p);
' tools/coastal/expo-server.mjs ;;
catalogue)
  F=$M/SONG-CATALOGUE.md
  grep -E '^\| Terms & Conditions \|' $F | grep -qi 'packaged' && grep -E '^\| Terms & Conditions \|' $F | grep -qi 'party' &&
  ! grep -E '^\| Terms & Conditions \|' $F | grep -qi 'not packaged' && grep -qi 'live deployment.*separate\|deployment.*separate' $F ;;
scope)
  # Only these paths may change versus the base branch; nothing visual or scene geometry.
  bad=$(git diff --name-only $BASE...HEAD; git status --porcelain | cut -c4-) || exit 91
  echo "$bad" | grep -v -E '^(media/ash-and-timber/(manifest\.json|SONG-CATALOGUE\.md|terms-and-conditions\.(mp4|webm))|tools/coastal/(hall-music\.mjs|hall-music\.test\.mjs|expo-server\.mjs)|\.claude/done/.*)?$' && exit 1
  test -z "$(git status --porcelain -- ':!.claude/done')" ;;
testsfirst)
  # The committed hall-music tests must FAIL against the base branch implementation.
  T=$(mktemp -d) && git archive $BASE | tar -x -C "$T" && cp tools/coastal/hall-music.test.mjs "$T/tools/coastal/" &&
  cp $M/manifest.json "$T/$M/" && cp $M/terms-and-conditions.* "$T/$M/" || exit 92
  (cd "$T" && node --test tools/coastal/hall-music.test.mjs >/dev/null 2>&1); rc=$?; rm -rf "$T"; test $rc -ne 0 ;;
suite)
  /usr/bin/npm ci --ignore-scripts --no-audit --no-fund >/dev/null 2>&1 && npm test ;;
thcheck)
  node tools/launch/th-check.mjs --only=deps,unit,syntax,runner,views,server > /tmp/tc-thcheck.txt 2>&1; rc=$?; cat /tmp/tc-thcheck.txt; test $rc -eq 0 && test "$(grep -cE "^green +" /tmp/tc-thcheck.txt)" -eq 6 ;;
*) echo "unknown check"; exit 99 ;;
esac
