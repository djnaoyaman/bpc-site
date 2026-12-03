import {site, countries, episodes, phrases, dialogue, characters, authorParagraphs, filters, goals} from './data/content.mjs?v=folio-white-frame-v1';
import {createStore} from './lib/storage.mjs';
import {searchEpisodes, searchPhrases} from './lib/search.mjs';
import {worldRegions, worldAreaCount} from './data/world.mjs?v=three-ways-v1';
import {chapterFlags, journeyMap, setJourneyRegion} from './lib/journey-map.mjs';

const main = document.getElementById('main');
const countryById = new Map(countries.map(item => [item.id, item]));
const episodeById = new Map(episodes.map(item => [item.id, item]));
const phraseById = new Map(phrases.map(item => [item.id, item]));
const dialogueById = new Map(dialogue.map(item => [item.id, item]));
const lineByPhraseId = new Map();
for (const line of dialogue) {
  if (line.phraseId && !lineByPhraseId.has(line.phraseId)) lineByPhraseId.set(line.phraseId, line);
}
const goalById = new Map(goals.map(item => [item.id, item]));
const publishedEpisodes = episodes.filter(item => item.status === 'published');
const firstEpisode = publishedEpisodes[0];
const latestEpisode = publishedEpisodes[publishedEpisodes.length - 1];
const totalIn = id => episodes.filter(ep => ep.countryId === id).length;
const publishedIn = id => publishedEpisodes.filter(ep => ep.countryId === id).length;
const completeArcs = new Set(countries.filter(country => totalIn(country.id) > 0 && publishedIn(country.id) === totalIn(country.id)).map(country => country.id));
const publishedCountries = countries.filter(country => publishedIn(country.id));
const publishedSummary = `全${publishedCountries.length}編・${publishedEpisodes.length}話公開中`;
const chapterUrl = (id, status = '') => '#/explore?country=' + encodeURIComponent(id) + (status ? '&amp;status=' + status : '');
const categoryLabels = {travel: '旅の用事', relationships: '人との会話', application: '組み合わせて使う'};
let storage;
try { storage = window.localStorage; } catch { storage = null; }
const store = createStore({storage, phraseIds: phrases.map(item => item.id), episodeIds: publishedEpisodes.map(item => item.id)});
let currentRoute = '';
let currentEpisode = null;
let showTranslation = true;
let exploreState = {query: '', countryId: '', personId: '', situationId: '', category: '', status: ''};
let exploreLimit = 12;
let phraseView = 'all';
let phraseQuery = '';
let toastTimeout;
let speechToken = 0;
let activeClip = null;

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
const pad = number => String(number).padStart(2, '0');
const icon = name => {
  const paths = {
    audio: '<path d="m11 5-6 4H2v6h3l6 4V5Z"/><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    bookmark: '<path d="M6 3h12v18l-6-4-6 4V3Z"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    book: '<path d="M12 5c-3-2-7-2-10 0v15c3-2 7-2 10 0m0-15c3-2 7-2 10 0v15c-3-2-7-2-10 0V5Z"/>'
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.book}</svg>`;
};
const labelFor = (list, id) => list.find(item => item.id === id)?.label || id;
const countryFor = episode => countryById.get(episode.countryId);
const routeFor = episode => episode.status === 'published' ? `#/read/${encodeURIComponent(episode.id)}` : `#/plan/${encodeURIComponent(episode.id)}`;
const statusBadge = status => `<span class="badge${status === 'published' ? '' : ' badge-planned'}">${status === 'published' ? '公開中' : '制作予定'}</span>`;
const titleMarkup = title => String(title).split('、').map((part, index, parts) => `<span class="title-phrase">${escape(part)}${index < parts.length - 1 ? '、' : ''}</span>`).join('<wbr>');
const options = (list, selected, firstLabel) => `<option value="">${escape(firstLabel)}</option>${list.map(item => `<option value="${escape(item.id)}"${item.id === selected ? ' selected' : ''}>${escape(item.label ?? item.name)}</option>`).join('')}`;
const breadcrumb = items => `<div class="breadcrumb"><a href="#/">ホーム</a>${items.map(item => `${icon('chevron')}${item.href ? `<a href="${escape(item.href)}">${escape(item.label)}</a>` : `<span>${escape(item.label)}</span>`}`).join('')}</div>`;

function announce(message, duration = 4500) {
  const live = document.getElementById('live-message');
  window.clearTimeout(toastTimeout);
  live.textContent = message;
  live.classList.toggle('has-message', Boolean(message));
  if (duration > 0) toastTimeout = window.setTimeout(() => { live.classList.remove('has-message'); live.textContent = ''; }, duration);
}

function refreshStore() {
  const state = store.getState();
  const saved = new Set(state.savedPhraseIds);
  const read = new Set(state.readEpisodeIds);
  document.getElementById('nav-saved-count').textContent = String(saved.size);
  const notice = document.getElementById('storage-notice');
  notice.textContent = state.notice || (!state.persistent ? 'この画面を開いている間だけ記録しています。端末への保存は利用できません。' : '');
  notice.hidden = !notice.textContent;
  document.querySelectorAll('[data-save-phrase]').forEach(button => {
    const id = button.dataset.savePhrase;
    const isSaved = saved.has(id);
    button.setAttribute('aria-pressed', String(isSaved));
    button.setAttribute('aria-label', `${phraseById.get(id)?.en || 'フレーズ'}を${isSaved ? 'ことば帳から外す' : 'ことば帳に保存'}`);
    button.querySelector('[data-save-label]').textContent = isSaved ? (state.persistent ? '保存済み' : '一時記録') : '保存';
  });
  document.querySelectorAll('[data-read-episode]').forEach(button => {
    const isRead = read.has(button.dataset.readEpisode);
    button.setAttribute('aria-pressed', String(isRead));
    button.innerHTML = isRead ? `${icon('check')}${state.persistent ? 'この話は読了済み' : 'この画面で読了を記録中'}` : 'この話を読み終えた';
  });
  document.querySelectorAll('[data-episode-saved-count]').forEach(node => {
    const episode = episodeById.get(node.dataset.episodeSavedCount);
    const count = (episode?.phraseIds || []).filter(id => saved.has(id)).length;
    node.textContent = `${state.persistent ? 'ことば帳に保存' : 'この画面で一時記録'} ${count} / ${episode?.phraseIds.length || 0} フレーズ`;
  });
  document.querySelectorAll('[data-saved-total]').forEach(node => { node.textContent = String(saved.size); });
}

function phraseCard(phrase, index, withSource = false) {
  const saved = store.getState().savedPhraseIds.includes(phrase.id);
  const source = phrase.episodeIds.map(id => episodeById.get(id)).find(episode => episode?.status === 'published');
  return `<article class="phrase-card" aria-label="${escape(phrase.en)}">
    <div class="phrase-heading"><span class="phrase-number">${pad(index + 1)}</span><strong class="phrase-en" lang="en">${escape(phrase.en)}</strong></div>
    <p class="phrase-ja">${escape(phrase.ja)}</p>
    ${phrase.note ? `<p class="phrase-note">${escape(phrase.note)}</p>` : ''}
    <div class="phrase-tools"><button type="button" data-speak-phrase="${escape(phrase.id)}" aria-label="${escape(phrase.en)}を聞く">${icon('audio')}聞く</button><button type="button" data-save-phrase="${escape(phrase.id)}" aria-pressed="${saved}" aria-label="${escape(phrase.en)}を${saved ? 'ことば帳から外す' : 'ことば帳に保存'}">${icon('bookmark')}<span data-save-label>${saved ? '保存済み' : '保存'}</span></button></div>
    ${withSource && source ? `<p class="phrase-source"><a href="${routeFor(source)}">第${source.chapterNumber}話「${escape(source.title)}」で読む</a></p>` : ''}
  </article>`;
}

const posterArt = {
  sg: ['./assets/noir-cuts/singapore-cover.jpg', 1280, 750],
  th: ['./assets/noir-thailand/th-01-06.webp', 1120, 747],
  kh: ['./assets/noir-cambodia/kh-25-03.jpg', 1000, 667],
  in: ['./assets/noir-india/in-37-03.jpg', 1000, 667],
  mx: ['./assets/noir-mx/mx-01-panel-04.jpg', 1000, 667],
  pe: ['./assets/noir-pe/pe-01-panel-05.jpg', 1000, 667],
  bo: ['./assets/noir-bo/bo-10-panel-01.jpg', 1000, 667],
  us: ['./assets/noir-us/us-06-panel-01.jpg', 1000, 667],
  sn: ['./assets/noir-sn/sn-12-panel-01.jpg', 1000, 667],
  ke: ['./assets/noir-ke/ke-03-panel-01.jpg', 1000, 667],
  nz: ['./assets/noir-nz/nz-01-panel-02.jpg', 1000, 667]
};

function renderPoster(chapters) {
  const size = 4;
  const pageCount = Math.ceil(chapters.length / size);
  const pages = Array.from({length: pageCount}, (_, page) =>
    `<div class="poster-frames" role="group" aria-label="${page + 1} / ${pageCount}">${chapters.slice(page * size, (page + 1) * size).map(({country, opening}) => {
      const panel = opening.panels.find(item => item.src);
      const art = posterArt[country.id] || (panel && [panel.src, panel.width, panel.height]);
      return `<a class="poster-frame poster-${escape(country.id)}" href="${routeFor(opening)}" aria-label="${escape(country.name)}編 第1話を読む">
        ${art ? `<img src="${escape(art[0])}" alt=""${art[1] && art[2] ? ` width="${art[1]}" height="${art[2]}"` : ''}${country.chapter === 1 ? ' fetchpriority="high"' : page ? ' loading="lazy" decoding="async"' : ' decoding="async"'}>` : '<span class="poster-art-placeholder" aria-hidden="true"></span>'}
        <span class="poster-label"><b>${pad(country.chapter)}</b><span>${escape(country.name)}</span></span></a>`;
    }).join('')}</div>`).join('');
  return `<div class="poster-carousel" role="region" aria-label="漫画の各編">
    <div class="poster-viewport" id="poster-viewport" tabindex="0" role="group" aria-label="公開中の全${chapters.length}編" aria-describedby="poster-hint">${pages}</div>
    <div class="poster-controls">
      <p id="poster-hint">左右にスワイプで各編を見る</p>
      <div class="poster-pagination">
        <button type="button" data-poster-prev aria-label="前の4編" aria-controls="poster-viewport" aria-disabled="true">${icon('chevron')}</button>
        <span class="poster-page" role="status"><span class="sr-only">表示ページ </span><span data-poster-page>01</span> / ${pad(pageCount)}</span>
        <button type="button" data-poster-next aria-label="次の4編" aria-controls="poster-viewport" aria-disabled="${pageCount < 2}">${icon('chevron')}</button>
      </div>
    </div>
  </div>`;
}

function bindPoster() {
  const viewport = document.getElementById('poster-viewport');
  const carousel = viewport.closest('.poster-carousel');
  const prev = carousel.querySelector('[data-poster-prev]');
  const next = carousel.querySelector('[data-poster-next]');
  const page = carousel.querySelector('[data-poster-page]');
  const last = viewport.children.length - 1;
  let current = 0;
  const index = () => Math.min(last, Math.max(0, Math.round(viewport.scrollLeft / (viewport.clientWidth || 1))));
  function update() {
    const active = index();
    if (active === current) return;
    current = active;
    page.textContent = pad(active + 1);
    prev.setAttribute('aria-disabled', String(active === 0));
    next.setAttribute('aria-disabled', String(active === last));
  }
  function go(target) {
    if (target < 0 || target > last || target === index()) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    viewport.scrollTo({left: target * viewport.clientWidth, behavior: motion ? 'instant' : 'smooth'});
  }
  viewport.addEventListener('scroll', update, {passive: true});
  prev.addEventListener('click', () => go(index() - 1));
  next.addEventListener('click', () => go(index() + 1));
  viewport.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = {ArrowLeft: index() - 1, ArrowRight: index() + 1, Home: 0, End: last}[event.key];
    if (typeof target !== 'number') return;
    event.preventDefault();
    go(target);
  });
}

