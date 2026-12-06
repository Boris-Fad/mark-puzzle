import json, re, os, hashlib, itertools, collections
import pooltools as PT
from pooltools import R, T as T2, place as place2
PT.tid[0] = 10000
src = open("build_pool.py").read()
head = src.split("# ---------------- REBUS")[0]
logic_jig = src.split("# ---------------- LOGIC")[1].split("def trim(lst):")[0].split("pool = {")[0]
ns = {}
exec(head, ns)
D, byw, okemo, norm, place, T = ns["D"], ns["byw"], ns["okemo"], ns["norm"], ns["place"], ns["T"]
import math2 as _m2
ns["EM"] = _m2.EM
good_cats = None
exec("# ---------------- LOGIC" + logic_jig, ns)  # defines logic, jig, good_cats, EM...
logic, jig = ns["logic"], ns["jig"]
EMX = ns["EM"]
ru_set = set(open("gen/ru_words_utf8.txt").read().split())
en_set = set(open("gen/en_words.txt").read().split())
def jl(name, default=None):
    p = "gen/%s.json" % name
    return json.load(open(p)) if os.path.exists(p) else (default if default is not None else [])
def validemoji(e): return not any(ord(c) >= 0x1FA70 for c in (e if isinstance(e, str) else "")) and isinstance(e, str) and 0 < len(e) <= 6 and "\u200d" not in e and not re.search(r"[A-Za-z0-9А-Яа-я]", e)
# ---------------- Russian pictured words + targets
ru_pics, seenE = [], set()
for x in [{"w": d["w"], "e": d["e"]} for d in D] + [x for i in range(4) for x in jl("r2_nouns%d" % i)]:
    w, e = norm(x.get("w", "")), x.get("e", "")
    if re.fullmatch(r"[а-я]{3,7}", w) and validemoji(e) and e not in seenE and w in ru_set:
        seenE.add(e); ru_pics.append({"w": w, "e": e})
seenW = set(); ru_pics = [p for p in ru_pics if not (p["w"] in seenW or seenW.add(p["w"]))]
ru_targets = sorted({norm(x["w"]) for i in range(4) for x in jl("r2_nouns%d" % i) if re.fullmatch(r"[а-я]{4,9}", norm(x.get("w", ""))) and norm(x["w"]) in ru_set} | {p["w"] for p in ru_pics if len(p["w"]) >= 4})
jp = jl("judge_pics", {}) or {}
BADRU = set(jp.get("ru", [])) | {"блюдо", "рожок", "пакет", "сумка", "ваза", "кувшин", "горшок", "чашка", "кружка", "стакан", "шапка", "шляпа", "конь", "лошадь", "собака", "пес", "тарелка", "шар", "мяч", "банка", "бутылка", "фонарик", "лампа", "лампочка", "ножик", "нож", "овца", "баран", "коза", "козел", "осел", "ослик", "мул", "пони", "лось", "олень", "олененок", "зайка", "кролик", "лягушка", "жаба", "мышь", "мышка", "крыса", "ястреб", "сокол", "орел", "гусь", "лебедь", "голубь", "ворона", "ворон", "грач", "бык", "тюлень", "морж", "выдра", "хорек", "ящерица", "лама", "буйвол", "кабан", "воробей", "ласточка", "сорока", "тетерев", "бобер", "хомяк", "суслик", "сурок", "крот", "еж", "белка", "заяц", "велик", "суфле", "мусс", "рагу", "очаг", "калач", "черпак", "трость", "сардина", "сухарь", "каштан", "барсук", "сверчок", "кальмар", "шашлык", "кисть", "ладонь", "колено", "кулак", "клен", "листик", "тучка", "свет", "капля", "соус", "ягода", "рука", "веник", "яхта", "катер", "перец", "лапша", "каша", "губка", "цветок", "туча", "дождь", "огонь", "рот", "индюк", "такси", "глаз"}; BADEN = set(jp.get("en", [])) | {"vase", "jug", "pot", "cup", "mug", "hat", "cap", "bag", "dog", "puppy", "bowl", "dish", "plate", "ball", "bottle", "jar", "lamp", "torch", "coat", "boat", "ship", "hole", "cave", "ram", "sheep", "lamb", "goat", "mule", "donkey", "horse", "pony", "bull", "ox", "seal", "walrus", "elk", "moose", "deer", "hare", "rabbit", "bunny", "lobster", "swan", "goose", "hawk", "eagle", "falcon", "lizard", "gecko", "toad", "rat", "mouse", "hamster", "dolphin", "shark", "wasp", "bug", "beetle", "otter", "ferret", "llama", "alpaca", "bison", "buffalo", "ape", "gorilla", "chimp", "crow", "raven", "dove", "pigeon", "bat", "owl", "hen", "chick", "duckling", "kitten", "puppy", "cub", "colt", "calf", "foal", "squirrel", "beaver", "mole", "hedgehog", "weasel", "fawn", "cobra", "iguana", "badger", "sloth", "squid", "turkey", "bacon", "soda", "frame", "basket", "sled", "tram", "shop", "wind", "cab", "arm", "girl", "eye", "tub"}
Dw = {norm(d["w"]) for d in D}
ru_pics = [p for p in ru_pics if p["w"] not in BADRU and p["w"] in Dw]  # only previously vetted pictures (Gemini ru judge too noisy)
print("ru pics", len(ru_pics), "targets", len(ru_targets))
# ---------------- English
en_pics, seenE = [], set()
for i in range(4):
    for x in jl("r2_enpics%d" % i):
        w, e = str(x.get("w", "")).lower().strip(), x.get("e", "")
        if re.fullmatch(r"[a-z]{3,7}", w) and validemoji(e) and e not in seenE and w in en_set:
            seenE.add(e); en_pics.append({"w": w, "e": e})
