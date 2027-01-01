/* node scripts/build-public-pages.mjs --source . --output /absolute/staging
 * Build and deploy these paths via the same Pages release as the main reader.
 */
import fs from 'node:fs';
import {rewriteLink} from '../lib/rewrite-link.mjs';
import {renderBackpackersInterlude} from '../lib/backpackers-interlude.mjs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

// Preserve individual editorial adjustments already present in reviewed Pages.
// Each pair is applied only when its exact context matches in one place.
const preserved=JSON.parse(fs.readFileSync(new URL('../data/public-page-adjustments.json',import.meta.url),'utf8'));
const generated=new Map();
const flags = new Map();
for (let i=2;i<process.argv.length;i+=2) flags.set(process.argv[i],process.argv[i+1]);
const root=path.resolve(flags.get('--source')||'.');
const out=path.resolve(flags.get('--output')||root);
const template=fs.readFileSync(path.resolve(flags.get('--template')||path.join(root,'index.html')),'utf8');
const {countries,episodes,dialogue,site}=await import(pathToFileURL(path.join(root,'data/content.mjs')));
const {roadImage}=await import(pathToFileURL(path.join(root,'lib/image-origin.mjs')));
const {vermeerReader}=await import(pathToFileURL(path.join(root,'lib/vermeer-reader.mjs')));
const {chapterFlags,episodeFlags}=await import(pathToFileURL(path.join(root,'lib/journey-map.mjs')));
const previewsPath=path.resolve(flags.get('--jpeg-map')||path.join(root,'data/public-preview-jpegs.json'));
const fallback=fs.existsSync(previewsPath)?JSON.parse(fs.readFileSync(previewsPath,'utf8')):{};

const base='https://djnaoyaman.github.io/bpc-site/';
const rootPath=new URL(base).pathname;
const indexUrl=base+'journeys/';
const homeImage='https://djnaoyaman.github.io/bpc-images/assets/noir-cuts/singapore-cover.jpg';
const lookup=new Map(countries.map(c=>[c.id,c]));
// The separately authored sequel is absent from the episode database.
const shadowRoot='journeys/vermeer-shadow/';
const shadowRoutes=[shadowRoot, ...Array.from({length:24},(_,i)=>shadowRoot+'vermeer-shadow-'+String(i+1).padStart(2,'0')+'/')];
const shadowLinks=new Set(shadowRoutes.map(rel=>base+rel));
for (const rel of shadowRoutes){
  const html=fs.readFileSync(path.join(root,rel,'index.html'),'utf8');
  const canonical=html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi)||[];
  if(canonical.length!==1 || !canonical[0].includes('href="'+base+rel+'"') || /<meta[^>]*noindex/i.test(html))
    throw Error('Invalid sequel page '+rel);
}
const sequelLink='<aside class="wrap" aria-label="続編"><p><a href="/bpc-site/journeys/vermeer-shadow/">続編「フェルメール 影の旅」全24話を読む</a></p></aside>';
const group=new Map(), subs=new Map(), allPages=[];
const byEpisode=new Map();
for (const e of episodes) if (e.status==='published') {
  if (!lookup.has(e.countryId)||byEpisode.has(e.id)) throw new Error('Invalid published row: '+e.id);
  byEpisode.set(e.id,e);
  if(!group.has(e.countryId)) group.set(e.countryId,[]);
  group.get(e.countryId).push(e);
}
for(const list of group.values())list.sort((a,b)=>a.chapterNumber-b.chapterNumber);
for (const d of dialogue) if (byEpisode.has(d.episodeId)) {
 if (!subs.has(d.episodeId))subs.set(d.episodeId,[]);
 subs.get(d.episodeId).push(d);
}

