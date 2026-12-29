#!/usr/bin/env python3
"""Offline blind ASR diagnostic for private candidate recordings.

Run only after check-backpackers-neural-audition.py passes. Unconstrained
PocketSphinx decoding is intentionally not primed with the expected line.
Word error rate is a triage aid, never a listening or release approval.
"""
import argparse
from hashlib import sha256
import importlib.metadata
import json
from pathlib import Path
import re
import subprocess
import sys
import unicodedata

def words(text):
    clean = unicodedata.normalize("NFKC", text).casefold().replace("’", "'")
    return re.findall(r"[a-z0-9]+(?:'[a-z]+)?", clean)

def errors(reference, hypothesis):
    prev = list(range(len(hypothesis) + 1))
    for i, a in enumerate(reference, 1):
        row = [i]
        for j,b in enumerate(hypothesis, 1):
            row.append(min(prev[j]+1, row[-1]+1, prev[j-1]+(a!=b)))
        prev = row
    return prev[-1]

def diagnose(folders):
    # Do not permit the decoder to consume a manifest-only transcript.
    verified = json.loads(subprocess.check_output([sys.executable,
        str(Path(__file__).with_name("check-backpackers-neural-audition.py")),
        *map(str, folders)]))
    if importlib.metadata.version("pocketsphinx") != "5.0.4":
        raise ValueError("unverified decoder version")
    from pocketsphinx import Decoder, get_model_path
    model_path = Path(get_model_path()) / "en-us"
    pins = {str(p.relative_to(model_path)): sha256(p.read_bytes()).hexdigest()
            for p in sorted(model_path.rglob("*")) if p.is_file()}
    dec = Decoder(samprate=16000, loglevel="ERROR")
    records = []
    for folder in folders:
        manifest = json.loads((folder/"manifest.json").read_text())
        for line in manifest["lines"]:
            file = folder/line["path"]
            if sha256(file.read_bytes()).hexdigest() != line["sha256"]:
                raise ValueError("source audio changed after verification")
            pcm = subprocess.check_output(["ffmpeg","-nostdin","-v","error","-i",str(file),
                      "-ar","16000","-ac","1","-f","s16le","pipe:1"])
            if not pcm or len(pcm)%2: raise ValueError("invalid resampled audio")
            dec.start_utt()
            dec.process_raw(pcm, False, True)
            dec.end_utt()
            hyp = dec.hyp()
            heard = hyp.hypstr if hyp is not None else ""
            target, observed = words(line["en"]), words(heard)
            if not target: raise ValueError("empty expected line")
            n = errors(target, observed)
            records.append({"lineId":line["lineId"],"episode":line["episode"],
                "audioSha256":line["sha256"],"candidateVoice":line["candidateVoice"],
                "expected":line["en"],"decoded":heard,"referenceWords":len(target),
                "editErrors":n,"flag":n>0})
    count=sum(r["referenceWords"] for r in records)
    n=sum(r["editErrors"] for r in records)
    return {"schema":1,"status":"private-unconstrained-asr-triage-only",
        "decoder":"PocketSphinx 5.0.4 US English bundled model",
        "modelSha256":pins,"episodeCount":len({r["episode"] for r in records}),
        "lines":len(records),"exactLines":sum(not r["flag"] for r in records),
        "flaggedLines":sum(r["flag"] for r in records),"referenceWords":count,
        "editErrors":n,"wordErrorRate":round(n/count,6),
        "listening":"pending","productionApproved":False,
        "warning":"ASR mismatches can reflect decoder/accent/normalization limitations; exact matches do not demonstrate natural pronunciation or acting.",
        "verifiedAudio":verified,"records":records}

if __name__ == "__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("folders", nargs="+", type=Path)
    a=p.parse_args()
    print(json.dumps(diagnose(a.folders),ensure_ascii=False,indent=2))
