const regions = [
  {id:'na', name:'北・中米', lon:-101, lat:32, arcs:['mx','us']},
  {id:'sa', name:'南米', lon:-56, lat:-16, arcs:['pe','bo','br','ar','cl']},
  {id:'eu', name:'ヨーロッパ', lon:16, lat:53, arcs:['we','ee','neva']},
  {id:'af', name:'アフリカ', lon:19, lat:4, arcs:['ma','eg','sn','ke','zf','za','mg']},
  {id:'as', name:'アジア', lon:95, lat:34, arcs:['sg','th','kh','in','vn','np','tr','tw','uz']},
  {id:'oc', name:'オセアニア', lon:154, lat:-32, arcs:['nz','au']},
];
const multi = {we:['gb','fr','es','pt'],ee:['pl','ba','xk','mk'],zf:['zm','zw']};
const flags = 'sg th kh in vn np tr ma eg mx pe bo gb fr es pt pl ba xk mk us sn ke zm zw za mg br ar cl nz'.split(' ');
export function chapterFlags(id) {
  if (id==='au') return '<span class="journey-flags" aria-hidden="true"><span class="journey-flag journey-flag-au"></span></span>';
  const codes=multi[id] || [id];
  const items=codes.filter(code=>flags.includes(code)).map(code=>'<span class="journey-flag" style="--flag-offset:'+((100*flags.indexOf(code))/(flags.length-1)).toFixed(6)+'%"></span>').join('');
  return items?'<span class="journey-flags" aria-hidden="true">'+items+'</span>':'';
}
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
  return '<div class="journey-map" data-journey-map><div class="journey-map-graphic"><img src="./assets/journey-land.svg" width="1000" height="420" alt="" loading="lazy">'+pins+'</div><div class="journey-map-controls"><p>地図か地域名を選ぶと、公開中の編が表示されます。</p><div class="journey-region-list" role="group" aria-label="地域で探す">'+switches+'</div><div id="journey-map-results"><h3 class="journey-map-heading" aria-live="polite">'+esc(names[picked.id])+'の旅</h3>'+groups+'</div><p class="journey-map-credit">地図は舞台の目安です。陸地データ：Natural Earth</p></div></div>';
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