const esc=s=>String(s??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const ident=s=>{if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s))throw Error('Invalid identifier: '+s);return s;};
const arcURL=c=>indexUrl+ident(c.id)+'/';
const episodeURL=e=>arcURL(lookup.get(e.countryId))+ident(e.id)+'/';
const nameFor=c=>c.seriesLabel|| (c.title===c.name||c.title===c.name+'編'?c.name+'編':c.name+'編「'+c.title+'」');
const epLabel=e=>e.oneShot?'読み切り':'第'+e.chapterNumber+'話';
const epName=e=> (lookup.get(e.countryId).seriesLabel||lookup.get(e.countryId).name)+'・'+epLabel(e)+'「'+e.title+'」';
const graphic=p=>new URL(roadImage(p?.src||homeImage),base).href;
const format=u=>/\.png(?:$|\?)/i.test(u)?'image/png':/\.webp(?:$|\?)/i.test(u)?'image/webp':/\.jpe?g(?:$|\?)/i.test(u)?'image/jpeg':'';
const legacyPic=/\.(?:jpg|jpeg|png)(?:$|\?)/i;
const cover=e=>{
 const p=e.panels.find(x=>legacyPic.test(x.src))||e.panels.find(x=>x.src);
 const image=graphic(p);if(!format(image))throw Error('No social image for '+e.id);
 const img={url:image,alt:p?.alt||epName(e),type:format(image),w:p?.width,h:p?.height};
 const compatible=fallback[e.countryId];
 if (format(image)==='image/webp'&&compatible) return [{...compatible,type:'image/jpeg'},img];
 return [img];
};
const titleMeta=(name,url,summary,images,kind)=>{
 const metas=[
  `<title>${esc(name)} | Road Talk</title>`,
  `<meta name="description" content="${esc(summary)}">`,
  `<link rel="canonical" href="${esc(url)}">`,
  '<meta name="robots" content="index,follow,max-image-preview:large">',
  '<meta property="og:site_name" content="Road Talk">',
  '<meta property="og:locale" content="ja_JP">',
  `<meta property="og:type" content="${kind}">`,
  `<meta property="og:title" content="${esc(name)} | Road Talk">`,
  `<meta property="og:description" content="${esc(summary)}">`,
  `<meta property="og:url" content="${esc(url)}">`
 ];
 for (const im of images) {
  metas.push(`<meta property="og:image" content="${esc(im.url)}">`,`<meta property="og:image:alt" content="${esc(im.alt)}">`,`<meta property="og:image:type" content="${esc(im.type)}">`);
  if(im.w&&im.h)metas.push(`<meta property="og:image:width" content="${im.w}">`,`<meta property="og:image:height" content="${im.h}">`);
 }
 const social=images.at(-1);
 metas.push('<meta name="twitter:card" content="summary_large_image">',`<meta name="twitter:title" content="${esc(name)} | Road Talk">`,`<meta name="twitter:description" content="${esc(summary)}">`,`<meta name="twitter:image" content="${esc(social.url)}">`,`<meta name="twitter:image:alt" content="${esc(social.alt)}">`);
 return metas.join('\n    ');
};
const breadcrumb=items=>({'@type':'BreadcrumbList',itemListElement:items.map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))});
const author={'@type':'Person',name:site.author||'MINA'};
const summaryFor=(e,c)=>[e.summary,e.place,`『${c.title}』${epLabel(e)}。${e.localLanguage==="ja" ? (e.titleEn ? "英語と日本語で読むRoad Talkの漫画。完全創作。" : "Road Talkの日本語漫画。完全創作。") : "Road Talkの旅漫画と日英の会話。"}`].filter(Boolean).join(' ');
const textFor=c=>[c.mood||c.quest,c.places?.length?'舞台：'+c.places.join('、')+'。':null,c.plannedEpisodes?`漫画${group.get(c.id).length}話公開／全${c.plannedEpisodes}話予定。`:`全${group.get(c.id).length}話を掲載。`].filter(Boolean).join(' ');
const short=s=>[...s].slice(0,210).join('');
const card=(url,label,description)=>`<li><a href="${esc(new URL(url).pathname)}">${esc(label)}</a>${description?`<p>${esc(description)}</p>`:''}</li>`;
const navbar=(pairs)=>`<nav aria-label="旅の導線">${pairs.filter(Boolean).map(([url,label])=>`<a href="${esc(new URL(url).pathname)}">${esc(label)}</a>`).join('')}</nav>`;

