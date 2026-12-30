from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlsplit
import mimetypes
import os
root=Path(__file__).resolve().parent.parent
host='https://offline.invalid'
prefix=host+'/bpc-site/'
with sync_playwright() as pw:
 engine=os.environ.get('MINA_BROWSER','webkit')
 if engine not in {'chromium','webkit'}:raise ValueError(engine)
 b=getattr(pw,engine).launch()
 ctx=b.new_context(service_workers='block',viewport={'width':390,'height':844})
 tags=[];errors=[];miss=[]
 def route(r):
  u=urlsplit(r.request.url)
  if u.hostname=='mock-gtm.invalid':
   tags.append(u.query);return r.fulfill(status=200,body='',content_type='text/javascript')
  if u.hostname!='offline.invalid' or not u.path.startswith('/bpc-site/'):return r.abort()
  p=(root/u.path[len('/bpc-site/'):]).resolve()
  if root not in p.parents and p!=root:return r.abort()
  if p.is_dir():p=p/'index.html'
  if not p.is_file():
   if p.suffix in ('.mjs','.js'):miss.append(str(p))
   return r.abort()
  data=p.read_bytes().replace(b'https://djnaoyaman.github.io',host.encode()).replace(b'https://www.googletagmanager.com',b'https://mock-gtm.invalid')
  r.fulfill(status=200,body=data,content_type=('text/javascript' if p.suffix in ('.js','.mjs') else mimetypes.guess_type(p)[0] or 'application/octet-stream'))
 ctx.route('**/*',route)
 ctx.add_init_script("""Object.defineProperty(navigator,'webdriver',{get:()=>false});Object.defineProperty(navigator,'userAgent',{get:()=>'Offline fixture'});""")
 p=ctx.new_page()
 p.on('pageerror',lambda e:errors.append(str(e)[:150]))
 def go(x):
  p.goto(prefix+x,wait_until='load',timeout=12000);p.wait_for_timeout(100)
 def events():return p.evaluate("()=> (window.dataLayer||[]).filter(x=>x[0]==='event').map(x=>x[2].page_location)")
 go('journeys/sg/')
 assert not events() and not tags
 p.locator('.mina-choice').first.click(timeout=2500)
 p.locator('.mina-choice').nth(1).click(timeout=2500)
 p.wait_for_timeout(100)
 print('opt in',tags,events(),errors[:2],miss[:2],flush=True)
 assert events()==[prefix+'journeys/sg/'] and len(tags)==1
 p.evaluate("location.hash='#/read/sg-01'")
 p.wait_for_timeout(300)
 print('SPA',p.url,events(),flush=True)
 assert events()==[prefix+'journeys/sg/',prefix+'journeys/sg/sg-01/']
 p.locator('.mina-choice').first.click(timeout=2500)
 p.locator('.mina-choice').nth(2).click(timeout=2500)
 p.evaluate("location.hash='#/read/sg-02'")
 p.wait_for_timeout(150)
 assert len(events())==2
 go('journeys/vermeer-shadow/vermeer-shadow-24/')
 assert not events() and len(tags)==1
 p.evaluate("localStorage.setItem('mina:consent:road_talk:v1','granted')")
 go('journeys/vermeer-shadow/')
 assert len(events())==1
 for routeName in ('404.html','rewrite/','rewrite/costumes.html'):
  go(routeName)
  assert not events() and len(tags)==2
 for key in ['PREVIEW','gtm_preview','gtm_auth','TEST','qa','debug','mina_internal']:
  for query in ['?'+key+'=1#/read/sg-01','#/explore?country=sg&'+key+'=1']:
   p.evaluate("localStorage.removeItem('mina:production')")
   p.close()
   p=ctx.new_page()
   p.on('pageerror',lambda e:errors.append(str(e)[:150]))
   go(query)
   p.evaluate("location.hash='#/read/sg-02'")
   p.wait_for_timeout(100)
   assert not events() and len(tags)==2,(query,p.url,events())
   go('journeys/sg/')
   assert not events() and len(tags)==2
 p.evaluate("localStorage.removeItem('mina:production')")
 p.close()
 p=ctx.new_page()
 p.on('pageerror',lambda e:errors.append(str(e)[:150]))
 go('noir/01/')
 p.wait_for_timeout(400)
 print('redirect',p.url,events(),p.evaluate("()=>[localStorage.getItem('mina:production'),sessionStorage.getItem('mina:road_talk:exclude'),localStorage.getItem('mina:consent:road_talk:v1')]") )
 assert events()==[prefix+'journeys/sg/sg-01/']
 print('PASS offline '+engine+' 14 exclusions, 3 disallowed documents, SPA opt-in/out, sequel. Missing JS',list(set(miss))[:3],'errors',errors[:2])
 assert not errors,errors
 assert not miss,miss
 # Revised reader, independent fresh storage. Actual browser DOM and image decode
 # at the same public path, with every external request still blocked.
 import json
 manuscript=json.loads((root/'rewrite/data.mjs').read_text(encoding='utf-8').split('export default ',1)[1].strip().removesuffix(';'))
 entries=manuscript['episodes']
 stats=json.loads((root/'rewrite/status.json').read_text(encoding='utf-8'))
 byid={e['id']:e for e in entries}
 assert len(entries)==len(byid)==stats['episodes']==332
 qa=b.new_context(service_workers='block',viewport={'width':390 if engine=='webkit' else 1280,'height':844},has_touch=engine=='webkit')
 qa.route('**/*',route)
 reader=qa.new_page()
 reader_errors=[]
 reader.on('pageerror',lambda e:reader_errors.append(str(e)))
 readroot=prefix+'rewrite/'
 reader.goto(readroot,wait_until='domcontentloaded')
 reader.locator('#search').wait_for()
 assert reader.locator('.episodes a').count()==332
 assert reader.locator('#matches').inner_text()=='332話'
 reader.locator('[name=stage][value=manga]').check()
 assert reader.locator('.episodes a').count()==stats['newManga']
 reader.locator('[name=stage][value=script]').check()
 assert reader.locator('.episodes a').count()==sum(e['status']=='script' and not e.get('art') and not e['media']['audio'] for e in entries)
 reader.locator('[name=stage][value=all]').check()
 reader.locator('#search').fill('第99話')
 assert reader.locator('.episodes a').count()==1
 assert reader.locator('.episodes a').first.get_attribute('href')=='#eg-01'
 reader.locator('.episodes a').first.click()
 reader.wait_for_function("title=>document.querySelector('.episode-heading h1')?.textContent===title",arg=byid['eg-01']['title'])
 assert reader.url==readroot+'#eg-01'
 assert reader.locator('.episode-heading h1').inner_text()==byid['eg-01']['title']
 # Preserve bookmarks and saved phrases from the classic reader.
 prior={'bpc:v1:read-episodes':'["sg-01"]','bpc:v1:saved-phrases':'["test-phrase"]'}
 reader.evaluate('(values)=>Object.entries(values).forEach(([key,value])=>localStorage.setItem(key,value))',prior)
 reader.locator('#read-toggle').click()
 assert reader.locator('#read-toggle').get_attribute('aria-pressed')=='true'
 reader.locator('#translation').click()
 assert reader.locator('.translation:visible').count()==0
 reader.reload(wait_until='domcontentloaded')
 reader.locator('#read-toggle').wait_for()
 assert reader.locator('#read-toggle').get_attribute('aria-pressed')=='true'
 assert reader.locator('#translation').get_attribute('aria-pressed')=='false'
 assert reader.evaluate('(keys)=>keys.map(k=>localStorage.getItem(k))',list(prior))==list(prior.values())
 reader.locator('#translation').click()
 # Sample at the first/last, chapter boundaries and latest approved panels.
 panels=0
 selection=['sg-01','th-12','kh-01','in-14','vn-01','np-12','tr-12','ma-11','ma-12','eg-01','eg-02','mx-05','neva-08','es-01']
 for id in selection:
  ep=byid[id]
  reader.goto(readroot+'#'+id,wait_until='domcontentloaded')
  reader.wait_for_function("title=>document.querySelector('.episode-heading h1')?.textContent===title",arg=ep['title'])
  assert reader.locator('.episode-heading h1').inner_text()==ep['title'],id
  assert reader.evaluate('document.documentElement.scrollWidth <= innerWidth+2'),id
  assert reader.locator('.scene-narration').all_text_contents()==[s['text'] for s in ep['scenes']],id
  shown=reader.locator('.dialogue').evaluate_all("""nodes=>nodes.map(n=>[
    n.querySelector('.speaker').textContent,n.querySelector('p[lang=en]').textContent,
    n.querySelector('p[lang=ja]').textContent])""")
  assert shown==[[l['speaker'],l['en'],l['ja']] for s in ep['scenes'] for l in s['lines']],id
  i=ep['number']-1
  expected=[x['id'] for x in entries[max(0,i-1):i]+entries[i+1:i+2]]
  assert reader.locator('.prev-next a').evaluate_all("nodes=>nodes.map(n=>n.getAttribute('href'))")==['#'+x for x in expected],id
  assert reader.locator('.view-controls a').first.get_attribute('href')=='../journeys/'+ep['countryId']+'/'+id+'/',id
  assert reader.locator('audio').count()==len(ep.get('recording',{}).get('lines',[])),id
  if ep['media']['manga']:
   # Decode all reviewed panels of the representative episodes at native size.
   art=[p for scene in ep['art']['scenes'] for p in scene]
   actual=reader.locator('.art-panel img').evaluate_all("""async nodes=>Promise.all(nodes.map(async n=>{
     n.loading='eager';await n.decode();
     return [n.getAttribute('src'),n.getAttribute('alt'),n.naturalWidth,n.naturalHeight]
    }))""")
   assert actual==[['./'+p['path'],p['alt'],p['width'],p['height']] for p in art],id
   panels+=len(art)
 # Revisit a chapter boundary by the real interactive pager.
 reader.goto(readroot+'#ma-12',wait_until='domcontentloaded')
 reader.wait_for_function("title=>document.querySelector('.episode-heading h1')?.textContent===title",arg=byid['ma-12']['title'])
 reader.locator('.prev-next a').last.click()
 reader.wait_for_function("title=>document.querySelector('.episode-heading h1')?.textContent===title",arg=byid['eg-01']['title'])
 assert reader.url==readroot+'#eg-01'
 assert reader.locator('.episode-heading h1').inner_text()==byid['eg-01']['title']
 reader.locator('.prev-next a').first.click()
 reader.wait_for_function("title=>document.querySelector('.episode-heading h1')?.textContent===title",arg=byid['ma-12']['title'])
 assert reader.url==readroot+'#ma-12'
 viewer=reader.locator('.panel-open').first
 viewer.click()
 dialog=reader.get_by_role('dialog',name='漫画のコマ')
 dialog.wait_for(state='visible')
 dialog.locator('.panel-viewport img').wait_for()
 dialog.get_by_role('button',name='次のコマ').click()
 dialog.locator('.panel-viewport img').wait_for()
 assert '2 /' in dialog.locator('.panel-position').inner_text()
 dialog.get_by_role('button',name='閉じる').click()
 dialog.wait_for(state='hidden')
 assert reader.url==readroot+'#ma-12'
 assert not reader_errors,reader_errors
 assert not miss,miss
 print(f'PASS BPC reader {engine}: 332 index IDs, {len(selection)} full bilingual DOM samples, {panels} decoded panels, chapter pager, progress/translation, viewer, legacy storage',flush=True)
 qa.close()

 b.close()
