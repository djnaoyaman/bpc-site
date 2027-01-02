"""BPC public reader smoke/regression on the exact deployed SHA.
Technical playback is not an independent listening review.
"""
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import os
import re
import subprocess
import time
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from playwright.sync_api import Error as PlaywrightError, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
REPO = 'djnaoyaman/bpc-site'
ORIGIN = 'https://djnaoyaman.github.io'
READ = ORIGIN + '/bpc-site/rewrite/'
SHA = os.environ['GITHUB_SHA']
assert os.environ['GITHUB_REPOSITORY'] == REPO
assert os.environ['GITHUB_EVENT_NAME'] == 'push'
assert re.fullmatch(r'[0-9a-f]{40}', SHA)
manifest_path = 'editorial/rewrite/release-manifest.json'
manifest = json.loads((ROOT/manifest_path).read_text(encoding='utf-8'))['episodes']
previous = {}
base = os.environ.get('BASE_SHA', '')
if re.fullmatch(r'[0-9a-f]{40}', base):
    try:
        previous = json.loads(subprocess.check_output(
            ['git', 'show', base+':'+manifest_path], cwd=ROOT, text=True))['episodes']
    except (subprocess.CalledProcessError, ValueError, KeyError):
        pass  # missing base means check all releases
local_data = (ROOT/'rewrite/data.mjs').read_text(encoding='utf-8')
entries = json.loads(local_data.split('export default ',1)[1].strip().removesuffix(';'))['episodes']
byid = {e['id']:e for e in entries}
assert len(entries) == len(byid) == 332
core_paths = {'/bpc-site/rewrite/':'rewrite/index.html',
              '/bpc-site/rewrite/reader.mjs':'rewrite/reader.mjs',
              '/bpc-site/rewrite/data.mjs':'rewrite/data.mjs',
              '/bpc-site/rewrite/reader.css':'rewrite/reader.css'}
core_hash = {url: hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
             for url,p in core_paths.items()}
api = 'https://api.github.com/repos/'+REPO+'/actions/runs?event=dynamic&branch=main&per_page=20'
req = Request(api,headers={'Authorization':'Bearer '+os.environ['GH_TOKEN'],
                           'Accept':'application/vnd.github+json'})
for _ in range(72):
    with urlopen(req,timeout=15) as f:
        pages = [x for x in json.load(f)['workflow_runs'] if x['name']=='pages build and deployment']
    if any(x['head_sha']==SHA for x in pages):
        assert pages[0]['head_sha']==SHA, 'This deploy was superseded'
        if pages[0]['status']=='completed':
            assert pages[0]['conclusion']=='success', pages[0]['html_url']
            print('Exact Pages deployment', SHA, pages[0]['html_url'],flush=True)
            break
    time.sleep(10)
else:
    raise SystemExit('Pages deployment not complete for '+SHA)

def permitted(route):
    u = urlsplit(route.request.url)
    # Allow the specific BPC site and its already published logo. Block analytics and other network.
    if u.scheme=='https' and u.netloc=='djnaoyaman.github.io' and (
        u.path.startswith('/bpc-site/') or u.path=='/bpc-images/assets/road-talk.svg'):
        route.continue_()
    else:
        route.abort()

def verify_full_audio(request,engine,eid,asset,src):
    # Retry only transient HTTP responses on the unchanged URL. A bad SHA,
    # partial response, redirect or wrong media type fails immediately.
    for attempt in range(3):
        try:
            full=request.get(src,max_redirects=0,timeout=20000)
        except PlaywrightError as exc:
            # A connection reset before response headers has no HTTP status.
            reason = str(exc).splitlines()[0]
            if attempt == 2 or not re.search(r'\bECONNRESET\b', reason):
                raise
            print('BPC reset before full audio response', engine, eid,
                  asset['lineId'], src, reason, attempt + 1, flush=True)
            time.sleep((1,3)[attempt])
            continue
        try:
            info=(engine,eid,asset['lineId'],src,full.status,full.url,
                  full.headers.get('content-range'),full.headers.get('content-type'))
            assert full.url==src,info
            if full.status in (408,429,500,502,503,504) and attempt<2:
                print('BPC transient full audio GET',info,attempt+1,flush=True)
                time.sleep((1,3)[attempt])
                continue
            assert full.status==200 and 'content-range' not in full.headers,info
            assert full.headers.get('content-type','').split(';')[0].startswith('audio/'),info
            assert hashlib.sha256(full.body()).hexdigest()==asset['sha256'],(info,'audio SHA')
            return
        finally:
            full.dispose()


