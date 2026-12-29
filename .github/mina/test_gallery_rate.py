"""Offline checks for rate limits, permission failures and transient HTTP errors."""
import io
import unittest.mock as m
import gallery as g
from urllib.error import HTTPError
from email.message import Message
api = 'https://api.github.com/repos/djnaoyaman/bpc-media/'


def run(code, headers, expected, success, url=api, times=1):
    h = Message()
    for k, v in headers.items():
        h[k] = str(v)
    with m.patch.object(g.time, 'time', return_value=10000), m.patch.object(g.time, 'sleep') as wait, m.patch.object(g, 'urlopen') as req:
        response = io.BytesIO(b'full content')
        response.url = url
        response.status = 200
        req.side_effect = [HTTPError(url, code, '', h, io.BytesIO()) for i in range(times)] + [response]
        try:
            assert g.get(url) == b'full content' and success
        except HTTPError as e:
            assert e.code == code and (not success)
        assert [c.args[0] for c in wait.call_args_list] == expected
        assert req.call_count == len(expected) + 1


run(403, {}, [], False)
run(403, {'Retry-After': '5'}, [5], True)
run(403, {'X-RateLimit-Remaining': 0, 'X-RateLimit-Reset': 10018}, [19], True)
run(403, {'X-RateLimit-Remaining': 0}, [], False)
run(403, {'Retry-After': '5', 'X-RateLimit-Remaining': 0, 'X-RateLimit-Reset': 10010}, [11], True)
run(403, {'Retry-After': '5'}, [], False, url=g.archive)
run(429, {}, [60, 120], True, times=2)
run(429, {'Retry-After': 'xxx'}, [], False)
run(429, {'Retry-After': 3000}, [], False)
run(429, {'Retry-After': 100}, [100], False, times=2)
run(429, {'Retry-After': 2}, [2, 2], False, times=3)
run(404, {}, [], False)
run(401, {'Retry-After': 3}, [], False)
run(500, {}, [3, 9], True, times=2)
run(502, {}, [3, 9], False, times=3)
print('15 passed')

from urllib.request import HTTPRedirectHandler
runs='actions/runs?event=dynamic&branch=main&per_page=5'
tree='git/trees/'+'a'*40+'?recursive=1'
with m.patch.object(g,'_token','unit-test-only'):
    for name in ['bpc-images','bpc-media']:
        for suffix in [runs,tree]:
            target=api.replace('bpc-media',name)+suffix
            req=g.request_for(target)
            assert req.get_header('Authorization')=='Bearer unit-test-only'
            redirected=HTTPRedirectHandler().redirect_request(req,None,302,'',{},g.archive)
            assert not redirected.has_header('Authorization')
    for u in [g.archive,g.work,api+'issues',api+runs+'&extra=1',api.replace('bpc-media','bpc')+tree,
              api.replace('api.github.com','api.github.com.invalid')+runs]:
        assert not g.request_for(u).has_header('Authorization')
    run(403, {}, [], False, url=api+runs)
    run(401, {}, [], False, url=api+tree)
with m.patch.object(g,'_token',''),m.patch.dict(g.os.environ,GITHUB_ACTIONS='true'):
    try:g.request_for(api+tree)
    except RuntimeError:pass
    else:raise AssertionError('Unexpected anonymous Actions request')
print('Read-only gallery request boundaries passed')
