// Verify complete corpus, language fields and original-publication invariants.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkAudioApproval,mediaDigest} from './backpackers-audio-approval.mjs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import data from '../rewrite/data.mjs';
import {episodes,dialogue,phrases} from '../data/content.mjs';
// In-memory validation fixture only. Never write mock review data to the manifest.
{
 const line='test-01-l01',version='test-01-audio-v1';
 const fake={scriptSha256:'1'.repeat(64),manga:{verified:true,version:'test',artDirection:{status:'pass',version:'test'},
  scenes:[[{panel:1}]],assets:[{panel:1,sha256:'2'.repeat(64)}]},
  audio:{version,verified:true,format:'lines',review:'Synthetic unit test',checkedAt:'2026-01-01T00:00:00Z',
   approval:{independentListeners:2,cast:true,rights:true,pronunciation:true,performance:true,sync:true,lines:[line]},
   assets:[{lineId:line,sceneId:'test-01-s01',path:'rewrite/versions/'+version+'/'+line+'.wav',sha256:'3'.repeat(64),seconds:1}]}};
 fake.audio.approval.mediaSha256=mediaDigest(fake);
 checkAudioApproval('test-01',fake);
 for(const change of [
  r=>r.manga.scenes[0][0].beforeLine=2,r=>r.manga.scenes[0][0].afterDialogue=true,r=>r.manga.afterDialogueScenes=[1],r=>r.audio.review=true,r=>r.audio.review='Private stage only',r=>r.audio.approval.independentListeners=1,
  r=>r.audio.approval.rights=false,r=>r.audio.approval.lines=[],r=>r.manga.assets[0].sha256='4'.repeat(64),
  r=>r.scriptSha256='5'.repeat(64),r=>r.audio.assets[0].sha256='6'.repeat(64),
  r=>{r.audio.assets[0].path+='#bad';r.audio.approval.mediaSha256=mediaDigest(r)}
 ]){
  const stale=structuredClone(fake);change(stale);
  assert.throws(()=>checkAudioApproval('test-01',stale),/audio/);
 }
}
const stats=JSON.parse(fs.readFileSync(new URL('../rewrite/status.json',import.meta.url),'utf8'));
// Browser modules must be cache-keyed by their bytes, not the last manual release label.
const rewriteFile=file=>fs.readFileSync(new URL('../rewrite/'+file,import.meta.url));
const versionOf=file=>createHash('sha256').update(rewriteFile(file)).digest('hex').slice(0,16);
assert.ok(rewriteFile('reader.mjs').toString().includes("./data.mjs?v="+versionOf('data.mjs')+"'"),'Reader data cache version');
assert.ok(rewriteFile('index.html').toString().includes('./reader.mjs?v='+versionOf('reader.mjs')+'"'),'HTML module cache version');
for(const f of ['index.html','costumes.html']) assert.ok(rewriteFile(f).toString().includes('./reader.css?v='+versionOf('reader.css')+'"'),'CSS cache version '+f);
const original=episodes.filter(e=>e.number>=1&&e.number<=332).sort((a,b)=>a.number-b.number);
assert.equal(original.length,332);
assert.deepEqual(data.episodes.map(e=>e.id),original.map(e=>e.id));
assert.equal(data.arcs.length,31);
assert.equal(episodes.length,443);
assert.equal(dialogue.length,3188);
assert.equal(phrases.length,2062);
const seen=new Set(), scripts=data.episodes.filter(e=>e.status==='script');
let lines=0, scenes=0;
const deepened=new Set(['th','kh','mx','in','vn','np','tr','ma','eg','pe','bo','we','ee','us','sn','ke','zf','za','mg','br','ar','cl','nz','au','tw','uz','neva','oman','fr','es']);
let newManga=0,newAudio=0,completePublished=0;
for(const e of data.episodes){
 assert.equal(e.status,'script',e.id);
 assert.equal(e.scriptSha256,createHash('sha256').update(JSON.stringify({id:e.id,title:e.title,scenes:e.scenes})).digest('hex'),e.id);
 assert.ok(e.media&&[e.media.manga,e.media.audio,e.media.published].every(v=>typeof v==='boolean'),e.id);
 assert.ok(!e.media.published||(e.media.manga&&e.media.audio),e.id);
 newManga+=Number(e.media.manga);newAudio+=Number(e.media.audio);completePublished+=Number(e.media.published);
 assert.ok(e.title.trim() && e.scenes.length>=3,e.id);
 if(e.source)assert.ok(data.sources[e.source]?.url.startsWith('https://'),e.id);
 let n=0;
 for(const s of e.scenes){
  assert.ok(s.text.length>=10,e.id);
  assert.ok(!seen.has(s.text),'duplicate scene: '+e.id);
  seen.add(s.text);scenes++;
  for(const l of s.lines){assert.ok(l.speaker.trim() && /[A-Za-z]/.test(l.en) && /[ぁ-んァ-ヶ一-龯]/.test(l.ja),e.id);n++}
 }
 if(e.status==='outline')assert.equal(n,0,e.id);
 else assert.ok(n>=(deepened.has(e.countryId)?8:6)&&e.scenes.length>=(deepened.has(e.countryId)?5:4),e.id);
 lines+=n;
 if(process.argv[2]){
  const html=fs.readFileSync(path.join(process.argv[2],'journeys',e.countryId,e.id,'index.html'),'utf8');
  assert.ok(html.includes('/bpc-site/rewrite/#'+e.id),e.id);
  assert.ok(html.includes(e.status==='script'?'改稿脚本を読む（日英対訳）':'新しい物語の構成稿を見る'),e.id);
 }
}
assert.equal(stats.episodes,data.episodes.length);
assert.equal(stats.arcs,data.arcs.length);
assert.equal(stats.sources,Object.keys(data.sources).length);
assert.equal(stats.sourceLinkedScripts,scripts.filter(e=>e.source).length);
for(const [key,source] of Object.entries(data.sources)){
 assert.ok(source.title && /^https:\/\//.test(source.url) && source.reported && source.adapted,key);
 assert.ok(!source.kind || source.kind==='context',key);
 if(source.related)assert.ok(Array.isArray(source.related)&&source.related.every(k=>k!==key&&data.sources[k]),key);
}
const guide=fs.readFileSync(new URL('../editorial/rewrite/villain-design-guide.md',import.meta.url),'utf8');
for(const [id,name,details] of [
 ['in-07','スイッチ',['濃い藍','真鍮','白い縦線','赤いケース']],
 ['vn-08','バオ',['細い縦縞','角張った眼鏡','茶色の書類ばさみ']],
 ['np-08','写真売り',['炭色','錆赤','台紙']],
 ['tr-08','引き札屋',['斜めの折り目','濃紺','封筒']],
 ['ma-03','型取り屋',['鉛色','正方形']],
 ['eg-07','幕屋',['灰紫','外布']],
 ['pe-03','カストディアン',['深い緑','鍵']],
 ['bo-04','マーチャント',['赤茶','二重']],
 ['we-08','見出し屋',['砂色','二段']],
 ['ee-05','額縁師',['鼠色','藤色']],
 ['us-06','カウント',['ボンバー','淡黄','左胸','タイマー']],
 ['sn-03','正面屋',['筒形','銅色']],
 ['ke-07','鍵括り',['黄土色','鍵札']],
 ['zf-01','半券屋',['黒い雨具','白い手袋','四角い窓']],
 ['za-06','宛名師',['薄灰色','銀色ブローチ']],
 ['mg-03','秒針師',['青緑','遮光板']],
 ['br-04','拍取り',['墨黒','珊瑚色','拍子札']],
 ['ar-03','白抜き',['紺のダブルベスト','左の腰','白い一枚布が横に張り出して','左胸','透明の文字枠']],
 ['cl-02','斜度屋',['柿色','片腕','三角定規']],
 ['nz-04','予報師',['青灰色','円弧','星図円盤']],
 ['au-02','二針',['赤茶','白い両袖口','針の印']],
 ['tw-03','表紙屋',['真珠色','濃い藍','光沢紙']],
 ['sg-01','スプール',['葡萄色','青い欠け輪','琥珀色','灰色の客']],
 ['th-02','ウェイク',['左身頃','暗朱','白い右袖口']],
 ['kh-04','リライト',['墨色','反射線','銀髪の一房','真鍮','黒い四角鉛筆']],
 ['mx-05','ドリフト',['青灰色','フラップ','黄褐色','鍵の輪']],
 ['uz-03','無地屋',['象牙色','黒い手袋','空の木枠']],
 ['neva-02','空席卿',['黒い長上着','葡萄色','木の椅子']],
 ['oman-03','白帆侯',['生成り','袖','真鍮色']]
]){
 const e=data.episodes.find(e=>e.id===id);
 assert.equal(e.status,'script',id);
 assert.ok(e.scenes.some(s=>(s.text.includes(name)||s.lines.some(l=>l.speaker===name||l.ja.includes(name)))&&details.every(d=>s.text.includes(d))),id);
 assert.ok(guide.includes(id)&&guide.includes(name),id);
}
function hashFile(asset){
 const bytes=fs.readFileSync(new URL('../'+asset.path,import.meta.url));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),asset.sha256,asset.path);
 return bytes;
}
function checkPanelFile(asset){
 const bytes=hashFile(asset);
 const type=bytes.toString('ascii',12,16);
 const invalid='Invalid WebP header '+asset.path;
 assert.ok(bytes.length>=30&&bytes.toString('ascii',0,4)==='RIFF'&&
  bytes.toString('ascii',8,12)==='WEBP',invalid);
 let width,height;
 if(type==='VP8 '){
  assert.ok(bytes.subarray(23,26).equals(Buffer.from([0x9d,0x01,0x2a])),invalid);
  width=bytes.readUInt16LE(26)&0x3fff;
  height=bytes.readUInt16LE(28)&0x3fff;
 }else if(type==='VP8L'){
  assert.equal(bytes[20],0x2f,invalid);
  const packed=bytes.readUInt32LE(21);
  width=(packed&0x3fff)+1;
  height=((packed>>>14)&0x3fff)+1;
 }else{
  assert.equal(type,'VP8X',invalid);
  width=bytes.readUIntLE(24,3)+1;
  height=bytes.readUIntLE(27,3)+1;
 }
 assert.deepEqual([asset.width,asset.height],[width,height],'Panel dimensions differ from image '+asset.path);
}
const proofRecord=JSON.parse(fs.readFileSync(new URL('../editorial/rewrite/media-proofs.json',import.meta.url),'utf8'));
const releaseRecord=JSON.parse(fs.readFileSync(new URL('../editorial/rewrite/release-manifest.json',import.meta.url),'utf8'));
const manuscript=JSON.parse(execFileSync(process.execPath,[
 fileURLToPath(new URL('./build-backpackers-rewrite.mjs',import.meta.url)),'--check-manuscript'
],{encoding:'utf8'}));
assert.equal(manuscript.length,data.episodes.length,'Generated reader script count');
// The recollection follows the dinner in Singapore, not the next morning.
{
 const scene=(id,n)=>data.episodes.find(ep=>ep.id===id).scenes[n-1];
 assert.match(scene('sg-12',3).text,/昨夜.*夕食/);
 assert.match(scene('mx-02',5).text,/シンガポールで夕飯/);
 assert.match(scene('mx-04',9).text,/シンガポールのあの晩/);
 assert.equal(scene('mx-04',9).lines.length,0);
}
for(const [index,{id,status,source,scriptSha256}] of data.episodes.entries()){
 assert.deepEqual(manuscript[index],{id,status,source,scriptSha256},'Generated reader script differs from manuscript '+id);
}
for(const [id,proof] of Object.entries(proofRecord.episodes)){
 const ep=data.episodes.find(e=>e.id===id);
 assert.ok(ep&&proof.verified===false,id);
 if(proof.format==='panels')proof.assets.forEach(checkPanelFile);else hashFile(proof);
 for(const a of proof.archive||[]){assert.equal(a.verified,false,id);hashFile(a);}
 if(proof.scriptSha256===ep.scriptSha256){
  assert.equal(ep.artProof.scenes.length,ep.scenes.length,id);
  assert.deepEqual(ep.artProof.scenes.flat().map(p=>p.panel),Array.from({length:proof.scenes.flat().length},(_,i)=>i+1),id);
  if(proof.format==='panels')assert.deepEqual(ep.artProof.scenes.flat().map(p=>p.path),proof.assets.map(a=>a.path.slice('rewrite/'.length)),id);
  else assert.equal(ep.artProof.path,proof.path.slice('rewrite/'.length),id);
 }else assert.equal(ep.artProof,undefined,id);
}
for(const ep of data.episodes){
 const manga=releaseRecord.episodes[ep.id]?.manga;
 assert.equal(Boolean(ep.art),Boolean(manga),'Generated art matches manifest '+ep.id);
 assert.equal(Boolean(ep.artReview),Boolean(manga),'Generated review matches manifest '+ep.id);
 assert.equal(ep.media.manga,manga?.artDirection?.status==='pass','Only a full panel review counts '+ep.id);
}
let drawnPanels=0;
for(const [id,release] of Object.entries(releaseRecord.episodes)){
 const ep=data.episodes.find(e=>e.id===id);
 assert.equal(ep.scriptSha256,release.scriptSha256,id);
 for(const old of release.previousManga||[])old.assets.forEach(checkPanelFile);
 if(release.manga){
  drawnPanels+=release.manga.assets.length;
  assert.ok(ep.art&&release.manga.verified===true,id);
  const qa=release.manga.artDirection;
  if(release.scriptRevisions){
   assert.ok(Array.isArray(release.scriptRevisions)&&release.scriptRevisions.length,id+' script revision history');
   for(const [i,r] of release.scriptRevisions.entries()){
    assert.ok(/^[a-f0-9]{64}$/.test(r.previousScriptSha256)&&/^[a-f0-9]{64}$/.test(r.scriptSha256)&&r.previousScriptSha256!==r.scriptSha256,id+' script revision digests');
    assert.ok(r.checkedAt&&r.review?.trim()&&Array.isArray(r.panels)&&r.panels.length&&r.panels.every(p=>Number.isInteger(p)&&p>0&&p<=release.manga.assets.length)&&new Set(r.panels).size===r.panels.length,id+' script revision visual evidence');
    if(i)assert.equal(r.previousScriptSha256,release.scriptRevisions[i-1].scriptSha256,id+' script revision chain');
   }
   assert.equal(release.scriptRevisions.at(-1).scriptSha256,ep.scriptSha256,id+' stale script revision review');
  }
  assert.ok(qa&&qa.revision==='noir-r16'&&qa.version===release.manga.version,id);
  assert.equal(ep.media.manga,qa.status==='pass',id);
  assert.ok(['pass','recheck'].includes(qa.status)&&qa.notes?.trim()&&qa.checkedAt&&qa.references?.length,id);
  assert.deepEqual(ep.artReview,{status:qa.status,revision:qa.revision},id);
  if(qa.status==='recheck'){
   assert.ok(!ep.media.audio&&!ep.media.published,'Pending art cannot authorize audio '+id);
   assert.ok(release.manga.review.includes('再検品')&&qa.checkedAt===release.manga.checkedAt,'Missing matching recheck record '+id);
   assert.ok(Object.values(qa.axes).some(value=>value!=='pass'),'Missing review concern '+id);
  }
  assert.deepEqual(ep.art.afterDialogueScenes,release.manga.afterDialogueScenes,'Dialogue timing '+id);
  if(['th-02-manga-v4','th-09-manga-v7'].includes(qa.version)){
   const original=release.previousManga.find(x=>x.version===id+'-manga-v1');
   assert.equal(original.scriptSha256,release.scriptSha256);
   assert.deepEqual(release.manga.scenes,original.scenes);
   const changed=release.manga.assets.filter((a,k)=>a.sha256!==original.assets[k].sha256);
   assert.deepEqual(changed.map(a=>a.panel),id==='th-02'?[1,2,3,4,7]:[1,2,4,5,6,7,8]);
   assert.equal(ep.scenes.at(-1).lines.length,0);
  }
  if(id==='sg-02'&&qa.version==='sg-02-manga-v9'){
   const prev=release.previousManga.find(x=>x.version==='sg-02-manga-v8');
   assert.equal(prev.scriptSha256,release.scriptSha256);
   assert.deepEqual(release.manga.scenes,prev.scenes);
   assert.deepEqual(release.manga.assets.filter((a,k)=>a.sha256!==prev.assets[k].sha256).map(a=>a.panel),[1,2,5,7]);
   assert.deepEqual(ep.art.scenes[2].map(p=>[p.panel,!!p.afterDialogue]),[[5,false]]);
  }
  if(id==='sg-02'&&qa.version==='sg-02-manga-v8'){
   const v6=release.previousManga.find(x=>x.version==='sg-02-manga-v6');
   assert.equal(v6.scriptSha256,release.scriptSha256,'Same Singapore text for the hand repair');
   assert.deepEqual(release.manga.assets.filter((a,k)=>a.sha256!==v6.assets[k].sha256).map(a=>a.panel),[5]);
   assert.equal(release.manga.assets[4].sha256,'9e543648e94b9f3667b320ef884b7ec1f5d16d71466adaebe51bf00c34a0754a');
   assert.deepEqual(ep.art.scenes[2].map(p=>[p.panel,!!p.afterDialogue]),[[5,false]]);
  }
  if(qa.version==='eg-04-manga-v1')assert.deepEqual(ep.art.afterDialogueScenes,[2],'Show lemon after the choice');
  if(qa.version==='in-14-manga-v3'){
   const old=release.previousManga.find(x=>x.version==='in-14-manga-v2');
   assert.equal(old.scriptSha256,release.scriptSha256);
   assert.deepEqual(release.manga.assets.filter(x=>x.panel!==6).map(x=>x.sha256),old.assets.map(x=>x.sha256));
   assert.deepEqual(ep.art.scenes.map(s=>s.map(p=>p.panel)),[[1],[2],[3],[4],[5,6],[7],[8],[9]]);
   assert.match(ep.scenes[4].lines[1].en,/blue one/);
   assert.match(ep.art.scenes[4][1].alt,/青いペン/);
  }
  if(qa.version==='kh-05-manga-v1'){
   assert.deepEqual(ep.art.scenes[3].map(p=>[p.panel,!!p.afterDialogue]),[[4,false],[5,true]]);
   assert.match(ep.scenes[3].lines.at(-1).en,/teach me how to wear it/);
  }
  if(qa.version==='eg-10-manga-v1'||qa.version==='eg-11-manga-v1'){
   const counts=id==='eg-10'?[2,2,2,2,2,2,3,2,2,2,0]:[2,2,2,2,2,2,2,2,2,0];
   assert.deepEqual(ep.scenes.map(s=>s.lines.length),counts);
   assert.deepEqual(ep.art.scenes.map(g=>g.map(p=>p.panel)),counts.map((_,k)=>[k+1]));
   if(id==='eg-10'){
    assert.deepEqual(ep.art.afterDialogueScenes,[7]);
    assert.match(ep.scenes[6].lines[2].en,/Two.*loose lace/);
    assert.match(ep.art.scenes[6][0].alt,/二本.*靴ひも/);
   }else assert.match(ep.art.scenes[8][0].alt,/曲木/);
  }
  if(qa.version==='pe-11-manga-v1'||qa.version==='pe-12-manga-v1'){
   const counts=id==='pe-11'?[2,1,2,3,3,2,0,2,3,2,2,0,1,2,0,3,0]:[4,0,4,2,2,3,3,5,2,0,5,0];
   assert.deepEqual(ep.scenes.map(s=>s.lines.length),counts);
   assert.deepEqual(ep.art.scenes.map(g=>g.map(p=>p.panel)),counts.map((_,i)=>[i+1]));
   if(id==='pe-11'){
    assert.match(ep.art.scenes[9][0].alt,/27/);
    assert.match(ep.art.scenes[15][0].alt,/左手.*耳/);
   }else assert.match(ep.art.scenes[7][0].alt,/携帯.*左手/);
  }
  if(id==='mx-02')assert.match(ep.art.scenes[5][0].alt,/指を一本/);
  if(['eg-07-manga-v1','eg-12-manga-v1','eg-12-manga-v2'].includes(qa.version)){
   const counts=id==='eg-07'?[2,2,2,2,2,2,1,1,2,2,2,0]:[2,2,2,2,2,0,2,2,2,2,0];
   assert.deepEqual(ep.art.scenes.map(g=>g.map(p=>p.panel)),counts.map((_,i)=>[i+1]));
   assert.deepEqual(ep.scenes.map(s=>s.lines.length),counts);
   if(id==='eg-12'){
    assert.match(ep.scenes[1].text,/駅まで二人で歩いた。$/);
    assert.deepEqual(ep.scenes[1].lines.map(l=>l.speaker),['マリアム','レン']);
    if(qa.version==='eg-12-manga-v2'){
     assert.equal(ep.art.scenes[1][0].beforeLine,1);
     assert.match(ep.art.scenes[1][0].alt,/駅.*マリアム.*レン/);
    }else assert.match(ep.art.scenes[1][0].alt,/ユースフ/);
   }else assert.match(ep.art.scenes.at(-1)[0].alt,/戸口の左に古い継ぎ/);
  }
  if(qa.version==='kh-10-manga-v3'){
   const prior=release.previousManga.find(m=>m.version==='kh-10-manga-v2');
   assert.equal(prior.artDirection.status,'recheck');
   assert.equal(prior.assets[5].sha256,'5f108d13382bb498e5ca965b94bbd325d1869a1cf0602f1e24f0481cd0b20cc7');
   assert.deepEqual(prior.scenes,release.manga.scenes);
   assert.deepEqual(release.manga.assets.filter((p,i)=>p.sha256!==prior.assets[i].sha256).map(p=>p.panel),[6]);
   assert.equal(release.manga.assets[5].sha256,'2f037b898f86b0a6caae0fd432aff4edda5afbe829edc1a4fcbdbe930128a0dd');
   assert.deepEqual(ep.scenes[5].lines.map(l=>l.speaker),['レン','家主']);
   assert.deepEqual(ep.scenes[6].lines.map(l=>l.speaker),['男性','友人']);
   assert.equal(ep.scenes[7].lines.length,0);
   assert.match(ep.scenes[7].text,/映写機の脇でレイとヴァンナック/);
  }
  if(qa.version==='kh-10-manga-v2'){
   assert.equal(qa.status,'recheck','Projector points away from the screen in panel 06');
   assert.equal(qa.axes.continuity,'recheck');
   assert.match(qa.notes,/映写機/);
   const old=release.previousManga.find(m=>m.version==='kh-10-manga-v1');
   assert.equal(old.scriptSha256,release.scriptSha256);
   assert.deepEqual(old.scenes,release.manga.scenes);
   assert.deepEqual(release.manga.assets.filter((p,i)=>p.sha256!==old.assets[i].sha256).map(p=>p.panel),[6]);
   assert.equal(release.manga.assets[5].sha256,'5f108d13382bb498e5ca965b94bbd325d1869a1cf0602f1e24f0481cd0b20cc7');
   assert.deepEqual(ep.scenes[5].lines.map(l=>l.speaker),['レン','家主']);
   assert.deepEqual(ep.scenes[6].lines.map(l=>l.speaker),['男性','友人']);
  }
  if(qa.version==='bo-03-manga-v1'){
   assert.deepEqual(ep.scenes.map(s=>s.lines.length),[2,2,2,3,2,2,2,2,2,0]);
   assert.deepEqual(ep.art.scenes.map(s=>s.map(p=>[p.panel,p.beforeLine??0])),[[[1,0]],[[2,0]],[[3,0],[4,1]],[[5,0]],[[6,0]],[[7,0]],[[8,0]],[[9,0]],[[10,0]],[[11,0]]]);
   assert.equal(createHash('sha256').update(release.manga.assets.map(a=>a.sha256).join('')).digest('hex'),'39b836c07e52d176bf43ec714efe39c82aa9d6f9073f393522fb5c2e86a10a62','bo-03 reviewed sequence');
  }
  if(qa.version==='eg-09-manga-v1'){
   assert.deepEqual(ep.art.scenes.map(scene=>scene.map(p=>p.panel)),Array.from({length:10},(_,i)=>[i+1]));
   assert.deepEqual(ep.scenes.map(scene=>scene.lines.length),Array(10).fill(2));
  }
  if(qa.version==='pe-10-manga-v1'){
   const cues=s=>s.map(g=>g.map(p=>[p.panel,p.beforeLine??0]));
   assert.deepEqual(cues(ep.art.scenes),cues(release.manga.scenes));
   assert.deepEqual(cues(ep.art.scenes),Array.from({length:10},(_,i)=>[[i+1,i===7||i===8?2:0]]));
   assert.equal(ep.scenes.slice(0,7).flatMap(s=>s.lines).length,22);
   assert.deepEqual(ep.scenes.slice(7).map(s=>s.lines.length),[2,2,0]);
   assert.match(ep.scenes[7].lines[1].en,/empty chair/);
   assert.match(ep.scenes[8].lines[1].en,/lift the brim/);
  }
  if(qa.version==='eg-08-manga-v2'){
   assert.equal(release.previousManga.find(x=>x.version==='eg-08-manga-v1').scriptSha256,release.scriptSha256);
   assert.deepEqual(ep.art.scenes.map(scene=>scene.map(p=>p.panel)),Array.from({length:9},(_,i)=>[i+1]));
   assert.deepEqual(ep.scenes.map(s=>s.lines.length),Array(9).fill(2));
   assert.deepEqual(ep.art.afterDialogueScenes,[9]);
   assert.match(ep.scenes[8].lines[1].en,/^Two,/);
   assert.match(ep.scenes[8].lines[1].ja,/二脚かな。$/);
  }
  if(qa.version==='pe-08-manga-v2'){
   const old=release.previousManga.find(x=>x.version==='pe-08-manga-v1');
   assert.equal(old.scriptSha256,release.scriptSha256);
   assert.deepEqual(release.manga.assets.filter(p=>p.panel!==3).map(p=>p.sha256),old.assets.map(p=>p.sha256));
   assert.deepEqual(ep.art.scenes[1].map(p=>[p.panel,p.beforeLine??0]),[[2,0],[3,1]]);
   assert.equal(ep.scenes[0].lines.length,3);
   assert.equal(ep.scenes[1].lines[0].en,'Did you want this bit?');
  }
  const revisedPanels={
   'in-14-manga-v2':['in-14-manga-v1',[5]],
   'th-12-manga-v7':['th-12-manga-v1',[2,3,4,5,7,8]],
   'kh-01-manga-v3':['kh-01-manga-v1',[1,2,3]],
   'kh-04-manga-v3':['kh-04-manga-v1',[1,3,5]],
   'th-04-manga-v2':['th-04-manga-v1',[1]],
   'th-07-manga-v3':['th-07-manga-v1',[1,7,8]],
   'th-10-manga-v5':['th-10-manga-v1',[1,2,3,4,5,6,7]],
   'sg-03-manga-v8':['sg-03-manga-v6',[1,2,4,8]],
   'th-01-manga-v4':['th-01-manga-v2',[4,5,6]],
   'th-11-manga-v4':['th-11-manga-v1',[1,3,4,6,8]]
  }[qa.version];
  if(revisedPanels){
   const [version,changed]=revisedPanels;
   const prev=release.previousManga.find(x=>x.version===version);
   assert.equal(prev.scriptSha256,release.scriptSha256);
   assert.deepEqual(prev.scenes,release.manga.scenes);
   assert.deepEqual(release.manga.assets.filter((a,k)=>a.sha256!==prev.assets[k].sha256).map(a=>a.panel),changed);
  }
  const silentScenes={
   'mx-04-manga-v5':[9,10],
   'mx-05-manga-v5':[10,11],
   'mx-07-manga-v3':[5,11]
  }[qa.version];
  if(silentScenes){
   assert.deepEqual(ep.art.scenes.map(s=>s.map(p=>p.panel)),Array.from({length:id==='mx-04'?10:11},(_,k)=>[k+1]));
   assert.deepEqual(ep.scenes.flatMap((s,k)=>s.lines.length?[]:[k+1]),silentScenes);
   assert.equal(ep.scenes.flatMap(s=>s.lines).length,23);
   if(id==='mx-05')assert.match(ep.art.scenes[3][0].alt,/丸眼鏡.*金具/);
   if(id==='mx-07')assert.match(ep.art.scenes[0][0].alt,/噴水.*花屋/);
  }
  if(['mx-01-manga-v4','mx-03-manga-v5'].includes(qa.version)){
   assert.deepEqual(ep.art.scenes.map(s=>s.map(p=>p.panel)),Array.from({length:12},(_,k)=>[k+1]));
   assert.equal(ep.scenes.at(-1).lines.length,0);
   assert.equal(ep.scenes.flatMap(s=>s.lines).length,id==='mx-01'?21:20);
   if(id==='mx-01'){
    assert.deepEqual(ep.art.afterDialogueScenes,[9]);
    assert.deepEqual(ep.scenes[8].lines.map(l=>l.speaker),['青年','レン']);
    assert.match(ep.art.scenes[8][0].alt,/緑.*炭酸水.*青/);
   }else assert.equal(ep.scenes[0].lines.length,0);
  }
  const r119 = {"pe-07-manga-v1": [[2, 2, 2, 2, 2, 2, 2, 3, 2, 2, 0, 2, 0], [[1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11], [12], [13]], "2c10bf7b9d73e65b5b0b1c0e02b4835f58c66f13a5cb4cd5d9161dbd055d5903"], "pe-09-manga-v1": [[0, 4, 4, 2, 2, 5, 2, 2, 2, 0, 0], [[1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11]], "80e51858e18eb64ee44b63e27c39eb1a2d5bbcbef42c5b5a1e7148be4b133066"]};
  if(['pe-07-manga-v2','pe-09-manga-v2'].includes(qa.version)){
   const old=release.previousManga.find(x=>x.version===id+'-manga-v1');
   const [lines,order,hash]=r119[old.version], at=id==='pe-07'?8:3;
   assert.equal(old.scriptSha256,release.scriptSha256);
   assert.deepEqual(ep.scenes.map(s=>s.lines.length),lines);
   assert.deepEqual(old.scenes.map(s=>s.map(p=>p.panel)),order);
   assert.equal(createHash('sha256').update(old.assets.map(a=>a.sha256).join('')).digest('hex'),hash);
   assert.deepEqual(ep.art.scenes.map(s=>s.map(p=>[p.panel,p.beforeLine??0])),order.map(([j])=>j===at?[[j,0],[j+1,1]]:[[j+Number(j>at),0]]));
   assert.equal(ep.scenes.slice(0,at-1).flatMap(s=>s.lines).length,id==='pe-07'?14:4);
  }
  if(Object.hasOwn(r119,qa.version)){
   const [lines,order,panels] = r119[qa.version];
   assert.deepEqual(ep.scenes.map(s=>s.lines.length),lines,id+' dialogue timing');
   assert.deepEqual(ep.art.scenes.map(s=>s.map(p=>p.panel)),order);
   assert.equal(createHash('sha256').update(release.manga.assets.map(a=>a.sha256).join('')).digest('hex'),panels,id+' reviewed panel order');
  }
  const r118 = {"eg-04-manga-v1": [[2, 2, 2, 2, 2, 2, 2, 2, 2], [[1], [2], [3], [4], [5], [6], [7], [8], [9]], "ac74f9578848675ad0e06e571afda5669caaad483dfd9da76d9ead023a0d23d2"], "eg-05-manga-v1": [[2, 2, 2, 2, 2, 2, 2, 2, 2, 2], [[1], [2], [3], [4], [5], [6], [7], [8], [9], [10]], "dfd03282ed68b251ae3958f59fd476e974b256dde7ca94a8998ca58c7f5c5f67"], "eg-08-manga-v1": [[2, 2, 2, 2, 2, 2, 2, 2, 2], [[1], [2], [3], [4], [5], [6], [7], [8], [9]], "d3a3ef0c58f744e5fc05b216477fe0610cd55f5ad844d24504ea12189293bd32"], "pe-04-manga-v1": [[3, 3, 2, 3, 2, 2, 4, 1, 2, 0, 2], [[1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11]], "5cb5de78765d5fdb400f8ffffdeb710c1a8c55e1b2b4dc138f673d5eb1b9b8de"]};
  if(Object.hasOwn(r118,qa.version)){
   const [lines,order,panels] = r118[qa.version];
   assert.deepEqual(ep.scenes.map(s=>s.lines.length),lines,id+' dialogue timing');
   assert.deepEqual(ep.art.scenes.map(s=>s.map(p=>p.panel)),order);
   assert.equal(createHash('sha256').update(release.manga.assets.map(a=>a.sha256).join('')).digest('hex'),panels,id+' reviewed panel order');
  }
  const r116 = {"eg-03-manga-v1": [[2, 2, 2, 2, 2, 2, 2, 2, 2], [[1], [2], [3], [4], [5], [6], [7], [8], [9]], "3b4da405e9ed42af15319769d17cf9c8106d01822a5914472f38a0b73789786f"], "eg-06-manga-v1": [[2, 2, 2, 2, 2, 2, 2, 2, 3], [[1], [2], [3], [4], [5], [6], [7], [8], [9]], "dc61d4852f1f0508cc4f77ab0d584978fcb193ce6918d62df0d389ac0c136fbf"]};
  if(Object.hasOwn(r116,qa.version)){
   const [lines,order,panels] = r116[qa.version];
   assert.deepEqual(ep.scenes.map(s=>s.lines.length),lines,id+' dialogue timing');
   assert.deepEqual(ep.art.scenes.map(s=>s.map(p=>p.panel)),order);
   assert.equal(createHash('sha256').update(release.manga.assets.map(a=>a.sha256).join('')).digest('hex'),panels,id+' reviewed panel order');
  }
  const r115 = {"pe-01-manga-v1": [[3, 2, 2, 0, 4, 2, 2, 2, 2, 2, 0], [[1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11]], "3e9a77429718d772d8c793e7d9c79b5fad9f120c7bb71522c16dcd00d189169a"], "pe-03-manga-v1": [[2, 2, 3, 2, 2, 0, 2, 2, 2, 2, 2], [[1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11]], "e61e93c12f68dadd279b488da15867edecc14eda7a55f967d38423c7fe8032a8"]};
  if(Object.hasOwn(r115,qa.version)){
   const [lines,order,panels] = r115[qa.version];
   assert.deepEqual(ep.scenes.map(s=>s.lines.length),lines,id+' dialogue timing');
   assert.deepEqual(ep.art.scenes.map(s=>s.map(p=>p.panel)),order);
   assert.equal(createHash('sha256').update(release.manga.assets.map(a=>a.sha256).join('')).digest('hex'),panels,id+' reviewed panel order');
  }
  const r114 = {"eg-01-manga-v1": [[2, 2, 2, 2, 2, 2, 2, 2, 2, 0], [[1], [2, 3], [4], [5], [6], [7], [8], [9], [10], [11]], "675caa9e9cc1c420d0ff382ce10b34118ff5cc0f7e4e6474120711b26d1a4bab"], "pe-02-manga-v1": [[2, 2, 2, 2, 3, 4, 4, 2, 2, 0], [[1], [2], [3], [4], [5], [6], [7], [8], [9], [10]], "85b5613db9ea7d9d271be5f515467af6c9c3a52b8ab76dd102ed47a065519490"]};
  if(Object.hasOwn(r114,qa.version)){
   const [lines,order,panels] = r114[qa.version];
   assert.deepEqual(ep.scenes.map(s=>s.lines.length),lines,id+' dialogue timing');
   assert.deepEqual(ep.art.scenes.map(s=>s.map(p=>p.panel)),order);
   assert.equal(createHash('sha256').update(release.manga.assets.map(a=>a.sha256).join('')).digest('hex'),panels,id+' reviewed panel order');
  }
  const r113 = {
  "ma-08-manga-v1": [
    [
      2,
      2,
      2,
      2,
      2,
      3,
      2,
      2,
      2,
      2
    ],
    "e7c4f00579cdde8750b39ada5bee4b4ffd50ac42327ce93e45f5e3e71a347808"
  ],
  "mx-12-manga-v1": [
    [
      3,
      2,
      2,
      2,
      3,
      2,
      2,
      3,
      2,
      3,
      0,
      0
    ],
    "7c60a5da688c1b33ae62dac5ff091596a12ec375f023c972d3cab1b558be7e3d"
  ]
};
  if(Object.hasOwn(r113,qa.version)){
   const [lines,panels] = r113[qa.version];
   assert.deepEqual(ep.scenes.map(s=>s.lines.length),lines,id+' dialogue timing');
   assert.deepEqual(ep.art.scenes.map(s=>s.map(p=>p.panel)),lines.map((_,k)=>[k+1]));
   assert.equal(createHash('sha256').update(release.manga.assets.map(a=>a.sha256).join('')).digest('hex'),panels,id+' reviewed panel order');
  }
  const r112 = {
  "kh-08-manga-v2": [
    [
      2,
      4,
      3,
      2,
      2,
      1,
      2,
      0
    ],
    "2cd13c96493c52d80eb60217d22caebc892bb9657d6c3d6a71654d7cd7cfdacc"
  ],
  "eg-02-manga-v1": [
    [
      2,
      2,
      2,
      2,
      2,
      2,
      2,
      2,
      2
    ],
    "a3eb2e9f2369a1077663f98097fa7d0084bae7f09abe267c77d713fd1049fb84"
  ],
  "mx-11-manga-v1": [
    [
      2,
      2,
      3,
      3,
      0,
      2,
      2,
      2,
      0,
      4,
      3,
      2,
      3,
      0
    ],
    "4880c84cdfddccc8d7091784e6f605f7d2c0f144f6ee8de49503432b8b306565"
  ]
};
  if(Object.hasOwn(r112,qa.version)){
   const [lines,panels] = r112[qa.version];
   assert.deepEqual(ep.scenes.map(s=>s.lines.length),lines,id+' dialogue timing');
   assert.deepEqual(ep.art.scenes.map(s=>s.map(p=>p.panel)),lines.map((_,k)=>[k+1]));
   assert.equal(createHash('sha256').update(release.manga.assets.map(a=>a.sha256).join('')).digest('hex'),panels,id+' reviewed panel order');
   if(id==='kh-08')assert.ok(release.previousManga.some(p=>p.version==='kh-08-manga-v1'&&p.scriptSha256===release.scriptSha256));
  }
  if(id==='mx-10'&&qa.version==='mx-10-manga-v1'){
   assert.deepEqual(ep.art.scenes.map(s=>s.map(p=>p.panel)),Array.from({length:10},(_,k)=>[k+1]));
   assert.deepEqual(ep.scenes.flatMap((s,k)=>s.lines.length?[]:[k+1]),[6,10]);
   assert.equal(ep.scenes.flatMap(s=>s.lines).length,25);
   assert.match(ep.art.scenes[5][0].alt,/二人乗り.*トラック/);
   assert.match(ep.art.scenes[9][0].alt,/署名.*受取票.*鍵が一本/);
   assert.equal(release.manga.assets[9].sha256,'8f09e20c061bfabeeb8a65af95b3410e1d0a882982bdd3147485fa2829cecf82');
  }
  if(['mx-02-manga-v6','mx-08-manga-v3','mx-09-manga-v3'].includes(qa.version)){
   assert.deepEqual(ep.art.scenes.map(s=>s.map(p=>p.panel)),Array.from({length:id==='mx-09'?13:10},(_,k)=>[k+1]));
   assert.deepEqual(ep.scenes.flatMap((s,k)=>s.lines.length?[]:[k+1]),id==='mx-09'?[9,12,13]:id==='mx-08'?[7,10]:[10]);
   assert.equal(ep.scenes.flatMap(s=>s.lines).length,id==='mx-02'?21:23);
  }
  if(id==='th-06'&&qa.version==='th-06-manga-v6'){
   const first=release.previousManga.find(a=>a.version==='th-06-manga-v1');
   const revision=release.scriptRevisions.find(x=>x.previousScriptSha256===first.scriptSha256);
   assert.equal(first.scriptSha256,'ba5db3394e07fd9931839e1270ab91377bcc32157b561c37d98da38c4147a7fc');
   assert.equal(revision.scriptSha256,release.scriptSha256);
   assert.deepEqual(revision.panels,[2,3]);
   assert.match(ep.scenes[1].text,/頭巾の船員.*もう一人の船員/);
   assert.deepEqual(first.scenes,release.manga.scenes);
   assert.deepEqual(release.manga.assets.filter((a,k)=>a.sha256!==first.assets[k].sha256).map(a=>a.panel),[1,2,3,5,6,7,8]);
   assert.equal(ep.scenes.at(-1).lines.length,0);
  }
  if(id==='mx-06'&&qa.version==='mx-06-manga-v1'){
   assert.deepEqual(ep.art.scenes.map(s=>s.map(p=>p.panel)),Array.from({length:11},(_,k)=>[k+1]));
   assert.equal(ep.scenes.flatMap(s=>s.lines).length,20);
   assert.deepEqual(ep.scenes[9].lines.map(l=>l.speaker),['レン','リナ','レン']);
   assert.equal(ep.scenes[10].lines.length,0);
  }
  if(id==='th-08'&&['th-08-manga-v1','th-08-manga-v5'].includes(qa.version)){
   if(qa.version==='th-08-manga-v5'){
    const first=release.previousManga.find(a=>a.version==='th-08-manga-v1');
    assert.equal(first.scriptSha256,release.scriptSha256);
    assert.deepEqual(first.scenes,release.manga.scenes);
    assert.deepEqual(release.manga.assets.filter((a,k)=>a.sha256!==first.assets[k].sha256).map(a=>a.panel),[1,2,3,5,6,7,8]);
    assert.equal(ep.scenes.flatMap(s=>s.lines).length,10);
   }
   assert.deepEqual(ep.art.scenes[4].map(p=>[p.panel,!!p.afterDialogue]),[[7,false],[8,true]]);
   assert.deepEqual(ep.scenes[4].lines.map(l=>l.speaker),['レン','リナ']);
  }
  if(id==='th-10'&&qa.version==='th-10-manga-v1'){
   assert.deepEqual(ep.art.scenes[2].map(p=>[p.panel,!!p.afterDialogue]),[[5,false],[6,true]]);
   assert.equal(ep.scenes[2].lines.at(-1).en,"I'll take care of it. Please give us some room.");
  }
  if(id==='sg-01'&&['sg-01-manga-v7','sg-01-manga-v9'].includes(qa.version)){
   if(qa.version==='sg-01-manga-v9'){
    const v7=release.previousManga.find(x=>x.version==='sg-01-manga-v7');
    assert.equal(v7.scriptSha256,release.scriptSha256);
    assert.deepEqual(release.manga.assets.filter((a,k)=>a.sha256!==v7.assets[k].sha256).map(a=>a.panel),[4,5,7]);
   }
   assert.deepEqual(ep.art.afterDialogueScenes,[3],'Serve after the coffee order');
   assert.deepEqual(ep.art.scenes[2].map(p=>p.panel),[5]);
   assert.ok(ep.scenes[4].text.includes('最後のひとさじ'));
   assert.deepEqual(ep.art.scenes.slice(3).map(s=>s.map(p=>p.panel)),[[6],[7,8]],'Breakfast after conversation');
  }
  assert.deepEqual(qa.panelsReviewed,release.manga.assets.map(a=>a.panel),id);
  if(qa.status==='pass'){
   assert.ok(['linework','palette','anatomy','identity','composition','continuity'].every(k=>qa.axes[k]==='pass'),id);
   assert.deepEqual(qa.panelNotes.map(a=>a.panel),qa.panelsReviewed,id);
   assert.ok(qa.panelNotes.every(a=>a.notes?.trim()),'Individual review notes '+id);
  }
  release.manga.assets.forEach(checkPanelFile);
  assert.equal(ep.art.scenes.length,ep.scenes.length,id);
  assert.deepEqual(ep.art.scenes,release.manga.scenes.map(scene=>scene.map(panel=>{
   const asset=release.manga.assets[panel.panel-1];
   return {...panel,path:asset.path.slice('rewrite/'.length),width:asset.width,height:asset.height};
  })),'Published panel descriptions and artwork match the review '+id);
 }
 checkAudioApproval(id,release);
 if(release.audio){
  release.audio.assets.forEach(hashFile);
  assert.equal(new Set(release.audio.assets.map(c=>c.sha256)).size,release.audio.assets.length,'Duplicate recording '+id);
  if(id==='sg-01'&&release.audio.version==='sg-01-audio-kokoro-v1-14ceb08ed13b9d5d'){
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["レン", "マヤ", "レン", "隣の客", "レン", "マヤ", "マヤ", "レン"]);
   assert.equal(mediaDigest(release),'fb86c138e310bbdcc89ece09ed19d016d88f5d2bddcf6c9c5be320c469a567ae','SG01 reviewed breakfast scene, panels and eight recordings');
  }
  if(id==='th-05'&&release.audio.version==='th-05-audio-kokoro-v1-460d90c2ccd2a357'){
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),['レン','パット','ノック','パット','ラット','パット','レン','パット','レン','パット']);
   assert.equal(mediaDigest(release),'e0466bedfae4bd74f37527432f0c67f3de38bc8634ec2a1463fabe5705551f98','TH05 reviewed text, panels and ten recordings');
  }
  if(id==='th-09'&&release.audio.version==='th-09-audio-kokoro-v1-32caa6f96a304a0b'){
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["レン", "マイ", "レン", "ノック", "レン", "ノック", "レン", "ノック", "レン", "ノック"]);
   assert.equal(mediaDigest(release),'6fbe43ae825f8c392a1072899415df8bdbf596d395d028304570c2f84d38b9f8','th-09 reviewed text, panels and ten recordings');
  }
  if(id==='th-08'&&release.audio.version==='th-08-audio-kokoro-v1-707e6ade85ea41f2'){
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["レン", "パット", "ノック", "ラット", "ラット", "店主", "リナ", "レン", "レン", "リナ"]);
   assert.equal(mediaDigest(release),'45b7cb7113bad6f49a5c89663ca144881faff7513c8124ed0b0d32962aaddd76','th-08 reviewed text, panels and ten recordings');
  }
  if(id==='sg-02'&&release.audio.version==='sg-02-audio-kokoro-v1-bdbbf12ca9233d56'){
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["レン", "ノア", "ノア", "レン", "ノア", "レン", "レン", "通りすがり"]);
   assert.equal(mediaDigest(release),'3cdcf7a2060b88c1443a4d4973ec2353eb292837c643cd97635055a357b516d8','sg-02 reviewed text, panels and eight recordings');
  }
  if(id==='th-11'&&release.audio.version==='th-11-audio-kokoro-v1-3256e68d311a97ca'){
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["ラット", "レン", "ラット", "レン", "ノック", "レン", "ノック", "レン", "マイ", "レン"]);
   assert.equal(mediaDigest(release),'679c75b1c539ad662f5ef80624d6764622bc11bcc42a6623614224d801015f26','th-11 reviewed text, panels and ten recordings');
  }
  if(id==='mx-03'&&release.audio.version==='mx-03-audio-kokoro-v1-852b6a2b20fc1599'){
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["レン", "ルペ", "リナ", "レン", "リナ", "レン", "リナ", "レン", "レン", "リナ", "リナ", "レン", "ルペ", "配達員", "レン", "ルペ", "レン", "ルペ", "イネス", "レン"]);
   assert.equal(mediaDigest(release),'54d9d18a08af157020b6e84e8da71baac0df999d452217970a3ef85f2f2a82ec','mx-03 reviewed text, panels and 20 recordings');
  }
  if(id==='th-04'&&release.audio.version==='th-04-audio-kokoro-v1-b11d69b54500000c'){
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["レン", "マイ", "ノック", "レン", "ノック", "レン", "レン", "ハル", "マイ", "ノック"]);
   assert.equal(mediaDigest(release),'7e8e85c4526e2cf9189854c30247c4782f7a0388b2a6052589b6d4c6ff1a8f72','th-04 reviewed text, panels and 10 recordings');
  }
  if(id==='mx-05'&&release.audio.version==='mx-05-audio-kokoro-v1-773883def8ea5786'){
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["リナ", "配達員", "配達員", "レン", "配達員", "運転手", "レン", "運転手", "イネス", "ルペ", "レン", "ルペ", "ドリフト", "配達員", "配達員", "ドリフト", "イネス", "ドリフト", "配達員", "ドリフト", "配達員", "配達員", "イネス"]);
   assert.equal(mediaDigest(release),'51120a30800dac3ab2cb7c45d82a1fb93d1a69bf258b5c6d4448386f9b33ee4e','mx-05 reviewed text, panels and 23 recordings');
  }
  if(id==='kh-04'&&release.audio.version==='kh-04-audio-kokoro-v1-04fc5f510afe3f58'){
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["ヴァンナック", "レン", "スレイ・レイ", "レン", "ヴァンナック", "スレイ・レイ", "ヴァンナック", "レン", "スレイ・レイ", "リライト", "ヴァンナック", "リライト", "ヴァンナック", "リライト", "チェンダ", "レン"]);
   assert.equal(mediaDigest(release),'80a1e5c1efdb51519a27a281725018e5a88c016cf8cb0c114df1b992119729d7','kh-04 reviewed text, panels and 16 recordings');
  }
  if(id==='in-13'&&release.audio.version==='in-13-audio-kokoro-v1-066ff0c582046b2c'){
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["レン", "サヴィタ", "サヴィタ", "レン", "サヴィタ", "レン", "サヴィタ", "サヴィタ", "レン", "レン", "サヴィタ", "サヴィタ", "レン", "サヴィタ", "レン", "サヴィタ", "レン"]);
   assert.equal(mediaDigest(release),'acffa1fd9bc4bf5f3eb5b7dbf85553b9514f7e21019a417f1a792aec2a743ae3','in-13 reviewed text, panels and 17 recordings');
  }
  if(id==='th-01'&&release.audio.version==='th-01-audio-kokoro-v1-d59d220f0133e031'){
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["レン", "ノック", "レン", "係員", "レン", "ノック", "ノック", "レン", "ノック", "ノック", "レン", "レン", "ノック", "レン", "ノック", "ラット", "レン", "ラット", "レン", "ノック"]);
   assert.equal(mediaDigest(release),'110d5a108994c912f4c0d9dd984a7bcbba43eb5b35cc6e25fa77d542d60b0058','th-01 reviewed text, panels and 20 recordings');
  }
  if(id==='th-02'&&release.audio.version==='th-02-audio-kokoro-v1-0e4600872a43d5f1'){
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["ラット", "レン", "ラット", "ノック", "ウェイク", "ノック", "ラット", "レン", "ノック", "レン"]);
   assert.equal(mediaDigest(release),'0c303126d7324e443c3789c1e961fcef9067bfa3044967538647b6535a8878ac','th-02 reviewed text, panels and 10 recordings');
  }
  if(id==='th-06'&&release.audio.version==='th-06-audio-kokoro-v1-33902399798479f1'){
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["レン", "船員", "船員", "レン", "レン", "ノック", "船員", "レン", "ノック", "レン"]);
   assert.equal(mediaDigest(release),'829112e6a38fcec4e8ae4098c4651f99f9f3d29af91fc5249b29286b18e9ab2a','th-06 reviewed text, panels and 10 recordings');
  }
  if(id==='kh-01'&&release.audio.version==='kh-01-audio-kokoro-v1-20669be3147b3dc6'){
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["レン", "案内人", "レン", "案内人", "レン", "レン", "受付係", "スレイ・レイ", "レン", "スレイ・レイ", "レン", "レン", "スレイ・レイ", "レン", "スレイ・レイ", "レン"]);
   assert.equal(mediaDigest(release),'e402eb24d7808da7ac0b438f9dd07b4e60bf5196d8edd65c2ccd4ba21136a3e5','kh-01 reviewed text, panels and 16 recordings');
  }
  if(id==='ma-08'&&release.audio.version==='ma-08-audio-kokoro-v1-0592ca8b7b998d51'){
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["イドリス", "サミア", "イドリス", "サミア", "レン", "サミア", "レン", "イドリス", "サミア", "イドリス", "サミア", "レン", "サミア", "サミア", "イドリス", "サミア", "レン", "サミア", "イドリス", "サミア", "イドリス"]);
   assert.equal(mediaDigest(release),'d5144014538ef6900ac5e65ee03349acb0993559a2ef935fd34d036c172fac1a','ma-08 reviewed text, panels and 21 recordings');
  }
  if(id==='mx-01'&&release.audio.version==='mx-01-audio-kokoro-v1-5a9c6d0078c2311c'){
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["リナ", "レン", "リナ", "レン", "リナ", "店員", "レン", "楽器店員", "レン", "マリアム", "レン", "レン", "リナ", "リナ", "レン", "青年", "レン", "青年", "レン", "レン", "青年"]);
   assert.equal(mediaDigest(release),'dacf0d19180da9eb11f5579a356d685761af09f1cc6a6ba1f96b1295d6978cf8','mx-01 reviewed text, panels and 21 recordings');
  }
  if(id==='mx-09'&&release.audio.version==='mx-09-audio-kokoro-v1-711453e5c772a050'){
   assert.deepEqual(release.audio.offscreenLines,['mx-09-l19']);
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["レン", "ルペ", "ルペ", "レン", "ルペ", "レン", "イネス", "リナ", "レン", "ルペ", "イネス", "帰宅中の配達員", "ハル", "レン", "ハル", "レン", "ハル", "配達員", "リナ", "リナ", "レン", "リナ", "レン"]);
   assert.equal(mediaDigest(release),'72127a74bb02fe8f158029890fc4bf68d85db4da9957415a36ba5633513151f3','mx-09 reviewed text, panels and 23 recordings');
  }
  if(id==='th-03'&&release.audio.version==='th-03-audio-kokoro-v1-16392c058ef4f384'){
   assert.deepEqual(release.audio.offscreenLines,["th-03-l04", "th-03-l06"]);
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["レン", "駅員", "レン", "ラット", "レン", "ラット", "ノック", "レン", "ラット", "レン"]);
   assert.equal(mediaDigest(release),'f9e5871e5b6623d6381663df8b3ddb75c848ddd17849d990251c39f6588f4f55','th-03 reviewed text, panels and 10 recordings');
  }
  if(id==='mx-11'&&release.audio.version==='mx-11-audio-kokoro-v1-91a13d71c54b7df3'){
   assert.deepEqual(release.audio.offscreenLines,['mx-11-l16']);
   assert.equal(release.audio.assets[15].speaker,'リナ');
   assert.equal(mediaDigest(release),'3ab0e1a8440548aa2a385fb2d924a5a734098bccfe0acffd070d2de051103d53','mx-11 reviewed 14 panels and 28 clips');
  }
  if(id==='mx-12'&&release.audio.version==='mx-12-audio-kokoro-v1-121992f38e0deede'){
   assert.deepEqual(release.audio.offscreenLines,['mx-12-l10','mx-12-l12']);
   assert.deepEqual([9,11].map(i=>release.audio.assets[i].speaker),['イネス','イネス']);
   assert.equal(mediaDigest(release),'0f001178107668fcabb0e2f16fdff3240cb6a2a3c6c5fab4c2e62b6c5b49df1e','mx-12 reviewed panels and revised audio');
  }
  if(id==='sg-03'&&release.audio.version==='sg-03-audio-kokoro-v1-2211b52613c7df36'){
   assert.equal(mediaDigest(release),'df3d9a4d0afae04c79db27169fd07b3f5281baaf9213780df258930362877141','sg-03 reviewed panels and revised audio');
  }
  if(id==='kh-07'&&release.audio.version==='kh-07-audio-kokoro-v1-881a78cacf8638b7'){
   assert.equal(mediaDigest(release),'f9acec0fd3bbf9f72bdbacbcade79a319de2511a5d8bee4be709683615aef5be','kh-07 reviewed panels and revised audio');
  }
  if(id==='kh-03'&&release.audio.version==='kh-03-audio-kokoro-v1-fee48f48436b306e'){
   assert.deepEqual(release.audio.offscreenLines,['kh-03-l04']);
   assert.equal(release.audio.assets[3].speaker,'受付係');
   assert.equal(mediaDigest(release),'e75fb3eab8dbbe8bf2d4871f22cd5d8506eda6bc501ab157dcb87f84f9f5339b','kh-03 reviewed panels and revised audio');
  }
  if(id==='kh-09'&&release.audio.version==='kh-09-audio-kokoro-v1-988f615c184253f3'){
   assert.equal(mediaDigest(release),'fb38b7c527a1885fac4a71a31c4ca4e6c2caa7064d883319fcba8921608d4fa3','kh-09 reviewed panels and revised audio');
  }
  if(id==='kh-06'&&release.audio.version==='kh-06-audio-kokoro-v1-493d7d1e9a15b85f'){
   assert.deepEqual(release.audio.offscreenLines,['kh-06-l04']);
   assert.deepEqual([3,10,12,13].map(i=>release.audio.assets[i].speaker),['スレイ・レイ','家主','家主','家主']);
   assert.equal(mediaDigest(release),'b82fe4d83a183c7b6eae17c9837904b9aa0a53c982c68154851aae1ef9341cc3','kh-06 reviewed panels and revised audio');
  }
  if(id==='pe-11'&&release.audio.version==='pe-11-audio-kokoro-v1-7db5b4493269b933'){
   assert.deepEqual(release.audio.offscreenLines,["pe-11-l02", "pe-11-l03", "pe-11-l05", "pe-11-l08", "pe-11-l09", "pe-11-l10", "pe-11-l11", "pe-11-l13", "pe-11-l17", "pe-11-l19", "pe-11-l20", "pe-11-l22"]);
   assert.equal(mediaDigest(release),'a6dc9854d0560801eb7e12f8c3fc44427afb336792dafaf8940af284c5be64e2','pe-11 reviewed panels and revised audio');
  }
  if(id==='mx-02'&&release.audio.version==='mx-02-audio-kokoro-v1-44886fd11078c3cd'){
   assert.deepEqual(release.audio.offscreenLines,["mx-02-l14"]);
   assert.equal(mediaDigest(release),'a60a135f566e3e7ddae70859e4d61dee07ef4e215ac46174159c70a2e6d1bb53','mx-02 reviewed panels and revised audio');
  }
  if(id==='sg-04'&&release.audio.version==='sg-04-audio-kokoro-v1-ad2ee800c581724c'){
   assert.equal(mediaDigest(release),'e61ee508a9307e64baf360a09855a5fe45a95bb5f0c55da68aba2308b830dd2b','sg-04 reviewed 8 panels and 16 clips, including revised responses 10 and 13');
  }
  if(id==='kh-02'&&release.audio.version==='kh-02-audio-kokoro-v1-317eff676b4342d2'){
   assert.equal(mediaDigest(release),'f0f2c46b0184c6943bc583588083a0e3a5402c994c5e257d9b71de3c0f92d409','kh-02 reviewed 8 panels, shared hotel clerk and 16 clips');
  }
  if(id==='mx-07'&&release.audio.version==='mx-07-audio-kokoro-v1-4b67dc7cf27c26bd'){
   assert.equal(mediaDigest(release),'305ab9936481e9e0cb410f20738383e9169509710f9e07560773aa7d141d6ac8','mx-07 reviewed 11 panels and 23 clips');
  }
  if(id==='eg-08'&&release.audio.version==='eg-08-audio-kokoro-v1-af372baf8eff5d18'){
   assert.deepEqual(release.manga.afterDialogueScenes,[9]);
   assert.deepEqual(release.audio.offscreenLines,['eg-08-l11','eg-08-l15','eg-08-l17']);
   assert.equal(mediaDigest(release),'f43ef89697feb535566816b85425a8816c277bdced67e8d3dca713ed96a59bfb','eg-08 reviewed 9 panels, final phone reply and 18 clips');
  }
  if(id==='eg-06'&&release.audio.version==='eg-06-audio-kokoro-v1-5acb630a9afe65cf'){
   assert.deepEqual(release.audio.offscreenLines,["eg-06-l13", "eg-06-l15"]);
   assert.deepEqual(release.audio.assets.map(c=>c.speaker),["レン", "マリアム", "レン", "マリアム", "レン", "友人", "旅行者", "マリアム", "レン", "マリアム", "旅行者", "レン", "旅行者", "レン", "旅仲間", "マリアム", "マリアム", "レン", "マリアム"]);
   assert.equal(mediaDigest(release),'1991a04d01dfcdf845cf919e6302d8140bebbe096f552bcc8a3abce2fa508b27','eg-06 reviewed text, panels and 19 recordings');
  }
  assert.ok(ep.media.audio&&ep.recording?.format==='lines',id);
  assert.deepEqual(ep.recording.lines.map(l=>l.lineId),ep.scenes.flatMap(s=>s.lines).map((l,i)=>id+'-l'+String(i+1).padStart(2,'0')),id);
  const dialogueRows=ep.scenes.flatMap((s,i)=>s.lines.map(l=>({...l,sceneId:id+'-s'+String(i+1).padStart(2,'0')})));
  assert.equal(dialogueRows.length,release.audio.assets.length,id);
  assert.deepEqual(ep.recording.lines,release.audio.assets.map((a,i)=>{
   const {lineId,sceneId,path,seconds,speaker,en,ja}=a;
   assert.deepEqual({sceneId,speaker,en,ja},dialogueRows[i],id+' '+lineId);
   return {lineId,sceneId,path:path.slice('rewrite/'.length),seconds};
  }),id);
 }else assert.equal(ep.recording,undefined,id);
}
const costume=JSON.parse(fs.readFileSync(new URL('../editorial/rewrite/costume-studies.json',import.meta.url),'utf8'));
assert.equal(costume.schema,1);
assert.equal(Object.keys(costume.studies).length,29);
assert.ok(Object.values(costume.studies).every(a=>a.designRevision==='runway-20261227'&&a.designSummary&&a.references.includes('F44')));
assert.equal(new Set(Object.values(costume.studies).map(a=>a.sha256)).size,29);
const reuse=JSON.parse(fs.readFileSync(new URL('../editorial/rewrite/audio-reuse-candidates.json',import.meta.url),'utf8'));
assert.equal(reuse.schema,1);
for(const c of reuse.candidates){
 const ep=data.episodes.find(e=>e.id===c.episode), old=dialogue.find(l=>l.id===c.oldId);
 const line=ep?.scenes[c.scene-1]?.lines[c.line-1];
 assert.ok(line&&old&&old.episodeId===c.episode&&line.speaker===old.speaker&&line.en===old.en&&line.en===c.en&&line.ja===c.ja&&line.speaker===c.speaker,c.oldId);
 assert.equal(ep.scriptSha256,c.scriptSha256,c.oldId);
 if(c.checksumVerified)assert.ok(c.sourcePath.startsWith('assets/voice-')&&/^[0-9a-f]{40}$/.test(c.sourceBlobSha)&&c.durationSeconds>0,c.oldId);
}

