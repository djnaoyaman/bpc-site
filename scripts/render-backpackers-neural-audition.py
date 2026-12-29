#!/usr/bin/env python3
"""Private, offline candidate recordings; never writes to the release manifest or site.
Requires pinned model artifacts and kokoro-onnx 0.6.1. No automatic listening claim.
"""
import argparse
import hashlib
import importlib.metadata
import json
from pathlib import Path
import subprocess
import tempfile
import wave

import numpy as np

PINS = {
    "model": "beb0d1848dee9a49da392cc3df26958d46cfa35d321edf434f52949153f0df3a",
    "voices": "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d",
}

def digest(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()

def write_wav(path, pcm, sr):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.astype("<i2").tobytes())

def enforce_offline():
    """Linux-only fail-closed network guard for this candidate renderer."""
    import ctypes
    import ctypes.util
    import errno
    import socket
    lib = ctypes.CDLL(ctypes.util.find_library("seccomp") or "libseccomp.so.2", use_errno=True)
    lib.seccomp_init.argtypes = [ctypes.c_uint32]
    lib.seccomp_init.restype = ctypes.c_void_p
    lib.seccomp_syscall_resolve_name.argtypes = [ctypes.c_char_p]
    lib.seccomp_syscall_resolve_name.restype = ctypes.c_int
    lib.seccomp_rule_add.argtypes = [ctypes.c_void_p, ctypes.c_uint32, ctypes.c_int, ctypes.c_uint]
    lib.seccomp_load.argtypes = [ctypes.c_void_p]
    lib.seccomp_release.argtypes = [ctypes.c_void_p]
    ctx = lib.seccomp_init(0x7fff0000)
    if not ctx:
        raise RuntimeError("offline guard cannot be initialized")
    try:
        for name in (b"socket", b"connect", b"sendto", b"sendmsg", b"sendmmsg"):
            syscall = lib.seccomp_syscall_resolve_name(name)
            if syscall < 0 or lib.seccomp_rule_add(ctx, 0x00050000 | errno.EPERM, syscall, 0):
                raise RuntimeError("cannot block network syscall: "+str(name))
        if lib.seccomp_load(ctx):
            raise RuntimeError("cannot enable offline guard")
    finally:
        lib.seccomp_release(ctx)
    for family in (socket.AF_INET, socket.AF_INET6):
        try:
            s = socket.socket(family)
        except PermissionError:
            continue
        s.close()
        raise RuntimeError("network guard did not block socket creation")

