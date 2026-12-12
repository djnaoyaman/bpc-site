import {chapterFlags} from './journey-map.mjs?v=vermeer-light-1';
import {arcPath,episodePath} from './public-paths.mjs?v=1';
import {roadImage} from './image-origin.mjs?v=vermeer10';
const html=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pair=(en,ja,c='')=>`<p lang="en"${c?' class="'+c+'"':''}>${html(en)}</p><p lang="ja" data-v-ja${c?' class="'+c+'"':''}>${html(ja)}</p>`;
const source=(p,a)=>`<figcaption class="v-art-credit"><strong lang="en">${html(a.title)} · ${html(a.artist)}</strong><span lang="ja" data-v-ja>《${html(a.titleJa)}》${a.kind==='full'?' 全図':' 細部'}</span><span>${html(a.credit)} · <a href="${html(a.record)}">所蔵館</a> · <a href="${html(a.original)}">図版の出典</a> · <a href="${html(a.rights)}">${html(a.rightsText)}</a></span>${pair(a.note,a.noteJa,'v-art-note')}</figcaption>`;
const img=(p,i)=>`<img src="${html(roadImage(p.src))}" width="${p.width}" height="${p.height}" alt="${html(p.alt)}"${i>0?' loading="lazy"':' fetchpriority="high"'} decoding="async">`;
const comic=(e,p,i,lines)=>`<section class="v-panel" aria-label="Panel ${i+1}" id="vermeer-panel-${i+1}"><p class="v-kicker">PANEL ${String(i+1).padStart(2,'0')}</p><figure class="${p.artwork?'v-full-work':''}">${img(p,i)}${p.artwork?source(p,p.artwork):''}</figure>${p.detail?`<figure class="v-work-detail">${img(p.detail,1)}${source(p.detail,p.detail.artwork)}</figure>`:''}${pair(p.captionEn,p.caption,'transcript-note')}${lines.filter(l=>l.panel===i+1).map(l=>`<div class="v-dialogue"><span class="v-speaker">${html(l.speaker)}</span>${pair(l.en,l.ja)}</div>`).join('')}</section>`;
export function vermeerReader(e,c,lines,{next=null,prev=null,interactive=false}={}){
 const epLink=(p,label)=>p?`<a href="${episodePath(c.id,p.id)}">${label}：${html(p.title)}</a>`:'';
 const nav=`<nav class="v-nav" aria-label="前後の話"><a href="${arcPath(c.id)}">「${html(c.title)}」の目次</a>${epLink(prev,'前の話')}${epLink(next,'次の話')}</nav>`;
 return `<article class="wrap vermeer-light" data-vermeer-reader><header class="reader-heading"><nav class="v-nav" aria-label="現在の位置"><a href="/bpc-site/">ROAD TALK</a><a href="${arcPath(c.id)}">${html(c.title)}</a></nav><p class="v-kicker journey-flag-label">${chapterFlags(c.id)} <span>${html(e.placeEn)} · ${html(e.dateEn)} · EPISODE ${String(e.chapterNumber).padStart(2,'0')}</span></p><h1 lang="en">${html(e.titleEn)}</h1><p lang="ja" class="v-jp-title">${html(e.title)}</p>${pair(e.summaryEn,e.summary,'reader-description')}<div class="comic-controls">${interactive?'<button type="button" data-v-toggle class="switch-button" aria-pressed="false" aria-controls="v-translated-content">和訳 OFF</button><button type="button" class="switch-button" data-road-share>この話を共有</button>':''}</div><p class="transcript-note">漫画を先行公開しています。英語音声はまだありません。</p></header><div id="v-translated-content"><section aria-label="漫画" class="v-story">${e.panels.map((p,i)=>comic(e,p,i,lines)).join('')}<section class="v-closing" aria-label="結び">${pair(e.endCardEn,e.endCard,'comic-afterword')}</section></section></div><p class="transcript-note">${html(e.fictionNote)}</p>${nav}<p><a href="${html(e.assetGallery||c.mediaGallery)}">挿絵と図版のギャラリー</a></p>${e.sources?.length?`<details class="v-art-credit"><summary>時代・所蔵の資料</summary><ul>${e.sources.map(s=>`<li><a href="${html(s.url)}">${html(s.label)}</a></li>`).join('')}</ul></details>`:''}</article>`;
}
export function bindVermeerReader(root){
 const page=root.querySelector('[data-vermeer-reader]');
 const toggle=page?.querySelector('[data-v-toggle]');
 if(!page||!toggle)return;
 const apply=(on)=>{page.querySelectorAll('[data-v-ja]').forEach(e=>{e.hidden=!on});toggle.setAttribute('aria-pressed',String(on));toggle.textContent='和訳 '+(on?'ON':'OFF');};
 apply(false);
 toggle.addEventListener('click',()=>apply(toggle.getAttribute('aria-pressed')!=='true'));
}
