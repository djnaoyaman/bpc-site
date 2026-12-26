// Build the alternate revised manuscript, preserving every canonical comic and audio ID.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {countries,episodes} from '../data/content.mjs';
const base=path.resolve(new URL('../',import.meta.url).pathname);
const dir=path.join(base,'editorial/rewrite');
const sourceNotes=JSON.parse(fs.readFileSync(path.join(dir,'sources.json'),'utf8'));
const releaseManifest=JSON.parse(fs.readFileSync(path.join(dir,'release-manifest.json'),'utf8'));
const proofManifest=JSON.parse(fs.readFileSync(path.join(dir,'media-proofs.json'),'utf8'));
if(proofManifest.schema!==1||!proofManifest.episodes||Array.isArray(proofManifest.episodes))throw Error('Invalid proof manifest');
if(releaseManifest.schema!==1||!releaseManifest.episodes||Array.isArray(releaseManifest.episodes))throw Error('Invalid release manifest');
const rows=new Map();
for(const [id,s] of Object.entries(sourceNotes)){if(!s.title||!/^https:\/\//.test(s.url)||!s.reported||!s.adapted||(s.kind&&s.kind!=='context'))throw Error('Invalid source '+id);if(s.related&&(!Array.isArray(s.related)||s.related.some(k=>k===id||!sourceNotes[k])))throw Error('Invalid related source '+id);}
function add(row){if(rows.has(row.id))throw Error('Duplicate '+row.id); if(!row.title.trim())throw Error('No title '+row.id);rows.set(row.id,row);}
for(const f of fs.readdirSync(dir).filter(x=>x.endsWith('.txt')).sort()){
 let row, scene;
 for(const l of fs.readFileSync(path.join(dir,f),'utf8').split(/\r?\n/)){
  if(!l.trim())continue;
  if(l.startsWith('@')){
   const [id,title,source]=l.slice(1).split('|');
   row={id,title,status:'script',source:source||null,scenes:[]};add(row);scene=null;
  }else if(l.startsWith('>')){
   const fields=l.slice(1).split('|');
   if(fields.length!==3||!scene||fields.some(x=>!x.trim()))throw Error(f+': malformed dialogue '+l);
   scene.lines.push({speaker:fields[0],en:fields[1],ja:fields[2]});
  }else{
   if(!row)throw Error('No episode '+f);
   scene={text:l.trim(),lines:[]};row.scenes.push(scene);
  }
 }
}
for(const l of fs.readFileSync(path.join(dir,'plot.tsv'),'utf8').trim().split(/\r?\n/)){
 if(l.startsWith('#')||!l.trim())continue;
 const [id,title,opening,middle,ending,...rest]=l.split('|');
 if(rest.length||![id,title,opening,middle,ending].every(Boolean))throw Error('Bad plot '+l);
 add({id,title,status:'outline',source:null,scenes:[opening,middle,ending].map(text=>({text,lines:[]}))});
}
const targets=episodes.filter(e=>e.number<=332).sort((a,b)=>a.number-b.number);
if(targets.length!==332||rows.size!==332)throw Error('Target count mismatch');
const clean=targets.map(e=>{
 const row=rows.get(e.id);if(!row)throw Error('Missing '+e.id);
 if(row.source&&!sourceNotes[row.source])throw Error('Missing source '+row.source);
 if(row.status==='script'){
  const deepened=new Set(['th','kh','mx']).has(e.countryId);
  if(row.scenes.length<(deepened?5:4)||row.scenes.reduce((n,s)=>n+s.lines.length,0)<(deepened?8:6))throw Error('Script insufficient '+e.id);
 }
 if(row.scenes.some(s=>s.text.length<10))throw Error('Short scene '+e.id);
 const scriptSha256=createHash('sha256').update(JSON.stringify({id:row.id,title:row.title,scenes:row.scenes})).digest('hex');
 // Provisional illustration proof is intentionally independent of completed media.
 const proof=proofManifest.episodes[e.id];
 let artProof;
 if(proof){
  if(proof.verified!==false||!/^rewrite\/versions\/[a-z0-9-]+\/page\.webp$/.test(proof.path)||
   !/^[a-f0-9]{64}$/.test(proof.sha256)||!Array.isArray(proof.scenes)||proof.columns!==2||proof.rows!==4)
   throw Error('Invalid art proof '+e.id);
  if(createHash('sha256').update(fs.readFileSync(path.join(base,proof.path))).digest('hex')!==proof.sha256)
   throw Error('Proof asset checksum '+e.id);
  if(proof.scriptSha256===scriptSha256){
   if(proof.scenes.length!==row.scenes.length||proof.scenes.flat().length!==proof.columns*proof.rows||
    proof.scenes.flat().some((p,i)=>p.panel!==i+1||typeof p.alt!=='string'||!p.alt.trim()))
    throw Error('Proof scene mapping '+e.id);
   artProof={path:proof.path.slice('rewrite/'.length),columns:proof.columns,rows:proof.rows,scenes:proof.scenes};
  }
 }
 const release=releaseManifest.episodes[e.id];
 // A manifest entry refers to a specific new script revision, not the legacy comic.
 // Only explicitly verified, versioned assets earn a count; stale approvals fail the build.
 if(release){
  if(row.status!=='script'||release.scriptSha256!==scriptSha256)throw Error('Stale or invalid release '+e.id);
  const approved=(a,kind)=>{
   if(!a)return false;
   if(a.verified!==true||!/^[a-z0-9][a-z0-9._-]*$/i.test(a.version||'')||!a.checkedAt||!Array.isArray(a.assets)||!a.assets.length||
    a.assets.some(x=>typeof x.path!=='string'||!x.path.startsWith('rewrite/versions/'+a.version+'/')||x.path.split('/').includes('..')||!/^[a-f0-9]{64}$/.test(x.sha256||'')))
    throw Error('Unverified '+kind+' '+e.id);
   return true;
  };
  const manga=approved(release.manga,'manga'), audio=approved(release.audio,'audio');
  const published=release.published===true;
  if(published&&(!manga||!audio||!release.publicCheckedAt||!/^[a-f0-9]{40}$/.test(release.publicCommit||'')||!release.publicUrl||
   release.publicUrl!=='https://djnaoyaman.github.io/bpc-site/rewrite/#'+e.id))throw Error('Incomplete public review '+e.id);
  return {...row,number:e.number,countryId:e.countryId,chapterNumber:e.chapterNumber,originalTitle:e.title,scriptSha256,...(artProof?{artProof}:{}),media:{manga,audio,published}};
 }
 return {...row,number:e.number,countryId:e.countryId,chapterNumber:e.chapterNumber,originalTitle:e.title,scriptSha256,...(artProof?{artProof}:{}),media:{manga:false,audio:false,published:false}};
});
for(const id of Object.keys(proofManifest.episodes))if(!clean.some(e=>e.id===id))throw Error('Unknown proof ID '+id);
for(const id of Object.keys(releaseManifest.episodes))if(!clean.some(e=>e.id===id))throw Error('Unknown release ID '+id);
const arcs=countries.filter(c=>clean.some(e=>e.countryId===c.id)).map(c=>({id:c.id,name:c.name,chapter:c.chapter}));
const result={arcs,episodes:clean,sources:sourceNotes};
const output=path.join(base,'rewrite/data.mjs');
fs.writeFileSync(output,'// Generated from editorial/rewrite/; do not hand-edit.\nexport default '+JSON.stringify(result,null,0)+';\n');
const stats={episodes:clean.length,arcs:arcs.length,script:clean.filter(x=>x.status==='script').length,outline:clean.filter(x=>x.status==='outline').length,scenes:clean.reduce((n,e)=>n+e.scenes.length,0),lines:clean.reduce((n,e)=>n+e.scenes.reduce((n,s)=>n+s.lines.length,0),0),sources:Object.keys(sourceNotes).length,sourceLinkedScripts:clean.filter(e=>e.status==='script'&&e.source).length,newManga:clean.filter(e=>e.media.manga).length,newAudio:clean.filter(e=>e.media.audio).length,completePublished:clean.filter(e=>e.media.published).length};
console.log(JSON.stringify(stats,null,2));
fs.writeFileSync(path.join(base,'rewrite/status.json'),JSON.stringify(stats,null,2)+'\n');
const completed=clean.filter(e=>e.status==='script').map(e=>e.id);
fs.writeFileSync(path.join(base,'lib/rewrite-link.mjs'),`// Generated by build-backpackers-rewrite.mjs\nconst scripts = new Set(${JSON.stringify(completed)});\nexport function rewriteLink(e){ if(!e||e.number>332||e.number<1)return ''; const url='/bpc-site/rewrite/#'+encodeURIComponent(e.id); const label=scripts.has(e.id)?'改稿脚本を読む（日英対訳）':'新しい物語の構成稿を見る'; return '<p class="reader-rewrite"><a class="text-link" href="'+url+'">'+label+' →</a></p>'; }\n`);
