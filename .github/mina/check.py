"""Enforce the existing measurement policy and inspect changed documents and media."""
import json, os, re, sys
from pathlib import Path
from risk import Page, read, tree, TRACK, RASTER, HTML
config=json.loads(Path(__file__).with_name('publication.json').read_text())
plan=json.loads((Path(os.environ['RUNNER_TEMP'])/'mina-risk.json').read_text())
level=plan['level']
assert str(level)==sys.argv[1] and level in (1,2,3,4) and not plan['errors']
root=Path(config['public_root'])
base=plan['base']
old=tree(base)
all_paths=tree('HEAD')
def files(paths):
    return {Path(p).relative_to(root).as_posix() for p in paths if Path(p).is_relative_to(root)}
paths=files(all_paths)
previous=files(old)
loader=root/config['loader']
raw=loader.read_bytes()
for script in ('mina-consent.css',):
    assert read(base,script)==read('HEAD',script), 'Separate measurement approval required'
assert all(x in raw for x in [b'G-H8FLV1B8H1',b'GTM-5C8NB8QH',b'consent'])
def urls(css):
    return [url.strip() for _,url in re.findall(r"""url\(\s*(['"]?)(.*?)\1\s*\)""",css,re.I) if url.strip() and not url.startswith(('data:','#'))]
def broken(css,p,paths):
    a=Page(''); a.refs=urls(css)
    return a.missing(p,config['site_url'],paths)
for p in plan['reasons']:
    path=Path(p)
    if p not in all_paths or not path.is_relative_to(root) or any(x.startswith('.') for x in path.parts):continue
    ext=path.suffix.lower()
    if ext not in HTML|{'.js','.mjs','.css','.svg'}:continue
    new=path.read_text(encoding='utf-8-sig')
    prior=read(base,p).decode('utf-8-sig') if p in old else ''
    if ext in HTML:
        a,b=Page(new),Page(prior)
        assert not (a.fragments-a.targets)-(b.fragments-b.targets), ('missing anchor',p)
        if 'data-mina-consent' in prior:assert 'data-mina-consent' in new, p
        if prior:assert a.tracking==b.tracking and a.private()==b.private() and a.canon==b.canon, p
        if not prior and not a.private() and not p.startswith(('rewrite/','noir/')):assert Path(config['loader']).name in new, p
    if ext in HTML|{'.js','.mjs'}:
        assert TRACK.findall(new)==TRACK.findall(prior), ('unexpected measurement change',p)
    if ext in HTML|{'.css','.svg'}:
        rel=path.relative_to(root).as_posix()
        assert not broken(new,rel,paths)-broken(prior,rel,previous), ('missing CSS resource',p)
if level>=2:
    for p in plan['html']:
        assert (Path(p).stat().st_size and Page(Path(p).read_text()).shape),p
    for p in plan['images']:
        from PIL import Image
        with Image.open(p) as im: im.verify()
        with Image.open(p) as im: im.load()
print('Policy and targeted checks passed',level,len(plan['html']),len(plan['images']))




assert not old.keys()-all_paths.keys(), 'Published file or source removed'
def policy(ref):
    code=read(ref,'mina-analytics.js')
    value,count=re.subn(rb'const routes=new Set\(\[[^\n]*\]\);',b'ROUTES',code)
    assert count==1
    return value
assert policy(base)==policy('HEAD'), 'Separate approval needed for analytics policy'
def episodes(ref):
    raw=read(ref,'rewrite/data.mjs').decode().split('export default ',1)[1].strip().removesuffix(';')
    rows=json.loads(raw)['episodes']
    ids=[e['id'] for e in rows]
    assert len(ids)==len(set(ids)) and len(ids)>=332
    return {e['id']:e for e in rows}
a,b=episodes(base),episodes('HEAD')
assert a.keys()<=b.keys(), 'Lost episode ID'
before,after=(json.loads(read(ref,'rewrite/status.json')) for ref in (base,'HEAD'))
for key in ('script','drawnManga','newAudio','completePublished'):
    assert after[key]>=before[key],key
# BPC art quality is not monotonic: a repeat inspection may explicitly
# downgrade an existing approved episode. Do not permit lost art or silently
# lowered counts; require an identified reviewed downgrade with byte-preserved
# assets and an auditable new review. The other publication protections remain.
def verify_art_review(a,b,before,after,old_release,new_release):
    for rows,stats in ((a,before),(b,after)):
        assert len([e for e in rows.values() if e.get('art')])==stats['drawnManga']
        assert len([e for e in rows.values() if e['media']['manga']])==stats['newManga']
        assert len([e for e in rows.values() if e.get('artReview',{}).get('status')=='recheck'])==stats['mangaRecheck']
        assert stats['newManga']+stats['mangaRecheck']==stats['drawnManga']
    for id,e in a.items():
        n=b[id]
        if e.get('art'):
            assert n.get('art'), ('lost drawn manga',id)
        if e['media']['manga'] and not n['media']['manga']:
            assert n.get('artReview',{}).get('status')=='recheck', ('missing explicit recheck',id)
            old=old_release[id]['manga'];new=new_release[id]['manga'];qa=new['artDirection']
            assert qa['status']=='recheck' and qa['checkedAt']!=old['artDirection']['checkedAt'], ('missing new inspection',id)
            assert qa['notes']!=old['artDirection']['notes'] and new['review']!=old['review'], ('missing review record',id)
            assert any(v!='pass' for v in qa['axes'].values()), ('missing recorded failing axis',id)
            assert any(x['version']==old['version'] and x['assets']==old['assets']
                       for x in [new,*new_release[id].get('previousManga',[])]), ('lost reviewed edition',id)
            for asset in old['assets']:
                assert read(base,asset['path'])==read('HEAD',asset['path']), ('modified original art',asset['path'])
            print('Explicit artwork recheck with original edition preserved:',id)
old_release,new_release=(json.loads(read(ref,'editorial/rewrite/release-manifest.json'))['episodes'] for ref in (base,'HEAD'))
verify_art_review(a,b,before,after,old_release,new_release)
print('Protected episode IDs:',len(b))

