import threading, sys
from gem import *
EM = "эмодзи — только старые широко поддерживаемые (Unicode 12 или старше, работают на iPad), один символ, однозначно узнаваемый шестилетним ребёнком. "
jobs = {}
topics = ["животные, птицы, рыбы, насекомые, части тела", "еда, овощи, фрукты, напитки, посуда", "дом, мебель, одежда, игрушки, инструменты, школа", "природа, погода, растения, транспорт, город, профессии, космос"]
for i, t in enumerate(topics):
    jobs["nouns%d" % i] = ("Дай JSON-массив из 160 разных русских существительных (именительный падеж, единственное число, строчными, 3-7 букв, без ё если можно) на темы: %s. Слова обычные, понятные шестилетнему ребёнку. "
      "Формат элемента: {\"w\":\"лев\",\"e\":\"🦁\"}; e — подходящий эмодзи, если ясного эмодзи нет, поставь пустую строку. " % t + EM + "Только JSON.")
for i in range(2):
    jobs["riddles%d" % i] = ("Придумай (или вспомни классические детские) 30 русских загадок для шестилетнего ребёнка, ответ — простой предмет или животное, которое можно показать эмодзи. Загадки короткие (1-3 строки), без ответа внутри текста. "
      "Формат: {\"text\":\"Зимой и летом одним цветом\",\"w\":\"ёлка\",\"e\":\"🎄\",\"bad\":[\"🍎\",\"🚗\",\"🐘\"],\"lvl\":1} — три bad это эмодзи, которые заведомо НЕ подходят как ответ. lvl от 1 (очень простая) до 3 (посложнее). Загадки разные по темам%s. " % ("" if i == 0 else " (сделай другие, чем обычно: природа, вещи дома, транспорт, профессии)") + EM + "Только JSON.")
jobs["problems"] = ("Составь 50 коротких текстовых задачек на сложение, вычитание, умножение (группы по одинаковому количеству) и деление поровну для шестилетнего ребёнка, который уже умеет считать в пределах 100. "
  "Формат: {\"text\":\"У Миши было 24 конфеты, он отдал другу 9. Сколько конфет осталось?\",\"a\":24,\"op\":\"-\",\"b\":9,\"e\":\"🍬\",\"lvl\":4}. op только + - * /. В тексте числа цифрами. Ответ должен быть целым и не должен встречаться в тексте. "
  "lvl: 3 (до 50, без перехода через десяток сложно), 4 (до 100 с переходом через десяток, умножение 2,3,5,10), 5 (умножение до 10×10, деление, числа до 100), 6 (числа до 1000 круглые, умножение на 2-9). По 10-12 задач каждого lvl. " + EM + "Только JSON.")
jobs["analogies"] = ("Составь 40 детских логических аналогий вида «A относится к B, как C относится к ?» на эмодзи, для шестилетнего ребёнка. Пример: птица→гнездо, собака→? (будка). "
  "Формат: {\"a\":\"🐦\",\"b\":\"🪹\",\"c\":\"🐶\",\"d\":\"🏠\",\"bad\":[\"🍎\",\"🚗\",\"🌳\"],\"hint\":\"наводящий вопрос ребёнку\",\"rel\":\"где живёт\"}. Отношения: где живёт, что ест, что надевают, чем пользуются, детёныш-взрослый, часть-целое. " + EM + "Только JSON.")
jobs["events"] = ("Составь 30 коротких последовательностей из 4 эмодзи «что за чем», понятных шестилетнему ребёнку (например: 🌱 росток, 🌿 стебель, 🌷 цветок, 🍯? нет, только однозначные причинные/временные цепочки: яйцо→птенец→птица…, семя→росток→дерево→яблоко, тесто→печь→пирог→тарелка). "
  "Формат: {\"steps\":[\"🥚\",\"🐣\",\"🐥\",\"🐔\"],\"hint\":\"наводящий вопрос\"}. Порядок должен быть единственно логичным. " + EM + "Только JSON.")

EN_EM = "Emoji must be widely supported (Unicode 12 or older), a single symbol, and the picture must be 100% unambiguous for a 7-year-old (one obvious English word). "
for i, t in enumerate(["animals, birds, insects, sea creatures", "food, fruit, vegetables, drinks, sweets", "household objects, clothes, toys, tools, school items, musical instruments", "nature, weather, transport, buildings, body parts, people, space, plants"]):
    jobs["enpics%d" % i] = ("List 80 concrete English nouns (singular, lowercase, 3-7 letters) for a children's picture-rebus game, topic: %s. " % t + EN_EM + "Skip anything with two plausible names (e.g. a hand could be 'palm'). Format: {\"w\":\"car\",\"e\":\"🚗\"}. JSON array only.")
for i in range(2):
    jobs["enwords%d" % i] = ("List 250 common English words (4-9 letters, nouns mostly, some adjectives/verbs) that a 7-year-old native-level reader knows, such as carrot, castle, spider, coffee, sandbox, uniform, rainbow, pancake, football, sunflower. %s Lowercase, no proper nouns, no plurals. JSON array of strings only." % ("Focus on compound words and words that sound like two small words joined." if i == 0 else "Focus on everyday words: food, animals, home, nature, school, toys."))
def run(k):
    import os
    if os.path.exists("gen/r2_%s.json" % k): return
    try:
        json.dump(ask_json(jobs[k], model=None), open("gen/r2_%s.json" % k, "w"), ensure_ascii=False, indent=1); print(k, "ok", flush=True)
    except Exception as e: print(k, "ERR", e, flush=True)
keys = list(jobs)
q = list(keys); lock = threading.Lock()
def worker():
    while True:
        with lock:
            if not q: return
            k = q.pop(0)
        run(k)
ts = [threading.Thread(target=worker) for _ in range(3)]
[t.start() for t in ts]; [t.join() for t in ts]
print("DONE", flush=True)
