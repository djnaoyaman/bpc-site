#!/usr/bin/env python3
"""Recover private BPC candidate batches from an authorized local ZIP, never publish."""
import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import runpy
import shutil
import stat
import subprocess
import sys
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parent.parent
STATUS = 'private-candidate-not-for-release'
EP = re.compile(r'[a-z]+-[0-9]{2}\Z')
LINE = re.compile(r'[a-z]+-[0-9]{2}-l[0-9]{2,}\Z')
DIGEST = re.compile(r'[0-9a-f]{64}\Z')
MAX_ARCHIVE = 1024**3
MAX_TOTAL = 3 * 1024**3
MAX_MEMBER = 512 * 1024**2
MAX_MANIFEST = 8 * 1024**2
MAX_COUNT = 30000


def require(ok, message):
    if not ok:
        raise ValueError(message)


def unique_keys(pairs):
    out = {}
    for key, value in pairs:
        require(key not in out, 'Duplicate JSON key: ' + key)
        out[key] = value
    return out


def archive_index(z):
    index, seen, total = {}, set(), 0
    infos = z.infolist()
    require(0 < len(infos) <= MAX_COUNT, 'ZIP member count out of bounds')
    for info in infos:
        name = info.filename
        require(name == info.orig_filename and '\\' not in name and '\x00' not in name
                and not name.startswith('/') and len(name) <= 1024, 'Unsafe ZIP path')
        parts = name.rstrip('/').split('/')
        require(all(p not in ('', '.', '..') and ':' not in p for p in parts),
                'Unsafe ZIP path component')
        key = '/'.join(parts)
        require(key.casefold() not in seen, 'Duplicate or case-colliding ZIP entry: ' + key)
        seen.add(key.casefold())
        type_bits = stat.S_IFMT(info.external_attr >> 16)
        require(type_bits in (0, stat.S_IFREG, stat.S_IFDIR)
                and (type_bits != stat.S_IFDIR or info.is_dir())
                and (type_bits != stat.S_IFREG or not info.is_dir()), 'Special ZIP member: ' + key)
        require(not info.flag_bits & 1 and info.compress_type in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED),
                'Encrypted or unsupported ZIP member')
        require(0 <= info.file_size <= MAX_MEMBER, 'Oversized member: ' + key)
        total += info.file_size
        require(total <= MAX_TOTAL, 'ZIP expanded size exceeds safety limit')
        require(info.file_size <= max(1, info.compress_size) * 1000, 'Excessive ZIP expansion ratio: ' + key)
        if not info.is_dir():
            index[key] = info
    files_fold = {k.casefold() for k in index}
    for key in index:
        require(all(str(p).casefold() not in files_fold for p in PurePosixPath(key).parents if str(p) != '.'),
                'Conflicting nested ZIP paths')
    return index


def discover(z, index, requested):
    batches, seen = [], set()
    for key, info in sorted(index.items()):
        if PurePosixPath(key).name != 'manifest.json':
            continue
        require(info.file_size <= MAX_MANIFEST, 'Oversized manifest: ' + key)
        with z.open(info) as f:
            raw = f.read(MAX_MANIFEST + 1)
        require(len(raw) == info.file_size, 'Manifest length mismatch')
        manifest = json.loads(raw, object_pairs_hook=unique_keys)
        if not isinstance(manifest, dict) or manifest.get('status') != STATUS:
            continue
        eps = manifest.get('episodes')
        require(manifest.get('schema') == 1 and isinstance(eps, list) and bool(eps)
                and all(isinstance(e, str) and EP.fullmatch(e) for e in eps)
                and len(set(eps)) == len(eps), 'Invalid candidate episode list: ' + key)
        if not requested.intersection(eps):
            continue
        require(not seen.intersection(eps), 'Ambiguous overlapping candidate batches')
        seen.update(eps)
        lines = manifest.get('lines')
        require(isinstance(lines, list) and bool(lines) and len(lines) <= 10000, 'Invalid candidate lines')
        files, covered = {'manifest.json': None}, set()
        for rec in lines:
            require(isinstance(rec, dict), 'Invalid line record')
            eid, lid, path, digest = (rec.get(k) for k in ('episode','lineId','path','sha256'))
            require(isinstance(eid, str) and eid in eps and isinstance(lid, str)
                    and LINE.fullmatch(lid) and lid.startswith(eid + '-l')
                    and path == lid + '.wav' and path not in files
                    and isinstance(digest, str) and DIGEST.fullmatch(digest), 'Invalid or duplicate candidate path/digest')
            files[path] = digest
            covered.add(eid)
        require(covered == set(eps), 'Missing candidate dialogue')
        for eid in eps:
            files[eid + '-audition.wav'] = None
        prefix = key[:-len('manifest.json')]
        for name in files:
            require(prefix + name in index, 'Missing candidate member: ' + prefix + name)
        batches.append((prefix, tuple(eps), files))
    require(requested <= seen, 'Missing selected episodes: ' + ', '.join(sorted(requested - seen)))
    return batches


