import {roadImage} from './image-origin.mjs?v=1';
const labels = {gb:'イギリス',fr:'フランス',es:'スペイン',pt:'ポルトガル',pl:'ポーランド',ba:'ボスニア・ヘルツェゴビナ',xk:'コソボ',mk:'北マケドニア',zm:'ザンビア',zw:'ジンバブエ'};
const multi = {we:['gb','fr','es','pt'],ee:['pl','ba','xk','mk'],zf:['zm','zw']};
const flags = 'sg th kh in vn np tr ma eg mx pe bo gb fr es pt pl ba xk mk us sn ke zm zw za mg br ar cl nz'.split(' ');
const heroAlt = {sg:'初めての旅先、シンガポール編の表紙'};
const artOverride = {sg:'https://djnaoyaman.github.io/bpc-images/assets/noir-cuts/singapore-cover.jpg',kh:'https://djnaoyaman.github.io/bpc-images/assets/noir-cambodia/arc-cover.jpg',vn:'https://djnaoyaman.github.io/bpc-images/assets/noir-vietnam/arc-cover.jpg',np:'https://djnaoyaman.github.io/bpc-images/assets/noir-nepal/arc-cover.jpg'};
const pad = n => String(n).padStart(2,'0');
const matched = (value, needle) => value.normalize('NFKC').toLocaleLowerCase('ja').includes(needle);
export const countryKeys=country=>multi[country.id] || [country.id];

