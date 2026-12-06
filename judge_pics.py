import json, os, sys, time, re
sys.path.insert(0, "/workspace/mark-v2")
import gem
def jl(n): return json.load(open("gen/%s.json" % n)) if os.path.exists("gen/%s.json" % n) else []
ru = {}; en = {}
for i in range(4):
    for x in jl("r2_nouns%d" % i): ru[x["w"]] = x["e"]
for i in range(4):
    for x in jl("r2_enpics%d" % i): en[x["w"]] = x["e"]
bad = {"ru": [], "en": []}
def run(d, lang, label):
    items = list(d.items())
    for s in range(0, len(items), 80):
        ch = items[s:s + 80]
        lines = "\n".join("%d. %s = %s" % (i, w, e) for i, (w, e) in enumerate(ch))
        pr = ("Игра-ребус для ребёнка: картинка-эмодзи должна однозначно называться ОДНИМ словом. Для каждой строки «слово = эмодзи» реши, назовёт ли ребёнок (%s) эту картинку именно этим словом, а не синонимом/другим предметом (например 🛍 это не «пакет», 🍽 не «блюдо», 🍦 не «рожок»). "
              "Верни JSON-массив номеров строк, где слово НЕОДНОЗНАЧНО или неверно.\n%s" % ("русский" if lang == "ru" else "English-speaking", lines))
        try: res = gem.ask_json(pr)
        except Exception as e: print(label, "fail", e); continue
        bad[lang] += [ch[i][0] for i in res if isinstance(i, int) and 0 <= i < len(ch)]
run(ru, "ru", "ru"); run(en, "en", "en")
json.dump(bad, open("gen/judge_pics.json", "w"), ensure_ascii=False)
print({k: len(v) for k, v in bad.items()}, bad)
