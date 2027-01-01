// Read-only static reader QA, not a browser or visual/audio review.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import data from '../rewrite/data.mjs';
const root=new URL('../',import.meta.url);
const file=p=>new URL(p,root);
const read=p=>fs.readFileSync(file(p),'utf8');
const status=JSON.parse(read('rewrite/status.json'));
const manifest=JSON.parse(read('editorial/rewrite/release-manifest.json')).episodes;
const main={innerHTML:'',querySelectorAll:()=>[],querySelector:()=>null,focus(){},append(){}};
const elem={...main,addEventListener(){},textContent:''};
const document={title:'',querySelector:s=>s==='main'?main:elem,querySelectorAll:()=>[],addEventListener(){}};
const localStorage={v:{'bpc.bookmarks':'untouched','bpc.rewrite.reader.v1':JSON.stringify({last:'sg-01',read:['sg-01','unknown','sg-01'],translate:false})},writes:[],getItem(k){return this.v[k]||null},setItem(k,v){this.v[k]=v;this.writes.push(k)}};
const reader=read('rewrite/reader.mjs').replace(/^import[^\n]+\n/,'').replace(/\nroute\(\);\s*$/,'\n');
assert.ok(!reader.includes('import data from'));
const api=new Function('data','document','localStorage','history','window',reader+'\nreturn {renderEpisode,renderIndex,searchMatch,stageOptions,stageMatch,changeStage:v=>stage=v};')(data,document,localStorage,{scrollRestoration:'auto'},{addEventListener(){}});
const actual={episodes:data.episodes.length,arcs:data.arcs.length,script:0,outline:0,scenes:0,lines:0,sources:Object.keys(data.sources).length,sourceLinkedScripts:0,artProofs:0,newManga:0,drawnManga:0,mangaRecheck:0,newAudio:0,completePublished:0};
let searchTests=0,originalLinks=0,mangaLinks=0,navlinks=0,dialogues=0,panels=0;
const count=(s,re)=>[...s.matchAll(re)].length;
const htmlEscape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
for(const [i,r] of data.episodes.entries()){
 const id=r.id,m=manifest[id],arc=data.arcs.find(a=>a.id===r.countryId);
 assert.equal(r.number,i+1,id+' sequence'); assert.ok(arc,id+' country');
 assert.ok(fs.existsSync(file(`journeys/${r.countryId}/${id}/index.html`)),id+' legacy URL'); originalLinks++;
 actual[r.status==='script'?'script':'outline']++; actual.scenes+=r.scenes.length;
 const n=r.scenes.reduce((a,s)=>a+s.lines.length,0);actual.lines+=n;
 actual.sourceLinkedScripts+=Number(r.status==='script'&&!!r.source);if(r.source)assert.ok(data.sources[r.source],id+' source');
 actual.artProofs+=Number(!!r.artProof);actual.drawnManga+=Number(!!r.art);actual.mangaRecheck+=Number(r.artReview?.status==='recheck');actual.newManga+=Number(r.media.manga);actual.newAudio+=Number(r.media.audio);actual.completePublished+=Number(r.media.published);
 assert.equal(r.media.manga,!!(m?.manga?.verified&&m?.manga?.artDirection?.status==='pass'),id+' manga manifest'); assert.equal(r.media.audio,!!m?.audio?.verified,id+' audio manifest');assert.equal(r.media.published,!!m?.published,id+' publication manifest');if(m)assert.equal(r.scriptSha256,m.scriptSha256,id+' manifest digest');
 if(r.art){const ma=m.manga,ps=r.art.scenes.flat();assert.equal(ps.length,ma.assets.length,id+' manga count');for(const [j,p] of ps.entries()){const exp=ma.assets[j];assert.deepEqual([p.panel,'rewrite/'+p.path,p.width,p.height],[exp.panel,exp.path,exp.width,exp.height],id+' panel '+j);assert.ok(fs.existsSync(file('rewrite/'+p.path)),id+' panel file '+j);mangaLinks++;}}
 api.renderEpisode(r);const h=main.innerHTML;const nav=h.match(/<nav class="prev-next"[^>]*>(.*?)<\/nav>/s)?.[1]||'';
 const following=data.episodes.find(x=>x.number>r.number&&x.media.published);
 const nextEdition=h.match(/class="edition-link" href="#([^"]+)"/)?.[1];
 assert.equal(nextEdition,following?.id,id+' next published edition');
 assert.equal(h.includes('href="#complete"'),status.completePublished>0,id+' directory');
 const hrefs=[...nav.matchAll(/href="#([^"]+)"/g)].map(x=>x[1]);assert.deepEqual(hrefs,[data.episodes[i-1]?.id,data.episodes[i+1]?.id].filter(Boolean),id+' nav');navlinks+=hrefs.length;
 const label=r.media.published?'完成版':r.media.manga&&r.media.audio?'新漫画・音声':r.media.manga?'新漫画・脚本':r.artReview?.status==='recheck'?'漫画再検品中':r.media.audio?'新音声・脚本':r.status==='script'?'日英脚本':'構成稿';assert.equal(h.match(/<span class="status [^"]+">([^<]+)<\/span>/)?.[1],label,id+' label');
 for(const re of [/<div class="dialogue">/g,/<p lang="en">/g,/<p lang="ja" class="translation" hidden>/g])assert.equal(count(h,re),n,id+' dialogue/translation');dialogues+=n;
 const narration=[...h.matchAll(/<p class="scene-narration">(.*?)<\/p>/gs)].map(x=>x[1]);assert.deepEqual(narration,r.scenes.map(s=>htmlEscape(s.text)),id+' narration text');
 const spoken=[...h.matchAll(/<div class="dialogue"><span class="speaker">(.*?)<\/span><p lang="en">(.*?)<\/p><p lang="ja" class="translation" hidden>(.*?)<\/p>/gs)].map(x=>x.slice(1));assert.deepEqual(spoken,r.scenes.flatMap(s=>s.lines.map(l=>[l.speaker,l.en,l.ja].map(htmlEscape))),id+' speaker and bilingual text');
 if(r.art){const rendered=[...h.matchAll(/<img src="\.\/([^\"]+)" alt="([^\"]*)" [^>]*?width="(\d+)" height="(\d+)"/g)].map(x=>[x[1],x[2],Number(x[3]),Number(x[4])]);assert.deepEqual(rendered,r.art.scenes.flat().map(p=>[htmlEscape(p.path),htmlEscape(p.alt),p.width,p.height]),id+' rendered panel URL, alt, size');}
 const pc=(r.art?.scenes||r.artProof?.scenes||[]).flat().length;assert.equal(count(h,/<button class="panel-open"/g),pc,id+' render panels');panels+=pc;
 assert.equal(count(h,/class="listen-bar"/g),Number(r.media.audio),id+' playlist limited to verified recordings');
 if(!r.media.audio)assert.ok(!h.includes('id="read-breaks"'),id+' no listening control without audio');
 if(r.media.audio&&(r.art?.afterDialogueScenes?.length||r.art?.scenes.flat().some(p=>p.beforeLine||p.afterDialogue)))assert.ok(h.includes('id="read-breaks" type="checkbox">'),id+' reading break defaults to off');
 const offscreen=[...h.matchAll(/<small class="offscreen-cue">(.*?)<\/small><audio controls preload="none" src="\.\/([^"]+)"/g)].map(x=>x.slice(1));
 const expectedCues=(m?.audio?.assets||[]).filter(l=>m.audio.offscreenLines?.includes(l.lineId)).map(l=>[htmlEscape(l.speaker)+'の声（画面外）',l.path.slice(8)]);
 assert.deepEqual(offscreen,expectedCues,id+' offscreen speakers and clip paths');
 if(id==='mx-05'&&m?.audio?.version==='mx-05-audio-kokoro-v1-773883def8ea5786'){
  assert.deepEqual(offscreen,[['イネスの声（画面外）',r.recording.lines[22].path]]);
 }
 if(r.media.audio){
  assert.equal(n,r.recording.lines.length,id+' continuous playback covers every line');
  assert.ok(h.includes('合成音声（Kokoro）'),id+' synthetic voice credit');
  assert.deepEqual([...h.matchAll(/<audio controls preload="none" src="\.\/([^"]+)"/g)].map(x=>x[1]),r.recording.lines.map(l=>l.path),id+' audio order');
 }
 assert.equal(count(h,/<audio controls/g),(r.recording?.lines||[]).length,id+' recordings');assert.ok(h.includes(`href="../journeys/${r.countryId}/${id}/"`),id+' legacy reader link');
 if(r.art||r.artProof)assert.ok(h.includes('id="proof-toggle"'),id+' panel toggle');if(r.status==='script'){assert.ok(h.includes('id="translation"'),id+' translation toggle');assert.ok(h.includes('id="read-toggle"'),id+' read toggle');}
 for(const q of [id,String(i+1),'第'+(i+1)+'話',r.countryId+' '+r.chapterNumber,arc.name+'編 第'+r.chapterNumber+'話']){assert.deepEqual(data.episodes.filter(api.searchMatch(q)).map(x=>x.id),[id],id+' search '+q);searchTests++;}
}
for(const k in status)assert.equal(actual[k],status[k],k+' status.json');
if(status.completePublished){
 api.renderIndex();assert.ok(main.innerHTML.includes('href="#complete"'));
 api.renderIndex(true);
 assert.deepEqual([...main.innerHTML.matchAll(/class="edition-link" href="#([^"]+)"/g)].map(m=>m[1]),data.episodes.filter(r=>manifest[r.id]?.published).map(r=>r.id));
}
const filterCounts={};for(const [stage] of api.stageOptions){api.changeStage(stage);api.renderIndex();const ids=[...elem.innerHTML.matchAll(/href="#([^"]+)"/g)].map(x=>x[1]);assert.deepEqual(ids,data.episodes.filter(api.stageMatch).map(x=>x.id),stage+' filter');filterCounts[stage]=ids.length;}
assert.deepEqual([...new Set(localStorage.writes)],['bpc.rewrite.reader.v1']);assert.equal(localStorage.v['bpc.bookmarks'],'untouched');
console.log(JSON.stringify({actual,searchTests,originalLinks,mangaLinks,navlinks,dialogues,panels,filterCounts,storageWrites:localStorage.writes.length,scope:'static reader only; no real browser, visual, or audio verification'},null,2));
