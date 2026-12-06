import json, random, re, itertools
R = random.Random(20261205)
words = json.load(open("gen/words_raw.json")); cats = json.load(open("gen/cats_raw.json"))
pairs = json.load(open("gen/pairs_raw.json")); scenes = json.load(open("gen/scenes_raw.json"))
try: judge = json.load(open("gen/judge.json"))
except Exception: judge = {"pairs": None, "scenes": None}
def norm(s): return s.lower().replace("ё", "е")
def okemo(e):
    return isinstance(e, str) and 0 < len(e) <= 6 and "\u200d" not in e and not re.search(r"[A-Za-z0-9А-Яа-я]", e)
# --- dictionary
seenE, seenW, D = set(), set(), []
for x in words:
    w, e, h = norm(x.get("w", "")), x.get("e", ""), x.get("hint", "")
    if not (3 <= len(w) <= 7 and re.fullmatch(r"[а-я]+", w) and okemo(e) and e not in seenE and w not in seenW): continue
    stem = w[:max(3, len(w) - 2)]
    if stem in norm(h) or w[0] in "ьъыйщ": continue
    seenE.add(e); seenW.add(w); D.append({"w": w, "e": e, "h": h})
print("dict", len(D))
byw = {d["w"]: d for d in D}
LET = list("АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ")
tid = [0]
import hashlib
def T(sec, lvl, kind, show, opts, ans, hint, say=None):
    tid[0] += 1
    assert len(set(opts)) == len(opts) and 0 <= ans < len(opts), (kind, show, opts)
    return {"id": "%s%d" % (sec[0], tid[0]), "lvl": lvl, "k": kind, "show": show, "opts": opts, "ans": ans, "hint": hint, "hk": hashlib.md5(hint.encode()).hexdigest()[:10], "say": say or [kind]}
def place(correct, wrong, n=4):
    wr = [w for w in dict.fromkeys(wrong) if w != correct][:n - 1]
    o = wr + [correct]; R.shuffle(o); return o, o.index(correct)
# ---------------- REBUS
rebus = []
for d in D:  # L1 first letter
    L = d["w"][0].upper()
    first = {x["w"][0].upper() for x in D if x["w"][0].upper() != L}
    wrong = R.sample(sorted(set(LET) - {L}), 3)
    o, a = place(L, wrong)
    rebus.append(T("rebus", 1, "rebus_first", [[d["e"]]], o, a, d["h"] + " Скажи слово медленно: с какого звука оно начинается?"))
for d in D:  # L2 picture that starts with letter
    L = d["w"][0]
    cand = [x for x in D if x["w"][0] != L]
    ws = R.sample(cand, 3); o, a = place(d["e"], [x["e"] for x in ws])
    rebus.append(T("rebus", 2, "rebus_word", [[L.upper()]], o, a, "Назови вслух каждую картинку. На какой звук начинается каждое слово?"))
R.shuffle(rebus)
rebus = [t for t in rebus if t["lvl"] == 1][:45] + [t for t in rebus if t["lvl"] == 2][:45]
# L3 change first letter
l3 = []
for a, b in itertools.permutations(D, 2):
    if len(a["w"]) == len(b["w"]) and a["w"][1:] == b["w"][1:] and a["w"][0] != b["w"][0]:
        l3.append((a, b))
for a, b in l3:
    ws = R.sample([x for x in D if x is not b and x is not a], 3)
    o, ai = place(b["e"], [x["e"] for x in ws])
    rebus.append(T("rebus", 3, "rebus_op", [[a["e"], "%s→%s" % (a["w"][0].upper(), b["w"][0].upper())]], o, ai, "Назови картинку. Теперь убери первую букву и поставь новую. Какое слово получилось?"))
# L3 minus first letter
for a in D:
    r = a["w"][1:]
    if r in byw:
        b = byw[r]; ws = R.sample([x for x in D if x is not b and x is not a], 3)
        o, ai = place(b["e"], [x["e"] for x in ws])
        rebus.append(T("rebus", 3, "rebus_minus", [[a["e"], "−", a["w"][0].upper()]], o, ai, "Назови картинку. Теперь забери у слова первую букву. Что осталось?"))

