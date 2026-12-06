from gem import *
pairs = json.load(open("gen/pairs_raw.json")); scenes = json.load(open("gen/scenes_raw.json"))
pl = [{"i": i, "a": p["a"], "options": [p["b"]] + p["bad"], "intended": p["b"]} for i, p in enumerate(pairs)]
sl = [{"i": i, "theme": s["theme"], "row": s["row"], "missing": s["miss"], "options": [s["miss"]] + s["bad"]} for i, s in enumerate(scenes)]
P1 = ("Ты строгий проверяющий детских заданий (ребёнок 6 лет). Для каждого элемента проверь: из options ровно ОДИН вариант (intended) очевидно подходит к картинке a по смыслу, "
      "остальные заведомо не подходят и не могут быть разумным ответом. Верни JSON-массив номеров i только тех элементов, где это безусловно верно и однозначно. Элементы: ")
P2 = ("Ты строгий проверяющий детских заданий (ребёнок 6 лет). Для каждой мини-сцены (row, из неё убрали missing) проверь: из options только missing по смыслу подходит в сцену темы theme, "
      "остальные три не подходят и не могут быть разумным ответом. Верни JSON-массив номеров i только безусловно однозначных. Элементы: ")
okp = ask_json(P1 + json.dumps(pl, ensure_ascii=False)); oks = ask_json(P2 + json.dumps(sl, ensure_ascii=False))
okp = [i for i in okp if isinstance(i, int) and 0 <= i < len(pairs)]; oks = [i for i in oks if isinstance(i, int) and 0 <= i < len(scenes)]
json.dump({"pairs": [pairs[i]["a"] + pairs[i]["b"] for i in okp], "scenes": [scenes[i]["miss"] + scenes[i]["theme"] for i in oks]}, open("gen/judge.json", "w"), ensure_ascii=False)
print("pairs ok", len(okp), "/", len(pairs), " scenes ok", len(oks), "/", len(scenes), flush=True)