seenW = set(); en_pics = [p for p in en_pics if not (p["w"] in seenW or seenW.add(p["w"]))]
en_pics = [p for p in en_pics if p["w"] not in BADEN]
en_targets = sorted({str(w).lower().strip() for i in range(2) for w in jl("r2_enwords%d" % i) if isinstance(w, str) and re.fullmatch(r"[a-z]{4,9}", w.lower().strip()) and w.lower().strip() in en_set})
print("en pics", len(en_pics), "targets", len(en_targets))
import rebus2
# word -> emoji for answer buttons (every option gets a small picture)
EMRU, EMEN = {}, {}
for x in [{"w": d["w"], "e": d["e"]} for d in D] + [x for i in range(4) for x in jl("r2_nouns%d" % i)]:
    w, e = norm(x.get("w", "")), x.get("e", "")
    if w in ru_set and validemoji(e) and w not in BADRU: EMRU.setdefault(w, e)
for i in range(4):
    for x in jl("r2_enpics%d" % i):
        w, e = str(x.get("w", "")).lower().strip(), x.get("e", "")
        if w in en_set and validemoji(e) and w not in BADEN: EMEN.setdefault(w, e)
print("emoji words ru", len(EMRU), "en", len(EMEN))
rebus = []
HINT_BOOK = {"ru": "Нажми на лампочку: котёнок покажет следующий шаг ребуса.", "en": "Нажми на лампочку: котёнок покажет следующий шаг ребуса."}
def book_tasks(pics, targets, lang):
    out = []
    if not pics or not targets: return out
    res = rebus2.build(pics, targets, lang, max_per_target=1)
    cnt = collections.Counter()
    R.shuffle(res)
    for r in res:
        lvl = rebus2.level_of(r)
        if cnt[lvl] >= 60: continue
        cnt[lvl] += 1
        out.append({"id": "b%d" % (PT.tid.__getitem__(0)), "lvl": lvl, "k": "book", "lang": lang, "parts": r["parts"], "answer": r["answer"], "show": [], "opts": [], "ans": 0,
                    "hint": HINT_BOOK[lang], "hk": "book", "say": ["rebus_book"]})
        PT.tid[0] += 1
    return out
