# Round 3: trick riddles ("загадки с подвохом") from free Gemini text models, then a separate strict judge pass. Output gen/r3_trick.json, gen/r3_trick_judge.json
from gem import *
GEN = ("Придумай %d коротких русских загадок С ПОДВОХОМ для мальчика 6 лет (он любит, когда ответ хитрый, но честный). "
 "Типы: счёт с подвохом (сколько хвостов у трёх котов, сколько ушей у двух зайцев), кто где стоит/сидит/кто первый (рассказ про 2-4 зверей), "
 "что тяжелее/больше с подвохом, что будет, если..., кто быстрее/выше, вопросы-ловушки про очевидное (например 'Петух снёс яйцо на крыше. Куда оно покатится?' ответ: петухи не несут яйца). "
 "Правила: текст до 30 слов, простые слова, без страшного; ответ ОДИН и однозначный; 4 варианта ответа, каждый вариант = ОДНО эмодзи или число 0-20 (без слов); "
 "среди неверных обязательно 'ловушка' (самый очевидный, но неверный ответ). Не повторяй классические загадки-описания предметов. "
 "Верни JSON-массив объектов {\"text\": ..., \"answer\": эмодзи/число, \"wrong\": [три варианта], \"trap\": вариант-ловушка, \"why\": объяснение 1 фразой для подсказки ребёнку (наводящий вопрос, не ответ), \"diff\": 1-3}.")
JUDGE = ("Ты строгий проверяющий детских заданий (ребёнок 6 лет, русский язык). Для каждой загадки проверь: (1) правильный ответ answer действительно верен и ЕДИНСТВЕННЫЙ среди options; "
 "(2) ни один другой вариант нельзя разумно защитить; (3) эмодзи в options понятны ребёнку и однозначно читаются; (4) текст понятен, грамотен, не страшный; (5) подвох честный (не обман). "
 "Верни JSON-объект {\"ok\": [номера i подходящих], \"fix\": {i: исправленный текст, если нужна только мелкая правка языка}}. Элементы: ")
items = []
for b in range(3):
    try:
        r = ask_json(GEN % 20)
        items += [x for x in r if isinstance(x, dict)]
        print("batch", b, len(r), flush=True)
    except Exception as e:
        print("gen err", e, flush=True)
json.dump(items, open("gen/r3_trick.json", "w"), ensure_ascii=False, indent=1)
lst = [{"i": i, "text": x.get("text"), "answer": x.get("answer"), "options": [x.get("answer")] + list(x.get("wrong", []))} for i, x in enumerate(items)]
ok, fix = [], {}
for s in range(0, len(lst), 20):
    try:
        j = ask_json(JUDGE + json.dumps(lst[s:s + 20], ensure_ascii=False))
        ok += [int(i) for i in j.get("ok", [])]; fix.update({str(k): v for k, v in (j.get("fix") or {}).items()})
    except Exception as e:
        print("judge err", e, flush=True)
json.dump({"ok": ok, "fix": fix}, open("gen/r3_trick_judge.json", "w"), ensure_ascii=False, indent=1)
print("trick", len(items), "ok", len(ok), flush=True)