const costumePaths=new Set(), costumeGallery=fs.readFileSync(new URL('../rewrite/costumes.html',import.meta.url),'utf8');
for(const [id,a] of Object.entries(costume.studies)){
 assert.ok(data.episodes.some(e=>e.id===id)&&a.status==='draft'&&a.review&&a.source,id);
 assert.ok(a.path.startsWith('rewrite/versions/'+id+'-costume-study-v')&&a.path.endsWith('/model.webp')&&a.width>=900&&a.height>=600,id);
 assert.ok(a.references.every(k=>guide.includes('|'+k+'|')),id);
 for(const study of [a,...(a.previousVersions||[])]){
  assert.equal(study.status,'draft',id);
  assert.ok(study.path.startsWith('rewrite/versions/'+id+'-costume-study-v')&&study.path.endsWith('/model.webp')&&study.width>=900&&study.height>=600,study.path);
  assert.ok(!costumePaths.has(study.path),'Duplicate costume version '+study.path);costumePaths.add(study.path);
  hashFile(study);assert.ok(costumeGallery.includes(study.path.slice(8)),study.path);
  if(study.viewOrder){
   assert.equal(study.viewOrder[0],'front',study.path);// The four explicitly labelled views can be in any order after the front.
   assert.deepEqual([...study.viewOrder].sort(),['back','front','left','right'],study.path);
   assert.ok(costumeGallery.includes(study.viewOrder.map(v=>({front:'正面',left:'左側面',right:'右側面',back:'背面'}[v])).join(' → ')),study.path);
  }
 }
}
assert.equal(stats.artProofs,data.episodes.filter(e=>e.artProof).length);
const recordingPlan=JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL('./plan-backpackers-recording.mjs',import.meta.url))],{encoding:'utf8',maxBuffer:8*1024*1024}));
assert.ok(recordingPlan.estimateOnly&&recordingPlan.requiresApproval);
assert.equal(recordingPlan.lines,lines);assert.equal(recordingPlan.episodes,332);
assert.ok(recordingPlan.batches.every(b=>b.speakers.length>=1&&b.speakers.length<=2&&b.characters<=3500));
for(const e of data.episodes){
 let seq=0;
 const expected=e.scenes.flatMap((sc,j)=>sc.lines.map(l=>({sceneId:e.id+'-s'+String(j+1).padStart(2,'0'),lineId:e.id+'-l'+String(++seq).padStart(2,'0'),...l})));
 const batches=recordingPlan.batches.filter(b=>b.episode===e.id);
 assert.ok(batches.length&&batches.every(b=>b.scriptSha256===e.scriptSha256));
 const recorded=batches.flatMap(b=>b.lines);
 assert.deepEqual(recorded.map(({castRole,voiceIdentity,sourceIdentity,delivery,...line})=>line),expected,e.id+' recording plan');
 for(const batch of batches)assert.deepEqual(batch.speakers,[...new Set(batch.lines.map(l=>l.voiceIdentity))]);
 const roles={"th-06":{"2":"花市場の頭巾の船員","3":"花市場で地図を指す男性","7":"花市場の帽子の船員"},"kh-11":{"2":"市場の場面で声を上げた父親","7":"上映会の最後列の男性","9":"上映会の最後列の男性","19":"市場の場面で声を上げた父親"}}[e.id]??(e.id==='vn-01'?{2:'湖畔の客',4:'湖畔の店主',6:'湖畔の店主',12:'扇風機の客'}:
  e.id==='tr-09'?{3:'ジョー',17:'イスタンブール行きの旅人'}:e.id==='tr-10'?{1:'ジョー'}:
  e.id==='np-07'?{6:'ディンボチェの女主人',9:'ディンボチェの女主人'}:{});
 const roleMap={"th-06":{},"kh-01":{"受付係":"シェムリアップの宿の受付","案内人":"アンコールの案内人"},"kh-02":{"受付係":"バッタンバンの宿の受付"},"kh-03":{"受付係":"バッタンバンの宿の受付","店主":"バッタンバンの食堂の店主"},"kh-05":{"運転手":"トゥクトゥクの運転手"},"kh-06":{"家主":"上映会の中庭の家主"},"kh-07":{"家主":"上映会の中庭の家主","男性":"門で雨宿りをした男性"},"kh-09":{"店員":"市場の果物の売り手","撮影者":"桟橋の写真の撮影者"},"kh-10":{"家主":"上映会の中庭の家主","男性":"門で雨宿りをした男性","友人":"きしむ椅子を気に入った友人"},"kh-11":{"子ども":"市場の場面で父をたしなめる息子","撮影者":"桟橋の写真の撮影者"},"kh-12":{"店主":"バッタンバンの食堂の店主"},"in-01":{"宿の人":"デリーの予約先の宿の人"},"in-02":{"店主":"ジャイプールの茶屋の店主","客":"ジャイプールの自転車屋"},"in-08":{"演奏家":"リハーサルの弦奏者","宿の人":"ジャイサルメールの宿の人"},"in-09":{"運転手":"機材搬送の運転手"},"in-10":{"男":"鍵穴を照らしてもらう住人","旅行者":"古い案内を持つ旅行者","客":"階段前の白髪の女性客","青年":"路地で交代する青年"},"in-11":{"歌い手":"最後に駆けつけた歌い手"},"in-12":{"男":"手押し車の男性"}}[e.id]??(e.countryId==='au'?{'カメラの男':'二針','旅人':'ブロークンヒルの上段の旅人','客':'八つの鍋の女性','父':'ネルの父','叔母':'ネルの叔母','青年':'鍋の女性の息子'}:
 e.id==='ma-01'?{'主人':'フェズの茶屋の主人'}:
 e.id==='ma-03'?{'客':'椀を持った女性客','店主':'フェズの陶器店主','売り子':'フェズの陶器店の売り子'}:{});
 const chapterRoles={"sg":{"配達員":"ニザム","店主":"リナが撮影を頼んだ店主","旅人":"上段に移った旅人","店員":"宿近くの店員","作業員":"港の黄色い仕事着の作業員","隣の客":"チャンギの眼鏡の客","通りすがり":"シンガポールの通行人"},"th":{"係員":"ター・ティアンの係員","駅員":"北行き列車の窓口係","店主":"皿を貸す店主","担当者":"対岸の倉庫担当者","主人":"チェンマイの宿主","旅人":"ワローロット市場の旅仲間"},"neva":{"案内係":"ネヴァの案内係","客":"ネヴァの傘の客","観客":"赤ん坊を抱く観客","子ども":"ネヴァの男の子","店員":"ネヴァの食堂の店員","宿の人":"ネヴァの宿の人","果物売り":"ネヴァの果物売り"},"oman":{"店主":"スールの店主","客":"スールの鉛筆の男","隣の客":"スールの隣室の客","食堂の男":"スールの食堂の男","父親":"娘をもつ見学者","来訪者":"スールの中央の見学者","サルマ":"スールのサルマ","ラシド":"スールのラシド"},"fr":{"店員":"ドールの店員","常連客":"ドールの常連客","連れの男":"ドールの監督"},"es":{"客":"東京の鞄の客","オリオル":"オリオル"},"ma":{"若者":"フェズの見習い"}};
 if(e.countryId==='es')chapterRoles.es['ラシド']='スールのラシド';
 const r55RegionalCast={"vn-03":{"宿主":"ハノイの宿の受付"},"vn-04":{"係員":"ハノイの列車窓口係"},"vn-06":{"子ども":"リンの子ども"},"vn-07":{"宿主":"ホイアンの宿の母"},"vn-10":{"客":"雨合羽の母親"},"vn-11":{"宿主":"ホイアンの宿の母","係の男":"ダナン行き仲介窓口の男"},"vn-12":{"店主":"カオラウの店主"},"np-02":{"荷運びの人":"谷の茶屋の荷運びの男","旅行者":"靴下をなくした旅人","おかみ":"谷の茶屋のおかみ"},"np-03":{"旅行者":"村の友人を訪ねる旅人"},"np-04":{"宿主":"ナムチェの宿主","店員":"ヤクのチーズの店員"},"np-05":{"宿主":"ナムチェの宿主"},"np-06":{"旅行者":"鳥の絵を撮る旅行者"},"np-07":{"荷運びの人":"ディンボチェの食堂の荷運びの人"},"np-08":{"旅行者":"写真家の夫"},"np-11":{"旅行者":"山の写真を頼んだ旅人"},"np-12":{"宿主":"ナムチェの宿主","おかみ":"谷の茶屋のおかみ"},"tr-01":{"係員":"カラキョイの搬入口係"},"tr-02":{"店主":"カドゥキョイの喫茶店主"},"tr-04":{"近所の人":"カラキョイの隣店の人","旅行者":"カッパドキアの写真の旅人","受付":"イスタンブールの宿の受付"},"tr-06":{"店主":"四人卓の喫茶店主"},"tr-08":{"自転車の人":"通りの自転車の人"},"tr-09":{"店員":"バスターミナルの売店員","係員":"バスの荷物係"},"tr-10":{"宿の人":"ギョレメの宿主","店主":"ギョレメの通りの店主","宿の娘":"ギョレメの宿の娘"},"tr-11":{"案内人":"谷を歩く案内人"},"tr-12":{"宿の人":"ギョレメの宿主"},"ma-01":{"少年":"フェズのパン屋の少年"},"ma-05":{"少年":"フェズのパン屋の少年"},"ma-09":{"店主":"星の板を仕入れた店主","売り子":"フェズの陶器店の売り子","客":"金曜に帰る器の客"},"ma-10":{"旅行者":"宿のフランス人旅行者"},"ma-11":{"主人":"フェズの茶屋の主人"},"ma-12":{"主人":"フェズの茶屋の主人","少年":"フェズのパン屋の少年"},"eg-01":{"主人":"ギザの宿の主人"},"eg-05":{"サルマ":"ルクソールのサルマ"},"eg-06":{"友人":"西岸のマリアムの友人","旅行者":"アスワンへ向かう旅行者","旅仲間":"船着き場を間違えた旅仲間"},"eg-07":{"作業員":"幕の支柱に手を挟まれた作業員","責任者":"幕を保管した倉庫責任者"},"eg-08":{"宿主":"ルクソールの宿主","旅仲間":"船着き場を間違えた旅仲間"},"eg-10":{"旅仲間":"船着き場を間違えた旅仲間","客":"満席の劇場の最後の客"},"eg-11":{"旅人":"隣席で芝居を見る旅人","子ども":"椅子をたたいた子ども","客":"子どもの隣で見ていた観客"},"mx-01":{"店員":"メキシコシティの売店員","楽器店員":"楽器店の店員","青年":"夜行バスの娘を持つ青年"},"mx-02":{"旅人":"中庭で日程を教えた旅人","店員":"宿近くの店の店員"},"mx-03":{"配達員":"隣の店に豆を届けた別の配達員"},"mx-04":{"案内人":"エトラの料理教室の案内人"},"mx-05":{"配達員":"ルペのいつもの配達員","運転手":"待機していた代車の運転手"},"mx-06":{"係員":"バス予約の取消窓口係","旅人":"モンテ・アルバンのみかんの旅人","同室の客":"宿の上段の客"},"mx-08":{"客":"織物博物館で出会った客","係員":"織物博物館係員","隣の客":"昼食の隣の客"},"mx-09":{"配達員":"ルペのいつもの配達員","帰宅中の配達員":"帰宅バスの別の配達員"},"mx-10":{"配達員":"ルペのいつもの配達員"},"mx-11":{"配達員":"ルペのいつもの配達員","作業員":"荷物置き場で救助された作業員"}};
 const r56RegionalCast={"pe-01":{"店主":"クスコのパン屋の女主人"},"pe-02":{"職人":"サン・ブラスの木彫職人"},"pe-03":{"店主":"クスコの野菜店主"},"pe-04":{"助手":"扉の前で待った助手"},"pe-05":{"担当者":"クスコで機材を確認した会社担当者"},"pe-06":{"旅人":"共用台所でパンを切る旅人"},"pe-07":{"店の人":"食堂の見送りの人","売り手":"川辺の帯の売り手"},"pe-09":{"係員":"クスコ空港窓口係","宿主":"クスコの延泊先の宿主"},"pe-11":{"会場管理者":"クスコ上映会の管理者","職人":"サン・ブラスの木彫職人","娘":"木彫職人の娘","観客":"木彫工房を知る観客"},"bo-01":{"係員":"エルアルト空港係員","宿主":"ラパス到着時の宿主"},"bo-03":{"店員":"コパカバーナの食堂店員"},"bo-04":{"窓口係":"ウユニの振替窓口係"},"bo-05":{"宿主":"ウユニの宿主","旅人":"控えを握った女性の旅人"},"bo-07":{"宿主":"ウユニの宿主","旅人":"カードを配った旅人","旅行者":"ペルードを教える男"},"bo-08":{"案内人":"塩原の地元案内人","旅人":"カードを配った旅人"},"bo-09":{"窓口係":"ウユニの取引窓口係","旅人":"控えを握った女性の旅人","男性客":"同じ席番号の男性客","責任者":"ウユニの取引責任者"},"bo-11":{"宿主":"ウユニの宿主","責任者":"ウユニの取引責任者","旅行者":"隣席でパンの写真を見せた旅人"},"we-01":{"客":"時計の女の子の同行者","旅人":{"6":"ロンドンの相部屋の旅人A","8":"ロンドンの相部屋の旅人B","10":"ロンドンの相部屋の旅人A"},"通りすがり":"横断歩道の通行人","老人":"絵の前の老人"},"we-02":{"老人":"絵の前の老人"},"we-05":{"宿の人":"シャルトルの延泊受付","旅人":"上段の新しい旅人"},"we-07":{"家族":{"1":"家族・電話の声A","2":"家族・電話の声B","3":"家族・電話の声C","10":"家族・電話の声A"},"旅人":"湯沸かしをする宿の客"},"we-09":{"店員":"スープの店の店員"},"we-10":{"旅人":"青い鳥の前の学生"},"we-12":{"旅人":"リスボンの宿の学生"},"ee-02":{"記録担当":"アダの町の記録担当"},"ee-03":{"宿の客":"茶葉をくれた出発客","乗客":"湖畔の駅で降りた乗客","店の人":"湖畔の店の人"},"ee-06":{"乗客":"バスの隣席の乗客","通行人":"プリズレンの道を教えた男","店の人":"プリズレンの豆料理店の人"},"ee-07":{"映写技師":"プリズレンの元映写技師"},"ee-08":{"管理人":"映画館建物の管理人","宿の人":"ミラの世話になった家の息子"},"ee-09":{"管理人":"映画館建物の管理人"},"ee-12":{"宿の人":"スコピエの洗濯かごの人","乗客":"空港の列でペンを貸した乗客"}};
 const r57RegionalCast={
 "us-01": {"乗客":"ブロンクスへ乗り換える乗客","店員":"高架下のピザ店員","店主":"ブロンクスのレコード店主","客":"箱の下を探す常連客","通行人":"盤を抱えた通行人","旅人":"向かいの寝台の旅人"},
 "us-03": {"店主":"ブロンクスのレコード店主","旅人":"向かいの寝台の旅人"},
 "us-04": {"客":{"3":"仕事帰りのダンス客","6":"イマニの旧友"}},
 "us-05": {"店主":"ブロンクスのレコード店主"},
 "us-07": {"知人":"ダニに鍵を届けた年配の男性"},
 "us-08": {"撮影担当":"八分のセットの撮影担当"},
 "us-09": {"撮影担当":"八分のセットの撮影担当"},
 "us-10": {"友人":"水を取りに行った友人の相方"},
 "us-11": {"撮影担当":"八分のセットの撮影担当","客":"二番から歌った女性"},
 "us-12": {"友人":"東京の盤の友人","乗客":"搭乗口の後ろの乗客"},
 "sn-01": {"旅人":"洗濯ばさみを借りた旅人"},
 "sn-04": {"近所の人":"大陸側の店から子を迎える女性","友人":"魚を売る友人","娘":"紙の魚を選んだ娘","船で働く友人":"チャーリーの船の仕事仲間"},
 "sn-06": {"近所の人":"荷車の通り道を使う近所の人","会場の人":{"4":"島の会場担当","8":"窓枠を管理する担当"},"店主":"島で椅子を貸した店主"},
 "sn-08": {"子ども":"濡れた廊下で跳ねる子","近所の人":"雨の中で椅子運びを待つ人","娘":"紙の魚を選んだ娘"},
 "sn-09": {"子ども":{"1":"島の最前列の子","3":"島の最前列の子","4":"島の最前列の子","9":"大陸側の前席の子","11":"大陸側の前席の子"},"観客":"島の最前列の子の母","親":"島の満席で待つ親","娘":"紙の魚を選んだ娘"},
 "sn-10": {"撮影担当":"サン＝ルイの劇団撮影担当","大工":"舞台枠を受け取る大工","店主":"島で椅子を貸した店主"},
 "sn-12": {"運転手":"サン＝ルイを出る車の運転手"},
 "ke-03": {"店主":"カルダモンを量る店主"},
 "ke-04": {"店主":"茶屋で小包を受け取る店主"},
 "ke-05": {"持ち主":"中庭の厨房の持ち主"},
 "ke-06": {"持ち主":"中庭の厨房の持ち主","客":"腕時計を気にする昼の客"},
 "ke-07": {"持ち主":"中庭の厨房の持ち主"},
 "ke-08": {"客":{"5":"かばんを置いた老人","6":"かばんを置いた老人","7":"かばんを置いた老人","9":"返金を受けた客","10":"かばんを置いた老人"},"持ち主":"中庭の厨房の持ち主"},
 "ke-09": {"店の人":"朝の屋台の店の人"},
 "ke-10": {"持ち主":"ハミシの知人の屋根の持ち主"},
 "ke-11": {"持ち主":"中庭の厨房の持ち主","客":"ピラウの看板に足を止めた客"},
 "ke-12": {"店の人":"朝の屋台の店の人"}
 };
 const r58RegionalCast={"zf-01":{"宿の客":"濡れた靴の相部屋の客","宿の人":"延泊先の宿の受付"},"zf-04":{"宿の人":"延泊先の宿の受付"},"zf-07":{"旅行者":{"1":"白い手袋の広告の質問客","9":"銀の輪ゴムの女性","10":"銀の輪ゴムの女性","11":"銀の輪ゴムの女性","12":"銀の輪ゴムの女性"},"会場係":"説明会の受付担当","子ども":"広告の破れから顔を出した子","客":"短い散策を尋ねる窓際の客","父親":"娘の歩く速さを考える父親"},"zf-08":{"旅行者":"銀の輪ゴムの女性","父親":"娘の歩く速さを考える父親","子ども":"傘の絵を描いた娘"},"zf-09":{"旅行者":"銀の輪ゴムの女性とパンを食べた旅人"},"zf-12":{"弟":"テンダイの弟"},"za-01":{"店員":"山の麓のパン店員","店主":"地図を教えた坂の店主","旅行者":"荷物の端を持った旅人"},"za-03":{"女性":"鍋を貸した女性"},"za-04":{"店員":"車輪を探した店員"},"za-08":{"店員":"クロスワードの新聞の店員"},"za-09":{"旅行者":"栓抜きを九年持つ旅人"},"za-10":{"旅行者":"栓抜きを九年持つ旅人","宿主":"ケープタウンの宿主"},"za-12":{"旅行者":"栓抜きを九年持つ旅人","宿主":"ケープタウンの宿主"},"mg-01":{"運転手":"娘に分数を教える運転手"},"mg-03":{"店の人":"トヴォの配達先の店の人","運転手（電話）":"娘に分数を教える運転手（電話）"},"mg-04":{"案内人":"広場の荷車を見守る案内人"},"mg-05":{"運転手":"娘に分数を教える運転手","店の人":"三脚を預かった店の人"},"mg-06":{"運転手":"娘に分数を教える運転手"},"mg-07":{"運転手":"娘に分数を教える運転手"},"mg-09":{"宿の人":"乗合車の席を取る宿の人"},"mg-10":{"運転手":"娘に分数を教える運転手"},"br-01":{"通行人":"要塞の名前を教えた人","同室の客":"靴下を尋ねた同室の客"},"br-02":{"宿の人":"サルヴァドールの宿の人"},"br-03":{"売り手":"アカラジェの女性売り手","同室の客":"靴下を尋ねた同室の客"},"br-04":{"同室の客":"靴下を尋ねた同室の客"},"br-08":{"宿の人":"サルヴァドールの宿の人"},"br-09":{"見物客":"輪のそばで食べ物を勧める客","見学の子":"輪を見学する子"},"br-10":{"見学の子":"輪を見学する子","見物客":"椅子のかかとが引っかかった女性"},"br-11":{"見物客":"椅子のかかとが引っかかった女性","旅人":"ほつれた肩紐の新人旅人"},"br-12":{"通行人":"市場への道の通行人","旅人":"ほつれた肩紐の新人旅人","見物客":"輪のそばで食べ物を勧める客"},"ar-02":{"通行人":"店の再開を尋ねた女性","隣人":"卵の箱を運ぶ隣人"},"ar-04":{"隣人":"箱の絵を頼む隣人","客":{"8":"店の再開を尋ねた女性","9":"玉ねぎのエンパナーダを頼む姉","10":"昔の店を知る客"}},"ar-08":{"通行人":"看板を歩きながら試した人","女性":"看板の文字を読んだ女性","男性":"工具箱の祝いを計画する男性"},"ar-10":{"通行人":"夜の通りのパンの人","旅人":"知っている道まで待った旅人"},"ar-11":{"客":{"2":"赤い線を見上げた客","3":"夜の通りのパンの人","5":"玉ねぎのエンパナーダを頼む姉","7":"玉ねぎのエンパナーダを頼む姉","13":"玉ねぎのエンパナーダを頼む姉"},"妹":"バス運転手の母である妹","男性":"工具箱の祝いを計画する男性"},"cl-01":{"宿の人":"バルパライソの宿の人"},"cl-03":{"男性":"荷物の連れを探す男性"},"cl-04":{"主人":"卵を出した坂の店主"},"cl-06":{"係":"組番号を確かめる係"},"cl-08":{"客":"黄色い影の広場の客"},"cl-09":{"係":"赤い札の受付係"},"cl-10":{"客":"ポストをよけて蹴る客"},"nz-01":{"乗客":"頭を下げてほしいバスの乗客","宿の人":"テカポの宿の受付","宿の客":"スープとパンの相部屋の客"},"nz-02":{"店員":"手袋を試す店の店員"},"nz-05":{"宿の客":"スープとパンの相部屋の客","宿の人":"テカポの宿の受付"},"nz-06":{"旅人":"手が冷える写真の旅人"},"nz-09":{"店の仲間":"テカポのパン屋の仲間","宿の客":"スープとパンの相部屋の客"},"nz-11":{"子ども":"祖母と星を見に来た子","旅人":"三脚を抱えた明日発つ旅人","客":"祖父に星を教わった客","店の仲間":"テカポのパン屋の仲間"},"nz-12":{"乗客":"湖側の席を譲るバスの乗客"}};
 const r58EndCast={"au-01":{"男":"新聞の旅行広告を見せた男性"},"tw-01":{"同室の青年":"揚げパンを半分食べる同室の青年","宿の人":"鹿港の宿の受付"},"tw-02":{"同室の青年":"揚げパンを半分食べる同室の青年"},"tw-06":{"宿の人":"鹿港の宿の受付"},"tw-07":{"来場者":"ねぎを持つメイの旧友"},"uz-01":{"男":"市場への道を教えた男性"},"uz-02":{"案内の人":"紙工房の案内人"},"uz-03":{"売り手":"干し杏を量る売り手"},"uz-05":{"宿の人":"サマルカンドの宿の受付"},"uz-07":{"見学者":"試し紙を手帳に写した客"}};
 recorded.forEach((line,i)=>{
  const suffix=line.speaker.match(/（(?:メッセージ|通話|電話|音声|小声)）$/u)?.[0]??'';
  const root=suffix?line.speaker.slice(0,-suffix.length):line.speaker;
  const cast=root==="船員"&&e.id==="th-10"?"もう片方の箱を待つ船員":chapterRoles[e.countryId]?.[root];
  const expectedR58End=r58EndCast[e.id]?.[line.speaker];
  const r58=r58RegionalCast[e.id]?.[line.speaker];
  const expectedR58=typeof r58==='string'?r58:r58?.[Number(line.sceneId.split('-s').at(-1))];
  const r57=r57RegionalCast[e.id]?.[line.speaker];
  const expectedR57=typeof r57==='string'?r57:r57?.[Number(line.sceneId.split('-s').at(-1))];
  const r56=r56RegionalCast[e.id]?.[line.speaker];
  const expectedR56=typeof r56==='string'?r56:r56?.[Number(line.sceneId.split('-s').at(-1))];
  assert.equal(line.castRole,expectedR58End??expectedR58??expectedR57??expectedR56??roles[i+1]??(r55RegionalCast[e.id]?.[root]?r55RegionalCast[e.id][root]+suffix:undefined)??roleMap[line.speaker]??(cast?cast+suffix:line.speaker),line.lineId+' casting');
 });
}
assert.equal(stats.script,332);
assert.equal(stats.outline,0);
assert.equal(stats.drawnManga,data.episodes.filter(e=>e.art).length);assert.equal(stats.mangaRecheck,data.episodes.filter(e=>e.artReview?.status==='recheck').length);assert.equal(stats.newManga,newManga);assert.equal(stats.newAudio,newAudio);assert.equal(stats.completePublished,completePublished);
assert.equal(stats.drawnManga,stats.newManga+stats.mangaRecheck,'Drawn manga review categories');
const readme=fs.readFileSync(new URL('../editorial/rewrite/README.md',import.meta.url),'utf8');
assert.deepEqual(readme.match(/^- 構成稿のみの話は[^\r\n]+/gm),[
 `- 構成稿のみの話は${stats.outline}話。新脚本の漫画は${stats.drawnManga}話を作画（全コマの美術検品に合格 ${stats.newManga}話、美術再検品中 ${stats.mangaRecheck}話）。検品済みの新音声は${stats.newAudio}話、完成公開は${stats.completePublished}話。`
],'Rewrite README progress summary');
for(const e of data.episodes.filter(e=>['sg','uz','neva','oman','fr','es'].includes(e.countryId))){
 assert.ok(e.scenes.length>=4&&e.scenes.reduce((n,s)=>n+s.lines.length,0)>=8,'Deepened script '+e.id);
}
// R19: these four chapters underwent a second substantive, episode-specific pass.
for(const e of data.episodes.filter(e=>['ee','us','sn','ke'].includes(e.countryId))){
 assert.ok(e.scenes.length>=6&&e.scenes.reduce((n,s)=>n+s.lines.length,0)>=8&&e.scenes.reduce((n,s)=>n+s.text.length,0)>=450,'R19 regression '+e.id);
}
// R20: second substantive pass in southern Africa, Madagascar and South America.
for(const e of data.episodes.filter(e=>['zf','za','mg','br','ar'].includes(e.countryId))){
 assert.ok(e.scenes.length>=6&&e.scenes.reduce((n,s)=>n+s.lines.length,0)>=10&&e.scenes.reduce((n,s)=>n+s.text.length,0)>=490,'R20 regression '+e.id);
}

