import json, random, re, hashlib
R = random.Random(20261206)
tid = [0]
def T(sec, lvl, kind, show, opts, ans, hint, say=None, text=None, **extra):
    tid[0] += 1
    opts = list(opts)
    assert len(set(opts)) == len(opts) and 0 <= ans < len(opts), (kind, show, opts)
    t = {"id": "%s%d" % (sec[0], tid[0]), "lvl": lvl, "k": kind, "show": show, "opts": opts, "ans": ans, "hint": hint, "hk": hashlib.md5(hint.encode()).hexdigest()[:10], "say": say or [kind]}
    if text: t["text"] = text
    t.update(extra)
    return t
def place(correct, wrong, n=4):
    wr = [w for w in dict.fromkeys(wrong) if w != correct][:n - 1]
    o = wr + [correct]; R.shuffle(o); return o, o.index(correct)
def numkeys(n):
    if n < 0: return None
    if n <= 20 or n in (30, 40, 50, 60, 70, 80, 90, 100): return ["n%d" % n]
    if n < 100: return ["n%d" % (n // 10 * 10), "n%d" % (n % 10)]
    if n == 200: return ["n200"]
    if 100 < n < 200:
        r = numkeys(n - 100)
        return (["n100"] + r) if r else None
    return None
def say_calc(a, op, b):
    ka, kb = numkeys(a), numkeys(b)
    if ka is None or kb is None: return ["calc_how"]
    return ["calc_how"] + ka + [{"+": "plus", "-": "minus", "*": "times", "/": "div"}[op]] + kb
def dedupe(lst):
    seen, out = set(), []
    for t in lst:
        k = json.dumps([t["show"], sorted(t["opts"]), t.get("text"), t.get("answer"), t.get("parts")], ensure_ascii=False)
        if k not in seen: seen.add(k); out.append(t)
    return out