def write_member(z, info, target, expected):
    count, digest = 0, hashlib.sha256()
    with z.open(info) as reader, open(target, 'xb', opener=lambda p, flags: os.open(p, flags | os.O_NOFOLLOW, 0o600)) as writer:
        while True:
            block = reader.read(1024 * 1024)
            if not block:
                break
            count += len(block)
            require(count <= info.file_size, 'ZIP member size exceeded')
            writer.write(block)
            digest.update(block)
    require(count == info.file_size, 'ZIP truncated member')
    require(expected is None or digest.hexdigest() == expected, 'WAV SHA-256 mismatch: ' + target.name)


def verify(folders):
    return json.loads(subprocess.check_output([
        sys.executable, str(ROOT/'scripts/check-backpackers-neural-audition.py'), *map(str, folders)]))


def recover(archive, dest, requested, verifier=verify):
    archive = Path(archive).absolute()
    dest = Path(dest).absolute()
    tmp = Path(tempfile.gettempdir()).resolve()
    require(archive.is_file() and not archive.is_symlink() and archive.stat().st_size <= MAX_ARCHIVE,
            'Missing, symlinked, or oversized ZIP')
    require(dest.resolve() == dest and tmp in dest.parents and ROOT not in dest.parents
            and not dest.exists() and not dest.is_symlink() and dest.parent.is_dir(),
            'Destination must be an unused, non-symlinked path under system temp outside repository')
    require(bool(requested) and len(requested) == len(set(requested))
            and all(EP.fullmatch(e) for e in requested), 'Invalid or duplicate episode ID')
    requested = set(requested)
    created = False
    try:
        with zipfile.ZipFile(archive) as z:
            index = archive_index(z)
            batches = discover(z, index, requested)
            selected_bytes = sum(index[prefix + name].file_size for prefix, _, files in batches for name in files)
            require(selected_bytes <= MAX_TOTAL and shutil.disk_usage(dest.parent).free >= selected_bytes + 16*1024**2,
                    'Insufficient private temporary storage')
            dest.mkdir(mode=0o700)
            created = True
            folders, found = [], []
            for i, (prefix, episodes, files) in enumerate(batches, 1):
                folder = dest / ('batch-' + str(i).zfill(3))
                folder.mkdir(mode=0o700)
                for name, expected in files.items():
                    write_member(z, index[prefix + name], folder / name, expected)
                folders.append(folder)
                found.append({'sourcePrefix': prefix, 'path': str(folder), 'episodes': list(episodes), 'files': len(files)})
        result = verifier(folders)
        all_episodes = {eid for item in found for eid in item['episodes']}
        verified = {e['id'] for e in result['episodes']}
        require(result['status'] == STATUS and result['productionAudio'] == 0
                and result['listening'] == 'pending' and verified == all_episodes
                and result['episodeCount'] == len(verified), 'Canonical checker result mismatch')
        return {'status': 'PRIVATE_RECOVERY_VERIFIED_NOT_APPROVED', 'archive': str(archive),
                'destination': str(dest), 'requested': sorted(requested), 'batches': found,
                'bytesExtracted': selected_bytes, 'checked': result, 'productionApproved': False}
    except BaseException:
        if created:
            shutil.rmtree(dest)
        raise