// R21: episode-specific deepening in the Pacific, Central Asia and final chapters.
for(const e of data.episodes.filter(e=>['cl','nz','au','tw','uz','neva','oman','fr','es'].includes(e.countryId))){
 assert.ok(e.scenes.length>=6&&e.scenes.reduce((n,s)=>n+s.lines.length,0)>=10&&e.scenes.reduce((n,s)=>n+s.text.length,0)>=440,'R21 regression '+e.id);
}
const get=id=>data.episodes.find(e=>e.id===id).scenes.map(s=>s.text+' '+s.lines.map(l=>l.ja).join(' ')).join(' ');
// R72: the recurring traveller introduced as Lina keeps one English name.
// The two forgotten umbrellas are an imagined future outing, not a shared memory.
const dialogueFor=id=>data.episodes.find(e=>e.id===id).scenes.flatMap(s=>s.lines);
for(const ep of scripts){
 for(const line of ep.scenes.flatMap(s=>s.lines)){
  if(line.ja.includes('リナ'))assert.ok(!/\bRina\b/.test(line.en),'Lina spelling '+ep.id);
 }
}
assert.ok(get('br-02').includes('リナと行きたい東京のそば屋')&&get('br-02').includes('傘を忘れて帰りそう'),'BR02 imagined outing');
assert.ok(dialogueFor('ar-12').some(l=>l.en.includes('picturing Lina and me')&&l.ja.includes('想像')),'AR12 imagined outing');

