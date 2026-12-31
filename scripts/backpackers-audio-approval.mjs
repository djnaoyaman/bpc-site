// Only public release metadata belongs here. Private listening notes stay outside git.
// This structural check cannot establish that someone really listened or owns rights.
import {createHash} from 'node:crypto';

export function mediaDigest(release) {
 const binding = [release.scriptSha256,release.manga.version,release.manga.afterDialogueScenes??[],
  release.manga.scenes.map(scene=>scene.map(p=>p.beforeLine===undefined?[p.panel,!!p.afterDialogue]:[p.panel,!!p.afterDialogue,p.beforeLine])),
  release.manga.assets.map(p=>[p.panel,p.sha256]),release.audio.version,
  release.audio.assets.map(c=>[c.lineId,c.sceneId,c.path,c.sha256,c.seconds])];
 return createHash('sha256').update(JSON.stringify(binding)).digest('hex');
}

export function checkAudioApproval(id,release) {
 const a=release.audio, m=release.manga;
 if(a==null)return;
 const qa=a.approval;
 if(a.verified!==true||a.format!=='lines'||typeof a.review!=='string'||!a.review.trim()||
    /private stage|not.approv|still required|pending/i.test(a.review)||
    typeof a.checkedAt!=='string'||!Number.isFinite(Date.parse(a.checkedAt))||
    !m?.verified||m.artDirection?.status!=='pass'||m.artDirection.version!==m.version||
    qa?.independentListeners!==2||qa.cast!==true||qa.rights!==true||
    qa.pronunciation!==true||qa.performance!==true||qa.sync!==true||
    !Array.isArray(a.assets)||!a.assets.length||!Array.isArray(qa?.lines)||
    qa.lines.length!==a.assets.length||qa.mediaSha256!==mediaDigest(release))
  throw Error('Incomplete final audio approval '+id);
 for(const [i,c] of a.assets.entries()){
  const line=id+'-l'+String(i+1).padStart(2,'0');
  const prefix='rewrite/versions/'+a.version+'/'+line+'.';
  if(qa.lines[i]!==line||c.lineId!==line||!Number.isFinite(c.seconds)||c.seconds<.2||
     !/^[a-f0-9]{64}$/.test(c.sha256)||!/^[a-z0-9][a-z0-9._-]*$/i.test(a.version)||
     !['wav','mp3','ogg','m4a'].some(ext=>c.path===prefix+ext))
   throw Error('Invalid approved audio line '+line);
 }
}
