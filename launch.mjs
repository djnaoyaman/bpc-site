const share = document.getElementById('share-road-talk');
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
  main.focus({preventScroll:true});
  window.scrollTo({top:0, behavior:'instant'});
});
if (share) {
  share.hidden = false;
  share.addEventListener('click', async () => {
    const url = new URL(location.href);
    url.search = '';
    if (url.hash.startsWith('#/')) url.hash = url.hash.split('?')[0];
    else url.hash = '';
    if (typeof navigator.share === 'function') {
      try { await navigator.share({title: document.title, url: url.href}); return; }
      catch (error) { if (error?.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url.href); announce('リンクをコピーしました。'); }
    catch {
      // Selectable fallback for browsers where copying is disabled.
      const field = document.createElement('input');
      field.className = 'share-link-fallback';
      field.readOnly = true;
      field.setAttribute('aria-label','共有するURL');
      field.value = url.href;
      const existing = share.parentNode.querySelector('.share-link-fallback');
      if (existing) existing.replaceWith(field); else share.after(field);
      field.focus();
      field.select();
      announce('表示したURLを選択してコピーしてください。');
    }
  });
}