for(const [id,markers] of [['tw-08',['サマルカンド','裏']],['uz-01',['六つの穴','リン']],['uz-08',['写真','ヴェーラ']],['neva-04',['二枚の板','白線']],['neva-08',['オマーン','写真']],['oman-07',['旅費','板','リナ']],['es-01',['東京','ハル','リナ','マヤ','写真','朝ごはん']]])assert.ok(markers.every(k=>get(id).includes(k)),id);
assert.equal(stats.script,scripts.length);assert.equal(stats.outline,332-scripts.length);// R22: full second/third reading pass. Catch accidental narrative inside a Japanese dialogue.
for(const e of data.episodes.filter(e=>['kh','in','vn','np'].includes(e.countryId))){
 assert.ok(e.scenes.length>=7&&e.scenes.flatMap(s=>s.lines).length>=13&&e.scenes.reduce((n,s)=>n+s.text.length,0)>=650,'R22 read-through regression '+e.id);
 for(const l of e.scenes.flatMap(s=>s.lines))assert.ok(!(l.ja.length>45&&l.ja.length>l.en.length*1.3),'R22 probable narrative inside dialogue '+e.id+' '+l.speaker);
}
const continuity=fs.readFileSync(new URL('../editorial/rewrite/continuity-ledger.md',import.meta.url),'utf8');
for(const e of data.episodes.filter(e=>['kh','in','vn','np'].includes(e.countryId)))assert.ok(continuity.includes('|'+e.id+'|'),'Missing continuity ledger '+e.id);
for(const id of ['kh-04','kh-10','kh-12','in-07','in-08','vn-04','vn-10','np-04','np-08']){
 const e=data.episodes.find(e=>e.id===id);
 assert.ok(e.scenes.some(s=>/切り欠|[VＶ]字/.test(s.text)),'Missing V-notch clue '+id);
}
// R23: substantial continuity read-through in Turkey, Morocco and Egypt.
for(const e of data.episodes.filter(e=>['tr','ma','eg'].includes(e.countryId))){
 assert.ok(e.scenes.length>=8&&e.scenes.flatMap(s=>s.lines).length>=14&&e.scenes.reduce((n,s)=>n+s.text.length,0)>=700,'R23 read-through regression '+e.id);
 assert.ok(continuity.includes('|'+e.id+'|'),'Missing R23 continuity ledger '+e.id);
 for(const l of e.scenes.flatMap(s=>s.lines))assert.ok(!(l.ja.length>45&&l.ja.length>l.en.length*1.3),'R23 probable narrative inside dialogue '+e.id+' '+l.speaker);
}
for(const [id,markers] of [['tr-08',['封筒','右袖口','折り跡','V字']],['tr-12',['星','荷札','切り欠き']],['ma-03',['右腰','札','星']],['ma-05',['木枠','若者','右腰']],['ma-09',['共同','確認できない']],['ma-12',['荷札','星']],['eg-03',['V字','星','署名']],['eg-07',['右裾','左肩','白い袖','作業員']],['eg-11',['右裾','補修']],['eg-12',['荷札','オアハカ']]]){
 assert.ok(markers.every(k=>get(id).includes(k)),'R23 clue/continuity '+id);
}
// Verify all Mexico, Peru and Bolivia episodes and their bilingual dialogue.
for(const [countryId,minScenes,minDialogue,minNarration] of [['mx',9,19,950],['pe',9,19,950],['bo',9,19,950]]){
 const chapter=data.episodes.filter(e=>e.countryId===countryId);
 assert.deepEqual(chapter.map(e=>e.id),Array.from({length:12},(_,i)=>countryId+'-'+String(i+1).padStart(2,'0')));
 for(const e of chapter){
  const dialogue=e.scenes.flatMap(s=>s.lines);
  assert.ok(e.scenes.length>=minScenes&&dialogue.length>=minDialogue&&e.scenes.reduce((n,s)=>n+s.text.length,0)>=minNarration,'R46 read-through regression '+e.id);
  assert.ok(continuity.includes('|'+e.id+'|'),'Missing R30 continuity ledger '+e.id);
  for(const l of dialogue)assert.ok(!(l.ja.length>45&&l.ja.length>l.en.length*1.3),'R30 probable narrative inside dialogue '+e.id+' '+l.speaker);
 }
}
for(const [id,markers] of [['bo-12',['置き時計','背比べ','三本']],['we-01',['裏板','線路','踏切','替えのシャツ','裏返し']]])assert.ok(markers.every(k=>get(id).includes(k)),'R46 clock continuity '+id);
for(const [id,markers] of [['mx-05',['青灰色','黄褐色','鍵の輪','パンツ']],['mx-08',['保存','補修']],['mx-11',['荷','ドリフト','イネス']],['pe-03',['市場','リナ','カストディアン']],['pe-11',['黒い画面','エレナ','音']],['bo-04',['黄土色','赤茶','ベスト']],['bo-09',['席番号','旅券']],['bo-12',['ハル','陶片','時計','リナ']]])assert.ok(markers.every(k=>get(id).includes(k)),'R24 clue/continuity '+id);
// R25: West Europe, East Europe and USA: living travel, provenance and explicit consent.
for(const e of data.episodes.filter(e=>['we','ee','us'].includes(e.countryId))){
 assert.ok(e.scenes.length>=7&&e.scenes.flatMap(s=>s.lines).length>=12&&e.scenes.reduce((n,s)=>n+s.text.length,0)>=650,'R25 read-through regression '+e.id);
 assert.ok(continuity.includes('|'+e.id+'|'),'Missing R25 continuity ledger '+e.id);
 for(const l of e.scenes.flatMap(s=>s.lines))assert.ok(!(l.ja.length>45&&l.ja.length>l.en.length*1.3),'R25 probable narrative inside dialogue '+e.id+' '+l.speaker);
}
for(const [id,markers] of [['we-06',['星','写真','確認','原稿料']],['we-08',['砂色','藍','定規','写真']],['we-10',['印刷','見積もり','部数']],['ee-05',['鼠色','藤色','半券']],['ee-09',['星','注文','改修']],['ee-11',['プリント','展示','旧駅舎']],['us-05',['本人','返事','アップロード']],['us-06',['藍','淡黄','タイマー','録音','許可']],['us-10',['三十秒','ダニ','交代']],['us-12',['セネガル','音を外へ配らない','予定']]])assert.ok(markers.every(k=>get(id).includes(k)),'R25 consent/clue/continuity '+id);
// R47: the deep rereading of the European and US arcs.
for(const e of data.episodes.filter(e=>['we','ee','us'].includes(e.countryId))){
 assert.ok(e.scenes.length>=11&&e.scenes.every(scene=>scene.lines.length>=2)&&e.scenes.flatMap(scene=>scene.lines).length>=22&&e.scenes.reduce((n,scene)=>n+scene.text.length,0)>=1050,'R47 read-through regression '+e.id);
}
for(const [id,markers] of [['we-12',['三通りの片仮名','ポーランドのパン']],['ee-01',['三通りの片仮名','リスボン']],['us-09',['とそのときは思った','九十秒']],['us-10',['二分','ダニ','三十秒']]]){
 assert.ok(markers.every(marker=>get(id).includes(marker)),'R47 handoff '+id);
}
// R26: Senegal, Kenya, Zambia/Zimbabwe. Verify continuity ledger, individual scenes and bilingual lines.
for(const e of data.episodes.filter(e=>['sn','ke','zf'].includes(e.countryId))){
 assert.ok(e.scenes.length>=7&&e.scenes.flatMap(s=>s.lines).length>=12&&e.scenes.reduce((n,s)=>n+s.text.length,0)>=650,'R26 read-through regression '+e.id);
 assert.ok(continuity.includes('|'+e.id+'|'),'Missing R26 continuity ledger '+e.id);
 for(const l of e.scenes.flatMap(s=>s.lines))assert.ok(!(l.ja.length>45&&l.ja.length>l.en.length*1.3),'R26 probable narrative inside dialogue '+e.id+' '+l.speaker);
}
for(const [id,markers] of [['sn-02',['奴隷貿易','祖父','写真の番号だけ','会えなかった人には丸']],['sn-03',['胸札','切り欠き','整理番号','立て替え']],['sn-06',['窓','補修材','管理人']],['sn-08',['濡れた紙','払い戻し','問い合わせ先']],['sn-09',['胸札','待っていた人数']],['ke-01',['屋台','asante']],['ke-07',['木の円盤','見積書','利用範囲']],['ke-08',['帳面','代金','夜渡り']],['zf-03',['峡谷','ザンベジ川']],['zf-07',['白手袋','手帳','開かなかった']],['zf-10',['水煙','森','資料']],['zf-11',['ドーラ','宣伝用','写真']]])assert.ok(markers.every(k=>get(id).includes(k)),'R26 scene/continuity '+id);
assert.ok(['祖父に聞けていない','写真の番号の横は空白','会えなかった人の名前につけたのと同じ丸'].every(k=>get('sn-12').includes(k)),'R64 sn-02 to sn-12 incomplete testimony');
// R51: Australia, Taiwan and Uzbekistan read-through; preserve chapter boundaries.
const r51Regions=['au','tw','uz'];
const r51=data.episodes.filter(e=>r51Regions.includes(e.countryId));
assert.equal(r51.length,24,'R51 coverage');
for(const countryId of r51Regions)assert.equal(r51.filter(e=>e.countryId===countryId).length,8,'R51 chapter '+countryId);
for(const e of r51){
 assert.ok(e.scenes.length>=12&&e.scenes.every(scene=>scene.lines.length>=2)&&e.scenes.flatMap(scene=>scene.lines).length>=26&&e.scenes.reduce((n,scene)=>n+scene.text.length,0)>=1000,'R51 read-through regression '+e.id);
 assert.ok(continuity.includes('|'+e.id+'|'),'Missing R51 continuity ledger '+e.id);
}
// R52: last four chapters. Every revised scene has bilingual conversation.
const r52Counts={neva:8,oman:8,fr:1,es:1};
for(const [countryId,count] of Object.entries(r52Counts)){
 const chapter=data.episodes.filter(e=>e.countryId===countryId);
 assert.equal(chapter.length,count,'R52 chapter '+countryId);
 for(const e of chapter){
  assert.ok(e.scenes.length>=12&&e.scenes.every(scene=>scene.lines.length>=2)&&e.scenes.flatMap(scene=>scene.lines).length>=26&&e.scenes.reduce((n,scene)=>n+scene.text.length,0)>=1000,'R52 read-through '+e.id);
  assert.ok(continuity.includes('|'+e.id+'|'),'Missing R52 ledger '+e.id);
 }
}
assert.ok(get('es-01').includes('リナが描いたとおり'), 'Oman breakfast drawing continuity');
// R50: Argentina, Chile, New Zealand read-through and scene-level dialogue.
for(const e of data.episodes.filter(e=>['ar','cl','nz'].includes(e.countryId))){
 assert.ok(e.scenes.length>=12&&e.scenes.every(scene=>scene.lines.length>=2)&&e.scenes.flatMap(scene=>scene.lines).length>=26&&e.scenes.reduce((n,scene)=>n+scene.text.length,0)>=1000,'R50 read-through regression '+e.id);
 assert.ok(continuity.includes('|'+e.id+'|'),'Missing R50 continuity ledger '+e.id);
}
// R49: maintain the three deeper chapter passes, independently edited.
for(const e of data.episodes.filter(e=>['za','mg','br'].includes(e.countryId))){
 assert.ok(e.scenes.length>=11&&e.scenes.every(scene=>scene.lines.length>=2)&&e.scenes.flatMap(scene=>scene.lines).length>=24&&e.scenes.reduce((n,scene)=>n+scene.text.length,0)>=1000,'R49 read-through regression '+e.id);
}
for(const [id,markers] of [['mg-12',['九秒','笑い声']],['br-01',['九秒']],['br-08',['青い机','相部屋']],['br-12',['ラ・ボカ','相部屋']],['ar-01',['ラ・ボカ']]])assert.ok(markers.every(k=>get(id).includes(k)),'R49 handoff '+id);
// R27: South Africa, Madagascar, Brazil: full-episode reading and continuity.
for(const e of data.episodes.filter(e=>['za','mg','br'].includes(e.countryId))){
 assert.ok(e.scenes.length>=7&&e.scenes.flatMap(s=>s.lines).length>=12&&e.scenes.reduce((n,s)=>n+s.text.length,0)>=650,'R27 read-through regression '+e.id);
 assert.ok(continuity.includes('|'+e.id+'|'),'Missing R27 continuity ledger '+e.id);
 for(const l of e.scenes.flatMap(s=>s.lines))assert.ok(!(l.ja.length>45&&l.ja.length>l.en.length*1.3),'R27 probable narrative inside dialogue '+e.id+' '+l.speaker);
}
for(const [id,markers] of [['za-02',['博物館','祖母','地図']],['za-06',['銀','封筒','空白']],['za-07',['予定表','自分','集合場所']],['za-09',['翌日','港','昼前']],['za-11',['皿','週末','写真']],['mg-03',['広告','秒針師','伝言']],['mg-04',['シャッター','トヴォ','電源']],['mg-05',['運転手','出入口','待機']],['mg-07',['配達','仕事先','返事']],['mg-10',['グランディディエ','固有種','苗']],['br-03',['アカラジェ','信仰','オブリガード']],['br-04',['珊瑚','拍子札','見栄え']],['br-08',['休憩','決まった']],['br-10',['椅子','通路','水']],['br-12',['ハル','アテ・ロゴ','リナ']]])assert.ok(markers.every(k=>get(id).includes(k)),'R27 scene/continuity '+id);
// The ferry and screening redraws must keep the old version and use independent panels.
for(const [id,minimum] of [['th-01',8],['kh-07',7]]){
 const current=releaseRecord.episodes[id].manga;
 assert.ok(current.scenes.length>=minimum && current.scenes.every(scene=>scene.length>0),id);
 assert.equal(new Set(current.assets.map(a=>a.sha256)).size,current.assets.length,id);
 for(const image of current.assets)assert.ok(image.width>=1536 && image.height>=1024,image.path);
}
const oldPier=releaseRecord.episodes['th-01'].previousManga.find(a=>a.version==='th-01-manga-v1');
assert.equal(oldPier.scriptSha256,'bb039028f3abc17054d8d667035c15b58160b908dd66849595dce3db4e80f237');
assert.equal(oldPier.assets.length,8);
for(const [id,keys] of [
 ['th-01',['絵葉書','水筒','紫の花束','青い木箱','手帳']],
 ['kh-07',['映写機','担当者','友人に電話']],['kh-08',['地図の裏','麺','三本と四本']],
 ['kh-09',['桟橋','送ろう','ジャイプール']],['kh-10',['電話','連れの男','きしむ音']],
 ['kh-11',['二つ折り','疑問符']],['kh-12',['麺を一本','太い線','すり鉢']]
])assert.ok(keys.every(k=>get(id).includes(k)),id+' story link');
assert.ok(data.episodes.find(e=>e.id==='kh-10').scenes.some(s=>s.lines.some(l=>l.speaker==='友人'&&l.en.includes('squeak'))),'KH10 friend speaks');
// R28: Argentina, Chile and New Zealand, with complete bilingual dialogue and continuity notes.
for(const countryId of ['ar','cl','nz']){
 const chapter=data.episodes.filter(e=>e.countryId===countryId);
 assert.equal(chapter.length,12,'R28 chapter coverage '+countryId);
 for(const e of chapter){
  const dialogue=e.scenes.flatMap(s=>s.lines);
  assert.ok(e.scenes.length>=7&&dialogue.length>=12&&e.scenes.reduce((n,s)=>n+s.text.length,0)>=650,'R28 read-through regression '+e.id);
  assert.ok(continuity.includes('|'+e.id+'|'),'Missing R28 continuity ledger '+e.id);
  for(const l of dialogue)assert.ok(!(l.ja.length>45&&l.ja.length>l.en.length*1.3),'R28 probable narrative inside dialogue '+e.id+' '+l.speaker);
 }
}
for(const [id,markers] of [
 ['ar-01',['ドス・プラトス']],['ar-04',['注文帳']],['ar-11',['玉ねぎ']],
 ['cl-01',['パン屋']],['cl-06',['折れ目']],['cl-12',['パン屋','ピラール']],
 ['nz-02',['玉ねぎ','手袋']],['nz-04',['星図円盤','疑問符']],['nz-08',['ケンタウルス座','星図']],
 ['nz-11',['予報師','雲','写真']],['nz-12',['赤い線','丘の地図','パン袋']]
])assert.ok(markers.every(k=>get(id).includes(k)),'R28 scene/continuity '+id);
assert.equal(stats.lines,lines);assert.equal(stats.scenes,scenes);

