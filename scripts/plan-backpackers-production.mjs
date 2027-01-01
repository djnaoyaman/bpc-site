// Read-only production worklist. No assets, approval flags or site files are written.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {validateStoryboards} from './check-backpackers-storyboards.mjs';

export function productionPlan(sources,boards,release,auditions,digest,exists,ready={schema:1,episodes:[]}){
 const check=validateStoryboards(sources,boards);
 if(check.errors.length||check.episodes!==332)throw Error('Invalid scripts/storyboards: '+check.errors.join('; '));
 if(release.schema!==1||auditions.schema!==1||auditions.status!=='private-candidate-not-for-release'||!Array.isArray(auditions.episodes))throw Error('Invalid manifests');
 const rows=new Map(), shots=new Map(), candidates=new Map(), paths=new Set();
 for(const [file,s] of Object.entries(sources).sort(([a],[b])=>a.localeCompare(b))){
  let ep,scene;
  for(const line of s.split(/\r?\n/)){
   if(!line.trim())continue;
   if(line.startsWith('@')){
    const [id,title,source]=line.slice(1).split('|');
    ep={id,title,source:source||null,scenes:[]};rows.set(id,ep);scene=null;
   }else if(line.startsWith('>')){
    const [speaker,en,ja]=line.slice(1).split('|');
    if(!scene||!speaker||!en||!ja)throw Error('Invalid dialogue '+file+' '+ep?.id);
    scene.lines.push({speaker,en,ja});
   }else if(!line.startsWith('#')){
    scene={text:line.trim(),lines:[]};ep.scenes.push(scene);
   }
  }
 }
 for(const [file,s] of Object.entries(boards)){
  let current;
  for(const line of s.split(/\r?\n/)){
   const h=/^## ([a-z]+-\d+) .+（\d+場面）$/.exec(line);
   if(line.startsWith('## '))current=null;
   if(h){current={file,shots:[]};shots.set(h[1],current);}
   const shot=/^\d+\. (.+)$/.exec(line);
   if(current&&shot)current.shots.push(shot[1]);
  }
 }
 for(const a of auditions.episodes){
  if(!rows.has(a.id)||candidates.has(a.id))throw Error('Unknown/duplicate audition '+a.id);
  candidates.set(a.id,a);
 }
 if(candidates.size!==auditions.episodeCount||[...candidates.values()].reduce((n,a)=>n+a.lines,0)!==auditions.lines)throw Error('Audition summary count mismatch');
 for(const id of Object.keys(release.episodes))if(!rows.has(id))throw Error('Unknown release '+id);
 const jobs=[], staleCandidates=[];
 for(const [id,ep] of rows){
  const scriptSha256=digest(JSON.stringify({id,title:ep.title,scenes:ep.scenes}));
  const r=release.episodes[id], b=shots.get(id);
  let a=candidates.get(id);
  const pairs=ep.scenes.reduce((n,s)=>n+s.lines.length,0);
  if(r&&r.scriptSha256!==scriptSha256)throw Error('Stale release '+id);
  const staleAudition=!!a&&(a.scriptSha256!==scriptSha256||a.lines!==pairs);
  if(staleAudition){staleCandidates.push(id);a=null;}
  for(const part of [r?.manga,r?.audio].filter(Boolean)){
   if(!part.verified||!part.assets?.length)throw Error('Unverified manifest '+id);
   for(const asset of part.assets){
    if(!asset.path?.startsWith('rewrite/versions/'+part.version+'/')||!exists(asset.path)||paths.has(asset.path))throw Error('Missing/duplicate manifest asset '+asset.path);
    paths.add(asset.path);
   }
  }
  // These are existing manifest claims, not fresh visual/listening verification.
  const manga=r?.manga?.verified===true&&r.manga.artDirection?.status==='pass'&&r.manga.artDirection?.revision==='noir-r16';
  const audio=r?.audio?.verified===true;
  const published=r?.published===true;
  if(published&&(!manga||!audio))throw Error('Incomplete published '+id);
  if(!manga&&!b)throw Error('Missing production board '+id);
  let n=0;
  const scenes=ep.scenes.map((s,i)=>{
   const sceneId=id+'-s'+String(i+1).padStart(2,'0');
   return {sceneId,text:s.text,...(b?{shot:b.shots[i]}:{}),lines:s.lines.map(l=>({lineId:id+'-l'+String(++n).padStart(2,'0'),sceneId,...l}))};
  });
  jobs.push({id,title:ep.title,source:ep.source,scriptSha256,mangaManifestPass:manga,audioManifestPass:audio,publicManifestPass:published,privateAuditionCandidate:!!a,staleAuditionCandidate:staleAudition,scenes:ep.scenes.length,pairs,boardFile:b?.file??null,tasks:[...(!manga?['reference-lock','draw','independent-visual-review']:[]),...(!audio?(a?['retrieve-private-candidate','listen','sync']:['render-private','listen','sync']):[]),...(!published?['browser-and-release-verification']:[])],packet:scenes});
 }
 const artPriority=['eg-01','eg-02','ma-05','ma-08','ma-09'];
 const pick=ids=>jobs.filter(j=>ids.includes(j.id)&&!j.mangaManifestPass).sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id)).map(j=>j.id);
 // Recover the gap between a release commit and post-deploy confirmation.
 // Read-only. Never infer a successful deployment or manufacture an approval here.
 const verifyPublicFirst=jobs.filter(j=>j.mangaManifestPass&&j.audioManifestPass&&!j.publicManifestPass).map(j=>j.id);
 const pendingPublicChecks=verifyPublicFirst.map(id=>{
  const {scriptSha256,manga,audio}=release.episodes[id];
  return {id,scriptSha256,mangaVersion:manga.version,audioVersion:audio.version,
   panels:manga.assets.length,lines:audio.assets.length,mediaSha256:audio.approval?.mediaSha256,
   url:'https://djnaoyaman.github.io/bpc-site/rewrite/#'+id};
 });
 const completionBacklog=jobs.filter(j=>j.mangaManifestPass&&!j.audioManifestPass);
 const shortestFirst=(a,b)=>a.pairs-b.pairs||a.id.localeCompare(b.id);
 // A recent, explicitly reconciled repair may replace a stale/missing audition summary.
 // Never use this advisory queue as a release gate, work reservation, or listening record.
 if(ready.schema!==1||!Array.isArray(ready.episodes))throw Error('Invalid completion-ready inventory');
 const readyIds=new Set(), validReady=[], heldArt=[], heldReady=[], staleReady=[], completedReady=[];
 const byId=new Map(jobs.map(j=>[j.id,j]));
 for(const item of ready.episodes){
  const j=byId.get(item.id), r=release.episodes[item.id];
  if(!j||readyIds.has(item.id))throw Error('Unknown/duplicate ready candidate '+item.id);
  readyIds.add(item.id);
  if(item.held!==undefined&&typeof item.held!=='boolean')throw Error('Invalid candidate hold '+item.id);
  if(j.scriptSha256!==item.scriptSha256||r?.manga?.version!==item.mangaVersion||j.pairs!==item.lines){staleReady.push(item.id);continue;}
  if(!j.mangaManifestPass){
   if(item.held&&r?.manga?.artDirection?.status==='recheck'){
    heldArt.push(item.id);
    j.tasks=['repair-current-panels','independent-visual-review','await-audio-review','browser-and-release-verification'];
   }else staleReady.push(item.id);
   continue;
  }
  if(j.audioManifestPass){completedReady.push(item.id);continue;}
  // A hold applies only to this current script, manga version and line count.
  if(item.held){
   heldReady.push(item.id);
   j.tasks=['await-audio-review','browser-and-release-verification'];
   continue;
  }
  // The historical audition list can predate the latest synchronized take.
  j.currentTakeReconciled=true;
  j.tasks=['retrieve-private-candidate','listen','sync','browser-and-release-verification'];
  validReady.push(j);
 }
 // The first gap matters to readers following the story in sequence.
 // Prioritize it only within the reconciled, unheld listening candidates.
 const firstGap=jobs.find(j=>!j.publicManifestPass);
 const nextInStory=(a,b)=>Number(b===firstGap)-Number(a===firstGap)||shortestFirst(a,b);
 const readyFirst=validReady.sort(nextInStory).map(j=>j.id), readySet=new Set([...readyFirst,...heldReady]);
 const firstAudio=[...readyFirst,...completionBacklog.filter(j=>j.privateAuditionCandidate&&!readySet.has(j.id)).sort(shortestFirst).map(j=>j.id)];
 const renderWithMangaFirst=completionBacklog.filter(j=>!j.privateAuditionCandidate&&!readySet.has(j.id)).sort(shortestFirst).map(j=>j.id);
 const completionBatches=[];
 for(let i=0;i<readyFirst.length;i+=4){
  const ids=readyFirst.slice(i,i+4);
  completionBatches.push({ids,dialogueLines:ids.reduce((n,id)=>n+byId.get(id).pairs,0),status:'needs-current-private-bytes-and-two-independent-listeners'});
 }
 const firstArt=pick(artPriority);
 const art=jobs.filter(j=>!j.mangaManifestPass&&!firstArt.includes(j.id)).map(j=>j.id);
 const candidateAudio=jobs.filter(j=>!heldArt.includes(j.id)&&!j.mangaManifestPass&&j.privateAuditionCandidate&&!j.audioManifestPass).map(j=>j.id);
 const render=jobs.filter(j=>!heldArt.includes(j.id)&&!j.mangaManifestPass&&!j.privateAuditionCandidate&&!j.audioManifestPass).map(j=>j.id);
 return {schema:1,warning:'Read-only queue; manifest status only. Private candidates are not accepted audio. Rendering, independent visual review, listening, browser testing and release are separate gates.',counts:{episodes:jobs.length,scenes:check.scenes,lines:check.lines,mangaManifestPass:jobs.filter(j=>j.mangaManifestPass).length,audioManifestPass:jobs.filter(j=>j.audioManifestPass).length,privateAuditionCandidate:jobs.filter(j=>j.privateAuditionCandidate).length,rawAuditionSummary:candidates.size,staleAuditionCandidate:staleCandidates.length,mangaOnly:completionBacklog.length,publicManifestPass:jobs.filter(j=>j.publicManifestPass).length,boardEpisodes:check.boardEpisodes,boardScenes:check.boardScenes},pendingPublicChecks,completionBatches,lanes:{verifyPublicFirst,heldAudioDuringArtRepair:heldArt,repairedCandidateFirst:readyFirst,heldReadyCandidates:heldReady,staleReadyCandidates:staleReady,completedReadyCandidates:completedReady,listenAndSyncFirst:firstAudio,drawFirst:firstArt,drawRemaining:art,listenAndSyncRemaining:candidateAudio,renderPrivateFirst:renderWithMangaFirst,renderPrivateRemaining:render,quarantinedStaleCandidates:staleCandidates},jobs};
}
// Regression cases exercise existing data without touching the source or manifests.
export function selfTestProductionPlan(sources,boards,release,auditions,digest,exists,ready={schema:1,episodes:[]}){
 const valid=productionPlan(sources,boards,release,auditions,digest,exists,ready);
 const clone=x=>JSON.parse(JSON.stringify(x));
 const expectError=(label,fn,pattern)=>{
  try{fn();}catch(e){if(pattern.test(String(e.message)))return label;throw e;}
  throw Error('Expected rejection: '+label);
 };
 const check=(b,r,a,x=exists,y=ready)=>productionPlan(sources,b,r,a,digest,x,y);
 const bkey=Object.keys(boards).find(k=>valid.jobs.some(j=>!j.mangaManifestPass&&j.boardFile===k));
 const rid=Object.keys(release.episodes).find(id=>release.episodes[id].manga?.assets?.length);
 const missing={...boards};delete missing[bkey];
 const staleR=clone(release);staleR.episodes[rid].scriptSha256='0'.repeat(64);
 const staleA=clone(auditions);staleA.episodes[0].scriptSha256='0'.repeat(64);
 const dupA=clone(auditions);dupA.episodes.push(dupA.episodes[0]);
 const countA=clone(auditions);countA.lines++;
 const path0=release.episodes[rid].manga.assets[0].path;
 const fake=clone(release);delete fake.episodes[rid].audio;fake.episodes[rid].published=true;
 const tests=[
  expectError('missing board',()=>check(missing,release,auditions),/Missing production board/),
  expectError('stale release',()=>check(boards,staleR,auditions),/Stale release/),

  expectError('duplicate candidate',()=>check(boards,release,dupA),/duplicate audition/),
  expectError('wrong candidate count',()=>check(boards,release,countA),/count mismatch/),
  expectError('missing asset',()=>check(boards,release,auditions,p=>p!==path0&&exists(p)),/Missing\/duplicate manifest asset/),
  expectError('premature release',()=>check(boards,fake,auditions),/Incomplete published/),
  expectError('duplicate board',()=>check({...boards,duplicate:boards[bkey]},release,auditions),/repeated board/)
 ];
 const quarantined=check(boards,release,staleA), staleId=staleA.episodes[0].id;
 if(!quarantined.lanes.quarantinedStaleCandidates.includes(staleId)||quarantined.jobs.find(j=>j.id===staleId).privateAuditionCandidate)throw Error('Stale candidate not isolated');
 tests.push('stale candidate quarantined; no acceptance');
 const lanes=valid.lanes, actual=[...lanes.listenAndSyncFirst,...lanes.renderPrivateFirst,...lanes.heldReadyCandidates], expected=valid.jobs.filter(j=>j.mangaManifestPass&&!j.audioManifestPass).map(j=>j.id);
 if(new Set(actual).size!==actual.length||JSON.stringify(actual.sort())!==JSON.stringify(expected.sort()))throw Error('Completion queue not exact');
 tests.push('all manga-only episodes in active or held lanes exactly once');
 if(valid.counts.rawAuditionSummary!==valid.counts.privateAuditionCandidate+valid.counts.staleAuditionCandidate)throw Error('Quarantine count mismatch');
 tests.push('candidate inventory conservation');
 const waiting=valid.jobs.filter(j=>!j.mangaManifestPass&&release.episodes[j.id]?.manga?.artDirection?.status==='recheck'&&ready.episodes.some(e=>e.id===j.id&&e.held&&e.mangaVersion===release.episodes[j.id].manga.version&&e.scriptSha256===j.scriptSha256&&e.lines===j.pairs));
 const audioQueue=[...actual,...lanes.listenAndSyncRemaining,...lanes.renderPrivateRemaining];
 if(waiting.length!==lanes.heldAudioDuringArtRepair.length||waiting.some(j=>!lanes.heldAudioDuringArtRepair.includes(j.id)||audioQueue.includes(j.id)||j.tasks.includes('listen')||j.tasks.includes('render-private')||![...lanes.drawFirst,...lanes.drawRemaining].includes(j.id)))throw Error('Audio hold lost during art repair');
 tests.push('current audio stays out of both queues while matching panels need repair');
 const gap=valid.jobs.find(j=>!j.publicManifestPass);
 const activeRepairs=lanes.repairedCandidateFirst;
 if(gap&&activeRepairs.includes(gap.id)&&activeRepairs[0]!==gap.id)throw Error('Skipped opening gap');
 if(ready.episodes.some(e=>e.held&&activeRepairs.includes(e.id)))throw Error('Requeued held take');
 tests.push('earliest gap leads only when ready and unheld');
 const open=valid.jobs.find(j=>j.mangaManifestPass&&!j.audioManifestPass&&!j.privateAuditionCandidate);
 const done=valid.jobs.find(j=>j.publicManifestPass)??valid.jobs.find(j=>j.audioManifestPass);
 const item=j=>({id:j.id,scriptSha256:j.scriptSha256,mangaVersion:release.episodes[j.id].manga.version,lines:j.pairs});
 if(done){
  const candidate=clone(release);
  candidate.episodes[done.id].published=false;
  const resumed=check(boards,candidate,auditions,exists,ready);
  const ids=resumed.lanes.verifyPublicFirst;
  const entry=resumed.pendingPublicChecks.filter(x=>x.id===done.id);
  const expected=resumed.jobs.filter(j=>j.mangaManifestPass&&j.audioManifestPass&&!j.publicManifestPass).map(j=>j.id);
  if(ids.join()!==expected.join()||entry.length!==1||entry[0].lines!==candidate.episodes[done.id].audio.assets.length||
     entry[0].mangaVersion!==candidate.episodes[done.id].manga.version||entry[0].audioVersion!==candidate.episodes[done.id].audio.version||
     resumed.jobs.find(j=>j.id===done.id).tasks.join()!=='browser-and-release-verification'||
     valid.jobs.some(j=>j.publicManifestPass&&valid.lanes.verifyPublicFirst.includes(j.id)))throw Error('Post-deploy recovery mismatch');
  tests.push('post-deploy recovery exact, no duplicate production, no automatic completion');
 }
 if(open&&done){
  const fixture={schema:1,episodes:[item(open),item(done)]};
  const repaired=check(boards,release,auditions,exists,fixture);
  if(repaired.lanes.listenAndSyncFirst[0]!==open.id||repaired.lanes.renderPrivateFirst.includes(open.id)||!repaired.lanes.completedReadyCandidates.includes(done.id))throw Error('Repair precedence or completed exclusion');
  const repairJob=repaired.jobs.find(j=>j.id===open.id), repairTasks=repairJob.tasks;
  if(!repairJob.currentTakeReconciled||repairTasks.includes('render-private')||!repairTasks.includes('retrieve-private-candidate'))throw Error('Duplicate rendering requested for existing take');
  tests.push('current repair overrides old inventory; published repair excluded');
  const stale=clone(fixture);stale.episodes[0].mangaVersion+='-old';
  const rejected=check(boards,release,auditions,exists,stale);
  if(!rejected.lanes.staleReadyCandidates.includes(open.id)||!rejected.lanes.renderPrivateFirst.includes(open.id))throw Error('Stale ready metadata not isolated');
  tests.push('old manga version cannot prioritize a repair');
  const hold=j=>({...item(j),held:true});
  const pending=valid.jobs.find(j=>j.mangaManifestPass&&!j.audioManifestPass&&j.privateAuditionCandidate);
  const held=[open,...(pending?[pending]:[])];
  const paused=check(boards,release,auditions,exists,{schema:1,episodes:[...held.map(hold),hold(done)]});
  const active=[...paused.lanes.listenAndSyncFirst,...paused.lanes.renderPrivateFirst,...paused.completionBatches.flatMap(b=>b.ids)];
  if(paused.lanes.heldReadyCandidates.join(',')!==held.map(j=>j.id).join(',')||!paused.lanes.completedReadyCandidates.includes(done.id)
     ||active.includes(done.id)||held.some(j=>active.includes(j.id)||paused.jobs.find(x=>x.id===j.id).tasks.join(',')!=='await-audio-review,browser-and-release-verification'))throw Error('Hold isolation or completed exclusion');
  tests.push('current holds block listening, rendering and batches; completed candidates stay excluded');
  for(const [key,value] of [['scriptSha256','0'.repeat(64)],['mangaVersion','old'],['lines',open.pairs+1]]){
   const staleHold=check(boards,release,auditions,exists,{schema:1,episodes:[{...hold(open),[key]:value}]});
   if(staleHold.lanes.heldReadyCandidates.length||!staleHold.lanes.staleReadyCandidates.includes(open.id)||!staleHold.lanes.renderPrivateFirst.includes(open.id))throw Error('Stale hold blocked work: '+key);
  }
  tests.push('changed script, manga or line count invalidates hold');
  tests.push(expectError('active and held duplicate',()=>check(boards,release,auditions,exists,{schema:1,episodes:[item(open),hold(open)]}),/duplicate ready candidate/));
  tests.push(expectError('invalid hold',()=>check(boards,release,auditions,exists,{schema:1,episodes:[{...item(open),held:'false'}]}),/Invalid candidate hold/));
  tests.push(expectError('duplicate repair',()=>check(boards,release,auditions,exists,{schema:1,episodes:[item(open),item(open)]}),/duplicate ready candidate/));
 }
 if(valid.completionBatches.some(b=>b.ids.length>4)||valid.completionBatches.flatMap(b=>b.ids).join(',')!==valid.lanes.repairedCandidateFirst.join(','))throw Error('Repair batch bounds');
 tests.push('repair batches bounded and exact');
 return {passed:tests.length,tests};
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const base=fileURLToPath(new URL('../',import.meta.url)),dir=path.join(base,'editorial/rewrite');
 const files=fs.readdirSync(dir);
 const read=pattern=>Object.fromEntries(files.filter(f=>pattern.test(f)).map(f=>[f,fs.readFileSync(path.join(dir,f),'utf8')]));
 const json=f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'));
 const latest=files.filter(f=>/^r\d+-neural-audition-summary\.json$/.test(f)).sort((a,b)=>Number(b.match(/^r(\d+)/)[1])-Number(a.match(/^r(\d+)/)[1]))[0];
 if(!latest)throw Error('Missing private audition summary');
 const args=[read(/^\d\d-.*\.txt$/),read(/^r\d+-storyboards\.md$/),json('release-manifest.json'),json(latest),s=>createHash('sha256').update(s).digest('hex'),p=>fs.existsSync(path.join(base,p)),files.includes('completion-ready.json')?json('completion-ready.json'):{schema:1,episodes:[]}];
 if(process.argv.includes('--self-test')){console.log(JSON.stringify(selfTestProductionPlan(...args),null,2));process.exit(0);}
 const plan=productionPlan(...args);
 const id=process.argv.find(x=>x.startsWith('--episode=') )?.slice(10);
 if(id&&!plan.jobs.some(j=>j.id===id))throw Error('Unknown episode '+id);
 if(process.argv.includes('--worklist')){const {jobs,...worklist}=plan;console.log(JSON.stringify(worklist,null,2));process.exit(0);}
 console.log(JSON.stringify(id?plan.jobs.find(j=>j.id===id):process.argv.includes('--packets')?plan:{...plan,jobs:plan.jobs.map(({packet,...j})=>j)},null,2));
}
