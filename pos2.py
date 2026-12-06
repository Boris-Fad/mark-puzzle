# Positional / digit / upside-down rebuses (classic Russian + English kid-style). Every item carries its decoding steps in data and is validated.
import hashlib
from pooltools import R
import speech as SP
EN_WORDS = set()  # filled by build_pool2 (real English words)
NUMW = {'100':'сто','40':'сорок','7':'семь','5':'пять','3':'три','2':'два','6':'шесть','8':'восемь','9':'девять','10':'десять'}
def en_say(frag):
    return frag.lower() if frag.lower() in EN_WORDS else ', '.join(frag.upper())


# ---------------- Russian: preposition by position. word = prep + X + Y (u: X + 'у' + Y)
TPL = {
 "in":  dict(prep="в",   lvl=2, expl="Одна буква нарисована ВНУТРИ другой", ex="в-О-ДА"),
 "na":  dict(prep="на",  lvl=3, expl="Одна часть стоит НА другой", ex="на-У-КА"),
 "za":  dict(prep="за",  lvl=3, expl="Одна буква спряталась ЗА другой", ex="за-Я-Ц"),
 "pod": dict(prep="под", lvl=3, expl="Одна часть нарисована ПОД другой", ex="под-В-АЛ"),
 "po":  dict(prep="по",  lvl=3, expl="Маленькая буква написана ПО большой", ex="по-Р-Т"),
 "iz":  dict(prep="из",  lvl=4, expl="Большая буква составлена ИЗ маленьких", ex="из-Б-А"),
 "u":   dict(prep="у",   lvl=2, expl="Одна буква прислонилась К другой — читаем «У»", ex="Л-у-К"),
}
def split_word(tpl, w):
    p = TPL[tpl]["prep"]
    if tpl == "u":
        if len(w) < 3 or w[1] != "у" or len(w) > 5: return None
        return w[0], w[2:]
    if not w.startswith(p) or len(w) < len(p) + 2: return None
    rest = w[len(p):]
    if tpl == "in":
        if len(rest) < 3 or len(rest) > 5 or rest[0] not in "оае": return None
        return rest[0], rest[1:]
    if tpl == "iz":
        if len(rest) != 2: return None
        return rest[0], rest[1]
    if len(rest) < 3 or len(rest) > 5: return None
    return rest[0], rest[1:]
SAY_POS = {
 "in":  "Смотри, вот большая {LX}. А внутри неё — {FY}. Когда одно внутри другого, читаем маленькое слово «в».",
 "na":  "Смотри, внизу стоит {LX}, а на ней — {FY}. Когда одно стоит на другом, читаем маленькое слово «на».",
 "za":  "Смотри, впереди стоит {LX}, а позади неё — {FY}. Когда одно позади другого, читаем маленькое слово «за».",
 "pod": "Смотри, сверху {LX}, а под ней — {FY}. Когда одно находится под другим, читаем маленькое слово «под».",
 "po":  "Смотри, вот большая {LX}. А по ней написано — {FY}. Читаем маленькое слово «по».",
 "iz":  "Смотри, вот большая {LY}. Она сложена из маленьких букв «{FX}». Когда одно сложено из другого, читаем маленькое слово «из».",
}
def build_ru(tpl, w, pic=None):
    sp = split_word(tpl, w)
    if not sp: return None
    X, Y = sp; up = str.upper
    d = dict(LX=SP.letter(X), FY=SP.frag(Y), FX=SP.RU[X.lower()], LY=SP.letter(Y) if len(Y) == 1 else "")
    if tpl == "u":
        chips = [X, "у", Y]
        steps = [dict(say="Смотри, вот %s, а рядом с ней — %s. Буква прислонилась к соседу, значит читаем маленькое слово «у»." % (SP.letter(X), SP.frag(Y)), tiles=[]),
                 dict(say="Сначала читаем: %s." % SP.letter(X), tiles=[X]),
                 dict(say="Потом маленькое слово «у».", tiles=[X, "у"]),
                 dict(say="А в конце: %s." % SP.frag(Y), tiles=[X, "у", Y])]
    else:
        p = TPL[tpl]["prep"]
        chips = [p, X, Y]
        steps = [dict(say=SAY_POS[tpl].format(**d), tiles=[p]),
                 dict(say="Дальше читаем: %s." % SP.letter(X), tiles=[p, X]),
                 dict(say="А потом: %s." % SP.frag(Y), tiles=[p, X, Y])]
    assert "".join(chips) == w, (tpl, w, chips)
    steps.append(dict(say="Теперь читаем всё вместе. Получилось слово: %s!" % w, tiles=[w], join=True))
    return dict(k="pos", lang="ru", tpl=tpl, answer=w, lay=dict(x=up(X), y=up(Y)), steps=steps, lvl=TPL[tpl]["lvl"] + (1 if len(w) >= 6 else 0))