// R35. Trace the last seven arcs to the first breakfast and the key left behind.
const homecoming = data.episodes.filter(e=>['au','tw','uz','neva','oman','fr','es'].includes(e.countryId));
assert.equal(homecoming.length,42);
assert.deepEqual(homecoming.map(e=>e.number),Array.from({length:42},(_,i)=>291+i));
const normalizedLine=s=>s.normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim();
const counts=new Map();
// Ren's answer at the end echoes the first breakfast. Only these two occurrences are intentional.
const breakfastEcho=normalizedLine("I haven't decided yet. That's the best part.");
const echoEpisodes=[];
for(const e of scripts)for(const {en} of e.scenes.flatMap(s=>s.lines)){
 const key=normalizedLine(en);counts.set(key,(counts.get(key)||0)+1);
 if(key===breakfastEcho)echoEpisodes.push(e.id);
}
assert.deepEqual(echoEpisodes.sort(),['es-01','sg-01'],'R35 breakfast echo');
const earlyRevisions=['sg-09','sg-10','in-06','in-07'].map(id=>scripts.find(e=>e.id===id));
for(const e of earlyRevisions){
 assert.equal(e.scenes.length,8,e.id);
 assert.ok(e.art && (e.media.manga || e.artReview?.status==='recheck'),e.id);
 assert.deepEqual(e.art.scenes.map(scene=>scene.map(p=>p.panel)),Array.from({length:8},(_,i)=>[i+1]),'Panel order '+e.id);
}
for(const e of [...homecoming,...earlyRevisions]){
 const dialogue=e.scenes.flatMap(s=>s.lines);
 assert.ok(e.scenes.length>=8&&dialogue.length>=15&&e.scenes.reduce((n,s)=>n+s.text.length,0)>=700,'R35 coverage '+e.id);
 assert.ok(continuity.includes('|'+e.id+'|'),'Missing continuity note '+e.id);
 for(const {en} of dialogue){
  const key=normalizedLine(en);
  assert.equal(counts.get(key),key===breakfastEcho&&e.id==='es-01'?2:1,'R35 repeated English dialogue '+e.id+' '+en);
 }
}
for(const [id,words] of [
 ['sg-09',['左手首','コード','ベン','明朝のバス']],['sg-10',['赤いシャツ','ろうそく','葡萄色','東京','サム']],
 ['in-06',['三度目','ミーラ','笑う','旅行鞄','列車']],['in-07',['カルタール','右胸','左腰','右手','白い縦線','切り欠き']],
 ['sg-01',['ハル','仕事の鍵','マヤ']],['sg-12',['夕食','旅先だから']],
 ['au-04',['17時30分','18時','歯ブラシ']],['au-08',['洗濯ばさみ','白紙の札']],
 ['tw-05',['ネル','川側']],['tw-08',['丸印','リナ','遠回り']],
 ['uz-04',['プロフ','翌朝']],['uz-05',['二本','耳','謝礼']],['uz-08',['ヴェーラ','封筒','遠回り']],
 ['neva-06',['三十秒','寝袋','ミハイル']],['neva-08',['宮殿橋','サルマ']],
 ['oman-07',['旅費','リナ']],['oman-08',['下書き','木札','ドール']],
 ['fr-01',['椅子','チェンダ','橋']],['es-01',['サルマ','仕事の鍵','木札','ナヴォへ返送','夕飯','旅先だから']]
])assert.ok(words.every(word=>get(id).includes(word)),'R29 handoff '+id);

