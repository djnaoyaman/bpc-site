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
 if(id.startsWith('au-')){
  if(speaker==='カメラの男')return '二針';
  if(speaker==='旅人')return 'ブロークンヒルの上段の旅人';
  if(speaker==='客')return '八つの鍋の女性';
  if(speaker==='父')return 'ネルの父';
  if(speaker==='叔母')return 'ネルの叔母';
  if(speaker==='青年')return '鍋の女性の息子';
 }
 if(id==='ma-01' && speaker==='主人'){
  if(sceneIndex===3 || sceneIndex===4)return 'フェズの茶屋の主人';
  throw Error('Review Fes tea host casting in scene '+(sceneIndex+1));
 }
 if(id==='ma-03' && speaker==='客'){
  if(sceneIndex===3)return '椀を持った女性客';
  throw Error('Review Fes pottery customer in scene '+(sceneIndex+1));
 }
 if(id==='ma-03' && speaker==='店主'){
  if(sceneIndex===6)return 'フェズの陶器店主';
  throw Error('Review Fes pottery shopkeeper in scene '+(sceneIndex+1));
 }
 if(id==='ma-03' && speaker==='売り子'){
  if(sceneIndex===5)return 'フェズの陶器店の売り子';
  throw Error('Review Fes pottery assistant in scene '+(sceneIndex+1));
 }
 const chapterRoles={"neva":{"案内係":"ネヴァの案内係","客":"ネヴァの傘の客","観客":"赤ん坊を抱く観客","子ども":"ネヴァの男の子","店員":"ネヴァのパン屋","宿の人":"ネヴァの宿の人","果物売り":"ネヴァの果物売り"},"oman":{"店主":"スールの店主","客":"スールの鉛筆の男","隣の客":"スールの隣室の客","食堂の男":"スールの食堂の男","父親":"娘をもつ見学者","来訪者":"スールの中央の見学者","サルマ":"スールのサルマ","ラシド":"スールのラシド"},"fr":{"店員":"ドールの店員","常連客":"ドールの常連客","連れの男":"ドールの監督"},"es":{"ラシド":"スールのラシド","客":"東京の鞄の客","オリオル":"オリオル"},"ma":{"若者":"フェズの見習い"}};
 const chapter=id.split('-')[0];
 const suffix=speaker.match(/（(?:メッセージ|通話|電話|音声|小声)）$/u)?.[0]??'';
 const root=suffix?speaker.slice(0,-suffix.length):speaker;
 if(chapterRoles[chapter]?.[root])return chapterRoles[chapter][root]+suffix;
 if(id!=='vn-01')return speaker;
 if(speaker==='客'){
  if(sceneIndex===0)return '湖畔の客';
  if(sceneIndex===5)return '扇風機の客';
 }else if(speaker==='店主'){
  if(sceneIndex===1||sceneIndex===2)return '湖畔の店主';
 }else return speaker;
 throw Error('Review Hanoi casting for '+speaker+' in scene '+(sceneIndex+1));
}