# ---------------- digits as syllables
RU_DIG = {"100": ["сто"], "40": ["сорок"], "7": ["семь", "сем"], "5": ["пять", "пят"], "3": ["три"], "2": ["дв", "два"], "6": ["шест"], "8": ["восем", "вос"], "9": ["девят"], "10": ["десят"]}
EN_DIG = {"2": ["to", "too", "two"], "4": ["for", "four"], "8": ["ate", "eight"], "1": ["one", "won"]}
def decode(tokens, table):
    return "".join(table[t][0] if t in table and t.isdigit() else t for t in tokens)
def ru_digit_items(words):
    out, seen = [], set()
    for w in words:
        for d, sounds in RU_DIG.items():
            for s in sounds:
                i = w.find(s)
                if i < 0: continue
                left, right = w[:i], w[i + len(s):]
                if not (left + right) or len(left) > 3 or len(right) > 5 or len(left) + len(right) > 6: continue
                if len(w) < 3 or (w, d) in seen: continue
                seen.add((w, d))
                toks = ([left] if left else []) + [d] + ([right] if right else [])
                assert left + s + right == w
                steps = []
                shown = []
                for t in toks:
                    shown.append(t)
                    if t == d:
                        steps.append(dict(say="Вот цифра %s. В нашем слове она звучит как «%s»." % (NUMW[d], s), tiles=[dict(c=s, d=d) if x == d else x for x in shown]))
                    else:
                        steps.append(dict(say="Дальше читаем: %s." % SP.frag(t), tiles=[dict(c=s, d=d) if x == d else x for x in shown]))
                steps.append(dict(say="Теперь читаем всё вместе. Получилось слово: %s!" % w, tiles=[w], join=True))
                lvl = 1 if len(toks) == 2 and len(w) <= 5 else 2 if len(w) <= 6 else 3
                out.append(dict(k="pos", lang="ru", tpl="digit", answer=w, lay=dict(tokens=[dict(d=t) if t == d else dict(c=t.upper()) for t in toks]), steps=steps, lvl=lvl))
    return out

# ---------------- upside-down pictures: read backwards
def flip_items(pics, words_ok):
    out = []
    for p in pics:
        w = p["w"]; r = w[::-1]
        if len(w) < 3 or r == w or r not in words_ok: continue
        steps = [dict(say="Смотри, картинка перевёрнута вверх ногами. Значит, слово нужно прочитать задом наперёд. Сначала назовём картинку: %s." % w, tiles=[w]),
                 dict(say="А теперь прочитаем наоборот. Получилось слово: %s!" % r, tiles=[r], join=True)]
        assert "".join(reversed(w)) == r
        out.append(dict(k="pos", lang="ru", tpl="flip", answer=r, lay=dict(pic=p["e"]), steps=steps, lvl=3))
    return out

# ---------------- English
EN_DIGIT_WORDS = [("today", ["2", "day"]), ("tonight", ["2", "night"]), ("together", ["2", "gether"]), ("tomorrow", ["2", "morrow"]), ("before", ["be", "4"]), ("forget", ["4", "get"]), ("forever", ["4", "ever"]),
  ("great", ["gr", "8"]), ("late", ["l", "8"]), ("wait", ["w", "8"]), ("gate", ["g", "8"]), ("date", ["d", "8"]), ("plate", ["pl", "8"]), ("skate", ["sk", "8"]), ("create", ["cre", "8"]),
  ("alone", ["al", "1"]), ("everyone", ["every", "1"]), ("anyone", ["any", "1"]), ("someone", ["some", "1"]), ("forest", ["4", "est"]), ("fork", ["4", "k"]), ("fort", ["4", "t"]),
  ("tooth", ["2", "th"]), ("weight", ["w", "8"]), ("eighty", ["8", "y"])]