const drop=template.replace(/<title>[\s\S]*?<\/title>/i,'')
 .replace(/<link\b[^>]*\brel="canonical"[^>]*>\s*/ig,'')
 .replace(/<meta\b[^>]*\b(?:name|property)="(?:description|robots|og:[^"]+|twitter:[^"]+)"[^>]*>\s*/ig,'')
 .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/ig,'')
 .replace(/((?:src|href)=")\.\//g,'$1'+rootPath)
 .replace(/(href=")(#\/)/g,'$1'+rootPath+'$2')
 .replace(/<noscript>[\s\S]*?<\/noscript>\s*/i,'');
const json=x=>JSON.stringify(x).replace(/</g,'\\u003c');
function emit(url,name,summary,images,kind,body,objects) {
 const directory=new URL(url).pathname.slice(rootPath.length);
 const fp=path.join(out,directory,'index.html');
 if(!fp.startsWith(path.join(out,'journeys')+path.sep))throw Error('Unexpected path '+fp);
 const code=titleMeta(name,url,short(summary),images,kind)+`\n    <script type="application/ld+json">${json({'@context':'https://schema.org','@graph':objects})}</script>\n  `;
 if (drop.split('data-mina-page="/bpc-site/"').length!==2) throw Error('Invalid MINA template');
 const rendered=drop.replace('data-mina-page="/bpc-site/"','data-mina-page="'+new URL(url).pathname+'"').replace('</head>',code+'</head>').replace(/(<main\b[^>]*>)[\s\S]*?(<\/main>)/,(_,open,close)=>
  open+'\n<div class="wrap static-road-main">'+body+'</div>\n'+(directory==='journeys/vermeer-light/'?sequelLink:'')+close);
 const rel=directory+'index.html';
 let final=rendered;
 for(const id of preserved.routes[rel]??[]){
   const [before,after]=preserved.adjustments[id];
   const first=final.indexOf(before);
   if(first<0 || final.indexOf(before,first+1)>=0)
     throw Error('Review the existing page adjustment before regenerating '+rel+' (rule '+id+')');
   final=final.slice(0,first)+after+final.slice(first+before.length);
 }
 generated.set(rel,Buffer.from(final));
 allPages.push({url,images,path:directory+'index.html'});
}

const vermeerChapters = [
  [1,10,'第1章 オランダ','nl'], [11,22,'第2章 ドイツ','de'], [23,30,'第3章 オーストリア','at'],
  [31,38,'第4章 フランス','fr'], [39,50,'第5章 イギリス','gb'], [51,58,'第6章 アイルランド','ie']
];
const vermeerEntry=(e,c)=>`<li><a class="journey-flag-label" href="${esc(new URL(episodeURL(e)).pathname)}">${episodeFlags(e,c.id)}<span>${esc(epLabel(e)+'「'+e.title+'」')}</span></a><p>${esc(e.summary)}</p></li>`;
const vermeerContents=(rows,c)=>vermeerChapters.map(([start,end,label,flag])=>{
 const r=rows.filter(e=>e.chapterNumber>=start&&e.chapterNumber<=end);
 if(!r.length) return '';
 return `<section id="chapter-${flag}" aria-label="${esc(label)}"><h3 class="journey-flag-label">${chapterFlags(flag)} <span>${esc(label)}</span></h3><ol start="${r[0].chapterNumber}">${r.map(e=>vermeerEntry(e,c)).join('')}</ol></section>`;
}).join('');
const headBreadcrumb=[['Road Talk',base],['旅の目次',indexUrl]];
const sorted=[...group.keys()].map(id=>lookup.get(id)).sort((a,b)=>a.chapter-b.chapter);
emit(indexUrl,'公開中の旅の目次',`Road Talkの公開済み${sorted.length}編・${byEpisode.size}話。旅と各話の固有ページへ。`,[{url:homeImage,w:1280,h:750,alt:'旅の始まり、シンガポール編の表紙',type:'image/jpeg'}],
 'website',`<h1>公開中の旅の目次</h1><p>Road Talkの公開済み${sorted.length}編・${byEpisode.size}話。</p><p><a href="/bpc-site/journeys/between-us/">旅の怪談「ここだけの話」 ― 9作品・全12話と石巻の独立記録篇</a></p><ol>${sorted.map(c=>{const text=c.mood||c.quest;return `<li><a class="journey-flag-label" href="${esc(new URL(arcURL(c)).pathname)}">${chapterFlags(c.id)}<span>${esc(nameFor(c))}</span></a>${text?`<p>${esc(text)}</p>`:''}</li>`}).join('')}</ol>`,
 [{'@type':'CollectionPage',name:'公開中の旅の目次',url:indexUrl,mainEntity:{'@type':'ItemList',itemListElement:sorted.map((c,i)=>({'@type':'ListItem',position:i+1,url:arcURL(c),name:nameFor(c)}))}},breadcrumb(headBreadcrumb)]);
for(const c of sorted) {
 const rows=group.get(c.id), url=arcURL(c), name=nameFor(c), desc=textFor(c), images=cover(rows[0]);
 const bc=[...headBreadcrumb,[name,url]];
 const coverPanel=c.coverArt||rows[0].panels.find(x=>x.src);
 emit(url,name,desc,images,'website',`<h1 class="journey-flag-label">${chapterFlags(c.id)}<span>${esc(name)}</span></h1><p>${esc(desc)}</p><figure><img src="${esc(graphic(coverPanel))}" alt="${esc(coverPanel?.alt)}"${coverPanel?.width&&coverPanel?.height?` width="${coverPanel.width}" height="${coverPanel.height}"`:''}></figure>${navbar([[indexUrl,'旅の目次'],[episodeURL(rows[0]),'最初の話を読む'],c.id==='vermeer-light'?[arcURL(c)+'gallery/','挿絵と図版']:null])}${c.id==='vermeer-light'?'<section id="cast" aria-labelledby="vermeer-cast-heading"><h2 id="vermeer-cast-heading">登場人物</h2><h3>渡瀬レン</h3><p>絵を見るために2002年のヨーロッパを巡る。ノートには、覚えたことと、じかに見えたことを分けて書く。</p><h3>マルジュ</h3><p>レンが答えを決めかけたとき、先回りしたように現れる。出会うたび、自分の目で見たものを疑いたくなる。</p><p><a href="/bpc-site/#/about">ROAD TALKの登場人物とヴィラン名鑑</a></p></section>':''}<h2>各話</h2>${c.id==='vermeer-light'?vermeerContents(rows,c):`<ol>${rows.map(e=>card(episodeURL(e),epLabel(e)+'「'+e.title+'」',e.summary)).join('')}</ol>`}`,
 [{'@type':'CollectionPage',name,url,description:short(desc),image:images.map(i=>i.url),author,mainEntity:{'@type':'ItemList',itemListElement:rows.map((e,i)=>({'@type':'ListItem',position:i+1,url:episodeURL(e),name:epName(e)}))}},breadcrumb(bc)]);
 for (let i=0;i<rows.length;i++) {
  const e=rows[i], name=epName(e), url=episodeURL(e), desc=summaryFor(e,c), images=cover(e), next=rows[i+1], prev=rows[i-1];
  const panels=e.panels.map((p,n)=>{
   const lines=(subs.get(e.id)||[]).filter(d=>d.panel===n+1);
   const cap=((e.titleEn || e.narrationInPanels) && p.captionEn?`<p lang="en">${esc(p.captionEn)}</p>${e.audioLanguage==='en'?'<audio controls preload="none" style="max-width:100%" aria-label="英語の地の文" src="${rootPath}assets/voice-adachi-one-plate-en/caption.mp3"></audio>'.replace('${rootPath}',rootPath):''}`:'')+[p.locationLabel,p.caption,p.prop?.text].filter(Boolean).map(s=>`<p>${esc(s)}</p>`).join('')+
     (p.captionEn && !(e.titleEn || e.narrationInPanels)?`<p lang="en">${esc(p.captionEn)}</p>`:'')+
     (p.narrationAudio && !e.narrationInPanels?`<p>英語ナレーション<br><audio controls preload="none" style="max-width:100%" aria-label="英語ナレーション" style="max-width:100%" src="${esc(p.narrationAudio)}"></audio></p>`:'')+
     lines.map(d=>e.localLanguage==="ja"?`<p><strong>${esc(d.speaker)}</strong>${d.en?`<br><span lang="en">${esc(d.en)}</span>`:''}<br><span lang="ja">${esc(d.ja)}</span>${d.audioAvailable === false ? '' : `<br><audio controls preload="none" style="max-width:100%" aria-label="${esc(d.speaker+(e.audioLanguage==='en'?'の英語音声':'の日本語音声'))}" src="${rootPath}assets/voice-adachi-one-plate${e.audioLanguage==='en'?'-en':''}/${ident(d.id.toLowerCase()).replace(/-l(\d+)$/,'-L$1')}.mp3"></audio>`}</p>`:`<p><strong>${esc(d.speaker)}</strong><br><span lang="en">${esc(d.en)}</span><br>${esc(d.ja)}</p>`).join('');
   return `${p.actTitle?`<h2>${esc(p.actTitle)}${p.actTitleEn?`<br><span lang="en">${esc(p.actTitleEn)}</span>`:''}</h2>`: ''}<figure><img src="${esc(graphic(p))}" alt="${esc(p.alt)}"${p.width&&p.height?` width="${p.width}" height="${p.height}"`:''}${n>0?' loading="lazy"':''} decoding="async">${cap?`<figcaption>${cap}</figcaption>`:''}</figure>`;
  }).join('');
  const links=[[arcURL(c),c.name+'編の全話'],prev?[episodeURL(prev),'前の話']:null,next?[episodeURL(next),'次の話']:null];
  const originalNarration=e.narrationInPanels && e.panels.find(p=>p.narrationAudio);
  const originalNarrationPlayer=originalNarration ? `<details><summary>この話の英語ナレーションを聞く（初回公開版）</summary><audio controls preload="none" style="max-width:100%" aria-label="この話の英語ナレーション" style="max-width:100%" src="${esc(originalNarration.narrationAudio)}"></audio>${originalNarration.narrationRecordingText?`<p lang="en">${esc(originalNarration.narrationRecordingText)}</p>`:''}</details>` : '';
  const body=e.artJourney?vermeerReader(e,c,subs.get(e.id)||[],{next,prev}):`<article class="road-static-reading"><header><p class="journey-flag-label">${chapterFlags(c.id)}<span>${esc(c.name)}・${esc(epLabel(e))}</span></p><h1>${esc(e.title)}</h1>${e.titleEn?`<p lang="en"><strong>${esc(e.titleEn)}</strong></p><p lang="en">${esc(e.summaryEn)}</p><p>英語と日本語で読めます。台詞の音声は英語です。</p>`:''}<p>${esc(e.summary)}</p>${rewriteLink(e)}${navbar(links)}</header><section aria-label="漫画">${panels}${originalNarrationPlayer}</section>${e.endCardEn?`<p class="comic-afterword" lang="en">${esc(e.endCardEn)}</p>${e.audioLanguage==='en'?'<audio controls preload="none" style="max-width:100%" aria-label="結びの英語音声" src="${rootPath}assets/voice-adachi-one-plate-en/end.mp3"></audio>'.replace('${rootPath}',rootPath):''}`:''}${e.endCard?`<p class="comic-afterword">${esc(e.endCard)}</p>`: ''}${renderBackpackersInterlude(e)}${e.fictionNoteEn?`<p lang="en">${esc(e.fictionNoteEn)}</p>`:''}${e.fictionNote?`<p>${esc(e.fictionNote)}</p>`:''}${e.studyExpressions?.length ? `<section aria-label="場面をもとにした旅の英語"><h2>場面をもとにした旅の英語</h2><ul>${e.studyExpressions.map(x=>`<li><span lang="en">${esc(x.en)}</span><br>${esc(x.ja)}</li>`).join('')}</ul></section>`:''}${navbar(links)}</article>`;
  emit(url,name,desc,images,'article',body,[{'@type':'Article',headline:e.title,name,url,mainEntityOfPage:url,description:short(desc),image:images.map(i=>i.url),inLanguage:(e.titleEn||e.narrationInPanels)?['ja','en']:'ja',author,isPartOf:{'@type':'CreativeWorkSeries',name:nameFor(c),url:arcURL(c)},position:e.chapterNumber},breadcrumb([...bc,[epLabel(e)+'「'+e.title+'」',url]])]);
 }
}
const registry={journeys:sorted.map(c=>c.id),episodes:Object.fromEntries([...byEpisode.values()].map(e=>[e.id,e.countryId]))};
generated.set('data/public-pages.mjs','// Generated by scripts/build-public-pages.mjs. Published routes only.\nexport const publicPages = '+JSON.stringify(registry)+';\n');
// Hand-written static notes are public canonical pages, not journey or episode IDs.
const betweenUsRoot='journeys/between-us/';
const betweenUsRoutes=[betweenUsRoot, ...Array.from({length:12},(_,i)=>betweenUsRoot+'between-us-'+String(i+1).padStart(2,'0')+'/'), 'notes/ishinomaki/'];
const staticNotes=['notes/batman-mask/','journeys/vermeer-light/gallery/', ...shadowRoutes, ...betweenUsRoutes];
for(const rel of staticNotes){
  const file=path.join(rel,'index.html');
  const source=path.join(root,file), dest=path.join(out,file);
  if(!fs.existsSync(source))throw Error('Missing static note: '+rel);
  if(source!==dest)generated.set(file,fs.readFileSync(source));
}
const noteUrls=staticNotes.map(rel=>new URL(rel,base).href);
const siteURLs=[base,...allPages.map(p=>p.url),...noteUrls];
if(new Set(siteURLs).size!==siteURLs.length)throw Error('Duplicate canonical');
const siteXML=`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n  <url><loc>${base}</loc></url>\n${allPages.map(p=>`  <url><loc>${esc(p.url)}</loc><image:image><image:loc>${esc(p.images.at(-1).url)}</image:loc></image:image></url>`).join('\n')}\n${noteUrls.map(u=>`  <url><loc>${esc(u)}</loc>${shadowLinks.has(u)?'<lastmod>2026-12-15</lastmod>':''}</url>`).join('\n')}\n</urlset>\n`;
generated.set('sitemap.xml',siteXML);
const analytics=fs.readFileSync(path.join(root,'mina-analytics.js'),'utf8');
const routeDeclaration=/const routes=new Set\(\[[^\n]*\]\);/g;
if([...analytics.matchAll(routeDeclaration)].length!==1)throw Error('Missing or ambiguous MINA route list');
generated.set('mina-analytics.js', analytics.replace(routeDeclaration,
  'const routes=new Set('+JSON.stringify(siteURLs.map(url=>new URL(url).pathname))+');'));
for(const rel of Object.keys(preserved.routes)){
  if(!generated.has(rel))throw Error('Previously published adjusted page missing: '+rel);
}
if(fs.existsSync(path.join(root,'sitemap.xml'))){
  const before=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
  for(const m of before.matchAll(/<loc>([^<>]+)<\/loc>/g)){
    if(!siteURLs.includes(m[1].replace(/&amp;/g,'&')))throw Error('Previously published URL missing: '+m[1]);
  }
}
for(const [rel,data] of generated){
  const output=path.join(out,rel);
  fs.mkdirSync(path.dirname(output),{recursive:true});
  fs.writeFileSync(output,data);
}
const manifest={home:base,journeyCount:sorted.length,episodeCount:byEpisode.size,pages:allPages, notes:noteUrls, sitemapCount:siteURLs.length};
if(flags.has('--report'))fs.writeFileSync(flags.get('--report'),JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({journeyCount:manifest.journeyCount,episodeCount:manifest.episodeCount,sitemapCount:manifest.sitemapCount}));
