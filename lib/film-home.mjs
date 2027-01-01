import {roadImage} from './image-origin.mjs?v=1';
import {countryFlagKeys,countryFlagIcon} from './journey-map.mjs?v=vermeer11';
const labels = {de:'ドイツ',nl:'オランダ',gb:'イギリス',fr:'フランス',es:'スペイン',pt:'ポルトガル',pl:'ポーランド',ba:'ボスニア・ヘルツェゴビナ',xk:'コソボ',mk:'北マケドニア',zm:'ザンビア',zw:'ジンバブエ'};
const heroAlt = {sg:'初めての旅先、シンガポール編の表紙'};
const artOverride = {sg:'https://djnaoyaman.github.io/bpc-images/assets/noir-cuts/singapore-cover.jpg',kh:'https://djnaoyaman.github.io/bpc-images/assets/noir-cambodia/arc-cover.jpg',vn:'https://djnaoyaman.github.io/bpc-images/assets/noir-vietnam/arc-cover.jpg',np:'https://djnaoyaman.github.io/bpc-images/assets/noir-nepal/arc-cover.jpg'};
const pad = n => String(n).padStart(2,'0');
const matched = (value, needle) => value.normalize('NFKC').toLocaleLowerCase('ja').includes(needle);
export const countryKeys=country=>countryFlagKeys(country.id);

// Keep membership editorial, not inferred from geography, topic, or chapter number.
export const roadSeries = Object.freeze([
 {id:'backpacker',heading:'fg-first-title',title:'バックパッカーズシンドローム編',parts:['バックパッカーズ','シンドローム編'],cue:'知らない街へ、ひとりで',en:'SOLO BACKPACKING',
  members:'sg th kh in vn np tr ma eg mx pe bo we ee us sn ke zf za mg br ar cl nz au tw uz neva oman fr es'.split(' ')},
 {id:'memories',heading:'fg-memory-title',title:'仲間との忘れられない旅編',parts:['仲間との','忘れられない旅編'],cue:'出会った人と、同じ景色を',en:'TRAVEL COMPANIONS',
  members:['okinawa','siberia','paris-arc-2013','peru-goodbye-2002']},
 {id:'art',heading:'fg-art-title',title:'美術探究の旅編',parts:['美術探究の旅編'],cue:'絵の前で、足を止める',en:'LOOKING AT ART',members:['vermeer-light']},
]);
const workSeries=new Map(roadSeries.flatMap(series=>series.members.map(id=>[id,series])));
export const homeSectionId=id=>({
  series:'fg-series-choice',archive:'home-chapter-title',map:'fg-map-title',english:'fg-english-title',publication:'fg-publication-title'
})[id] || roadSeries.find(series=>series.id===id)?.heading || '';