function renderHome() {
  document.title = 'Road Talk — あの街に、まだ話の続きがある。';
  const highlights = publishedCountries;
  const chapters = publishedCountries
    .map(country => ({country, opening: publishedEpisodes.find(ep => ep.countryId === country.id)}))
    .sort((a, b) => a.country.chapter - b.country.chapter);
  const chapterShortcuts = chapters
    .map(({country, opening}) => `<li><a href="${routeFor(opening)}"><span class="chapter-shortcut-number" aria-hidden="true">${pad(country.chapter)}</span><span class="journey-flag-label">${chapterFlags(country.id)}${escape(country.name)}編</span><span class="sr-only"> 第1話を読む</span>${icon('chevron')}</a></li>`)
    .join('');
  const newChapters = ['ar', 'cl', 'nz'].map(id => countryById.get(id)).filter(country => country && publishedIn(country.id));
  const episode = firstEpisode;
  const newestCountry = countryFor(latestEpisode);
  const newestComplete = completeArcs.has(newestCountry.id);
  const cambodiaOpening = episodeById.get('kh-01');
  const cambodiaFeature = cambodiaOpening?.status === 'published' ? `<section class="cambodia-feature" aria-labelledby="cambodia-feature-title">
    <a class="cambodia-feature-cover" href="${routeFor(cambodiaOpening)}" aria-label="カンボジア編 第1話を読む"><img src="./assets/noir-cambodia/arc-cover.jpg" alt="映写機の光が川辺の夜を切り取る、カンボジア編の扉絵。" width="1000" height="1500" loading="lazy"></a>
    <div class="cambodia-feature-body"><span class="eyebrow">CHAPTER 03 / CAMBODIA</span><h2 id="cambodia-feature-title">消された名前</h2><p>川辺で映画を観る。ただそれだけの夜をつくるために、レンはバッタンバンの裏通りまで来た。スクリーンには、ひとり分の名前が足りない。</p>
    <div class="button-row"><a class="button" href="${routeFor(cambodiaOpening)}">カンボジア編を読む${icon('chevron')}</a><a class="text-link" href="#/explore?country=kh">全12話の目次</a></div></div></section>` : '';
  main.innerHTML = `<div class="wrap">
    <section class="home-hero journey-poster" aria-labelledby="home-title">
      <div class="poster-mast"><span>CONVERSATIONS ON THE ROAD</span><span>GRAPHIC SERIAL / BY MINA</span></div>
      ${renderPoster(chapters)}
      <div class="poster-title"><p>漫画で旅する / A GRAPHIC JOURNEY</p><h1 id="home-title">ヒーロー、ひとり旅。</h1></div>
      <div class="poster-footer"><p>あの街に、まだ話の続きがある。</p><div class="button-row"><a class="button poster-start" href="${routeFor(episode)}">第1話から旅に出る${icon('chevron')}</a><button type="button" class="hero-chapters" data-home-chapters>各編を選ぶ <span class="diagonal-arrow" aria-hidden="true"></span></button></div></div>
    </section>
    <div class="introduction-line release-line"><span class="release-label">PUBLICATION LOG</span><strong>${publishedSummary}</strong><a class="text-link" href="${routeFor(latestEpisode)}">${escape(newestCountry.name)}編の${newestComplete ? '最終話' : '最新話'} <span class="diagonal-arrow" aria-hidden="true"></span></a></div>
    <nav class="home-chapter-index" aria-labelledby="home-chapter-title">
      <div class="home-chapter-heading"><span class="eyebrow" lang="en">CHAPTER INDEX</span><h2 id="home-chapter-title" tabindex="-1">各編を読む</h2><p>どの編も第1話から読めます。</p></div>
      <ol class="home-chapter-list" role="list">${chapterShortcuts}</ol>
    </nav>
    ${newChapters.length ? `<section class="section-space" aria-labelledby="new-arcs-title"><div class="section-heading"><div><span class="eyebrow">CHAPTERS 22–24 / NEW STORIES</span><h2 id="new-arcs-title">三つの旅へ。</h2></div></div><div class="country-grid">${newChapters.map(country => `<article class="country-card"><span class="eyebrow">${escape(country.name)}編 / ${completeArcs.has(country.id) ? '全' + totalIn(country.id) + '話' : publishedIn(country.id) + '話公開中'}</span><h3>${escape(country.title)}</h3><p>${escape(country.mood)}</p><div class="button-row"><a class="text-link" href="${routeFor(publishedEpisodes.find(episode => episode.countryId === country.id))}" aria-label="${escape(country.name)}編を第1話から読む">第1話から読む</a><a class="text-link" href="${chapterUrl(country.id, 'published')}" aria-label="${escape(country.name)}編の目次">目次</a></div></article>`).join('')}</div></section>` : ''}
    <section class="cambodia-feature nepal-feature" aria-labelledby="nepal-feature-title">
    <a class="cambodia-feature-cover" href="#/read/np-01" aria-label="ネパール編 第1話を読む"><img src="./assets/noir-nepal/arc-cover.jpg" alt="雨の谷道で、レンと少年が並んで歩く。" width="1000" height="1500" loading="lazy"></a>
    <div class="cambodia-feature-body"><span class="eyebrow">CHAPTER 06 / NEPAL</span><h2 id="nepal-feature-title">最後の日、山を見上げた</h2><p>作者 MINA がネパールで少年と歩いた二週間の記憶から。雨で凍える道の先で、レンはエベレストを見上げる。</p><div class="button-row"><a class="button" href="#/read/np-01">ネパール編を読む${icon('chevron')}</a><a class="text-link" href="#/explore?country=np&amp;status=published">全12話の目次</a></div></div></section>
    <section class="cambodia-feature vietnam-feature" aria-labelledby="vietnam-feature-title">
    <a class="cambodia-feature-cover" href="#/read/vn-01" aria-label="ベトナム編 第1話を読む"><img src="./assets/noir-vietnam/arc-cover.jpg" alt="夜明けのホイアン。仕立て屋の手元と石畳に長い影が伸びる。" width="1000" height="1500" loading="lazy"></a>
    <div class="cambodia-feature-body"><span class="eyebrow">CHAPTER 05 / VIETNAM</span><h2 id="vietnam-feature-title">この名前で、縫い直す</h2><p>ハノイからホイアンへ。古いミシンは直った。けれど、仕立て屋リンの仕事場は閉じたままだった。</p><div class="button-row"><a class="button" href="#/read/vn-01">ベトナム編を読む${icon('chevron')}</a><a class="text-link" href="#/explore?country=vn&amp;status=published">全12話の目次</a></div></div></section>
    ${cambodiaFeature}
    <section class="section-space" aria-labelledby="first-episode-title"><div class="section-heading"><div><span class="eyebrow">02 / FIRST STORY</span><h2 id="first-episode-title">最初のひと言から。</h2></div><span class="badge">${publishedSummary}</span></div><article class="featured-episode"><a class="featured-image" href="${routeFor(episode)}" aria-label="第1話 ${escape(episode.title)}を読む"><span class="chapter-number-art" aria-hidden="true"><small>SINGAPORE</small><strong>01</strong><span>FIRST CONVERSATION</span></span></a><div class="featured-body"><div class="eyebrow">SINGAPORE / 旅のはじまり</div><h3>${titleMarkup(episode.title)}</h3><p>早朝の空港。初めての注文を終えたレンは、隣の客がひと口も飲まずに残したコーヒーに気づく。</p><div class="feature-meta"><span class="pill">${escape(episode.place)}</span><span class="pill">6フレーズ</span><span class="pill">聞き返す・注文する</span></div><a class="button" href="${routeFor(episode)}">漫画と会話を読む</a></div></article></section>
    <section aria-labelledby="world-title"><div class="section-heading"><div><span class="eyebrow">03 / JOURNEY INDEX</span><h2 id="world-title">次は、どんな街へ。</h2></div><a class="text-link" href="#/world">世界の舞台を見る</a></div>${journeyMap(chapters, routeFor, escape)}<div class="country-grid">${highlights.map(country => `<a class="country-card" href="${chapterUrl(country.id, 'published')}"><div class="country-card-top"><span class="country-code">${pad(country.chapter)}</span>${statusBadge(publishedEpisodes.some(ep => ep.countryId === country.id) ? 'published' : 'planned')}</div><span class="eyebrow journey-flag-label">${chapterFlags(country.id)}${escape(country.name)}</span><h3>${escape(country.title)}</h3><div class="country-places">${country.places.map(escape).join(' / ')}</div><p>${escape(country.quest || country.longing || country.mood)}</p><div class="country-link"><span>この街の物語を見る</span><span>${completeArcs.has(country.id) ? '全' + totalIn(country.id) + '話完結' : publishedIn(country.id) ? publishedIn(country.id) + '話公開中' : '全' + totalIn(country.id) + '話の計画'}</span></div></a>`).join('')}</div><p class="world-note">各章を第1話から読めます。その先の旅も、世界の街と出会いへ広げていきます。</p></section>
    <section class="editorial-intro" aria-labelledby="travel-intro-title"><div><span class="eyebrow">04 / ENGLISH ON THE ROAD</span><h2 id="travel-intro-title">見た景色と、<br>交わした言葉が残る旅。</h2></div><div><p>明日には出るつもりだった街で、もう一泊。洗濯物が乾くのを待ちながら、知らない誰かの旅の話を聞く。お気に入りの食堂で、いつもの席に座る。</p><p>Road Talkが描くのは、そんな旅の時間です。主人公レンも、仲間に出会い、誰かに惹かれ、ときには失敗しながら、ひとり旅を続けていきます。</p><p>漫画のあとに、旅先で使う英語を読む・聞く。気になった言葉は、旅のことば帳へ。</p><a class="text-link" href="#/phrases">旅のことば帳を開く <span class="diagonal-arrow" aria-hidden="true"></span></a></div></section>
    <div class="journey-strip"><article class="journey-note"><span>01 / STAY A LITTLE LONGER</span><h3>「もう一泊」が言えたら。</h3><p>宿の延泊、洗濯、次の町への移動。旅の毎日に必要な英語を、使う場面と一緒に。</p></article><article class="journey-note"><span>02 / GET A LITTLE CLOSER</span><h3>「もう少し話したい」を。</h3><p>相部屋の旅人、町で会った人、気になる相手。人との距離に合わせて、言葉を選ぶ。</p></article><article class="journey-note"><span>03 / SEE YOU SOMEWHERE</span><h3>「また会おう」の、その先へ。</h3><p>同じ街に戻る理由が、人になる。別れと再会も、この物語の大事な旅の一部です。</p></article></div>
    <section class="author-banner" aria-labelledby="author-intro-title"><img class="author-mark" src="./assets/mina-logo.svg" alt="" width="56" height="56" loading="lazy"><div><h2 id="author-intro-title">英語は、得意でした。でも、旅先では。</h2><p>何十カ国も旅をした作者 MINA が、この物語に込めた思い。</p></div><a class="text-link" href="#/about">作者の思いを読む</a></section>
  </div>`;
  bindPoster();
}

