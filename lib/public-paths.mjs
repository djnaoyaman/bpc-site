// Canonical URLs are real Pages documents. Hash routes remain a compatibility layer.
export const roadRoot = typeof window === 'undefined'
  ? new URL('https://djnaoyaman.github.io/bpc-site/')
  : new URL('../', import.meta.url);
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const part = id => {
  if (!idPattern.test(String(id))) throw new TypeError('Invalid Road Talk URL component');
  return String(id);
};
export const journeyIndexPath = () => new URL('journeys/', roadRoot).pathname;
export const arcPath = arc => new URL(`journeys/${part(arc)}/`, roadRoot).pathname;
export const episodePath = (arc, id) => new URL(`journeys/${part(arc)}/${part(id)}/`, roadRoot).pathname;
export const oldPath = hash => roadRoot.pathname + hash;
export function legacyRoute(url) {
  if (url.hash.startsWith('#/')) return url.hash.slice(1);
  const relative = url.pathname.startsWith(roadRoot.pathname) ? url.pathname.slice(roadRoot.pathname.length) : '';
  const route = relative.replace(/(?:\/?index\.html|\/+)$/, '');
  if (route === 'journeys') return '/journeys';
  const m = /^journeys\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/.exec(route);
  if (m && idPattern.test(m[1]) && (!m[2] || idPattern.test(m[2]))) {
    return m[2] ? `/read/${m[2]}` : `/explore?country=${m[1]}&status=published`;
  }
  return '/';
}
