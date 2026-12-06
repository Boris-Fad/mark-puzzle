import os, sys, re, time, json, subprocess, urllib.error
from tts2 import *
from voice_manifest import *
from gem import log
from split_dp import split as dp_split
OUT = "/workspace/mark-v2/audio"; TMP = "/workspace/mark-v2/tts-tmp"; os.makedirs(TMP, exist_ok=True)
MODELS = ["gemini-3.8-flash-lite-tts", "gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts", "gemini-3.8-flash-tts"]
BAD = {}
def synth(text, style, voice, persona):
    last = None
    for m in MODELS:
        if BAD.get(m, 0) > time.time(): continue
        try:
            raw, mt = tts(text, style, voice, model=m, persona=persona); log("tts-batch", m, voice); return raw, mt, m
        except urllib.error.HTTPError as e:
            b = e.read().decode()
            last = "%s HTTP %s" % (m, e.code)
            if e.code == 429: BAD[m] = time.time() + 3600
            time.sleep(3)
        except Exception as e:
            last = "%s %r" % (m, e); time.sleep(3)
    raise RuntimeError(last)
def segments(wav, n):
    best = None
    for d in (1.1, 0.9, 0.75, 0.6, 0.5, 0.4, 0.3):
        for noise in ("-38dB", "-33dB", "-45dB"):
            r = subprocess.run(["ffmpeg", "-i", wav, "-af", "silencedetect=noise=%s:d=%s" % (noise, d), "-f", "null", "-"], capture_output=True, text=True).stderr
            starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r)]; ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r)]
            total = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav]).decode())
            segs = []; pos = 0.0
            for s, e in zip(starts, ends):
                if s - pos > 0.25: segs.append((pos, s))
                pos = e
            if total - pos > 0.25: segs.append((pos, total))
            if len(segs) == n: return segs
            if best is None or abs(len(segs) - n) < abs(len(best) - n): best = segs
    return None
def batch(items, char, emo, narr=False):
    """items: list of (key, text) -> writes audio/key.mp3"""
    todo = [(k, t) for k, t in items if not os.path.exists("%s/%s.mp3" % (OUT, k))]
    if not todo: return True
    voice, persona, tw = CHARS[char]
    style = (NARR_STYLE if narr else "%s; %s" % (EMO[emo], tw)) + ". Each line is a separate utterance. Leave a clear silent pause of about 1.5 seconds between lines."
    text = "\n\n".join(t for _, t in todo)
    for attempt in range(3):
        raw, mt, m = synth(text, style, voice, persona)
        wav = "%s/%s.wav" % (TMP, todo[0][0].replace("/", "_")); to_wav(raw, mt, wav)
        segs = dp_split(wav, [t for _, t in todo])
        if segs:
            for (k, t), (a, b) in zip(todo, segs):
                os.makedirs(os.path.dirname("%s/%s.mp3" % (OUT, k)), exist_ok=True)
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(max(0, a - 0.08)), "-to", str(b + 0.12), "-i", wav, "-ac", "1", "-b:a", "56k", "%s/%s.mp3" % (OUT, k)], check=True)
            print("OK", todo[0][0], len(todo), m, flush=True); return True
        print("segment mismatch", todo[0][0], len(todo), m, flush=True)
    return False
if __name__ == "__main__":
    only = sys.argv[1:]  # list of chars or 'narr'
    chars = [c for c in ["kitten", "bim", "kaya", "bip", "tasya"] if not only or c in only]
    if not only or "narr" in only:
        ks = list(NARR.items()); nums = [(k, t) for k, t in ks if re.fullmatch(r"n\d+", k)]; rest = [(k, t) for k, t in ks if not re.fullmatch(r"n\d+", k)]
        for grp in [nums] + [rest[i:i + 10] for i in range(0, len(rest), 10)]:
            try: batch([("narr/" + k, t) for k, t in grp], "kitten", "hello", narr=True)
            except Exception as e: print("ERR narr", e, flush=True)
    for c in chars:
        for k in ("praise", "try", "hint", "hello", "think"):
            try: batch([("%s/%s%d" % (c, k, i), t) for i, t in enumerate(PHR[k])], c, k)
            except Exception as e: print("ERR", c, k, e, flush=True)
        try: batch([("%s/%s" % (c, k), t) for k, t in PHR["prize"].items()], c, "prize")
        except Exception as e: print("ERR", c, "prize", e, flush=True)
    print("DONE", flush=True)
