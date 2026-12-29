"""Check Road Talk's media dependencies read-only. Never run archive imports."""
from pathlib import Path
from urllib.parse import urlsplit, unquote
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from xml.etree import ElementTree as ET
import json, re, time, os
from risk import tree, Page

origin='https://djnaoyaman.github.io/'
archive=origin+'bpc-images/'
work=origin+'bpc-site/'
def rate_wait(url, exc, attempt):
    if urlsplit(url).netloc != 'api.github.com' or exc.code not in (403, 429):
        return None
    retry = exc.headers.get('Retry-After')
    reset = exc.headers.get('X-RateLimit-Reset')
    remaining = exc.headers.get('X-RateLimit-Remaining')
    if retry is not None:
        if not re.fullmatch(r'[0-9]{1,6}', retry):
            return None
        wait = max(1, int(retry))
    elif exc.code == 429:
        wait = 60 * (2 ** attempt)
    elif remaining == '0':
        wait = 1
    else:
        return None
    if remaining == '0':
        if not reset or not re.fullmatch(r'[0-9]{1,12}', reset):
            return None
        wait = max(wait, int(reset) - int(time.time()) + 1)
    return wait

# Actions' existing read-only token is scoped to this step. Never send it to
# Pages, propagate it to child processes, or forward it across a redirect.
_token=os.environ.pop('MINA_GALLERY_TOKEN','')
api_path=re.compile(r'https://api\.github\.com/repos/djnaoyaman/bpc-(?:images|media)/'
                    r'(?:actions/runs\?event=dynamic&branch=main&per_page=5|git/trees/[a-f0-9]{40}\?recursive=1)')
def request_for(url):
    request=Request(url,headers={'User-Agent':'Road-Talk-release-audit','Cache-Control':'no-cache'})
    if api_path.fullmatch(url):
        if not _token and os.environ.get('GITHUB_ACTIONS')=='true':
            raise RuntimeError('Missing read-only gallery token')
        if _token:
            request.add_unredirected_header('Authorization','Bearer '+_token)
    return request

def get(url):
    budget = 180
    for attempt in range(3):
        try:
            with urlopen(request_for(url),timeout=24) as r:
                assert r.status==200 and r.url==url,url
                data=r.read(12000001)
                assert len(data)<=12000000
                return data
        except HTTPError as exc:
            if attempt == 2:
                raise
            wait = rate_wait(url, exc, attempt)
            if wait is not None:
                if wait > budget:
                    raise
                budget -= wait
                exc.close()
                print(f'GitHub API rate limit {exc.code}, waiting {wait}s before retry', flush=True)
                time.sleep(wait)
                continue
            if exc.code < 500:
                raise
            exc.close()
        except OSError:
            if attempt == 2:
                raise
        time.sleep((3, 9)[attempt])
def published(name):
    api='https://api.github.com/repos/djnaoyaman/'+name+'/'
    runs=json.loads(get(api+'actions/runs?event=dynamic&branch=main&per_page=5'))['workflow_runs']
    run=next(r for r in runs if r['name']=='pages build and deployment')
    assert run['conclusion']=='success',(name,run['html_url'])
    sha=run['head_sha']
    assert re.fullmatch('[0-9a-f]{40}',sha)
    data=json.loads(get(api+'git/trees/'+sha+'?recursive=1'))
    assert data['sha']==sha and data['truncated'] is False
    print(name,sha,run['html_url'])
    return {e['path'] for e in data['tree'] if e['type']=='blob' and e['size']>0}

def relative(url,prefix):
    assert url.startswith(prefix),url
    path=unquote(urlsplit(url[len(prefix):]).path)
    assert '..' not in path.split('/') and not path.startswith('/'),url
    return path+('index.html' if not path or path.endswith('/') else '')

def verify(rows,xml,assets,old,now):
    indexed={a.text for a in ET.fromstring(xml).findall('{*}url/{*}loc')}
    media={a.text for a in ET.fromstring(xml).findall('{*}url/{*}image/{*}loc')}
    assert len(indexed)>=432 and len(media)>=2409
    assert all(relative(u,archive) in assets for u in indexed|media),'Gallery file missing'
    assert len(rows)==len({r['id'] for r in rows})>=393
    legacy={f'camino-{n:02d}' for n in range(1,9)}
    missing=[]
    for row in rows:
        key=row['id']
        assert row['page']==archive+'episodes/'+key+'.html' and row['page'] in indexed,key
        assert row['panels'] and all(p['image'] in media for p in row['panels']),key
        dest=relative(row['work'],work)
        if dest not in now:
            assert key in legacy and dest not in old and row['work']==work+'journeys/camino/'+key+'/',(key,dest)
            missing.append(row['work'])
    print('Gallery',len(rows),'entries,',len(media),'images,',len(missing),'pre-existing unmatched destinations')
    return missing

def main():
    plan=json.loads((Path(os.environ['RUNNER_TEMP'])/'mina-risk.json').read_text())
    old,now=tree(plan['base']),tree('HEAD')
    assets=published('bpc-images')
    videos=published('bpc-media')
    missing=verify(json.loads(get(archive+'search-index.json')),get(archive+'sitemap.xml'),assets,old,now)
    refs=set()
    for p in now:
        if p.endswith('.html') and not p.startswith(('.','tests/','editorial/','docs/','scripts/')):
            refs.update(Page(Path(p).read_text()).refs)
    for name,files in [('bpc-images',assets),('bpc-media',videos)]:
        prefix=origin+name+'/'
        used={relative(u,prefix) for u in refs if u.startswith(prefix)}
        assert used and not used-files,(name,sorted(used-files)[:8])
        print(name,len(used),'referenced files verified')
    if plan['level']==4:
        for u in missing:
            try:
                get(u)
                print('Route served outside tree:',u)
            except HTTPError as e:
                if e.code!=404:raise
                print('::warning::Existing gallery link returns 404 on production: '+u)
if __name__=='__main__':
    main()
