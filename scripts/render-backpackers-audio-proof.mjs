// Local, no-network dialogue timing test; never writes to release-manifest or public assets.
// Usage: node scripts/render-backpackers-audio-proof.mjs /tmp/bpc-proof sg-01 sg-02
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import data from '../rewrite/data.mjs';
import {recordingRole} from './backpackers-recording-role.mjs';
const [out,...ids]=process.argv.slice(2);
if(!out||!ids.length||new Set(ids).size!==ids.length||!ids.every(x=>/^[a-z]+-\d+$/.test(x)))throw Error('Specify a new private temporary folder and valid episode IDs.');
const root=path.resolve(out);
if(!root.startsWith(path.resolve(os.tmpdir())+path.sep)||fs.existsSync(root))throw Error('Output must be a new temporary folder outside the site.');
fs.mkdirSync(root,{recursive:false,mode:0o700});
const voiceMap={
 "ブロンクスへ乗り換える乗客":"kal16","高架下のピザ店員":"kal16","ブロンクスのレコード店主":"awb","箱の下を探す常連客":"kal16","盤を抱えた通行人":"awb","向かいの寝台の旅人":"kal16","仕事帰りのダンス客":"kal16","イマニの旧友":"slt","ダニに鍵を届けた年配の男性":"awb","八分のセットの撮影担当":"kal16","水を取りに行った友人の相方":"kal16","二番から歌った女性":"slt","東京の盤の友人":"kal16","搭乗口の後ろの乗客":"kal16","洗濯ばさみを借りた旅人":"kal16","大陸側の店から子を迎える女性":"slt","魚を売る友人":"awb","紙の魚を選んだ娘":"slt","チャーリーの船の仕事仲間":"kal16","荷車の通り道を使う近所の人":"kal16","島の会場担当":"kal16","窓枠を管理する担当":"kal16","島で椅子を貸した店主":"kal16","濡れた廊下で跳ねる子":"slt","雨の中で椅子運びを待つ人":"kal16","島の最前列の子":"slt","大陸側の前席の子":"slt","島の最前列の子の母":"slt","島の満席で待つ親":"kal16","サン＝ルイの劇団撮影担当":"kal16","舞台枠を受け取る大工":"awb","サン＝ルイを出る車の運転手":"awb","カルダモンを量る店主":"kal16","茶屋で小包を受け取る店主":"kal16","中庭の厨房の持ち主":"kal16","腕時計を気にする昼の客":"kal16","かばんを置いた老人":"awb","返金を受けた客":"kal16","朝の屋台の店の人":"slt","ハミシの知人の屋根の持ち主":"kal16","ピラウの看板に足を止めた客":"kal16",
 "クスコのパン屋の女主人":"slt","サン・ブラスの木彫職人":"awb","クスコの野菜店主":"kal16","扉の前で待った助手":"kal16","扉の管理担当者":"kal16","共用台所でパンを切る旅人":"kal16","食堂の見送りの人":"kal16","川辺の帯の売り手":"slt","クスコ空港窓口係":"kal16","クスコの延泊先の宿主":"kal16","クスコ上映会の管理者":"kal16","木彫職人の娘":"slt","木彫工房を知る観客":"kal16","エルアルト空港係員":"kal16","ラパス到着時の宿主":"kal16","コパカバーナの食堂店員":"kal16","ウユニの振替窓口係":"kal16","ウユニの宿主":"kal16","控えを握った女性の旅人":"slt","カードを配った旅人":"slt","ペルードを教える男":"awb","塩原の地元案内人":"kal16","ウユニの取引窓口係":"kal16","同じ席番号の男性客":"awb","ウユニの取引責任者":"awb","隣席でパンの写真を見せた旅人":"kal16","時計の女の子の同行者":"kal16","ロンドンの相部屋の旅人A":"kal16","ロンドンの相部屋の旅人B":"awb","横断歩道の通行人":"kal16","絵の前の老人":"awb","シャルトルの延泊受付":"kal16","上段の新しい旅人":"kal16","家族・電話の声A":"slt","家族・電話の声B":"slt","家族・電話の声C":"awb","湯沸かしをする宿の客":"kal16","スープの店の店員":"kal16","青い鳥の前の学生":"kal16","リスボンの宿の学生":"kal16","アダの町の記録担当":"kal16","茶葉をくれた出発客":"kal16","湖畔の駅で降りた乗客":"kal16","湖畔の店の人":"kal16","バスの隣席の乗客":"kal16","プリズレンの道を教えた男":"awb","プリズレンの豆料理店の人":"kal16","プリズレンの元映写技師":"awb","映画館建物の管理人":"kal16","ミラの世話になった家の息子":"awb","スコピエの洗濯かごの人":"awb","空港の列でペンを貸した乗客":"kal16",
 "ハノイの宿の受付":"awb","ハノイの列車窓口係":"kal16","リンの子ども":"slt","ホイアンの宿の母":"slt","雨合羽の母親":"slt","ダナン行き仲介窓口の男":"awb","カオラウの店主":"kal16","谷の茶屋の荷運びの男":"awb","靴下をなくした旅人":"kal16","谷の茶屋のおかみ":"slt","村の友人を訪ねる旅人":"kal16","ナムチェの宿主":"awb","ヤクのチーズの店員":"awb","鳥の絵を撮る旅行者":"awb","ディンボチェの食堂の荷運びの人":"awb","写真家の夫":"awb","山の写真を頼んだ旅人":"awb","カラキョイの搬入口係":"kal16","カドゥキョイの喫茶店主":"awb","カラキョイの隣店の人":"slt","カッパドキアの写真の旅人":"awb","イスタンブールの宿の受付":"awb","四人卓の喫茶店主":"awb","通りの自転車の人":"kal16","バスターミナルの売店員":"kal16","バスの荷物係":"kal16","ギョレメの宿主":"awb","ギョレメの通りの店主":"kal16","ギョレメの宿の娘":"slt","谷を歩く案内人":"kal16","フェズのパン屋の少年":"slt","星の板を仕入れた店主":"awb","金曜に帰る器の客":"kal16","宿のフランス人旅行者":"awb","ルクソールのサルマ":"slt","ギザの宿の主人":"awb","西岸のマリアムの友人":"slt","アスワンへ向かう旅行者":"kal16","船着き場を間違えた旅仲間":"slt","幕の支柱に手を挟まれた作業員":"awb","幕を保管した倉庫責任者":"kal16","ルクソールの宿主":"awb","満席の劇場の最後の客":"awb","隣席で芝居を見る旅人":"awb","椅子をたたいた子ども":"slt","子どもの隣で見ていた観客":"kal16","メキシコシティの売店員":"kal16","楽器店の店員":"awb","夜行バスの娘を持つ青年":"kal16","中庭で日程を教えた旅人":"awb","宿近くの店の店員":"kal16","隣の店に豆を届けた別の配達員":"kal16","エトラの料理教室の案内人":"slt","ルペのいつもの配達員":"awb","待機していた代車の運転手":"kal16","バス予約の取消窓口係":"kal16","モンテ・アルバンのみかんの旅人":"awb","宿の上段の客":"awb","織物博物館で出会った客":"awb","織物博物館係員":"kal16","昼食の隣の客":"kal16","帰宅バスの別の配達員":"kal16","荷物置き場で救助された作業員":"awb",
 "花市場の頭巾の船員":"kal16","花市場で地図を指す男性":"awb","花市場の帽子の船員":"kal16","シェムリアップの宿の受付":"slt","アンコールの案内人":"kal16","バッタンバンの宿の受付":"kal16","バッタンバンの食堂の店主":"slt","トゥクトゥクの運転手":"awb","上映会の中庭の家主":"slt","門で雨宿りをした男性":"awb","市場の果物の売り手":"awb","桟橋の写真の撮影者":"awb","きしむ椅子を気に入った友人":"kal16","市場の場面で声を上げた父親":"awb","上映会の最後列の男性":"awb","市場の場面で父をたしなめる息子":"slt","デリーの予約先の宿の人":"awb","ジャイプールの茶屋の店主":"kal16","ジャイプールの自転車屋":"awb","リハーサルの弦奏者":"slt","ジャイサルメールの宿の人":"awb","機材搬送の運転手":"kal16","鍵穴を照らしてもらう住人":"awb","古い案内を持つ旅行者":"kal16","階段前の白髪の女性客":"slt","路地で交代する青年":"kal16","最後に駆けつけた歌い手":"kal16","手押し車の男性":"awb",
 "ニザム":"kal16","リナが撮影を頼んだ店主":"kal16","上段に移った旅人":"awb","宿近くの店員":"kal16","港の黄色い仕事着の作業員":"kal16","チャンギの眼鏡の客":"kal16","シンガポールの通行人":"kal16","ター・ティアンの係員":"kal16","北行き列車の窓口係":"kal16","皿を貸す店主":"kal16","対岸の倉庫担当者":"kal16","チェンマイの宿主":"awb","ワローロット市場の旅仲間":"awb","もう片方の箱を待つ船員":"awb","ウェイク":"kal16","マイ":"slt","パット":"kal16",
 "ネヴァの案内係":"slt","ネヴァの傘の客":"slt","赤ん坊を抱く観客":"slt","ネヴァの男の子":"slt","ネヴァのパン屋":"awb","ネヴァの宿の人":"awb","ネヴァの果物売り":"kal16","スールの店主":"awb","スールの鉛筆の男":"kal16","スールの隣室の客":"awb","スールの食堂の男":"awb","娘をもつ見学者":"awb","スールの中央の見学者":"kal16","スールのサルマ":"slt","スールのラシド":"rms","ドールの店員":"awb","ドールの常連客":"awb","ドールの監督":"kal16","東京の鞄の客":"slt","オリオル":"awb","フェズの見習い":"rms",
 'ディンボチェの女主人':'slt','椅子の作り手':'slt',
 '乗客':'awb','撮影担当':'rms','通行人':'kal16','映写技師':'awb','友人':'rms','記録担当':'awb','管理人':'rms','知人':'slt',
 '老人':'awb','家族':'slt','窓口係':'kal16',
 'カストディアン':'awb','会場管理者':'awb','助手':'kal16','花屋':'slt','作業員':'kal16','観客':'awb','売り手':'awb','店の人':'slt','受付係':'slt','修理屋':'kal16',
 'ブロークンヒルの上段の旅人':'kal16','八つの鍋の女性':'slt','ネルの父':'awb','ネルの叔母':'slt','鍋の女性の息子':'rms',
 '父':'awb','叔母':'slt','新入り':'kal16','同室の青年':'kal16','朝の店の人':'slt','通りの客':'rms','来場者':'awb','パン屋':'awb','野菜売り':'awb','仲間':'kal16','見学者':'awb','案内の人':'slt','女の子':'slt','母親':'slt',
 'フェズの茶屋の主人':'awb','椀を持った女性客':'slt','フェズの陶器店主':'awb','フェズの陶器店の売り子':'rms','少年':'slt',
 'イドリス':'awb','ラシード':'kal16','型取り屋':'kal16','ヤスミン':'slt','ヤスミンの母':'slt','サミア':'slt','マリアム':'slt','ユースフ':'awb','幕屋':'kal16','大学生':'kal16','旅仲間':'awb','主人':'awb','職人':'awb','責任者':'awb',
 '湖畔の客':'awb','扇風機の客':'slt','湖畔の店主':'slt',
 'トビー':'awb','ジョー':'slt','イスタンブール行きの旅人':'slt','宿の娘':'slt','パサンの友人':'kal16','自転車の人':'kal16',
 'セリン':'slt','ケマル':'awb','引き札屋':'kal16','写真売り':'awb','テンジン':'kal16','パサン':'slt','おかみ':'slt','荷運びの人':'awb','案内人':'kal16','近所の人':'slt','受付':'awb','律':'kal16',
 'サヴィタ':'slt','係の人':'awb','ラヴィ':'kal16','演奏家':'slt','運転手':'awb','バオ':'kal16','ハー':'awb','クアン':'awb','トゥイ':'slt','ズエン':'slt','係の男':'awb','係員':'kal16','宿主':'awb','子ども':'slt','歌い手':'awb','男':'awb','旅行者':'kal16','青年':'kal16',
 'ナディア':'slt','アミーナ':'slt','ヴォラ':'slt','トヴォ':'awb','アンドレ':'awb','デーヴィ':'slt',
 '見学の子':'slt','見物客':'awb','客':'awb','店主':'kal16','拍取り':'kal16','秒針師':'kal16','宛名師':'kal16',
 'マルワーン':'awb','スイッチ':'slt','店員':'kal16','ミーラ':'slt','住人':'awb','参加者':'kal16','店の仲間':'rms','相方':'awb','宿の人':'awb','宿の客':'kal16','旅人':'awb','ナイナ':'slt','ユスフ':'awb','アワ':'slt','イドリサ':'awb','ビンタ':'slt','正面屋':'kal16',
 'ムワナイディ':'slt','ハミシ':'awb','ファリダ':'slt','鍵括り':'kal16','エリック':'awb',
 'ドーラ':'slt','タンディ':'slt','テンダイ':'awb','チャーリー':'kal16','半券屋':'kal16',
 'リライト':'slt','家主':'slt','男性':'awb','エルヴァ':'slt','マルゴ':'slt','ジョアン':'awb','ノラ':'slt','見出し屋':'awb','額縁師':'awb','アダ':'slt','エディン':'awb','ミラ':'slt','イマニ':'slt','カウント':'kal16','ダニ':'slt','ソル':'awb','レイラ':'slt','レン':'rms','マヤ':'slt','隣の客':'kal16','ノア':'awb','通りすがり':'kal16','アミル':'awb','リナ':'slt','ファリド':'awb','サム':'kal16','プリヤ':'slt','バラ':'kal16','スプール':'kal16',
 '夜渡り':'rms','ノック':'awb','ラット':'slt','スレイ・レイ':'slt','チェンダ':'slt',
 'イネス':'slt','エレナ':'slt','ルシア':'slt','ルペ':'slt','ドリフト':'slt','マーチャント':'kal16','撮影者':'awb','ヴァンナック':'kal16',
 'ピラール':'slt','ブルーノ':'awb','白抜き':'kal16','カミラ':'slt','トマス':'awb','斜度屋':'kal16','エヴァ':'slt','予報師':'kal16',
 'ネル':'slt','二針':'awb','リン':'slt','表紙屋':'awb','メイ':'kal16','ナヴォ':'awb','無地屋':'kal16','ミナ':'slt','アレックス':'awb','ヴェーラ':'slt','空席卿':'awb','ミハイル':'kal16','サルマ':'slt','白帆侯':'awb','マルタ':'slt','クレール':'slt','上映係':'slt','ハル':'awb','ベン':'kal16','配達員':'kal16'};