const r31=scripts.filter(e=>['we','ee','us'].includes(e.countryId)||['kh-10','kh-11'].includes(e.id));
assert.equal(r31.length,38);
for(const e of r31){
 const dialogue=e.scenes.flatMap(s=>s.lines);
 assert.ok(e.scenes.length>=8&&dialogue.length>=14&&e.scenes.reduce((n,s)=>n+s.text.length,0)>=650,'R31 coverage '+e.id);
 for(const l of dialogue)assert.equal(counts.get(normalizedLine(l.en)),1,'R31 repeated English dialogue '+e.id+' '+l.en);
}
for(const [id,words] of [
 ['kh-10',['右端','V字','曲木','きしむ音']],['kh-11',['左胸','疑問符','タイマー']],
 ['we-12',['リナ','週末','造船所']],['ee-12',['写真','朝の食卓','茶色い染み']],['us-08',['撮影担当','合図']],
 ['us-10',['二分','持ち時間']],['us-11',['ピアノ','二分']],['us-12',['ひと箱','セネガル']]
])assert.ok(words.every(w=>get(id).includes(w)),'R31 continuity '+id);

// R31. Retain the first two editions' evidence even when a revision retires its proof.
for(const [id,motifs] of [['sg-01',['鍵','半熟卵','右肩','おかわり']],['sg-02',['留め金','渡れ','連絡先','赤い丸']]]){
 const ep=scripts.find(s=>s.id===id);
 assert.ok(motifs.every(word=>get(id).includes(word)),'Singapore continuity '+id);
 const original=proofRecord.episodes[id];
 assert.ok(releaseRecord.episodes[id].previousManga.some(m=>m.scriptSha256===original.scriptSha256),'Original script reference '+id);
 assert.notEqual(ep.scriptSha256,original.scriptSha256);
 assert.equal(ep.artProof,undefined,'Do not substitute retired artwork for '+id);
}

