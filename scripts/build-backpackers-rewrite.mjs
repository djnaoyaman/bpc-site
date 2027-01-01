// Build the alternate revised manuscript, preserving every canonical comic and audio ID.
import fs from 'node:fs';
import {checkAudioApproval} from './backpackers-audio-approval.mjs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {countries,episodes} from '../data/content.mjs';
const base=path.resolve(new URL('../',import.meta.url).pathname);
const dir=path.join(base,'editorial/rewrite');
const sourceNotes=JSON.parse(fs.readFileSync(path.join(dir,'sources.json'),'utf8'));
const releaseManifest=JSON.parse(fs.readFileSync(path.join(dir,'release-manifest.json'),'utf8'));
const proofManifest=JSON.parse(fs.readFileSync(path.join(dir,'media-proofs.json'),'utf8'));
if(proofManifest.schema!==1||!proofManifest.episodes||Array.isArray(proofManifest.episodes))throw Error('Invalid proof manifest');
if(releaseManifest.schema!==1||!releaseManifest.episodes||Array.isArray(releaseManifest.episodes))throw Error('Invalid release manifest');
const assetPath=/^rewrite\/versions\/[a-z0-9-]+\/[a-z0-9-]+\.webp$/;
const artByHash=new Map();
const dedicatedPanelEpisodes=new Set([
 'mx-01','mx-02','mx-03','mx-04','mx-05','mx-06','mx-07','mx-08','mx-09','mx-10','mx-11','mx-12','eg-02','eg-03','eg-04','eg-05','eg-06','eg-07','eg-08','eg-10','eg-11','eg-12','kh-08','ma-08','pe-01','pe-02','pe-03','pe-04','pe-07','pe-08','pe-09',
 'in-12','in-13','in-14',
 'vn-01','vn-02','vn-03','vn-04','vn-05','vn-06','vn-07','vn-08','vn-09','vn-10','vn-11','vn-12',
 'tr-01','tr-02','tr-03','tr-04','tr-05','tr-06','tr-07','tr-08','tr-09','tr-10','tr-11','tr-12','ma-01','ma-02','ma-03','ma-04','ma-06','ma-07','ma-10','ma-11','ma-12',
 ...Array.from({length:12},(_,index)=>'np-'+String(index+1).padStart(2,'0'))
]);
const episodeId=(countryId,number)=>countryId+'-'+String(number).padStart(2,'0');
// Keep the R45 manga lineup and every baseline edition, including during recheck.
for(const [countryId,count] of [['sg',12],['th',12],['kh',12],['in',14],['vn',12],['np',12]]){
 for(let number=1;number<=count;number++){
  const id=episodeId(countryId,number);
  const release=releaseManifest.episodes[id];
  if(!release?.manga)throw Error('Missing current manga '+id);
  const editions=[release.manga,...(release.previousManga||[])];
  let versions=[1];
  if(countryId==='sg'){
   const firstVersion=number===1?4:number<=3?3:1;
   versions=[firstVersion,firstVersion+1,firstVersion+2];
   if(id==='sg-01')versions.push(7,9);
   if(id==='sg-02')versions.push(6,8);
  }else if(id==='th-01')versions=[1,2];
  if(id==='th-02')versions.push(4);
  if(id==='th-09')versions.push(7);
  if(id==='th-08')versions.push(5);
  if(id==='th-06')versions.push(6);
  if(id==='sg-03')versions.push(6,8);
  if(id==='th-01'||id==='th-11')versions.push(4);
  if(id==='th-04')versions.push(2);
  if(id==='th-07')versions.push(3);
  if(id==='th-10')versions.push(5);
  if(id==='th-12')versions.push(7);
  if(id==='kh-01'||id==='kh-04')versions.push(3);
  let panelCount=8;
  if((countryId==='vn'&&number!==7)||(countryId==='np'&&![4,5,9,10].includes(number))||(countryId==='in'&&number<=5))panelCount=9;
  if(id==='vn-12'||id==='np-12')panelCount=10;
  if(['kh-06','kh-07'].includes(id))panelCount=7;
  for(const version of versions){
   const edition=id+'-manga-v'+version;
   const records=editions.filter(art=>art.version===edition);
   if(records.length!==1)throw Error('Expected one retained manga edition '+id+' '+edition);
   const assets=records[0].assets;
   for(let panel=1;panel<=panelCount;panel++){
    const filename='rewrite/versions/'+edition+'/panel-'+String(panel).padStart(2,'0')+'.webp';
    if(assets?.[panel-1]?.path!==filename)throw Error('Missing retained manga panel '+id+' '+filename);
   }
   if(assets.length!==panelCount)throw Error('Unexpected panel in retained manga edition '+edition);
  }
 }
}
const ART_DIRECTION='noir-r16';
const ART_AXES=['linework','palette','anatomy','identity','composition','continuity'];
const reviewedDescriptions=new Map();
const reviewedNotes=new Map();
const nonempty=value=>typeof value==='string'&&Boolean(value.trim());
const reviewKey=text=>text.normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{Cf}]+/gu,'');
function registerReviewText(items,value,kind,label){
 const key=nonempty(value)?reviewKey(value):'';
 if(!/[\p{L}\p{N}]/u.test(key))throw Error('Empty '+kind+' '+label);
 const prior=items.get(key);
 if(prior)throw Error('Repeated '+kind+' '+prior+' / '+label);
 items.set(key,label);
}
function registerStoryArt(id,asset,panel,version){
 const file=asset?.path;
 if(typeof file!=='string'||!assetPath.test(file)||!file.startsWith('rewrite/versions/'+id+'-')||
    (version!==undefined&&file.split('/')[2]!==version))throw Error('Wrong episode or version for story art '+id+' '+file);
 if(!/^[a-f0-9]{64}$/.test(asset.sha256||''))throw Error('Invalid story art hash '+file);
 const prior=artByHash.get(asset.sha256);
 // Versions can carry forward the same panel, including across an updated script digest.
 if(prior&&(prior.id!==id||prior.panel!==panel))throw Error('Repeated story art '+prior.file+' / '+file);
 artByHash.set(asset.sha256,{id,panel,file});
}
const peruInserts=new Map([
 [
  "pe-07-manga-v2",
  [
   8,
   "c83797be962a37ce08df2548d408f9b65393a6a687116e087c8d4523904cc6d4"
  ]
 ],
 [
  "pe-08-manga-v2",
  [
   2,
   "28a58135ae37b9ecc6a2e3126c93766354cc1b592d41d3be34a4c2859e76fe4f"
  ]
 ],
 [
  "pe-09-manga-v2",
  [
   3,
   "8a27cf159476df487eca9cf26e9f7b6fbf007b04ed94df2c280ac8f65c023614"
  ]
 ]
]);
function registerPanels(id,art){
 if(!Array.isArray(art.assets)||!art.assets.length)throw Error('Missing panel assets '+id+' '+art.version);
 for(const [index,asset] of art.assets.entries()){
  if(asset?.panel!==index+1)throw Error('Invalid story panel number '+id+' '+art.version+' #'+(index+1));
  if(!Number.isInteger(asset.width)||!Number.isInteger(asset.height)||asset.width<900||asset.height<600){
   throw Error('Panel dimensions '+id+' '+asset.path);
  }
  // Preserve the original panel identity when a reviewed insert shifts later positions.
  let identity=asset.panel;
  if(id==='in-14'&&art.version==='in-14-manga-v3'){
   const old=releaseManifest.episodes[id].previousManga.find(m=>m.version==='in-14-manga-v2');
   identity=index===5?'tea-table':index>5?index:index+1;
   if(old?.assets.length!==8||art.assets.length!==9||
      asset.sha256!==(index===5?'6caf8f828fb972d8a3ca44e1f54e3fb87e5a4debf6fc579956c209111a808c18':old.assets[identity-1].sha256))
    throw Error('Unexpected panel at the tea table '+art.version);
  }
  const insert=peruInserts.get(art.version);
  if(insert){
   const [at,hash]=insert;
   const old=releaseManifest.episodes[id].previousManga.find(m=>m.version===id+'-manga-v1');
   if(art.version!==id+'-manga-v2'||!old||old.assets.length+1!==art.assets.length||
      asset.sha256!==(index===at?hash:old.assets[index-Number(index>at)].sha256))
    throw Error('Invalid Peru insert '+id);
   identity=index===at?'reply':index+1-Number(index>at);
  }
  registerStoryArt(id,asset,identity,art.version);
 }
}
for(const [id,release] of Object.entries(releaseManifest.episodes)){
 const versions=new Set();
 for(const art of [release.manga,...(release.previousManga||[])].filter(Boolean)){
  if(!nonempty(art.version)||versions.has(art.version)){
   throw Error('Invalid or repeated manga version '+id+' '+art.version);
  }
  versions.add(art.version);
  registerPanels(id,art);
 }
 const {manga}=release;
 if(!manga)continue;
 const {assets,scenes,artDirection:qa}=manga;
 if(manga.verified!==true||manga.format!=='panels'||!nonempty(manga.review)){
  throw Error('Missing reviewed panel mapping '+id);
 }
 if(!Array.isArray(scenes)||scenes.some(scene=>!Array.isArray(scene)||!scene.length)||
    scenes.flat().length!==assets.length||
    scenes.flat().some((panel,index)=>panel?.panel!==index+1||!nonempty(panel.alt))){
  throw Error('Invalid reviewed panel mapping '+id+' '+manga.version);
 }
 // The phone image and the reveal belong to the same exchange.
 if(manga.version==='eg-01-manga-v1'&&(id!=='eg-01'||scenes.length!==10||
    scenes.some((scene,k)=>scene.length!==(k===1?2:1)))){
  throw Error('Missing Giza photograph or reveal '+id);
 }
 const doubleScene=id==='in-14'&&manga.version==='in-14-manga-v3'?5:
                   peruInserts.get(manga.version)?.[0]??0;
 if(dedicatedPanelEpisodes.has(id)&&scenes.some((scene,k)=>scene.length!==(k+1===doubleScene?2:1))){
  throw Error('Unexpected reviewed panel count for scene '+id+' '+manga.version);
 }
 if(!qa||qa.revision!==ART_DIRECTION||qa.version!==manga.version||!['pass','recheck'].includes(qa.status)||
    !nonempty(qa.checkedAt)||!nonempty(qa.notes)||!Array.isArray(qa.references)||!qa.references.length||
    !Array.isArray(qa.panelsReviewed)||qa.panelsReviewed.length!==assets.length||
    qa.panelsReviewed.some((panel,index)=>panel!==assets[index].panel)){
  throw Error('Missing art direction review '+id);
 }
 if(qa.status==='pass'){
  if(!qa.axes||ART_AXES.some(axis=>qa.axes[axis]!=='pass')||!Array.isArray(qa.panelNotes)||
     qa.panelNotes.length!==assets.length||qa.panelNotes.some((entry,index)=>entry?.panel!==assets[index].panel)){
   throw Error('Incomplete art direction pass '+id);
  }
  for(const {panel,alt} of scenes.flat()){
   const label=id+' #'+panel;
   registerReviewText(reviewedDescriptions,alt,'accessible panel description',label);
   registerReviewText(reviewedNotes,qa.panelNotes[panel-1].notes,'panel review note',label);
  }
 }
}
for(const [id,proof] of Object.entries(proofManifest.episodes)){
 if(proof.format==='panels')registerPanels(id,proof);
 else registerStoryArt(id,proof,'grid');
 for(const asset of proof.archive||[])registerStoryArt(id,asset,'grid');
}
// The standalone checker verifies file bytes and generated output separately.
if(process.argv[2]==='--check-panel-manifest')process.exit(0);
const readmePath=path.join(dir,'README.md');
const readme=fs.readFileSync(readmePath,'utf8');
const progressLine=/^- 構成稿のみの話は[^\r\n]+/gm;
if(readme.match(progressLine)?.length!==1)throw Error('Expected one rewrite README progress line');
const rows=new Map();
const targets=episodes.filter(e=>e.number<=332).sort((a,b)=>a.number-b.number);
const targetById=new Map(targets.map(e=>[e.id,e]));
for(const [id,s] of Object.entries(sourceNotes)){if(!s.title||!/^https:\/\//.test(s.url)||!s.reported||!s.adapted||(s.kind&&s.kind!=='context'))throw Error('Invalid source '+id);if(s.related&&(!Array.isArray(s.related)||s.related.some(k=>k===id||!sourceNotes[k])))throw Error('Invalid related source '+id);}
function add(row){if(rows.has(row.id))throw Error('Duplicate '+row.id); if(!row.title.trim())throw Error('No title '+row.id);rows.set(row.id,row);}
for(const f of fs.readdirSync(dir).filter(x=>x.endsWith('.txt')).sort()){
 let row, scene;
 const chapters=f.replace(/^\d+(?:-\d+)?-/,'').slice(0,-4).split('-');
 for(const [index,l] of fs.readFileSync(path.join(dir,f),'utf8').split(/\r?\n/).entries()){
  if(!l.trim())continue;
  if(l.startsWith('@')){
   const [id,title,source]=l.slice(1).split('|');
   if(l.split('|').length>3||!id||!title||id.trim()!==id||title.trim()!==title)throw Error(f+':'+(index+1)+' malformed heading '+l);
   if(!chapters.includes(targetById.get(id)?.countryId))throw Error(f+':'+(index+1)+' episode belongs to another chapter '+id);
   row={id,title,status:'script',source:source||null,scenes:[]};add(row);scene=null;
  }else if(l.startsWith('>')){
   const fields=l.slice(1).split('|');
   if(fields.length!==3||!scene||fields.some(x=>!x.trim()||x.trim()!==x)||!/[A-Za-z]/.test(fields[1])||/[ぁ-んァ-ヶ一-龯]/.test(fields[1])||!/[ぁ-んァ-ヶ一-龯]/.test(fields[2]))throw Error(f+':'+(index+1)+' malformed dialogue '+(row?.id||''));
   scene.lines.push({speaker:fields[0],en:fields[1],ja:fields[2]});
  }else{
   if(!row)throw Error(f+':'+(index+1)+' scene before episode heading');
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
if(targets.length!==332)throw Error('Canonical target count '+targets.length);
for(const id of rows.keys())if(!targetById.has(id))throw Error('Unexpected episode '+id);
const comparisonKey=text=>text.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]+/gu,'');
function readThroughRevision({id,countryId}){
 if(['sn','ke','zf','za'].includes(countryId))return 'R42';
 if(['ee','us'].includes(countryId))return 'R41';
 if(['bo','we'].includes(countryId))return 'R40';
 if(['mx','pe'].includes(countryId))return 'R39';
 if(['ma','eg'].includes(countryId))return 'R38';
 if(['np','tr'].includes(countryId))return 'R37';
 if(countryId==='vn'||['sg-11','sg-12','in-08','in-09','in-10','in-11','in-12','in-13','in-14'].includes(id))return 'R36';
}
const readThroughRevisions=new Map(targets.map(e=>[e.id,readThroughRevision(e)]));
const ledgerEpisodeIds=new Set(fs.readFileSync(path.join(dir,'continuity-ledger.md'),'utf8').split(/\r?\n/).flatMap(line=>{
 const [,id,note]=line.split('|');
 return id&&note?.trim()?[id]:[];
}));
const dialogueOwners={en:new Map(),ja:new Map()};
const sceneOwners=new Map();
for(const e of targets){
 const row=rows.get(e.id);
 if(!row)throw Error('Missing '+e.id);
 if(e.number>=291){
  const pairs=row.scenes.reduce((n,s)=>n+s.lines.length,0);
  const narration=row.scenes.reduce((n,s)=>n+s.text.length,0);
  if(row.status!=='script'||row.scenes.length<8||pairs<15||narration<700){
   throw Error('R35 coverage '+e.id+' ('+row.scenes.length+' scenes, '+pairs+' pairs, '+narration+' narration characters)');
  }
 }
 for(const [sceneIndex,{text}] of row.scenes.entries()){
  const location=e.id+' scene '+(sceneIndex+1);
  if(text.length<10)throw Error('Short scene '+location);
  const key=comparisonKey(text);
  if(sceneOwners.has(key))throw Error('Duplicate scene narration '+sceneOwners.get(key)+' / '+location);
  sceneOwners.set(key,location);
 }
 for(const [sceneIndex,scene] of row.scenes.entries())for(const [lineIndex,line] of scene.lines.entries()){
  const location=e.id+' scene '+(sceneIndex+1)+' line '+(lineIndex+1);
  for(const language of ['en','ja']){
   const key=comparisonKey(line[language]);
   const owner=dialogueOwners[language].get(key);
   const revision=readThroughRevisions.get(e.id)||readThroughRevisions.get(owner?.id);
   if(owner&&revision){
    throw Error(revision+' repeated '+language+' dialogue '+owner.location+' / '+location);
   }
   if(!owner)dialogueOwners[language].set(key,{id:e.id,location});
  }
 }
}
const scriptDigest=row=>createHash('sha256').update(JSON.stringify({id:row.id,title:row.title,scenes:row.scenes})).digest('hex');
for(const [id,revision] of readThroughRevisions){
 if(!revision)continue;
 const row=rows.get(id);
 const lines=row.scenes.flatMap(scene=>scene.lines);
 const narration=row.scenes.reduce((n,scene)=>n+scene.text.length,0);
 const [minimumPairs,minimumNarration]=revision==='R36'?[15,700]:[16,740];
 if(row.status!=='script'||row.scenes.length<8||lines.length<minimumPairs||narration<minimumNarration){
  throw Error(revision+' coverage '+id+' ('+row.scenes.length+' scenes, '+lines.length+' pairs, '+narration+' narration characters)');
 }
 if(['R40','R41','R42'].includes(revision)&&!ledgerEpisodeIds.has(id))throw Error('Missing '+revision+' continuity note '+id);
 if(row.scenes.filter(scene=>scene.lines.length>0).length<Math.ceil(row.scenes.length/2))throw Error(revision+' dialogue missing from scenes '+id);
 if(new Set(lines.map(line=>line.speaker.replace(/[（(][^）)]*[）)]$/u,''))).size<2)throw Error(revision+' missing distinct speakers '+id);
 for(const [sceneIndex,scene] of row.scenes.entries())for(const [lineIndex,line] of scene.lines.entries()){
  const location=id+' scene '+(sceneIndex+1)+' line '+(lineIndex+1);
  if(!/^[\p{L}\p{N}・.（）()\- ]+$/u.test(line.speaker))throw Error(revision+' invalid speaker '+location);
  if(line.ja.length>45&&line.ja.length>line.en.length*1.3)throw Error(revision+' probable narrative inside dialogue '+location);
 }
}
if(process.argv[2]==='--check-manuscript'){
 console.log(JSON.stringify(targets.map(({id})=>{
  const row=rows.get(id);
  return {id,status:row.status,source:row.source,scriptSha256:scriptDigest(row)};
 })));
 process.exit(0);
}
const clean=targets.map(e=>{
 const row=rows.get(e.id);if(!row)throw Error('Missing '+e.id);
 if(row.source&&!sourceNotes[row.source])throw Error('Missing source '+row.source);
 if(row.status==='script'){
  const deepened=new Set(['th','kh','mx','in','vn','np','tr','ma','eg','pe','bo','we','ee','us','sn','ke','zf','za','mg','br','ar','cl','nz','au','tw','uz','neva','oman','fr','es']).has(e.countryId);
  if(row.scenes.length<(deepened?5:4)||row.scenes.reduce((n,s)=>n+s.lines.length,0)<(deepened?8:6))throw Error('Script insufficient '+e.id);
 }
 const scriptSha256=scriptDigest(row);
 // Art evidence is tied to a script digest, with real versioned file checks.
 const validateAsset=(a,pattern)=>{
  if(!a||typeof a.path!=='string'||!pattern.test(a.path)||!/^[a-f0-9]{64}$/.test(a.sha256||''))throw Error('Invalid asset path/hash '+e.id);
  if(createHash('sha256').update(fs.readFileSync(path.join(base,a.path))).digest('hex')!==a.sha256)throw Error('Asset checksum '+e.id+' '+a.path);
 };
 const panelMapping=(scenes,assets,strict)=>{
  const flat=Array.isArray(scenes)?scenes.flat():[];
  if(!flat.length||!scenes.every(s=>Array.isArray(s)&&s.length)||flat.some((p,i)=>p.panel!==i+1||typeof p.alt!=='string'||!p.alt.trim()))throw Error('Scene panels '+e.id);
  if(strict&&scenes.length!==row.scenes.length)throw Error('Scene count '+e.id);
  if(assets){
   if(!Array.isArray(assets)||assets.length!==flat.length||new Set(assets.map(a=>a.path)).size!==assets.length)throw Error('Panel assets '+e.id);
   assets.forEach((a,i)=>{
    validateAsset(a,assetPath);
    if(a.panel!==i+1||!Number.isInteger(a.width)||!Number.isInteger(a.height)||a.width<900||a.height<600)throw Error('Panel dimensions '+e.id);
   });
   return scenes.map(s=>s.map(p=>{const a=assets[p.panel-1];return {...p,path:a.path.slice('rewrite/'.length),width:a.width,height:a.height};}));
  }
  return scenes;
 };
 const proof=proofManifest.episodes[e.id];
 let artProof,art,recording,artReview;
 if(proof){
  if(proof.verified!==false||!proof.notes)throw Error('Invalid art proof '+e.id);
  for(const a of proof.archive||[]){if(a.verified!==false)throw Error('Invalid proof archive '+e.id);validateAsset(a,assetPath);}
  const current=proof.scriptSha256===scriptSha256;
  if(proof.format==='panels'){
   const scenes=panelMapping(proof.scenes,proof.assets,current);
   if(current)artProof={format:'panels',scenes};
  }else{
   validateAsset(proof,assetPath);
   const scenes=panelMapping(proof.scenes,null,current);
   if(proof.columns!==2||![3,4].includes(proof.rows)||scenes.flat().length!==proof.columns*proof.rows)throw Error('Proof grid '+e.id);
   const width=proof.width||1024,height=proof.height||1536;
   if(!Number.isInteger(width)||!Number.isInteger(height)||width<900||height<1000)throw Error('Proof grid size '+e.id);
   if(current)artProof={format:'grid',path:proof.path.slice('rewrite/'.length),columns:proof.columns,rows:proof.rows,width,height,scenes};
  }
 }
 const release=releaseManifest.episodes[e.id];
 // A manifest entry refers to a specific new script revision, not the legacy comic.
 // Only explicitly verified, versioned assets earn a count; stale approvals fail the build.
 if(release){
  if(row.status!=='script'||release.scriptSha256!==scriptSha256)throw Error('Stale or invalid release '+e.id);
  checkAudioApproval(e.id,release);
  const approved=(a,kind)=>{
   if(!a)return false;
   if(a.verified!==true||!/^[a-z0-9][a-z0-9._-]*$/i.test(a.version||'')||!a.checkedAt||!Array.isArray(a.assets)||!a.assets.length||
    a.assets.some(x=>typeof x.path!=='string'||!x.path.startsWith('rewrite/versions/'+a.version+'/')||x.path.split('/').includes('..')||!/^[a-f0-9]{64}$/.test(x.sha256||'')))
    throw Error('Unverified '+kind+' '+e.id);
   for(const x of a.assets){
    if(!fs.existsSync(path.join(base,x.path))||createHash('sha256').update(fs.readFileSync(path.join(base,x.path))).digest('hex')!==x.sha256)throw Error('Missing or corrupt '+kind+' '+e.id);
   }
   if(kind==='manga'){
    art={format:'panels',scenes:panelMapping(a.scenes,a.assets,true)};
    if(a.afterDialogueScenes!==undefined){
     const after=a.afterDialogueScenes;
     if(!Array.isArray(after)||!after.length||new Set(after).size!==after.length||
        after.some(i=>!Number.isInteger(i)||i<1||!row.scenes[i-1]?.lines.length))
      throw Error('Invalid post-dialogue panel selection '+e.id);
     art.afterDialogueScenes=after;
    }
    for(const [j,panels] of art.scenes.entries()){
     // beforeLine counts dialogue turns within this scene, starting at one.
     let previous=0;
     for(const panel of panels){
      const cue=panel.beforeLine;
      if(cue!==undefined&&(!Number.isInteger(cue)||cue<1||cue>row.scenes[j].lines.length||
         panel.afterDialogue!==undefined||art.afterDialogueScenes?.includes(j+1)))
       throw Error('Invalid panel cue '+e.id);
      const slot=panel.afterDialogue?Infinity:(cue??0);
      if(slot<previous)throw Error('Panel cues out of order '+e.id);
      previous=slot;
     }
     const split=panels.findIndex(p=>p.afterDialogue!==undefined);
     if(split<0)continue;
     if(split===0||!row.scenes[j].lines.length||art.afterDialogueScenes?.includes(j+1)||
        panels.slice(split).some(p=>p.afterDialogue!==true))
      throw Error('Expected a trailing group of post-dialogue panels '+e.id);
    }
    const qa=a.artDirection;
    artReview={status:qa.status,revision:qa.revision};
    return qa.status==='pass';

   }else{
    if(!a.review||a.format!=='lines')throw Error('Missing reviewed line recording '+e.id);
    let n=0;
    const expected=row.scenes.flatMap((s,j)=>s.lines.map(l=>({lineId:e.id+'-l'+String(++n).padStart(2,'0'),sceneId:e.id+'-s'+String(j+1).padStart(2,'0'),...l})));
    if(a.assets.length!==expected.length||new Set(a.assets.map(x=>x.path)).size!==expected.length||
       new Set(a.assets.map(x=>x.sha256)).size!==expected.length)throw Error('Recording coverage '+e.id);
    const lines=a.assets.map((x,i)=>{
     const l=expected[i];
     if(!/\.(mp3|wav|ogg|m4a)$/.test(x.path)||x.lineId!==l.lineId||x.sceneId!==l.sceneId||x.speaker!==l.speaker||x.en!==l.en||x.ja!==l.ja||!Number.isFinite(x.seconds)||x.seconds<0.2)throw Error('Recording line mismatch '+e.id+' '+l.lineId);
     return {lineId:l.lineId,sceneId:l.sceneId,path:x.path.slice('rewrite/'.length),seconds:x.seconds};
    });
    recording={format:'lines',lines};
    if(a.offscreenLines!==undefined){
     const cues=a.offscreenLines;
     if(!Array.isArray(cues)||new Set(cues).size!==cues.length||
        cues.some(key=>!lines.some(l=>l.lineId===key)))throw Error('Invalid offscreen speaker '+e.id);
     recording.offscreenLines=cues;
    }
   }
   return true;
  };
  const archive=release.previousManga||[];
  if(new Set(archive.map(x=>x.version)).size!==archive.length)throw Error('Duplicate archived manga version '+e.id);
  for(const previous of archive){
   if(!previous.version||previous.version===release.manga?.version||!previous.assets?.length||!previous.review)throw Error('Invalid prior manga '+e.id);
   for(const x of previous.assets){
    if(!x.path?.startsWith('rewrite/versions/'+previous.version+'/'))throw Error('Invalid prior manga path '+e.id);
    validateAsset(x,assetPath);
   }
  }
  const manga=approved(release.manga,'manga'), audio=approved(release.audio,'audio');
  if(artReview?.status==='recheck'&&audio)throw Error('Audio requires a fresh panel review '+e.id);
  const published=release.published===true;
  if(published&&(!manga||!audio||!release.publicCheckedAt||!/^[a-f0-9]{40}$/.test(release.publicCommit||'')||!release.publicUrl||
   release.publicUrl!=='https://djnaoyaman.github.io/bpc-site/rewrite/#'+e.id))throw Error('Incomplete public review '+e.id);
  return {...row,number:e.number,countryId:e.countryId,chapterNumber:e.chapterNumber,originalTitle:e.title,scriptSha256,...(artProof?{artProof}:{}),...(art?{art}:{}),...(artReview?{artReview}:{}),...(recording?{recording}:{}),media:{manga,audio,published}};
 }
 return {...row,number:e.number,countryId:e.countryId,chapterNumber:e.chapterNumber,originalTitle:e.title,scriptSha256,...(artProof?{artProof}:{}),media:{manga:false,audio:false,published:false}};
});
for(const id of Object.keys(proofManifest.episodes))if(!clean.some(e=>e.id===id))throw Error('Unknown proof ID '+id);
for(const id of Object.keys(releaseManifest.episodes))if(!clean.some(e=>e.id===id))throw Error('Unknown release ID '+id);
const arcs=countries.filter(c=>clean.some(e=>e.countryId===c.id)).map(c=>({id:c.id,name:c.name,chapter:c.chapter}));
const result={arcs,episodes:clean,sources:sourceNotes};
const output=path.join(base,'rewrite/data.mjs');
fs.writeFileSync(output,'// Generated from editorial/rewrite/; do not hand-edit.\nexport default '+JSON.stringify(result,null,0)+';\n');
// GitHub Pages and browsers cache ES modules independently of the HTML.
// Content-derived query versions keep prose, art and progress counts on the same release.
const rewriteDir=path.join(base,'rewrite');
const versionOf=file=>createHash('sha256').update(fs.readFileSync(path.join(rewriteDir,file))).digest('hex').slice(0,16);
function versionReference(file,pattern,replacement){
 const target=path.join(rewriteDir,file), old=fs.readFileSync(target,'utf8');
 if(!pattern.test(old))throw Error('Missing cache reference '+file);
 const next=old.replace(pattern,replacement);
 if(next!==old)fs.writeFileSync(target,next);
}
versionReference('reader.mjs',/\.\/data\.mjs\?v=[a-zA-Z0-9_-]+/, './data.mjs?v='+versionOf('data.mjs'));
versionReference('index.html',/\.\/reader\.mjs\?v=[a-zA-Z0-9_-]+/, './reader.mjs?v='+versionOf('reader.mjs'));
versionReference('index.html',/\.\/reader\.css\?v=[a-zA-Z0-9_-]+/, './reader.css?v='+versionOf('reader.css'));

const stats={episodes:clean.length,arcs:arcs.length,script:clean.filter(x=>x.status==='script').length,outline:clean.filter(x=>x.status==='outline').length,scenes:clean.reduce((n,e)=>n+e.scenes.length,0),lines:clean.reduce((n,e)=>n+e.scenes.reduce((n,s)=>n+s.lines.length,0),0),sources:Object.keys(sourceNotes).length,sourceLinkedScripts:clean.filter(e=>e.status==='script'&&e.source).length,artProofs:clean.filter(e=>e.artProof).length,newManga:clean.filter(e=>e.media.manga).length,drawnManga:clean.filter(e=>e.art).length,mangaRecheck:clean.filter(e=>e.artReview?.status==='recheck').length,newAudio:clean.filter(e=>e.media.audio).length,completePublished:clean.filter(e=>e.media.published).length};
const progress=`- 構成稿のみの話は${stats.outline}話。新脚本の漫画は${stats.drawnManga}話を作画（全コマの美術検品に合格 ${stats.newManga}話、美術再検品中 ${stats.mangaRecheck}話）。検品済みの新音声は${stats.newAudio}話、完成公開は${stats.completePublished}話。`;
const updatedReadme=readme.replace(progressLine,progress);
if(updatedReadme!==readme)fs.writeFileSync(readmePath,updatedReadme);
console.log(JSON.stringify(stats,null,2));
fs.writeFileSync(path.join(base,'rewrite/status.json'),JSON.stringify(stats,null,2)+'\n');
const completed=clean.filter(e=>e.status==='script').map(e=>e.id);
fs.writeFileSync(path.join(base,'lib/rewrite-link.mjs'),`// Generated by build-backpackers-rewrite.mjs\nconst scripts = new Set(${JSON.stringify(completed)});\nexport function rewriteLink(e){ if(!e||e.number>332||e.number<1)return ''; const url='/bpc-site/rewrite/#'+encodeURIComponent(e.id); const label=scripts.has(e.id)?'改稿脚本を読む（日英対訳）':'新しい物語の構成稿を見る'; return '<p class="reader-rewrite"><a class="text-link" href="'+url+'">'+label+' →</a></p>'; }\n`);

// Read-only gallery of editorial costume studies, never a completion count.
const costumeStudies=JSON.parse(fs.readFileSync(path.join(dir,'costume-studies.json'),'utf8'));
const escHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const studyEntries=Object.entries(costumeStudies.studies).sort(([a],[b])=>clean.find(x=>x.id===a).number-clean.find(x=>x.id===b).number);
const cards=(latest)=>studyEntries.flatMap(([id,s])=>latest?(s.designRevision==='runway-20261227'?[[id,s]]:[]):[...(s.designRevision!=='runway-20261227'?[[id,s]]:[]),...(s.previousVersions||[]).map(v=>[id,v])]).map(([id,s])=>{
 const e=clean.find(e=>e.id===id);if(!e||s.status!=='draft')throw Error('Invalid costume study '+id);
 const arc=arcs.find(a=>a.id===e.countryId);
 if(!s.path.startsWith('rewrite/versions/')||s.path.includes('..'))throw Error('Invalid costume path '+id);
 const src=escHTML(s.path.slice(8));
 const viewNames={front:'正面',left:'左側面',right:'右側面',back:'背面'};
 if(s.viewOrder&&(!Array.isArray(s.viewOrder)||s.viewOrder.length!==4||new Set(s.viewOrder).size!==4||s.viewOrder.some(v=>!Object.hasOwn(viewNames,v))||s.viewOrder[0]!=='front'))throw Error('Invalid turnaround order '+id);
 const views=s.viewOrder?.map(v=>viewNames[v]).join(' → ');
 return `<article class="study-card"><a class="study-image" href="${src}" aria-label="${escHTML(s.name)}の研究画像を拡大"><img src="${src}" width="${Number(s.width)}" height="${Number(s.height)}" loading="lazy" decoding="async" alt="${escHTML(s.name)}の衣装研究。${views?escHTML(views):'全身の輪郭と前後・側面の比較。'}"></a><div class="study-caption"><p class="study-region">${escHTML(arc.name)}</p><h2>${escHTML(s.name)}</h2>${s.designSummary?'<p>'+escHTML(s.designSummary)+'</p>':''}<p><a href="./#${id}">登場する脚本を読む</a></p><details><summary>検品記録・参照ID</summary>${views?'<p>左から ' + escHTML(views)+'</p>':''}<p>${escHTML(s.review)}</p><p>${escHTML(s.references.join(' / '))}</p></details></div></article>`;
}).join('\n');
fs.writeFileSync(path.join(base,'rewrite/costumes.html'),`<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>ヴィランの衣装研究 | バックパッカーズシンドローム</title><link rel="stylesheet" href="./reader.css?v=${versionOf('reader.css')}"></head><body>
<a href="#main" class="skip">本文へ</a><header class="site-head"><a href="../" aria-label="Road Talk ホーム"><img src="https://djnaoyaman.github.io/bpc-images/assets/road-talk.svg" width="181" height="42" alt="ROAD TALK"></a><nav aria-label="読書"><a href="./">改稿版の目次</a><a href="../journeys/">公開済み漫画</a></nav></header>
<main id="main" class="study-gallery" tabindex="-1"><header class="study-heading"><h1>ヴィランの衣装研究</h1><p class="lead">ランウェイのように、服そのものが人物を語る。</p><p>2026年12月27日の再設計研究稿。画像を選ぶと全体を拡大できます。既刊漫画とは別の制作研究であり、最終衣装とは異なる場合があります。</p></header><div class="study-grid">${cards(true)}</div><details class="study-archive"><summary>先行研究稿・旧版（比較用）</summary><div class="study-grid">${cards(false)}</div></details></main><footer><a href="./">改稿版の目次</a><p>MINA / Conversations on the Road</p></footer></body></html>\n`);

// Keep unassigned production audition cues tied to the current manuscript.
execFileSync(process.execPath,[path.join(base,"scripts/build-backpackers-voice-catalog.mjs")],{stdio:"inherit"});
