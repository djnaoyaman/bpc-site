"""Offline handoff regression. Public approved panels and SILENCE only.
No audition candidate, reviewer response, approval or release file is created.
"""
import base64
import hashlib
import io
import json
from pathlib import Path
import runpy
import re
r_http = re.compile(r"^(?:https?|wss?|ftp):", re.I)
import tempfile
import wave
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
wb = runpy.run_path(str(root / "scripts/make-backpackers-listening-workbench.py"))
review_validator = runpy.run_path(str(root / "scripts/prepare-backpackers-reviewed-audio.py"))
heard = review_validator["heard"]
heard_matches = review_validator["heard_matches"]
# Exact, individually reviewed audio spellings/weak forms only. Neither a different
# line, script, recording, nor added/missing spoken words can inherit an exception.
for (line, script, media), (blind, canonical) in review_validator["ORTHOGRAPHY"].items():
    row = {"heard": blind}
    clip = {"lineId": line, "scriptSha256": script, "sha256": media, "en": canonical}
    assert heard_matches(row, clip)
    for k in ("lineId", "scriptSha256", "sha256"):
        assert not heard_matches(row, {**clip, k: "invalid"}), (line, k)
    assert not heard_matches({"heard": blind + " extra"}, clip), line
    assert not heard_matches(row, {**clip, "en": canonical + " extra"}), line
assert not heard_matches({"heard": "I could have told you."}, {"en": "I could've told you."})
assert not heard_matches({"heard": "I like it."}, {"en": "I liked it."})
assert heard("I'll let Inés know.") == heard("I'll let Ines know.")
assert heard("InéS") == heard("Ines")
for left, right in [("Inez", "Ines"), ("in s", "Ines"), ("Inés", "Inésa"),
                    ("She told Inés", "She tells Ines"), ("could’ve", "could have"), ("like", "liked")]:
    assert heard(left) != heard(right), (left, right)