// R32. Distinguish replaced hardware from stitching, and a loan from a repair.
const r32=scripts.filter(e=>['sn','ke','zf'].includes(e.countryId)||['sg-03','sg-06','kh-12','in-01','in-05'].includes(e.id));
assert.equal(r32.length,41);
for(const e of r32){
 const dialogue=e.scenes.flatMap(s=>s.lines);
 assert.ok(e.scenes.length>=8&&dialogue.length>=14&&e.scenes.reduce((n,s)=>n+s.text.length,0)>=650,'R32 coverage '+e.id);
 for(const l of dialogue)assert.equal(counts.get(normalizedLine(l.en)),1,'R32 repeated English dialogue '+e.id+' '+l.en);
}
for(const [id,words] of [
 ['sg-03',['肘','左手首','一時間']],['sg-06',['補強','スライダー','ペンチ']],
 ['kh-12',['地図','右端','まだ分からない','サム']],['in-01',['左のケーブル','右の表示','予備','デリー','返金','レイ']],
 ['in-05',['左の表示','端子','新しいケーブル','ハル']],['sn-12',['祖父','魚']],['ke-12',['釣り銭','十一分','リビングストン']],
 ['zf-01',['サム','縫い目']],['zf-12',['スライダー','サム']]
])assert.ok(words.every(w=>get(id).includes(w)),'R32 continuity '+id);
for(const id of ['sg-03','sg-06']){
 const release=releaseRecord.episodes[id], previous=release.previousManga.at(-1);
 assert.ok(release.previousManga.some(ed=>ed.scriptSha256&&ed.scriptSha256!==release.scriptSha256),'Keep prior script binding '+id);
 assert.ok(release.manga.scenes.every(s=>s.length===1),'Dedicated scene panels '+id);
}

