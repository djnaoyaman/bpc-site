import {timing} from './audio-times.mjs?v=1';
const m=location.pathname.match(/\/vermeer-shadow-(\d{2})\/(?:index\.html)?$/);
const cues=m&&timing[m[1]];
const bar=document.querySelector('.mast .controls');
if(cues&&bar){
 const dock=document.createElement('div');
 dock.className='shadow-audio-dock';
 const audio=document.createElement('audio');
 audio.controls=true;audio.preload='none';
 audio.setAttribute('aria-label','英語音声・この話を通して聴く');
 audio.src='https://djnaoyaman.github.io/bpc-media/audio/vermeer-shadow/vermeer-shadow-'+m[1]+'/en.mp3';
 const label=document.createElement('p');label.textContent='英語音声';
 const full=document.createElement('button');full.type='button';full.className='shadow-cue';full.textContent='▶ 最初から通して聴く';
 const status=document.createElement('p');status.setAttribute('role','status');status.className='shadow-audio-status';
 dock.append(label,full,audio,status);bar.after(dock);
 let active=null,activeEnd=null,tick=null,selection=0;
 const clear=()=>{if(active)active.setAttribute('aria-pressed','false');active=null;activeEnd=null;};
 const stop=()=>{if(activeEnd!==null&&audio.currentTime>=activeEnd){audio.pause();clear();}else if(activeEnd!==null&&!audio.paused){tick=requestAnimationFrame(stop);}};
 audio.addEventListener('play',()=>{if(activeEnd!==null){if(tick!==null)cancelAnimationFrame(tick);tick=requestAnimationFrame(stop);}});
 audio.addEventListener('pause',()=>{if(tick!==null)cancelAnimationFrame(tick);tick=null;clear();});
 audio.addEventListener('ended',clear);
 audio.addEventListener('error',()=>{status.textContent='音声を読み込めません。通信環境をご確認ください。';});
 const playFrom=(start,revision)=>{
  const seek=()=>{if(revision!==selection)return;try{audio.currentTime=start;}catch{}};
  if(audio.readyState===0)audio.addEventListener('loadedmetadata',seek,{once:true});
  seek();status.textContent='';
  // Enter playback within the click itself, including first use on iOS.
  audio.play().catch(()=>{if(revision===selection){clear();status.textContent='音声バーの再生ボタンをお試しください。';}});
 };
 full.addEventListener('click',()=>{const revision=++selection;clear();playFrom(0,revision);});
 const clip=(button,start,end)=>{
  if(active===button&&!audio.paused){selection++;audio.pause();clear();return;}
  const revision=++selection;
  clear();active=button;activeEnd=end;button.setAttribute('aria-pressed','true');
  playFrom(start,revision);
 };
 for(const [n,range] of Object.entries(cues)){
  const panel=document.querySelector('#panel-'+n);
  if(!panel)continue;
  const boxes=[...panel.querySelectorAll('.story-caption,.dialogue')];
  const perLine=boxes.length===range.length;
  (perLine?range:[[range[0][0],range.at(-1)[1]]]).forEach(([a,b],j)=>{
   const btn=document.createElement('button');btn.type='button';btn.className='shadow-cue';btn.textContent='▶ 英語で聴く';
   btn.setAttribute('aria-pressed','false');btn.setAttribute('aria-label','英語で聴く コマ '+n+(perLine?'・'+(j+1):''));
   btn.addEventListener('click',()=>clip(btn,a,b));
   (perLine?boxes[j]:panel).append(btn);
  });
 }
}
