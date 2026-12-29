#!/usr/bin/env python3
"""Run a bounded private audition queue, without changing any release status.

Reuse only completed candidates that pass the existing exact-script checker.
Resume unfinished per-line checkpoints via the pinned neural renderer.
Optional blind ASR is a diagnostic, never listening or publication approval.
The queue remains local, offline synthesis only, and accepts no external APIs.
"""
import argparse
import fcntl
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import time

SCRIPTS = Path(__file__).resolve().parent

def write_json(path, value):
    tmp = path.with_suffix(path.suffix + ".partial")
    tmp.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")
    tmp.replace(path)

def private_root(raw):
    if raw.is_symlink():
        raise ValueError("symlink root")
    root = raw.resolve()
    if Path(tempfile.gettempdir()).resolve() not in root.parents:
        raise ValueError("root must be under the system temp directory")
    root.mkdir(mode=0o700, parents=True, exist_ok=True)
    return root

def command(argv, env, logfile):
    with logfile.open("ab") as out:
        out.write(("\n--- " + time.strftime("%Y-%m-%dT%H:%M:%S%z") + " ---\n").encode())
        out.flush()
        return subprocess.run([str(x) for x in argv], stdout=out, stderr=subprocess.STDOUT, env=env).returncode

def main():
    p=argparse.ArgumentParser(description=__doc__)
    for name in ("root","cast-dir","model","voices","tts-python"):
        p.add_argument("--"+name,type=Path,required=True)
    p.add_argument("--asr-python",type=Path)
    p.add_argument("--minutes",type=float,default=15)
    p.add_argument("--lines-per-worker",type=int,default=6,choices=range(1,13))
    p.add_argument("episode",nargs="+")
    a=p.parse_args()
    if (a.minutes<=0 or len(a.episode)!=len(set(a.episode))
        or any(not re.fullmatch(r"[a-z]+-[0-9]{2}", e) for e in a.episode)):
        p.error("positive time budget and distinct episode IDs required")
    root=private_root(a.root)
    logs=root/"queue-records"
    if logs.is_symlink(): raise ValueError("symlink logs")
    logs.mkdir(mode=0o700,exist_ok=True)
    lockpath=logs/"queue.lock"
    if lockpath.is_symlink(): raise ValueError("symlink lock")
    lockfd=os.open(lockpath,os.O_CREAT|os.O_NOFOLLOW|os.O_RDWR,0o600)
    # Held for the lifetime of this queue process, including all workers.
    try:
        fcntl.flock(lockfd,fcntl.LOCK_EX|fcntl.LOCK_NB)
    except BlockingIOError:
        os.close(lockfd)
        p.error("another private queue is active for this root")
    env={**os.environ,"OPENBLAS_NUM_THREADS":"1","OMP_NUM_THREADS":"1","MALLOC_ARENA_MAX":"1"}
    start=time.monotonic(); rows=[]
    # A soft budget stops taking new episodes; an in-flight episode is allowed
    # to finish so valid work is not discarded. Re-run resumes valid checkpoints.
    for ep in a.episode:
        if (time.monotonic()-start)/60>=a.minutes: break
        t=time.monotonic()
        folder=root/ep
        if folder.is_symlink() or (folder.exists() and not folder.is_dir()):
            raise ValueError("unsafe episode directory")
        row={"id":ep,"status":"pending","productionApproved":False,"listening":"pending"}
        reused=(folder/"manifest.json").is_file()
        try:
            cast=a.cast_dir/(ep+".json")
            if not cast.is_file(): raise ValueError("missing episode cast")
            expected_cast=json.loads(cast.read_text())
            if not reused:
                exitcode=command([a.tts_python,SCRIPTS/"render-backpackers-neural-audition.py",
                    "--low-memory","--line-checkpoints",a.lines_per_worker,"--model",a.model,
                    "--voices",a.voices,"--cast",cast,"--output",folder,ep],env,logs/(ep+".render.log"))
                if exitcode: raise RuntimeError(f"render exit {exitcode}; resume checkpoints next run")
            result=json.loads(subprocess.check_output([sys.executable,SCRIPTS/"check-backpackers-neural-audition.py",folder],env=env))
            if result["episodeCount"]!=1 or result["episodes"][0]["id"]!=ep or result["cast"]!=expected_cast:
                raise ValueError("unexpected exact-check episode or requested cast mismatch")
            write_json(logs/(ep+".check.json"),result)
            row.update(status="exact-candidate",reused=reused,lines=result["lines"],seconds=result["seconds"])
            if a.asr_python:
                try:
                    diagnostic=json.loads(subprocess.check_output([a.asr_python,SCRIPTS/"check-backpackers-audition-asr.py",folder],env=env))
                    if diagnostic["productionApproved"] or diagnostic["listening"]!="pending" or diagnostic["lines"]!=result["lines"]:
                        raise ValueError("unexpected ASR status")
                    write_json(logs/(ep+".asr.json"),diagnostic)
                    row["asr"]={k:diagnostic[k] for k in ("exactLines","flaggedLines","wordErrorRate")}
                except (OSError,ValueError,RuntimeError,subprocess.SubprocessError) as exc:
                    row["asrError"]=str(exc)
        except (OSError,ValueError,RuntimeError,subprocess.SubprocessError) as exc:
            row.update(status="incomplete",error=str(exc))
        row["elapsedSeconds"]=round(time.monotonic()-t,2)
        rows.append(row)
        summary={"schema":1,"status":"private-candidate-not-for-release","elapsedSeconds":round(time.monotonic()-start,2),"results":rows,"unattempted":a.episode[len(rows):]}
        write_json(logs/"queue-latest.json",summary)
        print(json.dumps(row,ensure_ascii=False),flush=True)
    os.close(lockfd)
    return int(any(row["status"]!="exact-candidate" for row in rows))

if __name__=="__main__":
    raise SystemExit(main())
