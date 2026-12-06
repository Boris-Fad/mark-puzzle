import json, sys, time
sys.path.insert(0, "/workspace/mark-v2")
import gem
S = json.load(open("gen/lang_all.json"))
items = list(S.items()); out = {}
for s in range(0, len(items), 45):
    ch = items[s:s + 45]
    lines = "\n".join(json.dumps({"id": k, "text": t}, ensure_ascii=False) for k, t in ch)
    pr = ("Ты редактор детской речи на русском. Ниже реплики голосового помощника-котёнка для шестилетнего мальчика (в игре-головоломке). Их читает синтезатор речи вслух. "
          "Проверь каждую: она должна быть естественным, простым, грамотным русским языком, как говорит добрый взрослый ребёнку; без канцелярита, без машинных оборотов и неестественных связок; без сокращений, без набора букв/слогов, который синтезатор прочитает как бессмыслицу "
          "(если надо назвать букву — «буква Т» или «буква эм»; не пиши слог/буквы подряд заглавными). Не меняй смысл и не добавляй ответ в подсказки. Длина примерно та же. Обращение на «ты».\n"
          "Верни JSON-объект {id: новый_текст} ТОЛЬКО для реплик, которые стоит улучшить (если реплика хорошая — не включай её). Реплики:\n" + lines)
    try: res = gem.ask_json(pr)
    except Exception as e: print("fail", s, e, flush=True); continue
    if isinstance(res, dict): out.update({k: v for k, v in res.items() if k in S and isinstance(v, str) and v.strip() and v != S[k]})
    print(s, len(out), flush=True)
    json.dump(out, open("gen/lang_fix.json", "w"), ensure_ascii=False, indent=1)
print("DONE", len(out))
