# Book-style rebuses (picture + letter operations -> word), validated programmatically.
import itertools, collections
from pooltools import R

EN_AL = "abcdefghijklmnopqrstuvwxyz"; RU_AL = "абвгдежзийклмнопрстуфхцчшэюя"
def apply_op(w, op):
    t = op["t"]
    if t == "rm":
        i = w.find(op["x"]); return None if i < 0 else w[:i] + w[i + len(op["x"]):]
    if t == "sub":
        return None if op["a"] not in w else w.replace(op["a"], op["b"])
    if t == "pre": return op["x"] + w
    if t == "suf": return w + op["x"]
    if t == "cut":  # Russian comma(s): before picture = drop from start, after = drop from end
        n = op["n"]
        if len(w) <= n: return None
        return w[n:] if op["side"] == "start" else w[:-n]
    return None
def apply_ops(w, ops):
    for o in ops:
        w = apply_op(w, o)
        if not w: return None
    return w
def rm_unambiguous(w, x):
    # removing substring x must give the same word whichever occurrence is meant
    res = set(); i = w.find(x)
    while i >= 0:
        res.add(w[:i] + w[i + len(x):]); i = w.find(x, i + 1)
    return len(res) == 1
def variants(w, lang, al):
    """transformed word -> simplest op list (<=2 ops, at most 1 substitution + 1 removal etc.)"""
    out = {}
    def put(s, ops):
        if s and s != w and (s not in out or len(ops) < len(out[s])): out[s] = ops
    letters = sorted(set(w))
    rm1 = [{"t": "rm", "x": c} for c in letters if rm_unambiguous(w, c)]
    rm2 = [{"t": "rm", "x": w[i:i + 2]} for i in range(len(w) - 1) if rm_unambiguous(w, w[i:i + 2])]
    subs = [{"t": "sub", "a": a, "b": b} for a in letters for b in al if b != a]
    cuts = []
    if lang == "ru":
        cuts = [{"t": "cut", "n": n, "side": s} for n in (1, 2) for s in ("start", "end")]
    pres = [{"t": "pre", "x": c} for c in al]; sufs = [{"t": "suf", "x": c} for c in al]
    single = rm1 + rm2 + subs + cuts
    for o in single: put(apply_op(w, o), [o])
    for o in pres + sufs: put(apply_op(w, o), [o])
    # two ops
    for o1 in rm1 + rm2 + subs + cuts:
        s1 = apply_op(w, o1)
        if not s1: continue
        for o2 in rm1 + rm2:
            if o1["t"] == "rm" and o2["t"] == "rm" and o1["x"] == o2["x"] and len(o1["x"]) == 1 and w.count(o1["x"]) < 2: continue
            if o2["t"] == "rm" and not rm_unambiguous(s1, o2["x"]): continue
            put(apply_op(s1, o2), [o1, o2])
        if o1["t"] == "sub":
            pass
    for o in pres:  # prefix letter + one more op (as in S+PIG G=D)
        for o2 in subs + rm1:
            s2 = apply_op(w, o2)
            if s2 and not (o2["t"] == "rm" and not rm_unambiguous(w, o2["x"])): put(o["x"] + s2, [o, o2])
    for o in sufs:
        for o2 in subs + rm1:
            s2 = apply_op(w, o2)
            if s2 and not (o2["t"] == "rm" and not rm_unambiguous(w, o2["x"])): put(s2 + o["x"], [o2, o])
    return out
def build(pics, targets, lang, max_per_target=2, per_level_cap=None):
    al = EN_AL if lang == "en" else RU_AL
    V = {}
    for p in pics:
        V[p["w"]] = variants(p["w"], lang, al)
    # index: piece string -> [(pic, ops)]
    idx = collections.defaultdict(list)
    for p in pics:
        idx[p["w"]].append((p, []))  # untouched picture
        for s, ops in V[p["w"]].items():
            idx[s].append((p, ops))
    results = []
    for T in targets:
        n = len(T); found = []
        for k in (1, 2, 3):
            if k > n: break
            for cuts in itertools.combinations(range(1, n), k - 1):
                pieces = [T[a:b] for a, b in zip((0,) + cuts, cuts + (n,))]
                if k > 1 and any(len(x) < 2 for x in pieces): continue
                opts = [idx.get(x, []) for x in pieces]
                if any(not o for o in opts): continue
                # pick combos (limit)
                for combo in itertools.islice(itertools.product(*[o[:6] for o in opts]), 40):
                    ws = [c[0]["w"] for c in combo]
                    if len(set(ws)) < k or T in ws: continue
                    nops = sum(len(c[1]) for c in combo)
                    if k == 1 and nops == 0: continue
                    if any(len(c[1]) > 2 for c in combo): continue
                    if k == 1 and nops > 2: continue
                    found.append((k, nops, combo, pieces))
        if not found: continue
        R.shuffle(found)
        found.sort(key=lambda f: (f[0], f[1]))
        seenp = set(); take = []
        # prefer variety: best decomposition per k
        for f in found:
            key = (f[0], tuple(c[0]["w"] for c in f[2]))
            if key in seenp: continue
            if sum(1 for t in take if t[0] == f[0]) >= max_per_target: continue
            seenp.add(key); take.append(f)
        for k, nops, combo, pieces in take[:4]:
            parts = [{"pic": c[0]["e"], "word": c[0]["w"], "ops": c[1], "res": pieces[i]} for i, c in enumerate(combo)]
            results.append({"lang": lang, "answer": T, "parts": parts, "nparts": k, "nops": nops})
    # validate everything again from scratch
    good = []
    for r in results:
        s = "".join(apply_ops(p["word"], p["ops"]) if p["ops"] else p["word"] for p in r["parts"])
        if s == r["answer"] and all(p["res"] == (apply_ops(p["word"], p["ops"]) if p["ops"] else p["word"]) for p in r["parts"]): good.append(r)
    return good
def level_of(r):
    k, n = r["nparts"], r["nops"]
    if k == 1: return 2
    if k == 2 and n <= 2: return 3
    if k == 2: return 4
    return 5