export function filmHome({chapters, first, latest, latestCountry, recent, route, indexUrl, journeyMap, separateFlag, escape, publishedSummary, sample}) {
 const get=id=>chapters.find(x=>x.country.id===id);
 const primary=(href,label)=>`<a class="fg-primary" href="${href}">${label}</a>`;
 const listCountry=(country)=> {
  const ids=countryKeys(country);
  return '<span class="fg-countries">'+ids.map(id=>{
   const k=flags.indexOf(id);
   const name=labels[id] || country.name;
   const separate = separateFlag(id);
   if (separate) return '<span class="fg-country">'+separate+escape(name)+'</span>';
   if (id==='au') return '<span class="fg-country"><span class="journey-flag journey-flag-au" aria-hidden="true"></span>'+escape(name)+'</span>';
   return `<span class="fg-country">${k<0?'':`<span class="journey-flag" style="--flag-offset:${(100*k/(flags.length-1)).toFixed(6)}%" aria-hidden="true"></span>`}${escape(name)}</span>`;
  } ).join('')+(country.oneShot ? '<span class="fg-country">読み切り</span>' : '')+'</span>';
 };
 const picture=({country,opening},use,essential=false)=>{
  const p=opening.panels?.find(x=>x.src);
  const src=use==='feature'?artOverride[country.id] || p?.src:use==='hero'&&country.id==='sg'?artOverride.sg:p?.src;
  if(!src)return '<span class="fg-picture-placeholder"></span>';
  const alt=src===artOverride[country.id]?(heroAlt[country.id] || country.name+'編の扉絵'):(p?.alt||'');
  return `<img src="${escape(roadImage(src))}" alt="${escape(alt)}"${essential?' fetchpriority="high"':' loading="lazy"'} decoding="async">`;
 };
 const sec=(k,html,extra='')=>`<div class="fg-section-head"><div><p class="fg-kicker" lang="en">${k}</p>${html}</div>${extra}</div>`;
 const frames=chapters.map((x,i)=>`<article class="fg-frame" role="group" aria-label="${i+1}／${chapters.length}"><a href="${route(x.opening)}" aria-label="${escape(x.country.name)}編 ${x.country.oneShot ? "読み切り" : "第1話"}を読む">${picture(x,'hero',i===0)}<div class="fg-film-caption"><span class="fg-kicker" lang="en">CHAPTER ${pad(x.country.chapter)}</span><strong>${escape(x.country.title)}</strong>${listCountry(x.country)}</div></a></article>`).join('');
 const card=(x,i)=>`<article class="fg-feature fg-feature-${i+1}"><a class="fg-image-link" href="${route(x.opening)}" aria-label="${escape(x.country.name)}編の${x.country.oneShot ? "読み切り" : "第1話"}を読む">${picture(x,'feature')}</a><div class="fg-feature-body"><p class="fg-kicker" lang="en">CHAPTER ${pad(x.country.chapter)}</p>${listCountry(x.country)}<h3>${escape(x.country.title)}</h3><p>${escape(x.country.mood || x.country.quest)}</p><div class="fg-links">${primary(route(x.opening), x.country.oneShot ? '読み切りを読む' : '第1話を読む')}<a href="${indexUrl(x.country.id)}">${escape(x.country.name)}編の目次</a></div></div></article>`;
 const cards=[...new Set(['np','vn','kh',...recent])].map(get).filter(Boolean).slice(0,6).map(card).join('');
 const lookup=chapters.map(({country,opening})=>{
  const find=[country.name,country.title,...country.places,...countryKeys(country).map(k=>labels[k]).filter(Boolean)].join(' ');
  return `<li data-fg-search="${escape(find)}"><span class="fg-serial" aria-hidden="true">${pad(country.chapter)}</span><div>${countryKeys(country).length>1?`<strong>${escape(country.name)}編</strong>`:''}${listCountry(country)}<span class="fg-places">${escape(country.places.join(' / '))}</span></div><div class="fg-index-actions"><a href="${route(opening)}" aria-label="${escape(country.name)}編の${country.oneShot ? "読み切り" : "第1話"}を読む">${country.oneShot ? "読み切り" : "第1話"}</a><a href="${indexUrl(country.id)}" aria-label="${escape(country.name)}編の目次">目次</a></div></li>`;
 }).join('');
 return `<div class="film-home">
 <section class="fg-hero" aria-labelledby="home-title">
   <div class="fg-hero-text"><p class="fg-kicker" lang="en">A GRAPHIC JOURNEY BY MINA</p><h1 id="home-title"><span>ヒーロー、</span><span>ひとり旅。</span></h1><p>あの街に、まだ話の続きがある。</p><div class="fg-links">${primary(route(first),'第1話から旅に出る')}<button type="button" data-home-chapters>全編を見る</button></div></div>
   <div class="fg-reel" role="region" aria-label="全${chapters.length}編の表紙と冒頭の絵"><div class="fg-window" id="film-window" tabindex="0" aria-label="左右にスワイプ、または矢印キーで各編を見る">${frames}</div><div class="fg-reel-controls"><button type="button" data-fg-step="-1" aria-controls="film-window">前の編</button><span class="fg-kicker" data-fg-frame aria-live="polite">01 / ${pad(chapters.length)}</span><button type="button" data-fg-step="1" aria-controls="film-window">次の編</button></div></div>
 </section>
 <aside class="fg-release"><span class="fg-kicker" lang="en">PUBLICATION LOG</span><b>${publishedSummary}</b><a href="${route(latest)}">${escape(latestCountry.name)}編の${latestCountry.oneShot ? "読み切り" : "最新話"}</a></aside>
 <section class="fg-section" aria-labelledby="fg-feature-title">${sec('CURATED JOURNEYS','<h2 id="fg-feature-title">街の光が消える前に。</h2>','<p>山と川、雨の街。絵の先に、そこへ行く理由がある。</p>')}<div class="fg-feature-grid">${cards}</div></section>
 <section class="fg-section" aria-labelledby="fg-first-title">${sec('FIRST STORY','<h2 id="fg-first-title">最初のひと言から。</h2>')}<article class="fg-opening"><a class="fg-image-link" href="${route(first)}" aria-label="シンガポール編を第1話から読む">${picture(get(first.countryId),'opening')}</a><div>${listCountry(get(first.countryId).country)}<h3>${escape(first.title)}</h3><p>早朝の空港。ひと口も飲まれなかったコーヒーが、レンの旅を変える。</p>${primary(route(first),'漫画と会話を読む')}</div></article></section>
 <section class="fg-section fg-index" aria-labelledby="home-chapter-title">${sec('03 / JOURNEY INDEX','<h2 id="home-chapter-title" tabindex="-1">全'+chapters.length+'編の旅。</h2>','<p>地図から、あるいは地名から。どの編も第1話から読めます。</p>')}${journeyMap(chapters,route,escape,listCountry)}
 <label class="fg-search">国・都市・編名で絞り込む<input type="search" data-fg-query placeholder="例：サラエヴォ"></label><p class="fg-count" data-fg-count role="status"></p><ol class="fg-index-list">${lookup}</ol><a class="fg-inline" href="#/world">世界の舞台をもっと見る</a></section>
 <section class="fg-section fg-english" aria-labelledby="fg-english-title">${sec('ENGLISH ON THE ROAD','<h2 id="fg-english-title">言葉で、旅が動く。</h2>','<p>宿、食堂、夜行バス。英語は、登場人物がその場で必要とした言葉から。</p>')}<div class="fg-study"><div class="fg-phrase"><p class="fg-kicker" lang="en">SINGAPORE / FIRST CONVERSATION</p><blockquote lang="en">${escape(sample?.en)}</blockquote><p>${escape(sample?.ja)}</p><button type="button" class="fg-primary" data-speak-line="${escape(sample?.id)}">レンの声を聞く</button></div><div class="fg-use"><p>01　注文する</p><p>02　宿をもう一泊取る</p><p>03　また会おうと言う</p>${primary('#/phrases','旅のことば帳')}</div></div></section>
 <section class="fg-section fg-author" aria-labelledby="fg-author-title"><img src="https://djnaoyaman.github.io/bpc-images/assets/mina-logo.svg" width="200" height="200" alt="MINA" loading="lazy"><div><p class="fg-kicker" lang="en">THE DIRECTOR / MINA</p><h2 id="fg-author-title">なぜ、旅を漫画にするのか。</h2><p>50カ国以上を歩いた作者MINAの旅から。英語を覚えるだけでは終わらない。読み終えたあと、まだ知らない街へ出たくなる漫画を。</p><div class="fg-links">${primary('#/about','作品と作者について')}<a href="https://djnaoyaman.github.io/#project-road-talk">MINAのサイト</a></div></div></section>
 </div>`;
}
export function bindFilmHome(main){
 const reel=main.querySelector('.fg-window'), panels=[...reel.children];
 const prev=main.querySelector('[data-fg-step="-1"]'),next=main.querySelector('[data-fg-step="1"]');
 const readout=main.querySelector('[data-fg-frame]');
 const current=()=>Math.max(0,Math.min(panels.length-1,Math.round(reel.scrollLeft/Math.max(1,reel.clientWidth))));
 const update=()=>{const i=current(),status=pad(i+1)+' / '+pad(panels.length);if(readout.textContent!==status)readout.textContent=status;prev.disabled=i<=0;next.disabled=i>=panels.length-1;};
 const go=i=>{if(i>=0&&i<panels.length)reel.scrollTo({left:i*reel.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};
 prev.addEventListener('click',()=>go(current()-1));next.addEventListener('click',()=>go(current()+1));
 reel.addEventListener('scroll',update,{passive:true});
 reel.addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.shiftKey||e.metaKey)return;const i={ArrowLeft:current()-1,ArrowRight:current()+1,Home:0,End:panels.length-1}[e.key];if(i!==undefined){e.preventDefault();go(i);}});
 update();
 const q=main.querySelector('[data-fg-query]'),rows=[...main.querySelectorAll('[data-fg-search]')],n=main.querySelector('[data-fg-count]');
 const filter=()=>{const terms=q.value.normalize('NFKC').toLocaleLowerCase('ja').trim().split(/\s+/);let shown=0;for(const row of rows){row.hidden=!terms.every(term=>matched(row.dataset.fgSearch,term));if(!row.hidden)shown++;}n.textContent=shown?shown+'編を表示':'該当する編がありません。';};
 q.addEventListener('input',filter);filter();
}
