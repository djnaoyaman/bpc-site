// An exact, read-only handoff from the script to production. No marks of approval.
import data from '../rewrite/data.mjs';
import {createHash} from 'node:crypto';
const ids=process.argv.slice(2);
if(!ids.length)throw Error('Usage: node scripts/export-backpackers-media-packet.mjs sg-01 [sg-02 ...] | --all');
if(ids.includes('--all')&&ids.length!==1)throw Error('--all must be used alone');
if(new Set(ids).size!==ids.length)throw Error('Duplicate episode ID');
const requested=ids[0]==='--all'?data.episodes:data.episodes.filter(e=>ids.includes(e.id));
if(ids[0]!=='--all'&&requested.length!==ids.length)throw Error('Unknown episode ID');
const packet=requested.map(e=>{
 if(e.status!=='script')throw Error('Not a script: '+e.id);
 const sha=createHash('sha256').update(JSON.stringify({id:e.id,title:e.title,scenes:e.scenes})).digest('hex');
 if(sha!==e.scriptSha256)throw Error('Stale script '+e.id);
 let lineNo=0;
 return {id:e.id,number:e.number,title:e.title,scriptSha256:sha,source:e.source,
  scenes:e.scenes.map((s,i)=>({sceneId:e.id+'-s'+String(i+1).padStart(2,'0'),narration:s.text,
   dialogue:s.lines.map(l=>({lineId:e.id+'-l'+String(++lineNo).padStart(2,'0'),...l}))}))};
});
console.log(JSON.stringify({schema:1,verified:false,episodes:packet},null,2));
