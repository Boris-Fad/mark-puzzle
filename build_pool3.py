# Round 3 bank = round-2 bank (bank/pool2_base.json, kept outside out/) + round3.py generators + judged Gemini trick riddles.
# Writes bank/pool.json (source of truth), out/pool2.json (legacy path) and app/client/public/v2/pool.json.
import json, re, os, random, collections, hashlib, shutil
import round3 as R3
os.chdir(os.path.dirname(os.path.abspath(__file__)))
pool = json.load(open("bank/pool2_base.json"))
# rebus stays easy: one picture + one letter edit = level 1 (with first-letter tasks)
for t in pool["rebus"]:
    if t.get("k") == "book" and len(t["parts"]) == 1 and len(t["parts"][0]["ops"]) == 1: t["lvl"] = 1
seat = R3.seat_tasks({1: 20, 2: 25, 3: 25, 4: 25, 5: 28})
# Mark is at logic 5 (top): give level 5 a mix, not only seating -> the harder half of seq/riddle level 4 moves up
for k, every in (("seq", 2), ("riddle", 2)):
    l4 = [t for t in pool["logic"] if t["k"] == k and t["lvl"] == 4]
    for t in l4[::every]: t["lvl"] = 5
def okopt(o): return isinstance(o, str) and 0 < len(o) <= 6 and (re.fullmatch(r"\d{1,2}", o) or not re.search(r"[A-Za-zА-Яа-яЁё]", o)) and "\u200d" not in o
trick = []
if os.path.exists("gen/r3_trick_judge.json"):
    items = json.load(open("gen/r3_trick.json")); J = json.load(open("gen/r3_trick_judge.json"))
    seen = set()
    # second (human-style) review 2026-12-05: drop ambiguous / unknown-to-a-6-year-old items
    DROP = ["крыше сарая", "съел 2 стакана", "море", "13 раз", "Куда оно покатится", "28 дней", "гора или облако", "разрезали пополам", "мышонка", "На поляне сидят 2 зайчика", "пяти котов", "1 килограмм ваты"]
    for i in sorted(set(J["ok"])):
        if not 0 <= i < len(items): continue
        x = items[i]; text = J["fix"].get(str(i)) or x.get("text", "")
        if any(d in text for d in DROP): continue
        opts = [str(x.get("answer"))] + [str(w) for w in x.get("wrong", [])]
        if len(opts) != 4 or len(set(opts)) != 4 or not all(okopt(o) for o in opts) or not text or len(text.split()) > 35 or text in seen: continue
        seen.add(text); right = opts[0]; o = opts[:]; R3.R.shuffle(o)
        d = int(x.get("diff", 2)) if str(x.get("diff", 2)).isdigit() else 2
        hint = x.get("why") or "Послушай ещё раз. Где тут хитрость?"
        trick.append(R3.mk("logic", min(5, max(3, 3 + d)), "trick", [["🤔"]], o, o.index(right), hint, [{"key": "hints/" + R3.hk(text), "text": text}], text=text))
latin = R3.latin_tasks({2: 8, 3: 14, 4: 16, 5: 16, 6: 12}); path = R3.path_tasks({2: 8, 3: 12, 4: 14, 5: 14, 6: 12})
diff = R3.diff_tasks({1: 8, 2: 10, 3: 12, 4: 12}); scale = R3.scale_tasks({4: 10, 5: 14, 6: 12})
pool["logic"] += seat + trick
pool["jigsaw"] += latin + path + diff + scale
for s in ("rebus", "math", "logic", "jigsaw"):
    print(s, len(pool[s]), sorted(collections.Counter(t["lvl"] for t in pool[s]).items()))
print("new: seat", len(seat), "trick", len(trick), "latin", len(latin), "path", len(path), "diff", len(diff), "scale", len(scale))
print("logic L5 kinds", collections.Counter(t["k"] for t in pool["logic"] if t["lvl"] == 5), "jig L5/6", collections.Counter((t["k"], t["lvl"]) for t in pool["jigsaw"] if t["lvl"] >= 5))
ids = [t["id"] for s in pool if s != "cats" for t in pool[s]]; assert len(ids) == len(set(ids)), "dup ids"
os.makedirs("bank", exist_ok=True)
json.dump(pool, open("bank/pool.json", "w"), ensure_ascii=False, separators=(",", ":"))
shutil.copy("bank/pool.json", "out/pool2.json"); shutil.copy("bank/pool.json", "app/client/public/v2/pool.json")
print("bytes", os.path.getsize("bank/pool.json"))
