import os, json, shutil
from voice_manifest import *
A = "app/client/public/audio"; shutil.rmtree(A, ignore_errors=True); os.makedirs("app/client/public/v2", exist_ok=True)
shutil.copytree("audio", A)
import subprocess
for root, _, fs in os.walk(A):  # one loudness, no leading/trailing silence, a short pause at the end: clips stitch into one voice
    for f in fs:
        if not f.endswith('.mp3'): continue
        p = os.path.join(root, f); tmp = p + '.tmp.mp3'
        r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', p, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,loudnorm=I=-18:TP=-2:LRA=9,apad=pad_dur=0.07', '-ac', '1', '-b:a', '64k', tmp])
        if r.returncode == 0 and os.path.getsize(tmp) > 500: os.replace(tmp, p)
        elif os.path.exists(tmp): os.remove(tmp)
have = []
for root, _, fs in os.walk(A):
    for f in fs:
        if f.endswith(".mp3"): have.append(os.path.relpath(os.path.join(root, f), A)[:-4])
text = {"narr": dict(NARR), "kitten": {}}
for k in ("praise", "try", "hint", "hello", "think"):
    for i, t in enumerate(PHR[k]): text["kitten"]["%s%d" % (k, i)] = t
for k, t in PHR["prize"].items(): text["kitten"][k] = t
json.dump({"have": sorted(have), "text": text}, open(A + "/manifest.json", "w"), ensure_ascii=False)
shutil.copy("out/pool2.json", "app/client/public/v2/pool.json")
print(len(have), "clips", sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(A) for f in fs) // 1024, "KB")
