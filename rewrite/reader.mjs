import data from './data.mjs?v=060074385c5cb56c';
const main=document.querySelector('main');
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eps=data.episodes, arcs=data.arcs, map=new Map(eps.map(r=>[r.id,r]));
const full=eps.filter(r=>r.status==='script').length, outline=eps.length-full;
const recheck=eps.filter(r=>r.artReview?.status==='recheck').length;
const manga=eps.filter(r=>r.media?.manga).length, audio=eps.filter(r=>r.media?.audio).length, complete=eps.filter(r=>r.media?.published).length;
const original=r=>'../journeys/'+r.countryId+'/'+r.id+'/';
const status=r=>r.media?.published?'完成版':r.media?.manga&&r.media?.audio?'新漫画・音声':r.media?.manga?'新漫画・脚本':r.artReview?.status==='recheck'?'漫画再検品中':r.media?.audio?'新音声・脚本':r.status==='script'?'日英脚本':'構成稿';
const flag=r=>'<span class="status '+r.status+'">'+status(r)+'</span>';
// This draft reader keeps its own on-device progress. Never overwrite original comic bookmarks.
const progressKey='bpc.rewrite.reader.v1';
function getProgress(){
 try{const v=JSON.parse(localStorage.getItem(progressKey)||'{}');return {read:Array.isArray(v?.read)?v.read.filter(id=>map.get(id)?.status==='script'):[],last:typeof v?.last==='string'&&map.has(v.last)?v.last:null,translate:v?.translate!==false};}
 catch{return {read:[],last:null,translate:true};}
}
const progress=getProgress();
let readIds=new Set(progress.read), lastId=progress.last, translate=progress.translate;
function saveProgress(){try{localStorage.setItem(progressKey,JSON.stringify({read:[...readIds],last:lastId,translate}));return true;}catch{return false;}}
function resume(){
 const last=map.get(lastId);
 return '<div class="progress-summary"><p>読了 <strong>'+readIds.size+' / '+full+'</strong> 脚本</p><progress aria-label="脚本の読了進捗" max="'+full+'" value="'+readIds.size+'"></progress>'+(last?'<a class="resume-link" href="#'+last.id+'">続きから · 第'+last.number+'話 '+e(last.title)+'</a>':'')+'</div>';
}
let stage='all', search='', unreadOnly=false;
// Normalize input without changing the displayed manuscript or its stable episode IDs.
const normalized=v=>String(v??'').normalize('NFKC').toLowerCase().trim();
const arcMap=new Map(arcs.map(a=>[a.id,a]));
let searchText;
function getSearchText(){return searchText??=new Map(eps.map(r=>[r.id,[r.title,r.originalTitle,r.id,r.number,r.chapterNumber,arcMap.get(r.countryId).name,...r.scenes.flatMap(s=>[s.text,...s.lines.flatMap(l=>[l.en,l.ja,l.speaker])])].map(normalized).join(' ')]));}
function searchMatch(q){
 if(!q)return ()=>true;
 const number=q.match(/^(?:第\s*)?(\d{1,3})(?:\s*話)?$/u);
 if(number)return r=>r.number===Number(number[1]);
 if(/^[a-z]+-\d+$/u.test(q))return r=>r.id===q;
 const local=q.match(/^(.+?)\s*(?:第\s*)?(\d{1,3})(?:\s*話)?$/u);
 if(local){
  const name=local[1].trim().replace(/編$/u,'');
  const arc=arcs.find(a=>normalized(a.name)===name||a.id===name);
  if(arc)return r=>r.countryId===arc.id&&r.chapterNumber===Number(local[2]);
 }
 const terms=q.split(/\s+/u), index=getSearchText();
 return r=>terms.every(term=>index.get(r.id).includes(term));
}
const stageOptions=[['all','すべて'],...(manga?[['manga','新漫画あり']]:[]),...(recheck?[['recheck','漫画再検品中']]:[]),...(audio?[['audio','新音声あり']]:[]),...(complete?[['complete','完成版']]:[]),['script','脚本のみ'],...(outline?[['outline','構成稿']]:[])];
const stageMatch=r=>stage==='all'||(stage==='manga'&&r.media?.manga)||(stage==='recheck'&&r.artReview?.status==='recheck')||(stage==='audio'&&r.media?.audio)||(stage==='complete'&&r.media?.published)||(stage==='script'&&r.status==='script'&&!r.art&&!r.media?.audio)||(stage==='outline'&&r.status==='outline');
let openArc='';
function nav(r,label){return r?'<a class="ep-nav" href="#'+r.id+'"><small>'+e(label)+' · 第'+r.number+'話</small><strong>'+e(r.title)+'</strong><span aria-hidden="true">'+(label==='前の話'?'←':'→')+'</span></a>':'';}
function source(r){
 if(!r.source)return '<p class="provenance">人物・事件・会話は創作です。地名・文化の個別確認と新規素材制作は別工程です。</p>';
 const s=data.sources[r.source], context=s.kind==='context';
 const related=(s.related||[]).map(id=>data.sources[id]).filter(Boolean).map(t=>'<div class="related-source"><p><a href="'+e(t.url)+'" rel="noopener">'+e(t.title)+'</a></p><p><strong>'+(t.kind==='context'?'資料で確認した背景':'本人の報告')+'</strong>　'+e(t.reported)+'</p><p><strong>作品上の再構成</strong>　'+e(t.adapted)+'</p></div>').join('');
 return '<details class="provenance"><summary>'+(context?'地理・文化の参考資料と創作の範囲':'参考にした旅行者の記録と脚色の範囲')+'</summary><p><a href="'+e(s.url)+'" rel="noopener">'+e(s.title)+'</a></p><p><strong>'+(context?'資料で確認した背景':'本人の報告')+'</strong>　'+e(s.reported)+'</p><p><strong>作品上の再構成</strong>　'+e(s.adapted)+'</p><p>'+(context?'地理・文化を確認した資料です。人物・事件・英語台詞は創作です。':'記録された経験そのものの独立調査ではありません。英語台詞は新たに書いた教材用の創作です。')+'</p>'+related+'</details>';
}
// Use the publication decision, never the presence of a preview or an audio file.
const editions=eps.filter(r=>r.media?.published);
function editionLink(r,caption){
 return '<a class="edition-link" href="#'+e(r.id)+'"><small>'+caption+'第'+r.number+'話 · '+e(arcMap.get(r.countryId).name)+'編 · '+r.recording.lines.length+'台詞</small><strong>'+e(r.title)+'</strong><span aria-hidden="true">→</span></a>';
}
function editionIndex(){
 if(!editions.length)return '';
 return '<section class="editions" aria-labelledby="editions-title"><h2 id="editions-title" tabindex="-1">漫画と英語音声で楽しむ<span>完成版 '+complete+'話</span></h2><div class="edition-grid">'+editions.map(r=>editionLink(r,'')).join('')+'</div></section>';
}
function editionNav(r){
 if(!editions.length)return '';
 const next=editions.find(t=>t.number>r.number);
 return '<nav class="edition-nav" aria-label="完成版を読む">'+(next?editionLink(next,'次の完成版 · '):'')+'<a href="#complete">完成版の一覧へ</a></nav>';
}
function renderIndex(onlyEditions=false){
 if(onlyEditions&&editions.length){
  document.title='完成版一覧 | バックパッカーズシンドローム';
  main.innerHTML='<div class="intro"><p class="kicker">BACKPACKERS SYNDROME</p><h1 tabindex="-1">完成版一覧</h1><p>各話の「通して聴く」で、英語の台詞に合わせて漫画を読めます。</p>'+editionIndex()+'<a href="./">全31地域編の目次に戻る</a></div>';
  return;
 }
 document.title='バックパッカーズシンドローム 改稿版 | Road Talk';
 main.innerHTML='<section class="intro"><p class="kicker">BACKPACKERS SYNDROME</p><h1 tabindex="-1">もう一度、<br>あの街へ。</h1><p class="lead">物語を旅そのものへ戻す。'+(outline?'全'+eps.length+'話の新構成を公開しています。':'全'+eps.length+'話の日英読書脚本を読めます。')+'</p><div class="metrics"><div><strong>'+full+'</strong><span>話の脚本初稿</span></div><div><strong>'+manga+'</strong><span>話の美術合格</span></div><div><strong>'+audio+'</strong><span>話の新音声</span></div></div>'+resume()+'<div class="intro-links">'+(complete?'<a class="primary" href="#complete">漫画と英語音声で楽しむ · 完成版 '+complete+'話</a>':'')+(eps[0].media.published?'<a class="primary" href="#sg-01">第1話を読んで聴く</a>':'<a class="primary" href="#sg-01">第1話から改稿脚本を読む</a>')+'<a href="../journeys/">既存のカラー漫画を読む</a></div><p class="notice">改稿版は'+(outline?'構成稿と日英脚本の制作途中です。':'全話の脚本初稿を収載しています。読み直し・深化を継続中です。')+(recheck?'新漫画のうち '+recheck+' 話は美術再検品中です。':'')+'新脚本と漫画・音声が揃い、本番検証済みの完成話は '+complete+' / '+eps.length+' 話。既存の漫画・音声とは別の版です。</p></section><section class="contents" aria-labelledby="contents-heading"><h2 id="contents-heading">全31地域編</h2><div class="filter"><label for="search">地域・題名・話数・台詞で探す</label><input type="search" id="search" autocomplete="off" placeholder="第116話、エジプト 1、coffee など" value="'+e(search)+'">'+((manga||recheck||audio||outline)?'<fieldset><legend>読める版で絞る</legend>'+stageOptions.map(([id,label])=>'<label><input type="radio" name="stage" value="'+id+'"'+(stage===id?' checked':'')+'>'+label+'</label>').join('')+'</fieldset>':'')+'<label class="unread-filter"><input type="checkbox" id="unread-only"'+(unreadOnly?' checked':'')+'>未読の脚本だけ</label></div><p id="matches" role="status"></p><div id="arc-list"></div></section>';
 document.querySelector('#search').addEventListener('input',ev=>{search=ev.target.value;renderResults()});
 document.querySelector('#unread-only').addEventListener('change',ev=>{unreadOnly=ev.target.checked;renderResults()});
 document.querySelectorAll('[name=stage]').forEach(el=>el.addEventListener('change',ev=>{stage=ev.target.value;renderResults()}));
 renderResults();
}
function renderResults(){
 const q=normalized(search), match=searchMatch(q);
 const list=eps.filter(r=>stageMatch(r)&&match(r)&&(!unreadOnly||(r.status==='script'&&!readIds.has(r.id))));
 document.querySelector('#matches').textContent=list.length+'話';
 document.querySelector('#arc-list').innerHTML=arcs.map(a=>{
  const rs=list.filter(r=>r.countryId===a.id);if(!rs.length)return '';
  const n=rs.filter(r=>r.status==='script').length;
  return '<details class="arc" '+(q||stage!=='all'||openArc===a.id||(!openArc&&a.id==='sg')?'open':'')+'><summary><div><span class="chapter">CHAPTER '+String(a.chapter).padStart(2,'0')+'</span><strong>'+e(a.name)+'</strong></div><span class="arc-count">'+rs.length+'話'+(n===rs.length?'':' · 脚本 '+n+'話')+'</span></summary><ol class="episodes">'+rs.map(r=>'<li><a href="#'+r.id+'"><span class="ep-number">'+r.number+'</span><span class="ep-title">'+e(r.title)+'</span>'+(readIds.has(r.id)?'<span class="read-mark">読了</span>':'')+flag(r)+'</a></li>').join('')+'</ol></details>';
 }).join('')||'<p>条件に合う話がありません。検索語や絞り込み条件を変えてください。</p>';
}
// Individual high-resolution art is aligned to scenes, with text and translations retained.
function panelButton(panel,image){
 return '<button class="panel-open" type="button" aria-haspopup="dialog" aria-label="第'+panel.panel+'コマを拡大。'+e(panel.alt)+'">'+image+'<span aria-hidden="true">拡大</span></button>';
}
function artPanels(art,scene,approved,slot=0){
 if(!art)return '';
 const allAfter=art.afterDialogueScenes?.includes(scene+1)??false;
 const panels=art.scenes[scene].filter(p=>(allAfter||p.afterDialogue ? -1 : (p.beforeLine??0))===slot);
 if(!panels.length)return '';
 const hidden=approved?'':' hidden';
 if(art.format==='panels')return '<div class="art-panels"'+hidden+'>'+panels.map((p,i)=>'<figure class="art-panel">'+panelButton(p,'<img src="./'+e(p.path)+'" alt="'+e(p.alt)+'" '+(scene===0&&i===0&&approved?'fetchpriority="high"':'loading="lazy"')+' decoding="async" width="'+p.width+'" height="'+p.height+'">')+'</figure>').join('')+'</div>';
 return '<div class="art-panels proof-panels"'+hidden+'>'+art.scenes[scene].map(panel=>{
  const column=(panel.panel-1)%art.columns,row=Math.floor((panel.panel-1)/art.columns);
  return '<figure class="proof-panel" style="--panel-ratio:'+art.width/art.columns+'/'+art.height/art.rows+'">'+panelButton(panel,'<img src="./'+e(art.path)+'" alt="'+e(panel.alt)+'" loading="lazy" decoding="async" width="'+art.width+'" height="'+art.height+'" style="--panel-w:'+art.columns*100+'%;--panel-h:'+art.rows*100+'%;--panel-x:'+(-100*column)+'%;--panel-y:'+(-100*row)+'%">')+'</figure>';
 }).join('')+'</div>';
}
function bindPanelViewer(episodeId){
 const panels=[...main.querySelectorAll('.panel-open')];
 if(!panels.length)return;
 const dialog=document.createElement('dialog');
 dialog.className='panel-dialog';
 dialog.setAttribute('aria-labelledby','panel-viewer-title');
 dialog.setAttribute('aria-describedby','panel-viewer-status');
 dialog.innerHTML=`<header><h2 id="panel-viewer-title">漫画のコマ</h2><button type="button" class="panel-close" autofocus>閉じる</button></header>
 <div class="panel-viewport" role="region" aria-label="コマの画像" tabindex="0"><div class="panel-feedback"><p role="status"></p><button type="button" class="panel-retry" hidden>再試行</button></div></div>
 <div class="panel-controls"><button type="button" class="panel-prev">前のコマ</button><button type="button" class="panel-zoom" aria-pressed="false">拡大</button><button type="button" class="panel-next">次のコマ</button><p id="panel-viewer-status" role="status" aria-atomic="true"><span class="panel-position"></span><span class="panel-description"></span></p></div>`;
 main.append(dialog);

 const viewport=dialog.querySelector('.panel-viewport');
 const close=dialog.querySelector('.panel-close');
 const previous=dialog.querySelector('.panel-prev');
 const next=dialog.querySelector('.panel-next');
 const zoom=dialog.querySelector('.panel-zoom');
 const positionLabel=dialog.querySelector('.panel-position');
 const description=dialog.querySelector('.panel-description');
 const feedback=dialog.querySelector('.panel-feedback');
 const message=feedback.querySelector('[role=status]');
 const retry=feedback.querySelector('.panel-retry');
 let opener, index, request=0;
 function setZoom(enabled){
  zoom.setAttribute('aria-pressed',String(enabled));
  viewport.classList.toggle('is-zoomed',enabled);
  positionZoom();
 }
 function positionZoom(){
  const image=viewport.querySelector('figure img');
  if(!image||!viewport.classList.contains('is-zoomed')){
   viewport.scrollTo(0,0);
   return;
  }
  // The torn arrow is at the foot of the notebook. Keep it in view even in landscape.
  const notebook=episodeId==='pe-09'&&panels[index].closest('.scene')===main.querySelectorAll('.scenes .scene')[5];
  const x=notebook?0.54:0.5;
  const y=notebook?0.89:0.5;
  viewport.scrollTo(viewport.scrollWidth*x-viewport.clientWidth/2,
                    viewport.scrollHeight*y-viewport.clientHeight/2);
 }
 async function showPanel(position){
  if(position<0||position>=panels.length)return;
  const current=++request;
  index=position;
  if(document.activeElement===retry)viewport.focus();
  retry.hidden=true;
  feedback.hidden=false;
  message.textContent='コマの画像を読み込み中…';
  viewport.querySelector('figure')?.remove();
  setZoom(false);
  previous.setAttribute('aria-disabled',String(index===0));
  next.setAttribute('aria-disabled',String(index===panels.length-1));
  const figure=panels[index].parentElement.cloneNode(false);
  const image=panels[index].querySelector('img').cloneNode();
  positionLabel.textContent=(index+1)+' / '+panels.length+' コマ';
  description.textContent=' '+image.alt;
  image.loading='eager';
  image.removeAttribute('fetchpriority');
  try{
   await image.decode();
  }catch{
   if(current!==request||!dialog.open||!dialog.isConnected)return;
   message.textContent='コマの画像を読み込めませんでした。';
   retry.hidden=false;
   return;
  }
  if(current!==request||!dialog.open||!dialog.isConnected)return;
  message.textContent='';
  feedback.hidden=true;
  figure.append(image);
  viewport.append(figure);
  positionZoom();
 }
 panels.forEach((panel,position)=>panel.addEventListener('click',()=>{
  opener=panel;
  showPanel(position);
  dialog.showModal();
 }));
 previous.addEventListener('click',()=>showPanel(index-1));
 next.addEventListener('click',()=>showPanel(index+1));
 retry.addEventListener('click',()=>showPanel(index));
 zoom.addEventListener('click',()=>setZoom(zoom.getAttribute('aria-pressed')==='false'));
 close.addEventListener('click',()=>dialog.close());
 // Native focus restoration runs before the queued close event. Never steal
 // focus from a reader who has already navigated to another panel.
 dialog.addEventListener('close',()=>{
  if(opener?.isConnected&&!dialog.open&&
     (document.activeElement===document.body||dialog.contains(document.activeElement))){
   opener.focus({preventScroll:true});
  }
 });
 dialog.addEventListener('keydown',ev=>{
  if(ev.key==='Tab'&&!ev.altKey&&!ev.ctrlKey&&!ev.metaKey){
   const last=ev.shiftKey?close:next;
   if(ev.target===last){
    ev.preventDefault();
    (ev.shiftKey?next:close).focus();
   }
   return;
  }
  if(ev.altKey||ev.ctrlKey||ev.metaKey||ev.shiftKey)return;
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key))return;
  // Magnified artwork can be panned with the arrow keys when the image area has focus.
  if(ev.target===viewport&&feedback.hidden&&viewport.classList.contains('is-zoomed')){
   if(ev.key==='Home'||ev.key==='End'){
    ev.preventDefault();
    viewport.scrollTop=ev.key==='End'?viewport.scrollHeight:0;
   }
   return;
  }
  ev.preventDefault();
  const target=ev.key==='Home'?0:ev.key==='End'?panels.length-1:index+(ev.key==='ArrowLeft'?-1:1);
  if(target!==index)showPanel(target);
 });
}
// One user-activated element keeps the playlist playable across mobile media policies.
let leaveEpisode=()=>{};
function bindListening(){
 const clips=[...main.querySelectorAll('.dialogue audio')];
 if(!clips.length)return;
 const bar=main.querySelector('.listen-bar'),button=bar.querySelector('button');
 const status=bar.querySelector('output'),follow=bar.querySelector('input');
 const rows=clips.map(a=>a.closest('.dialogue'));
 const linger=main.querySelector('#read-breaks');
 // Anchor each break to the preceding clip, even across scene boundaries.
 // An illustration before the very first clip is already visible on entry.
 const delayed=[];
 rows.forEach((row,i)=>{
  const before=row.previousElementSibling,after=row.nextElementSibling;
  if(i&&before?.matches('.art-panels'))delayed.push({panel:before,last:i-1});
  if(after?.matches('.art-panels:last-child'))delayed.push({panel:after,last:i});
 });
 const track=new Audio();
 track.preload='none';
 let index=0,running=false,disposed=false,request=0;
 function reveal(){
  for(const {panel,last} of delayed){
   const hide=running&&follow.checked&&linger?.checked&&index<=last;
   panel.style.visibility=hide?'hidden':'';
   panel.inert=!!hide;
  }
 }
 if(linger){
  follow.addEventListener('change',()=>{linger.disabled=!follow.checked;reveal()});
  linger.addEventListener('change',reveal);
 }
 function mark(row){
  for(const node of rows)node.classList.toggle('speaking',node===row);
 }
 function pause(){
  request++;
  running=false;
  reveal();
  track.pause();
  mark(null);
  button.textContent='続きから再生';
 }
 function problem(){
  if(disposed||!running)return;
  pause();
  track.removeAttribute('src');
  status.textContent=(index+1)+'番の音声を読み込めません。';
  button.textContent='再試行';
 }
 function play(attempt=0){
  if(disposed)return;
  for(const clip of clips)clip.pause();
  const row=rows[index],ticket=++request;
  running=true;
  reveal();
  button.textContent='一時停止';
  status.textContent=(index+1)+' / '+clips.length+'　'+(row.querySelector('.offscreen-cue')||row.querySelector('.speaker')).textContent;
  if(track.src!==clips[index].src)track.src=clips[index].src;
  track.play().then(()=>{
   if(disposed||ticket!==request)return;
   mark(row);
   if(follow.checked){
    const box=row.getBoundingClientRect();
    if(box.top<bar.getBoundingClientRect().bottom+8||box.bottom>innerHeight-12){
     row.scrollIntoView({block:'center',behavior:'instant'});
    }
   }
  }).catch(error=>{
   if(disposed||!running||ticket!==request)return;
   // A temporary HTML error response can surface as an unsupported audio source.
   // Retry the same URL only before this line has begun. Never skip a line.
   if(attempt<2 && !track.currentTime &&
      (track.error?.code===2||track.error?.code===4||error?.name==='NotSupportedError')){
    mark(null);
    status.textContent=(index+1)+'番の音声を再取得中…';
    setTimeout(()=>{
     if(disposed||!running||ticket!==request)return;
     track.src=clips[index].src;
     play(attempt+1);
    },attempt===0?500:1500);
    return;
   }
   problem();
  });
 }
 track.addEventListener('ended',()=>{
  if(disposed||!running||!track.ended)return;
  const scene=rows[index].closest('.scene');
  const next=scene.nextElementSibling;
  const quiet=rows[index+1]?.closest('.scene')!==scene&&next?.matches('.scene')&&!next.querySelector('.dialogue');
  const panel=delayed.find(p=>p.last===index&&!p.panel.hidden&&p.panel.closest('.scene')===scene)?.panel;
  const upcoming=delayed.find(p=>p.last===index&&!p.panel.hidden)?.panel;
  const target=follow.checked&&linger?.checked&&(panel||(quiet&&next)||upcoming);
  if(++index<clips.length){
   if(!target){play();return}
   pause();
   status.textContent='ここでひと休み。読んだら続きを再生';
   showReading(target);
   return;
  }
  index=0;
  pause();
  button.textContent='もう一度聴く';
  status.textContent='全'+clips.length+'台詞を再生しました';
  // End on the first silent scene, even when the chapter has several.
  const tail=rows.at(-1).closest('.scene').nextElementSibling;
  const end=target||(follow.checked&&tail?.matches('.scene')&&!tail.querySelector('.dialogue')&&tail);
  if(end){
   status.textContent+='。続きは絵と本文で';
   showReading(end);
  }
 });
 function showReading(node){
  const sticky=getComputedStyle(bar).position==='sticky';
  const top=(sticky?bar.getBoundingClientRect().height:0)+16;
  window.scrollBy({top:node.getBoundingClientRect().top-top,behavior:'instant'});
 }
 track.addEventListener('pause',()=>{
  if(running&&track.paused&&!track.ended&&!track.error)pause();
 });
 button.addEventListener('click',()=>running?pause():play());
 clips.forEach((clip,j)=>{
  clip.addEventListener('play',()=>{
   if(disposed||clip.paused)return;
   if(running)pause();
   for(const other of clips)if(other!==clip)other.pause();
   mark(rows[j]);
  });
  clip.addEventListener('pause',()=>{if(clip.paused&&!running)rows[j].classList.remove('speaking')});
 });
 function silence(){
  if(running)pause();
  for(const clip of clips)clip.pause();
 }
 main.querySelectorAll('.panel-open').forEach(el=>el.addEventListener('click',silence));
 window.addEventListener('pagehide',silence);
 leaveEpisode=()=>{
  disposed=true;
  silence();
  track.removeAttribute('src');
  track.load();
  window.removeEventListener('pagehide',silence);
  leaveEpisode=()=>{};
 };
}
function renderEpisode(r){
 const c=arcs.find(a=>a.id===r.countryId),i=eps.indexOf(r);
 openArc=c.id; lastId=r.id; saveProgress();
 document.title=r.title+' | 改稿版 Road Talk';
 const lines=r.scenes.reduce((n,s)=>n+s.lines.length,0),approved=!!r.art,art=r.art||r.artProof,artPass=r.media.manga;
 const mediaLabel=artPass?'新漫画':approved?'再検品中の漫画':'作画試作';
 let lineNumber=0;
 // Keep short Japanese phrases together when the title wraps on a phone.
 const heading=e(r.title).replace(/[^、。！？]{1,10}[、。！？]/gu,(part,offset,full)=>
  offset===0||'、。！？'.includes(full[offset-1])?'<span class="title-phrase">'+part+'</span>':part);
 const audioControl=l=>{
  const clip=r.recording?.lines[lineNumber++];
  const offscreen=clip&&r.recording.offscreenLines?.includes(clip.lineId);
  const cue=offscreen?'<small class="offscreen-cue">'+e(l.speaker)+'の声（画面外）</small>':'';
  return clip?cue+'<audio controls preload="none" src="./'+e(clip.path)+'" aria-label="'+e(l.speaker)+'の英語音声"></audio>':'';
 };
 const canPause=r.media.audio&&r.scenes.some((s,j)=>s.lines.length&&(
  art?.afterDialogueScenes?.includes(j+1)||art?.scenes[j].some(p=>p.afterDialogue||p.beforeLine>1||(p.beforeLine===1&&r.scenes.slice(0,j).some(t=>t.lines.length)))||
  (r.scenes[j+1]?.lines.length===0&&r.scenes.slice(j+2).some(t=>t.lines.length))));
 const breaks=canPause?'<label class="reading-mode"><input id="read-breaks" type="checkbox"> 台詞を追うとき、絵や地の文を読むところで止める</label>':'';
 main.innerHTML='<article class="manuscript"><nav class="crumb" aria-label="パンくず"><a href="./">改稿版の目次</a><span>／ '+e(c.name)+'編</span></nav><header class="episode-head"><p class="kicker">CHAPTER '+String(c.chapter).padStart(2,'0')+' · 通算 '+r.number+'話</p><div class="episode-heading"><h1 tabindex="-1">'+heading+'</h1>'+flag(r)+'</div><div class="view-controls"><a href="'+original(r)+'">既存の漫画・音声へ</a>'+(r.status==='script'?'<button type="button" id="translation" aria-pressed="'+translate+'">和訳<span aria-hidden="true"> '+(translate?'ON':'OFF')+'</span></button>':'')+(art?'<button type="button" id="proof-toggle" aria-pressed="'+approved+'">'+mediaLabel+'<span aria-hidden="true">'+(approved?'を隠す':'を表示')+'</span></button>':'')+'</div>'+(artPass?'<p class="notice">新脚本と美術基準に対応した検品済み漫画です。'+(r.media.audio?'英語の合成音声（Kokoro）を通して聴けます。各台詞の下では一つずつ再生できます。':'新音声の制作は継続中です。')+(r.media.published?'':' 完成版の確認は継続中です。')+'</p>':approved?'<p class="notice">新しい美術基準で再検品中の漫画です。旧版の画像は保持しています。完成数には含みません。</p>':art?'<p class="notice">作画試作です。完成漫画には含みません。</p>':r.media.audio?'<p class="notice">台詞ごとの検品済み新音声を再生できます。</p>':'')+'<p class="notice">'+(r.status==='script'?(r.media.published?'漫画・英語音声付き。':'改稿脚本（深化・素材制作中）。')+r.scenes.length+'場面・'+lines+'台詞。':'新構成の3場面。日英の会話台本・作画・録音は未制作です。')+'</p>'+breaks+'</header>'+(r.media.audio?'<div class="listen-bar" role="group" aria-label="英語の連続再生"><button type="button">通して聴く</button><output aria-live="polite">全'+lines+'台詞</output><label><input type="checkbox" checked> 台詞を追う</label></div>':'')+'<div class="scenes">'+r.scenes.map((s,j)=>'<section class="scene">'+artPanels(art,j,approved)+'<p class="scene-narration">'+e(s.text)+'</p>'+s.lines.map((l,k)=>artPanels(art,j,approved,k+1)+'<div class="dialogue"><span class="speaker">'+e(l.speaker)+'</span><p lang="en">'+e(l.en)+'</p><p lang="ja" class="translation"'+(translate?'':' hidden')+'>'+e(l.ja)+'</p>'+audioControl(l)+'</div>').join('')+artPanels(art,j,approved,-1)+'</section>').join('')+'</div>'+source(r)+(r.status==='script'?'<div class="read-actions"><button type="button" class="read-button" id="read-toggle" aria-pressed="'+readIds.has(r.id)+'">読了<span aria-hidden="true">'+(readIds.has(r.id)?'済み · 取り消す':'にする')+'</span></button><span id="read-message" role="status">読了 '+readIds.size+' / '+full+' 話</span></div>':'')+'<nav class="prev-next" aria-label="前後の話">'+nav(eps[i-1],'前の話')+nav(eps[i+1],'次の話')+'</nav>'+editionNav(r)+'<p class="return-link"><a href="./">全31地域編の目次に戻る</a></p></article>';
 bindPanelViewer(r.id);
 bindListening();
 document.querySelector('#proof-toggle')?.addEventListener('click',ev=>{
  const visible=ev.currentTarget.getAttribute('aria-pressed')==='true';
  ev.currentTarget.setAttribute('aria-pressed',String(!visible));
  ev.currentTarget.querySelector('span').textContent=visible?'を表示':'を隠す';
  document.querySelectorAll('.art-panels').forEach(el=>el.hidden=visible);
 });
 document.querySelector('#read-toggle')?.addEventListener('click',ev=>{
  if(readIds.has(r.id))readIds.delete(r.id);else readIds.add(r.id);
  const saved=saveProgress();
  ev.currentTarget.setAttribute('aria-pressed',readIds.has(r.id));
  ev.currentTarget.querySelector('span').textContent=readIds.has(r.id)?'済み · 取り消す':'にする';
  document.querySelector('#read-message').textContent='読了 '+readIds.size+' / '+full+' 話'+(saved?'':'（このブラウザでは保存できません）');
 });
 document.querySelector('#translation')?.addEventListener('click',ev=>{translate=!translate;
  const saved=saveProgress();
  const message=document.querySelector('#read-message');
  if(message)message.textContent='読了 '+readIds.size+' / '+full+' 話'+(saved?'':'（和訳の設定はこのブラウザでは保存できません）');
  ev.currentTarget.setAttribute('aria-pressed',translate);ev.currentTarget.querySelector('span').textContent=translate?' ON':' OFF';document.querySelectorAll('.translation').forEach(el=>el.hidden=!translate)});
}
let renderedUrl;
function route(focus=false){
 // Fragment traversal can emit both popstate and hashchange.
 if(renderedUrl===location.href)return;
 leaveEpisode();
 renderedUrl=location.href;
 const r=map.get(location.hash.slice(1));
 const previousLink=focus&&!r?history.state?.readerLink:null;
 if(r)renderEpisode(r);
 else {
  if(previousLink?.kind==='episode')openArc=map.get(previousLink.id)?.countryId||openArc;
  renderIndex(location.hash==='#complete');
 }
 if(!focus)return;

 const linkSelectors={directory:'.intro-links [href="#complete"]',edition:'.edition-link[href="#'+(map.has(previousLink?.id)?CSS.escape(previousLink.id):'')+'"]',resume:'.resume-link',intro:'.intro-links .primary[href="#'+(map.has(previousLink?.id)?CSS.escape(previousLink.id):'')+'"]'};
 const returnLink=previousLink?.kind==='episode'
  ?main.querySelector('.episodes a[href="#'+CSS.escape(previousLink.id)+'"]')
  :previousLink&&main.querySelector(linkSelectors[previousLink.kind]);
 const heading=main.querySelector('h1');
 if(returnLink) returnLink.focus();
 else {
  heading.focus({preventScroll:true});
  window.scrollTo(0,0);
 }
}
document.querySelector('.skip')?.addEventListener('click',ev=>{ev.preventDefault();main.focus();main.scrollIntoView({block:'start'});});
document.addEventListener('click',ev=>{
 const link=ev.target.closest('a[href]');
 if(!link||ev.defaultPrevented||ev.button!==0||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
 const currentEpisode=map.has(location.hash.slice(1));
 const href=link.getAttribute('href');
 if((currentEpisode||location.hash==='#complete')&&href==='./'){
  ev.preventDefault();
  history.pushState(null,'',link.href);
  route(true);
 }else if(!currentEpisode&&href.startsWith('#')&&(href==='#complete'||map.has(href.slice(1)))){
  // Store the link on its own history entry so Back can restore keyboard focus.
  const kind=href==='#complete'?'directory':link.matches('.edition-link')?'edition':link.closest('.episodes')?'episode':link.matches('.resume-link')?'resume':'intro';
  history.replaceState({...history.state,readerLink:{kind,id:href.slice(1)}},'');
 }
});
history.scrollRestoration='manual';
window.addEventListener('popstate',()=>route(true));
window.addEventListener('hashchange',()=>route(true));
route();
