'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const host='https://djnaoyaman.github.io',prefix='/bpc-site/',consent='mina:consent:road_talk:v1';
const paths=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
const allowed=new Set(paths),loader=read('mina-analytics.js');
function target(){return {listeners:{},addEventListener(e,fn){(this.listeners[e]??=[]).push(fn)},fire(e,arg={}){(this.listeners[e]||[]).forEach(fn=>fn(arg))},append(...xs){(this.elements??=[]).push(...xs)},setAttribute(k,v){this[k]=v},focus(){},textContent:''}}
function store(entries={}){return {entries,getItem(k){return this.entries[k]??null},setItem(k,v){this.entries[k]=v}}}
function mock(url,config={}){
 const location=new URL(url,host),p=location.pathname.replace(/\/index\.html$/,'/'),panel=target(),tags=[];
 const {marker=allowed.has(p)?p:null,canonical=allowed.has(p)?host+p:null,hasPanel=true,cookie='',prerendering=false,iframe=false,...envConfig}=config;
 const doc=Object.assign(target(),{cookie,prerendering,currentScript:{getAttribute(){return marker}},
  head:{appendChild(s){tags.push(s)}},
  querySelector(x){return x==='[data-mina-consent]'?(hasPanel?panel:null):x==='link[rel="canonical"]'?{getAttribute(){return canonical}}:null},
  createElement(tag){return Object.assign(target(),{tag})}});
 const env=Object.assign(target(),{URL,URLSearchParams,location,document:doc,navigator:{},localStorage:store({[consent]:'granted'}),sessionStorage:store()},envConfig);
 env.window=env.self=env;env.top=iframe?{}:env;
 vm.createContext(env);vm.runInContext(loader,env);vm.runInContext(loader,env);
 const events=()=>JSON.parse(JSON.stringify((env.dataLayer||[]).filter(x=>x[0]==='event').map(x=>[x[1],x[2]])));
 return {env,doc,panel,events,tags};
}
const ids=new Set();
for(const p of [...paths,prefix+'index.html']){
 const s=mock(p+'?utm_source=PRIVATE_VALUE#PRIVATE_VALUE');
 assert.equal(s.tags.length,1,p);assert.equal(s.tags[0].src,'https://www.googletagmanager.com/gtm.js?id=GTM-5C8NB8QH');
 assert.equal(s.tags[0].referrerPolicy,'no-referrer');
 for(const e of ['pageshow','popstate','hashchange','storage'])s.env.fire(e);s.doc.fire('visibilitychange');
 assert.equal(s.events().length,1,p);
 const [name,data]=s.events()[0];assert.equal(name,'page_view');assert.equal(data.site_id,'road_talk');
 assert.equal(data.site_category,'travel');assert.equal(data.content_group,'comic');
 assert.equal(data.page_location,host+p.replace(/\/index\.html$/,'/'));assert.equal(data.page_referrer,'');assert.equal(data.send_to,'G-H8FLV1B8H1');
 assert.equal(s.env.dataLayer[0][2].ad_storage,'denied');assert.equal(s.env.dataLayer[1][1].send_page_view,false);
 assert(!JSON.stringify(s.env.dataLayer).includes('PRIVATE_VALUE'));ids.add(data.content_id);
}
assert.equal(ids.size,paths.length);
const excluded=[
 [prefix+'404.html'],[prefix+'arcs/not-approved.html'],[prefix+'arcs/vermeer-light.html'],[prefix+'arcs/vermeer-shadow.html'],
 [prefix+'episodes/not-approved.html',{marker:prefix,canonical:host+prefix}],
 ['/'],['/kpp/'],['https://example.invalid'+prefix],
 [prefix,{marker:null}],[prefix,{canonical:null}],[prefix,{hasPanel:false}],[prefix,{iframe:true}],
 [prefix+'?q=PRIVATE_VALUE'],[prefix+'?search=PRIVATE_VALUE'],[prefix+'?keyword=PRIVATE_VALUE'],[prefix+'?query=PRIVATE_VALUE'],
 [prefix+'?mina_no_track=1'],[prefix+'?mina_internal=1'],[prefix+'?qa=1'],[prefix+'?gtm_debug=x'],[prefix+'?preview=1'],[prefix+'#test'],
 [prefix,{navigator:{webdriver:true}}],[prefix,{navigator:{userAgent:'CodexBrowser'}}],[prefix,{navigator:{userAgent:'HeadlessChrome'}}],
 [prefix,{navigator:{globalPrivacyControl:true}}],[prefix,{navigator:{doNotTrack:'1'}}],[prefix,{'ga-disable-G-H8FLV1B8H1':true}],
 [prefix,{'ga-disable-G-OLDTEST00':true}],[prefix,{localStorage:store()}],[prefix,{localStorage:store({[consent]:'denied'})}],
 [prefix,{localStorage:store({[consent]:'granted','mina:production':'1'})}],
 [prefix,{localStorage:store({[consent]:'granted',analytics_consent:'denied'})}],
 [prefix,{sessionStorage:store({mina_internal:'1'})}],[prefix,{cookie:'mina_internal=1'}],[prefix,{localStorage:{getItem(){throw Error('denied')}}}],
 [prefix,{prerendering:true}],[prefix,{gtag(){throw Error('legacy present')}}]
];
for(const [p,c] of excluded){const s=mock(p,c);assert.equal(s.tags.length,0,p);assert.equal(s.events().length,0,p);assert.equal(s.env.dataLayer,undefined,p)}
const s=mock(prefix,{localStorage:store()});s.panel.elements[0].fire('click');
const [yes,no]=s.panel.elements[1].elements.filter(x=>x.tag==='button');assert.equal(s.events().length,0);yes.fire('click');assert.equal(s.events().length,1);
no.fire('click');assert(s.env['ga-disable-G-H8FLV1B8H1']);s.env.fire('pageshow');assert.equal(s.events().length,1);
const st=mock(prefix);st.env.localStorage.setItem(consent,'denied');st.env.fire('storage');assert(st.env['ga-disable-G-H8FLV1B8H1']);
const failure=mock(prefix);failure.tags[0].onerror();assert(failure.env['ga-disable-G-H8FLV1B8H1']);
const pre=mock(prefix,{prerendering:true});pre.doc.prerendering=false;pre.doc.fire('prerenderingchange');assert.equal(pre.events().length,1);
console.log('PASS',paths.length,'approved pages; '+excluded.length+' exclusions, consent, withdrawal, prerender, one PV, sanitized values; no network');
for (const key of ['PREVIEW','gtm_preview','gtm_auth','TeSt','qa','debug','mina_internal','mina_no_track','gtm_debug','release']) {
 for (const form of ['?','#/read/anything?']) for (const move of [true,false]){
  const href=prefix+form+key+'=1';
  const st=mock(move?prefix:href,move?{localStorage:store()}:{}),e=st.env;
  if(move){ e.location.href=host+href; e.localStorage.setItem(consent,'granted'); }
  e.fire('road:before-url');e.location.href=host+paths[5];e.fire('road:after-url');e.fire('hashchange');
  assert.deepEqual([st.tags.length,st.events().length],[0,0],href);
  const second=mock(paths[4],{sessionStorage:e.sessionStorage});assert.equal(second.tags.length,0,href)
 }
}
const spa=mock(prefix);
for(const p of [paths[2],paths[3],paths[2]]) {
 spa.env.fire('road:before-url');spa.env.location.href=host+p;spa.env.fire('road:after-url');spa.env.fire('hashchange');
}
assert.deepEqual(spa.events().map(e=>e[1].page_location),[prefix,paths[2],paths[3],paths[2]].map(x=>host+x));
for(const bad of ['rewrite/','rewrite/costumes.html','noir/01/','404.html','#/missing','#/explore?q=PRIVATE_VALUE','?Q=PRIVATE_VALUE']){
 spa.env.location.href=host+prefix+bad;spa.env.fire('hashchange');assert.equal(spa.events().length,4);
}
console.log('PASS 40 latched exclusions across SPA and reload, 4 canonical views, 7 suppressed moves')