for d in D:  # L3 last letter
    L = d["w"][-1]
    if L in "ьъыйц" or sum(1 for x in D if x["w"][-1] == L) < 1: continue
    wrong = R.sample(sorted(set(LET) - {L.upper()}), 3); o, a = place(L.upper(), wrong)
    rebus.append(T("rebus", 3, "rebus_last", [[d["e"]]], o, a, d["h"] + " Скажи слово и протяни последний звук. Какой он?"))
for d in D:  # L3 syllables
    n = len(re.findall(r"[аеёиоуыэюя]", d["w"]))
    if n > 3: continue
    o, a = place(str(n), [str(x) for x in (1, 2, 3, 4) if x != n]); rebus.append(T("rebus", 3, "rebus_syl", [[d["e"]]], o, a, d["h"] + " Похлопай в ладоши, пока произносишь слово по частям. Сколько хлопков?"))
# L4 acro
acro = 0
for w in D:
    if len(w["w"]) == 3:
        L3 = [byw_l for byw_l in [[x for x in D if x["w"][0] == ch] for ch in w["w"]]]
        if all(L3):
            for _ in range(2):
                pics = [R.choice(g) for g in L3]
                if len({p["w"] for p in pics}) < 3: continue
                ws = R.sample([x for x in D if x is not w], 3); o, ai = place(w["e"], [x["e"] for x in ws])
                rebus.append(T("rebus", 4, "rebus_acro", [[p["e"] for p in pics]], o, ai, "Назови каждую картинку и возьми у слова первую букву. Сложи буквы по порядку, какое слово получится?")); acro += 1
print("rebus", {l: sum(1 for t in rebus if t["lvl"] == l) for l in (1, 2, 3, 4)})
# ---------------- MATH
EM = ["🍎", "⭐", "🐟", "🚗", "🌸", "🎈", "🍪", "🐞", "⚽", "🍓", "🐥", "🧸"]
def numopts(ans, lo=0, hi=20):
    ws = set()
    for dlt in (1, -1, 2, -2, 3, 10, -10):
        v = ans + dlt
        if lo <= v <= hi and v != ans: ws.add(v)
    ws = sorted(ws, key=lambda v: (abs(v - ans), R.random()))[:3]
    o, a = place(str(ans), [str(w) for w in ws]); return o, a
math = []
H_COUNT = "Покажи пальчиком на каждую картинку по очереди и считай вслух. На каком числе остановился?"
H_ADD = "Сколько у тебя сначала? Сколько прибавили? Положи в уме первое число и досчитай пальчиками."
H_SUB = "Сколько было сначала? Сколько убрали? Отсчитай назад пальчиками. Сколько осталось?"
def grp(e, n): return e * n
for _ in range(14):  # L1 count
    n = R.randint(1, 6); e = R.choice(EM); o, a = numopts(n, 0, 8)
    math.append(T("math", 1, "count", [[grp(e, n)]], o, a, H_COUNT))
for _ in range(10):  # L1 more/less
    x, y = R.sample(range(1, 7), 2); e = R.choice(EM); big = R.random() < .5
    o = [grp(e, x), grp(e, y)]; a = o.index(grp(e, max(x, y) if big else min(x, y)))
    math.append(T("math", 1, "more" if big else "less", [["?"]], o, a, "Пересчитай картинки в каждой группе. В какой чисел больше?" if big else "Пересчитай картинки в каждой группе. Где число меньше?"))
for _ in range(12):  # L1 add <=5 pictures
    x = R.randint(1, 3); y = R.randint(1, 5 - x); e = R.choice(EM); o, a = numopts(x + y, 0, 8)
    math.append(T("math", 1, "calc", [[grp(e, x), "+", grp(e, y), "=", "?"]], o, a, H_ADD, ["calc_how", "n%d" % x, "plus", "n%d" % y]))
for _ in range(14):  # L2 add/sub <=10 numerals
    if R.random() < .55:
        x = R.randint(1, 8); y = R.randint(1, 10 - x); ans = x + y; show = [[str(x), "+", str(y), "=", "?"]]; h = H_ADD; say = ["calc_how", "n%d" % x, "plus", "n%d" % y]
    else:
        x = R.randint(3, 10); y = R.randint(1, x - 1); ans = x - y; show = [[str(x), "−", str(y), "=", "?"]]; h = H_SUB; say = ["calc_how", "n%d" % x, "minus", "n%d" % y]
    o, a = numopts(ans, 0, 10); math.append(T("math", 2, "calc", show, o, a, h, say))
