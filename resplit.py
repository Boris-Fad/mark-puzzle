import os, re, subprocess, json
from voice_manifest import *
from split_dp import split
OUT = "audio"; TMP = "tts-tmp"
EX = {"go","choose","name","bonus","bonus_go","timeup","rebus_first","rebus_pic","rebus_word","count","more"}
batches = []
nums = [("narr/" + k, t) for k, t in NARR.items() if re.fullmatch(r"n\d+", k)]
rest = [(k, t) for k, t in NARR.items() if not re.fullmatch(r"n\d+", k) and k != "missing"]
batches.append(nums)
for i in range(0, len(rest), 10):
    g = [("narr/" + k, t) for k, t in rest[i:i + 10] if k not in EX]
    batches.append(g)
for c in ["kitten", "bim", "kaya", "bip", "tasya"]:
    for k in ("praise", "try", "hint", "hello", "think"):
        batches.append([("%s/%s%d" % (c, k, i), t) for i, t in enumerate(PHR[k])])
    batches.append([("%s/%s" % (c, k), t) for k, t in PHR["prize"].items()])
for b in batches:
    if not b: continue
    wav = "%s/%s.wav" % (TMP, b[0][0].replace("/", "_"))
    if not os.path.exists(wav): print("no wav", b[0][0]); continue
    segs = split(wav, [t for _, t in b])
    if not segs: print("FAIL", b[0][0]); continue
    info = []
    for (k, t), (a, z) in zip(b, segs):
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(max(0, a - 0.05)), "-to", str(z + 0.12), "-i", wav, "-ac", "1", "-b:a", "56k", "%s/%s.mp3" % (OUT, k)], check=True)
        info.append("%s=%.1fs/%dch" % (k.split("/")[-1], z - a, len(t)))
    print(b[0][0], " ".join(info), flush=True)
