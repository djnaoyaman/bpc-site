// Published only when an entire episode's English track has passed review.
const available={"vermeer-01":{"src":"https://djnaoyaman.github.io/bpc-media/audio/vermeer-light/vermeer-01/en.mp3","cues":{"P1-N":[0.12,8.94],"vermeer-01-L01":[9.06,10.28],"vermeer-01-L02":[10.4,14.02],"P2-N":[14.14,24.88],"vermeer-01-L03":[25.0,27.01],"P3-N":[27.13,31.47],"P4-N":[31.59,40.57],"vermeer-01-L04":[40.69,44.33],"vermeer-01-L05":[44.45,47.3],"P5-N":[47.42,56.56],"P6-N":[56.68,64.62],"vermeer-01-L06":[64.74,65.88],"vermeer-01-L07":[66.0,68.44],"CLOSING":[68.56,73.22]}}};
const path='/bpc-site/lib/vermeer-audio.mjs?v=english1';
export const vermeerAudio = id=>Object.hasOwn(available,id)?available[id]:null;
export const cueButton=(id,key,label)=>vermeerAudio(id)?.cues[key]?`<button type="button" hidden data-v-speech-cue="${key}" class="switch-button v-speech-cue">${label}</button>`:'';
export const englishPlayer=(id)=>{const a=vermeerAudio(id);return a?`<section class="v-english-player" data-v-audio-episode="${id}" aria-label="英語音声"><p class="transcript-note" id="v-audio-title">英語音声を通して聴く</p><audio aria-labelledby="v-audio-title" controls preload="none" src="${a.src}"></audio><button type="button" hidden data-v-audio-all class="switch-button">最初から通して聴く</button><p class="v-audio-status" role="status"></p></section>`:'';};
export const staticAudioScript='<script type="module" src="'+path+'"></script>';
export function bindVermeerAudio(root){
 const box=root.querySelector('[data-v-audio-episode]');
 if(!box||box.dataset.bound)return;
 const episode=vermeerAudio(box.dataset.vAudioEpisode), audio=box.querySelector('audio'), status=box.querySelector('[role=status]'), all=box.querySelector('[data-v-audio-all]');
 if(!episode||!audio||!status||!all)return;
 box.dataset.bound='1';
 all.hidden=false;
 let segment=null, timer=0, expectedSeek=null, sequence=0;
 const cancel=()=>{clearTimeout(timer);timer=0;};
 const clear=()=>{cancel();segment=null;root.querySelectorAll('[data-v-speech-cue][aria-pressed=true]').forEach(b=>b.setAttribute('aria-pressed','false'));};
 const play=(key,label)=>{
  clear();sequence++;
  const stamp=sequence;const bounds=key?episode.cues[key]:null;
  if(key&&!bounds)return;
  const start=bounds?.[0]??0;
  if(bounds)segment={end:bounds[1]};
  expectedSeek=start;
  audio.currentTime=start;
  if(key)root.querySelector('[data-v-speech-cue="'+key+'"]')?.setAttribute('aria-pressed','true');
  status.textContent=label+'を再生します。';
  audio.play().catch(()=>{if(stamp===sequence){clear();status.textContent='英語音声を再生できませんでした。もう一度お試しください。';}});
 };
 const arm=()=>{cancel();if(!segment||audio.paused||audio.seeking)return;const remain=segment.end-audio.currentTime;if(remain<=0.035){audio.pause();clear();status.textContent='再生が終わりました。';return;}timer=setTimeout(arm,Math.max(35,1000*remain/audio.playbackRate));};
 audio.addEventListener('timeupdate',arm);
 audio.addEventListener('playing',arm);
 audio.addEventListener('ratechange',arm);
 audio.addEventListener('seeking',()=>{cancel();if(expectedSeek!==null&&Math.abs(audio.currentTime-expectedSeek)<.2){expectedSeek=null;return;}clear();});
 audio.addEventListener('seeked',arm);
 audio.addEventListener('pause',cancel);
 audio.addEventListener('ended',()=>{clear();status.textContent='再生が終わりました。';});
 audio.addEventListener('error',()=>{clear();status.textContent='英語音声を読み込めませんでした。';});
 all.addEventListener('click',()=>play(null,'全編'));
 root.querySelectorAll('[data-v-speech-cue]').forEach(b=>{if(!episode.cues[b.dataset.vSpeechCue])return;b.hidden=false;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>play(b.dataset.vSpeechCue,b.textContent));});
}
if(typeof document!=='undefined')document.querySelectorAll('[data-vermeer-reader]').forEach(bindVermeerAudio);
