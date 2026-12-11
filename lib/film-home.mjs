import {roadImage} from './image-origin.mjs?v=1';
const labels = {gb:'イギリス',fr:'フランス',es:'スペイン',pt:'ポルトガル',pl:'ポーランド',ba:'ボスニア・ヘルツェゴビナ',xk:'コソボ',mk:'北マケドニア',zm:'ザンビア',zw:'ジンバブエ'};
const multi = {we:['gb','fr','es','pt'],ee:['pl','ba','xk','mk'],zf:['zm','zw']};
const flags = 'sg th kh in vn np tr ma eg mx pe bo gb fr es pt pl ba xk mk us sn ke zm zw za mg br ar cl nz'.split(' ');
const heroAlt = {sg:'初めての旅先、シンガポール編の表紙'};
const artOverride = {sg:'https://djnaoyaman.github.io/bpc-images/assets/noir-cuts/singapore-cover.jpg',kh:'https://djnaoyaman.github.io/bpc-images/assets/noir-cambodia/arc-cover.jpg',vn:'https://djnaoyaman.github.io/bpc-images/assets/noir-vietnam/arc-cover.jpg',np:'https://djnaoyaman.github.io/bpc-images/assets/noir-nepal/arc-cover.jpg'};
const pad = n => String(n).padStart(2,'0');
const matched = (value, needle) => value.normalize('NFKC').toLocaleLowerCase('ja').includes(needle);
export const countryKeys=country=>multi[country.id] || [country.id];