def self_test():
    # Synthetic bytes/checker stub test extraction guards, NOT playable audio.
    raw = b'SYNTHETIC-WAV-NOT-MEDIA'
    digest = hashlib.sha256(raw).hexdigest()
    def manifest(eid='sg-01', path=None, hash_value=digest):
        lid = eid + '-l01'
        return json.dumps({'schema': 1, 'status': STATUS, 'episodes': [eid],
            'lines': [{'episode':eid,'lineId':lid,'path':path or lid+'.wav','sha256':hash_value}]})
    def stub(paths):
        assert len(paths) == 1
        assert {p.name for p in paths[0].iterdir()} == {'manifest.json', 'sg-01-l01.wav', 'sg-01-audition.wav'}
        assert (paths[0]/'sg-01-l01.wav').read_bytes() == raw
        assert stat.S_IMODE(paths[0].stat().st_mode) == 0o700
        return {'status':STATUS, 'productionAudio':0, 'listening':'pending', 'episodeCount':1,
                'episodes':[{'id':'sg-01'}]}
    with tempfile.TemporaryDirectory() as t:
        root = Path(t).resolve()
        def fixture(name, extra=None, path=None, hash_value=digest):
            target = root/(name+'.zip')
            with zipfile.ZipFile(target, 'w', compression=zipfile.ZIP_DEFLATED) as z:
                z.writestr('candidate/manifest.json',manifest(path=path,hash_value=hash_value))
                z.writestr('candidate/sg-01-l01.wav',raw)
                z.writestr('candidate/sg-01-audition.wav',raw)
                z.writestr('art/ignore.webp',b'ignored art')
                z.writestr('other/manifest.json',json.dumps({'status':'art-only'}))
                if extra:
                    extra(z)
            return target
        ok = fixture('ok')
        result = recover(ok, root/'out', ['sg-01'], stub)
        assert not result['productionApproved'] and result['requested'] == ['sg-01']
        assert not (root/'out'/'art').exists()
        def rejects(archive, dest, ids, verifier=stub):
            try:
                recover(archive, dest, ids, verifier)
            except (ValueError, OSError, zipfile.BadZipFile):
                assert not dest.exists()
            else:
                raise AssertionError('Unsafe ZIP accepted')
        rejects(ok,root/'missing',['sg-02'])
        rejects(fixture('traversal',lambda z:z.writestr('../x',b'x')),root/'traversal',['sg-01'])
        rejects(fixture('collision',lambda z:z.writestr('CANDIDATE/manifest.json','bad')),root/'collision',['sg-01'])
        rejects(fixture('bad-path',path='../sg-01-l01.wav'),root/'bad-path',['sg-01'])
        rejects(fixture('bad-digest',hash_value='0'*64),root/'bad-digest',['sg-01'])
        rejects(fixture('duplicate-json',lambda z:z.writestr('extra/manifest.json','{"status":"x","status":"y"}')),root/'duplicate-json',['sg-01'])
        def add_link(z):
            link = zipfile.ZipInfo('link');link.create_system=3;link.external_attr=(stat.S_IFLNK|0o777)<<16
            z.writestr(link,'/tmp/elsewhere')
        rejects(fixture('link',add_link),root/'link',['sg-01'])
        def add_overlap(z):
            for name, content in [('manifest.json',manifest()),('sg-01-l01.wav',raw),('sg-01-audition.wav',raw)]:
                z.writestr('copy/'+name,content)
        rejects(fixture('overlap',add_overlap),root/'overlap',['sg-01'])
        rejects(ok,root/'checker',['sg-01'],lambda paths: (_ for _ in ()).throw(ValueError('checker rejected')))
        try:
            recover(ok,root/'out',['sg-01'],stub)
        except ValueError:
            assert (root/'out'/'batch-001'/'sg-01-l01.wav').read_bytes()==raw
        else:
            raise AssertionError('Existing destination overwritten')
    print('PASS synthetic extraction, selection, traversal, collision, path, hash, duplicate JSON, symlink, ambiguity, cleanup, overwrite guards; no audio heard or approved')


