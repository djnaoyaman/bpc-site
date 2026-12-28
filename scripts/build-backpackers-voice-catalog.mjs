// A reproducible voice audition catalog, not a voice assignment or generated recording.
// The candidate cues are canonical lines; no wording, provider requests or audio files are fabricated.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const plan=JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL('./plan-backpackers-recording.mjs',import.meta.url))],{maxBuffer:32*1024*1024,encoding:'utf8'}));
const map=new Map();
for(const batch of plan.batches)for(const line of batch.lines){
  const key=line.voiceIdentity;
  if(!map.has(key))map.set(key,{identity:key,lines:0,episodes:new Set(),deliveries:new Set(),cues:[]});
  const info=map.get(key);
  info.lines++;info.episodes.add(batch.episode);info.deliveries.add(line.delivery);
  info.cues.push({episode:batch.episode,scriptSha256:batch.scriptSha256,lineId:line.lineId,sceneId:line.sceneId,speaker:line.speaker,sourceIdentity:line.sourceIdentity,delivery:line.delivery,en:line.en,ja:line.ja});
}
// Long enough to compare delivery where available. Prefer direct speech and separate episodes.
// Use the earliest representative for the first take, the latest eligible distinct scene for the second.
const roles=[...map.values()].sort((a,b)=>b.lines-a.lines||a.identity.localeCompare(b.identity,'ja')).map(info=>{
  const direct=info.cues.filter(c=>c.delivery==='direct'&&c.en.length>=30);
  const pool=direct.length?direct:info.cues;
  const first=pool[0];
  const differentEpisode=[...pool].reverse().find(c=>c.episode!==first.episode);
  const differentScene=[...pool].reverse().find(c=>c.sceneId!==first.sceneId);
  const second=differentEpisode??differentScene??info.cues.find(c=>c.lineId!==first.lineId);
  return {identity:info.identity,lines:info.lines,episodes:[...info.episodes],deliveries:[...info.deliveries],auditionCues:second?[first,second]:[first],voiceStatus:'unassigned',listeningStatus:'pending'};
});
const result={schema:1,note:'Original character audition cue catalogue. Pending provider voice assignment, consent/rights and fee approval where needed, independent listening, pronunciation, performance and sync review. No release status is inferred.',roles:roles.length,lines:plan.lines,auditionCues:roles.reduce((n,r)=>n+r.auditionCues.length,0),assigned:0,byIdentity:roles};
assert.equal(roles.reduce((sum,r)=>sum+r.lines,0),plan.lines);
const out=new URL('../editorial/rewrite/voice-catalog.json',import.meta.url);
const json=JSON.stringify(result,null,2)+'\n';
if(process.argv.includes('--check')){
  assert.equal(readFileSync(out,'utf8'),json,'Voice catalog is stale. Rebuild from current manuscript.');
  console.log(JSON.stringify({roles:result.roles,lines:result.lines,auditionCues:result.auditionCues,assigned:0,productionAudio:0}));
}else writeFileSync(out,json);