for _ in range(8):  # L2 count 7-12
    n = R.randint(7, 12); e = R.choice(EM); o, a = numopts(n, 0, 14)
    math.append(T("math", 2, "count", [[grp(e, n)]], o, a, H_COUNT + " Считай по пять."))
for _ in range(10):  # L2 sequence step1/2
    st = R.choice([1, 1, 2]); s0 = R.randint(0, 6); seq = [s0 + i * st for i in range(4)]
    o, a = numopts(s0 + 4 * st, 0, 16); math.append(T("math", 2, "seq", [[str(v) for v in seq] + ["?"]], o, a, "Посмотри, на сколько каждое число больше прошлого? Прибавь столько же к последнему."))
for _ in range(16):  # L3 <=20
    if R.random() < .5:
        x = R.randint(5, 14); y = R.randint(2, 20 - x); ans = x + y; show = [[str(x), "+", str(y), "=", "?"]]; h = H_ADD + " Начни с большего числа."; say = ["calc_how", "n%d" % x, "plus", "n%d" % y]
    else:
        x = R.randint(10, 20); y = R.randint(2, x - 3); ans = x - y; show = [[str(x), "−", str(y), "=", "?"]]; h = H_SUB; say = ["calc_how", "n%d" % x, "minus", "n%d" % y]
    o, a = numopts(ans, 0, 20); math.append(T("math", 3, "calc", show, o, a, h, say))
for _ in range(8):  # L3 missing addend
    x = R.randint(2, 8); y = R.randint(1, 9); tot = x + y
    o, a = numopts(y, 0, 12); math.append(T("math", 3, "calc", [[str(x), "+", "?", "=", str(tot)]], o, a, "Сколько нужно добавить к первому числу, чтобы получилось большое? Считай от первого числа до большого, загибая пальчики.", ["missing"]))
for _ in range(10):  # L3 skip counting
    st = R.choice([2, 5, 10]); s0 = st * R.randint(0, 2); seq = [s0 + i * st for i in range(4)]
    o, a = numopts(s0 + 4 * st, 0, 60); math.append(T("math", 3, "seq", [[str(v) for v in seq] + ["?"]], o, a, "Посмотри, на сколько растёт каждое число? Прибавь столько же к последнему."))
for _ in range(8):  # L3 compare numbers
    x, y = R.sample(range(5, 20), 2); big = R.random() < .5
    o = [str(x), str(y)]; a = o.index(str(max(x, y) if big else min(x, y)))
    math.append(T("math", 3, "more" if big else "less", [["?"]], o, a, "Какое число называют раньше, когда считаешь по порядку? Какое дальше от нуля?"))
for _ in range(16):  # L4 two-step
    x = R.randint(3, 9); y = R.randint(1, 6); z = R.randint(1, x + y - 1)
    if R.random() < .5: ans = x + y - z; show = [[str(x), "+", str(y), "−", str(z), "=", "?"]]; say = ["calc_how"]
    else:
        z = R.randint(1, 6); ans = x + y + z; show = [[str(x), "+", str(y), "+", str(z), "=", "?"]]; say = ["calc_how"]
    o, a = numopts(ans, 0, 22); math.append(T("math", 4, "calc", show, o, a, "Сделай по шагам. Сначала посчитай первые два числа. Что получилось? Теперь с этим числом сделай третье действие.", say))
