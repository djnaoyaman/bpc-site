"""Emit a private timing summary on stdout. Never approve or publish recordings.

python3 scripts/summarize-backpackers-audio-proof.py --round 64 .r64/audio/*.check.json

Each NAME.check.json is the Python checker's stdout for one render folder.
Keep the matching NAME.log (renderer stdout), report.json, WAV and TXT files.
History is read only for earlier rounds, so reruns cannot count themselves.
"""
import argparse
from hashlib import sha256
import json
import math
from pathlib import Path
import re
import runpy
import wave

HERE = Path(__file__).resolve().parent
CHECK = runpy.run_path(str(HERE / "check-backpackers-audio-proof.py"))
RATE = CHECK["SAMPLE_RATE"]
require = CHECK["require"]
HISTORY = HERE.parent / "editorial" / "rewrite"


def unique_object(items):
    result = {}
    for key, value in items:
        require(key not in result, f"duplicate JSON key {key}")
        result[key] = value
    return result


def read(path):
    return json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=unique_object)


def canonical(obj):
    return json.dumps(obj, sort_keys=True, allow_nan=False, separators=(",", ":"))


def manuscripts():
    scripts = CHECK["load_scripts"]()
    require(scripts, "missing scripts")
    for key, script in scripts.items():
        body = {name: script[name] for name in ("id", "title", "scenes")}
        encoded = json.dumps(body, ensure_ascii=False, separators=(",", ":")).encode()
        require(script["status"] == "script" and sha256(encoded).hexdigest() == script["scriptSha256"],
                f"{key}: inconsistent current manuscript")
    return scripts


def totals(rows):
    return dict(episodeCount=len(rows), lines=sum(r["lines"] for r in rows),
                totalSamples=sum(r["totalSamples"] for r in rows),
                sampleRate=RATE, levelFlags=sum(len(r["levelFlags"]) for r in rows))


