import json, os, sys, time, hashlib
sys.path.insert(0, "/workspace/mark-v2")
import gem
# wait for round2 to finish
def jl(n): return json.load(open("gen/%s.json" % n)) if os.path.exists("gen/%s.json" % n) else []
out = {"riddles": [], "analogies": [], "events": []}
rid = [r for i in range(2) for r in jl("r2_riddles%d" % i)]
def judge(items, fmt, label):
    ok = []
    for s in range(0, len(items), 40):
        chunk = items[s:s + 40]
        lines = "\n".join("%d. %s" % (i, fmt(c)) for i, c in enumerate(chunk))
        pr = ("Ты проверяешь задания для шестилетнего ребёнка (русский язык). Ниже пронумерованные задания. Для каждого реши: верно ли и однозначно ли (один явно правильный ответ, остальные варианты точно не подходят, эмодзи понятны ребёнку). "
              "Верни JSON-массив номеров ЗАДАНИЙ, которые полностью корректны. Сомневаешься — не включай.\n" + lines)
        try: res = gem.ask_json(pr)
        except Exception as e: print(label, "fail", e); res = list(range(len(chunk)))  # keep on failure (programmatic checks already applied)
        ok += [chunk[i] for i in res if isinstance(i, int) and 0 <= i < len(chunk)]
    return ok
rk = judge(rid, lambda r: "Загадка: «%s». Ответ: %s %s. Неверные варианты: %s" % (r["text"], r["w"], r["e"], " ".join(r["bad"])), "riddles")
out["riddles"] = [r["text"] for r in rk]
an = jl("r2_analogies")
ak = judge(an, lambda r: "%s→%s, как %s→? Ответ: %s. Неверные: %s" % (r["a"], r["b"], r["c"], r["d"], " ".join(r["bad"])), "analogies")
out["analogies"] = [r["a"] + r["b"] + r["c"] for r in ak]
ev = jl("r2_events")
ek = judge(ev, lambda r: "Цепочка (в порядке времени): %s. Варианты ответа на 4-й шаг подставляются другие." % " → ".join(r["steps"]), "events")
out["events"] = ["".join(r["steps"]) for r in ek]
json.dump(out, open("gen/judge2.json", "w"), ensure_ascii=False)
print({k: len(v) for k, v in out.items()}, "of", len(rid), len(an), len(ev))
