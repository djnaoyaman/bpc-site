const translate = document.querySelector('#translation');
translate.hidden = false;
translate.addEventListener('click', () => {
  const show = translate.getAttribute('aria-pressed') !== 'true';
  document.querySelector('#chapter').classList.toggle('hide-ja', !show);
  translate.setAttribute('aria-pressed', String(show));
  translate.textContent = show ? '和訳 ON' : '和訳 OFF';
});
const status = document.querySelector('#audio-status');
const clip = new Audio();
let active = null;
function reset() {
  if (!active) return;
  active.setAttribute('aria-pressed', 'false');
  active.lastElementChild.textContent = '聞く';
  active = null;
}
function fail() {
  if (!active) return;
  reset();
  status.textContent = '音声を再生できませんでした。通信状況を確認して、もう一度お試しください。';
}
clip.addEventListener('ended', reset);
clip.addEventListener('error', fail);
document.querySelectorAll('[data-audio]').forEach(button => {
  button.hidden = false;
  button.addEventListener('click', () => {
    const same = active === button;
    clip.pause();
    reset();
    status.textContent = '';
    if (same) return;
    active = button;
    active.setAttribute('aria-pressed', 'true');
    active.lastElementChild.textContent = '停止';
    clip.src = button.dataset.audio;
    clip.play().catch(error => { if (active === button && error.name !== 'AbortError') fail(); });
  });
});
