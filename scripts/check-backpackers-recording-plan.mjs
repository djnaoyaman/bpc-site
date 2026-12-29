// Independently match every recording cue to the canonical generated reader data.
// This is a text/casting check, never an audio or pronunciation approval.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import data from '../rewrite/data.mjs';
const plan=JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL('./plan-backpackers-recording.mjs',import.meta.url))],{maxBuffer:32*1024*1024,encoding:'utf8'}));
const episodes=new Map(data.episodes.map(e=>[e.id,e]));
const expected=new Map();
for(const e of data.episodes){
  let n=0;
  for(const [i,s] of e.scenes.entries())for(const l of s.lines){
    const lineId=e.id+'-l'+String(++n).padStart(2,'0');
    expected.set(lineId,{episode:e.id,sceneId:e.id+'-s'+String(i+1).padStart(2,'0'),...l});
  }
}
const seen=new Set(),identities=new Map(),deliveries={},batchNo=new Map();
let chars=0,words=0,credits=0,prev='';
for(const b of plan.batches){
  assert(episodes.has(b.episode));
  assert.equal(b.scriptSha256,episodes.get(b.episode).scriptSha256);
  assert.equal(b.batch,(batchNo.get(b.episode)??0)+1);batchNo.set(b.episode,b.batch);
  const roles=new Set();let size=0;
  for(const l of b.lines){
    assert(!seen.has(l.lineId));seen.add(l.lineId);
    const x=expected.get(l.lineId);assert(x,l.lineId);
    for(const k of ['sceneId','speaker','en','ja'])assert.equal(l[k],x[k],l.lineId+' '+k);
    assert.equal(b.episode,x.episode);
    assert(l.voiceIdentity&&l.sourceIdentity&&l.castRole);
    assert(!/（(?:メッセージ|通話|電話|音声|録音|小声)）$/u.test(l.voiceIdentity));
    assert(['direct','message','call','recorded','whisper','read-aloud'].includes(l.delivery));
    roles.add(l.voiceIdentity);size+=l.en.length;words+=l.en.trim().split(/\s+/).length;
    deliveries[l.delivery]=(deliveries[l.delivery]??0)+1;
    if(!identities.has(l.voiceIdentity))identities.set(l.voiceIdentity,new Set());
    identities.get(l.voiceIdentity).add(x.episode.split('-')[0]);
    // Order must agree with the manuscript's insertion order, not just membership.
    if(prev)assert.notEqual(prev,l.lineId);
    prev=l.lineId;
  }
  assert(roles.size>0&&roles.size<=2&&size<=3500);
  assert.deepEqual(b.speakers,[...roles]);assert.equal(b.characters,size);
  assert.equal(b.roughFlashLiteCredits,Math.max(1,Math.ceil(size/1000)));
  chars+=size;credits+=b.roughFlashLiteCredits;
}
assert.deepEqual([...seen],[...expected.keys()]);
assert.equal(plan.episodes,episodes.size);assert.equal(plan.lines,seen.size);
assert.equal(plan.characters,chars);assert.equal(plan.words,words);
assert.equal(plan.voiceIdentities,identities.size);assert.deepEqual(plan.deliveries,deliveries);
assert.equal(plan.groups,plan.batches.length);assert.equal(plan.roughFlashLiteCredits,credits);
assert(plan.estimateOnly&&plan.requiresApproval);
const lines=plan.batches.flatMap(b=>b.lines);
function ids(prefix,speaker){return new Set(lines.filter(l=>l.lineId.startsWith(prefix+'-')&&l.speaker.replace(/（[^）]+）$/u,'')===speaker).map(l=>l.voiceIdentity))}
for(const [speaker,a,b] of [['マヤ','sg','mg'],['ユスフ','in','za'],['リン','vn','tw'],['トマス','pe','cl'],['ルシア','bo','br'],['参加者','cl','nz']]){
  const x=ids(a,speaker),y=ids(b,speaker);assert(x.size&&y.size);
  for(const id of x)assert(!y.has(id),'Unrelated characters merged: '+speaker);
}
assert.deepEqual([...ids('pe','トマス')],[...ids('bo','トマス')]);
assert.equal(ids('cl','参加者').size,3);
assert.deepEqual([...ids('sg','夜渡り')],['レン']);
assert.deepEqual([...ids('sg','ノア')],[...ids('nz','ノア')]);
for(const l of lines.filter(l=>l.speaker==='親友（メッセージ）')){
  assert.equal(l.voiceIdentity,'カミラ');assert.equal(l.sourceIdentity,'カミラの親友');assert.equal(l.delivery,'read-aloud');
}
assert.deepEqual([...ids('eg','主人')],['ギザの食堂の主人']);
assert.equal(lines.find(l=>l.lineId==='vn-07-l02').voiceIdentity,'ホイアンの宿主');
assert.equal(lines.find(l=>l.lineId==='vn-11-l02').voiceIdentity,'ホイアンの宿の母');
for(const cue of ['vn-11-l15','vn-11-l16'])assert.equal(lines.find(l=>l.lineId===cue).delivery,'call');
assert(lines.some(l=>l.delivery==='recorded'&&l.speaker.endsWith('（録音）')));
console.log(JSON.stringify({episodes:episodes.size,lines:seen.size,identities:identities.size,batches:plan.groups,characters:chars,words,deliveries,credits,verified:'exact ordered bilingual cues, digest, 2 voices, 3500 characters and reviewed identity constraints',productionAudio:0}));