def exercise(page, locator, seconds):
    # A trusted click starts actual HTMLMediaElement playback from Pages. Muted; no audible claim.
    locator.evaluate('''(a,seconds)=>{
      const t=document.createElement('button'); t.id='public-qa-play'; t.textContent='QA play';
      t.style.cssText='position:fixed;left:4px;bottom:4px;z-index:2147483647';
      t.addEventListener('click',()=>{a.muted=true;let timer;
        t.result=Promise.race([
          (async()=>{await a.play();while(a.currentTime<Math.min(.08,seconds*.4)&&!a.error&&!a.ended) await new Promise(r=>setTimeout(r,20));
           return {duration:a.duration,time:a.currentTime,error:a.error?.code||0,src:a.currentSrc};})(),
          new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('media timeout')),12000)})
        ]).catch(e=>({error:String(e)})).finally(()=>{clearTimeout(timer);a.pause()});
      },{once:true});document.body.append(t);
    }''', seconds)
    trigger=page.locator('#public-qa-play')
    try:
        trigger.click(timeout=3000)
        result=trigger.evaluate('t=>t.result',timeout=15000)
    finally:
        if trigger.count():
            trigger.evaluate('t=>t.remove()')
    assert result['error']==0 and abs(result['duration']-seconds)<=max(.25,seconds*.04), result
    assert result['time']>=min(.08,seconds*.4), result
    return result['src']

changed_manga = {i for i,x in manifest.items() if x.get('manga') and
                 x.get('manga')!=previous.get(i,{}).get('manga')}
changed_audio = {i for i,x in manifest.items() if x.get('audio') and
                 (x.get('audio')!=previous.get(i,{}).get('audio') or
                  x.get('published')!=previous.get(i,{}).get('published'))}
# Recheck all eight on the first push after the result aggregation failure.
replay = {'in-09','tr-05','tr-07','vn-06','np-01','np-02','np-03','np-06'} if base == '8815b2ed8e79bcf7b9f8b3d2a2e4604b2b716610' else set()
# A test-only repair still needs both engines to replay every pending release.
if base in {'0a1fd0619d5d3c5c93ddad26946cd91121054d4f','5542d0d449dc98b002f61f404a931d67b21aeae8','6c584a41f83f6cfa6622869f78c5629355e8d66e'}:
    replay.update(eid for eid, e in manifest.items() if e.get('audio') and not e['published'])
    # Preserve the previous job's coverage of the newly registered episodes.
    changed_audio.update({'in-08','in-10','np-05','np-07','np-08','np-09','np-10','np-11'})
# Always cover pending audio, including test-only fixes after a deployed release.
replay.update(eid for eid, e in manifest.items() if e.get('audio') and not e['published'])
if base == '2cf823129713b41683835f5ae60b29893b2c1dd8':
    changed_audio.update({'np-04','np-12','tr-08','tr-09','tr-10','tr-11','tr-12','eg-02'})
changed_audio.update(replay)
audio_ids = sorted((e['id'] for e in entries if e['media']['audio']),key=lambda i:byid[i]['number'])
# Every changed release, plus first/last existing audio; complete mappings are already checked offline.
samples = set(audio_ids[:1]+audio_ids[-1:])
selection = sorted({'sg-01','sg-02','th-08','th-09','th-12','th-10','th-11','th-06','th-04','th-05','th-07','pe-07','pe-08','pe-09','pe-10'} | changed_manga | changed_audio | samples,
                   key=lambda i:byid[i]['number'])
