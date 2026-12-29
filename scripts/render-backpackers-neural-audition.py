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
    p.add_argument("episode", nargs="+")
    a = p.parse_args()
    root = a.output.resolve()
    if Path(tempfile.gettempdir()).resolve() not in root.parents or root.exists():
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
                write_wav(out, pcm, sr)
                records.append({**line, "episode": batch["episode"], "scriptSha256":batch["scriptSha256"],
                                "candidateVoice":voice, "language":lang, "path":out.name,
                                "sha256":digest(out), "seconds":round(duration,6),
                                "peak":round(peak,6), "rms":round(rms,6),
                                "rawPeak":round(raw_peak,6), "gain":round(gain,6), "listening":"pending"})
                clips.setdefault(batch["episode"],[]).append(pcm)
                print(line["lineId"], voice, round(duration,2), flush=True)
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