// Local timing proxy only. Keep canonical spellings in the manuscript and report.
const report={schema:1,cueVersion:12,verified:false,engine:'FFmpeg libflite, synthetic timing test only',warning:'Not reviewed for native pronunciation, character casting, emotional delivery, or production audio.',episodes:[]};
for(const id of ids){
 const ep=data.episodes.find(x=>x.id===id);
 if(!ep||ep.status!=='script')throw Error('Unknown script '+id);
 const sha=createHash('sha256').update(JSON.stringify({id:ep.id,title:ep.title,scenes:ep.scenes})).digest('hex');
 if(sha!==ep.scriptSha256)throw Error('Stale script '+id);
 const dir=path.join(root,id);fs.mkdirSync(dir,{mode:0o700});
 let n=0;
 const rows=[];
 let endSample=0;
 for(const [sceneIndex,scene] of ep.scenes.entries())for(const l of scene.lines){
  const lineId=id+'-l'+String(++n).padStart(2,'0'),speech=l.en.normalize('NFKC').replace(/[‘’]/g,"'").replace(/[“”]/g,'"');
  const txt=path.join(dir,lineId+'.txt'),audio=path.join(dir,lineId+'.wav');
  const spokenText=speech.replace(/\bOaxaca\b/g,'Wahaka').replace(/\bJaipur\b/g,'Jai poor')
    .replace(/\bLa Paz\b/g,'Lah Pahs')
    .replace(/\bNuptse\b/g,'Noop tsay')
    .replace(/\bAma Dablam\b/g,'Ah mah Dah blam')
    .replace(/\bPraça Cairu\b/g,'Prah sah Kye roo')
    .replace(/^R, E, N\. /,'Are. E. En. ');
  fs.writeFileSync(txt,spokenText,{mode:0o600});
  // Voice assignments are only placeholders, NOT a claim of voice identity or accent.
  const castRole=recordingRole(id,sceneIndex,l.speaker);
  const voice=voiceMap[castRole.replace(/（(?:メッセージ|通話|電話|音声|小声)）$/u,'')]||'kal16';
  // Produce WAV and analysis PCM in one pass. The independent Python checker
  // reopens the WAV and compares samples, peaks and boundaries with this report.
  // Leave headroom for resampling overshoot in both WAV and analysis PCM.
  // Slight rate offsets distinguish placeholder parts sharing flite's one female voice.
  const rateByRole={"チェンダ":16640,"リライト":14880,"シェムリアップの宿の受付":15520,"上映会の中庭の家主":15040,"バッタンバンの食堂の店主":15200,"ミーラ":15040,"スイッチ":14720,"リハーサルの弦奏者":16800};
  const regionalRates={"ハー":15360,"ズエン":15040,"リン":16000,"リンの子ども":17600,"トゥイ":16800,"ディンボチェの女主人":14960,"セリン":15440,"カラキョイの隣店の人":16800,"引き札屋":14960,"フェズの見習い":16720,"ラシード":16480,"ヤスミン":16640,"椀を持った女性客":15360,"フェズの陶器店主":15200,"星の板を仕入れた店主":15200,"フェズのパン屋の少年":17600,"ルクソールのサルマ":15040,"マリアム":16400,"椅子をたたいた子ども":17600,"ユースフ":15360,"船着き場を間違えた旅仲間":16800,"ルペ":14960,"イネス":16800,"ホイアンの宿の母":14560,"雨合羽の母親":16800,"ヤクのチーズの店員":15360,"写真家の夫":14720,"エトラの料理教室の案内人":15200,"ドリフト":14800,"ルペのいつもの配達員":16640};
  const r56Rates={"レン":16000,"リナ":16000,"イネス":16800,"トマス":16000,"アダ":15680,"エレナ":15680,"ルシア":16000,"ミラ":16480,"ノラ":16000,"サン・ブラスの木彫職人":16000,"カストディアン":15680,"マーチャント":16000,"控えを握った女性の旅人":15680,"ハル":16000,"カードを配った旅人":15680,"同じ席番号の男性客":16000,"ウユニの取引責任者":16000,"マルゴ":15680,"エディン":16000,"額縁師":15680,"扉の前で待った助手":16000,"ウユニの宿主":16000,"ロンドンの相部屋の旅人A":16000,"プリズレンの元映写技師":16000,"映画館建物の管理人":16000,"クスコのパン屋の女主人":16000,"クスコの野菜店主":16000,"川辺の帯の売り手":15680,"クスコ空港窓口係":16000,"クスコ上映会の管理者":16000,"エルアルト空港係員":16000,"コパカバーナの食堂店員":16000,"ウユニの振替窓口係":15680,"ペルードを教える男":16000,"塩原の地元案内人":16000,"ウユニの取引窓口係":16000,"隣席でパンの写真を見せた旅人":16000,"時計の女の子の同行者":16000,"横断歩道の通行人":16000,"絵の前の老人":16000,"シャルトルの延泊受付":16000,"上段の新しい旅人":15680,"家族・電話の声A":16000,"見出し屋":16000,"ジョアン":16000,"アダの町の記録担当":16000,"ミラの世話になった家の息子":16000,"エルヴァ":16000,"扉の管理担当者":16000,"共用台所でパンを切る旅人":16000,"食堂の見送りの人":16000,"クスコの延泊先の宿主":16000,"木彫工房を知る観客":16000,"木彫職人の娘":16000,"ラパス到着時の宿主":16000,"ロンドンの相部屋の旅人B":16000,"家族・電話の声B":16000,"家族・電話の声C":16000,"湯沸かしをする宿の客":16000,"スープの店の店員":16000,"青い鳥の前の学生":16000,"リスボンの宿の学生":16000,"茶葉をくれた出発客":16000,"湖畔の駅で降りた乗客":16000,"湖畔の店の人":16000,"バスの隣席の乗客":16000,"プリズレンの道を教えた男":16000,"プリズレンの豆料理店の人":16000,"スコピエの洗濯かごの人":16000,"空港の列でペンを貸した乗客":16000,"夜渡り":16000};
  const r57Rates={"レン":16000,"リナ":16000,"イネス":16800,"アワ":16000,"チャーリー":16000,"正面屋":15680,"ムワナイディ":16000,"ビンタ":15680,"エリック":16000,"ファリダ":15680,"ハミシ":15680,"ソル":16000,"ダニ":16000,"レイラ":15680,"イドリサ":16000,"ブロンクスのレコード店主":16000,"イマニ":16000,"中庭の厨房の持ち主":16000,"紙の魚を選んだ娘":15680,"島で椅子を貸した店主":16480,"鍵括り":16000,"かばんを置いた老人":16480,"カウント":16000,"八分のセットの撮影担当":16000,"島の最前列の子":15680,"大陸側の前席の子":16480,"腕時計を気にする昼の客":16000,"朝の屋台の店の人":15680,"高架下のピザ店員":16000,"箱の下を探す常連客":16000,"盤を抱えた通行人":15680,"仕事帰りのダンス客":16000,"イマニの旧友":15680,"ダニに鍵を届けた年配の男性":16000,"水を取りに行った友人の相方":16000,"二番から歌った女性":16000,"大陸側の店から子を迎える女性":15680,"魚を売る友人":16000,"荷車の通り道を使う近所の人":16000,"島の会場担当":15680,"窓枠を管理する担当":15680,"濡れた廊下で跳ねる子":16000,"雨の中で椅子運びを待つ人":16000,"島の最前列の子の母":16000,"島の満席で待つ親":16000,"サン＝ルイの劇団撮影担当":16000,"舞台枠を受け取る大工":16000,"サン＝ルイを出る車の運転手":16000,"カルダモンを量る店主":16000,"茶屋で小包を受け取る店主":16000,"ピラウの看板に足を止めた客":16000,"ブロンクスへ乗り換える乗客":16000,"アダ":16000,"向かいの寝台の旅人":16000,"東京の盤の友人":16000,"搭乗口の後ろの乗客":16000,"洗濯ばさみを借りた旅人":16000,"チャーリーの船の仕事仲間":16000,"返金を受けた客":16000,"ハミシの知人の屋根の持ち主":16000,"夜渡り":16000};
  const cueRate=/^(kh|in)-/.test(id)?rateByRole[castRole.split('（')[0]]??16000:/^(vn|np|tr|ma|eg|mx)-/.test(id)?regionalRates[castRole.split('（')[0]]??16000:/^(pe|bo|we|ee)-/.test(id)?r56Rates[castRole.split('（')[0]]??16000:/^(us|sn|ke)-/.test(id)?r57Rates[castRole.split('（')[0]]??16000:16000;
  const filter=cueRate===16000?'volume=-3dB':'aresample=16000,asetrate='+cueRate+',volume=-3dB';
  const fmt=['-af',filter,'-ar','24000','-ac','1','-c:a','pcm_s16le'];
  const pcm=spawnSync('ffmpeg',['-nostdin','-v','error','-f','lavfi','-i','flite=textfile='+txt+':voice='+voice,...fmt,audio,...fmt,'-f','s16le','pipe:1'],{maxBuffer:8*1024*1024});
  if(pcm.status!==0||pcm.stdout.length%2||!fs.statSync(audio).size)throw Error('Cannot render '+lineId+' '+(pcm.stderr||pcm.error));
  const seconds=pcm.stdout.length/48000;
  if(seconds<0.2)throw Error('Invalid timing '+lineId);
  let peak=0;
  for(let j=0;j<pcm.stdout.length;j+=2)peak=Math.max(peak,Math.abs(pcm.stdout.readInt16LE(j)));
  const startSample=endSample;
  endSample+=pcm.stdout.length/2;
  if(peak===0)throw Error('Silent '+lineId);
  rows.push({lineId,startSample,endSample,peak,checkLevel:peak>=32767,sceneId:id+'-s'+String(sceneIndex+1).padStart(2,'0'),speaker:l.speaker,castRole,en:l.en,ja:l.ja,spokenText,voice,cueRate,seconds,file:lineId+'.wav',sha256:createHash('sha256').update(fs.readFileSync(audio)).digest('hex')});
 }
 report.episodes.push({id,scriptSha256:sha,sampleRate:24000,totalSamples:endSample,lines:rows});
}
fs.writeFileSync(path.join(root,'report.json'),JSON.stringify(report,null,2)+'\n',{mode:0o600});
console.log(JSON.stringify({verified:false,folder:root,episodes:report.episodes.map(e=>({id:e.id,lines:e.lines.length,seconds:e.lines.reduce((n,l)=>n+l.seconds,0)}))},null,2));
