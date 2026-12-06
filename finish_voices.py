# Background job: finish voices as free-tier TTS daily quotas reset.
# Order: bip + tasya voices, missing narrator clips, then spoken hint texts (most frequent first). Redeploys when new audio arrived.
import os, sys, json, time, subprocess, hashlib, collections
os.chdir("/workspace/mark-v2"); sys.path.insert(0, ".")
import g_tts2 as G, importlib, voice_manifest as VM
from voice_manifest import *
POOL = "bank/pool.json" if os.path.exists("bank/pool.json") else "out/pool2.json"
def log(m): print(time.strftime("%m-%d %H:%M"), m, flush=True)
def have(k): return os.path.exists("audio/%s.mp3" % k)
def load():  # re-read the bank and phrase list every cycle, so new tasks/phrases are picked up without a restart
    global pool, hints, NARR
    importlib.reload(VM); NARR = VM.NARR
    pool = json.load(open(POOL)); cnt = collections.Counter()
    for k, v in pool.items():
        if k == "cats": continue
        for t in v: cnt[t["hint"]] += 1
    for k, v in pool.items():
        if k == "cats": continue
        for t in v:
            if t.get("k") == "pos" and t.get("lang") == "ru":
                for s in t["steps"]: cnt[s["say"]] += 1
    hints = [(("hints/" + hashlib.md5(h.encode()).hexdigest()[:10]), h) for h, _ in cnt.most_common()]
load()
def used_narr_keys():
    ks = set()
    for k, v in pool.items():
        if k == "cats": continue
        for t in v:
            for s in t.get("say", []):
                if isinstance(s, str): ks.add(s)
    return ks
def jobs():
    out = []
    used = used_narr_keys()
    def prio(k):  # kitten first: numbers + math words, instructions in use, then variants of used kinds, frames
        base = k.rsplit("_", 1)[0] if k.rsplit("_", 1)[-1].isdigit() else k
        if k.startswith("n") and k[1:].isdigit(): return 0
        if k in ("plus", "minus", "times", "div", "equals", "calc_how", "missing", "rb_choose", "rb_choose_en"): return 1
        if k in used: return 2
        if base in used: return 3
        if k.startswith("fr"): return 4
        return 5
    nk = sorted([("narr/" + k, t) for k, t in NARR.items() if not have("narr/" + k)], key=lambda kt: (prio(kt[0][5:]), kt[0]))
    en = [x for x in nk if x[0] == "narr/rb_choose_en"]
    nk = [x for x in nk if x[0] != "narr/rb_choose_en"]
    for i in range(0, len(nk), 8): out.append(("kitten", "hello", nk[i:i + 8], True))
    for x in en: out.append(("kitten", "hello", [x], True))
    rv = [(t['reveal']['key'], t['reveal']['say']) for k, v in pool.items() if k != 'cats' for t in v if t.get('reveal') and t.get('lang') == 'ru']
    for i in range(0, len(rv), 8): out.append(('kitten', 'hello', rv[i:i + 8], True))
    # spoken task texts: trick riddles and easy (intro) seating first, then seating near Mark's level, then classic riddles/word problems
    RP = {"trick": 0, "seat": 1, "riddle": 3, "wp": 4}
    def rprio(t): return (RP[t["k"]], {1: 0, 2: 0, 5: 1, 4: 2, 3: 3}.get(t["lvl"], 4) if t["k"] == "seat" else 0)
    tx = sorted([t for k, v in pool.items() if k != "cats" for t in v if t["k"] in RP], key=rprio)
    rd = list(dict.fromkeys(("hints/" + hashlib.md5(t["text"].encode()).hexdigest()[:10], t["text"]) for t in tx))
    for i in range(0, len(rd), 6): out.append(("kitten", "hello", rd[i:i + 6], True))
    for i in range(0, len(hints), 8): out.append(("kitten", "hello", hints[i:i + 8], True))
    for c in ("bip", "tasya"):
        for k in ("praise", "try", "hint", "hello", "think"):
            out.append((c, k, [("%s/%s%d" % (c, k, i), t) for i, t in enumerate(PHR[k])], False))
        out.append((c, "prize", [("%s/%s" % (c, k), t) for k, t in PHR["prize"].items()], False))
    return out
last_deploy = time.time(); new = 0
while True:
    load()
    pending = [j for j in jobs() if not all(have(k) for k, _ in j[2])]
    if not pending: log("ALL DONE"); break
    for c, emo, items, narr in pending:
        try:
            if G.batch(items, c, emo, narr=narr): new += 1; log("ok %s (+%d)" % (items[0][0], len(items)))
        except Exception as e:
            log("quota/err: %s" % str(e)[:80]); break
    if new and time.time() - last_deploy > 3 * 3600:
        subprocess.run(["python3", "make_assets.py"]); r = subprocess.run(["./deploy.sh"], capture_output=True, text=True); log("deploy " + r.stdout[-120:].replace("\n", " ")); last_deploy = time.time(); new = 0
    G.BAD.clear(); time.sleep(1800)
if new:
    subprocess.run(["python3", "make_assets.py"]); r = subprocess.run(["./deploy.sh"], capture_output=True, text=True); log("final deploy " + r.stdout[-120:].replace("\n", " "))
