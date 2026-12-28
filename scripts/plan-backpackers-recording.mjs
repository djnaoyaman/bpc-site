// Read-only exact-script batches for budget and later voice assignment/line alignment.
// Does not submit any external service calls, generate audio or modify release status.
import data from '../rewrite/data.mjs';
import {productionRole} from './backpackers-production-role.mjs';
const requested=process.argv.slice(2);
const summaryOnly=requested.includes('--summary');
const ids=requested.filter(a=>a!=='--summary');
const episodes=ids.length?data.episodes.filter(e=>ids.includes(e.id)):data.episodes;
if(ids.some(id=>!episodes.some(e=>e.id===id)))throw Error('Unknown episode');
const groups=[];
let totalWords=0,totalCharacters=0,totalLines=0;
const identities=new Set(), deliveries={};
for(const e of episodes){
 let n=0,batch=[],speakers=new Set(),chars=0,index=0;
 const flush=()=>{
  if(!batch.length)return;
  groups.push({episode:e.id,scriptSha256:e.scriptSha256,batch:++index,speakers:[...speakers],characters:chars,roughFlashLiteCredits:Math.max(1,Math.ceil(chars/1000)),lines:batch});
  batch=[];speakers=new Set();chars=0;
 };
 for(const [i,s] of e.scenes.entries())for(const l of s.lines){
  if(l.en.length>3500)throw Error('Line too long: '+e.id);
  const role=productionRole(e.id,i,l.speaker);
  const {voiceIdentity,delivery}=role;
  identities.add(voiceIdentity); deliveries[delivery]=(deliveries[delivery]??0)+1;
  if((speakers.size===2&&!speakers.has(voiceIdentity))||chars+l.en.length>3500)flush();
  const lineId=e.id+'-l'+String(++n).padStart(2,'0');
  batch.push({sceneId:e.id+'-s'+String(i+1).padStart(2,'0'),lineId,speaker:l.speaker,...role,en:l.en,ja:l.ja});
  speakers.add(voiceIdentity);chars+=l.en.length;
  totalWords+=l.en.trim().split(/\s+/).length;totalCharacters+=l.en.length;totalLines++;
 }
 flush();
}
const output={episodes:episodes.length,lines:totalLines,characters:totalCharacters,words:totalWords,voiceIdentities:identities.size,deliveries,groups:groups.length,roughFlashLiteCredits:groups.reduce((n,b)=>n+b.roughFlashLiteCredits,0),estimateOnly:true,requiresApproval:true,note:'Credit estimate only, excludes generation retries, pronunciation/voice review and time alignment. Stable production identities are not assigned voice models. Delivery alone does not create a separate voice. No generation or upload takes place.'};
if(!summaryOnly)output.batches=groups;
console.log(JSON.stringify(output,null,2));
