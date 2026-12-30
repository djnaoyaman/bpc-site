from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlsplit
import mimetypes
import os
import io
import re
import wave
# In-memory silent PCM fixture; never written or published.
qa_audio_path='/bpc-site/rewrite/__qa_audio__.wav'
qa_buffer=io.BytesIO()
with wave.open(qa_buffer,'wb') as w:
 w.setnchannels(1);w.setsampwidth(2);w.setframerate(16000);w.writeframes(bytes(16000))
qa_audio=qa_buffer.getvalue()
audio_types={'.wav':'audio/wav','.mp3':'audio/mpeg','.ogg':'audio/ogg','.m4a':'audio/mp4'}
def media_response(r,data,mime):
 headers={'Accept-Ranges':'bytes'}
 requested=r.request.headers.get('range')
 if requested:
  m=re.fullmatch(r'bytes=(\d*)-(\d*)',requested)
  if not m or not any(m.groups()):
   return r.fulfill(status=416,headers={'Content-Range':f'bytes */{len(data)}'})
  left,right=m.groups()
  start=int(left) if left else max(0,len(data)-int(right))
  end=min(int(right),len(data)-1) if left and right else len(data)-1
  if start>end:
   return r.fulfill(status=416,headers={'Content-Range':f'bytes */{len(data)}'})
  headers['Content-Range']=f'bytes {start}-{end}/{len(data)}'
  return r.fulfill(status=206,body=data[start:end+1],headers=headers,content_type=mime)
 return r.fulfill(status=200,body=data,headers=headers,content_type=mime)
def exercise_audio(page,locator,seconds):
 # Muted machine playback is a decoder/clock test, not audible review.
 # Trusted click handles WebKit user activation.
 locator.evaluate("""(a,seconds)=>{
   const t=document.createElement('button');t.id='qa-play-trigger';t.textContent='QA play';
   t.style.cssText='position:fixed;bottom:4px;right:4px;z-index:2147483647';
   t.addEventListener('click',()=>{
     a.muted=true;let timer;
     t.result=Promise.race([
       (async()=>{
         await a.play();
         while(a.currentTime<Math.min(.08,seconds*.4)&&!a.error&&!a.ended)
           await new Promise(resolve=>setTimeout(resolve,20));
         return {duration:a.duration,time:a.currentTime,error:a.error?.code||0};
       })(),
       new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('audio playback timed out '+a.src)),9000)})
     ]).catch(e=>({duration:0,time:0,error:String(e)})).finally(()=>{clearTimeout(timer);a.pause()});
   },{once:true});
   document.body.append(t);
 }""",seconds)
 trigger=page.locator('#qa-play-trigger')
 try:
  trigger.click(timeout=2500)
  result=trigger.evaluate('t=>t.result',timeout=12000)
 finally:
  trigger.evaluate('t=>t.remove()')
 assert result['error']==0 and abs(result['duration']-seconds)<=max(.25,seconds*.04),result
 assert result['time']>=min(.08,seconds*.4),result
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
  if u.path==qa_audio_path:return media_response(r,qa_audio,'audio/wav')
  p=(root/u.path[len('/bpc-site/'):]).resolve()
  if root not in p.parents and p!=root:return r.abort()
  if p.is_dir():p=p/'index.html'
  if not p.is_file():
   if p.suffix in ('.mjs','.js'):miss.append(str(p))
   return r.abort()
  if p.suffix.lower() in audio_types:return media_response(r,p.read_bytes(),audio_types[p.suffix.lower()])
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
 # Verify all published audio episode mappings, with bounded playback coverage.
 reader.evaluate("""path=>{
   const a=document.createElement('audio');a.id='qa-audio';a.src=path;
   document.body.append(a);
 }""",qa_audio_path)
 exercise_audio(reader,reader.locator('#qa-audio'),.5)
 reader.locator('#qa-audio').evaluate('a=>a.remove()')
 audio_episodes=[ep for ep in entries if ep['media']['audio']]
 audio_count=sum(len(ep['recording']['lines']) for ep in audio_episodes)
 assert len(audio_episodes)==stats['newAudio']
 if audio_episodes:
  reader.goto(readroot,wait_until='domcontentloaded')
  reader.locator('[name=stage][value=audio]').check()
  assert reader.locator('.episodes a').count()==len(audio_episodes)
  reader.locator('[name=stage][value=all]').check()
 played=0
 for ep in audio_episodes:
  id=ep['id']
  reader.goto(readroot+'#'+id,wait_until='domcontentloaded')
  reader.wait_for_function("title=>document.querySelector('.episode-heading h1')?.textContent===title",arg=ep['title'])
  lines=[l for scene in ep['scenes'] for l in scene['lines']]
  clips=ep['recording']['lines']
  players=reader.locator('.dialogue audio')
  assert len(lines)==len(clips)==players.count(),id
  actual=players.evaluate_all("""nodes=>nodes.map(a=>{
   const d=a.closest('.dialogue');return [a.getAttribute('src'),a.getAttribute('aria-label'),
    d.querySelector('.speaker').textContent,d.querySelector('p[lang=en]').textContent,
    d.querySelector('p[lang=ja]').textContent,a.controls]
  })""")
  assert actual==[['./'+c['path'],l['speaker']+'の英語音声',l['speaker'],l['en'],l['ja'],True]
                  for c,l in zip(clips,lines)],id
  selected=range(len(clips)) if audio_count<=96 else sorted({0,len(clips)-1})
  for i in selected:
   try:exercise_audio(reader,players.nth(i),clips[i]['seconds'])
   except Exception as e:raise AssertionError(f"Browser playback failed {id} {clips[i]['lineId']}") from e
   played+=1
 print(f'PASS technical audio {engine}: fixture, {len(audio_episodes)} episodes / {audio_count} line mappings / {played} real browser play tests (not audible review)',flush=True)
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