def export_each(wb, packet, folders, out):
    """Write each verified episode separately, committing the directory only as a unit."""
    stage = runpy.run_path(str(ROOT / 'scripts/prepare-backpackers-reviewed-audio.py'))
    parent = stage['parent'](out.parent)
    require(not out.exists() and not out.is_symlink(), 'Output already exists')
    require(packet['status'] == wb['STATUS'] and packet['episodes'], 'Invalid review packet')
    exports = []
    with tempfile.TemporaryDirectory(dir=parent, prefix='.handoff-') as tmp:
        for ep in packet['episodes']:
            eid = ep['id']
            require(EP.fullmatch(eid) and ep['clips'] and
                    all(c['episode'] == eid for c in ep['clips']), 'Mixed or empty handoff')
            voices = {c['candidateVoice'] for c in ep['clips']}
            reuse = {v: ids for v, ids in packet['crossBatchVoiceReuse'].items() if v in voices}
            one = dict(packet, episodes=[ep], excluded=[], crossBatchVoiceReuse=reuse)
            raw = wb['render'](wb['portable_copy'](one, folders)).encode('utf-8')
            f = Path(tmp) / (eid + '.html')
            stage['write'](f, raw)
            digest = hashlib.sha256(raw).hexdigest()
            require(wb['sha'](f) == digest, 'Readback failed')
            exports.append(dict(id=eid, path=str(out/f.name), lines=len(ep['clips']),
                                workbenchSha256=digest, scriptSha256=ep['scriptSha256'],
                                mangaVersion=ep['mangaVersion'], productionApproved=False))
        stage['no_replace'](Path(tmp), out)
    return exports


def handoff(result, requested):
    """Retain held batches, but never embed their media or implicit siblings."""
    wb = runpy.run_path(str(ROOT / 'scripts/make-backpackers-listening-workbench.py'))
    corpus = (ROOT / 'rewrite/data.mjs').read_text(encoding='utf-8')
    eps = {e['id']: e for e in json.loads(corpus.split('export default ', 1)[1]
                                         .strip().removesuffix(';'))['episodes']}
    release = json.loads((ROOT / 'editorial/rewrite/release-manifest.json')
                         .read_text(encoding='utf-8'))['episodes']
    verified = {e['id']: e for e in result['checked']['episodes']}
    require(result['productionApproved'] is False and sorted(requested) == result['requested'],
            'Selection changed')
    selected, held = [], []
    for eid in requested:
        ep = eps[eid]
        require(ep['scriptSha256'] == verified[eid]['scriptSha256'], 'Stale audio: ' + eid)
        if wb['approved_manga'](ep, release.get(eid, {}).get('manga', {})):
            selected.append(eid)
        else:
            held.append(eid)
    exports = []
    if selected:
        folders = [Path(b['path']) for b in result['batches']]
        packet = wb['packets'](folders, selected, len(selected))
        require([ep['id'] for ep in packet['episodes']] == selected, 'Unexpected handoff IDs')
        exports = export_each(wb, packet, folders, Path(result['destination'])/'handoff')
    return dict(held=held, exports=exports, productionApproved=False)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('archive',type=Path,nargs='?')
    p.add_argument('dest',type=Path,nargs='?')
    p.add_argument('episodes',nargs='*')
    p.add_argument('--self-test',action='store_true')
    p.add_argument('--handoff', action='store_true',
                   help='Export separate private offline pages for requested art-approved episodes')
    a=p.parse_args()
    if a.self_test:
        if a.archive or a.dest or a.episodes or a.handoff:
            p.error('self-test takes no archive/dest/episodes')
        self_test()
        return
    if not (a.archive and a.dest and a.episodes):
        p.error('archive, unused private destination, and episodes required')
    result = recover(a.archive,a.dest,a.episodes)
    if a.handoff:
        result['handoff'] = handoff(result, a.episodes)
    print(json.dumps(result,ensure_ascii=False,indent=2))


if __name__=='__main__':
    main()