function renderTranscript(episode) {
  const lines = dialogue.filter(line => line.episodeId === episode.id);
  return `<section class="transcript-section" id="conversation" aria-labelledby="transcript-title"><div class="transcript-header"><h2 id="transcript-title">会話を読む・聞く</h2><button type="button" class="switch-button" data-translation-toggle aria-pressed="${showTranslation}">和訳 ${showTranslation ? 'ON' : 'OFF'}</button></div><p class="transcript-note">スピーカーを押すと、登場人物ごとの話し方で英語が聞けます。和訳は各コマとこの会話原稿で切り替えられます。</p><div class="transcript">${lines.map(line => `<div class="dialogue-line${/レン|Ren/i.test(line.speaker) ? ' is-ren' : ''}"><div class="dialogue-speaker">${escape(line.speaker)}</div><div class="dialogue-bubble"><p lang="en">${escape(line.en)}</p><button type="button" class="dialogue-sound" data-speak-line="${escape(line.id)}" aria-label="${escape(line.en)}を聞く">${icon('audio')}</button><p class="dialogue-translation"${showTranslation ? '' : ' hidden'}>${escape(line.ja)}</p></div>${line.stage ? `<p class="dialogue-stage">${escape(line.stage)}</p>` : ''}</div>`).join('')}</div></section>`;
}

