import {backpackersInterludes, backpackersArcMoods} from '../data/backpackers-interludes.mjs?v=travel-revision-20261226';
const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
export function renderBackpackersInterlude(episode, {showTranslation = true} = {}) {
  if (episode.status !== 'published' || !Object.hasOwn(backpackersArcMoods, episode.countryId) || !Object.hasOwn(backpackersInterludes,episode.id)) return '';
  const [scene,en,ja] = backpackersInterludes[episode.id];
  return `<section class="backpackers-interlude" data-backpackers-interlude="${escapeHtml(episode.id)}" aria-label="創作の幕間"><h3>幕間</h3><p lang="ja" class="backpackers-scene">${escapeHtml(scene)}</p><div class="backpackers-expression"><p class="backpackers-expression-label">旅で使う英語（応用・音声なし）</p><p lang="en">${escapeHtml(en)}</p><p lang="ja" class="dialogue-translation"${showTranslation ? '' : ' hidden'}>${escapeHtml(ja)}</p></div></section>`;
}
