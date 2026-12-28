// Scene indices are zero-based. Printed dialogue labels do not identify every role.
export function recordingRole(id,sceneIndex,speaker){
 if(id==='tr-09' && speaker==='旅人'){
  if(sceneIndex===0)return 'ジョー';
  if(sceneIndex===6)return 'イスタンブール行きの旅人';
  throw Error('Review coach casting in scene '+(sceneIndex+1));
 }
 if(id==='tr-10' && speaker==='旅人'){
  if(sceneIndex===0)return 'ジョー';
  throw Error('Review Göreme casting in scene '+(sceneIndex+1));
 }
 if(id==='np-07' && speaker==='宿主'){
  if(sceneIndex===2 || sceneIndex===3)return 'ディンボチェの女主人';
  throw Error('Review Dingboche casting in scene '+(sceneIndex+1));
 }
 if(id!=='vn-01')return speaker;
 if(speaker==='客'){
  if(sceneIndex===0)return '湖畔の客';
  if(sceneIndex===5)return '扇風機の客';
 }else if(speaker==='店主'){
  if(sceneIndex===1||sceneIndex===2)return '湖畔の店主';
 }else return speaker;
 throw Error('Review Hanoi casting for '+speaker+' in scene '+(sceneIndex+1));
}