function renderPractice(episode) {
  const practice = episode.practice;
  if (!practice || !Array.isArray(practice.options) || !practice.options.length) return '';
  return `<section id="practice" class="side-section" aria-labelledby="practice-title"><span class="eyebrow">03 / YOUR TURN</span><h2 id="practice-title">今度は、あなたの番。</h2><p>${escape(practice.instruction || `${practice.speaker}の言葉に、何と答えますか。`)}</p><div class="practice-question"><span class="practice-speaker">${escape(practice.speaker)}</span><span lang="${episode.countryId === 'th' ? 'ja' : 'en'}">${escape(practice.prompt)}</span></div><div class="practice-options">${practice.options.map(option => `<button type="button" lang="en" data-answer="${escape(option.id)}">${escape(option.en)}</button>`).join('')}</div><p id="practice-feedback" class="practice-feedback" role="status" aria-live="polite"></p></section>`;
}

function panelScript(episode, panel, number) {
  const items = dialogue.filter(line => line.episodeId === episode.id && line.panel === number);
  const caption = panel.caption ? `<p class="transcript-note">${escape(panel.caption)}</p>` : '';
  return `<figcaption class="transcript">${caption}${items.map(line => `<div class="dialogue-line${line.speaker === 'レン' ? ' is-ren' : ''}"><div class="dialogue-speaker">${escape(line.speaker)}</div><div class="dialogue-bubble"><p lang="en">${escape(line.en)}</p><button type="button" class="dialogue-sound" data-speak-line="${escape(line.id)}" aria-label="${escape(line.en)}を聞く">${icon('audio')}</button><p class="dialogue-translation"${showTranslation ? '' : ' hidden'}>${escape(line.ja)}</p></div>${line.stage ? `<p class="dialogue-stage">${escape(line.stage)}</p>` : ''}</div>`).join('')}</figcaption>`;
}

function renderReader(id) {
  const episode = episodeById.get(id);
  if (!episode) return renderNotFound();
  if (episode.status !== 'published') return renderPlan(id);
  currentEpisode = episode;
  const country = countryFor(episode);
  document.title = `第${episode.chapterNumber}話 ${episode.title} | Road Talk`;
  const episodePhrases = episode.phraseIds.map(phraseId => phraseById.get(phraseId)).filter(Boolean);
  const nextEpisode = episodes.find(item => item.number === episode.number + 1 && (item.countryId === episode.countryId || item.status === 'published'));
  const nextAfterComic = nextEpisode?.status === 'published'
    ? `<nav class="reading-next comic-next" aria-label="漫画を読み終えたら"><a class="button" href="${routeFor(nextEpisode)}">${chapterFlags(nextEpisode.countryId)}<span>次の話へ <span aria-hidden="true">／</span> ${escape(nextEpisode.title)}</span>${icon('chevron')}</a></nav>`
    : '';
  main.innerHTML = `<div class="wrap"><header class="reader-heading">${breadcrumb([{label: country.name + '編', href: '#/explore?country=' + country.id}, {label: '第' + episode.chapterNumber + '話'}])}<div class="reader-topline"><span class="badge">第${episode.chapterNumber}話</span><span>CHAPTER ${pad(country.chapter)} / ${escape(country.name)}${country.chapter > 1 ? ' ・ 通算' + episode.number + '話' : ''}</span></div><h1>${titleMarkup(episode.title)}</h1><p class="reader-description">${escape(episode.summary)}</p><div class="reader-meta"><div class="reader-tags"><span class="pill">${escape(episode.place)}</span><span class="pill">${episodePhrases.length}フレーズ</span><span class="pill">${escape(categoryLabels[episode.category])}</span></div><div class="reader-jumps"><button type="button" data-jump="comic">漫画</button><button type="button" data-jump="conversation">会話原稿</button><button type="button" data-jump="episode-phrases">フレーズ</button>${episode.practice ? '<button type="button" data-jump="practice">練習</button>' : ''}</div></div></header>
    <div class="reader-grid"><div class="reading-main"><section id="comic" aria-labelledby="comic-title"><h2 id="comic-title" class="section-label"><span>01</span> STORY / 漫画を読む</h2><div class="comic-controls"><button type="button" class="switch-button" data-translation-toggle aria-pressed="${showTranslation}">和訳 ${showTranslation ? 'ON' : 'OFF'}</button></div><div class="comic-panels comic-scripted${episode.scriptedComic ? ' comic-portraits comic-noir' : ''}">${episode.panels.map((panel, index) => `<figure class="comic-panel"${panel.layout ? ` data-panel-layout="${escape(panel.layout)}"` : ''}><img src="${escape(panel.src)}" alt="${escape(panel.alt)}"${panel.width ? ` width="${panel.width}" height="${panel.height}"` : ''}${index > 1 ? ' loading="lazy"' : ''}>${(panel.caption || dialogue.some(line => line.episodeId === episode.id && line.panel === index + 1)) ? panelScript(episode, panel, index + 1) : ''}</figure>`).join('')}</div>${episode.fictionNote ? `<p class="transcript-note">${escape(episode.fictionNote)}</p>` : ''}${episode.source ? `<p class="transcript-note episode-source">参考：<a href="${escape(episode.source.url)}">${escape(episode.source.label)}</a></p>` : ''}${episode.afterword ? `<p class="comic-afterword">${escape(episode.afterword)}</p>` : ''}${episode.arcEnd ? `<div class="arc-end"><span class="eyebrow" lang="en">END OF THE ${({sg:'SINGAPORE',th:'THAILAND',kh:'CAMBODIA',np:'NEPAL',tr:'TURKEY',ma:'MOROCCO',eg:'EGYPT',mx:'MEXICO',pe:'PERU',bo:'BOLIVIA',we:'WESTERN EUROPE',ee:'EASTERN EUROPE',us:'UNITED STATES',sn:'SENEGAL',ke:'KENYA',zf:'ZAMBIA–ZIMBABWE',za:'SOUTH AFRICA',mg:'MADAGASCAR',br:'BRAZIL',ar:'ARGENTINA',cl:'CHILE',nz:'NEW ZEALAND'})[country.id] || escape(country.name)} ARC</span><p>${escape(country.name)}編・完</p><a class="text-link" href="#/read/${escape(country.id)}-01">第1話から読み返す</a></div>` : ''}${nextAfterComic}</section>${renderTranscript(episode)}</div>
    <aside class="reading-sidebar" aria-label="この話の英会話"><section class="phrase-section" id="episode-phrases" aria-labelledby="phrases-title"><h2 id="phrases-title" class="section-label"><span>02</span> 今日の${episodePhrases.length}フレーズ</h2><div class="phrase-stack">${episodePhrases.map((phrase, index) => phraseCard(phrase, index)).join('')}</div><p class="sound-help">音声は、登場人物に合わせた合成音声です。英語の台詞ごとに聞けます。保存したフレーズは、このブラウザのことば帳で開けます。</p></section>
    ${renderPractice(episode)}
    <section class="side-section" aria-labelledby="record-title"><span class="eyebrow">04 / TRAVEL JOURNAL</span><h2 id="record-title">旅の記録</h2><p class="record-count" data-episode-saved-count="${escape(episode.id)}"></p><button type="button" class="button button-gold read-button" data-read-episode="${escape(episode.id)}" aria-pressed="false">この話を読み終えた</button><p class="sound-help">読了はこの端末に記録します。何度でも読み返せます。</p></section></aside></div>
    <nav class="reading-next" aria-label="前後の話"><a href="#/explore?country=${encodeURIComponent(country.id)}" class="text-link">${escape(country.name)}編の目次</a>${nextEpisode ? `<div class="next-preview"><small>${nextEpisode.status === 'published' ? '次の話' : '次回の制作予定'}</small><p><a href="${routeFor(nextEpisode)}">${escape(nextEpisode.title)}</a></p></div>` : ''}</nav>
  </div>`;
}