release = json.loads((root / "editorial/rewrite/release-manifest.json").read_text())["episodes"]
data = json.loads((root / "rewrite/data.mjs").read_text().split("export default ", 1)[1].strip().removesuffix(";"))
by_id = {e["id"]: e for e in data["episodes"]}
buf = io.BytesIO()
with wave.open(buf, "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(24000)
    w.writeframes(bytes(48000))
silence = buf.getvalue()

with tempfile.TemporaryDirectory() as tmp:
    folder = Path(tmp).resolve()
    packet = dict(schema=1, status=wb["STATUS"], modelPins={}, episodes=[], crossBatchVoiceReuse={})
    panels = lines = 0
    # Check all real eligibility decisions, including the original priority IDs.
    for eid, ep in by_id.items():
        manga = release.get(eid, {}).get("manga", {})
        eligible = wb["approved_manga"](ep, manga)
        assert eligible == ep["media"]["manga"], eid
        if ep.get("artReview", {}).get("status") == "recheck":
            assert not eligible and not ep["media"]["published"], eid
            assert not wb["approved_manga"]({**ep, "media": {"manga": True}}, manga), eid
    # Always test three publicly approved stories. Never turn a held panel into a pass.
    priority = ["sg-02", "sg-01", "th-09", "th-12", "th-10", "th-11", "th-06", "th-04", "th-05", "th-07"]
    priority.extend(i for i in by_id if i not in priority and by_id[i]["media"]["manga"]
                    and len(by_id[i]["art"]["scenes"]) >= 8
                    and sum(len(s["lines"]) for s in by_id[i]["scenes"]) >= 10)
    selected = [i for i in priority if by_id[i]["media"]["manga"]][:3]
    assert len(selected) == 3
    for eid in selected:
        ep, manga = by_id[eid], release[eid]["manga"]
        assert release[eid]["scriptSha256"] == ep["scriptSha256"] and ep["media"]["manga"]
        scenes, clips = {}, []
        assets = {a["panel"]: a for a in manga["assets"]}
        for j, (scene, art) in enumerate(zip(ep["scenes"], manga["scenes"], strict=True), 1):
            sid = f"{eid}-s{j:02}"
            images = []
            for p in art:
                a = assets[p["panel"]]
                images.append(dict(url=(root/a["path"]).as_uri(), sha256=a["sha256"], alt=p["alt"]))
                panels += 1
            scenes[sid] = dict(text=scene["text"], panels=images)
            for row in scene["lines"]:
                line = f"{eid}-l{len(clips)+1:02}"
                f = folder / (line + ".wav")
                f.write_bytes(silence)
                clips.append(dict(**row, episode=eid, sceneId=sid, lineId=line, url=f.as_uri(),
                                  sha256=hashlib.sha256(silence).hexdigest(), seconds=1,
                                  scriptSha256=ep["scriptSha256"], voiceIdentity="SILENT FIXTURE",
                                  delivery="TEST", language="TEST", candidateVoice="NONE"))
                lines += 1
        packet["episodes"].append(dict(id=eid, title=ep["title"], scenes=scenes, clips=clips,
                                        mangaVersion=manga["version"], scriptSha256=ep["scriptSha256"]))
    assert panels >= 24 and lines >= 26
    recovery = runpy.run_path(str(root / "scripts/recover-backpackers-neural-zip.py"))
    held = [eid for eid, ep in by_id.items() if ep.get("artReview", {}).get("status") == "recheck"]
    if held:
        audit = dict(productionApproved=False, requested=sorted(held), checked=dict(
            episodes=[dict(id=i, scriptSha256=by_id[i]["scriptSha256"]) for i in held]))
        assert recovery["handoff"](audit, held) == dict(held=held, exports=[], productionApproved=False)
    out = folder / "handoff"
    exports = recovery["export_each"](wb, packet, [folder], out)
    assert [x["id"] for x in exports] == selected and out.stat().st_mode & 0o077 == 0
    for doc in exports:
        path = Path(doc["path"])
        assert not doc["productionApproved"] and path.stat().st_mode & 0o077 == 0
        assert wb["sha"](path) == doc["workbenchSha256"]
        html = path.read_text()
        assert str(folder) not in html and html.count("data:audio/wav;base64,") == doc["lines"]
        assert all((i + "-l01" in html) == (i == doc["id"]) for i in selected)
    try:
        recovery["export_each"](wb, packet, [folder], out)
    except ValueError as exc:
        assert "already exists" in str(exc)
    else:
        raise AssertionError("handoff overwritten")
    packed = wb["portable_copy"](packet, [folder])
    for ep in packed["episodes"]:
        for item in ep["clips"] + [p for s in ep["scenes"].values() for p in s["panels"]]:
            raw = base64.b64decode(item["url"].split(",", 1)[1], validate=True)
            assert hashlib.sha256(raw).hexdigest() == item["sha256"]
    f.write_bytes(b"invalidated test input")
    try:
        recovery["export_each"](wb, packet, [folder], folder / "invalid")
    except ValueError as exc:
        assert "Changed media" in str(exc)
        assert not (folder / "invalid").exists() and not list(folder.glob(".handoff-*"))
    else:
        raise AssertionError("partial handoff survived")
    try:
        wb["portable_copy"](packet, [folder])
    except ValueError as exc:
        assert "Changed media" in str(exc)
    else:
        raise AssertionError("accepted changed bytes")
    for p in folder.glob("*.wav"):
        p.unlink()
    html = wb["render"](packed)
    assert "file:" not in html and "connect-src 'none'" in html
    output = folder / "offline.html"
    output.write_text(html)
    with sync_playwright() as pw:
        for engine in ("chromium", "webkit"):
            browser = getattr(pw, engine).launch()
            # WebKit's offline emulation can prevent even file: navigation.
            # Deny all network traffic explicitly, including during initial load.
            page = browser.new_page(offline=engine=="chromium", service_workers="block")
            errors = []
            def reject_network(route):
                errors.append("network request from offline review")
                route.abort()
            page.context.route(r_http, reject_network)
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(output.as_uri())
            assert page.url==output.as_uri()
            assert page.evaluate("document.querySelector('meta[http-equiv]').content.includes(\"connect-src 'none'\")")
            assert page.locator("#title").text_content().startswith(selected[0])
            assert page.locator("#context").is_hidden()
            # Exercise only the player and the reveal lock. Never attest or submit.
            page.evaluate("""() => {
                const t = document.createElement("button");
                t.id = "playtest"; t.textContent = "Test";
                t.onclick = () => document.getElementById("audio").play();
                document.body.prepend(t);
            }""")
            page.locator("#audio").evaluate("a=>{a.muted=true}")
            page.click("#playtest")
            # Do not use wait_for_function: it evaluates source strings under the page CSP.
            for _ in range(160):
                if page.locator("#audio").evaluate("a=>a.ended"):
                    break
                page.wait_for_timeout(50)
            else:
                raise AssertionError((engine, "muted test did not finish", page.inner_text("#msg"),errors))
            assert page.is_disabled("#reveal")
            page.locator("#audio").evaluate("a=>{a.muted=false}")
            page.click("#playtest")
            for _ in range(160):
                if page.is_enabled("#reveal"):
                    break
                page.wait_for_timeout(50)
            else:
                state = page.locator("#audio").evaluate("a=>[a.ended,a.duration,a.currentTime,a.muted,a.error?.code]")
                raise AssertionError((engine, "playback did not unlock", state, page.inner_text("#msg"), errors))
            assert "通し再生を確認" in page.inner_text("#measured")
            assert page.evaluate("validTime(1,1) && !validTime(.01,1) && !validTime(1.1,1)")
            assert page.evaluate("""() => {
                const proof={playbackObservedSeconds:Math.round(total*100)/100,
                  playbackTrace:{method:'media-time-v1',intervals:playbackTicks}};
                return playbackTicks.length>0 && validTrace(proof,audio.duration) &&
                  !validTrace({...proof,playbackObservedSeconds:0},audio.duration) &&
                  !validTrace({...proof,playbackTrace:{method:'media-time-v1',intervals:[]}},audio.duration);
            }""")
            page.click("#reveal")
            assert page.locator("#context").is_hidden()
            page.fill("#heard", "SILENT TEST ONLY")
            page.click("#reveal")
            panel = page.locator("#panels img").first
            panel.wait_for(state="visible",timeout=8000)
            assert panel.evaluate("async im=>{await im.decode();return im.naturalWidth>0}")
            assert page.locator("#heard").evaluate("e=>e.readOnly")
            assert page.locator("#en").text_content()==by_id[selected[0]]["scenes"][0]["lines"][0]["en"]
            assert "字句保留" in page.inner_text("#match")
            assert page.input_value("#heard")=="SILENT TEST ONLY"
            assert page.evaluate("""() => matchesScript("We’re here!", "we're HERE") &&
                !matchesScript("like", "liked") && !matchesScript("could’ve","could have") &&
                !matchesScript("Lina", "Lena") && !matchesScript("...", "...") &&
                matchesScript("I'll let Inés know.", "I'll let Ines know.") &&
                matchesScript("InéS", "Ines") &&
                !matchesScript("Inez", "Ines") && !matchesScript("in s", "Ines") &&
                !matchesScript("Inés", "Inésa") && !matchesScript("She told Inés", "She tells Ines")""")
            page.click("#next")
            assert page.evaluate("playbackTicks.length===0")
            assert not page.locator("#match").text_content()
            assert "再生未確認" in page.inner_text("#measured")
            assert page.locator("#heard").is_editable() and not page.input_value("#heard")
            assert page.is_disabled("#reveal") and page.locator("#context").is_hidden()
            assert not errors, errors
            print(f"PASS BPC offline {engine}: {lines} silence mappings, {panels} panel hashes, changed bytes rejected, mute and transcript locks. NO LISTENING.",flush=True)
            browser.close()