for _ in range(8):  # L4 tens
    x = R.randint(1, 9) * 10; y = R.randint(1, 5) * 10; ans = x + y if R.random() < .6 else x
    if ans == x + y: show = [[str(x), "+", str(y), "=", "?"]]
    else: x = R.randint(3, 9) * 10; y = R.randint(1, x // 10 - 1) * 10; ans = x - y; show = [[str(x), "−", str(y), "=", "?"]]
    o, a = numopts(ans, 0, 140); math.append(T("math", 4, "calc", show, o, a, "Это десятки. Сколько десятков в первом числе? Сколько во втором? Посчитай десятки, как будто это обычные числа.", ["calc_how"]))
for _ in range(10):  # L4 seq step 3/4/missing middle
    st = R.choice([3, 4, 6]); s0 = R.randint(0, 5); seq = [s0 + i * st for i in range(5)]; i = R.randint(1, 3)
    ans = seq[i]; show = [[("?" if j == i else str(v)) for j, v in enumerate(seq)]]
    o, a = numopts(ans, 0, 40); math.append(T("math", 4, "seq", show, o, a, "На сколько растёт каждое число? Посмотри на два соседних числа рядом с пустым местом."))
for _ in range(8):  # L4 missing subtrahend
    x = R.randint(8, 18); y = R.randint(2, x - 2); ans = y
    o, a = numopts(ans, 0, 18); math.append(T("math", 4, "calc", [[str(x), "−", "?", "=", str(x - y)]], o, a, "Сколько нужно убрать у большого числа, чтобы осталось маленькое? Считай назад до маленького числа.", ["missing"]))
print("math", {l: sum(1 for t in math if t["lvl"] == l) for l in (1, 2, 3, 4)})
# ---------------- LOGIC
logic = []
good_cats = [c for c in cats if len([e for e in c["items"] if okemo(e)]) >= 6]
for c in good_cats: c["items"] = [e for e in c["items"] if okemo(e)]
def sub_of(c):
    s = c.get("sub") or {}
    return {k: [e for e in v if okemo(e) and e in c["items"]] for k, v in s.items() if len([e for e in v if okemo(e)]) >= 2}
for _ in range(24):  # L1 odd diff cats
    a, b = R.sample(good_cats, 2); three = R.sample(a["items"], 3); odd = R.choice(b["items"])
    if odd in three: continue
    sh = three + [odd]; R.shuffle(sh); ai = sh.index(odd)
    logic.append(T("logic", 1, "odd", [[]], sh, ai, a["q"] + " Какая картинка не такая, как остальные?"))
for _ in range(20):  # L2 odd subcategory
    cs = [c for c in good_cats if len(sub_of(c)) >= 2]
    c = R.choice(cs); s = sub_of(c); k1, k2 = R.sample(list(s), 2)
    if len(s[k1]) < 3: continue
    three = R.sample(s[k1], 3); odd = R.choice(s[k2]); sh = three + [odd]; R.shuffle(sh)
    logic.append(T("logic", 2, "odd", [[]], sh, sh.index(odd), "Подумай, где живёт или как называют каждую картинку? Три из них похожи по тому, где они бывают, а одна другая."))
seen = set()
for p in pairs:
    if not (okemo(p.get("a")) and okemo(p.get("b")) and all(okemo(x) for x in p.get("bad", [])) and len(set(p["bad"] + [p["a"], p["b"]])) == 5): continue
    if judge.get("pairs") is not None and p["a"] + p["b"] not in judge["pairs"]: continue
    o, a = place(p["b"], p["bad"])
    logic.append(T("logic", (len(logic) % 3) + 1, "pair", [[p["a"]]], o, a, p["hint"]))
def pat(kind):
    E = R.sample([e for c in good_cats for e in c["items"]], 3)
    A, B, C = E
    if kind == "ab": s = [A, B, A, B, A]; ans = B
    elif kind == "aab": s = [A, A, B, A, A]; ans = B
    elif kind == "abc": s = [A, B, C, A, B]; ans = C
    elif kind == "abba": s = [A, B, B, A, B]; ans = B
    elif kind == "grow": return None
    return s, ans, E
for _ in range(24):
    r = pat(R.choice(["ab", "aab"]));
    s, ans, E = r; o, a = place(ans, [e for e in E if e != ans] + [R.choice([x for c in good_cats for x in c["items"] if x not in E])])
    logic.append(T("logic", 3, "seq", [s + ["?"]], o, a, "Что повторяется? Прочитай картинки по порядку вслух. Какая картинка идёт после последней?"))
for _ in range(16):
    k = R.choice(["abc", "abba", "abc"]); s, ans, E = pat(k)
    s = s[:]; o, a = place(ans, [e for e in E if e != ans] + [R.choice([x for c in good_cats for x in c["items"] if x not in E])])
    logic.append(T("logic", 4, "seq", [s + ["?"]], o, a, "Найди кусочек, который повторяется. С чего он начинается и чем заканчивается? Что следует дальше?"))
for _ in range(10):  # L4 growing
    e = R.choice(EM); n0 = R.randint(1, 2); st = R.choice([1, 1, 2]); seq = [e * (n0 + i * st) for i in range(3)]; ans = e * (n0 + 3 * st)
    wrong = [e * (n0 + 3 * st + d) for d in (1, -1, 2)]
    o, a = place(ans, [w for w in wrong if w]); logic.append(T("logic", 4, "seq", [seq + ["?"]], o, a, "Сколько картинок в каждой группе? На сколько их становится больше?"))
print("logic", {l: sum(1 for t in logic if t["lvl"] == l) for l in (1, 2, 3, 4)})
# ---------------- JIGSAW
jig = []
rows = [s["row"] for s in scenes if all(okemo(e) for e in s["row"]) and len(set(s["row"])) == 5]
allE = [e for c in good_cats for e in c["items"]]
for s in scenes:  # L1 scene row
    if not (all(okemo(e) for e in s["row"]) and s["miss"] in s["row"] and all(okemo(b) and b not in s["row"] for b in s["bad"]) and len(set(s["bad"])) == 3): continue
    if judge.get("scenes") is not None and s["miss"] + s["theme"] not in judge["scenes"]: continue
    row = [("?" if e == s["miss"] else e) for e in s["row"]]; o, a = place(s["miss"], s["bad"])
    jig.append(T("jigsaw", 1, "scene", [row], o, a, s["hint"] + " Какой кусочек подходит в это место?"))
def hole_grid(g, r, c):
    ans = g[r][c]; g2 = [row[:] for row in g]; g2[r][c] = "?"; return g2, ans
for _ in range(24):  # L2 stripes 3x3
    E = R.sample(allE, 3); g = [[E[i]] * 3 for i in range(3)]; r, c = R.randrange(3), R.randrange(3)
    g2, ans = hole_grid(g, r, c); o, a = place(ans, [e for e in E if e != ans] + R.sample([x for x in allE if x not in E], 2))
    jig.append(T("jigsaw", 2, "jig", g2, o, a, "Посмотри на ряд, где пусто. Какие картинки стоят в этом ряду?"))
for _ in range(24):  # L3 checkerboard 3x3
    E = R.sample(allE, 2); g = [[E[(i + j) % 2] for j in range(3)] for i in range(3)]; r, c = R.randrange(3), R.randrange(3)
    g2, ans = hole_grid(g, r, c); o, a = place(ans, [e for e in E if e != ans] + R.sample([x for x in allE if x not in E], 2))
    jig.append(T("jigsaw", 3, "jig", g2, o, a, "Посмотри на соседей слева, справа, сверху и снизу. Какая картинка чередуется?"))
for _ in range(26):  # L4 latin square 3x3
    E = R.sample(allE, 3); sh = R.choice([[0, 1, 2], [1, 2, 0], [2, 0, 1]]); g = [[E[(i + sh[0] * j + (i if j else 0)) % 3 if False else (i + j) % 3] for j in range(3)] for i in range(3)]
    r, c = R.randrange(3), R.randrange(3); g2, ans = hole_grid(g, r, c)
    o, a = place(ans, [e for e in E if e != ans] + R.sample([x for x in allE if x not in E], 2))
    jig.append(T("jigsaw", 4, "jig", g2, o, a, "В каждом ряду и в каждом столбике каждая картинка встречается один раз. Какой картинки не хватает в этом ряду?"))
print("jigsaw", {l: sum(1 for t in jig if t["lvl"] == l) for l in (1, 2, 3, 4)})
pool = {"rebus": rebus, "math": math, "logic": logic, "jigsaw": jig,
        "cats": [{"name": c["name"]} for c in good_cats]}
def trim(lst):
    cnt = {}; out = []
    R.shuffle(lst)
    for t in lst:
        if t["k"] in ("rebus_last", "rebus_syl"):
            cnt[t["k"]] = cnt.get(t["k"], 0) + 1
            if cnt[t["k"]] > 26: continue
        out.append(t)
    return out
pool["rebus"] = trim(pool["rebus"])
def dd(lst):
    seen, out = set(), []
    for t in lst:
        k = json.dumps([t["show"], sorted(t["opts"])], ensure_ascii=False)
        if k not in seen: seen.add(k); out.append(t)
    return out
pool = {k: (dd(v) if k != "cats" else v) for k, v in pool.items()}
print({k: len(v) for k, v in pool.items()})
json.dump(pool, open("out/pool.json", "w"), ensure_ascii=False, separators=(",", ":"))
import os; print(os.path.getsize("out/pool.json"), "bytes")