function renderEpisodeCard(episode) {
  const country = countryFor(episode);
  const peopleLabels = episode.personIds.slice(0, 1).map(id => labelFor(filters.people, id));
  return `<a class="episode-card" href="${routeFor(episode)}"><div class="episode-card-top"><span class="episode-position journey-flag-label">${chapterFlags(country?.id)}${escape(country?.name)} / 第${episode.chapterNumber}話</span>${statusBadge(episode.status)}</div><h3>${escape(episode.title)}</h3><p>${escape(episode.travelerMoment || episode.summary)}</p><div class="episode-place">${icon('pin')}<span>${escape(episode.place)}</span></div><div class="episode-tags"><span class="pill">${escape(categoryLabels[episode.category])}</span>${peopleLabels.map(label => `<span class="pill">${escape(label)}</span>`).join('')}</div><span class="episode-cta">${episode.status === 'published' ? '漫画と会話を読む' : 'この話の計画を見る'}</span></a>`;
}

function updateExploreResults() {
  const results = searchEpisodes(episodes, countries, goals, exploreState);
  const shown = results.slice(0, exploreLimit);
  const publishedCount = results.filter(item => item.status === 'published').length;
  document.getElementById('episode-results-title').textContent = `${results.length}話が見つかりました`;
  document.getElementById('episode-results-count').textContent = `公開 ${publishedCount}話 / 制作予定 ${results.length - publishedCount}話`;
  document.getElementById('episode-results').innerHTML = shown.length ? shown.map(renderEpisodeCard).join('') : `<div class="empty-state"><div>${icon('search')}</div><h3>少し条件を変えてみましょう。</h3><p>キーワードを短くするか、相手や場面の選択を外すと、ほかの旅が見つかります。</p></div>`;
  const more = document.getElementById('load-more-episodes');
  more.hidden = results.length <= exploreLimit;
  more.textContent = `次の${Math.min(12, results.length - exploreLimit)}話を表示`;
  const country = countryById.get(exploreState.countryId);
  const summary = document.getElementById('chapter-summary');
  summary.hidden = !country;
  summary.innerHTML = country ? `<span class="eyebrow">CHAPTER ${pad(country.chapter)} / ${escape(country.name)}</span><h2>${escape(country.title)}</h2><p>${escape(country.mood)}</p><p class="chapter-places">${completeArcs.has(country.id) ? '全' + totalIn(country.id) + '話完結' : publishedIn(country.id) ? publishedIn(country.id) + '話公開中' : '制作予定'}</p><p class="chapter-places">${country.places.map(escape).join(' / ')}</p>` : '';
}

function renderExplore(params) {
  document.title = '旅の場面を探す | Road Talk';
  exploreState = {
    query: params.get('q') || '', countryId: params.get('country') || '', personId: params.get('person') || '',
    situationId: params.get('situation') || '', category: params.get('category') || '', status: params.get('status') || ''
  };
  if (!countries.some(item => item.id === exploreState.countryId)) exploreState.countryId = '';
  if (!filters.people.some(item => item.id === exploreState.personId)) exploreState.personId = '';
  if (!filters.situations.some(item => item.id === exploreState.situationId)) exploreState.situationId = '';
  if (!Object.hasOwn(categoryLabels, exploreState.category)) exploreState.category = '';
  if (!['published', 'planned'].includes(exploreState.status)) exploreState.status = '';
  exploreLimit = 12;
  main.innerHTML = `<div class="wrap"><header class="page-intro"><span class="eyebrow">FIND YOUR CONVERSATION</span><h1>どこで、誰と、話そう。</h1><p>旅の順番に読み進めても、今使いたい会話から入っても。国、相手、場面を選んで、あなたの旅に必要なひと言を探せます。</p><p class="route-scope"><span>公開中の漫画と、今後の舞台・エピソードの候補を掲載しています。</span><a class="text-link" href="#/world">世界の旅の舞台を見る</a></p></header><div class="explore-layout"><aside class="filters-panel" aria-labelledby="filter-title"><h2 id="filter-title">場面を絞り込む</h2><form id="explore-filters" role="search"><div class="filters-grid"><label class="filter-field filter-field-search"><span>キーワード</span><input name="query" type="search" value="${escape(exploreState.query)}" placeholder="カフェ、延泊、気になる相手…" autocomplete="off"></label><label class="filter-field"><span>旅する国</span><select name="countryId">${options(countries, exploreState.countryId, 'すべての国')}</select></label><label class="filter-field"><span>話す相手</span><select name="personId">${options(filters.people, exploreState.personId, 'すべての相手')}</select></label><label class="filter-field"><span>会話の場面</span><select name="situationId">${options(filters.situations, exploreState.situationId, 'すべての場面')}</select></label><label class="filter-field"><span>会話の目的</span><select name="category">${options(Object.entries(categoryLabels).map(([id,label]) => ({id,label})), exploreState.category, 'すべての目的')}</select></label><label class="filter-field"><span>公開状況</span><select name="status">${options([{id: 'published', label: '公開中の漫画'}, {id: 'planned', label: '制作予定の話'}], exploreState.status, '公開中と制作予定')}</select></label></div><div class="filters-foot"><button class="filters-reset" type="reset">条件をクリア</button><p class="filter-description">公開中の漫画は、現在${publishedEpisodes.length}話です。</p></div></form></aside><section aria-labelledby="episode-results-title"><div class="chapter-summary" id="chapter-summary" hidden></div><div class="results-heading"><h2 id="episode-results-title" aria-live="polite"></h2><p id="episode-results-count"></p></div><div id="episode-results" class="episode-list"></div><button type="button" id="load-more-episodes" class="button button-outline load-more">もっと見る</button></section></div></div>`;
  updateExploreResults();
}

