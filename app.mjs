import {rewriteLink} from "./lib/rewrite-link.mjs?v=20261227-r10";
import {renderBackpackersInterlude} from "./lib/backpackers-interlude.mjs?v=travel-revision-20261226";
import {vermeerReader,bindVermeerReader} from './lib/vermeer-reader.mjs?v=vermeer44-marge1-rt-release58-links1-english2-e58';
import {roadRoot, journeyIndexPath, arcPath, episodePath, oldPath, legacyRoute} from './lib/public-paths.mjs?v=vermeer44-marge1';
import {publicPages} from './data/public-pages.mjs?v=adachi-one-plate-v1-vermeer-light1-de11-comic20-rt-release58-links1';
import {roadImage} from './lib/image-origin.mjs?v=vermeer44-marge1-rt-release58-links1';
import {renderVillainFile, villainIds} from './lib/villains.mjs?v=vil-file-v1-spool-twoneedles1-white-sail-file1-mujiya1-cover-maker1-mediahosts1-marge1';
import {renKebin} from './data/ren-kebin.mjs?v=ren-kebin-all-969-v1-au291298-tw299306-uz307314-neva315322-uz-dialogue2-neva-dialogue2-oman323330-fr331short-es332short-oman-language1-neva-language-r2-uz-language-r2-tw-language-r2-okinawa-english-audio1';
import {filmHome, bindFilmHome, homeSectionId} from './lib/film-home.mjs?v=film-gate-v1-au291298-flags-tw-uz-ru-fr331short-mediahosts1-home-three-series1-mina-publication1-flags-unified1-vermeer-light1-de11-shadow24';
import {site, countries, episodes, phrases, dialogue, characters, authorParagraphs, filters, goals} from './data/content.mjs?v=vermeer-comics58-folio-pillar-v1-mina-message-us-handoff-mxpe-v2-africa-v2-lastread1-zf-proof1-ink-v3-au291298-tw299306-uz307314-neva315322-uz-bridge1-uz-dialogue2-neva-dialogue2-oman323330-fr331short-oman330art2-es332short-oman-language1-neva-language-r2-uz-language-r2-tw-language-r2-oman-practice1-okinawa-goldfish1-friends2-shirt3-okinawa-english-audio1-okinawa-kit1-yuki-intro1-walk2-siberia12-v1-yuki-cast-v1-winter2000-v1-okinawa-note1-corridor1-paris2013-01-peru2002-v1-pose2-clarity20261211-clarity2-20261211-budapest2003-v1-adachi-one-plate-v1-adachi-en-v2-adachi-english-dub-v1-vermeer-light1-de11-comic7-release13-rt-release58-links1-travel-revision-20261226';
import {createStore} from './lib/storage.mjs';
import {searchEpisodes, searchPhrases} from './lib/search.mjs';
import {worldRegions, worldAreaCount} from './data/world.mjs?v=three-ways-v1-geo1';
import {chapterFlags, episodeFlags, journeyMap, setJourneyRegion} from './lib/journey-map.mjs?v=shared-country-flags1-vermeer-light1-de11-sixflags-inline6';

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
const completeArcs = new Set(countries.filter(country => totalIn(country.id) > 0 && publishedIn(country.id) >= (country.plannedEpisodes || totalIn(country.id))).map(country => country.id));
const publishedCountries = countries.filter(country => publishedIn(country.id));
const publishedSummary = `全${publishedCountries.length}編・${publishedEpisodes.length}話公開中`;
const arcFilms = Object.freeze({'adachi-one-plate': {episodes:1,file:'adachi-one-plate-full.mp4',length:'2分24秒',audioLanguage:'en',fourActs:true}, 'budapest-kiraly-2003': {episodes:8,file:'budapest-kiraly-2003-full.mp4',length:'3分39秒'}, 'peru-goodbye-2002': {episodes: 8,file: 'peru-goodbye-2002-full.mp4',length: "3分38秒"}, 'paris-arc-2013': {episodes: 12, file: 'paris-arc-2013-full.mp4', length: "5分00秒"}, siberia: {episodes: 12, file: 'siberia-full.mp4', length: '5分29秒'}, sg: {episodes: 12, file: 'sg-full.mp4', length: '10分16秒'}, mg: {episodes: 12, file: 'mg-full.mp4', length: '4分59秒'}, th: {episodes: 12, file: 'th-full.mp4', length: '6分05秒'}, kh: {episodes: 12, file: 'kh-full.mp4', length: '7分00秒'}, in: {episodes: 14, file: 'in-full.mp4', length: '8分20秒'}, vn: {episodes: 12, file: 'vn-full.mp4', length: '6分26秒'}, np: {episodes: 12, file: 'np-full.mp4', length: '7分10秒'}, tr: {episodes: 12, file: 'tr-full.mp4', length: '7分48秒'}, ma: {episodes: 12, file: 'ma-full.mp4', length: '7分57秒'}, eg: {episodes: 12, file: 'eg-full.mp4', length: '7分39秒'}, mx: {episodes: 12, file: 'mx-full.mp4', length: '8分11秒'}, pe: {episodes: 12, file: 'pe-full.mp4', length: '8分36秒'}, bo: {episodes: 12, file: 'bo-full.mp4', length: '8分13秒'}, we: {episodes: 12, file: 'we-full.mp4', length: '8分21秒'}, ee: {episodes: 12, file: 'ee-full.mp4', length: '8分13秒'}, us: {episodes: 12, file: 'us-full.mp4', length: '7分54秒'}, sn: {episodes: 12, file: 'sn-full.mp4', length: '5分16秒'}, ke: {episodes: 12, file: 'ke-full.mp4', length: '7分08秒'}, zf: {episodes: 12, file: 'zf-full.mp4', length: '5分49秒'}, za: {episodes: 12, file: 'za-full.mp4', length: '4分52秒'}, br: {episodes: 12, file: 'br-full.mp4', length: '4分31秒'}, ar: {episodes: 12, file: 'ar-full.mp4', length: '5分09秒'}, cl: {episodes: 12, file: 'cl-full.mp4', length: '5分05秒'}, nz: {episodes: 12, file: 'nz-full.mp4', length: '4分40秒'}, au: {episodes: 8, file: 'au-full.mp4', length: '6分43秒'}, tw: {episodes: 8, file: 'tw-full.mp4', length: '3分59秒'}, uz: {episodes: 8, file: 'uz-full.mp4', length: '3分02秒'}, neva: {episodes: 8, file: 'neva-full.mp4', length: '2分22秒'}, oman: {episodes: 8, file: 'oman-full.mp4', length: '5分00秒'}, okinawa: {episodes: 12, file: 'okinawa-full.mp4', length: '8分05秒'}});
const knownEpisode = ep => ep?.status === 'published' && Object.hasOwn(publicPages.episodes, ep.id) && publicPages.episodes[ep.id] === ep.countryId;
const knownArc = id => publicPages.journeys.includes(id) && publishedIn(id) > 0;
const journeyTitle = c => c.seriesLabel || `${c.name}編「${c.title}」`;
const escReleaseChapter = c => ` <span>${escape(c.releaseChapter || c.name)}</span>`;
const chapterUrl = (id, status = '') => knownArc(id) && (!status || status === 'published') ? arcPath(id) 
  : oldPath('#/explore?country=' + encodeURIComponent(id) + (status ? '&status=' + status : ''));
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
let sequenceActive = false;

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
const routeFor = episode => knownEpisode(episode) ? episodePath(episode.countryId, episode.id)
  : oldPath(episode.status === 'published' ? `#/read/${encodeURIComponent(episode.id)}` : `#/plan/${encodeURIComponent(episode.id)}`);
