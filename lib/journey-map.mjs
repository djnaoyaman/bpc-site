const regions = [
  {id:'na', name:'北・中米', lon:-101, lat:32, arcs:['mx','us']},
  {id:'sa', name:'南米', lon:-56, lat:-16, arcs:['pe','bo','br','ar','cl','peru-goodbye-2002']},
  {id:'eu', name:'ヨーロッパ', lon:16, lat:53, arcs:['we','ee','neva','fr','es','paris-arc-2013','budapest-kiraly-2003','vermeer-light']},
  {id:'af', name:'アフリカ', lon:19, lat:4, arcs:['ma','eg','sn','ke','zf','za','mg']},
  {id:'as', name:'アジア', lon:95, lat:34, arcs:['sg','th','kh','in','vn','np','tr','tw','uz','oman','okinawa','siberia','adachi-one-plate']},
  {id:'oc', name:'オセアニア', lon:154, lat:-32, arcs:['nz','au']},
];
const multi = {'vermeer-light':['nl','de','at','fr','gb','ie'],'peru-goodbye-2002':['pe'],'paris-arc-2013':['fr'],we:['gb','fr','es','pt'],ee:['pl','ba','xk','mk'],zf:['zm','zw']};
const flags = 'sg th kh in vn np tr ma eg mx pe bo gb fr es pt pl ba xk mk us sn ke zm zw za mg br ar cl nz'.split(' ');
// Taiwan flag geometry: https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020020 (arts. 3–4).
// Oman geography icon: https://commons.wikimedia.org/wiki/File:Flag_of_Oman_2026.svg (CC0); official model: Royal Decree 99/2026.
const separateFlags = Object.freeze({at:'<svg class="journey-flag journey-flag-at" style="background:none" viewBox="0 0 3 2" aria-hidden="true" focusable="false"><path fill="#ed2939" d="M0 0h3v2H0z"/><path fill="#fff" d="M0 .6667h3v.6667H0z"/></svg>',ie:'<svg class="journey-flag journey-flag-ie" style="background:none" viewBox="0 0 2 1" aria-hidden="true" focusable="false"><path fill="#169b62" d="M0 0h.6667v1H0z"/><path fill="#fff" d="M.6667 0h.6667v1H.6667z"/><path fill="#ff883e" d="M1.3333 0H2v1H1.3333z"/></svg>','de':"<svg class=\"journey-flag journey-flag-de\" style=\"background:none\" viewBox=\"0 0 5 3\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"#000\" d=\"M0 0h5v1H0z\"/><path fill=\"#d00\" d=\"M0 1h5v1H0z\"/><path fill=\"#ffce00\" d=\"M0 2h5v1H0z\"/></svg>",'nl':'<svg class="journey-flag" style="background:none" viewBox="0 0 90 60" aria-hidden="true" focusable="false"><path fill="#ae1c28" d="M0 0h90v20H0z"/><path fill="#fff" d="M0 20h90v20H0z"/><path fill="#21468b" d="M0 40h90v20H0z"/></svg>','budapest-kiraly-2003':'<svg class="journey-flag" style="background:none" viewBox="0 0 90 60" aria-hidden="true" focusable="false"><path fill="#ce2939" d="M0 0h90v20H0z"/><path fill="#fff" d="M0 20h90v20H0z"/><path fill="#477050" d="M0 40h90v20H0z"/></svg>',okinawa: '<svg class="journey-flag journey-flag-jp" style="background:none" viewBox="0 0 90 60" aria-hidden="true" focusable="false"><rect width="90" height="60" fill="#fff"/><circle cx="45" cy="30" r="18" fill="#bc002d"/></svg>', tw: '<svg class="journey-flag journey-flag-tw" style="background:none" viewBox="0 0 144 96" aria-hidden="true" focusable="false"><rect width="144" height="96" fill="#fe0000"/><rect width="72" height="48" fill="#000095"/><polygon points="36.000,6.000 38.412,15.000 45.000,8.412 42.588,17.412 51.588,15.000 45.000,21.588 54.000,24.000 45.000,26.412 51.588,33.000 42.588,30.588 45.000,39.588 38.412,33.000 36.000,42.000 33.588,33.000 27.000,39.588 29.412,30.588 20.412,33.000 27.000,26.412 18.000,24.000 27.000,21.588 20.412,15.000 29.412,17.412 27.000,8.412 33.588,15.000" fill="#fff"/><circle cx="36" cy="24" r="10.2" fill="#000095"/><circle cx="36" cy="24" r="9" fill="#fff"/></svg>', uz: '<svg class="journey-flag journey-flag-uz" style="background:none" viewBox="0 0 250 125" aria-hidden="true" focusable="false"><path fill="#1eb53a" d="M0 0h250v125H0z"/><path fill="#0099b5" d="M0 0h250v42.5H0z"/><path fill="#ce1126" d="M0 40h250v45H0z"/><path fill="#fff" d="M0 42.5h250v40H0z"/><circle fill="#fff" cx="27.5" cy="20" r="15"/><circle fill="#0099b5" cx="33.5" cy="20" r="15"/><polygon fill="#fff" points="66.00,5.10 66.66,7.09 68.76,7.10 67.07,8.35 67.70,10.35 66.00,9.12 64.30,10.35 64.93,8.35 63.24,7.10 65.34,7.09"/><polygon fill="#fff" points="78.00,5.10 78.66,7.09 80.76,7.10 79.07,8.35 79.70,10.35 78.00,9.12 76.30,10.35 76.93,8.35 75.24,7.10 77.34,7.09"/><polygon fill="#fff" points="90.00,5.10 90.66,7.09 92.76,7.10 91.07,8.35 91.70,10.35 90.00,9.12 88.30,10.35 88.93,8.35 87.24,7.10 89.34,7.09"/><polygon fill="#fff" points="54.00,17.10 54.66,19.09 56.76,19.10 55.07,20.35 55.70,22.35 54.00,21.12 52.30,22.35 52.93,20.35 51.24,19.10 53.34,19.09"/><polygon fill="#fff" points="66.00,17.10 66.66,19.09 68.76,19.10 67.07,20.35 67.70,22.35 66.00,21.12 64.30,22.35 64.93,20.35 63.24,19.10 65.34,19.09"/><polygon fill="#fff" points="78.00,17.10 78.66,19.09 80.76,19.10 79.07,20.35 79.70,22.35 78.00,21.12 76.30,22.35 76.93,20.35 75.24,19.10 77.34,19.09"/><polygon fill="#fff" points="90.00,17.10 90.66,19.09 92.76,19.10 91.07,20.35 91.70,22.35 90.00,21.12 88.30,22.35 88.93,20.35 87.24,19.10 89.34,19.09"/><polygon fill="#fff" points="42.00,29.10 42.66,31.09 44.76,31.10 43.07,32.35 43.70,34.35 42.00,33.12 40.30,34.35 40.93,32.35 39.24,31.10 41.34,31.09"/><polygon fill="#fff" points="54.00,29.10 54.66,31.09 56.76,31.10 55.07,32.35 55.70,34.35 54.00,33.12 52.30,34.35 52.93,32.35 51.24,31.10 53.34,31.09"/><polygon fill="#fff" points="66.00,29.10 66.66,31.09 68.76,31.10 67.07,32.35 67.70,34.35 66.00,33.12 64.30,34.35 64.93,32.35 63.24,31.10 65.34,31.09"/><polygon fill="#fff" points="78.00,29.10 78.66,31.09 80.76,31.10 79.07,32.35 79.70,34.35 78.00,33.12 76.30,34.35 76.93,32.35 75.24,31.10 77.34,31.09"/><polygon fill="#fff" points="90.00,29.10 90.66,31.09 92.76,31.10 91.07,32.35 91.70,34.35 90.00,33.12 88.30,34.35 88.93,32.35 87.24,31.10 89.34,31.09"/></svg>', neva: '<svg class="journey-flag journey-flag-ru" style="background:none" viewBox="0 0 9 6" aria-hidden="true" focusable="false"><path fill="#fff" d="M0 0h9v2H0z"/><path fill="#0039a6" d="M0 2h9v2H0z"/><path fill="#d52b1e" d="M0 4h9v2H0z"/></svg>', oman: '<img class="journey-flag journey-flag-om" style="background:none;object-fit:contain" src="https://djnaoyaman.github.io/bpc-images/assets/flags/oman.png" alt="" aria-hidden="true">'});
export const separateFlag = id => { const key=id === 'siberia' ? 'neva' : id === 'adachi-one-plate' ? 'okinawa' : id; return Object.hasOwn(separateFlags,key) ? separateFlags[key] : ''; };
export function countryFlagKeys(id) { return multi[id] || [id]; }
export function countryFlagIcon(id) {
  const separate = separateFlag(id);
  if (separate) return separate;
  if (id === 'au') return '<span class="journey-flag journey-flag-au" aria-hidden="true"></span>';
  const k = flags.indexOf(id);
  return k < 0 ? '' : '<span class="journey-flag" aria-hidden="true" style="--flag-offset:'+((100*k)/(flags.length-1)).toFixed(6)+'%"></span>';
}
export function chapterFlags(id) {
  const items = countryFlagKeys(id).map(countryFlagIcon).join('');
  return items ? '<span class="journey-flags" aria-hidden="true">'+items+'</span>' : '';
}
export const episodeFlags=(episode,countryId)=>chapterFlags(episode?.artJourney ? (episode.readingFlag||'nl') : countryId);
export function journeyMap(chapters, route, esc, countryLabels = null) {
  const available=new Map(chapters.map(c=>[c.country.id,c]));
  const shown=regions.filter(r=>r.arcs.some(id=>available.has(id)));
  if (!shown.length) return '';
  const picked=shown.find(r=>r.id==='as') || shown[0];
  const names=Object.fromEntries(shown.map(r=>[r.id,r.name]));
  const perRegion=(r)=>r.arcs.map(id=>available.get(id)).filter(Boolean).sort((a,b)=>a.country.chapter-b.country.chapter);
  const pressed=(r)=>String(r===picked);
  const pins=shown.map((r,i)=>'<button class="journey-pin" type="button" data-map-region="'+r.id+'" aria-pressed="'+pressed(r)+'" aria-controls="journey-map-results" aria-label="'+esc(r.name)+'の編を表示" style="--map-x:'+((r.lon+180)/3.6).toFixed(2)+'%;--map-y:'+((84-r.lat)/1.52).toFixed(2)+'%"><b>'+(i+1)+'</b></button>').join('');
  const switches=shown.map((r,i)=>'<button class="journey-region-switch" type="button" data-map-region="'+r.id+'" aria-pressed="'+pressed(r)+'" aria-controls="journey-map-results"><b aria-hidden="true">'+(i+1)+'</b>'+esc(r.name)+'</button>').join('');
  const groups=shown.map(r=>'<ul class="journey-map-links" data-journey-group="'+r.id+'"'+(r===picked?'':' hidden')+'>'+perRegion(r).map(({country,opening})=>'<li><a href="'+route(opening)+'">'+(countryLabels ? '<span>'+esc(country.name)+'編'+countryLabels(country)+'</span>' : chapterFlags(country.id)+'<span>'+esc(country.name)+'編')+'<span class="sr-only"> 第1話を読む</span>'+(countryLabels?'':'</span>')+'</a></li>').join('')+'</ul>').join('');
  return '<div class="journey-map" data-journey-map><div class="journey-map-graphic"><img src="https://djnaoyaman.github.io/bpc-images/assets/journey-land.svg" width="1000" height="420" alt="" loading="lazy">'+pins+'</div><div class="journey-map-controls"><p>地図か地域名を選ぶと、公開中の編が表示されます。</p><div class="journey-region-list" role="group" aria-label="地域で探す">'+switches+'</div><div id="journey-map-results"><h3 class="journey-map-heading" aria-live="polite">'+esc(names[picked.id])+'の旅</h3>'+groups+'</div><p class="journey-map-credit">地図は舞台の目安です。陸地データ：Natural Earth</p></div></div>';
}
export function setJourneyRegion(button) {
  const panel=button.closest('[data-journey-map]');
  if (!panel) return;
  const key=button.dataset.mapRegion;
  const region=regions.find(r=>r.id===key);
  if (!region) return;
  panel.querySelectorAll('[data-map-region]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mapRegion===key)));
  panel.querySelectorAll('[data-journey-group]').forEach(group=>{group.hidden=group.dataset.journeyGroup!==key;});
  panel.querySelector('.journey-map-heading').textContent=region.name+'の旅';
}
