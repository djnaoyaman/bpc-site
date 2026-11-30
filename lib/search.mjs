function normalize(value) {
  return String(value ?? '').normalize('NFKC').toLocaleLowerCase('ja').replace(/[’‘]/g, "'").replace(/\s+/gu, ' ').trim();
}

function terms(query) { return normalize(query).split(' ').filter(Boolean); }
function containsAll(text, queryTerms) {
  const normalized = normalize(text);
  return queryTerms.every(term => normalized.includes(term));
}
function matchesArray(record, key, filter) { return !filter || (record[key] || []).includes(filter); }

export function searchEpisodes(episodes, countries, goals, filters = {}) {
  const {query = '', countryId = '', personId = '', situationId = '', category = '', status = ''} = filters;
  const countryMap = new Map(countries.map(country => [country.id, country]));
  const goalMap = new Map(goals.map(goal => [goal.id, goal]));
  const queryTerms = terms(query);
  return episodes.filter(episode => {
    if (countryId && episode.countryId !== countryId) return false;
    if (category && episode.category !== category) return false;
    if (status && episode.status !== status) return false;
    if (!matchesArray(episode, 'personIds', personId) || !matchesArray(episode, 'situationIds', situationId)) return false;
    const country = countryMap.get(episode.countryId);
    return containsAll([
      episode.id, episode.title, episode.summary, episode.place, episode.travelerMoment,
      country?.name,
      ...(episode.goalIds || []).flatMap(id => [id, goalMap.get(id)?.title]),
    ].filter(Boolean).join(' '), queryTerms);
  });
}

export function searchPhrases(phrases, filters = {}) {
  const {query = '', personId = '', situationId = ''} = filters;
  const queryTerms = terms(query);
  return phrases.filter(phrase =>
    matchesArray(phrase, 'personIds', personId) && matchesArray(phrase, 'situationIds', situationId) &&
    containsAll([phrase.en, phrase.ja, phrase.note].filter(Boolean).join(' '), queryTerms)
  );
}