export function filmHome({chapters, first, latest, latestCountry, artPreview, route, indexUrl, journeyMap, separateFlag, escape, publishedSummary, sample}) {
 const get=id=>chapters.find(x=>x.country.id===id);
 const primary=(href,label)=>`<a class="fg-primary" href="${href}">${label}</a>`;
 const listCountry=(country, includeKind=true)=> {
  const ids=countryKeys(country);
  return '<span class="fg-countries">'+ids.map(id=>{
   const k=flags.indexOf(id);
   const name=labels[id] || country.name;
   const separate = separateFlag(id);
   if (separate) return '<span class="fg-country">'+separate+escape(name)+'</span>';
   if (id==='au') return '<span class="fg-country"><span class="journey-flag journey-flag-au" aria-hidden="true"></span>'+escape(name)+'</span>';
   return `<span class="fg-country">${k<0?'':`<span class="journey-flag" style="--flag-offset:${(100*k/(flags.length-1)).toFixed(6)}%" aria-hidden="true"></span>`}${escape(name)}</span>`;
  } ).join('')+(includeKind && country.oneShot ? '<span class="fg-country">読み切り</span>' : '')+'</span>';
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
 const card=(x,i)=>`<article class="fg-feature fg-feature-${i+1}"><a class="fg-image-link" href="${route(x.opening)}" aria-label="${escape(x.country.name)}編の${x.country.oneShot ? "読み切り" : "第1話"}を読む">${picture(x,'feature')}</a><div class="fg-feature-body"><p class="fg-kicker" lang="en">CHAPTER ${pad(x.country.chapter)}</p>${listCountry(x.country)}<h3>${escape(x.country.title)}</h3><p>${escape(memoryNotes[x.country.id] || x.country.mood || x.country.quest)}</p><div class="fg-links">${primary(route(x.opening), x.country.oneShot ? '読み切りを読む' : '第1話を読む')}<a href="${indexUrl(x.country.id)}">${escape(x.country.name)}編の目次</a></div></div></article>`;
 const memoryNotes = {
  okinawa:'気の合う先輩と後輩。夜のコザで、ネオンが友人の顔を照らす。',
  siberia:'冬の列車で出会った旅人たち。小さな日記と、大きなロシア美術の図版。',
  'paris-arc-2013':'日本馬の勝利を見届けたくて、友人とロンシャンへ。',
  'peru-goodbye-2002':'帰りのバスを見送る少年。作者本人の体験ではなく、旅人の記録を参考にした創作。',
 };
 const memoryIds = Object.keys(memoryNotes);
 const memories=memoryIds.map(get).filter(Boolean).map(card).join('');
 const mainLimit=get('okinawa')?.country.chapter ?? 32;
 const artImage=artPreview?.panels?.[1];
 const lookup=chapters.map(({country,opening,count})=>{
  const kind=country.oneShot ? '読み切り' : '連載';
  const find=[country.name,country.title,opening.title,kind,...country.places,...countryKeys(country).map(k=>labels[k]).filter(Boolean)].join(' ');
  return `<li data-fg-search="${escape(find)}" data-fg-number="${country.chapter}" data-fg-collection="${memoryIds.includes(country.id)?'memories':country.chapter<mainLimit?'backpacker':''}" data-fg-kind="${country.oneShot ? 'single' : 'series'}"><span class="fg-serial" aria-hidden="true">${pad(country.chapter)}</span><div class="fg-index-copy"><span class="fg-index-place">${countryKeys(country).length>1?`<span>${escape(country.name)}</span>`:listCountry(country,false)}<span aria-hidden="true"> · </span>${kind}${country.oneShot?'':` · 公開${count}話`}</span><h3><a href="${route(opening)}" aria-label="${escape(country.title)} ${country.oneShot ? '読み切り' : '第1話'}を読む">${escape(country.title)}</a></h3>${countryKeys(country).length>1?listCountry(country,false):''}<span class="fg-places">${escape(country.places.join(' / '))}</span></div><div class="fg-index-actions">${country.oneShot?'':`<a href="${indexUrl(country.id)}" aria-label="${escape(country.name)}編「${escape(country.title)}」の全話を見る">全話を見る</a>`}</div></li>`;
 }).join('');
 return `<div class="film-home">
 <section class="fg-hero" aria-labelledby="home-title">
   <div class="fg-hero-text"><p class="fg-kicker" lang="en">A GRAPHIC JOURNEY BY MINA</p><h1 id="home-title"><span>ヒーロー、</span><span>ひとり旅。</span></h1><p>あの街に、まだ話の続きがある。</p><div class="fg-links">${primary(route(first),'第1話から旅に出る')}<button type="button" data-home-chapters>全作品を探す</button></div></div>
   <div class="fg-reel" role="region" aria-label="全${chapters.length}編の表紙と冒頭の絵"><div class="fg-window" id="film-window" tabindex="0" aria-label="左右にスワイプ、または矢印キーで各編を見る">${frames}</div><div class="fg-reel-controls"><button type="button" data-fg-step="-1" aria-controls="film-window">前の編</button><span class="fg-kicker" data-fg-frame aria-live="polite">01 / ${pad(chapters.length)}</span><button type="button" data-fg-step="1" aria-controls="film-window">次の編</button></div></div>
 </section>
 <aside class="fg-release"><span class="fg-kicker" lang="en">PUBLICATION LOG</span><b>${publishedSummary}</b><a href="${route(latest)}">${escape(latestCountry.name)}編・${latestCountry.oneShot ? "読み切り" : `第${latest.chapterNumber}話`}</a></aside>
 <nav class="fg-home-paths" aria-label="旅の選び方">
   <button type="button" data-fg-jump="fg-first-title"><strong>バックパッカー一人旅編</strong><span>シンガポールから始まる</span></button>
   <button type="button" data-fg-jump="fg-memory-title"><strong>仲間との旅編</strong><span>沖縄、シベリア、パリ、ペルー</span></button>
   <button type="button" data-fg-jump="fg-art-title"><strong>美術の旅編</strong><span>絵画、図版、版画をめぐる</span></button>
 </nav>
  <section class="fg-section" aria-labelledby="fg-first-title">${sec('01 / BACKPACKING SOLO','<h2 id="fg-first-title" tabindex="-1">バックパッカー一人旅編</h2>','<p>シンガポールから始まるレンの一人旅。夜行列車、市場、知らない街で交わした言葉を、旅の順番でたどれます。</p>')}<article class="fg-opening"><a class="fg-image-link" href="${route(first)}" aria-label="シンガポール編を第1話から読む">${picture(get(first.countryId),'opening')}</a><div>${listCountry(get(first.countryId).country)}<h3>${escape(first.title)}</h3><p>早朝の空港。ひと口も飲まれなかったコーヒーが、レンの旅を変える。</p>${primary(route(first),'第1話を読む')}<button class="fg-inline-button" type="button" data-fg-backpacker>バックパッカー一人旅編の一覧</button></div></article></section>
 <section class="fg-section" aria-labelledby="fg-memory-title">${sec('02 / TRAVEL COMPANIONS','<h2 id="fg-memory-title" tabindex="-1">仲間との旅編</h2>','<p>一緒に出かけた仲間もいれば、旅の途中で出会った人もいる。人との出会いで旅の景色が変わる4編。</p>')}<div class="fg-feature-grid fg-memory-grid">${memories}</div></section>
 <section class="fg-section" aria-labelledby="fg-art-title">${sec('03 / ART JOURNEYS','<h2 id="fg-art-title" tabindex="-1">美術の旅編</h2>')}
 <article class="fg-art-feature">${artImage?`<a class="fg-image-link" href="#/art" aria-label="美術を見る旅へ"><img src="${escape(roadImage(artImage.src))}" alt="${escape(artImage.alt)}" loading="lazy" decoding="async"></a>`:''}<div><p class="fg-kicker" lang="en">ART IN FIVE STORIES</p><h3>美術を見る旅</h3><p>西欧の絵画とステンドグラス、シベリア鉄道で開いたロトチェンコの図版、パリの版画アトリエ。既刊から、美術に出会う5話を集めました。</p>${primary('#/art','美術を見る旅へ')}</div></article></section>
 <section class="fg-section fg-index" aria-labelledby="home-chapter-title">${sec('JOURNEY INDEX','<h2 id="home-chapter-title" tabindex="-1">公開作品一覧</h2>','<p>作品名や地名で探し、タイトルから第1話または読み切りを開けます。<br><button class="fg-inline-button" type="button" data-fg-jump="fg-map-title">地図から旅を選ぶ</button></p>')}
 <div class="fg-archive-tools"><label>作品名・国・都市<input type="search" data-fg-query placeholder="例：また、さよなら／ロンドン"></label><label>作品群<select data-fg-collection-filter><option value="">すべて</option><option value="backpacker">バックパッカー一人旅編</option><option value="memories">仲間との旅編</option></select></label><label>形式<select data-fg-kind-filter><option value="">すべて</option><option value="series">連載</option><option value="single">読み切り</option></select></label><label>並び順<select data-fg-sort><option value="order">旅の順番（第1編から）</option><option value="reverse">後ろの編から</option></select></label></div><p class="fg-count" data-fg-count role="status"></p><ol class="fg-index-list" data-fg-list>${lookup}</ol></section>
 <section class="fg-section fg-index" aria-labelledby="fg-map-title">${sec('JOURNEY MAP','<h2 id="fg-map-title" tabindex="-1">地図から旅を選ぶ</h2>','<p>地域を切り替えて、公開中の旅へ。</p>')}${journeyMap(chapters,route,escape,listCountry)}<a class="fg-inline" href="#/world">世界の舞台をもっと見る</a></section>
 <section class="fg-section fg-english" aria-labelledby="fg-english-title">${sec('ENGLISH ON THE ROAD','<h2 id="fg-english-title">旅の英語を聞く</h2>','<p>宿、食堂、夜行バス。英語は、登場人物がその場で必要とした言葉から。</p>')}<div class="fg-study"><div class="fg-phrase"><p class="fg-kicker" lang="en">SINGAPORE / FIRST CONVERSATION</p><blockquote lang="en">${escape(sample?.en)}</blockquote><p>${escape(sample?.ja)}</p><button type="button" class="fg-primary" data-speak-line="${escape(sample?.id)}">レンの声を聞く</button></div><div class="fg-use"><p>01　注文する</p><p>02　宿をもう一泊取る</p><p>03　また会おうと言う</p>${primary('#/phrases','旅のことば帳')}</div></div></section>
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
 const archive=main.querySelector('[data-fg-list]');
 const q=main.querySelector('[data-fg-query]');
 const kind=main.querySelector('[data-fg-kind-filter]');
 const collection=main.querySelector('[data-fg-collection-filter]');
 const sort=main.querySelector('[data-fg-sort]');
 const n=main.querySelector('[data-fg-count]');
 const rows=[...archive.children];
 const reorder=()=>{const sense=sort.value==='order'?1:-1;archive.append(...[...rows].sort((a,b)=>sense*(Number(a.dataset.fgNumber)-Number(b.dataset.fgNumber))));};
 const filter=()=>{
  const terms=q.value.normalize('NFKC').toLocaleLowerCase('ja').trim().split(/\s+/);
  let shown=0;
  for(const row of rows){
   row.hidden=Boolean((collection.value && collection.value!==row.dataset.fgCollection) || (kind.value && kind.value!==row.dataset.fgKind) || !terms.every(term=>matched(row.dataset.fgSearch,term)));
   if(!row.hidden) shown++;
  }
  n.textContent=shown?`${shown} / ${rows.length}編を表示`:'該当する作品がありません。';
 };
 q.addEventListener('input',filter);
 kind.addEventListener('change',filter);
 collection.addEventListener('change',filter);
 main.querySelector('[data-fg-backpacker]').addEventListener('click',()=>{
  q.value='';kind.value='';collection.value='backpacker';sort.value='order';reorder();filter();
  const heading=main.querySelector('#home-chapter-title');
  heading.focus({preventScroll:true});
  heading.scrollIntoView({block:'start',behavior:'instant'});
 });
 sort.addEventListener('change',reorder);
 for(const button of main.querySelectorAll('[data-fg-jump]')) button.addEventListener('click',()=>{
  const heading=document.getElementById(button.dataset.fgJump);
  heading.focus({preventScroll:true});
  heading.scrollIntoView({block:'start',behavior:'instant'});
 });
 filter();
}