function updatePhraseResults() {
  let results = searchPhrases(phrases, {query: phraseQuery});
  if (phraseView === 'saved') {
    const saved = new Set(store.getState().savedPhraseIds);
    results = results.filter(item => saved.has(item.id));
  }
  document.getElementById('phrase-results-title').textContent = `${results.length}フレーズ`;
  document.getElementById('phrase-results').innerHTML = results.length ? results.map((phrase,index) => phraseCard(phrase,index,true)).join('') : `<div class="empty-state"><div>${icon('bookmark')}</div><h3>${phraseView === 'saved' && !phraseQuery ? '旅に持っていきたい言葉を、ここに。' : '条件に合うフレーズが見つかりませんでした。'}</h3><p>${phraseView === 'saved' && !phraseQuery ? '漫画のフレーズにある「保存」を押すと、ここでまとめて読み返せます。' : 'キーワードを短くするか、「すべてのフレーズ」に切り替えてみてください。'}</p></div>`;
  refreshStore();
}

function renderPhrasebook() {
  document.title = '旅に持っていく、ことば帳 | Road Talk';
  main.innerHTML = `<div class="wrap"><header class="page-intro"><span class="eyebrow">YOUR POCKET PHRASEBOOK</span><h1>旅に持っていく、ことば帳。</h1><p>使ってみたい言葉、もう一度聞きたい言葉。旅の途中で、すぐ取り出せる場所に。</p></header><div class="phrasebook-toolbar"><div class="segmented-control" aria-label="表示するフレーズ"><button type="button" data-phrase-view="all" aria-pressed="${phraseView === 'all'}">すべて ${phrases.length}</button><button type="button" data-phrase-view="saved" aria-pressed="${phraseView === 'saved'}">保存した言葉 <span data-saved-total>${store.getState().savedPhraseIds.length}</span></button></div><div class="phrasebook-search"><label for="phrase-query">英語・日本語で探す</label><input id="phrase-query" type="search" value="${escape(phraseQuery)}" placeholder="おすすめ、card、もう一度…" autocomplete="off"></div></div><div class="results-heading"><h2 id="phrase-results-title" aria-live="polite"></h2><p>公開中の漫画に登場する言葉</p></div><p class="phrasebook-note">保存はこの端末・ブラウザ内の記録です。音声はフレーズカードの「聞く」から再生できます。</p><section id="phrase-results" class="phrasebook-grid" aria-labelledby="phrase-results-title"></section></div>`;
  updatePhraseResults();
}

function renderPlan(id) {
  const episode = episodeById.get(id);
  if (!episode) return renderNotFound();
  if (episode.status === 'published') return renderReader(id);
  const country = countryFor(episode);
  document.title = `${episode.title} — 制作予定 | Road Talk`;
  main.innerHTML = `<div class="wrap"><header class="page-intro">${breadcrumb([{label: country.name + '編', href: '#/explore?country=' + country.id}, {label: '第' + episode.chapterNumber + '話の計画'}])}<div class="reader-topline">${statusBadge('planned')}<span>${escape(country.name)}編 / 第${episode.chapterNumber}話</span></div><h1>${titleMarkup(episode.title)}</h1><p>これから制作する物語の紹介です。この話の漫画・フレーズは、まだ公開されていません。</p></header><div class="plan-layout"><section class="plan-story" aria-label="物語の予定"><p>${escape(episode.summary)}</p><p class="plan-moment">${escape(episode.travelerMoment)}</p></section><section class="plan-detail" aria-labelledby="plan-detail-title"><h2 id="plan-detail-title">この旅で話すこと</h2><dl><dt>舞台</dt><dd>${escape(episode.place)}</dd><dt>会話の相手</dt><dd>${episode.personIds.map(id => escape(labelFor(filters.people,id))).join('・')}</dd><dt>場面</dt><dd>${episode.situationIds.map(id => escape(labelFor(filters.situations,id))).join('・')}</dd><dt>${episode.category === 'application' ? '組み合わせて使う会話' : 'この話の会話目標'}</dt><dd>${episode.goalIds.length ? `<ul>${episode.goalIds.map(id => `<li>${escape(goalById.get(id)?.title || id)}</li>`).join('')}</ul>` : escape(episode.summary)}</dd></dl></section></div><p class="plan-note">街の暮らしと出会いを軸に、会話や場面を磨いていきます。制作中にタイトルや構成が変わることがあります。</p><section class="plan-published" aria-label="公開中の話"><p>今すぐ読める旅のはじまり<strong>第1話 ${escape(firstEpisode.title)}</strong></p><a class="button" href="${routeFor(firstEpisode)}">公開中の漫画を読む</a></section></div>`;
}

// Coordinates are authored against the original crops; the reader's images are untouched.
const castPortraits = {
  ren: ['./noir/01/assets/p08.jpg', 246, 126, 1, 119],
  rina: ['./assets/noir-finale/sg12-06.jpg', 164, 12, 2, 142],
  ines: ['./assets/cast/first-look.webp', 440, 0, 12, 142, true],
  haru: ['./assets/cast/first-look.webp', 440, 147, 20, 142, true],
  ritsu: ['./assets/noir-turkey/tr-03-panel-02.jpg', 1000, 123, 3, 750],
  nok: ['./assets/noir-thailand/th-06-04.webp', 246, 35, 0, 163],
  rat: ['./assets/noir-thailand/th-05-03.webp', 164, 53, 0, 108],
  mai: ['./assets/noir-thailand/th-09-02.webp', 246, 123, 28, 122],
  pat: ['./assets/noir-thailand/th-08-04.webp', 246, 126, 20, 120],
  wake: ['./assets/noir-thailand/th-02-04-wake-v1.webp', 246, 132, 1, 112],
  farid: ['./assets/noir-finale/sg12-03.jpg', 164, 12, 3, 140],
  maya: ['./noir/01/assets/p05.jpg', 164, 43, 4, 119]
};

function renderCharacterCard(character, index) {
  const [src, sourceW, x, y, cropW, firstLook] = castPortraits[character.id] ?? [];
  const framing = src ? `--cast-w:${100 * sourceW / cropW}%;--cast-x:${-100 * x / cropW}%;--cast-y:${-120 * y / cropW}%` : '';
  const profileIndex = String(index + 1).padStart(2, '0');
  return `<article class="character-card"><div class="cast-portrait" style="${framing}">${src ? `<img src="${src}" alt="${escape(character.name)}の肖像" loading="lazy" decoding="async">` : ''}<span class="cast-index" aria-hidden="true">${profileIndex}</span></div><div class="cast-copy">${firstLook ? '<span class="cast-first-look">先行ビジュアル</span>' : ''}<h3>${escape(character.name)}</h3><p class="character-role">${escape(character.role)}</p><p>${escape(character.description)}</p>${character.id === 'ritsu' && episodeById.get('tr-03')?.status === 'published' ? `<a class="text-link" href="${routeFor(episodeById.get('tr-03'))}">登場回：トルコ編 第3話</a>` : ''}</div></article>`;
}

