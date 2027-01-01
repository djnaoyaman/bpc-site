#!/usr/bin/env python3
"""Private offline listening workbench for verified candidate audio.

Reads local candidate batches and current manuscript/publication manifest.
Creates a single private HTML draft-review interface, never changes release state.
"""
import argparse
import base64
import copy
from urllib.parse import unquote, urlsplit
import hashlib
import json
import os
from pathlib import Path
import stat
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent.parent
STATUS = "PRIVATE_LISTENING_DRAFT_NOT_APPROVAL"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def private(path, exists=True):
    p = path.absolute()
    base = Path(tempfile.gettempdir()).resolve()
    require(p.resolve() == p and base in p.parents
            and ROOT not in p.parents, "Unsafe private path: " + str(p))
    require(not exists or p.exists(), "Missing path: " + str(p))
    return p


def sha(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def approved_manga(ep, m):
    return (ep["media"]["manga"] and m.get("verified") is True
            and m.get("format") == "panels"
            and m.get("artDirection", {}).get("status") == "pass"
            and m["artDirection"]["version"] == m["version"]
            and ep.get("artReview", {}).get("status") == "pass"
            and m.get("afterDialogueScenes", []) == ep["art"].get("afterDialogueScenes", [])
            and [[(p["panel"], p["alt"], p.get("afterDialogue", False), p.get("beforeLine")) for p in s] for s in m["scenes"]]
            == [[(p["panel"], p["alt"], p.get("afterDialogue", False), p.get("beforeLine")) for p in s] for s in ep["art"]["scenes"]])


def packets(folders, ids, limit):
    folders = [private(p) for p in folders]
    for folder in folders:
        require(folder.is_dir() and folder.stat().st_mode & 0o077 == 0
                and all(f.is_file() and not f.is_symlink()
                                        for f in folder.iterdir()), "Unsafe candidate folder")
    checked = json.loads(subprocess.check_output(
        [sys.executable, str(ROOT / "scripts/check-backpackers-neural-audition.py"),
         *map(str, folders)]))
    require(checked["status"] == "private-candidate-not-for-release"
            and checked["productionAudio"] == 0 and checked["listening"] == "pending",
            "Unexpected checker result")
    verified = {x["id"]: x for x in checked["episodes"]}
    require(len(verified) == checked["episodeCount"] and set(ids) <= set(verified)
            and len(ids) == len(set(ids)), "Invalid selected episodes")
    corpus = json.loads((ROOT / "rewrite/data.mjs").read_text(encoding="utf-8")
                        .split("export default ", 1)[1].strip().removesuffix(";"))
    eps = {x["id"]: x for x in corpus["episodes"]}
    release = json.loads((ROOT / "editorial/rewrite/release-manifest.json")
                         .read_text(encoding="utf-8"))["episodes"]
    rows = {}
    for folder in folders:
        for row in json.loads((folder / "manifest.json").read_text(encoding="utf-8"))["lines"]:
            rows.setdefault(row["episode"], []).append((folder, row))
    result, excluded = [], []
    for eid in ids or sorted(verified, key=lambda x: (verified[x]["seconds"], eps[x]["number"])):
        ep = eps[eid]
        m = release.get(eid, {}).get("manga", {})
        eligible = approved_manga(ep, m)
        if not eligible:
            require(not ids, "Requested episode lacks approved manga: " + eid)
            excluded.append(eid)
            continue
        if len(result) >= limit:
            continue
        require(ep["scriptSha256"] == verified[eid]["scriptSha256"]
                == release[eid]["scriptSha256"]
                and len(m["scenes"]) == len(ep["scenes"]), "Stale media: " + eid)
        scenes = {f"{eid}-s{i:02}": {"text": s["text"], "panels": [],
                                    "afterDialogue": i in m.get("afterDialogueScenes", [])}
                  for i, s in enumerate(ep["scenes"], 1)}
        assets = {a["panel"]: a for a in m["assets"]}
        ordered = []
        for i, scene in enumerate(m["scenes"], 1):
            require(bool(scene), "Empty manga scene")
            for panel in scene:
                a = assets[panel["panel"]]
                f = ROOT / a["path"]
                require(f.resolve() == f and ROOT / "rewrite" in f.parents
                        and f.is_file() and sha(f) == a["sha256"], "Art digest/path mismatch")
                scenes[f"{eid}-s{i:02}"]["panels"].append(
                    {"url": f.as_uri(), "alt": panel["alt"], "sha256": a["sha256"]})
                if "beforeLine" in panel:
                    scenes[f"{eid}-s{i:02}"].setdefault("panelCues", []).append([a["panel"],panel["beforeLine"]])
                if panel.get("afterDialogue"):
                    scenes[f"{eid}-s{i:02}"].setdefault("trailingPanels", []).append(a["panel"])
                ordered.append(a["panel"])
        require(ordered == sorted(assets) == m["artDirection"]["panelsReviewed"]
                and len(assets) == len(m["assets"]),
                "Panel order mismatch")
        clips = []
        require(len(rows[eid]) == verified[eid]["lines"], "Missing candidate lines")
        for folder, row in rows[eid]:
            f = private(folder / row["path"])
            require(row["sceneId"] in scenes and sha(f) == row["sha256"],
                    "WAV changed since verifier")
            clips.append({k: row[k] for k in (
                "episode", "lineId", "sceneId", "speaker", "voiceIdentity", "delivery",
                "en", "ja", "candidateVoice", "language", "scriptSha256", "sha256", "seconds")
            } | {"url": f.as_uri()})
        result.append({"id": eid, "title": ep["title"], "scriptSha256": ep["scriptSha256"],
                       "mangaVersion": m["version"], "scenes": scenes, "clips": clips})
    require(bool(result) and (not ids or len(result) == len(ids)), "No eligible selection")
    return {"schema": 1, "status": STATUS, "modelPins": checked["artifactSha256"],
            "episodes": result, "excluded": excluded,
            "crossBatchVoiceReuse": checked["crossBatchVoiceReuse"]}


def portable_copy(data, folders):
    """Copy only the selected lines and panels without sharing local paths."""
    out = copy.deepcopy(data)
    budget = 64 * 1024 * 1024
    allowed = {private(p) for p in folders}

    def pack(item, mime):
        nonlocal budget
        u = urlsplit(item["url"])
        path = Path(unquote(u.path))
        require(u.scheme == "file" and not (u.netloc or u.query or u.fragment)
                and path.resolve() == path and path.is_file(), "Invalid local asset")
        if mime == "audio/wav":
            require(path.parent in allowed and path.name == item["lineId"] + ".wav",
                    "Unexpected candidate source")
        else:
            require(ROOT / "rewrite" / "versions" in path.parents and path.suffix == ".webp",
                    "Unexpected art source")
        require(0 < path.stat().st_size <= min(budget, 12 * 1024 * 1024),
                "Media limit exceeded. Select fewer episodes.")
        raw = path.read_bytes()
        budget -= len(raw)
        require(budget >= 0 and hashlib.sha256(raw).hexdigest() == item["sha256"],
                "Changed media during private export")
        item["url"] = "data:" + mime + ";base64," + base64.b64encode(raw).decode("ascii")

    for ep in out["episodes"]:
        for clip in ep["clips"]:
            pack(clip, "audio/wav")
        for scene in ep["scenes"].values():
            for panel in scene["panels"]:
                pack(panel, "image/webp")
    out["portable"] = True
    return out


def safe_json(value):
    return (json.dumps(value, ensure_ascii=False)
            .replace("&", "\\u0026").replace("<", "\\u003c").replace(">", "\\u003e"))


HTML = '''<!doctype html><html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; media-src file: blob:; img-src file: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'; form-action 'none'; base-uri 'none'">
<title>BPC 非公開音声検品</title>
<style>body{font:16px system-ui,sans-serif;max-width:900px;margin:auto;padding:20px;color:#ecedea;background:#20252b}section{border:1px solid #626871;border-radius:8px;padding:16px}button,input,textarea{font:inherit;margin:.3rem;padding:.45rem}textarea{width:95%;min-height:5rem}audio{width:100%}img{max-width:100%;max-height:70vh;object-fit:contain}label{display:block;margin:.6rem 0}button:disabled{opacity:.5}p{line-height:1.6}</style>
</head><body><h1>非公開・音声検品</h1><p>候補の試聴、原稿・漫画との照合、手動の下書き。ここでの記録は最終承認ではありません。実際の聴取と独立検品を省略しないでください。</p>
<label>検品担当 <input id="reviewer" autocomplete="off"></label>
<button id="export">検品下書きJSONを保存</button>
<label>下書きを再開（ローカルファイルのみ） <input id="resume" type="file" accept="application/json,.json"></label>
<p id="progress" role="status" aria-live="polite"></p><p id="msg" role="status" aria-live="polite"></p>
<section><h2 id="title"></h2><p id="meta"></p><audio id="audio" controls preload="none"></audio><p id="measured" role="status"></p>
<label>原稿を見る前に、聞こえた英文を記録 <textarea id="heard"></textarea></label>
<button id="reveal" disabled>原稿・漫画を表示</button>
<div id="context" hidden><p id="match" role="status"></p><p id="en" lang="en"></p><p id="ja"></p><p id="narration"></p><div id="lead"></div><div id="panels"></div>
<label><input id="pronunciation" type="checkbox">発音・明瞭さを確認</label>
<label><input id="naturalness" type="checkbox">自然な間・演技を確認</label>
<label><input id="identity" type="checkbox">配役・声の一貫性を確認</label>
<label><input id="sync" type="checkbox">正本の台詞と漫画の場面を確認</label>
<label><input id="attested" type="checkbox">実音を聞き、上記と照合した（自動判定ではない）</label>
<label>検品メモ（要修正の場合は必須） <textarea id="notes"></textarea></label>
<button id="accept">合格候補の下書き</button><button id="reject">要修正の下書き</button></div>
<button id="prev">前の台詞</button><button id="next">次の台詞</button><button id="pending">次の未検品台詞</button>
</section><script id="bundle" type="application/json">__DATA__</script><script>__JS__</script></body></html>'''

JS = r'''"use strict";
const get = id => document.getElementById(id);
const data = JSON.parse(get("bundle").textContent);
const lines = data.episodes.flatMap(ep => ep.clips.map(c => ({...c, ep, scene: ep.scenes[c.sceneId]})));
const key = c => c.episode + ":" + c.lineId;
const checks = ["pronunciation", "naturalness", "identity", "sync"];
const reviews = new Map();
const audio = get("audio");
let blindText = "";
let playbackTicks = [];
let idx = 0, played = false, revealed = false, playing = false, prior = 0, total = 0;
function say(s){get("msg").textContent=s}
// Mirror heard() for English dialogue. Never change the blind text or recommendation.
function words(value){
  const normalized=value.normalize("NFKC").toLowerCase().replace(/[‘’]/g,"'")
    .replace(/(?<![\p{L}\p{N}_])inés(?![\p{L}\p{N}_])/gu,"ines");
  return (normalized.match(/[a-z0-9]+(?:'[a-z0-9]+)*/g)||[]).join(" ");
}
function matchesScript(text,en){
  const value=words(text);
  return !!value && value===words(en);
}
function progress(){
  const accepted=lines.filter(c=>reviews.get(key(c))?.recommendation==="accept");
  const held=accepted.filter(c=>!matchesScript(reviews.get(key(c)).heard,c.en));
  get("progress").textContent = (idx+1)+"/"+lines.length+" 台詞・合格候補 "+(accepted.length-held.length)+"・要修正 "+(reviews.size-accepted.length)+"・残 "+(lines.length-reviews.size)
   +"・字句保留 "+held.length+(held.length?"（"+held.map(c=>c.lineId).join("、")+"）":"");
  get("pending").disabled = !lines.some((c, i)=>i!==idx&&!reviews.has(key(c)));
}
function proof(c){return {episode:c.episode,lineId:c.lineId,sceneId:c.sceneId,sha256:c.sha256,scriptSha256:c.scriptSha256,mangaVersion:c.ep.mangaVersion,afterDialogue:!!c.scene.afterDialogue,...(c.scene.trailingPanels?{trailingPanels:c.scene.trailingPanels}:{}),...(c.scene.panelCues?{panelCues:c.scene.panelCues}:{}),panelSha256:c.scene.panels.map(p=>p.sha256)}}
function validTime(t,d){
  return Number.isFinite(t)&&Number.isFinite(d)&&d>0&&t>0&&
    t>=Math.max(d-.35,d*.9)-.00501&&t<=d+.00501;
}
function validTrace(r,d){
  if(!("playbackTrace" in r))return true; // Legacy exports need separate provenance checks.
  const t=r.playbackTrace;
  if(t?.method!=="media-time-v1"||!Array.isArray(t.intervals)||!t.intervals.length)return false;
  let end=0, sum=0;
  for(const pair of t.intervals){
    if(!Array.isArray(pair)||pair.length!==2||!pair.every(Number.isFinite))return false;
    const [a,b]=pair;
    if(a<end||b<=a||b-a>=1.5||b>d+.00501)return false;
    end=b; sum+=b-a;
  }
  return Math.round(sum*100)/100===r.playbackObservedSeconds;
}
function clearPass(){
  played=false; total=0; playbackTicks=[]; get("reveal").disabled=true;
  get("measured").textContent="再生未確認。等速で最初から最後まで聴いてください。";
}
function openLine(){
  clearPass();
  audio.pause(); blindText=""; played=false; revealed=false; playing=false; prior=0; total=0;
  const c=lines[idx]; audio.src=c.url; audio.playbackRate=1;
  get("title").textContent=c.episode+" · "+c.lineId;
  get("meta").textContent=[c.ep.title,c.speaker,c.voiceIdentity,c.delivery,c.candidateVoice,c.language].join(" · ");
  const others=(data.crossBatchVoiceReuse[c.candidateVoice]||[]).filter(x=>x!==c.voiceIdentity);
  if(others.length)get("meta").textContent+=" · 同一候補声の他役（要比較） "+others.join(" / ");
  get("heard").readOnly=false;get("heard").value=""; get("notes").value="";get("reveal").disabled=true;
  get("match").textContent="";get("context").hidden=true; get("panels").replaceChildren(); get("lead").replaceChildren();
  for(const k of [...checks,"attested"]) get(k).checked=false;
  get("prev").disabled=idx===0;get("next").disabled=idx===lines.length-1;progress();
  say(reviews.has(key(c))?(!matchesScript(reviews.get(key(c)).heard,c.en)?"字句保留の原票を保護しています。":"下書き済み。再検品で上書きできます。"):"最初から最後まで音声を聞いてください。");
}
audio.addEventListener("playing",()=>{if(audio.currentTime<0.02||played)clearPass();playing=true;prior=audio.currentTime});
audio.addEventListener("pause",()=>{observeTime();playing=false});
audio.addEventListener("seeking",()=>{playing=false;clearPass()});
audio.addEventListener("seeked",()=>{prior=audio.currentTime;playing=!audio.paused});
audio.addEventListener("volumechange",()=>{if(audio.muted||audio.volume===0)clearPass()});
audio.addEventListener("ratechange",()=>{if(audio.playbackRate!==1)clearPass()});
function observeTime(){
  const dt=audio.currentTime-prior;
  if(playing&&!audio.muted&&audio.volume>0&&audio.playbackRate===1&&dt>0&&dt<1.5){
    playbackTicks.push([prior,audio.currentTime]);
    total+=dt;
  }
  prior=audio.currentTime;
}
audio.addEventListener("timeupdate",observeTime);
audio.addEventListener("ended",()=>{observeTime();playing=false;const d=audio.duration;played=Number.isFinite(d)&&d>0&&total<=d+.005&&total>=Math.max(d-.35,d*.9)&&validTime(Math.round(total*100)/100,lines[idx].seconds);
  get("measured").textContent=played?"通し再生を確認　"+total.toFixed(2)+" 秒":"再生計測が不足しています。消音・速度・再生位置を確認し、冒頭から聴き直してください。";
  get("reveal").disabled=!played;say(played?"聞こえた内容を記録し、原稿を開いてください。":"通し再生を確認できませんでした。もう一度再生してください。")});
get("reveal").onclick=()=>{
  if(!played||!get("heard").value.trim()){say("通し再生と聞き取った内容の記入が必要です。聞き取れない場合はその旨を記録してください。");return}
  if(revealed)return;
  blindText=get("heard").value.trim();get("heard").readOnly=true;revealed=true;
  const c=lines[idx]; get("en").textContent=c.en;get("ja").textContent=c.ja;get("narration").textContent=c.scene.text+(c.scene.afterDialogue?" 【この絵は場面の最後の台詞の後に表示】":"");
  if(c.scene.panelCues){
    const pos=c.ep.clips.filter(x=>x.sceneId===c.sceneId).findIndex(x=>x.lineId===c.lineId)+1;
    for(const [panel,turn] of c.scene.panelCues){
      get("narration").textContent+=" 【第"+panel+"コマはこの場面の"+turn+"番目の台詞の直前に表示】";
      if(pos<turn&&panel>1){
        const prev=Object.values(c.ep.scenes).flatMap(s=>s.panels)[panel-2];
        const img=document.createElement("img");img.src=prev.url;img.alt=prev.alt;
        get("narration").textContent+=" 【現在は第"+(panel-1)+"コマまで。次の絵は比較用】";
        img.style.maxWidth="100%";get("lead").append(img);
        break;
      }
    }
  }
  if(c.scene.trailingPanels)get("narration").textContent+=" 【第"+c.scene.trailingPanels.join("・")+"コマは最後の台詞の後に表示】";
  for(const p of c.scene.panels){const img=document.createElement("img");img.src=p.url;img.alt=p.alt;get("panels").append(img)}
  get("context").hidden=false;
  get("match").textContent=matchesScript(blindText,c.en)?"":"字句保留　聞き取りと原稿に違いがあります。採用を推奨しても公開は保留されます。聞き取りはそのまま残し、気づいた点をメモしてください。";
};
function record(recommendation){
  const c=lines[idx], reviewer=get("reviewer").value.trim(), heard=blindText, notes=get("notes").value.trim();
  const flags=Object.fromEntries(checks.map(k=>[k,get(k).checked]));
  const panelOK=[...get("lead").children].every(im=>im.complete&&im.naturalWidth>0)&&[...get("panels").children].length===c.scene.panels.length&&[...get("panels").children].every(im=>im.complete&&im.naturalWidth>0);
  if(!played||!audio.ended||!validTime(Math.round(total*100)/100,c.seconds)||!revealed||!reviewer||!heard||get("heard").value.trim()!==heard||!get("attested").checked||
     (recommendation==="accept"&&(!checks.every(k=>flags[k])||!panelOK))||
     (recommendation==="revise"&&!notes)){say("実聴、検品担当、聞き取り、確認項目、画像表示、または修正メモが未完です。");return}
  const previous=reviews.get(key(c));
  if(previous && !matchesScript(previous.heard,c.en)){
    say("字句保留の原票を保護しています。別の版の検品は新しい検品画面で行ってください。");return;
  }
  reviews.set(key(c),{...proof(c),reviewer,heard,notes,checks:flags,attested:true,recommendation,playbackObservedSeconds:Math.round(total*100)/100,
    playbackTrace:{method:"media-time-v1",intervals:playbackTicks.slice()},reviewedAt:new Date().toISOString()});
  if(idx<lines.length-1){idx++;openLine()}else{progress();say("下書き保存。最終承認ではありません。")}
}
get("accept").onclick=()=>record("accept");
get("reject").onclick=()=>record("revise");
get("next").onclick=()=>{if(idx<lines.length-1){idx++;openLine()}};
get("prev").onclick=()=>{if(idx>0){idx--;openLine()}};
get("pending").onclick=()=>{
  const next=lines.findIndex((c,i)=>i>idx&&!reviews.has(key(c)));
  const pending=next<0?lines.findIndex((c,i)=>i<idx&&!reviews.has(key(c))):next;
  if(pending>=0){idx=pending;openLine()}
};
get("export").onclick=()=>{
  const doc={schema:1,status:data.status,modelPins:data.modelPins,productionApproved:false,records:[...reviews.values()]};
  const url=URL.createObjectURL(new Blob([JSON.stringify(doc,null,2)+"\n"],{type:"application/json"}));
  const a=document.createElement("a");a.href=url;a.download="bpc-private-listening-draft.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
get("resume").onchange=async event=>{
  const input=event.target;
  input.disabled=true;
  try{
    const f=input.files[0];if(!f||f.size>20000000)throw Error("Invalid file");
    const d=JSON.parse(await f.text());
    if(d.schema!==1||d.status!==data.status||d.productionApproved!==false||!same(d.modelPins,data.modelPins)||!Array.isArray(d.records))throw Error("Draft schema or model differs");
    const staged=new Map(), avail=new Map(lines.map(c=>[key(c),c]));
    for(const r of d.records){
      const c=avail.get(key(r));
      if(!c||staged.has(key(r))||!same(r.panelCues,c.scene.panelCues)||!Object.entries(proof(c)).every(([k,v])=>same(r[k],v))||
         !["accept","revise"].includes(r.recommendation)||typeof r.reviewer!=="string"||!r.reviewer.trim()||
         typeof r.heard!=="string"||!r.heard.trim()||typeof r.notes!=="string"||r.attested!==true||
         !validTime(r.playbackObservedSeconds,c.seconds)||!validTrace(r,c.seconds)||!r.checks||
         !checks.every(k=>typeof r.checks[k]==="boolean")||(r.recommendation==="accept"&&!checks.every(k=>r.checks[k]))||
         (r.recommendation==="revise"&&!r.notes.trim()))throw Error("Stale, duplicated or incomplete draft");
      staged.set(key(r),r);
    }
    for(const [k,r] of staged){
      if(reviews.has(k)&&!same(reviews.get(k),r))throw Error("同じ台詞の下書きが競合しています（"+k+"）");
    }
    const before=reviews.size;
    for(const [k,r] of staged)reviews.set(k,r);
    const first=lines.findIndex(c=>!reviews.has(key(c)));
    if(before===0&&first>=0&&!played&&!revealed&&!playing&&!get("heard").value.trim()){
      idx=first;openLine();
    }else{progress()}
    say((reviews.size-before)+"件の下書きを追加しました。全"+reviews.size+"件。最終承認ではありません。");
  }catch(e){say("復元できません: "+e.message)}
  finally{input.value="";input.disabled=false}
};
audio.addEventListener("error",()=>say("ローカル候補にアクセスできません。元の非公開ファイルを確認してください。"));
openLine();'''


def render(data):
    template = HTML
    if data.get("portable"):
        template = template.replace("file: blob:", "data:").replace(
            "非公開・音声検品</h1>", "非公開・音声検品</h1><p>音声と原画を内蔵しています。外部への共有・公開は禁止です。</p>")
    return template.replace("__JS__", JS, 1).replace("__DATA__", safe_json(data), 1)


def self_test():
    fixture = {"schema": 1, "status": STATUS, "episodes": [], "modelPins": {},
               "probe": "</script><img src=x>&"}
    text = render(fixture)
    assert "</script><img src=x>" not in text and json.loads(safe_json(fixture)) == fixture
    assert "connect-src 'none'" in text and "productionApproved:false" in text
    with tempfile.TemporaryDirectory() as d:
        p = Path(d)
        assert private(p) == p
        for bad in (ROOT / "rewrite" / "bad.html", p / "missing.html"):
            try:
                private(bad)
            except ValueError:
                pass
            else:
                raise AssertionError("Unsafe/missing path accepted")
    # Parse JavaScript without executing browser or generating a media file.
    subprocess.run(["node", "-e", "new Function(require('fs').readFileSync(0,'utf8'))"],
                   input=JS, text=True, check=True)
    print("PASS private workbench escaping/path/JS syntax; no audio heard or approved")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folders", nargs="*", type=Path)
    parser.add_argument("--output", type=Path)
    parser.add_argument("--episode", action="append", default=[])
    parser.add_argument("--limit", type=int, default=93)
    parser.add_argument("--portable", action="store_true",
                        help="Embed verified WAV and WebP bytes for an offline private handoff")
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        self_test()
        return
    require(args.folders and args.output and 1 <= args.limit <= 332
            and len(args.episode) <= args.limit, "Folders, output and valid limit required")
    output = private(args.output, exists=False)
    parent = private(output.parent)
    require(output.suffix == ".html" and not output.exists() and not output.is_symlink()
            and all(output.parent != folder.absolute() for folder in args.folders)
            and parent.is_dir() and stat.S_IMODE(parent.stat().st_mode) & 0o077 == 0,
            "Output must be a new HTML file in a separate private 0700 directory")
    data = packets(args.folders, args.episode, args.limit)
    if args.portable:
        require(args.episode, "Portable copies require explicit episode IDs")
        data = portable_copy(data, args.folders)
    text = render(data)
    with open(output, "x", encoding="utf-8",
              opener=lambda path, flags: os.open(path, flags | os.O_NOFOLLOW, 0o600)) as f:
        f.write(text)
        f.flush()
        os.fsync(f.fileno())
    digest = hashlib.sha256(text.encode("utf-8")).hexdigest()
    require(sha(output) == digest, "Written private workbench differs")
    print(json.dumps({"status": STATUS, "episodes": len(data["episodes"]),
                      "lines": sum(len(e["clips"]) for e in data["episodes"]),
                      "excludedNoApprovedManga": data["excluded"],
                      "portable": args.portable, "workbenchSha256": digest,
                      "productionApproved": False}, ensure_ascii=False))


if __name__ == "__main__":
    main()
