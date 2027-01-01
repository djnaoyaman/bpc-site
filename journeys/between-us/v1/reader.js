(()=>{"use strict";
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
const prefix="road-talk-between-us-v1:", root="/bpc-site/journeys/between-us/";
function get(k,def){try{return JSON.parse(localStorage.getItem(prefix+k))??def}catch{return def}}
function set(k,v){try{localStorage.setItem(prefix+k,JSON.stringify(v));return true}catch{return false}}
const audio=new Audio();let queue=[], current=null, run=0;
const status=$('#audio-status');
function stop(){run++;queue=[];audio.pause();if(current)current.classList.remove('playing');current=null;const all=$('#play-all');if(all)all.textContent='▶ この話の英語を通して聞く';}
async function play(button,sequence=[]){stop();queue=sequence;const mine=run;async function next(btn){if(mine!==run)return;if(current)current.classList.remove('playing');current=btn;btn.classList.add('playing');audio.src=btn.dataset.audio;if(status)status.textContent='英語音声を再生中';try{await audio.play()}catch{stop();if(status)status.textContent='音声を再生できませんでした。もう一度お試しください。'}}
audio.onended=()=>{if(mine!==run)return;const b=queue.shift();if(b){setTimeout(()=>next(b),180)}else{stop();if(status)status.textContent='再生終了'}};
audio.onerror=()=>{if(mine===run){stop();if(status)status.textContent='音声ファイルを読み込めませんでした。'}};
await next(button);if(mine===run&&sequence.length){const all=$('#play-all');if(all)all.textContent='■ 再生を停止';}}
function wireAudio(){for(const b of $$('[data-audio]')){if(b.dataset.bound)continue;b.dataset.bound="1";b.addEventListener('click',()=>current===b&&!audio.paused?stop():play(b))}}
wireAudio();
const ep=$('[data-episode]');
if(ep){const id=ep.dataset.episode,lang=$('#language'),bookmark=$('#bookmark'), all=$('#play-all');function language(){const mode=get('language','both');ep.classList.toggle('en-only',mode==='en');lang.textContent=mode==='en'?'English only':'日本語＋英語';lang.setAttribute('aria-pressed',String(mode!=='en'))}language();lang.addEventListener('click',()=>{set('language',get('language','both')==='en'?'both':'en');language()});
bookmark.addEventListener('click',()=>{if(set('bookmark',id)){bookmark.textContent='しおりに保存済み';if(status)status.textContent='しおりを保存しました'}else if(status)status.textContent='しおりを保存できませんでした'});
if(get('bookmark',null)===id)bookmark.textContent='しおりに保存済み';
let seq=$$('.panel [data-audio]');all.addEventListener('click',()=>{if(!audio.paused||queue.length){stop();if(status)status.textContent='再生停止'}else if(seq.length)play(seq[0],seq.slice(1))});
for(const b of $$('[data-save]')){function refresh(){const exists=Boolean(get('phrases',{})[b.dataset.save]);b.textContent=exists?'保存済み':'保存';b.setAttribute('aria-pressed',String(exists))}refresh();b.addEventListener('click',()=>{let o=get('phrases',{});if(o[b.dataset.save])delete o[b.dataset.save];else o[b.dataset.save]={en:b.dataset.en,ja:b.dataset.ja,id:b.dataset.save};if(set('phrases',o))refresh();else if(status)status.textContent='保存できませんでした'})}
}
const cont=$('#continue');if(cont){let id=get('bookmark',null);if(/^(0[1-9]|1[0-2])$/.test(id)){cont.href=root+'between-us-'+id+'/';cont.textContent='しおりの第'+Number(id)+'話から読む →';cont.hidden=false}}
const f=$('#place'),q=$('#query'),count=$('#count');if(f&&q){const filter=()=>{let n=0;for(const w of $$('.work')){let show=(!f.value||w.dataset.place===f.value)&&w.dataset.search.normalize('NFKC').toLowerCase().includes(q.value.normalize('NFKC').toLowerCase().trim());w.hidden=!show;n+=Number(show)}count.textContent=n+'作品'};f.addEventListener('change',filter);q.addEventListener('input',filter)}
const saved=$('#saved-list');if(saved){function render(){saved.replaceChildren();const rows=Object.values(get('phrases',{})).filter(x=>/^(0[1-9]|1[0-2])-0[1-6]-0[1-3]$/.test(x.id));if(!rows.length){const p=document.createElement('p');p.textContent='保存した表現はまだありません。';saved.append(p)}for(const l of rows){const p=document.createElement('div');p.className='phrase';const c=document.createElement('div');const en=document.createElement('b');en.lang='en';en.textContent=l.en;const ja=document.createElement('p');ja.textContent=l.ja;const a=document.createElement('button');a.className='small';a.dataset.audio=root+'v1/voice/'+l.id+'.mp3';a.textContent='▶ 聞く';const del=document.createElement('button');del.textContent='保存解除';del.onclick=()=>{const o=get('phrases',{});delete o[l.id];set('phrases',o);render()};const link=document.createElement('a');link.href=root+'between-us-'+l.id.slice(0,2)+'/';link.textContent=' 話を読む';c.append(en,ja,a,link);p.append(c,del);saved.append(p)}wireAudio()}render()}
for(const b of $$('[data-share]'))b.addEventListener('click',async()=>{const link=$('link[rel=canonical]').href;try{if(navigator.share){await navigator.share({title:document.title,url:link})}else{await navigator.clipboard.writeText(link);b.textContent='URLをコピーしました'}}catch(e){if(e.name!=='AbortError')b.textContent='共有URL '+link}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
})();
