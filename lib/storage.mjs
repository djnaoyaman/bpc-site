export const STORAGE_KEYS = Object.freeze({
  saved: 'bpc:v1:saved-phrases',
  read: 'bpc:v1:read-episodes',
});

export function createStore({storage, phraseIds = [], episodeIds = []} = {}) {
  const allowed = {saved: new Set(phraseIds), read: new Set(episodeIds)};
  const values = {saved: new Set(), read: new Set()};
  const errors = new Set();
  const repaired = new Set();
  const listeners = new Set();
  let device = storage;
  if (device === undefined) {
    try { device = globalThis.localStorage; } catch { device = null; }
  }
  if (!device || typeof device.getItem !== 'function' || typeof device.setItem !== 'function') device = null;

  for (const field of ['saved', 'read']) {
    if (!device) break;
    let raw;
    try { raw = device.getItem(STORAGE_KEYS[field]); }
    catch { errors.add(field); continue; }
    if (raw === null || raw === undefined) continue;
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) throw new TypeError('Expected an ID array');
      for (const id of parsed) {
        if (typeof id === 'string' && allowed[field].has(id)) values[field].add(id);
        else repaired.add(field);
      }
    } catch { repaired.add(field); }
  }

  function getState() {
    let notice = null;
    if (!device || errors.size) notice = 'この端末に保存できません。操作はこの画面を開いている間だけ有効です。';
    else if (repaired.size) notice = '保存データの一部を読み込めなかったため、有効な記録だけを表示しています。';
    return {
      savedPhraseIds: [...values.saved].sort(),
      readEpisodeIds: [...values.read].sort(),
      notice,
      persistent: Boolean(device) && errors.size === 0,
    };
  }

  function persist(field) {
    if (!device) return false;
    try {
      device.setItem(STORAGE_KEYS[field], JSON.stringify([...values[field]].sort()));
      errors.delete(field);
      repaired.delete(field);
      return true;
    } catch {
      errors.add(field);
      return false;
    }
  }

  function notify(ok, error) {
    const state = getState();
    for (const listener of listeners) listener(state);
    return {ok, state, ...(error ? {error} : {})};
  }

  function toggle(field, id) {
    if (!allowed[field].has(id)) return {ok: false, state: getState(), error: '登録されていない項目です。'};
    values[field].has(id) ? values[field].delete(id) : values[field].add(id);
    const ok = persist(field);
    return notify(ok, ok ? undefined : '端末への保存を確認できませんでした。');
  }

  return {
    getState,
    togglePhrase: id => toggle('saved', id),
    toggleRead: id => toggle('read', id),
    reset() {
      values.saved.clear();
      values.read.clear();
      const saved = persist('saved');
      const read = persist('read');
      return notify(saved && read, saved && read ? undefined : '端末の記録を消去できませんでした。');
    },
    subscribe(listener) {
      if (typeof listener !== 'function') throw new TypeError('Listener must be a function');
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
