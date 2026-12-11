const topLink = document.getElementById('back-to-top');
const toast = document.getElementById('launch-message');
let reset;
const announce = message => {
  toast.textContent = message;
  toast.classList.add('has-message');
  clearTimeout(reset);
  reset = setTimeout(() => {
    if (toast.textContent === message) {
      toast.textContent = '';
      toast.classList.remove('has-message');
    }
  }, 3500);
};
topLink?.addEventListener('click', event => {
  event.preventDefault();
  const main = document.querySelector('main');
  main?.focus({preventScroll:true});
  window.scrollTo({top:0, behavior:'instant'});
});
document.getElementById('share-road-talk')?.removeAttribute('hidden');
document.addEventListener('click', async event => {
  const share = event.target.closest?.('button[data-road-share], #share-road-talk');
  if (!share || share.disabled) return;
  // Existing filtered hash links keep their essential parameters if no public page is available.
  const fallback = new URL(location.href);
  if (!fallback.hash.startsWith('#/')) fallback.hash = '';
  const url = new URL(document.body.dataset.roadShareUrl || fallback.href, location.origin).href;
  const title = document.body.dataset.roadShareTitle || document.title;
  if (typeof navigator.share === 'function') {
    try { await navigator.share({title, url}); return; }
    catch (error) { if (error?.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); announce('リンクをコピーしました。'); }
  catch {
    const field = document.createElement('input');
    field.className = 'share-link-fallback';
    field.readOnly = true;
    field.setAttribute('aria-label','共有するURL');
    field.value = url;
    const existing = share.parentElement.querySelector('.share-link-fallback');
    if (existing) existing.replaceWith(field); else share.after(field);
    field.focus();
    field.select();
    announce('表示したURLを選択してコピーしてください。');
  }
});
