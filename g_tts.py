import os, sys, time, threading, subprocess, json, urllib.error
from tts2 import *
from voice_manifest import *
OUT = "/workspace/mark-v2/audio"
def build(c, text, emo):
    voice, persona, tw = CHARS[c]
    return voice, persona, "%s; %s" % (EMO[emo] if emo in EMO else "warm", tw)
queue = []
order = ["kitten", "bim", "kaya", "bip", "tasya"]
# narrator first, then kitten, then others
for k, t in NARR.items(): queue.append(("narr/%s" % k, "kitten", t, "narr"))
jb = jobs()
for c in order:
    queue += [j for j in jb if j[1] == c]
lock = threading.Lock(); done = [0]; fail = []
def work():
    while True:
        with lock:
            if not queue: return
            key, c, text, emo = queue.pop(0)
        mp3 = "%s/%s.mp3" % (OUT, key)
        if os.path.exists(mp3): continue
        os.makedirs(os.path.dirname(mp3), exist_ok=True)
        voice, persona, style = (CHARS[c][0], CHARS[c][1], NARR_STYLE) if emo == "narr" else build(c, text, emo)
        ok = False
        for attempt in range(6):
            try:
                raw, m = tts(text, style, voice, persona=persona)
                w = mp3[:-4] + ".wav"; to_wav(raw, m, w)
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", w, "-ac", "1", "-b:a", "56k", mp3], check=True)
                os.remove(w); ok = True; log("tts", "gemini-3.8-flash-tts", key); break
            except urllib.error.HTTPError as e:
                msg = e.read().decode()[:120]
                if e.code == 429: time.sleep(30 + 20 * attempt)
                else: time.sleep(5 + 5 * attempt)
                err = "HTTP %s %s" % (e.code, msg)
            except Exception as e:
                err = repr(e)[:120]; time.sleep(5)
        with lock:
            done[0] += 1
            if not ok: fail.append((key, err))
            print(done[0], key, "ok" if ok else "FAIL " + err, flush=True)
from gem import log
ts = [threading.Thread(target=work) for _ in range(int(sys.argv[1]) if len(sys.argv) > 1 else 3)]
[t.start() for t in ts]; [t.join() for t in ts]
print("FINISHED fails:", fail, flush=True)
