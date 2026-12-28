// Scene indices are zero-based. Printed dialogue labels do not identify every role.
export function recordingRole(id,sceneIndex,speaker){
 if(id!=='vn-01')return speaker;
 if(speaker==='客'){
  if(sceneIndex===0)return '湖畔の客';
  if(sceneIndex===5)return '扇風機の客';
 }else if(speaker==='店主'){
  if(sceneIndex===1||sceneIndex===2)return '湖畔の店主';
 }else return speaker;
 throw Error('Review Hanoi casting for '+speaker+' in scene '+(sceneIndex+1));
}