rb_en = book_tasks(en_pics, [w for w in en_targets if w in EMEN], "en"); rb_ru = book_tasks(ru_pics, [w for w in ru_targets if w in EMRU], "ru")
print("book en", collections.Counter(t["lvl"] for t in rb_en), "ru", collections.Counter(t["lvl"] for t in rb_ru))
# ---- gentle letter tasks (pick) L1-L2
LETRU = list("АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ"); LETEN = list("ABCDEFGHIJKLMNOPQRSTUVWXYZ")
simple_ru = [p for p in ru_pics if len(p["w"]) <= 6]
for p in R.sample(simple_ru, min(40, len(simple_ru))):
    L = p["w"][0].upper(); o, a = place2(L, R.sample([x for x in LETRU if x != L], 3))
    rebus.append(T2("rebus", 1, "rebus_first", [[p["e"]]], o, a, "Назови картинку медленно. С какого звука она начинается? Какая буква его обозначает?"))
for p in R.sample(simple_ru, min(25, len(simple_ru))):
    L = p["w"][0]; ws = R.sample([x for x in simple_ru if x["w"][0] != L], 3); o, a = place2(p["e"], [x["e"] for x in ws])
    rebus.append(T2("rebus", 1, "rebus_word", [[L.upper()]], o, a, "Назови вслух каждую картинку. На какой звук начинается каждое слово?"))
for p in R.sample(en_pics, min(30, len(en_pics))):
    L = p["w"][0].upper(); o, a = place2(L, R.sample([x for x in LETEN if x != L], 3))
    rebus.append(T2("rebus", 1, "rebus_first", [[p["e"]]], o, a, "Say the picture slowly. Which letter does it start with?"))
# missing letter (unique fit validated against the dictionary)
def miss_tasks(pics, wordset, al, lang, n):
    out = []
    for p in R.sample(pics, len(pics)):
        w = p["w"]
        if len(w) < 3 or len(out) >= n: continue
        i = R.randrange(len(w)); L = w[i].upper()
        # every alternative letter must NOT form a real word
        alts = [c for c in al if c.lower() != w[i] and (w[:i] + c.lower() + w[i + 1:]) in wordset]
        if alts: continue
        shown = " ".join(c.upper() if k != i else "_" for k, c in enumerate(w))
        o, a = place2(L, R.sample([c for c in al if c != L], 3))
        out.append(T2("rebus", 2, "rebus_miss", [[p["e"]], [shown]], o, a, "Назови картинку по буквам. Какой буквы не хватает в слове?"))
    return out
rebus += miss_tasks(ru_pics, ru_set, LETRU, "ru", 30) + miss_tasks(en_pics, en_set, LETEN, "en", 30)
rebus += rb_en + rb_ru
# multiple choice for book-style rebuses (typing is too hard for Mark): 4 words, wrong ones include the un-edited picture words
import pos2 as _p2
def mc_assign(t, em, targets):
    if t["answer"] not in em: return False
    vocab = [w for w in targets if w in em]
    ex = [p["word"] for p in t.get("parts", []) if p["word"] != t["answer"] and p["word"] in em]
    t["opts"], t["ans"] = _p2.make_choices(t["answer"], vocab, ex[:1])
    if any(o not in em for o in t["opts"]): return False
    t["pics"] = {o: em[o] for o in t["opts"]}
    return True