function renderAbout() {
  document.title = 'この旅について — 作者 MINA の思い | Road Talk';
  main.innerHTML = `<div class="wrap"><header class="page-intro"><span class="eyebrow">A NOTE FROM MINA</span><h1>どうぞ、あなたの旅のために。</h1><p><span lang="en">Road Talk</span> / 正式英題：<span lang="en">Conversations on the Road</span></p></header><section class="about-opening" aria-labelledby="about-author-title"><h2 id="about-author-title">言葉がなくても<br>旅はできる。<br>言葉があると、<br>もっといい。</h2><div class="author-prose">${authorParagraphs.map(paragraph => `<p>${escape(paragraph)}</p>`).join('')}<div class="author-signature"><a class="mina-site-link" href="https://djnaoyaman.github.io/"><img src="./assets/mina-logo.svg" alt="" width="64" height="64"><span><strong>MINA</strong><small>MINAの公式サイトを見る <span aria-hidden="true">↗</span></small></span></a></div></div></section><section class="about-series" aria-labelledby="series-title"><span class="eyebrow">THE STORY</span><h2 id="series-title">${escape(site.seriesName)}</h2><p>日本の修理工房で働く渡瀬レンが、バックパックを背負って世界へ。昼は、旅の会話に戸惑う一人の旅行者。夜は、出会った人のために動くオリジナルヒーロー「夜渡り」。各国の敵と向き合いながら、人を頼ること、思いを伝えることを覚えていきます。</p><p>作者の旅への思いをもとにした、架空の冒険物語です。仲間にも、惹かれる相手にも、ライバルにも、それぞれの旅と生き方があります。</p><h3 id="cast-heading" class="cast-heading"><span lang="en">CAST FILE</span> 登場人物</h3><div class="characters">${characters.map(renderCharacterCard).join('')}</div></section><section class="about-rules" aria-label="Road Talkの読み方"><div class="about-rule"><span class="eyebrow">01 / READ</span><strong>1話、3〜10フレーズ。</strong><p>会話の相手と場面ごとに、旅の中で使う言葉を覚えます。標準は1話6フレーズです。</p></div><div class="about-rule"><span class="eyebrow">02 / CONNECT</span><strong>用事も、人との関係も。</strong><p>宿や交通のやり取りから、気になる人を誘う言葉、別れの言葉まで。120の会話目標を計画しています。</p></div><div class="about-rule"><span class="eyebrow">03 / RETURN</span><strong>また戻りたくなる旅へ。</strong><p>${publishedSummary}です。その先は世界の街へ。名所の先にある、日常と出会いを描きます。</p></div></section><div class="button-row"><a class="button button-gold" href="${routeFor(firstEpisode)}">第1話から旅に出る</a><a class="text-link" href="#/world">世界の旅の舞台を見る</a></div></div>`;
}

function renderWorld() {
  document.title = '世界の旅の舞台帳 | Road Talk';
  main.innerHTML = `<div class="wrap"><header class="page-intro"><span class="eyebrow">A WORLD OF CONVERSATIONS</span><h1>まだ知らない街で、<wbr>話の続きを。</h1><p>川沿いの宿、島へ渡る船、長い列車の相席。バックパッカーの旅を、世界の暮らしと出会いへ広げていくための舞台帳です。</p><p class="route-scope"><span>${worldRegions.length}地域・${worldAreaCount}の国や周遊ルート区分を、公開済みの舞台と、今後の候補を整理しています。</span></p></header><section class="world-scope" aria-labelledby="world-scope-title"><div><span class="eyebrow">FIRST STORIES, MORE JOURNEYS</span><h2 id="world-scope-title">公開中の旅と、その先へ。</h2><p>${publishedSummary}。これからの舞台も、取材や資料確認を重ねて物語を育てていきます。</p></div><a class="button button-outline" href="#/explore?status=published">公開中の章を探す</a></section><p class="world-editorial-note">${worldAreaCount}は国数ではなく、国や地域、周遊ルートをまとめた編集上の区分数です。人気順位や現在の渡航案内を示すものではありません。掲載漫画は架空の物語で、体験談の再現としては扱っていません。</p><section class="world-regions" aria-label="地域ごとの舞台">${worldRegions.map((region, index) => `<details class="world-region"><summary><span class="world-region-title"><span class="world-region-number">${pad(index + 1)}</span>${escape(region.name)}</span><span class="world-region-count">${region.areas.length}区分</span></summary><div class="world-area-grid">${region.areas.map(area => { const count = publishedIn(area.countryId); const story = count ? countryById.get(area.countryId) : null; return `<article class="world-area"><div class="world-area-heading"><h2>${escape(area.name)}</h2><span class="badge${count ? '' : ' badge-planned'}">${completeArcs.has(area.countryId) ? '全' + count + '話完結' : count ? count + '話公開中' : area.countryId ? '制作予定' : '舞台候補'}</span></div><p class="world-area-places">${(story?.places ?? area.places).map(escape).join('・')}</p><p>${escape(story?.mood ?? area.experience)}</p>${area.countryId ? `<a class="text-link" href="${chapterUrl(area.countryId, count ? 'published' : 'planned')}">${escape(area.name)}編${count ? 'の目次' : 'の計画を見る'}</a>` : ''}</article>`; }).join('')}</div></details>`).join('')}</section><section class="plan-published" aria-label="公開中の旅"><p>この旅の、最初の朝。<strong>第1話 ${escape(firstEpisode.title)}</strong></p><a class="button" href="${routeFor(firstEpisode)}">公開中の漫画を読む</a></section></div>`;
}

function renderNotFound() {
  document.title = '旅のページを探しています | Road Talk';
  main.innerHTML = `<div class="wrap not-found"><span class="eyebrow">A DIFFERENT WAY TO GO</span><h1>このページは見つかりませんでした。</h1><p>旅の目次から、読みたい場面を探せます。</p><a class="button" href="#/explore">旅の目次を開く</a></div>`;
}

function renderRoute({focus = false} = {}) {
  const previousRoute = currentRoute;
  const hash = location.hash.startsWith('#/') ? location.hash.slice(1) : '/';
  const separator = hash.indexOf('?');
  const path = separator < 0 ? hash : hash.slice(0,separator);
  const params = new URLSearchParams(separator < 0 ? '' : hash.slice(separator + 1));
  let parts;
  try { parts = path.split('/').filter(Boolean).map(decodeURIComponent); } catch { parts = ['missing']; }
  currentRoute = parts[0] || 'home';
  currentEpisode = null;
  cancelSpeech();
  announce('');
  if (!parts.length) renderHome();
  else if (parts[0] === 'read' && parts.length === 2) renderReader(parts[1]);
  else if (parts[0] === 'plan' && parts.length === 2) renderPlan(parts[1]);
  else if (parts[0] === 'explore' && parts.length === 1) renderExplore(params);
  else if (parts[0] === 'phrases' && parts.length === 1) renderPhrasebook();
  else if (parts[0] === 'about' && parts.length === 1) renderAbout();
  else if (parts[0] === 'world' && parts.length === 1) renderWorld();
  else renderNotFound();
  const brand = document.querySelector('.brand');
  if (currentRoute === 'home') brand.setAttribute('aria-current','page'); else brand.removeAttribute('aria-current');
  document.querySelectorAll('[data-nav]').forEach(link => {
    const isCurrent = link.dataset.nav === currentRoute || (['plan', 'world'].includes(currentRoute) && link.dataset.nav === 'explore');
    if (isCurrent) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  });
  refreshStore();
  // Animate only navigations to a different section, not initial/deep loads or reader panels.
  main.classList.remove('route-enter');
  if (focus && previousRoute !== currentRoute && !['read','plan'].includes(currentRoute)) {
    main.classList.add('route-enter');
  }
  if (focus) {
    main.focus({preventScroll: true});
    window.scrollTo({top: 0, behavior: 'instant'});
  }
}