def previous_proofs(round_number, scripts):
    # Older rounds have per-episode sampleRate/checkLevel. Later rounds have
    # aggregate sampleRate and levelFlags. Old digests may legitimately differ.
    paths = {}
    for path in HISTORY.glob("*audio-proof-summary.json"):
        match = re.fullmatch(r"r([1-9][0-9]*)-audio-proof-summary.json", path.name)
        require(match, f"unknown history filename {path}")
        number = int(match[1])
        if number < round_number:
            paths[number] = path
    proofs = set()
    for number, path in sorted(paths.items()):
        doc = read(path)
        rows = doc["episodes"]
        require(type(doc["schema"]) is int and doc["schema"] == 1 and isinstance(rows, list) and rows
                and doc.get("verified", False) is False and doc.get("newAudio", 0) == 0
                and doc["engine"].startswith("FFmpeg libflite"), f"{path}: invalid proof history")
        legacy = number <= 56
        if legacy:
            require(doc["verified"] is False and doc["status"] == "unverified-timing-proof",
                    f"{path}: legacy timing status")
        else:
            require(type(doc["newAudio"]) is int and doc["verification"].strip(),
                    f"{path}: missing proof verification")
            for field, expected in totals(rows).items():
                require(type(doc[field]) is int and doc[field] == expected, f"{path}: {field} mismatch")
        seen = set()
        if number >= 58:
            keys = {r["id"] for r in rows}
            new = len(keys - {key for key, _ in proofs})
            require(type(doc["newEpisodeCount"]) is int and doc["newEpisodeCount"] == new
                    and type(doc["refreshedEpisodes"]) is int and doc["refreshedEpisodes"] == len(rows) - new,
                    f"{path}: historical coverage mismatch")
        if "revalidation" in doc:
            rows = rows + [doc["revalidation"]]
        for row in rows:
            key, digest = row["id"], row["scriptSha256"]
            require(key in scripts and key not in seen, f"{path}: duplicate or unknown {key}")
            seen.add(key)
            count = row["lines"]
            flags = row["checkLevel" if legacy else "levelFlags"]
            require(re.fullmatch("[0-9a-f]{64}", digest)
                    and type(count) is int and count > 0
                    and type(row["totalSamples"]) is int and row["totalSamples"] >= count * (RATE // 5)
                    and (not legacy or row["sampleRate"] == RATE)
                    and isinstance(flags, list) and len(flags) == len(set(flags))
                    and set(flags) <= {f"{key}-l{i:02d}" for i in range(1, count + 1)},
                    f"{path}: invalid historical proof {key}")
            if digest == scripts[key]["scriptSha256"]:
                require(count == sum(len(s["lines"]) for s in scripts[key]["scenes"]),
                        f"{path}: {key} current dialogue count mismatch")
            proofs.add((key, digest))
        if number >= 58:
            require(type(doc["currentDigestProofEpisodes"]) is int
                    and 0 <= doc["currentDigestProofEpisodes"] <= len({key for key, _ in proofs}),
                    f"{path}: invalid historical current count")
    return proofs


def check_group(path, scripts, results):
    require(path.name.endswith(".check.json"), f"{path}: expected NAME.check.json")
    supplied = read(path)
    log = read(path.with_name(path.name.removesuffix(".check.json") + ".log"))
    folder = Path(log["folder"])
    doc = read(folder / "report.json")
    require(log["verified"] is False and doc["verified"] is False and type(doc["schema"]) is int
            and doc["schema"] == 1 and doc["engine"] == "FFmpeg libflite, synthetic timing test only"
            and type(doc["cueVersion"]) is int and doc["cueVersion"] >= 14
            and len(doc["episodes"]) == len(log["episodes"]) > 0,
            f"{path}: expected matching current local timing reports")
    # The saved check does not carry the script hash. Recheck the actual PCM
    # against this same snapshot of the manuscript before attaching its digest.
    voices = {}
    checked = []
    for entry, proof in zip(log["episodes"], doc["episodes"]):
        key = proof["id"]
        require(key in scripts and key not in results, f"{path}: duplicate or unknown {key}")
        require(all(line["castRole"] for line in proof["lines"]), f"{path}: missing role for {key}")
        row = CHECK["check_episode"](folder / key, proof, scripts[key], voices, doc["cueVersion"])
        require(entry["id"] == key and type(entry["lines"]) is int and entry["lines"] == row["lines"]
                and math.isclose(entry["seconds"], row["totalSamples"] / RATE, rel_tol=0, abs_tol=1 / RATE),
                f"{path}: render log mismatch for {key}")
        checked.append(row)
        results[key] = dict(id=key, scriptSha256=proof["scriptSha256"], lines=row["lines"],
                            totalSamples=row["totalSamples"], levelFlags=row["checkLevel"])
    expected = dict(verified=False, sampleRate=RATE, episodes=checked)
    require(canonical(supplied) == canonical(expected), f"{path}: independent check mismatch")


def summarize(round_number, paths):
    require(round_number > 0 and paths, "expected a positive round and at least one checked group")
    scripts = manuscripts()
    proofs = previous_proofs(round_number, scripts)
    results = {}
    for path in paths:
        check_group(path, scripts, results)
    rows = [results[key] for key in scripts if key in results]
    new = len(results.keys() - {key for key, _ in proofs})
    proofs.update((r["id"], r["scriptSha256"]) for r in rows)
    current = sum((k, script["scriptSha256"]) in proofs for k, script in scripts.items())
    return {
        "schema": 1, "engine": "FFmpeg libflite local 24kHz; timing proof only",
        "episodeCount": len(rows), "newEpisodeCount": new, "refreshedEpisodes": len(rows) - new,
        "currentDigestProofEpisodes": current, **totals(rows),
        "verification": f"{len(paths)} groups; independent Python PCM verifies exact bilingual cues, "
                        "manuscript digest, placeholder roles, continuous samples, WAV SHA256 and peak. "
                        "No native pronunciation, acting, listening or production approval.",
        "newAudio": 0, "episodes": rows,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--round", type=int, required=True)
    parser.add_argument("checks", type=Path, nargs="+")
    args = parser.parse_args()
    try:
        summary = summarize(args.round, args.checks)
    except (EOFError, KeyError, OSError, TypeError, ValueError, wave.Error) as error:
        parser.exit(1, f"Timing summary failed: {error}\n")
    print(json.dumps(summary, ensure_ascii=False, indent=2))
