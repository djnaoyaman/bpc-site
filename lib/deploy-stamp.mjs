// GitHub Pages reports the last modification of the deployed entry document.
// Staging commits and unsuccessful deployments cannot update this public header.
const display = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});

async function readLiveTimestamp(url) {
  try {
    const res = await fetch(url, {method: 'HEAD', cache: 'no-cache', credentials: 'same-origin'});
    if (!res.ok) return null;
    const stamp = res.headers.get('last-modified');
    if (!stamp) return null;
    const ms = Date.parse(stamp);
    return Number.isFinite(ms) && ms <= Date.now() + 60_000 ? new Date(ms) : null;
  } catch { return null; }
}

const time = document.querySelector('[data-deploy-time]');
if (time) {
  const publishedIndex = new URL('../index.html', import.meta.url);
  let lastStamp = null;
  let lastCheck = 0;
  async function update() {
    if (Date.now() - lastCheck < 60_000) return;
    lastCheck = Date.now();
    const stamp = await readLiveTimestamp(publishedIndex);
    if (stamp && (!lastStamp || +stamp >= +lastStamp)) {
      lastStamp = stamp;
      time.dateTime = stamp.toISOString();
      time.textContent = display.format(stamp) + ' JST';
    } else if (!lastStamp) {
      time.textContent = '取得できませんでした';
    }
  }
  update();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
}
