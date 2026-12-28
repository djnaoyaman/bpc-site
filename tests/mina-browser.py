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
 b.close()
