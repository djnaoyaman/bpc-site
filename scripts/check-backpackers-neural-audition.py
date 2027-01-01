#!/usr/bin/env python3
"""Verify private candidate audio against current canonical dialogue, not pronunciation.
Read-only. No audio publication or listening approval. Accepts one or more private batches.
"""
import argparse
import array
import hashlib
import json
import math
from pathlib import Path
import re
import subprocess
import sys
import wave

PINS = {
    "model": "beb0d1848dee9a49da392cc3df26958d46cfa35d321edf434f52949153f0df3a",
    "voices": "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d",
}
ENGINE = "kokoro-onnx 0.6.1 / Kokoro-82M v1.0"

def require(condition, message):
    if not condition:
        raise ValueError(message)

def pcm(path):
    with wave.open(str(path), "rb") as w:
        require((w.getnchannels(), w.getsampwidth(), w.getframerate(), w.getcomptype())
                == (1, 2, 24000, "NONE"), f"invalid PCM: {path}")
        raw = w.readframes(w.getnframes())
        require(len(raw) == 2 * w.getnframes(), f"truncated PCM: {path}")
        return raw

def check(folders):
    ids, global_cast, verified, counts = set(), {}, [], 0
    # Pin every batch to the same canonical snapshot. The planner orders
    # episodes by story order, even if a manifest lists them in reverse.
    batches = []
    for folder in folders:
        m = json.loads((folder / "manifest.json").read_text())
        require(m["schema"] == 1 and m["status"] == "private-candidate-not-for-release"
                and m["engine"] == ENGINE and m["artifactSha256"] == PINS, "wrong manifest version or engine")
        require(m["modelLicense"] == "Apache-2.0" and m["wrapperLicense"] == "MIT"
                and "socket probes denied" in m["networkGuard"], "missing license/offline declaration")
        episodes = m["episodes"]
        require(episodes and all(re.fullmatch(r"[a-z]+-[0-9]{2}", e) for e in episodes)
                and len(set(episodes)) == len(episodes) and not ids.intersection(episodes), "duplicate or invalid episode")
        ids.update(episodes)
        batches.append((folder, m))
    plan = json.loads(subprocess.check_output(["node", str(Path(__file__).with_name(
        "plan-backpackers-recording.mjs")), *sorted(ids)]))
    by_episode = {}
    for batch in plan["batches"]:
        ep = batch["episode"]
        by_episode.setdefault(ep, []).extend(
            {**line, "episode": ep, "scriptSha256": batch["scriptSha256"]}
            for line in batch["lines"])
    require(set(by_episode) == ids, "missing or unexpected episode in recording plan")
    for folder, m in batches:
        episodes = m["episodes"]
        exact = [line for ep, lines in by_episode.items() if ep in episodes for line in lines]
        cast = m["cast"]
        require(set(cast) == {l["voiceIdentity"] for l in exact}
                and len(set(cast.values())) == len(cast), "batch cast mismatch/collision")
        for identity, voice in cast.items():
            require(re.fullmatch(r"[ab][fm]_[a-z0-9_]+", voice), f"invalid voice: {identity}")
            require(global_cast.setdefault(identity, voice) == voice, f"voice changed: {identity}")
        require(len(m["lines"]) == len(exact), "missing/extra lines")
        clips, durations, digests = {}, {}, {}
        expected_paths = {"manifest.json"}
        for rec, expected in zip(m["lines"], exact):
            line = expected["lineId"]
            require(all(rec[k] == v for k, v in expected.items()), f"exact-dialogue mismatch: {line}")
            voice = cast[expected["voiceIdentity"]]
            require(rec["candidateVoice"] == voice and rec["language"] == ("en-us" if voice[0] == "a" else "en-gb")
                    and rec["listening"] == "pending" and rec["path"] == line + ".wav", f"voice/status/path mismatch: {line}")
            f = folder / rec["path"]
            expected_paths.add(f.name)
            with f.open("rb") as stream:
                require(hashlib.file_digest(stream, "sha256").hexdigest() == rec["sha256"], f"hash mismatch: {line}")
            raw = pcm(f)
            samples = array.array("h", raw)
            if sys.byteorder != "little":
                samples.byteswap()
            seconds = len(samples) / 24000
            require(0.25 <= seconds <= 35, f"duration: {line}")
            peak = max(abs(x) for x in samples) / 32767
            rms = math.sqrt(sum(x*x for x in samples) / len(samples)) / 32767
            require(0.015 - 0.0001 <= rms and peak <= 1 and abs(seconds-rec["seconds"]) <= 0.000001
                    and abs(peak-rec["peak"]) < 0.0001 and abs(rms-rec["rms"]) < 0.0001, f"signal/metric mismatch: {line}")
            if "rawPeak" in rec or "gain" in rec:
                raw_peak, gain = rec.get("rawPeak"), rec.get("gain")
                require(isinstance(raw_peak, (int, float)) and isinstance(gain, (int, float))
                        and math.isfinite(raw_peak) and math.isfinite(gain) and raw_peak > 0
                        and 0.5 <= gain <= 1 and abs(gain-min(1, 0.98/raw_peak)) < 0.00001
                        and abs(raw_peak*gain-peak) < 0.0001, f"attenuation mismatch: {line}")
            ep = rec["episode"]
            clips.setdefault(ep, []).append(raw)
            durations[ep] = durations.get(ep, 0) + len(samples)
            digests[ep] = rec["scriptSha256"]
        for ep in episodes:
            f = folder / (ep + "-audition.wav")
            expected_paths.add(f.name)
            require(pcm(f) == b"".join(clip + bytes(19200) for clip in clips[ep]), f"combined audio mismatch: {ep}")
            verified.append({"id": ep, "scriptSha256": digests[ep], "lines": len(clips[ep]),
                             "seconds": round(durations[ep]/24000, 6)})
        require({p.name for p in folder.iterdir()} == expected_paths, f"unexpected candidate files: {folder}")
        counts += len(exact)
    by_voice = {}
    for identity, voice in global_cast.items():
        by_voice.setdefault(voice, []).append(identity)
    return {"schema": 1, "status": "private-candidate-not-for-release", "engine": ENGINE,
            "artifactSha256": PINS, "episodeCount": len(ids), "lines": counts,
            "seconds": round(sum(e["seconds"] for e in verified), 6), "episodes": verified,
            "cast": global_cast, "crossBatchVoiceReuse": {v: k for v, k in by_voice.items() if len(k) > 1},
            "productionAudio": 0, "listening": "pending", "verification": "Exact current bilingual line/scene/role/digest, WAV SHA-256, PCM format/metrics, exact combined audio and recurring stock voice mapping; no pronunciation/performance approval."}

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folders", nargs="+", type=Path)
    print(json.dumps(check(parser.parse_args().folders), ensure_ascii=False, indent=2))
