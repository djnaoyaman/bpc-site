// Scene indices are zero-based. Printed dialogue labels do not identify every role.
const episodeCast={
 "th-06": {
  "船員": {
   "1": "花市場の頭巾の船員",
   "2": "花市場で地図を指す男性",
   "3": "花市場の帽子の船員"
  }
 },
 "kh-01": {
  "受付係": "シェムリアップの宿の受付",
  "案内人": "アンコールの案内人"
 },
 "kh-02": {
  "受付係": "バッタンバンの宿の受付"
 },
 "kh-03": {
  "受付係": "バッタンバンの宿の受付",
  "店主": "バッタンバンの食堂の店主"
 },
 "kh-05": {
  "運転手": "トゥクトゥクの運転手"
 },
 "kh-06": {
  "家主": "上映会の中庭の家主"
 },
 "kh-07": {
  "家主": "上映会の中庭の家主",
  "男性": "門で雨宿りをした男性"
 },
 "kh-09": {
  "店員": "市場の果物の売り手",
  "撮影者": "桟橋の写真の撮影者"
 },
 "kh-10": {
  "家主": "上映会の中庭の家主",
  "男性": "門で雨宿りをした男性",
  "友人": "きしむ椅子を気に入った友人"
 },
 "kh-11": {
  "客": {
   "1": "市場の場面で声を上げた父親",
   "3": "上映会の最後列の男性",
   "7": "市場の場面で声を上げた父親"
  },
  "子ども": "市場の場面で父をたしなめる息子",
  "撮影者": "桟橋の写真の撮影者"
 },
 "kh-12": {
  "店主": "バッタンバンの食堂の店主"
 },
 "in-01": {
  "宿の人": "デリーの予約先の宿の人"
 },
 "in-02": {
  "店主": "ジャイプールの茶屋の店主",
  "客": "ジャイプールの自転車屋"
 },
 "in-08": {
  "演奏家": "リハーサルの弦奏者",
  "宿の人": "ジャイサルメールの宿の人"
 },
 "in-09": {
  "運転手": "機材搬送の運転手"
 },
 "in-10": {
  "男": "鍵穴を照らしてもらう住人",
  "旅行者": "古い案内を持つ旅行者",
  "客": "階段前の白髪の女性客",
  "青年": "路地で交代する青年"
 },
 "in-11": {
  "歌い手": "最後に駆けつけた歌い手"
 },
 "in-12": {
  "男": "手押し車の男性"
 }
};
export function recordingRole(id,sceneIndex,speaker){
 const assignment=episodeCast[id]?.[speaker];
 if(assignment){
  if(typeof assignment==='string')return assignment;
  const role=assignment[sceneIndex+1];
  if(!role)throw Error('Review '+id+' '+speaker+' in scene '+(sceneIndex+1));
  return role;
 }
 if(speaker==='船員' && id==='th-10')return 'もう片方の箱を待つ船員';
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
 const chapterRoles={"sg":{"配達員":"ニザム","店主":"リナが撮影を頼んだ店主","旅人":"上段に移った旅人","店員":"宿近くの店員","作業員":"港の黄色い仕事着の作業員","隣の客":"チャンギの眼鏡の客","通りすがり":"シンガポールの通行人"},"th":{"係員":"ター・ティアンの係員","駅員":"北行き列車の窓口係","店主":"皿を貸す店主","担当者":"対岸の倉庫担当者","主人":"チェンマイの宿主","旅人":"ワローロット市場の旅仲間"},"neva":{"案内係":"ネヴァの案内係","客":"ネヴァの傘の客","観客":"赤ん坊を抱く観客","子ども":"ネヴァの男の子","店員":"ネヴァのパン屋","宿の人":"ネヴァの宿の人","果物売り":"ネヴァの果物売り"},"oman":{"店主":"スールの店主","客":"スールの鉛筆の男","隣の客":"スールの隣室の客","食堂の男":"スールの食堂の男","父親":"娘をもつ見学者","来訪者":"スールの中央の見学者","サルマ":"スールのサルマ","ラシド":"スールのラシド"},"fr":{"店員":"ドールの店員","常連客":"ドールの常連客","連れの男":"ドールの監督"},"es":{"ラシド":"スールのラシド","客":"東京の鞄の客","オリオル":"オリオル"},"ma":{"若者":"フェズの見習い"}};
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