const episodeLabel = episode => episode.oneShot ? "読み切り" : `第${episode.chapterNumber}話`;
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
    <div class="phrase-tools">${source?.audioAvailable === false || phrase.audioAvailable === false ? '' : `<button type="button" data-speak-phrase="${escape(phrase.id)}" aria-label="${escape(phrase.en)}を聞く">${icon('audio')}聞く</button>`}<button type="button" data-save-phrase="${escape(phrase.id)}" aria-pressed="${saved}" aria-label="${escape(phrase.en)}を${saved ? 'ことば帳から外す' : 'ことば帳に保存'}">${icon('bookmark')}<span data-save-label>${saved ? '保存済み' : '保存'}</span></button></div>
    ${withSource && source ? `<p class="phrase-source"><a href="${routeFor(source)}">${episodeLabel(source)}「${escape(source.title)}」で読む</a></p>` : ''}
  </article>`;
}

function renderHome() {
  document.title = 'Road Talk | Conversations on the Road';
  const chapters = publishedCountries
    .map(country => ({country, opening: publishedEpisodes.find(ep => ep.countryId === country.id), count:publishedIn(country.id)}))
    .sort((a, b) => a.country.chapter - b.country.chapter);
  main.innerHTML = filmHome({chapters, first:firstEpisode, latest:latestEpisode,
    latestCountry:countryFor(latestEpisode), artPreview:publishedEpisodes.find(episode => episode.id === 'we-08'),
    friendPreview:publishedEpisodes.find(episode => episode.id === 'okinawa-01'),
    route:routeFor, indexUrl:id=>chapterUrl(id,'published'), journeyMap, escape,
    publishedSummary, sample:dialogueById.get('ren-menu')});
  main.insertAdjacentHTML("afterbegin", '<div class="rewrite-home-link"><a href="/bpc-site/rewrite/">バックパッカーズシンドローム改稿版を読む</a></div>');
  bindFilmHome(main);
}

const episodeLines = id => dialogue.filter(line => line.episodeId === id);
function renderSequenceButton(episode, lines = episodeLines(episode.id)) {
  if (episode.audioAvailable === false || !lines.some(line => line.audioAvailable !== false)) return '';
  const lang = episode.localLanguage === 'ja' && episode.audioLanguage !== 'en' ? '日本語音声' : '英語音声';
  const label = (lines.some(line => line.audioAvailable === false) ? '収録済みの' : '') + lang + 'を一括再生';
  return `<button type="button" class="switch-button" data-play-episode data-rest-label="${label}" aria-pressed="false" aria-label="${label}"><span data-sequence-label>${label}</span></button>`;
}

function renderTranscript(episode) {
  const lines = episodeLines(episode.id);
  if (episode.studyExpressions?.length && !lines.length) return '';
  const onlyRecorded = lines.some(line => line.audioAvailable === false);
  if (['uz','neva','oman'].includes(episode.countryId) && !lines.length) return '<section class="transcript-section" id="conversation" aria-labelledby="transcript-title"><h2 id="transcript-title">台詞のない話</h2><p class="transcript-note">この話はコマと小道具の描写で進みます。</p></section>';
  return `<section class="transcript-section" id="conversation" aria-labelledby="transcript-title"><div class="transcript-header"><h2 id="transcript-title">${episode.audioAvailable === false ? '会話を読む' : '会話を読む・聞く'}</h2>${lines.length && episode.audioAvailable !== false ? renderSequenceButton(episode) : ''}<button type="button" class="switch-button" data-translation-toggle aria-pressed="${showTranslation}">和訳 ${showTranslation ? 'ON' : 'OFF'}</button></div><p class="transcript-note">${onlyRecorded ? '新しく加えた台詞は日英対訳で読めます。音声は収録済みの台詞だけ再生できます。' : episode.audioAvailable === false ? 'この編は漫画と日英対訳で読めます。和訳は各コマとこの会話原稿で切り替えられます。' : 'スピーカーを押すと、登場人物ごとの話し方で英語が聞けます。和訳は各コマとこの会話原稿で切り替えられます。'}</p><div class="transcript">${lines.map(line => `<div class="dialogue-line${/レン|Ren/i.test(line.speaker) ? ' is-ren' : ''}"><div class="dialogue-speaker">${escape(line.speaker)}</div><div class="dialogue-bubble"><p lang="en">${escape(line.en)}</p>${line.audioAvailable === false ? '' : `<button type="button" class="dialogue-sound" data-speak-line="${escape(line.id)}" aria-label="${escape(line.en)}を聞く">${icon('audio')}</button>`}<p class="dialogue-translation"${showTranslation ? '' : ' hidden'}>${escape(line.ja)}</p></div>${line.stage ? `<p class="dialogue-stage">${escape(line.stage)}</p>` : ''}</div>`).join('')}</div></section>`;
}

function renderPractice(episode) {
  const practice = episode.practice;
  if (!practice || !Array.isArray(practice.options) || !practice.options.length) return '';
  return `<section id="practice" class="side-section" aria-labelledby="practice-title"><span class="eyebrow">03 / YOUR TURN</span><h2 id="practice-title">今度は、あなたの番。</h2><p>${escape(practice.instruction || `${practice.speaker}の言葉に、何と答えますか。`)}</p><div class="practice-question"><span class="practice-speaker">${escape(practice.speaker)}</span><span lang="${episode.countryId === 'th' ? 'ja' : 'en'}">${escape(practice.prompt)}</span></div><div class="practice-options">${practice.options.map(option => `<button type="button" lang="en" data-answer="${escape(option.id)}">${escape(option.en)}</button>`).join('')}</div><p id="practice-feedback" class="practice-feedback" role="status" aria-live="polite"></p></section>`;
}

const artLabels = {
  'tw-05-4': `<svg aria-hidden="true" viewBox="0 0 1536 1024"><text font-size="56" font-family="serif" fill="#322619" x="410" y="638" transform="rotate(-9 410 638)">川側</text></svg>`,
  'tw-06-3': `<svg aria-hidden="true" viewBox="0 0 600 400"><g transform="rotate(4 479 208)"><rect x="450" y="164" width="57" height="73" rx="2" fill="#e9e9e1"></rect><rect x="455" y="173" width="28" height="2" fill="#65665d"></rect><text x="455" y="193" font-family="sans-serif" font-size="8" fill="#242723">先行掲載枠</text><rect x="456" y="203" width="40" height="16" fill="#fff" stroke="#858579"></rect></g></svg>`,
};
function panelArt(episode, panel, index) {
 const image = `<img src="${escape(roadImage(panel.src))}" alt="${escape(panel.alt)}"${panel.width ? ` width="${panel.width}" height="${panel.height}"` : ''}${index > 1 ? ' loading="lazy"' : ''}>`;
 const annotation = artLabels[`${episode.id}-${index+1}`];
 return annotation ? `<div class="locked-art-label">${image}${annotation}</div>` : image;
}

function panelScript(episode, panel, number, animateCaption = false) {
  const items = dialogue.filter(line => line.episodeId === episode.id && line.panel === number);
  const locationLabel = panel.locationLabel ? `<p class="transcript-note comic-location" data-comic-location>${escape(panel.locationLabel)}</p>` : '';
  const prop = panel.prop ? `<div class="comic-prop transcript-note" data-comic-prop><small>${escape(panel.prop.label)}</small><p lang="${escape(panel.prop.lang)}">${escape(panel.prop.text)}</p></div>` : '';
  const translatedBeat = episode.narrationInPanels && panel.captionEn && panel.caption;
  const caption = panel.caption ? (translatedBeat
    ? `<p class="transcript-note dialogue-translation" lang="ja"${showTranslation?'':' hidden'}>${escape(panel.caption)}</p>`
    : `<p class="transcript-note"${animateCaption ? ' data-typewritten-caption' : ''}>${escape(panel.caption)}</p>`) : '';
  const captionEn = panel.captionEn ? `<p lang="en" class="transcript-note"${translatedBeat && animateCaption ? ' data-typewritten-caption' : ''}>${escape(panel.captionEn)}</p>` : '';
  const narrated = panel.narrationAudio ? `<div><small>英語ナレーション</small><br><audio controls preload="none" aria-label="英語ナレーション" style="max-width:100%" src="${escape(panel.narrationAudio)}"></audio></div>` : '';
  return `<figcaption class="transcript">${locationLabel}${translatedBeat?captionEn+caption:caption+captionEn}${episode.narrationInPanels?'':narrated}${prop}${items.map(line => `<div class="dialogue-line${line.speaker === 'レン' ? ' is-ren' : ''}"><div class="dialogue-speaker">${escape(line.speaker)}</div><div class="dialogue-bubble"><p lang="en">${escape(line.en)}</p>${line.audioAvailable === false ? '' : `<button type="button" class="dialogue-sound" data-speak-line="${escape(line.id)}" aria-label="${escape(line.en)}を聞く">${icon('audio')}</button>`}<p class="dialogue-translation"${showTranslation ? '' : ' hidden'}>${escape(line.ja)}</p></div>${line.stage ? `<p class="dialogue-stage">${escape(line.stage)}</p>` : ''}</div>`).join('')}</figcaption>`;
}

function renderJapaneseShort(episode) {
  const country=countryFor(episode), lines=episodeLines(episode.id);
  const english=Boolean(episode.titleEn), jpAttr=showTranslation ? '' : ' hidden';
  const groups=[]; let group;
  episode.panels.forEach((panel,i)=>{
    if(panel.actTitle) groups.push(group={title:panel.actTitle,titleEn:panel.actTitleEn,items:[]});
    group.items.push([panel,i]);
  });
  const dialogueLine=line=>`<div class="dialogue-line${line.speaker === 'レン' ? ' is-ren' : ''}"><div class="dialogue-speaker">${escape(line.speaker)}</div><div class="dialogue-bubble">${english?`<p lang="en">${escape(line.en)}</p><p class="dialogue-translation" lang="ja"${jpAttr}>${escape(line.ja)}</p>`:`<p lang="ja">${escape(line.ja)}</p>`}${line.audioAvailable === false ? '' : `<button type="button" class="dialogue-sound" data-speak-line="${escape(line.id)}" aria-label="${escape('英語音声：'+line.speaker+'：'+line.en)}">${icon('audio')}</button>`}</div></div>`;
  const figure=(panel,i)=>{
    const rows=lines.filter(l=>l.panel===i+1);
    const caption=panel.captionEn ? `<p class="transcript-note" lang="en" data-typewritten-caption>${escape(panel.captionEn)}</p><audio controls preload="none" style="max-width:100%" aria-label="英語の地の文" src="/bpc-site/assets/voice-adachi-one-plate-en/caption.mp3"></audio><p class="transcript-note dialogue-translation" lang="ja"${jpAttr}>${escape(panel.caption)}</p>` : panel.caption ? `<p class="transcript-note" lang="ja" data-typewritten-caption>${escape(panel.caption)}</p>` : '';
    return `<figure class="comic-panel" data-panel-layout="wide">${panelArt(episode,panel,i)}${rows.length||caption?`<figcaption class="transcript">${caption}${rows.map(dialogueLine).join('')}</figcaption>`:''}</figure>`;
  };
  const film=arcFilms[country.id];
  main.innerHTML=`<div class="wrap" lang="ja"><header class="reader-heading">${breadcrumb([{label:'旅の目次',href:journeyIndexPath()},{label:'番外編・読み切り'}])}<div class="reader-topline"><span class="badge">番外編・読み切り</span><span class="journey-flag-label">${chapterFlags(country.id)}<span>${escape(country.name)}</span></span></div><h1>${titleMarkup(episode.title)}</h1>${english?`<p class="reader-description" lang="en"><strong>${escape(episode.titleEn)}</strong></p><p class="reader-description" lang="en">${escape(episode.summaryEn)}</p>`:''}<p class="reader-description">${escape(episode.summary)}</p><p class="transcript-note">${escape(episode.fictionNote)}</p>${english?`<p class="transcript-note" lang="en">${escape(episode.fictionNoteEn)}</p>`:''}<div class="reader-jumps"><button type="button" data-jump="comic">漫画を読む</button><button type="button" class="switch-button" data-road-share>この話を共有</button>${film?`<a class="text-link" href="https://djnaoyaman.github.io/bpc-media/watch/adachi-one-plate.html">全四幕を動画で見る</a>`:''}</div></header>
  <section id="comic" aria-labelledby="comic-title"><h2 id="comic-title" class="section-label"><span>01</span> 漫画を読む</h2><div class="comic-controls">${renderSequenceButton(episode)}${english?`<button type="button" class="switch-button" data-translation-toggle aria-pressed="${showTranslation}">和訳 ${showTranslation ? 'ON' : 'OFF'}</button>`:''}<button type="button" class="switch-button" data-caption-reveal>地の文を全文表示</button></div>${english?'<p class="transcript-note">英語音声で台詞を聞けます。和訳は切り替えられます。</p>':''}
  ${groups.map(({title,titleEn,items},i)=>`<section class="short-act" aria-labelledby="adachi-act-${i+1}"><h3 id="adachi-act-${i+1}" class="section-label">${escape(title)}${titleEn?`<br><span lang="en">${escape(titleEn)}</span>`:''}</h3><div class="comic-panels comic-scripted comic-portraits comic-noir">${items.map(([p,j])=>figure(p,j)).join('')}</div></section>`).join('')}
  ${english?`<p class="comic-afterword" lang="en">${escape(episode.endCardEn)}</p><audio controls preload="none" style="max-width:100%" aria-label="結びの英語音声" src="/bpc-site/assets/voice-adachi-one-plate-en/end.mp3"></audio>`:''}<p class="comic-afterword${english?' dialogue-translation':''}" lang="ja"${english?jpAttr:''}>${escape(episode.endCard)}</p></section>
  <nav class="reading-next" aria-label="読み終えたら"><a class="text-link" href="${journeyIndexPath()}">旅の目次へ</a><button type="button" class="button button-gold read-button" data-read-episode="${escape(episode.id)}" aria-pressed="false">この話を読み終えた</button></nav></div>`;
}

function renderReader(id) {
  const episode = episodeById.get(id);
  if (!episode) return renderNotFound();
  if (episode.status !== 'published') return renderPlan(id);
  currentEpisode = episode;
  if (episode.artJourney) {
    const country=countryFor(episode), list=publishedEpisodes.filter(e=>e.countryId===episode.countryId), idx=list.findIndex(e=>e.id===id);
    document.title=`${episodeLabel(episode)} ${episode.title} | Road Talk`;
    main.innerHTML=vermeerReader(episode,country,episodeLines(id),{next:list[idx+1],prev:list[idx-1],interactive:true});
    bindVermeerReader(main);
    return;
  }
  if (episode.localLanguage === "ja") return renderJapaneseShort(episode);
  const withoutDialogue = ["uz","neva","oman"].includes(episode.countryId) && !dialogue.some(line => line.episodeId === id);
  const hasCaptions = episode.panels.some(panel => Boolean(panel.caption));
  const originalNarration = episode.narrationInPanels && episode.panels.find(panel => panel.narrationAudio);
  const originalNarrationPlayer = originalNarration
    ? `<details class="transcript-note"><summary>この話の英語ナレーションを聞く（初回公開版）</summary><audio controls preload="none" aria-label="この話の英語ナレーション" style="max-width:100%" src="${escape(originalNarration.narrationAudio)}"></audio>${originalNarration.narrationRecordingText?`<p lang="en">${escape(originalNarration.narrationRecordingText)}</p>`:''}</details>` : '';
  const country = countryFor(episode);
  document.title = `${episodeLabel(episode)} ${episode.title} | Road Talk`;
  const episodePhrases = episode.phraseIds.map(phraseId => phraseById.get(phraseId)).filter(Boolean);
  const nextEpisode = episodes.find(item => item.number === episode.number + 1 && (item.countryId === episode.countryId || (item.status === 'published' && item.countryId !== 'okinawa' && episode.countryId !== 'okinawa')));
  const nextAfterComic = nextEpisode?.status === 'published'
    ? `<nav class="reading-next comic-next" aria-label="漫画を読み終えたら"><a class="button" href="${routeFor(nextEpisode)}">${chapterFlags(nextEpisode.countryId)}<span>${nextEpisode.oneShot ? escape(countryFor(nextEpisode).name) + '編・読み切りへ' : '次の話へ'} <span aria-hidden="true">／</span> ${escape(nextEpisode.title)}</span>${icon('chevron')}</a></nav>`
    : '';
  main.innerHTML = `<div class="wrap"><header class="reader-heading">${breadcrumb([{label: country.name + '編', href: '#/explore?country=' + country.id}, {label: episodeLabel(episode)}])}<div class="reader-topline"><span class="badge">${episodeLabel(episode)}</span><span class="journey-flag-label">${chapterFlags(country.id)}<span>CHAPTER ${pad(country.chapter)} / ${escape(country.name)}${country.chapter > 1 ? ' ・ 通算' + episode.number + '話' : ''}</span></span></div><h1>${titleMarkup(episode.title)}</h1><p class="reader-description">${escape(episode.summary)}</p>${rewriteLink(episode)}<div class="reader-meta"><div class="reader-tags"><span class="pill">${escape(episode.place)}</span><span class="pill">${episodePhrases.length}フレーズ</span><span class="pill">${escape(categoryLabels[episode.category])}</span></div><div class="reader-jumps"><button type="button" data-jump="comic">漫画</button><button type="button" class="switch-button" data-road-share>この話を共有</button>${withoutDialogue ? '' : '<button type="button" data-jump="conversation">会話原稿</button><button type="button" data-jump="episode-phrases">フレーズ</button>'}${episode.practice ? '<button type="button" data-jump="practice">練習</button>' : ''}</div></div></header>
    <div class="reader-grid"><div class="reading-main"><section id="comic" aria-labelledby="comic-title"><h2 id="comic-title" class="section-label"><span>01</span> STORY / 漫画を読む</h2>${withoutDialogue ? '' : `<div class="comic-controls">${episode.audioAvailable === false ? '' : renderSequenceButton(episode)}<button type="button" class="switch-button" data-translation-toggle aria-pressed="${showTranslation}">和訳 ${showTranslation ? 'ON' : 'OFF'}</button></div>`}${hasCaptions ? '<div class="comic-controls" role="group" aria-label="地の文の表示"><button type="button" class="switch-button" data-caption-replay>地の文をもう一度</button><button type="button" class="switch-button" data-caption-reveal>全文を表示</button></div>' : ''}<div class="comic-panels comic-scripted${episode.scriptedComic ? ' comic-portraits comic-noir' : ''}">${episode.panels.map((panel, index) => `<figure class="comic-panel"${panel.layout ? ` data-panel-layout="${escape(panel.layout)}"` : ''}>${panelArt(episode, panel, index)}${(panel.locationLabel || panel.caption || panel.prop || dialogue.some(line => line.episodeId === episode.id && line.panel === index + 1)) ? panelScript(episode, panel, index + 1, hasCaptions) : ''}</figure>`).join('')}</div>${originalNarrationPlayer}${episode.fictionNote ? `<p class="transcript-note">${escape(episode.fictionNote)}</p>` : ''}${episode.source ? `<p class="transcript-note episode-source">参考：<a href="${escape(episode.source.url)}">${escape(episode.source.label)}</a></p>` : ''}${episode.afterword ? `<p class="comic-afterword">${escape(episode.afterword)}</p>` : ''}${renderBackpackersInterlude(episode, {showTranslation})}${episode.arcEnd ? `<div class="arc-end"><span class="eyebrow" lang="en">END OF THE ${({sg:'SINGAPORE',th:'THAILAND',kh:'CAMBODIA',np:'NEPAL',tr:'TURKEY',ma:'MOROCCO',eg:'EGYPT',mx:'MEXICO',pe:'PERU',bo:'BOLIVIA',we:'WESTERN EUROPE',ee:'EASTERN EUROPE',us:'UNITED STATES',sn:'SENEGAL',ke:'KENYA',zf:'ZAMBIA–ZIMBABWE',za:'SOUTH AFRICA',mg:'MADAGASCAR',br:'BRAZIL',ar:'ARGENTINA',cl:'CHILE',nz:'NEW ZEALAND',oman:'OMAN',okinawa:'OKINAWA'})[country.id] || escape(country.name)} ARC</span><p>${escape(country.name)}編・完</p><a class="text-link" href="#/read/${escape(country.id)}-01">第1話から読み返す</a></div>` : ''}${nextAfterComic}</section>${renderTranscript(episode)}</div>
    <aside class="reading-sidebar" aria-label="この話の英会話"><section class="phrase-section" id="episode-phrases" aria-labelledby="phrases-title"><h2 id="phrases-title" class="section-label"><span>02</span> ${withoutDialogue ? 'この話は台詞なし' : episode.studyExpressions?.length ? '場面をもとにした旅の英語' : `今日の${episodePhrases.length}フレーズ`}</h2><div class="phrase-stack">${episodePhrases.map((phrase, index) => phraseCard(phrase, index)).join('')}</div><p class="sound-help">${withoutDialogue ? '絵と小道具を見ながら、次の話に進めます。' : episode.audioAvailable === false ? '保存したフレーズは、このブラウザのことば帳で開けます。' : '音声は、登場人物に合わせた合成音声です。英語の台詞ごとに聞けます。保存したフレーズは、このブラウザのことば帳で開けます。'}</p></section>
    ${renderPractice(episode)}
    <section class="side-section" aria-labelledby="record-title"><span class="eyebrow">04 / TRAVEL JOURNAL</span><h2 id="record-title">旅の記録</h2><p class="record-count" data-episode-saved-count="${escape(episode.id)}"></p><button type="button" class="button button-gold read-button" data-read-episode="${escape(episode.id)}" aria-pressed="false">この話を読み終えた</button><p class="sound-help">読了はこの端末に記録します。何度でも読み返せます。</p></section></aside></div>
    <nav class="reading-next" aria-label="前後の話"><a href="#/explore?country=${encodeURIComponent(country.id)}" class="text-link">${escape(country.name)}編の目次</a>${nextEpisode ? `<div class="next-preview"><small>${nextEpisode.status === 'published' ? '次の話' : '次回の制作予定'}</small><p><a href="${routeFor(nextEpisode)}">${escape(nextEpisode.title)}</a></p></div>` : ''}</nav>
  </div>`;
}

function renderEpisodeCard(episode) {
  const country = countryFor(episode);
  const peopleLabels = episode.personIds.slice(0, 1).map(id => labelFor(filters.people, id));
  return `<a class="episode-card" href="${routeFor(episode)}"><div class="episode-card-top"><span class="episode-position journey-flag-label">${episodeFlags(episode,country?.id)}${escape(country?.name)} / ${episodeLabel(episode)}</span>${statusBadge(episode.status)}</div><h3>${escape(episode.title)}</h3><p>${escape(episode.travelerMoment || episode.summary)}</p><div class="episode-place">${icon('pin')}<span>${escape(episode.place)}</span></div><div class="episode-tags"><span class="pill">${escape(categoryLabels[episode.category])}</span>${peopleLabels.map(label => `<span class="pill">${escape(label)}</span>`).join('')}</div><span class="episode-cta">${episode.status === 'published' ? '漫画と会話を読む' : 'この話の計画を見る'}</span></a>`;
}

function updateArcFilm(country) {
  const slot = document.getElementById('chapter-film');
  const id = country?.id;
  const film = Object.hasOwn(arcFilms, id) && completeArcs.has(id) && publishedIn(id) === arcFilms[id].episodes
    && exploreState.status !== 'planned' ? arcFilms[id] : null;
  if (slot.dataset.arcId === (film ? id : '')) return;
  slot.querySelector('video')?.pause();
  slot.dataset.arcId = film ? id : '';
  slot.hidden = !film;
  if (!film) { slot.replaceChildren(); return; }
  const url = new URL(`../bpc-media/arc-films/${film.file}`, import.meta.url).href + (id === "tw" ? "?v=tw-language-r2" : id === "oman" ? "?v=oman-language1" : id === "uz" ? "?v=uz-language-r2" : id === "neva" ? "?v=neva-language-r2" : id === "okinawa" ? "?v=okinawa-yuki-intro1" : id === "siberia" ? "?v=2026-winter-corridor1" : id === "adachi-one-plate" ? "?v=adachi-english-dub-v1" : "");
  const label = `${country.name}編「${country.title}」の全話動画`;
  const releasedBeforeEdit = ['tw', 'uz', 'neva', 'oman'].includes(id);
  slot.innerHTML = `<details class="vn-episode-film arc-film" data-arc-film-url="${escape(url)}" data-arc-film-label="${escape(label)}"${film.fourActs ? ' data-arc-film-bilingual' : ''}><summary>この編を最初から見る<span class="vn-episode-film-meta">${film.fourActs ? "全四幕・日英字幕" : "全"+film.episodes+"話・日英字幕"}</span></summary><div class="vn-episode-film-body"><button type="button" class="button button-outline" data-play-arc-film>動画を再生する</button><p>${escape(film.length)}。漫画のコマを順に、英語音声と日英字幕で見られます。</p>${releasedBeforeEdit ? '<p class="transcript-note">通し動画は改稿前の版です。追加した台詞と地の文は、漫画の各話で読めます。</p>' : ''}<p role="status" data-arc-film-status hidden></p><div data-arc-film-video></div></div></details>`;
}

async function playArcFilm(button) {
  const details = button.closest('[data-arc-film-url]');
  if (!details?.open || button.dataset.arcFilmStarting) return;
  const slot = details.querySelector('[data-arc-film-video]');
  const status = details.querySelector('[data-arc-film-status]');
  const showFailure = (video, message) => {
    if (slot.querySelector('video') !== video || !details.isConnected) return;
    button.hidden = false;
    button.textContent = 'もう一度再生する';
    status.hidden = false;
    status.textContent = message;
    if (details.open && document.activeElement === video) {
      button.focus({preventScroll: true});
    }
  };
  let video = slot.querySelector('video');
  if (!video || video.error) {
    video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'none';
    video.width = 960;
    video.height = 540;
    video.tabIndex = 0;
    video.dataset.arcFilmPlayer = '';
    video.setAttribute('aria-label', details.dataset.arcFilmLabel);
    const player = video;
    player.addEventListener('error', () => {
      const message = player.dataset.arcFilmStarted
        ? '再生が途中で止まりました。通信状況を確認して、もう一度お試しください。'
        : '再生を始められませんでした。通信状況を確認して、もう一度お試しください。';
      showFailure(player, message);
    });
    if (details.hasAttribute('data-arc-film-bilingual')) {
      video.crossOrigin = 'anonymous';
      for (const [lang, label] of [['en','English'], ['ja','日本語']]) {
        const caption = document.createElement('track');
        caption.kind = 'subtitles';
        caption.srclang = lang;
        caption.label = label;
        caption.src = new URL('adachi-one-plate-'+lang+'.vtt?v=adachi-english-dub-v1',details.dataset.arcFilmUrl).href;
        caption.default = lang === 'en';
        video.append(caption);
      }
    }
    video.src = details.dataset.arcFilmUrl;
    slot.replaceChildren(video);
  }
  status.hidden = true;
  button.dataset.arcFilmStarting = 'true';
  try {
    await video.play();
    if (!details.open || !video.isConnected) { video.pause(); return; }
    if (video.error) return;
    video.dataset.arcFilmStarted = 'true';
    video.focus({preventScroll: true});
    button.hidden = true;
  } catch (error) {
    if (!details.open || !video.isConnected || error?.name === 'AbortError' || !status.hidden) return;
    showFailure(video, '再生を始められませんでした。もう一度お試しください。');
  } finally {
    delete button.dataset.arcFilmStarting;
  }
}

function updateExploreResults() {
  const results = searchEpisodes(episodes, countries, goals, exploreState);
  const shown = results.slice(0, exploreLimit);
  const publishedCount = results.filter(item => item.status === 'published').length;
  document.getElementById('episode-results-title').textContent = `${results.length}話が見つかりました`;
  const planned = countryById.get(exploreState.countryId)?.plannedEpisodes;
  document.getElementById('episode-results-count').textContent = planned ? `公開中の漫画 ${publishedCount}話（連載全${planned}話予定）` : `公開 ${publishedCount}話 / 制作予定 ${results.length - publishedCount}話`;
  document.getElementById('episode-results').innerHTML = shown.length ? shown.map(renderEpisodeCard).join('') : `<div class="empty-state"><div>${icon('search')}</div><h3>少し条件を変えてみましょう。</h3><p>キーワードを短くするか、相手や場面の選択を外すと、ほかの旅が見つかります。</p></div>`;
  const more = document.getElementById('load-more-episodes');
  more.hidden = results.length <= exploreLimit;
  more.textContent = `次の${Math.min(12, results.length - exploreLimit)}話を表示`;
  const country = countryById.get(exploreState.countryId);
  const summary = document.getElementById('chapter-summary');
  summary.hidden = !country;
  summary.innerHTML = country ? `<span class="eyebrow">${country.plannedEpisodes?chapterFlags(country.id)+escReleaseChapter(country):"CHAPTER "+pad(country.chapter)+" / "+escape(country.name)}</span><h2>${escape(country.title)}</h2><p>${escape(country.mood)}</p><p class="chapter-places">${country.plannedEpisodes ? publishedIn(country.id) + '／' + country.plannedEpisodes + '話公開中' : country.oneShot ? '読み切り・完結' : completeArcs.has(country.id) ? '全' + totalIn(country.id) + '話完結' : publishedIn(country.id) ? publishedIn(country.id) + '話公開中' : '制作予定'}</p><p class="chapter-places">${country.places.map(escape).join(' / ')}</p>` : '';
  updateArcFilm(country);
}

// Editorial selection; use canonical reader routes and never list an unpublished episode.
const artJourneyGroups = [
  {id: 'west', label: '絵を追う', title: '西ヨーロッパの絵画の旅', description: 'ロンドンからリスボンへ。同じ主題をたどると、街が変わるたび構図も変わる。西欧編から、作品に出会う3話を選びました。', arc: 'we', entries: [
    ['we-01', 4, 'ロンドン｜ナショナル・ギャラリー', '天使が現れる通りに目が止まる。レンが追いかけるのは、絵の背景にあった小さな街。'],
    ['we-03', 2, 'シャルトル｜大聖堂', '同じ場面を今度はステンドグラスで見上げる。青い光の先で、レンは案内文を書き直すマルゴに出会う。'],
    ['we-08', 2, 'マドリード｜プラド美術館', '同じ主題でも、庭と柱廊の置き方で目の行き先が変わる。レンは二つの構図を見比べる。'],
  ]},
  {id: 'encounters', label: 'つくる人と出会う', title: '列車の図版、パリの版画', description: '車内で開かれた図版と、アトリエで乾くのを待つ紙。別々の旅で、美術との距離がふっと縮まった二つの話。', entries: [
    ['siberia-10', 4, 'シベリア鉄道｜アリスの図版', '向かいの席でアリスが図版を広げる。ロトチェンコの斜めの線は、後年のレンの制作にも残る。'],
    ['paris-arc-2013-03', 3, 'パリ凱旋門賞編｜龍司さんのアトリエ', 'パリに着いたレンと洋一が、龍司さんのアトリエを訪ねる。机の上にはまだ乾いていない版画。'],
  ]},
];

function renderArtJourney() {
  document.title = '美術を見る旅：既刊5話の特集 | Road Talk';
  const groups = artJourneyGroups.map(group => {
    const cards = group.entries.map(([id, panel, location, description]) => {
      const episode = episodeById.get(id);
      const illustration = episode?.panels?.[panel - 1];
      if (episode?.status !== 'published' || !illustration) return '';
      return `<a class="art-journey-card" href="${routeFor(episode)}">
        <img src="${escape(roadImage(illustration.src))}" alt="${escape(illustration.alt)}" width="${illustration.width || 1140}" height="${illustration.height || 760}" loading="lazy" decoding="async">
        <div class="art-journey-copy"><p class="eyebrow">${escape(location)}</p><h3>${escape(episode.title)}</h3><p>${escape(description)}</p><span class="episode-cta">${escape(episodeLabel(episode))}を読む</span></div>
      </a>`;
    }).filter(Boolean);
    if (!cards.length) return '';
    const arcLink = group.arc && publishedIn(group.arc) ? `<a class="text-link" href="${chapterUrl(group.arc, 'published')}">西欧編を全話見る</a>` : '';
    return `<section class="art-journey-group" aria-labelledby="art-journey-${group.id}"><header><span class="eyebrow">${escape(group.label)}</span><h2 id="art-journey-${group.id}">${escape(group.title)}</h2><p>${escape(group.description)}</p>${arcLink}</header><div class="art-journey-grid">${cards.join('')}</div></section>`;
  }).join('');
  main.innerHTML = `<div class="wrap art-journey">${breadcrumb([{label: '場面を探す', href: '#/explore'}, {label: '美術を見る旅'}])}<header class="page-intro"><span class="eyebrow" lang="en">CROSS-SERIES COLLECTION</span><h1>美術を見る旅</h1><p>西欧・シベリア・パリの既刊から、美術に出会う5話を集めた特集です。「美術探究の旅編」の本編とは別に、各作品の元のページで読めます。</p><p><a class="text-link" href="#/?section=art">美術探究の旅編の紹介へ</a></p><p>制作ノート：<a class="text-link" href="/bpc-site/notes/batman-mask/">バットマンは、マスクを取るだろうか</a></p></header>${groups || '<p>現在、この特集で紹介できる公開話はありません。</p>'}</div>`;
}

function renderJourneyDirectory() {
  document.title = '公開中の旅の目次 | Road Talk';
  const entries = publishedCountries.map(c =>
    `<li><a href="${escape(chapterUrl(c.id, 'published'))}"><strong class="journey-flag-label">${chapterFlags(c.id)}<span>${escape([c.name, c.title].filter(Boolean).join(' / '))}</span></strong></a> <span>${publishedIn(c.id)}話</span><p>${escape(c.mood || c.quest || '')}</p></li>`);
  main.innerHTML = `<div class="wrap static-road-main"><header class="page-intro"><span class="eyebrow" lang="en">JOURNEY INDEX</span><h1>公開中の旅の目次</h1><p>${publishedSummary}。国や旅を選ぶと、各話に進めます。</p><p><a class="text-link" href="${oldPath('#/explore')}">場面やキーワードから探す</a></p></header><ol>${entries.join('')}</ol></div>`;
}

function renderExplore(params) {
  document.title = knownArc(params.get('country')) ? `${journeyTitle(countryById.get(params.get('country')))} | Road Talk` : '旅の場面を探す | Road Talk';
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
  main.innerHTML = `<div class="wrap"><header class="page-intro"><span class="eyebrow">FIND YOUR CONVERSATION</span><h1>どこで、誰と、話そう。</h1><p>旅の順番に読み進めても、今使いたい会話から入っても。国、相手、場面を選んで、あなたの旅に必要なひと言を探せます。</p><p class="route-scope"><span>公開中の漫画と、今後の舞台・エピソードの候補を掲載しています。</span><a class="text-link" href="#/world">世界の旅の舞台を見る</a><a class="text-link" href="#/art">美術を見る旅（既刊特集）</a></p></header><div class="explore-layout"><aside class="filters-panel" aria-labelledby="filter-title"><h2 id="filter-title">場面を絞り込む</h2><form id="explore-filters" role="search"><div class="filters-grid"><label class="filter-field filter-field-search"><span>キーワード</span><input name="query" type="search" value="${escape(exploreState.query)}" placeholder="カフェ、延泊、気になる相手…" autocomplete="off"></label><label class="filter-field"><span>旅する国</span><select name="countryId">${options(countries, exploreState.countryId, 'すべての国')}</select></label><label class="filter-field"><span>話す相手</span><select name="personId">${options(filters.people, exploreState.personId, 'すべての相手')}</select></label><label class="filter-field"><span>会話の場面</span><select name="situationId">${options(filters.situations, exploreState.situationId, 'すべての場面')}</select></label><label class="filter-field"><span>会話の目的</span><select name="category">${options(Object.entries(categoryLabels).map(([id,label]) => ({id,label})), exploreState.category, 'すべての目的')}</select></label><label class="filter-field"><span>公開状況</span><select name="status">${options([{id: 'published', label: '公開中の漫画'}, {id: 'planned', label: '制作予定の話'}], exploreState.status, '公開中と制作予定')}</select></label></div><div class="filters-foot"><button class="filters-reset" type="reset">条件をクリア</button><p class="filter-description">公開中の漫画は、現在${publishedEpisodes.length}話です。</p></div></form></aside><section aria-labelledby="episode-results-title"><div class="chapter-summary" id="chapter-summary" hidden></div><div class="road-arc-share" id="road-arc-share" hidden><button type="button" class="switch-button" data-road-share>この旅を共有</button></div><div id="chapter-film" data-arc-id="" hidden></div><div class="results-heading"><h2 id="episode-results-title" aria-live="polite"></h2><p id="episode-results-count"></p></div><div id="episode-results" class="episode-list"></div><button type="button" id="load-more-episodes" class="button button-outline load-more">もっと見る</button></section></div></div>`;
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
  ren: ['https://djnaoyaman.github.io/bpc-images/noir/01/assets/p08.jpg', 246, 126, 1, 119],
  rina: ['https://djnaoyaman.github.io/bpc-images/assets/noir-finale/sg12-06.jpg', 164, 12, 2, 142],
  ines: ['https://djnaoyaman.github.io/bpc-images/assets/cast/first-look.webp', 440, 0, 12, 142, true],
  haru: ['https://djnaoyaman.github.io/bpc-images/assets/cast/first-look.webp', 440, 147, 20, 142, true],
  ritsu: ['https://djnaoyaman.github.io/bpc-images/assets/noir-turkey/tr-03-panel-02.jpg', 1000, 123, 3, 750],
  nok: ['https://djnaoyaman.github.io/bpc-images/assets/noir-thailand/th-06-04.webp', 246, 35, 0, 163],
  rat: ['https://djnaoyaman.github.io/bpc-images/assets/noir-thailand/th-05-03.webp', 164, 53, 0, 108],
  mai: ['https://djnaoyaman.github.io/bpc-images/assets/noir-thailand/th-09-02.webp', 246, 123, 28, 122],
  pat: ['https://djnaoyaman.github.io/bpc-images/assets/noir-thailand/th-08-04.webp', 246, 126, 20, 120],
  wake: ['https://djnaoyaman.github.io/bpc-images/assets/noir-thailand/th-02-04-wake-v1.webp', 246, 132, 1, 112],
  farid: ['https://djnaoyaman.github.io/bpc-images/assets/noir-finale/sg12-03.jpg', 164, 12, 3, 140],
  maya: ['https://djnaoyaman.github.io/bpc-images/noir/01/assets/p05.jpg', 164, 43, 4, 119],
  yuki: ['https://djnaoyaman.github.io/bpc-images/assets/noir-okinawa/okinawa-07-04-casual-friends-v1.webp', 1320, 655, 278, 362]
};

function renderCharacterCard(character, index) {
  const [src, sourceW, x, y, cropW, firstLook] = castPortraits[character.id] ?? [];
  const framing = src ? `--cast-w:${100 * sourceW / cropW}%;--cast-x:${-100 * x / cropW}%;--cast-y:${-120 * y / cropW}%` : '';
  const profileIndex = String(index + 1).padStart(2, '0');
  return `<article class="character-card"><div class="cast-portrait" style="${framing}">${src ? `<img src="${escape(roadImage(src))}" alt="${escape(character.name)}の肖像" loading="lazy" decoding="async">` : ''}<span class="cast-index" aria-hidden="true">${profileIndex}</span></div><div class="cast-copy">${firstLook ? '<span class="cast-first-look">先行ビジュアル</span>' : ''}<h3>${escape(character.name)}</h3><p class="character-role">${escape(character.role)}</p><p>${escape(character.description)}</p>${character.id === 'yuki' && episodeById.get('okinawa-01')?.status === 'published' ? `<a class="text-link" href="${routeFor(episodeById.get('okinawa-01'))}">登場回：沖縄編 第1話</a>` : ''}${character.id === 'ritsu' && episodeById.get('tr-03')?.status === 'published' ? `<a class="text-link" href="${routeFor(episodeById.get('tr-03'))}">登場回：トルコ編 第3話</a>` : ''}</div></article>`;
}

function renderAbout() {
  document.title = 'この旅について — 作者 MINA の思い | Road Talk';
  main.innerHTML = `<div class="wrap"><header class="page-intro"><span class="eyebrow">A NOTE FROM MINA</span><h1>どうぞ、あなたの旅のために。</h1><p><span lang="en">Road Talk</span> / 正式英題：<span lang="en">Conversations on the Road</span></p></header><section class="about-opening" aria-labelledby="about-author-title"><h2 id="about-author-title">言葉がなくても<br>旅はできる。<br>言葉があると、<br>もっといい。</h2><div class="author-prose">${authorParagraphs.map(paragraph => `<p>${escape(paragraph)}</p>`).join('')}<div class="author-signature"><a class="mina-site-link" href="https://djnaoyaman.github.io/"><img src="https://djnaoyaman.github.io/bpc-images/assets/mina-logo.svg" alt="" width="64" height="64"><span><strong>MINA</strong><small>MINAの公式サイトを見る <span aria-hidden="true">↗</span></small></span></a></div></div></section><section class="about-series" aria-labelledby="about-production-note"><span class="eyebrow">制作ノート</span><h2 id="about-production-note"><a class="text-link" href="/bpc-site/notes/batman-mask/">バットマンは、マスクを取るだろうか</a></h2><p>迷子に出会ったヒーローのふるまいから、同じ場面を描く作家たちの「見方」の違いをたどります。</p></section><section class="about-series" aria-labelledby="series-title"><span class="eyebrow">THE STORY</span><h2 id="series-title">${escape(site.seriesName)}</h2><p>日本の修理工房で働く渡瀬レンが、バックパックを背負って世界へ。昼は、旅の会話に戸惑う一人の旅行者。夜は、出会った人のために動くオリジナルヒーロー「夜渡り」。各国の敵と向き合いながら、人を頼ること、思いを伝えることを覚えていきます。</p><p>作者の旅への思いをもとにした、架空の冒険物語です。仲間にも、惹かれる相手にも、ライバルにも、それぞれの旅と生き方があります。</p><h3 id="cast-heading" class="cast-heading"><span lang="en">CAST FILE</span> 登場人物</h3><div class="characters">${characters.filter(character => !villainIds.has(character.id)).map(renderCharacterCard).join('')}</div></section>${renderVillainFile()}<section class="about-rules" aria-label="Road Talkの読み方"><div class="about-rule"><span class="eyebrow">01 / READ</span><strong>1話、3〜10フレーズ。</strong><p>会話の相手と場面ごとに、旅の中で使う言葉を覚えます。標準は1話6フレーズです。</p></div><div class="about-rule"><span class="eyebrow">02 / CONNECT</span><strong>用事も、人との関係も。</strong><p>宿や交通のやり取りから、気になる人を誘う言葉、別れの言葉まで。120の会話目標を計画しています。</p></div><div class="about-rule"><span class="eyebrow">03 / RETURN</span><strong>また戻りたくなる旅へ。</strong><p>${publishedSummary}です。その先は世界の街へ。名所の先にある、日常と出会いを描きます。</p></div></section><div class="button-row"><a class="button button-gold" href="${routeFor(firstEpisode)}">第1話から旅に出る</a><a class="text-link" href="#/world">世界の旅の舞台を見る</a></div></div>`;
}

function renderWorld() {
  document.title = '世界の旅の舞台帳 | Road Talk';
  main.innerHTML = `<div class="wrap"><header class="page-intro"><span class="eyebrow">A WORLD OF CONVERSATIONS</span><h1>まだ知らない街で、<wbr>話の続きを。</h1><p>川沿いの宿、島へ渡る船、長い列車の相席。バックパッカーの旅を、世界の暮らしと出会いへ広げていくための舞台帳です。</p><p class="route-scope"><span>${worldRegions.length}地域・${worldAreaCount}の国や周遊ルート区分を、公開済みの舞台と、今後の候補を整理しています。</span></p></header><section class="world-scope" aria-labelledby="world-scope-title"><div><span class="eyebrow">FIRST STORIES, MORE JOURNEYS</span><h2 id="world-scope-title">公開中の旅と、その先へ。</h2><p>${publishedSummary}。これからの舞台も、取材や資料確認を重ねて物語を育てていきます。</p></div><a class="button button-outline" href="#/explore?status=published">公開中の章を探す</a></section><p class="world-editorial-note">${worldAreaCount}は国数ではなく、国や地域、周遊ルートをまとめた編集上の区分数です。人気順位や現在の渡航案内を示すものではありません。掲載漫画は架空の物語で、体験談の再現としては扱っていません。</p><section class="world-regions" aria-label="地域ごとの舞台">${worldRegions.map((region, index) => `<details class="world-region"><summary><span class="world-region-title"><span class="world-region-number">${pad(index + 1)}</span>${escape(region.name)}</span><span class="world-region-count">${region.areas.length}区分</span></summary><div class="world-area-grid">${region.areas.map(area => { const count = publishedIn(area.countryId); const story = count ? countryById.get(area.countryId) : null; return `<article class="world-area"><div class="world-area-heading"><h2>${escape(area.name)}</h2><span class="badge${count ? '' : ' badge-planned'}">${completeArcs.has(area.countryId) ? '全' + count + '話完結' : count ? count + '話公開中' : area.countryId ? '制作予定' : '舞台候補'}</span></div><p class="world-area-places">${(story?.places ?? area.places).map(escape).join('・')}</p><p>${escape(story?.mood ?? area.experience)}</p>${area.countryId ? `<a class="text-link" href="${chapterUrl(area.countryId, count ? 'published' : 'planned')}">${escape(area.name)}編${count ? 'の目次' : 'の計画を見る'}</a>` : ''}</article>`; }).join('')}</div></details>`).join('')}</section><section class="plan-published" aria-label="公開中の旅"><p>この旅の、最初の朝。<strong>第1話 ${escape(firstEpisode.title)}</strong></p><a class="button" href="${routeFor(firstEpisode)}">公開中の漫画を読む</a></section></div>`;
}

function renderNotFound() {
  document.title = '旅のページを探しています | Road Talk';
  main.innerHTML = `<div class="wrap not-found"><span class="eyebrow">A DIFFERENT WAY TO GO</span><h1>このページは見つかりませんでした。</h1><p>旅の目次から、読みたい場面を探せます。</p><a class="button" href="#/explore">旅の目次を開く</a></div>`;
}

function bindCaptionTyping() {
  const captions = Array.from(main.querySelectorAll('[data-typewritten-caption]'));
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reveal = main.querySelector('[data-caption-reveal]');
  const replay = main.querySelector('[data-caption-replay]');
  if (!captions.length || !reveal || !replay || !('IntersectionObserver' in window)) return () => {};
  const segmenter = 'Segmenter' in Intl ? new Intl.Segmenter('ja', {granularity:'grapheme'}) : null;
  const nodes = new Map(captions.map(node => [node, {text:node.textContent, timer:0, ready:false, done:false}]));
  let observer;
  function finish(node, state) {
    clearTimeout(state.timer);
    state.timer = 0;
    state.done = true;
    if (node.isConnected) node.replaceChildren(document.createTextNode(state.text));
  }
  function showAll() {
    observer?.disconnect();
    for (const [node,state] of nodes) finish(node,state);
  }
  function begin(node,state) {
    if (state.ready || state.done || motion.matches) return;
    state.ready = true;
    const source = node.firstElementChild;
    const ink = source?.nextElementSibling;
    if (!ink) return finish(node,state);
    const chars = segmenter ? Array.from(segmenter.segment(state.text), x=>x.segment) : Array.from(state.text);
    let n=0, prefix='';
    const step=()=>{
      if (state.done || !node.isConnected) return;
      if (n>=chars.length) return finish(node,state);
      const c=chars[n++];
      prefix += c;
      ink.textContent=prefix;
      state.timer=setTimeout(step, /[。！？]/u.test(c) ? 300 : /[、]/u.test(c) ? 190 : 100);
    };
    step();
  }
  function reset() {
    showAll();
    if (motion.matches) return;
    observer=new IntersectionObserver(entries=>{
      for (const entry of entries) {
        const state=nodes.get(entry.target);
        if(entry.isIntersecting) begin(entry.target,state);
        else if(state.ready&&!state.done) finish(entry.target,state);
      }
    },{rootMargin:'0px 0px -10% 0px',threshold:.55});
    for (const [node,state] of nodes) {
      state.ready=false; state.done=false;
      node.style.position='relative';
      const source=document.createElement('span');
      source.textContent=state.text;
      source.style.opacity='0';
      const ink=document.createElement('span');
      ink.setAttribute('aria-hidden','true');
      Object.assign(ink.style,{position:'absolute',inset:'0',padding:'inherit',boxSizing:'border-box',pointerEvents:'none'});
      node.replaceChildren(source,ink);
      observer.observe(node);
    }
  }
  reveal.addEventListener('click',showAll);
  replay.addEventListener('click',()=>{
    reset();
    if(!motion.matches) captions[0].scrollIntoView({block:'center',behavior:'instant'});
  });
  motion.addEventListener?.('change',reset);
  reset();
  return () => {
    showAll();
    motion.removeEventListener?.('change',reset);
  };
}

let stopCaptionTyping = () => {};

function renderRoute({focus = false} = {}) {
  // Canonical Vermeer catalogue is a native document, including chapter and cast anchors.
  // Only legacy hash/software explorer routes are hydrated into the filter interface.
  if (/\/journeys\/vermeer-light\/(?:index\.html)?$/.test(location.pathname)
      && !location.search && !location.hash.startsWith('#/') && main.querySelector('#vermeer-cast-heading')) {
    normalizeOldLinks(document);
    return;
  }
  stopCaptionTyping();
  stopCaptionTyping = () => {};
  const previousRoute = currentRoute;
  const hash = legacyRoute(new URL(location.href));
  const separator = hash.indexOf('?');
  const path = separator < 0 ? hash : hash.slice(0,separator);
  const params = new URLSearchParams(separator < 0 ? '' : hash.slice(separator + 1));
  let parts;
  try { parts = path.split('/').filter(Boolean).map(decodeURIComponent); } catch { parts = ['missing']; }
  currentRoute = parts[0] || 'home';
  document.body.classList.toggle('route-film-home', !parts.length);
  currentEpisode = null;
  main.querySelector('video[data-arc-film-player]')?.pause();
  cancelSpeech();
  announce('');
  if (!parts.length) renderHome();
  else if (parts[0] === 'read' && parts.length === 2) renderReader(parts[1]);
  else if (parts[0] === 'plan' && parts.length === 2) renderPlan(parts[1]);
  else if (parts[0] === 'journeys' && parts.length === 1) renderJourneyDirectory();
  else if (parts[0] === 'explore' && parts.length === 1) renderExplore(params);
  else if (parts[0] === 'art' && parts.length === 1) renderArtJourney();
  else if (parts[0] === 'phrases' && parts.length === 1) renderPhrasebook();
  else if (parts[0] === 'about' && parts.length === 1) renderAbout();
  else if (parts[0] === 'world' && parts.length === 1) renderWorld();
  else renderNotFound();
  if (location.hash.startsWith('#/')) {
    const plainArc = currentRoute === 'explore' && knownArc(exploreState.countryId) && [...params.keys()].every(key => key === 'country' || (key === 'status' && params.get(key) === 'published'));
    const exact = currentRoute === 'read' && knownEpisode(currentEpisode) && !params.size ? routeFor(currentEpisode) : plainArc ? arcPath(exploreState.countryId) : '';
    if (exact) replaceRoadUrl(null, '', exact);
  }
  normalizeOldLinks(document);
  refreshShareTarget();
  if (main.querySelector('[data-typewritten-caption]')) stopCaptionTyping = bindCaptionTyping();
  const brand = document.querySelector('.brand');
  if (currentRoute === 'home') brand.setAttribute('aria-current','page'); else brand.removeAttribute('aria-current');
  document.querySelectorAll('[data-nav]').forEach(link => {
    const isCurrent = link.dataset.nav === currentRoute || (['plan', 'world', 'art'].includes(currentRoute) && link.dataset.nav === 'explore');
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
  if (!parts.length && params.has('section')) {
    const id=homeSectionId(params.get('section'));
    const target=id && document.getElementById(id);
    if(target){
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
}

function cancelSpeech() {
  speechToken += 1;
  if (activeClip) { activeClip.pause(); activeClip = null; }
  setSequenceActive(false);
}

function setSequenceActive(playing) {
  sequenceActive = playing;
  main.querySelectorAll('[data-play-episode]').forEach(button => {
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', playing ? '音声の一括再生を停止' : button.dataset.restLabel);
    button.querySelector('[data-sequence-label]').textContent = playing ? '一括再生を停止' : button.dataset.restLabel;
  });
}

// Single lines and full episodes use the same fixed cast recordings.
function recordingUrl(speaker, lineId) {
  if (/^adachi-one-plate-\d{2}-L\d{2}$/.test(lineId)) return new URL(`./assets/voice-adachi-one-plate-en/${lineId}.mp3?v=adachi-english-dub-v1`,import.meta.url);
  if (/^budapest-kiraly-2003-\d{2}-line-\d{2}$/.test(lineId)) return new URL(`./assets/voice-budapest-kiraly-2003/${lineId}.mp3?v=budapest2003-v1`,import.meta.url);
  if (/^peru-goodbye-2002-\d{2}-line-\d{2}$/.test(lineId)) return new URL(`./assets/voice-peru-goodbye-2002/${lineId}.mp3?v=peru2002-v1`,import.meta.url);
  if (/^paris-arc-2013-\d{2}-line-\d{2}$/.test(lineId)) return new URL(`./assets/voice-paris-arc-2013/${lineId}.mp3?v=paris2013-01`,import.meta.url);
    if (/^siberia-03-line-0[56]$/.test(lineId)) return new URL(`./assets/voice-siberia/${lineId}.mp3?v=siberia-winter2000-v1`, import.meta.url);
    if (/^siberia-\d{2}-line-\d{2}$/.test(lineId)) return new URL(`./assets/voice-siberia/${lineId}.mp3?v=siberia12-v1`, import.meta.url);
    const voiceDirectory = speaker === 'レン' && renKebin.has(lineId) ? 'voice-ren-kebin-v1' : 'voice-v1';
    const url = new URL(`./assets/${voiceDirectory}/${encodeURIComponent(lineId)}.mp3`, import.meta.url);
    if (speaker === 'レン') url.searchParams.set('v','ren-young-v1');
    if (lineId.startsWith('sg02-guide-')) url.searchParams.set('v','guide-female-v2');
    if (lineId.startsWith('th-')) url.searchParams.set('v','thai-cast-v1');
    if (lineId.startsWith('kh-')) url.searchParams.set('v','cambodia-cast-v1');
    if (lineId.startsWith('in-')) url.searchParams.set('v','india-cast-v1');
    if (lineId.startsWith('vn-')) url.searchParams.set('v','vietnam-cast-v1');
    if (lineId.startsWith('tw-')) url.searchParams.set('v','lukang-cast-v1');
    if (lineId.startsWith('np-')) url.searchParams.set('v','nepal-cast-v1');
    if (/^(ar|cl|nz)-/.test(lineId)) url.searchParams.set('v','three-ways-v1');
    if (/^(za|mg|br)-/.test(lineId)) url.searchParams.set('v','three-crossings-v1');
    if (/^(sn|ke|zf)-/.test(lineId)) url.searchParams.set('v','three-coasts-v1');
    if (/^(we|ee|us)-/.test(lineId)) url.searchParams.set('v','trips-182-cast-v1');
    if (/^(mx|pe|bo)-/.test(lineId)) url.searchParams.set('v','americas-cast-v1');
    if (lineId === 'bo-04-line-07') url.searchParams.set('v','folio-bo-merchant-v1');
    if (/^(tr|ma|eg)-/.test(lineId)) url.searchParams.set('v','three-arcs-cast-v1');
  return url;
}

function playRecording(audio, speaker, lineId, token, onEnd, progress = '') {
  const failure = '音声を再生できませんでした。通信状況を確認して、もう一度お試しください。';
  const current = () => token === speechToken && activeClip === audio;
  const fail = () => {
    if (!current()) return;
    cancelSpeech();
    announce(failure, 5500);
  };
  if (!lineId || !current()) { fail(); return; }
  audio.onplaying = () => { if (current()) announce(progress + (speaker || '登場人物') + 'の音声を再生しています。', 0); };
  audio.onended = () => { if (current()) onEnd(); };
  audio.onerror = fail;
  try {
    audio.src = recordingUrl(speaker, lineId).href;
    audio.play().catch(fail);
  } catch { fail(); }
}

function speak(speaker, lineId) {
  cancelSpeech();
  if (!lineId || typeof Audio !== 'function') {
    announce('このフレーズには再生できる音声がありません。', 5500);
    return;
  }
  const token = speechToken;
  const audio = new Audio();
  activeClip = audio;
  playRecording(audio, speaker, lineId, token, () => {
    activeClip = null;
    announce('再生が終わりました。', 2000);
  });
}

function toggleEpisodePlayback() {
  if (sequenceActive) {
    cancelSpeech();
    announce('一括再生を停止しました。', 2000);
    return;
  }
  if (!currentEpisode || typeof Audio !== 'function') return;
  const all = episodeLines(currentEpisode.id);
  const lines = all.filter(line => line.audioAvailable !== false)
    .sort((a, b) => (a.panel ?? Number.MAX_SAFE_INTEGER) - (b.panel ?? Number.MAX_SAFE_INTEGER));
  if (!lines.length) return;
  cancelSpeech();
  const token = speechToken;
  const audio = new Audio();
  activeClip = audio;
  setSequenceActive(true);
  function next(index) {
    if (token !== speechToken) return;
    if (index >= lines.length) {
      cancelSpeech();
      const lang=currentEpisode.localLanguage === 'ja' ? '日本語' : '英語';
      announce(lines.length !== all.length ? '収録済みの'+lang+'を再生しました。' : 'この話の'+lang+'の台詞をすべて再生しました。', 3500);
      return;
    }
    const line = lines[index];
    playRecording(audio, line.speaker, line.id, token, () => next(index + 1), `${index + 1} / ${lines.length}：`);
  }
  next(0);
}

function normalizeOldLinks(root) {
  if (!location.pathname.startsWith(journeyIndexPath())) return;
  root.querySelectorAll('a[href^="#/"]').forEach(a => a.setAttribute('href', oldPath(a.getAttribute('href'))));
}

function refreshShareTarget() {
  const arc = currentRoute === 'explore' && knownArc(exploreState.countryId) ? countryById.get(exploreState.countryId) : null;
  let url = new URL(location.href);
  let title = document.title;
  let label = 'このページを共有';
  if (currentRoute === 'read' && currentEpisode) {
    url = new URL(routeFor(currentEpisode), roadRoot);
    label = 'この話を共有';
  } else if (arc) {
    url = new URL(arcPath(arc.id), roadRoot);
    title = `${journeyTitle(arc)} | Road Talk`;
    label = 'この旅を共有';
  } else if (currentRoute === 'journeys' || (currentRoute === 'explore' && !exploreState.countryId)) {
    url = new URL(journeyIndexPath(), roadRoot);
    title = '旅の目次 | Road Talk';
  }
  if (currentRoute === 'explore') {
    const heading = main.querySelector('header h1');
    if (heading) heading.textContent = arc ? journeyTitle(arc) : 'どこで、誰と、話そう。';
    if (arc) document.title = title;
  }
  document.body.dataset.roadShareUrl = url.href;
  document.body.dataset.roadShareTitle = title;
  const chapterButton = document.getElementById('road-arc-share');
  if (chapterButton) chapterButton.hidden = !arc;
  const button = document.getElementById('share-road-talk');
  if (button) button.textContent = label;
}

function syncExploreUrl() {
  const mapping = {query: 'q', countryId: 'country', personId: 'person', situationId: 'situation', category: 'category', status: 'status'};
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(exploreState)) if (value) params.set(mapping[key], value);
  const suffix = params.toString();
  const id = exploreState.countryId;
  const plainArc = knownArc(id) && [...params.keys()].every(key => key === 'country' || (key === 'status' && params.get(key) === 'published'));
  replaceRoadUrl(null, '', plainArc ? arcPath(id) : oldPath('#/explore' + (suffix ? '?' + suffix : '')));
  refreshShareTarget();
  normalizeOldLinks(document);
}

main.addEventListener('toggle', event => {
  const details = event.target;
  if (details instanceof HTMLDetailsElement && details.hasAttribute('data-arc-film-url') && !details.open) {
    details.querySelector('video')?.pause();
  }
}, true);
main.addEventListener('play', event => {
  if (event.target.matches?.('video[data-arc-film-player]')) {
    cancelSpeech();
    main.querySelectorAll('video[data-arc-film-player]').forEach(video => {
      if (video !== event.target) video.pause();
    });
  }
}, true);

main.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.matches('[data-play-arc-film]')) { void playArcFilm(button); return; }
  if (button.matches('[data-play-episode], [data-speak-phrase], [data-speak-line]')) {
    main.querySelectorAll('video[data-arc-film-player]').forEach(video => video.pause());
  }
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
  } else if (button.hasAttribute('data-play-episode')) {
    toggleEpisodePlayback();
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
window.addEventListener('pagehide', () => {
  main.querySelector('video[data-arc-film-player]')?.pause();
  cancelSpeech();
});
renderRoute();



function replaceRoadUrl(...args) {
  window.dispatchEvent(new Event('road:before-url'));
  history.replaceState(...args);
  window.dispatchEvent(new Event('road:after-url'));
}