def en_digit_items():
    out = []
    for w, toks in EN_DIGIT_WORDS:
        if w == "weight": toks = ["w", "8"]
        d = next(t for t in toks if t.isdigit())
        s = None
        for cand in EN_DIG[d]:
            pre = toks[:toks.index(d)]; post = toks[toks.index(d) + 1:]
            if "".join(pre) + cand + "".join(post) == w: s = cand; break
        if s is None: continue
        steps, shown = [], []
        for t in toks:
            shown.append(t)
            tiles = [dict(c=s, d=d) if x == d else x for x in shown]
            steps.append(dict(say=("The number %s sounds like “%s”." % (d, s)) if t == d else ("Next, we read: %s." % en_say(t)), tiles=tiles))
        steps.append(dict(say="Now let us read it all together. The word is: %s!" % w, tiles=[w], join=True))
        out.append(dict(k="pos", lang="en", tpl="digit", answer=w, lay=dict(tokens=[dict(d=t) if t == d else dict(c=t.upper()) for t in toks]), steps=steps, lvl=1 if len(toks) == 2 and len(w) <= 5 else 2 if len(w) <= 8 else 3))
    return out
EN_PREP = [("coat", "🧥", "over"), ("time", "⏰", "over"), ("night", "🌃", "over"), ("weight", "⚖️", "over"), ("shirt", "👕", "under"), ("pants", "👖", "under"), ("water", "💧", "under"), ("dog", "🐕", "under"), ("arm", "💪", "under")]
def en_prep_items():
    out = []
    for name, e, pr in EN_PREP:
        w = pr + name
        steps = [dict(say="The picture is %s the line. When something is %s, we say “%s”." % (pr.upper(), pr.upper(), pr.upper()), tiles=[pr]),
                 dict(say="The picture shows a %s." % name, tiles=[pr, name]),
                 dict(say="Put them together. The word is: %s!" % w, tiles=[w], join=True)]
        out.append(dict(k="pos", lang="en", tpl="line", answer=w, lay=dict(pic=e, dir=pr), steps=steps, lvl=2))
    return out

def finish(t, i):
    t["id"] = "p%d" % (9000 + i); t["show"] = []; t["opts"] = []; t["ans"] = 0; t["hint"] = "Нажми на лампочку: котёнок объяснит следующий шаг."; t["hk"] = "pos"; t["say"] = ["rebus_book"]
    for s in t["steps"]:
        s["key"] = "hints/" + hashlib.md5(s["say"].encode()).hexdigest()[:10]
    return t

def gen_pos(ru_words, ru_pics, ru_noun_ok):
    items = []
    for tpl in TPL:
        for w in sorted(ru_words):
            t = build_ru(tpl, w)
            if t: items.append(t)
    items += ru_digit_items(sorted(ru_words)) + flip_items(ru_pics, ru_noun_ok) + en_digit_items() + en_prep_items()
    for t in items:  # final validation: last step joins to answer; steps non-empty
        assert t["steps"][-1]["tiles"] == [t["answer"]] and t["steps"][-1].get("join")
    return [finish(t, i) for i, t in enumerate(items)]

def make_choices(ans, vocab, extra=(), n=4):
    """3 plausible wrong words + the answer, shuffled. Returns (opts, index)."""
    ans_l = ans.lower(); wrong = []
    for w in extra:
        if w and w != ans_l and w not in wrong: wrong.append(w)
    pool = [w for w in vocab if w != ans_l and w not in wrong and abs(len(w) - len(ans_l)) <= 1]
    R.shuffle(pool)
    sim = [w for w in pool if w[0] == ans_l[0] or w[-2:] == ans_l[-2:]]
    for w in sim + pool:
        if len(wrong) >= n - 1: break
        if w not in wrong: wrong.append(w)
    wrong = wrong[:n - 1]
    opts = wrong + [ans_l]; R.shuffle(opts)
    return opts, opts.index(ans_l)