export function filmHome({chapters, first, latest, latestCountry, artPreview, friendPreview, route, indexUrl, journeyMap, escape, publishedSummary, sample}) {
 const get=id=>chapters.find(x=>x.country.id===id);
 const primary=(href,label)=>`<a class="fg-primary" href="${href}">${label}</a>`;
 const listCountry=(country, includeKind=true)=> {
  const ids=countryKeys(country);
  return '<span class="fg-countries">'+ids.map(id=>{
   const name = ids.length > 1 || country.seriesLabel ? (labels[id] || country.name) : country.name;
   return '<span class="fg-country">'+countryFlagIcon(id)+escape(name)+'</span>';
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
 const [backpacking,companions,art]=roadSeries;
 const workTitle=x=>x.country.seriesLabel ? escape(x.country.seriesLabel) : escape(x.country.name)+'「'+escape(x.country.title)+'」';
 const seriesName=series=>series.parts.map(part=>`<span class="fg-name-part">${escape(part)}</span>`).join('<wbr>');
 const sectionLink=(series,body,classes='')=>`<a class="${classes}" href="#/?section=${series.id}" data-fg-jump="${series.heading}">${body}</a>`;
 const heroPicture=(p,essential=false)=>p?.src?`<img src="${escape(roadImage(p.src))}" alt="${escape(p.alt)}"${essential?' fetchpriority="high"':' loading="lazy"'} decoding="async" width="${p.width || 1140}" height="${p.height || 760}">`:'';
 const card=(x,i)=>`<article class="fg-feature fg-feature-${i+1}"><a class="fg-image-link" href="${route(x.opening)}" aria-label="${workTitle(x)}を第1話から読む">${picture(x,'feature')}</a><div class="fg-feature-body"><h3>${workTitle(x)}</h3><p>${escape(memoryNotes[x.country.id] || x.country.mood || x.country.quest)}</p><div class="fg-links">${primary(route(x.opening),x.country.oneShot?'読み切りを読む':'第1話を読む')}<a href="${indexUrl(x.country.id)}">全話を見る</a></div></div></article>`;
 const memoryNotes = {
  okinawa:'気の合う後輩との沖縄ドライブ。恐竜に乗って笑い、コザでは音のする方へ。',
  siberia:'冬の列車で向かい合った旅人たち。小さな日記と、大きなロシア美術の図版。',
  'paris-arc-2013':'日本馬の勝利を見届けたくて、友人とロンシャンへ。',
  'peru-goodbye-2002':'帰りのバスを見送る少年。旅人の記録をもとにした創作。',
 };
 const opening=get(first.countryId);
 const okinawa=get('okinawa');
 const western=get('we');
 const soloImage={src:artOverride.sg,alt:'シンガポールの街へ向かう一人の旅人。バックパッカーの旅の扉絵。',width:1280,height:750};
 const friendImage=friendPreview?.panels?.[1];
 const vermeer=get('vermeer-light');
 const artImage=vermeer?.opening?.panels?.[1]||artPreview?.panels?.[1];
 const mainImages={backpacker:soloImage,memories:friendImage,art:artImage};
 const frames=roadSeries.map((series,i)=>`<article class="fg-frame fg-frame-${series.id}" role="group" aria-label="${i+1}／${roadSeries.length}">${sectionLink(series,heroPicture(mainImages[series.id],i===0)+`<div class="fg-film-caption"><span class="fg-kicker" lang="en">${pad(i+1)} / ${series.en}</span><strong>${seriesName(series)}</strong></div>`)}</article>`).join('');
 const paths=roadSeries.map((series,i)=>sectionLink(series,`<span class="fg-path-order" aria-hidden="true">${pad(i+1)}</span><span class="fg-path-copy"><strong>${seriesName(series)}</strong><span>${series.cue}</span></span>`)).join('');
 const seriesHead=series=>sec(pad(roadSeries.indexOf(series)+1)+' / '+series.en,`<h2 id="${series.heading}" tabindex="-1">${seriesName(series)}</h2>`);
 const companionsList=companions.members.filter(id=>id!=='okinawa').map(get).filter(Boolean).map(card).join('');
 const guides=backpacking.members.filter(id=>['th','np','we'].includes(id)).map(get).filter(Boolean).map(x=>`<li><a href="${indexUrl(x.country.id)}">${workTitle(x)}</a></li>`).join('');
  const lookup=chapters.map(({country,opening,count})=>{
  const kind=country.oneShot ? '読み切り' : '連載';
  const series=workSeries.get(country.id);
  const find=[series?.title,country.name,country.title,opening.title,kind,...country.places,...countryKeys(country).map(k=>labels[k]).filter(Boolean)].join(' ');
  return `<li data-fg-search="${escape(find)}" data-fg-number="${country.chapter}" data-fg-collection="${series?.id || ''}" data-fg-kind="${country.oneShot ? 'single' : 'series'}"><span class="fg-serial" aria-hidden="true">${pad(country.chapter)}</span><div class="fg-index-copy">${series?`<span class="fg-index-series">${seriesName(series)}</span>`:''}<span class="fg-index-place">${countryKeys(country).length>1?`<span>${escape(country.name)}</span>`:listCountry(country,false)}<span aria-hidden="true"> · </span>${kind}${country.oneShot?'':` · 公開${count}話`}</span><h3><a href="${route(opening)}" aria-label="${escape(country.title)} ${country.oneShot ? '読み切り' : '第1話'}を読む">${escape(country.title)}</a></h3>${countryKeys(country).length>1?listCountry(country,false):''}<span class="fg-places">${escape(country.places.join(' / '))}</span><a class="fg-read-label" href="${route(opening)}">${country.oneShot?'読み切りを読む':'第1話を読む'}</a></div><div class="fg-index-actions">${country.oneShot?'':`<a href="${indexUrl(country.id)}" aria-label="${escape(country.name)}編「${escape(country.title)}」の全話を見る">全話を見る</a>`}</div></li>`;
 }).join('');
 return `<div class="film-home">
 <section class="fg-hero" aria-labelledby="home-title">
   <div class="fg-hero-text"><p class="fg-kicker" lang="en">CONVERSATIONS ON THE ROAD</p><h1 id="home-title"><span>道の先で、</span><span>世界がひらく。</span></h1><p>知らない街をひとりで歩く。仲間と同じ景色を見て笑う。絵の前で、ものの見方が変わる。旅と、その途中で交わした言葉を描く漫画です。</p></div>
   <nav id="fg-series-choice" class="fg-home-paths" aria-label="三つの旅を選ぶ" tabindex="-1">${paths}</nav>
   <div class="fg-reel" role="region" aria-label="三つの編のメイン画像"><div class="fg-window" id="film-window" tabindex="0" aria-label="左右にスワイプ、または矢印キーで編を選ぶ">${frames}</div><div class="fg-reel-controls"><button type="button" data-fg-step="-1" aria-controls="film-window">前の編</button><span class="fg-kicker" data-fg-frame aria-live="polite">01 / ${pad(roadSeries.length)}</span><button type="button" data-fg-step="1" aria-controls="film-window">次の編</button></div></div>
 </section>
 <section class="fg-section fg-series fg-series-solo" aria-labelledby="${backpacking.heading}" data-road-series="${backpacking.id}">
 ${seriesHead(backpacking)}
 <article class="fg-opening fg-series-lead"><a class="fg-image-link" href="${route(first)}" aria-label="シンガポールの第1話を読む">${heroPicture(soloImage)}</a><div>
  <p class="fg-kicker" lang="en">THE FIRST JOURNEY</p><h3>ヒーロー、ひとり旅。</h3><p>早朝のシンガポール。冷めていくコーヒーの向こうに、まだ知らない街がある。レンの一人旅は、そこから始まります。</p>
  <p class="fg-work-label">${workTitle(opening)}</p><div class="fg-links">${primary(route(first),'第1話を読む')}<a href="${indexUrl(opening.country.id)}">シンガポールの全話を見る</a></div>
 </div></article>
 <div class="fg-work-guide"><h3>この編の作品へ</h3><ul>${guides}</ul><button class="fg-inline-button" type="button" data-fg-series-filter="backpacker">${seriesName(backpacking)}の作品一覧</button></div>
 </section>
 <section class="fg-section fg-series fg-series-friends" aria-labelledby="${companions.heading}" data-road-series="${companions.id}">
 ${seriesHead(companions)}
 <article class="fg-opening fg-series-lead"><a class="fg-image-link" href="${route(okinawa.opening)}" aria-label="沖縄『金魚の光』の第1話を読む">${heroPicture(friendImage)}</a><div>
  <p class="fg-kicker" lang="en">TOGETHER ON THE ROAD</p><h3>${workTitle(okinawa)}</h3><p>恐竜に乗って笑い、夜のコザでは音のする方へ。気の合う後輩のユキと、レンが車で訪ねた沖縄。誰と見たかまで覚えている景色があります。</p>
  <div class="fg-links">${primary(route(okinawa.opening),'第1話を読む')}<a href="${indexUrl(okinawa.country.id)}">沖縄「金魚の光」の全話を見る</a></div>
 </div></article>
 <div class="fg-work-guide"><h3>この編のほかの作品</h3></div><div class="fg-feature-grid fg-memory-grid">${companionsList}</div>
 </section>
 <section class="fg-section fg-series fg-series-art" aria-labelledby="${art.heading}" data-road-series="${art.id}">
 ${seriesHead(art)}
 <article class="fg-art-feature fg-series-lead">${artImage?`<figure><div class="fg-image-link">${heroPicture(artImage)}</div><figcaption>${vermeer?"「フェルメール 光の旅」第1話より":"既刊「西欧編」より"}</figcaption></figure>`:''}<div>
  <p class="fg-kicker" lang="en">THE WORLD THROUGH ART</p><h3>フェルメール 光の旅</h3><p>2002年、絵を追ってヨーロッパへ。画家や時代を知るたびに、レンの目に映る一枚が変わっていく。独立した全58話の連続編です。</p>
  <p class="fg-series-notice">第1章・オランダから漫画を先行公開。英語で読み、和訳も切り替えられます。</p>
  <div class="fg-links">${primary(route(vermeer.opening),'第1話を読む')}<a href="${indexUrl(vermeer.country.id)}">公開中の話を見る</a></div>
 </div></article>
 <article class="fg-art-feature fg-series-lead" id="fg-vermeer-shadow"><figure><a class="fg-image-link" href="/bpc-site/journeys/vermeer-shadow/vermeer-shadow-01/"><img src="https://djnaoyaman.github.io/bpc-images/assets/noir-vermeer-shadow/shadow-01-p04.webp" alt="ボストンの空の額を挟み、花の装いのローズ・ヴェラムとレンが相対する。" loading="lazy" width="760" height="333"></a><figcaption>「フェルメール 影の旅」第1話より</figcaption></figure><div><p class="fg-kicker" lang="en">VERMEER / THE SHADOW JOURNEY</p><h3>フェルメール 影の旅</h3><p>2003年夏。ボストンの空の額から始まり、アメリカを車で走る。絵を追ったレンがもう一度、自分の目で観ることを選ぶ。「光の旅」に続く完結編。</p><p class="fg-series-notice">漫画・全24話。英語先行、和訳切り替え。</p><div class="fg-links"><a class="fg-primary" href="/bpc-site/journeys/vermeer-shadow/vermeer-shadow-01/">第1話を読む</a><a href="/bpc-site/journeys/vermeer-shadow/">全24話を見る</a></div></div></article>
 <aside class="fg-work-guide fg-art-cross"><p class="fg-kicker">既刊横断特集</p><h3>美術を見る旅</h3><p>絵画、列車で開いた図版、版画工房。西欧・シベリア・パリから、美術に出会う5話を集めた別の入口です。</p>${primary('#/art','既刊5話の特集を読む')}</aside>
 </section>
 <section class="fg-section" aria-labelledby="fg-between-us-title">
 <div class="fg-kicker" lang="en">ROAD TALK / SPECIAL STORIES</div>
 <h2 id="fg-between-us-title">旅の怪談「ここだけの話」</h2>
 <article class="fg-art-feature fg-series-lead"><figure><a class="fg-image-link" href="/bpc-site/journeys/between-us/"><img src="/bpc-site/journeys/between-us/v1/art/01-04.webp" alt="上海の宿の窓辺に置かれた電話" width="1140" height="760" loading="lazy"></a></figure><div><p>明日の朝には、別々のバスに乗る。旅で出会った人が、ここだけの話をしてくれた。</p><p>9作品・全12話。日英漫画、英語音声と通し映像。石巻の独立記録篇。</p><div class="fg-links"><a class="fg-primary" href="/bpc-site/journeys/between-us/">特集を読む</a><a href="/bpc-site/journeys/between-us/#film">全12話を映像で見る</a></div></div></article>
 </section>
 <section class="fg-section fg-english" aria-labelledby="fg-english-title">${sec('ENGLISH ON THE ROAD','<h2 id="fg-english-title" tabindex="-1">旅の英語を聞く</h2>','<p>読んだ旅から、耳に残ったひと言を。各話で会話を聞き、気に入った表現はことば帳に残せます。</p>')}<div class="fg-study"><div class="fg-phrase"><p class="fg-kicker" lang="en">SINGAPORE / FIRST CONVERSATION</p><blockquote lang="en">${escape(sample?.en)}</blockquote><p>${escape(sample?.ja)}</p><button type="button" class="fg-primary" data-speak-line="${escape(sample?.id)}">レンの声を聞く</button></div><div class="fg-use"><p>01　注文する</p><p>02　宿をもう一泊取る</p><p>03　また会おうと言う</p>${primary('#/phrases','旅のことば帳')}</div></div></section>
 <aside class="fg-release"><span class="fg-kicker" lang="en">PUBLICATION LOG</span><b>${publishedSummary}</b><a href="${route(latest)}">${escape(latestCountry.name)}編・${latestCountry.oneShot?"読み切り":`第${latest.chapterNumber}話`}</a></aside>
  <section class="fg-section fg-index" aria-labelledby="home-chapter-title">${sec('JOURNEY INDEX','<h2 id="home-chapter-title" tabindex="-1">公開作品一覧</h2>','<p>作品名や地名で探し、シリーズと形式で絞り込めます。<br><button class="fg-inline-button" type="button" data-fg-jump="fg-map-title">地図から旅を選ぶ</button></p>')}
 <div class="fg-archive-tools"><label>作品名・国・都市<input type="search" data-fg-query placeholder="例：また、さよなら／ロンドン"></label><label>シリーズ<select data-fg-collection-filter><option value="">すべて</option>${roadSeries.map(series=>`<option value="${series.id}">${escape(series.title)}</option>`).join('')}</select></label><label>形式<select data-fg-kind-filter><option value="">すべて</option><option value="series">連載</option><option value="single">読み切り</option></select></label><label>並び順<select data-fg-sort><option value="order">旅の順番（第1編から）</option><option value="reverse">後ろの編から</option></select></label></div><div class="fg-archive-status"><p class="fg-count" data-fg-count role="status"></p><button class="fg-inline-button" type="button" data-fg-reset hidden>条件をクリア</button></div><p class="fg-archive-art" data-fg-art-info hidden><a href="#/?section=art" data-fg-jump="fg-art-title">美術探究の旅編の紹介</a>　<a href="#/art">既刊5話の美術特集</a></p><ol class="fg-index-list" data-fg-list>${lookup}<li data-fg-search="美術探究の旅編 フェルメール 影の旅 アメリカ ボストン ベルギー ブリュッセル ロンドン 上野 東京 連載" data-fg-number="40" data-fg-collection="art" data-fg-kind="series"><span class="fg-serial" aria-hidden="true">光の旅・続編</span><div class="fg-index-copy"><span class="fg-index-series">美術探究の旅編</span><span class="fg-index-place">🇺🇸 🇧🇪 🇬🇧 🇯🇵 · 連載 · 公開24話</span><h3><a href="/bpc-site/journeys/vermeer-shadow/vermeer-shadow-01/">フェルメール 影の旅</a></h3><span class="fg-places">ボストン / ニューヨーク / ワシントン / ブリュッセル / ロンドン / 上野</span><a class="fg-read-label" href="/bpc-site/journeys/vermeer-shadow/vermeer-shadow-01/">第1話を読む</a></div><div class="fg-index-actions"><a href="/bpc-site/journeys/vermeer-shadow/">全24話を見る</a></div></li></ol></section>
 <section class="fg-section fg-index" aria-labelledby="fg-map-title">${sec('JOURNEY MAP','<h2 id="fg-map-title" tabindex="-1">地図から旅を選ぶ</h2>','<p>地域を切り替えて、公開中の旅へ。</p>')}${journeyMap(chapters,route,escape,listCountry)}<a class="fg-inline" href="#/world">世界の舞台をもっと見る</a></section>
 <section class="fg-section fg-author" aria-labelledby="fg-author-title"><img src="https://djnaoyaman.github.io/bpc-images/assets/mina-logo.svg" width="200" height="200" alt="MINA" loading="lazy"><div><p class="fg-kicker" lang="en">THE DIRECTOR / MINA</p><h2 id="fg-author-title">なぜ、旅を漫画にするのか。</h2><p>50カ国以上を歩いた作者MINAの旅から。英語を覚えるだけでは終わらない。読み終えたあと、まだ知らない街へ出たくなる漫画を。</p><div class="fg-links">${primary('#/about','作品と作者について')}<a href="https://djnaoyaman.github.io/#project-road-talk">MINAのサイト</a></div></div></section>
 <section class="fg-section fg-publication" aria-labelledby="fg-publication-title">
  <header class="fg-publication-head">
   <p class="fg-kicker">MINAの参加企画 / PUBLICATION</p>
   <h2 id="fg-publication-title" tabindex="-1">バックパッカー・<wbr>シンドローム</h2>
   <span class="fg-publication-date">書籍完成 <time datetime="2025-04">2025年4月</time></span>
  </header>
  <div class="fg-publication-grid">
   <div class="fg-publication-copy">
    <p class="fg-pub-lead">ROAD TALKの筆者・MINAが参画した出版プロジェクトです。</p>
    <p>丸山ゴンザレスのプロデュース、室橋裕和の編集で、バックパックひとつで世界を歩いた旅人たちの時代を記録した一冊。蔵前仁一や下川裕治らへのインタビューを通して、旅雑誌やバンコクのカオサン通りなど、当時の旅を支えた文化を振り返ります。</p>
    <p class="fg-publication-note">クラウドファンディングの募集は終了しています。</p>
   </div>
   <div class="fg-publication-art" aria-label="出版企画のビジュアル">
    <figure><img src="https://static.camp-fire.jp/uploads/project_version/image/1260057/6ea795e2-da1b-444a-93f0-a5dba2126e2a.jpeg?auto=format&amp;fit=max&amp;w=800" width="800" height="534" alt="「旅に熱狂した、あの時代を残したい」と入った白黒の出版企画ビジュアル" loading="lazy" decoding="async" referrerpolicy="no-referrer"><figcaption>企画ビジュアル</figcaption></figure>
    <figure><img src="https://static.camp-fire.jp/uploads/project_activity/image/723147/output_bps_cover_%E3%82%A2%E3%83%BC%E3%83%88%E3%83%9B%E3%82%99%E3%83%BC%E3%83%88%E3%82%99_1.jpg?auto=format&amp;fit=max&amp;w=600" width="600" height="847" alt="赤・青・緑の入出国スタンプを重ねた書籍『バックパッカー・シンドローム』の表紙" loading="lazy" decoding="async" referrerpolicy="no-referrer"><figcaption>書影</figcaption></figure>
   </div>
  </div>
  <nav class="fg-publication-links" aria-label="出版企画と関連コンテンツ">
   <a href="https://camp-fire.jp/projects/735381/view"><small>CAMPFIRE</small><strong>出版企画を読む</strong></a>
   <a href="https://www.youtube.com/watch?v=F093hVlS5ss"><small>YouTube</small><strong>企画紹介動画を見る</strong></a>
   <a href="https://camp-fire.jp/projects/735381/view/activities/723147"><small>活動報告</small><strong>完成報告を読む</strong></a>
   <a href="#/?section=backpacker" data-fg-jump="fg-first-title"><small>ROAD TALK</small><strong>バックパッカーズ<wbr>シンドローム編へ</strong></a>
  </nav>
 </section>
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
  const artOnly=collection.value==='art' && !rows.some(row=>row.dataset.fgCollection==='art');
  n.textContent=shown?`${shown} / ${rows.length}作品を表示`:artOnly?'美術探究の旅編の本編は未公開です。':'該当する作品がありません。';
  reset.hidden=!(q.value || kind.value || collection.value || sort.value!=='order');
  artInfo.hidden=!artOnly;
 };
 const reset=main.querySelector('[data-fg-reset]');
 const artInfo=main.querySelector('[data-fg-art-info]');
 const jump=id=>{
  const heading=main.querySelector('#'+id);
  if(!heading) return;
  heading.focus({preventScroll:true});
  heading.scrollIntoView({block:'start',behavior:'instant'});
 };
 const applyCollection=key=>{
  q.value='';kind.value='';collection.value=key;sort.value='order';reorder();filter();
 };
 q.addEventListener('input',filter);
 kind.addEventListener('change',filter);
 collection.addEventListener('change',filter);
 reset.addEventListener('click',()=>{applyCollection('');q.focus();});
 for(const button of main.querySelectorAll('[data-fg-series-filter]')) button.addEventListener('click',()=>{
  applyCollection(button.dataset.fgSeriesFilter);jump('home-chapter-title');
 });
 sort.addEventListener('change',()=>{reorder();filter();});
 for(const link of main.querySelectorAll('[data-fg-jump]')) link.addEventListener('click',event=>{
  if(event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button!==0) return;
  event.preventDefault();jump(link.dataset.fgJump);
 });
 
 filter();
}