function cancelSpeech() {
  speechToken += 1;
  if (activeClip) { activeClip.pause(); activeClip = null; }
}

// A fixed recording per line keeps pronunciation and cast consistent across devices.
function speak(speaker, lineId) {
  cancelSpeech();
  const token = speechToken;
  const failure = '音声を再生できませんでした。通信状況を確認して、もう一度お試しください。';
  if (!lineId || typeof Audio !== 'function') {
    announce(failure, 5500);
    return;
  }
  try {
    const url = new URL(`./assets/voice-v1/${encodeURIComponent(lineId)}.mp3`, import.meta.url);
    if (speaker === 'レン') url.searchParams.set('v','ren-young-v1');
    if (lineId.startsWith('sg02-guide-')) url.searchParams.set('v','guide-female-v2');
    if (lineId.startsWith('th-')) url.searchParams.set('v','thai-cast-v1');
    if (lineId.startsWith('kh-')) url.searchParams.set('v','cambodia-cast-v1');
    if (lineId.startsWith('in-')) url.searchParams.set('v','india-cast-v1');
    if (lineId.startsWith('vn-')) url.searchParams.set('v','vietnam-cast-v1');
    if (lineId.startsWith('np-')) url.searchParams.set('v','nepal-cast-v1');
    if (/^(ar|cl|nz)-/.test(lineId)) url.searchParams.set('v','three-ways-v1');
    if (/^(za|mg|br)-/.test(lineId)) url.searchParams.set('v','three-crossings-v1');
    if (/^(sn|ke|zf)-/.test(lineId)) url.searchParams.set('v','three-coasts-v1');
    if (/^(we|ee|us)-/.test(lineId)) url.searchParams.set('v','trips-182-cast-v1');
    if (/^(mx|pe|bo)-/.test(lineId)) url.searchParams.set('v','americas-cast-v1');
    if (lineId === 'bo-04-line-07') url.searchParams.set('v','folio-bo-merchant-v1');
    if (/^(tr|ma|eg)-/.test(lineId)) url.searchParams.set('v','three-arcs-cast-v1');
    const audio = new Audio(url.href);
    activeClip = audio;
    const fail = () => {
      if (token === speechToken && activeClip === audio) {
        activeClip = null;
        announce(failure, 5500);
      }
    };
    audio.addEventListener('playing', () => {
      if (token === speechToken) announce((speaker || '登場人物') + 'の音声を再生しています。', 0);
    });
    audio.addEventListener('ended', () => {
      if (token === speechToken) { activeClip = null; announce('再生が終わりました。', 2000); }
    });
    audio.addEventListener('error', fail, {once:true});
    audio.play().catch(fail);
  } catch { announce(failure, 5500); }
}

function syncExploreUrl() {
  const mapping = {query: 'q', countryId: 'country', personId: 'person', situationId: 'situation', category: 'category', status: 'status'};
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(exploreState)) if (value) params.set(mapping[key], value);
  const suffix = params.toString();
  history.replaceState(null, '', '#/explore' + (suffix ? '?' + suffix : ''));
}

main.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-map-region')) { setJourneyRegion(button); return; }
  if (button.hasAttribute('data-home-chapters')) {
    const heading = document.getElementById('home-chapter-title');
    heading?.focus({preventScroll: true});
    heading?.scrollIntoView({block: 'start', behavior: 'instant'});
    return;
  }
  if (button.dataset.savePhrase) {
    const id = button.dataset.savePhrase;
    const result = store.togglePhrase(id);
    const isSaved = result.state.savedPhraseIds.includes(id);
    if (result.ok) announce(isSaved ? 'この端末のことば帳に保存しました。' : 'ことば帳から外しました。');
    else announce(result.error || result.state.notice || '端末に保存できませんでした。この画面を開いている間だけ記録します。', 6500);
    if (currentRoute === 'phrases' && phraseView === 'saved') {
      updatePhraseResults();
      document.getElementById('phrase-results-title').setAttribute('tabindex', '-1');
      document.getElementById('phrase-results-title').focus({preventScroll: true});
    }
  } else if (button.dataset.readEpisode) {
    const result = store.toggleRead(button.dataset.readEpisode);
    if (result.ok) announce(result.state.readEpisodeIds.includes(button.dataset.readEpisode) ? '読了を記録しました。次の旅でも、ひと言を。' : '読了の記録を外しました。');
    else announce(result.error || result.state.notice || '端末に保存できませんでした。この画面を開いている間だけ記録します。', 6500);
  } else if (button.dataset.speakPhrase) {
    const phrase = phraseById.get(button.dataset.speakPhrase);
    const line = lineByPhraseId.get(phrase?.id);
    if (phrase) speak(line?.speaker, line?.id);
  } else if (button.dataset.speakLine) {
    const line = dialogueById.get(button.dataset.speakLine);
    if (line) speak(line.speaker, line.id);
  } else if (button.hasAttribute('data-translation-toggle')) {
    showTranslation = !showTranslation;
    document.querySelectorAll('[data-translation-toggle]').forEach(control => {
      control.setAttribute('aria-pressed', String(showTranslation));
      control.textContent = `和訳 ${showTranslation ? 'ON' : 'OFF'}`;
    });
    document.querySelectorAll('.dialogue-translation').forEach(node => { node.hidden = !showTranslation; });
  } else if (button.dataset.answer) {
    const option = currentEpisode?.practice?.options.find(item => item.id === button.dataset.answer);
    if (!option) return;
    document.querySelectorAll('[data-answer]').forEach(node => node.classList.remove('is-correct', 'is-retry'));
    button.classList.add(option.correct ? 'is-correct' : 'is-retry');
    document.getElementById('practice-feedback').textContent = option.feedback || (option.correct ? 'その返答で、伝えたいことが伝わります。' : 'この場面に合う返答を、もう一度選んでみましょう。');
  } else if (button.dataset.jump) {
    const target = document.getElementById(button.dataset.jump);
    if (target) {
      target.setAttribute('tabindex', '-1');
      target.focus({preventScroll: true});
      target.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start'});
    }
  } else if (button.dataset.phraseView) {
    phraseView = button.dataset.phraseView;
    document.querySelectorAll('[data-phrase-view]').forEach(node => node.setAttribute('aria-pressed', String(node.dataset.phraseView === phraseView)));
    updatePhraseResults();
  } else if (button.id === 'load-more-episodes') {
    exploreLimit += 12;
    updateExploreResults();
  }
});

main.addEventListener('input', event => {
  if (event.target.closest('#explore-filters')) {
    const form = document.getElementById('explore-filters');
    const formData = new FormData(form);
    for (const key of Object.keys(exploreState)) exploreState[key] = String(formData.get(key) || '');
    exploreLimit = 12;
    updateExploreResults();
    syncExploreUrl();
  } else if (event.target.id === 'phrase-query') {
    phraseQuery = event.target.value;
    updatePhraseResults();
  }
});

main.addEventListener('submit', event => {
  if (event.target.id === 'explore-filters') event.preventDefault();
});

main.addEventListener('reset', event => {
  if (event.target.id !== 'explore-filters') return;
  event.preventDefault();
  exploreState = {query: '', countryId: '', personId: '', situationId: '', category: '', status: ''};
  for (const key of Object.keys(exploreState)) event.target.elements.namedItem(key).value = '';
  exploreLimit = 12;
  updateExploreResults();
  syncExploreUrl();
});

document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  main.focus({preventScroll: true});
  main.scrollIntoView({block: 'start'});
});
store.subscribe(refreshStore);
window.addEventListener('hashchange', () => renderRoute({focus: true}));
window.addEventListener('pagehide', cancelSpeech);
renderRoute();


