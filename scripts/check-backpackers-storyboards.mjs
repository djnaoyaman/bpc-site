// Structural validator only; never confers media approval or deployment status.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export function validateStoryboards(sources,boards){
 const episodes=new Map(), errors=[], used=new Set(), shots=new Set();
 let scenes=0,lines=0,covered=0;
 for(const [file,source] of Object.entries(sources)){
  let ep;
  for(const row of source.split(/\r?\n/)){
   if(row.startsWith('@')){
    const [id,title]=row.slice(1).split('|');
    if(!id||!title||episodes.has(id))errors.push(file+': invalid or duplicate source '+id);
    ep={id,title,count:0};episodes.set(id,ep);
   }else if(row.startsWith('>')){
    lines++;
    if(!ep||!/^>[^|]+\|[^|]+\|[^|]+$/.test(row))errors.push(file+': invalid dialogue');
   }else if(row.trim()&&!row.startsWith('#')){
    if(!ep)errors.push(file+': scene before ID');else ep.count++;
    scenes++;
   }
  }
 }
 for(const [file,board] of Object.entries(boards)){
  let ep,declared=0,n=0,id;
  const flush=()=>{
   if(!id)return;
   if(!ep||ep.count!==n||declared!==n)errors.push(file+': '+id+' scene count expected '+(ep?.count??'?')+', declared '+declared+', actual '+n);
   covered+=n;
   id=undefined;ep=undefined;n=0;
  };
  for(const row of board.split(/\r?\n/)){
   if(row.startsWith('## ')){
    flush();
    const m=/^## ([a-z]+-\d+) (.+)（(\d+)場面）$/.exec(row);
    if(!m){if(/^## [a-z]+-\d+/.test(row))errors.push(file+': bad heading '+row);continue}
    [,id]=m;ep=episodes.get(id);declared=Number(m[3]);
    if(!ep||ep.title!==m[2])errors.push(file+': unknown ID or title mismatch '+id);
    if(used.has(id))errors.push(file+': repeated board '+id);
    used.add(id);
   }else if(id&&/^\d+\./.test(row)){
    const m=/^(\d+)\. (\S.*)$/.exec(row);n++;
    if(!m||Number(m[1])!==n){errors.push(file+': '+id+' invalid shot '+n);continue}
    const shot=m[2].trim();
    if(shots.has(shot))errors.push(file+': duplicate shot text '+id+' '+n);
    shots.add(shot);
   }else if(id&&row.trim()){
    errors.push(file+': '+id+' unnumbered shot text');
   }
  }
  flush();
 }
 return {errors,episodes:episodes.size,scenes,lines,boardEpisodes:used.size,boardScenes:covered};
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const dir=fileURLToPath(new URL('../editorial/rewrite/',import.meta.url));
 const files=fs.readdirSync(dir);
 const read=regex=>Object.fromEntries(files.filter(f=>regex.test(f)).map(f=>[f,fs.readFileSync(path.join(dir,f),'utf8')]));
 const result=validateStoryboards(read(/^\d\d-.*\.txt$/),read(/^r\d+-storyboards\.md$/));
 console.log(JSON.stringify(result,null,2));
 if(result.errors.length||result.episodes!==332)process.exitCode=1;
}