def main():
    p = argparse.ArgumentParser(description=__doc__)
    for name in ("model", "voices", "cast", "output"):
        p.add_argument("--"+name, required=True, type=Path)
    p.add_argument("--checkpoint-episodes", action="store_true",
                   help="Commit each completed private episode to its own folder with a manifest; unfinished folders remain unverified.")
    p.add_argument("--low-memory", action="store_true",
                   help="Disable graph optimizations and use one CPU thread on memory-constrained hosts.")
    p.add_argument("--line-checkpoints", type=int, metavar="N",
                   help="Render up to N new lines per fresh CPU worker, private per-line integrity checkpoints; restart without discarding valid clips.")
    p.add_argument("--line-worker", action="store_true", help=argparse.SUPPRESS)
    p.add_argument("episode", nargs="+")
    a = p.parse_args()
    if a.output.is_symlink():
        p.error("output must not be a symlink")
    root = a.output.resolve()
    if Path(tempfile.gettempdir()).resolve() not in root.parents or (root.exists() and not a.line_checkpoints):
        p.error("output must be a new private folder in the system temp directory")
    if len(set(a.episode)) != len(a.episode):
        p.error("duplicate episode")
    if importlib.metadata.version("kokoro-onnx") != "0.6.1":
        p.error("unverified engine version")
    for key, expected in PINS.items():
        if digest(getattr(a, key)) != expected:
            p.error("unverified artifact: "+key)
    plan = json.loads(subprocess.check_output(
        ["node", str(Path(__file__).with_name("plan-backpackers-recording.mjs")), *a.episode]))
    cast = json.loads(a.cast.read_text())
    required = {line["voiceIdentity"] for batch in plan["batches"] for line in batch["lines"]}
    if set(cast) != required or len(set(cast.values())) != len(required):
        p.error("candidate cast must cover every identity exactly, with distinct stock voices")
    available = np.load(a.voices).files
    if any(v not in available or not v.startswith(("af_", "am_", "bf_", "bm_")) for v in cast.values()):
        p.error("unknown or non-English stock voice")
    if a.line_checkpoints:
        if not a.low_memory or not 1 <= a.line_checkpoints <= 12 or a.checkpoint_episodes or len(a.episode) != 1:
            p.error("line checkpoints require --low-memory, a single episode and 1..12 lines per worker")
        ep = a.episode[0]
        if (root.exists() and not root.is_dir()) or root.is_symlink():
            p.error("unsafe checkpoint directory")
        root.mkdir(mode=0o700, exist_ok=True)
        state = root / ".checkpoints"
        state.mkdir(mode=0o700, exist_ok=True)
        if state.is_symlink():
            p.error("unsafe checkpoint state")
        exact = [{**line, "episode": batch["episode"], "scriptSha256": batch["scriptSha256"]}
                 for batch in plan["batches"] for line in batch["lines"]]

        def validate_checkpoint(line):
            lid = line["lineId"]
            meta, wav = state/(lid+".json"), root/(lid+".wav")
            if meta.is_symlink() or wav.is_symlink():
                raise ValueError("symlink checkpoint: "+lid)
            if not meta.is_file():
                return None
            rec = json.loads(meta.read_text())
            voice = cast[line["voiceIdentity"]]
            if (rec.get("checkpointPins") != PINS or rec.get("checkpointEngine") != "kokoro-onnx 0.6.1 / Kokoro-82M v1.0"
                    or any(rec.get(k) != v for k,v in line.items()) or rec["candidateVoice"] != voice
                    or rec["language"] != ("en-us" if voice.startswith("a") else "en-gb")
                    or rec["path"] != wav.name or rec["listening"] != "pending"
                    or not wav.is_file() or wav.is_symlink() or digest(wav) != rec["sha256"]):
                raise ValueError("checkpoint mismatch: "+lid)
            with wave.open(str(wav),"rb") as w:
                if (w.getnchannels(),w.getsampwidth(),w.getframerate(),w.getcomptype()) != (1,2,24000,"NONE"):
                    raise ValueError("checkpoint WAV format: "+lid)
                samples=np.frombuffer(w.readframes(w.getnframes()),dtype="<i2").astype(np.float64)/32767
            if (not len(samples) or abs(len(samples)/24000-rec["seconds"])>0.000001
                    or abs(np.max(np.abs(samples))-rec["peak"])>0.0001
                    or abs(np.sqrt(np.mean(samples*samples))-rec["rms"])>0.0001):
                raise ValueError("checkpoint signal: "+lid)
            return rec

        def incomplete():
            return [line for line in exact if validate_checkpoint(line) is None]

        if (root/"manifest.json").exists():
            if a.line_worker:
                p.error("finished manifest already exists")
            # A completed private manifest may precede cleanup after a crash.
            # Revalidate it before removing only its own migrated checkpoints.
            manifest = json.loads((root/"manifest.json").read_text())
            if (manifest.get("episodes") != [ep] or manifest.get("cast") != cast
                    or manifest.get("artifactSha256") != PINS
                    or len(manifest.get("lines", [])) != len(exact)):
                raise ValueError("completed manifest does not match current plan")
            for line, recorded in zip(exact, manifest["lines"]):
                if any(recorded.get(key) != value for key,value in line.items()):
                    raise ValueError("completed manifest line differs: "+line["lineId"])
                lid = line["lineId"]
                rec = validate_checkpoint(line)
                if rec is not None:
                    rec.pop("checkpointPins")
                    rec.pop("checkpointEngine")
                    if rec != recorded:
                        raise ValueError("completed manifest differs from checkpoint: "+lid)
            for line in exact:
                (state/(line["lineId"]+".json")).unlink(missing_ok=True)
            state.rmdir()
            subprocess.run([__import__("sys").executable, str(Path(__file__).with_name("check-backpackers-neural-audition.py")), str(root)], check=True)
            print("already complete; independently checked", ep, flush=True)
            return

        if not a.line_worker:
            # Parent owns orchestration. Workers use the exact same pinned model/cast
            # and fail-closed offline sandbox; after a crash only atomic verified
            # checkpoints are reused. No release manifest or site path is touched.
            import sys
            import time
            consecutive_stalls = 0
            for attempt in range(100):
                before = len(incomplete())
                if not before:
                    break
                run = subprocess.run([sys.executable, str(Path(__file__).resolve()),
                    "--model", str(a.model), "--voices", str(a.voices), "--cast", str(a.cast),
                    "--output", str(root), "--low-memory", "--line-checkpoints", str(a.line_checkpoints),
                    "--line-worker", ep])
                after = len(incomplete())
                print("worker", ep, "exit", run.returncode, "remaining", after, flush=True)
                if after < before:
                    consecutive_stalls = 0
                else:
                    consecutive_stalls += 1
                    if consecutive_stalls >= 3 or run.returncode not in (0, -9, 137):
                        raise RuntimeError("no checkpoint progress")
                    time.sleep(2)
            if incomplete():
                raise RuntimeError("incomplete candidate")
            records, clips = [], []
            for line in exact:
                rec = validate_checkpoint(line)
                rec.pop("checkpointPins")
                rec.pop("checkpointEngine")
                records.append(rec)
                with wave.open(str(root/rec["path"]),"rb") as w:
                    clips.append(np.frombuffer(w.readframes(w.getnframes()),dtype="<i2"))
            combined = np.concatenate([item for clip in clips for item in (clip,np.zeros(9600,dtype=np.int16))])
            write_wav(root/(ep+"-audition.wav"), combined, 24000)
            m = {"schema":1,"status":"private-candidate-not-for-release",
                "engine":"kokoro-onnx 0.6.1 / Kokoro-82M v1.0","modelLicense":"Apache-2.0","wrapperLicense":"MIT",
                "networkGuard":"seccomp denied socket/connect/sendto/sendmsg/sendmmsg; IPv4/IPv6 socket probes denied; runtime telemetry disabled",
                "artifactSha256":PINS,"runtimeProfile":"low-memory/no graph optimization/1 CPU thread; fresh workers with atomic line checkpoints",
                "cast":cast,"episodes":[ep],"lines":records,
                "notes":"Signal/identity/line mapping is checked, pronunciation/performance/voice continuity are not approved."}
            tmp=root/"manifest.json.partial"
            tmp.write_text(json.dumps(m,ensure_ascii=False,indent=2)+"\n")
            # Publish manifest before cleaning checkpoints; crash recovery
            # validates their migration. This is a private candidate, not approval.
            tmp.replace(root/"manifest.json")
            for line in exact:
                (state/(line["lineId"]+".json")).unlink()
            state.rmdir()
            print("checkpoint episode complete",ep,len(records),flush=True)
            return
        pending_ids = {line["lineId"] for line in incomplete()[:a.line_checkpoints]}
        if not pending_ids:
            return
    else:
        if a.line_worker:
            p.error("worker called without line checkpoints")
        root.mkdir(mode=0o700)
    enforce_offline()
    import onnxruntime as ort
    from kokoro_onnx import Kokoro
    # Disable ONNX Runtime telemetry before constructing the local CPU session.
    ort.disable_telemetry_events()
    # Use explicit CPU execution; this run performs no online requests.
    options = ort.SessionOptions()
    options.intra_op_num_threads = 1 if a.low_memory else 2
    if a.low_memory:
        options.graph_optimization_level = ort.GraphOptimizationLevel.ORT_DISABLE_ALL
    options.inter_op_num_threads = 1
    # Bound the lifetime of temporary allocations across differently sized dialogue lines.
    options.enable_cpu_mem_arena = False
    options.enable_mem_pattern = False
    session = ort.InferenceSession(str(a.model), sess_options=options, providers=["CPUExecutionProvider"])
    k = Kokoro.from_session(session, str(a.voices))
    def write_manifest(folder, episodes, records, clips):
        # Publish the private manifest only after all WAVs for this batch exist.
        # A crash during synthesis leaves no manifest for the unfinished batch.
        for ep, audio in clips.items():
            combined = np.concatenate([item for clip in audio for item in (clip, np.zeros(9600,dtype=np.int16))])
            write_wav(folder/(ep+"-audition.wav"), combined, 24000)
        roles = {line["voiceIdentity"] for line in records}
        manifest = {"schema":1,"status":"private-candidate-not-for-release",
            "engine":"kokoro-onnx 0.6.1 / Kokoro-82M v1.0","modelLicense":"Apache-2.0",
            "wrapperLicense":"MIT","networkGuard":"seccomp denied socket/connect/sendto/sendmsg/sendmmsg; IPv4/IPv6 socket probes denied; runtime telemetry disabled","artifactSha256":PINS,
            "runtimeProfile":"low-memory/no graph optimization/1 CPU thread" if a.low_memory else "default/2 CPU threads",
            "cast":{identity:cast[identity] for identity in cast if identity in roles},"episodes":episodes,
            "lines":records,"notes":"Signal/identity/line mapping is checked, pronunciation/performance/voice continuity are not approved."}
        tmp = folder/"manifest.json.partial"
        tmp.write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+"\n")
        tmp.replace(folder/"manifest.json")

    def render(folder, batches, episodes):
        records, clips = [], {}
        for batch in batches:
            for line in batch["lines"]:
                if a.line_worker and line["lineId"] not in pending_ids:
                    continue
                voice = cast[line["voiceIdentity"]]
                lang = "en-us" if voice.startswith("a") else "en-gb"
                signal, sr = k.create(line["en"], voice=voice, speed=1.0, lang=lang)
                signal = np.asarray(signal, dtype=np.float32)
                duration = len(signal) / sr
                if sr != 24000 or signal.ndim != 1 or not np.all(np.isfinite(signal)) or not 0.25 <= duration <= 35:
                    raise ValueError("unusable signal shape/duration: "+line["lineId"])
                raw_peak = float(np.max(np.abs(signal)))
                gain = min(1.0, 0.98 / raw_peak) if raw_peak > 0 else 1.0
                if gain < 0.5:
                    raise ValueError("excessive raw amplitude: "+line["lineId"])
                if gain < 1.0:
                    signal = signal * gain
                    print("attenuate", line["lineId"], raw_peak, gain, flush=True)
                peak = float(np.max(np.abs(signal)))
                rms = float(np.sqrt(np.mean(signal * signal)))
                if not 0.015 <= rms or peak > 1:
                    raise ValueError("unusable signal amplitude: "+line["lineId"]+f" peak={peak} rms={rms}")
                pcm = np.rint(np.clip(signal, -1, 1) * 32767).astype(np.int16)
                out = folder / (line["lineId"]+".wav")
                if a.line_worker:
                    # Output after a failed prior attempt may lack a record;
                    # never count it. Keep the verified new clip in the same
                    # private path, and atomically commit its metadata last.
                    tmp=out.with_suffix(".wav.partial")
                    write_wav(tmp, pcm, sr)
                    tmp.replace(out)
                else:
                    write_wav(out, pcm, sr)
                records.append({**line, "episode": batch["episode"], "scriptSha256":batch["scriptSha256"],
                                "candidateVoice":voice, "language":lang, "path":out.name,
                                "sha256":digest(out), "seconds":round(duration,6),
                                "peak":round(peak,6), "rms":round(rms,6),
                                "rawPeak":round(raw_peak,6), "gain":round(gain,6), "listening":"pending"})
                if a.line_worker:
                    rec={**records[-1], "checkpointPins":PINS,
                         "checkpointEngine":"kokoro-onnx 0.6.1 / Kokoro-82M v1.0"}
                    meta=state/(line["lineId"]+".json")
                    tmp=meta.with_suffix(".json.partial")
                    tmp.write_text(json.dumps(rec,ensure_ascii=False,indent=2)+"\n")
                    tmp.replace(meta)
                else:
                    clips.setdefault(batch["episode"],[]).append(pcm)
                print(line["lineId"], voice, round(duration,2), flush=True)
        if not a.line_worker:
            write_manifest(folder, episodes, records, clips)

    if a.checkpoint_episodes:
        for ep in a.episode:
            folder = root/ep
            folder.mkdir(mode=0o700)
            render(folder, [batch for batch in plan["batches"] if batch["episode"] == ep], [ep])
            print("checkpoint", ep, flush=True)
    else:
        render(root, plan["batches"], a.episode)

if __name__ == "__main__":
    main()