const r33=scripts.filter(e=>['za','mg','br'].includes(e.countryId)||['sg-04','sg-05','in-02','in-03'].includes(e.id));
assert.equal(r33.length,40);
for(const e of r33){
 const dialogue=e.scenes.flatMap(s=>s.lines);
 assert.ok(e.scenes.length>=8&&dialogue.length>=14&&e.scenes.reduce((n,s)=>n+s.text.length,0)>=650,'R33 coverage '+e.id);
 for(const l of dialogue)assert.equal(counts.get(normalizedLine(l.en)),1,'R33 repeated English dialogue '+e.id+' '+l.en);
}
for(const [id,words] of [
 ['sg-04',['りんご','赤い輪','アミル']],['sg-05',['左手首','りんご','持ち手']],
 ['in-02',['腰掛け','録音機','店主']],['in-03',['切符','鉛筆','持ち手','棚']],
 ['za-06',['左胸','封筒']],['mg-03',['右腰','遮光板']],['mg-12',['九秒','ヴォラ']],
 ['br-01',['九秒','ミシン']],['br-04',['右胸','拍子札']],['br-12',['リナ','ラ・ボカ']]
])assert.ok(words.every(w=>get(id).includes(w)),'R33 continuity '+id);
for(const id of ['sg-04','sg-05','in-02','in-03']){
 const release=releaseRecord.episodes[id];
 assert.ok(release.manga.scenes.every((s,i)=>s.length===1&&s[0].panel===i+1),'Scene order '+id);
 if(id.startsWith('sg-')){
  const prior=release.previousManga.at(-1);
  assert.ok(release.previousManga.some(ed=>ed.scriptSha256&&ed.scriptSha256!==release.scriptSha256),'Keep prior script binding '+id);
 }
}


// R34. Follow the sign, route and star chart, and the Singapore and India handoffs.
const r34Regions=['ar','cl','nz'];
const r34Episodes=['sg-07','sg-08','in-04','in-05'];
const r34=scripts.filter(e=>r34Regions.includes(e.countryId)||r34Episodes.includes(e.id));
assert.equal(r34.length,40,'R34 coverage');
for(const countryId of r34Regions)assert.equal(r34.filter(e=>e.countryId===countryId).length,12,'R34 chapter '+countryId);
for(const id of r34Episodes)assert.ok(r34.some(e=>e.id===id),'Missing R34 script '+id);
for(const e of r34){
 const dialogue=e.scenes.flatMap(s=>s.lines);
 assert.ok(e.scenes.length>=8&&dialogue.length>=15&&e.scenes.reduce((n,s)=>n+s.text.length,0)>=700,'R34 coverage '+e.id);
 for(const l of dialogue)assert.equal(counts.get(normalizedLine(l.en)),1,'R34 repeated English dialogue '+e.id+' '+l.en);
}
for(const [id,words] of [
 ['sg-07',['靴下','下段','延泊','八']],['sg-08',['タイマー','配達員','灰色','別人']],
 ['in-04',['姉','かご','夕飯','ミーラ']],['in-05',['左の表示','ハル','点検料','ユスフ']],
 ['ar-09',['透明枠','端材']],['ar-12',['ナプキン','ピラール']],
 ['cl-12',['試し紙','主催者に返した','カミラ']],['nz-10',['払い戻し','星図円盤']],['nz-12',['豆腐屋','手帳','ブロークンヒル']]
])assert.ok(words.every(w=>get(id).includes(w)),'R34 continuity '+id);

// Keep the edited episodes and the Vietnam chapter bound to the continuity ledger.
const r36=scripts.filter(e=>e.countryId==='vn'||['sg-11','sg-12','in-08','in-09','in-10','in-11','in-12','in-13','in-14'].includes(e.id));
assert.deepEqual(r36.map(e=>e.id),[
 'sg-11','sg-12','in-08','in-09','in-10','in-11','in-12','in-13','in-14',...Array.from({length:12},(_,i)=>'vn-'+String(i+1).padStart(2,'0'))
],'R36 episode coverage');
for(const e of r36)assert.ok(continuity.includes('|'+e.id+'|'),'Missing R36 continuity note '+e.id);
for(const [id,speakers,words] of [
 ['sg-11',['ファリド','夜渡り'],['サム','ニザム','事務所']],
 ['sg-12',['リナ','マヤ'],['夕食','旅先だから','東京','絵葉書']],
 ['in-08',['ナイナ','マルワーン'],['椅子','拍','バッタンバン']],
 ['in-09',['ラヴィ','夜渡り'],['左腰','右胸','赤いケース','楽器','中庭']],
 ['in-10',['ラヴィ','レン','ナイナ'],['青いテープ','四時','電池']],
 ['in-11',['スイッチ','マルワーン','歌い手'],['カルタール','赤いケース','返金']],
 ['in-12',['ナイナ','レン'],['眼鏡','口笛','ミーラ']],
 ['in-13',['サヴィタ','レン'],['弁当箱','親指','リナ']],
 ['in-14',['サヴィタ','レン'],['菩提樹','ハー','ミシン']],
 ['vn-08',['リン','バオ'],['細い縦縞','角張った眼鏡']],
 ['vn-10',['リン','トゥイ'],['切り欠']]
]){
 const ep=r36.find(e=>e.id===id);
 const voices=new Set(ep.scenes.flatMap(s=>s.lines.map(l=>l.speaker)));
 assert.ok(speakers.every(speaker=>voices.has(speaker)),'R36 missing speaker '+id);
 assert.ok(words.every(word=>get(id).includes(word)),'R36 scene continuity '+id);
}
for(const [id,narration,speaker,en,ja] of [
 ['sg-11','事務所のサム','配達員',"It's Nizam",'ニザムだよ'],
 ['sg-12','リナが携帯','リナ','Check your phone','携帯、見て']
]){
 const ep=r36.find(e=>e.id===id);
 assert.ok(ep.scenes.some(s=>s.text.includes(narration)&&s.lines.some(line=>
  line.speaker===speaker&&line.en.includes(en)&&line.ja.includes(ja)
 )),'R36 dialogue attribution and scene '+id+' '+speaker);
}

// Keep the revised chapters bound to the continuity ledger.
const ledgerEpisodeIds=new Set(continuity.split(/\r?\n/).flatMap(line=>{
 const [,id,note]=line.split('|');
 return id&&note?.trim()?[id]:[];
}));
for(const [countryId,revision] of [
 ['np','R37'],['tr','R37'],['ma','R38'],['eg','R38'],['mx','R39'],['pe','R39'],['bo','R40'],['we','R40'],
 ['ee','R41'],['us','R41'],['sn','R42'],['ke','R42'],['zf','R42'],['za','R42'],
 ['mg','R43'],['br','R43'],['ar','R43'],['cl','R43']
]){
 const chapter=scripts.filter(e=>e.countryId===countryId);
 const expected=original.filter(e=>e.countryId===countryId).map(e=>e.id);
 assert.equal(expected.length,12,revision+' canonical chapter coverage '+countryId);
 assert.deepEqual(chapter.map(e=>e.id),expected,revision+' chapter coverage '+countryId);
 for(const e of chapter){
  const pairs=e.scenes.reduce((n,s)=>n+s.lines.length,0);
  const narration=e.scenes.reduce((n,s)=>n+s.text.length,0);
  assert.ok(e.scenes.length>=8&&pairs>=16&&narration>=740,revision+' read-through regression '+e.id);
  assert.ok(ledgerEpisodeIds.has(e.id),'Missing '+revision+' continuity note '+e.id);
 }
}
for(const id of [
 'in-12','in-13','in-14',
 'vn-01','vn-02','vn-03','vn-04','vn-05','vn-06','vn-07','vn-08','vn-09','vn-10','vn-11','vn-12',
 'tr-01','tr-02','tr-03','tr-04','tr-05','tr-06','tr-07','tr-08','tr-09','tr-10','tr-11','tr-12','ma-01','ma-02','ma-03','ma-04','ma-06','ma-07','ma-10','ma-11','ma-12',
 ...Array.from({length:12},(_,index)=>'np-'+String(index+1).padStart(2,'0'))
]){
 const manga=releaseRecord.episodes[id]?.manga;
 assert.ok(manga,'Missing reviewed manga '+id);
 const ep=scripts.find(e=>e.id===id);
 assert.equal(manga.scenes.length,ep.scenes.length,'Reviewed scene count '+id);
 const tea=id==='in-14'&&manga.version==='in-14-manga-v3';
 for(const [index,scene] of manga.scenes.entries()){
  assert.deepEqual(scene.map(p=>p.panel),tea&&index===4?[5,6]:[index+1+Number(tea&&index>4)],'Reviewed panel order '+id+' scene '+(index+1));
 }
 assert.equal(new Set(manga.assets.map(asset=>asset.sha256)).size,ep.scenes.length+Number(tea),'Distinct reviewed panels '+id);
 assert.equal(new Set(manga.scenes.flat().map(p=>p.alt.normalize("NFKC").trim())).size,ep.scenes.length+Number(tea),"Distinct panel descriptions "+id);
}
// R54: current-script revisions are bound to actual review panels, not new art.
for(const [id,panels] of [
  ['in-13',[1]],['vn-01',[8]],['vn-02',[8]],['vn-03',[1]],['vn-04',[1,6]],
  ['vn-06',[3]],['vn-07',[5]],['vn-08',[9]],['vn-09',[1,8]],['vn-10',[6,8]],
  ['vn-11',[6,7]],['np-03',[4]],['np-04',[4,5,6]],['np-10',[4]]
]){
 const record=releaseRecord.episodes[id];
 const review=record.scriptRevisions.find(r=>r.review.startsWith('R54 GPT-6.3 Astra'));
 assert.ok(review,'Missing R54 manuscript and panel comparison '+id);
 assert.deepEqual(review.panels,panels,id+' reviewed panels');
}
execFileSync(process.execPath,[fileURLToPath(new URL('./check-backpackers-recording-plan.mjs',import.meta.url))],{stdio:'inherit'});
execFileSync(process.execPath,[fileURLToPath(new URL('./build-backpackers-voice-catalog.mjs',import.meta.url)),'--check'],{stdio:'inherit'});
console.log(JSON.stringify({script:scripts.length,outline:332-scripts.length,scenes,lines,drawnManga:stats.drawnManga,drawnPanels,ids:332,originalEpisodes:443,originalDialogue:3188,originalPhrases:2062}));