rb_en = [t for t in rb_en if mc_assign(t, EMEN, en_targets)]
rb_ru = [t for t in rb_ru if mc_assign(t, EMRU, ru_targets)]
rebus = [t for t in rebus if t.get("k") != "book"] + rb_en + rb_ru
print("book with pictured answers: en", len(rb_en), "ru", len(rb_ru))
import pos2
pos2.EN_WORDS.update(en_set)
CURATED = ["наука","народ","подвал","подушка","подарок","порт","поле","пояс","полка","заяц","забор","замок","загар","завод","изба","изюм","вода","ваза","волк","волна","ворона","ванна","лук","дуб","жук","суп","зуб","губа","луна","рука","насос","налим","семья","стол","стог","сорока","опять","двор","дверь","пятно","сторож","столица","столик","пятница","шестой","стопа","трибуна","витрина","простор","стриж","свисток","пятка","семечко"]
UBAD = {"мусс","пуф","нуга","пупок","пурга","судак","судья","гуляш","музей","кулак","лужа","буря","рулет"}
noun_ok = set(ru_targets) | {p["w"] for p in ru_pics} | set(CURATED)
pw = sorted((noun_ok & ru_set | set(CURATED)) - UBAD)
FLIPS = [{"w": "кот", "e": "🐈"}, {"w": "нос", "e": "👃"}, {"w": "сон", "e": "😴"}]
pos_all = pos2.gen_pos(pw, FLIPS, {"ток", "сон", "нос"})
byl = collections.defaultdict(list)
for t in pos_all: byl[t["lvl"]].append(t)
base = collections.Counter(t["lvl"] for t in rebus)
posk = []
for lvl, lst in byl.items():
    R.shuffle(lst)
    # prefer variety of templates, target ~half of the non-positional count at the level (=> ~1/3 of the section)
    cap = max(4, int(base[lvl] * 0.25)) if lvl <= 3 else 3
    by_t = collections.defaultdict(list)
    for t in lst: by_t[(t["lang"], t["tpl"])].append(t)
    pick = []
    while len(pick) < min(cap, len(lst)) and any(by_t.values()):
        for k in list(by_t):
            if by_t[k] and len(pick) < cap: pick.append(by_t[k].pop())
    posk += pick
print("pos total", len(posk), collections.Counter((t["lang"], t["tpl"]) for t in posk), collections.Counter(t["lvl"] for t in posk))
posk = [t for t in posk if mc_assign(t, EMEN if t['lang'] == 'en' else EMRU, en_targets if t['lang'] == 'en' else ru_targets)]
rebus += posk
# synonym acceptance for 'which letter does the picture start with' (whitelist)
SYN = {"🌙": ["м"], "⛵": ["п", "л", "к"], "🚕": ["м"], "🍞": ["б"], "🕊️": ["п"], "🦅": ["п"], "🦉": ["п"], "🦚": ["п"], "👁️": ["о"], "👄": ["г"], "🚗": ["а"], "🐟": ["р"], "🐳": ["р"], "🐯": ["к"], "🐱": ["к"], "🚪": ["в"]}
DROPF = {"🌿", "🔒", "🍲", "🥗", "🧃", "🌧️"}
rebus = [t for t in rebus if not (t.get("k") == "rebus_first" and t["show"] and t["show"][0] and t["show"][0][0] in DROPF)]
for t in rebus:
    if t.get("k") == "rebus_first" and t["show"] and t["show"][0] and t["show"][0][0] in SYN:
        acc = [i for i, o in enumerate(t["opts"]) if o.lower() in SYN[t["show"][0][0]] and i != t["ans"]]
        if acc: t["acc"] = acc