def playback_groups(ids, changes, releases, before):
    # Keep the original order within each isolated reader. Balance by recorded duration.
    full = {eid for eid in changes if eid in replay or releases[eid].get('audio') != before.get(eid, {}).get('audio')}
    if len(full) < 6:
        return [ids]
    estimated = {eid: sum(c['seconds'] for c in releases[eid]['audio']['assets']) for eid in full}
    lanes = [[], []]
    cost = [0, 0]
    for eid in sorted(ids, key=lambda x: -estimated.get(x, 0)):
        j = 0 if cost[0] <= cost[1] else 1
        lanes[j].append(eid)
        cost[j] += estimated.get(eid, 5)
    groups = [[eid for eid in ids if eid in lane] for lane in lanes]
    assert all(groups) and sorted(groups[0] + groups[1]) == sorted(ids)
    return groups


def verify_reader(engine, group):
    # A Playwright instance and all of its handles belong to one worker only.
    with sync_playwright() as pw:
        browser = getattr(pw,engine).launch()
        context=browser.new_context(service_workers='block',
                                    viewport={'width':390 if engine=='webkit' else 1280,'height':844},
                                    has_touch=engine=='webkit')
        context.route('**/*',permitted)
        page=context.new_page()
        responses={}
        errors=[]
        page.on('response', lambda r: responses.__setitem__(r.url,r))
        page.on('pageerror',lambda e: errors.append(str(e)))
        def report_http(response):
            if response.status >= 400 and response.url.startswith(READ):
                print('BPC HTTP error',engine,response.url,response.status,
                      response.headers.get('content-type'),flush=True)
        page.on('response',report_http)
        # Preserve the failing line and HTTP response without retrying or bypassing playback.
        failures={}
        page.on('requestfailed',lambda req: failures.__setitem__(req.url,req.failure))
        def media_failure(eid,clip,player):
            expected=READ+clip['path']
            response=responses.get(expected)
            print('BPC playback failure',engine,eid,clip['lineId'],expected,
                  'HTTP',response.status if response else None,
                  'MIME',response.headers.get('content-type') if response else None,
                  'request',failures.get(expected),'media',player,flush=True)
        exact=False
        for delay in (0,5,10,20,30):
            time.sleep(delay)
            responses.clear()
            response=page.goto(READ,wait_until='load',timeout=30000)
            assert response and response.status==200 and page.url==READ
            page.locator('#search').wait_for(timeout=12000)
            metas={urlsplit(u).path:r for u,r in responses.items() if urlsplit(u).path in core_hash}
            if all(p in metas and metas[p].status==200 and
                   hashlib.sha256(metas[p].body()).hexdigest()==h for p,h in core_hash.items()):
                exact=True
                break
        assert exact,'Browser received stale or mismatched deployed core files'
        assert page.locator('.episodes a').count()==332
        editions=[e['id'] for e in entries if e['media']['published']]
        if editions:
            page.locator('.intro-links [href="#complete"]').click()
            page.locator('.edition-grid').wait_for()
            assert page.locator('.edition-grid a').evaluate_all("ns=>ns.map(n=>n.hash.slice(1))")==editions
        panels=played=lines_checked=0
        for eid in group:
            ep=byid[eid]
            page.goto(READ+'#'+eid,wait_until='domcontentloaded',timeout=30000)
            page.wait_for_function("title=>document.querySelector('.episode-heading h1')?.textContent===title",arg=ep['title'])
            assert page.url==READ+'#'+eid
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2'),eid
            assert page.locator('.scene-narration').all_text_contents()==[s['text'] for s in ep['scenes']],eid
            lines=[l for scene in ep['scenes'] for l in scene['lines']]
            shown=page.locator('.dialogue').evaluate_all("""ns=>ns.map(n=>[
              n.querySelector('.speaker').textContent,n.querySelector('p[lang=en]').textContent,
              n.querySelector('p[lang=ja]').textContent])""")
            assert shown==[[l['speaker'],l['en'],l['ja']] for l in lines],eid
            i=ep['number']-1
            prev_next=[x['id'] for x in entries[max(0,i-1):i]+entries[i+1:i+2]]
            assert page.locator('.prev-next a').evaluate_all("ns=>ns.map(n=>n.getAttribute('href'))")==['#'+x for x in prev_next],eid
            following=[x for x in editions if byid[x]['number']>ep['number']][:1]
            assert page.locator('.edition-nav .edition-link').evaluate_all("ns=>ns.map(n=>n.hash.slice(1))")==following,eid
            if ep.get('art'):
                if ep['artReview']['status']=='recheck':
                    assert page.locator('.episode-heading .status').inner_text()=='漫画再検品中',eid
                    assert not ep['media']['manga'] and not ep['media']['published'],eid
                timing=page.locator('.scenes .scene').evaluate_all("""ns=>ns.map(s=>
                    Array.from(s.children, n=>n.matches('.art-panels') ? n.querySelectorAll('img').length :
                        n.matches('.dialogue') ? 'line' : 'text'))""")
                for j, panel_group in enumerate(ep['art']['scenes']):
                    late=len(panel_group) if j+1 in ep['art'].get('afterDialogueScenes',[]) else sum(bool(p.get('afterDialogue')) for p in panel_group)
                    early=len(panel_group)-late-sum('beforeLine' in p for p in panel_group)
                    expected=([early] if early else [])+['text']
                    for k in range(1,len(ep['scenes'][j]['lines'])+1):
                        cue=sum(p.get('beforeLine')==k for p in panel_group)
                        if cue:
                            expected.append(cue)
                        expected.append('line')
                    if late:
                        expected.append(late)
                    if (eid,j) in (('pe-07',7),('pe-09',2)):
                        assert expected==[1,'text',1]+['line']*(3 if eid=='pe-07' else 4)
                    if eid=='eg-08' and j==8:
                        assert expected==['text','line','line',1]
                    if eid=='pe-08' and j==1:
                        assert expected==[1,'text',1,'line','line']
                    if eid=='pe-10' and j in (7,8):
                        assert expected==['text','line',1,'line']
                    assert timing[j]==expected,(eid,j,timing[j],expected)
                if eid=='sg-01' and 3 in ep['art'].get('afterDialogueScenes',[]):
                    assert page.locator('.scenes .scene').nth(2).locator('.dialogue').count()==2
                groups=page.locator('.scenes .scene').evaluate_all("""ns=>ns.map(s=>
                    Array.from(s.querySelectorAll('.art-panel img'), i=>i.getAttribute('src')))""")
                assert groups==[['./'+p['path'] for p in s] for s in ep['art']['scenes']],eid
                art=[a for scene in ep['art']['scenes'] for a in scene]
                # Limit competing full-resolution decodes per page. Keep every original URL.
                actual=page.locator('.art-panel img').evaluate_all('''async ns=>{
                  const out=[];
                  for (let i=0;i<ns.length;i+=2) {
                    const pair=ns.slice(i,i+2);
                    out.push(...await Promise.all(pair.map(async n=>{
                      n.loading='eager';
                      try { await n.decode(); }
                      catch(e) { return {error:String(e),src:n.currentSrc||n.src}; }
                      return [n.getAttribute('src'),n.getAttribute('alt'),n.naturalWidth,n.naturalHeight];
                    })));
                  }
                  return out;
                }''')
                for panel, row in enumerate(actual,1):
                    if isinstance(row,dict):
                        url=row['src']
                        resp=responses.get(url)
                        print('BPC image failure',engine,eid,panel,url,row['error'],
                              'HTTP',resp.status if resp else None,
                              'MIME',resp.headers.get('content-type') if resp else None,
                              'request',failures.get(url),flush=True)
                        raise AssertionError((eid,panel,url,row['error']))
                assert actual==[['./'+a['path'],a['alt'],a['width'],a['height']] for a in art],eid
                panels+=len(art)
                if eid in changed_manga:
                    assets=manifest[eid]['manga']['assets']
                    assert len(assets)==len(art),eid
                    for a,asset in zip(art,assets):
                        assert asset['path']=='rewrite/'+a['path'],(eid,a['path'])
                        url=READ+a['path']
                        r=responses.get(url)
                        assert r and r.status==200,(eid,url)
                        try:
                            raw=r.body()
                        except PlaywrightError:
                            # WebKit may evict decoded resources from its inspector cache.
                            full=context.request.get(url,max_redirects=0,timeout=20000)
                            try:
                                assert full.status==200 and full.url==url,(eid,url)
                                raw=full.body()
                            finally:
                                full.dispose()
                        assert hashlib.sha256(raw).hexdigest()==asset['sha256'],(eid,url,'panel SHA')
                    print(f'PASS manga SHA {engine} {eid} {len(assets)} panels',flush=True)
                if eid=='pe-09':
                    assert len(art)==12 and '矢印' in art[6]['alt']
                    page.locator('.scenes .panel-open').nth(6).click()
                    dialog=page.locator('dialog.panel-dialog[open]')
                    view=dialog.locator('.panel-viewport')
                    img=view.locator('img')
                    img.wait_for()
                    assert img.get_attribute('src')=='./'+art[6]['path']
                    dialog.locator('.panel-zoom').click()
                    assert view.evaluate('''v=>{
                      const box=v.getBoundingClientRect(), p=v.querySelector('img').getBoundingClientRect();
                      const x=p.left+p.width*.54, y=p.top+p.height*.89;
                      return p.width>1.9*v.clientWidth && x>box.left+16 && x<box.right-16 &&
                             y>box.top+16 && y<box.bottom-16;
                    }'''), 'notebook tear outside magnified panel'
                    dialog.locator('.panel-next').click()
                    img.wait_for()
                    assert img.get_attribute('src')=='./'+art[7]['path']
                    assert dialog.locator('.panel-zoom').get_attribute('aria-pressed')=='false'
                    assert view.evaluate('v=>v.scrollLeft===0 && v.scrollTop===0')
                    dialog.locator('.panel-close').click()
                    dialog.wait_for(state='hidden')
                    print(f'PASS notebook zoom and reset {engine} {eid}',flush=True)
            clips=ep.get('recording',{}).get('lines',[])
            players=page.locator('.dialogue audio')
            assert players.count()==len(clips),eid
            assert page.locator('.listen-bar').count()==int(eid in audio_ids),eid
            if eid not in audio_ids:
                assert not clips,eid
                continue
            assert len(lines)==len(clips)>0,eid
            actual=players.evaluate_all('''ns=>ns.map(a=>{const d=a.closest('.dialogue');return [a.getAttribute('src'),a.getAttribute('aria-label'),d.querySelector('.speaker').textContent,d.querySelector('p[lang=en]').textContent,d.querySelector('p[lang=ja]').textContent,a.controls]})''')
            assert actual==[['./'+c['path'],l['speaker']+'の英語音声',l['speaker'],l['en'],l['ja'],True]
                            for c,l in zip(clips,lines)],eid
            # An off-panel reply must stay attached to its own audio control.
            offscreen=set(manifest[eid]['audio'].get('offscreenLines', []))
            displayed=page.locator('.dialogue .offscreen-cue').evaluate_all('''ns=>ns.map(n=>[
                n.textContent, n.nextElementSibling?.getAttribute('src'), n.getClientRects().length>0])''')
            assert displayed==[[l['speaker']+'の声（画面外）','./'+c['path'],True]
                               for c,l in zip(clips,lines) if c['lineId'] in offscreen],eid
            if offscreen:
                print(f'PASS offscreen {engine} {eid} {sorted(offscreen)}',flush=True)
            if eid in {'sg-01','th-05','pe-08'} or (eid in changed_audio and len(clips)>=2):
                # Capture the real, user-initiated continuous player and observe actual playback.
                page.evaluate("""() => {
                  window.queuePlayer=null; window.queueStarts=[]; window.queueErrors=[];
                  const original=HTMLMediaElement.prototype.play;
                  HTMLMediaElement.prototype.play=function(){
                    if(!this.isConnected && this.tagName==='AUDIO'){
                      this.muted=true;
                      if(!window.queuePlayer){
                        window.queuePlayer=this;
                        this.addEventListener('error',()=>queueErrors.push([this.currentSrc,this.error?.code,this.error?.message]));
                        this.addEventListener('playing',()=>queueStarts.push(this.currentSrc));
                      }
                    }
                    return original.apply(this,arguments);
                  };
                  window.restorePlay=()=>{HTMLMediaElement.prototype.play=original};
                }""")
                button=page.locator('.listen-bar button')
                button.click()
                page.wait_for_function("window.queuePlayer?.currentTime>0 && document.querySelector('.dialogue.speaking')")
                button.click()
                assert page.evaluate('queuePlayer.paused')
                button.click()
                page.wait_for_function("src=>queuePlayer.src===src && queuePlayer.currentTime>0 && document.querySelectorAll('.dialogue')[1].matches('.speaking')",arg=READ+clips[1]["path"],timeout=20000)
                assert page.evaluate('[...new Set(queueStarts)]')==[READ+c['path'] for c in clips[:2]]
                if eid=='sg-01':
                    page.wait_for_function("()=>queuePlayer.ended && !document.querySelector('.dialogue.speaking') && document.querySelector('.listen-bar button').textContent==='もう一度聴く'",timeout=60000)
                    assert page.evaluate('[...new Set(queueStarts)]')==[READ+c['path'] for c in clips]
                    assert page.evaluate('''() => {
                        const last=document.querySelector('.scenes .scene:last-child');
                        const box=last.querySelector('.scene-narration').getBoundingClientRect();
                        const first=last.querySelector('img').getBoundingClientRect();
                        const bar=document.querySelector('.listen-bar').getBoundingClientRect();
                        return !last.querySelector('.dialogue') && first.top>=bar.bottom-1 && first.top<innerHeight &&
                            box.top>=first.top && (innerWidth>480 || box.top<innerHeight);
                    }'''), 'Closing narration missing after playback'
                    print(f'PASS closing narration {engine} {eid}',flush=True)
                    if 3 in ep['art'].get('afterDialogueScenes',[]):
                        option=page.locator('#read-breaks')
                        assert not option.is_checked()
                        follow=page.locator('.listen-bar input')
                        follow.uncheck()
                        assert option.is_disabled()
                        follow.check()
                        option.check()
                        page.evaluate('window.queueStarts=[]')
                        button.click()
                        panel=page.locator('.scenes .scene').nth(2).locator('.art-panels').last
                        page.wait_for_function("()=>queuePlayer.currentTime>0 && document.querySelector('.dialogue.speaking')")
                        assert panel.evaluate("x=>x.inert && getComputedStyle(x).visibility==='hidden'")
                        page.wait_for_function("()=>queuePlayer.ended && document.querySelector('.listen-bar button').textContent==='続きから再生'",timeout=60000)
                        cut=sum(len(s['lines']) for s in ep['scenes'][:3])
                        assert page.evaluate('[...new Set(queueStarts)]')==[READ+c['path'] for c in clips[:cut]]
                        assert panel.evaluate('''x=>{
                            const gap=x.getBoundingClientRect().top-document.querySelector('.listen-bar').getBoundingClientRect().bottom;
                            return !x.inert && getComputedStyle(x).visibility==='visible' && gap>=-1 && gap<=36;
                        }''')
                        button.click()
                        page.wait_for_function("()=>queuePlayer.ended && document.querySelector('.listen-bar button').textContent==='もう一度聴く'",timeout=60000)
                        assert page.evaluate('[...new Set(queueStarts)]')==[READ+c['path'] for c in clips]
                        print(f'PASS optional reading break {engine} {eid} after line {cut}, resumed to end',flush=True)
                elif eid=='pe-08':
                    # Panel 3 precedes the first reply in scene 2, following three lines.
                    page.locator('#read-breaks').check()
                    panel=page.locator('.scene').nth(1).locator('.art-panels').last
                    assert panel.evaluate("p=>p.inert && getComputedStyle(p).visibility==='hidden'")
                    page.wait_for_function("()=>queuePlayer.ended && document.querySelector('.listen-bar button').textContent==='続きから再生'",timeout=20000)
                    assert page.evaluate('[...new Set(queueStarts)]')==[READ+c['path'] for c in clips[:3]]
                    assert panel.evaluate("p=>!p.inert && getComputedStyle(p).visibility==='visible'")
                    button.click()
                    page.wait_for_function("src=>queuePlayer.currentSrc===src && queuePlayer.currentTime>0 && document.querySelectorAll('.dialogue')[3].matches('.speaking')",arg=READ+clips[3]['path'],timeout=20000)
                    button.click()
                    print(f'PASS beforeLine break {engine} {eid} after 3, resumed on 4',flush=True)
                elif eid in changed_audio and (eid in replay or eid in {'th-03','eg-06','eg-08','kh-07','kh-03'} or manifest[eid].get('audio')!=previous.get(eid,{}).get('audio')):
                    # Follow each real transition, including the ticket counter to telephone handoff.
                    try:
                        for j in range(2,len(clips)):
                            page.wait_for_function("j=>queuePlayer.currentTime>0 && document.querySelectorAll('.dialogue')[j].matches('.speaking')",
                                                   arg=j,timeout=20000)
                            assert page.evaluate('queuePlayer.currentSrc')==READ+clips[j]['path'],(eid,j)
                        page.wait_for_function("()=>queuePlayer.ended && !document.querySelector('.dialogue.speaking') && document.querySelector('.listen-bar button').textContent==='もう一度聴く'",timeout=20000)
                    except (AssertionError,PlaywrightError):
                        state=page.evaluate('''()=>[queuePlayer.currentSrc,queuePlayer.currentTime,
                            queuePlayer.error?.code,queuePlayer.error?.message,queuePlayer.readyState,
                            queuePlayer.paused,document.querySelector('.listen-bar output').textContent,
                            queueErrors,queueStarts.slice(-3)]''')
                        media_failure(eid,clips[j],state)
                        raise
                    assert page.evaluate('[...new Set(queueStarts)]')==[READ+c['path'] for c in clips],eid
                    print(f'PASS end-to-end {engine} {eid} {len(clips)} English lines and active dialogue',flush=True)
                else:
                    button.click()
                assert page.evaluate('queuePlayer.paused')
                page.evaluate('restorePlay()')
                print(f'PASS playlist {engine} {eid}: first two English lines, pause/resume, active dialogue',flush=True)
            lines_checked+=len(clips)
            indices=range(len(clips)) if eid in changed_audio else sorted({0,len(clips)-1})
            for j in indices:
                try:
                    src=exercise(page,players.nth(j),clips[j]['seconds'])
                except (AssertionError,PlaywrightError):
                    state=players.nth(j).evaluate('a=>[a.currentSrc,a.error?.code,a.error?.message,a.networkState,a.readyState]')
                    media_failure(eid,clips[j],state)
                    raise
                assert src==READ+clips[j]['path'],(eid,src)
                media=[r for u,r in responses.items() if u==src]
                assert media and media[-1].status in (200,206),(eid,src)
                assert media[-1].headers.get('content-type','').split(';')[0].startswith('audio/'),(eid,media[-1].headers)
                # Media elements may request one byte range. Check the complete object separately.
                asset=manifest[eid]['audio']['assets'][j]
                assert asset['lineId']==clips[j]['lineId'] and asset['path']=='rewrite/'+clips[j]['path']
                verify_full_audio(context.request,engine,eid,asset,src)
                played+=1
        page.goto(READ+'#sg-01',wait_until='domcontentloaded')
        page.wait_for_function("title=>document.querySelector('.episode-heading h1')?.textContent===title",arg=byid['sg-01']['title'])
        page.locator('.prev-next a').last.click()
        page.wait_for_function("title=>document.querySelector('.episode-heading h1')?.textContent===title",arg=byid['sg-02']['title'])
        assert page.url==READ+'#sg-02'
        page.locator('.prev-next a').first.click()
        page.wait_for_function("title=>document.querySelector('.episode-heading h1')?.textContent===title",arg=byid['sg-01']['title'])
        assert page.url==READ+'#sg-01'
        assert not errors,errors
        context.close(); browser.close()
        return group, panels, lines_checked, played


def verify_all():
    groups = playback_groups(selection, changed_audio, manifest, previous)
    engines = ('chromium', 'webkit')
    # Every worker owns a browser, context and page. Fail the job on any exception.
    with ThreadPoolExecutor(max_workers=len(groups) * len(engines)) as workers:
        checks = {engine: [workers.submit(verify_reader, engine, group) for group in groups]
                  for engine in engines}
        for engine, futures in checks.items():
            results = [f.result() for f in futures]
            assert sorted(eid for group, *_ in results for eid in group) == sorted(selection)
            panels, lines_checked, played = (sum(row[i] for row in results) for i in (1, 2, 3))
            print(f'PASS public BPC {engine}: exact {SHA}, 332 IDs, {len(selection)} episode DOMs, {panels} decoded panels, {lines_checked} audio mappings, {played} actual media play + full SHA tests (NOT audible review)', flush=True)


if __name__ == '__main__':
    verify_all()