print("synonym-accepting tasks", sum(1 for t in rebus if t.get("acc")))
# ---------------- MATH
import math2
problems = jl("r2_problems")
math = math2.gen_math(problems)
# ---------------- LOGIC extras: riddles, analogies, events
judge2 = jl("judge2", {})
okr = set(judge2.get("riddles", [])) if judge2 else None
for i in range(2):
    for r in jl("r2_riddles%d" % i):
        try:
            text, w, e, bad = str(r["text"]).strip(), norm(r["w"]), r["e"], r["bad"]
            if not (validemoji(e) and len(bad) == 3 and all(validemoji(b) and b != e for b in bad) and len(set(bad)) == 3): continue
            if w[:max(3, len(w) - 2)] in norm(text): continue
            if okr is not None and text not in okr: continue
            lvl = min(5, int(r.get("lvl", 1)) + 2)
            o, a = place2(e, bad)
            logic.append(T2("logic", lvl, "riddle", [["🧩"]], o, a, "Подумай: про кого или про что в загадке? Какая подсказка самая важная?", ["riddle", {"key": "hints/" + hashlib.md5(text.encode()).hexdigest()[:10], "text": text}], text=text))
        except Exception: continue
oka = set(judge2.get("analogies", [])) if judge2 else None
for j, r in enumerate(jl("r2_analogies")):
    try:
        a_, b_, c_, d_, bad = r["a"], r["b"], r["c"], r["d"], r["bad"]
        if not all(validemoji(x) for x in [a_, b_, c_, d_] + bad) or len(set([a_, b_, c_, d_] + bad)) != 7: continue
        if oka is not None and a_ + b_ + c_ not in oka: continue
        o, i = place2(d_, bad)
        logic.append(T2("logic", 3 + (j % 3), "analogy", [[a_, "→", b_], [c_, "→", "?"]], o, i, r.get("hint") or "Как связаны первые две картинки? Так же свяжи третью."))
    except Exception: continue
oke = set(judge2.get("events", [])) if judge2 else None
for j, r in enumerate(jl("r2_events")):
    try:
        st = r["steps"]
        if len(st) != 4 or not all(validemoji(x) for x in st) or len(set(st)) != 4: continue
        if oke is not None and "".join(st) not in oke: continue
        pool_e = [e for c in ns["good_cats"] for e in c["items"] if e not in st]
        o, i = place2(st[3], R.sample(pool_e, 2) + [st[0]])
        logic.append(T2("logic", 2 + (j % 2), "order", [st[:3] + ["?"]], o, i, r.get("hint") or "Что случилось сначала, что потом? Что будет в конце?"))
    except Exception: continue
print("logic", collections.Counter(t["lvl"] for t in logic), "kinds", collections.Counter(t["k"] for t in logic))
print("math", collections.Counter(t["lvl"] for t in math), "rebus", collections.Counter(t["lvl"] for t in rebus), "jig", collections.Counter(t["lvl"] for t in jig))
# language review: rewritten hints (Gemini, spot-checked); hk follows the new text so no stale recordings are played
_S = json.load(open("gen/lang_all.json")); _F = json.load(open("gen/lang_fix.json")); _H = json.load(open("gen/hints_list.json"))["hints"]
HFIX = {_H[int(k.split(":")[1])]: v for k, v in _F.items() if k.startswith("hint:") and v.strip() and "=>" not in v}
nfix = 0
for _sec in (rebus, math, logic, jig):
    for t in _sec:
        if t.get("hint") in HFIX:
            t["hint"] = HFIX[t["hint"]]; t["hk"] = hashlib.md5(t["hint"].encode()).hexdigest()[:10]; nfix += 1
print("hints rewritten on tasks:", nfix)
for t in rebus:
    if t.get("k") in ("book", "pos"):
        w = t["answer"]; W = w[0].upper() + w[1:]
        txt = ("%s! Вот что получилось!" % W) if t["lang"] == "ru" else ("%s! Look, that is the word!" % W)
        t["reveal"] = {"say": txt, "key": "hints/" + hashlib.md5(txt.encode()).hexdigest()[:10]}
pool = {"rebus": PT.dedupe(rebus), "math": PT.dedupe(math), "logic": PT.dedupe(logic), "jigsaw": PT.dedupe(jig), "cats": []}
json.dump(pool, open("out/pool2.json", "w"), ensure_ascii=False, separators=(",", ":"))
print({k: len(v) for k, v in pool.items()}, os.path.getsize("out/pool2.json"))
