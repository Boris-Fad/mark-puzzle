# Round 3 (2026-12-05): deterministic "who stands/sits where" logic puzzles + new brain-teaser puzzle types.
# Every task is checked by a solver: the answer must be unique (for seating: under BOTH readings of "за/слева от" = anywhere / right next to),
# and every clue must be needed. Run via build_pool3.py.
import itertools, random, hashlib, json
R = random.Random(20261205)
tid = [30000]
def hk(s): return hashlib.md5(s.encode()).hexdigest()[:10]
def mk(sec, lvl, k, show, opts, ans, hint, say, text=None, **ex):
    tid[0] += 1
    assert len(set(opts)) == len(opts) and 0 <= ans < len(opts), (k, opts)
    t = {"id": "%s%d" % (sec[0], tid[0]), "lvl": lvl, "k": k, "show": show, "opts": list(opts), "ans": ans, "hint": hint, "hk": hk(hint), "say": say}
    if text: t["text"] = text
    t.update(ex); return t
def shuffled(xs):
    xs = list(xs); R.shuffle(xs); return xs
# ---------------------------------------------------------------- seating / queue
# emoji, nominative, instrumental, genitive, feminine?
CH = [("🐻", "мишка", "мишкой", "мишки", 0), ("🦊", "лиса", "лисой", "лисы", 1), ("🐱", "котик", "котиком", "котика", 0), ("🐷", "поросёнок", "поросёнком", "поросёнка", 0),
      ("🐼", "панда", "пандой", "панды", 1), ("🐵", "обезьянка", "обезьянкой", "обезьянки", 1), ("🐧", "пингвин", "пингвином", "пингвина", 0), ("🦁", "лев", "львом", "льва", 0)]
QSC = [("🍦", "В очереди за мороженым стоят"), ("🛝", "На горку по очереди идут"), ("🚌", "На остановке в очередь к автобусу встали"), ("🎠", "К карусели в очередь встали")]
BSC = [("На скамейке в ряд сидят",), ("На диване в ряд сидят",), ("За столом в ряд сидят",), ("На лавочке в парке сидят",)]
ORD = {1: ("первым", "первой"), 2: ("вторым", "второй"), 3: ("третьим", "третьей"), 4: ("четвёртым", "четвёртой"), 5: ("пятым", "пятой")}
LAST = ("последним", "последней")
def cap(s): return s[0].upper() + s[1:]
def listing(cs):
    ns = [c[1] for c in cs]
    return ", ".join(ns[:-1]) + " и " + ns[-1]
def holds(cl, p, strict):  # p: dict char-index -> position (0-based)
    t = cl[0]
    if t == "pos": return p[cl[1]] == cl[2]
    if t == "notpos": return p[cl[1]] != cl[2]
    if t == "after":  # cl1 is behind / right of cl2
        return p[cl[1]] > p[cl[2]] if strict else p[cl[1]] == p[cl[2]] + 1
    if t == "next": return abs(p[cl[1]] - p[cl[2]]) == 1
    if t == "notnext": return abs(p[cl[1]] - p[cl[2]]) != 1
    if t == "between":
        a, b, c = p[cl[1]], p[cl[2]], p[cl[3]]
        return (min(b, c) < a < max(b, c)) if strict else (abs(a - b) == 1 and abs(a - c) == 1)
def answers(cast, clues, qpos):
    out = set()
    for strict in (True, False):
        s = set()
        for perm in itertools.permutations(range(len(cast))):
            p = {c: perm[c] for c in range(len(cast))}
            if all(holds(cl, p, strict) for cl in clues):
                s.add(next(c for c in p if p[c] == qpos))
        if len(s) != 1: return None
        out |= s
    return out.pop() if len(out) == 1 else None
def clue_text(cl, cast, mode, n):
    c = cast[cl[1]]; f = c[4]
    verb = "стоит" if mode == "q" else "сидит"
    if cl[0] in ("pos", "notpos"):
        neg = "не " if cl[0] == "notpos" else ""
        if mode == "q":
            w = LAST[f] if cl[2] == n - 1 else ORD[cl[2] + 1][f]
            return "%s %s %s%s." % (cap(c[1]), verb, neg, w)
        w = "слева" if cl[2] == 0 else "справа" if cl[2] == n - 1 else "в середине" if n == 3 else ("%s слева" % ORD[cl[2] + 1][f])
        return "%s %s %s%s." % (cap(c[1]), verb, neg, w)
    d = cast[cl[2]]
    if cl[0] == "after": return "%s %s %s %s." % (cap(c[1]), verb, "за" if mode == "q" else "справа от", d[2] if mode == "q" else d[3])
    if cl[0] == "before": pass
    if cl[0] == "next": return "%s %s рядом с %s." % (cap(c[1]), verb, d[2])
    if cl[0] == "notnext": return "%s %s не рядом с %s." % (cap(c[1]), verb, d[2])
    if cl[0] == "between": return "%s %s между %s и %s." % (cap(c[1]), verb, d[2], cast[cl[3]][2])
def all_clues(n, perm, kinds):
    at = {perm[c]: c for c in range(n)}; cs = []
    for c in range(n):
        if "pos" in kinds and (perm[c] in (0, n - 1) or (n == 3 and perm[c] == 1) or "posany" in kinds): cs.append(("pos", c, perm[c]))
        if "notpos" in kinds:
            for q in (0, n - 1):
                if perm[c] != q: cs.append(("notpos", c, q))
        for d in range(n):
            if d == c: continue
            if "after" in kinds and perm[c] == perm[d] + 1: cs.append(("after", c, d))
            if "next" in kinds and abs(perm[c] - perm[d]) == 1 and c < d: cs.append(("next", c, d))
            if "notnext" in kinds and abs(perm[c] - perm[d]) > 1 and c < d: cs.append(("notnext", c, d))
        if "between" in kinds and 0 < perm[c] < n - 1: cs.append(("between", c, at[perm[c] - 1], at[perm[c] + 1]))
    return cs
def qtext(mode, qpos, n, scene):
    if mode == "q":
        if qpos == 0: return R.choice(["Кто стоит первым?", "Кто первый в очереди?", "Кто стоит ближе всех к %s?" % {"🍦": "мороженому", "🛝": "горке", "🚌": "автобусу", "🎠": "карусели"}[scene]])
        if qpos == n - 1: return R.choice(["Кто стоит последним?", "Кто последний в очереди?"])
        return "Кто стоит %s?" % ORD[qpos + 1][0]
    if qpos == 0: return "Кто сидит слева?"
    if qpos == n - 1: return "Кто сидит справа?"
    if n == 3 or (n == 5 and qpos == 2): return "Кто сидит в середине?"
    return "Кто сидит %s слева?" % ORD[qpos + 1][0]
SPEC = {  # level: (n, nclues range, modes, clue kinds, min clues, direct answer allowed)
    1: [(2, (1, 1), "q", {"after"}), (3, (2, 2), "q", {"pos"})],
    2: [(3, (2, 2), "q", {"pos", "after"}), (3, (2, 2), "b", {"pos"})],
    3: [(3, (2, 2), "q", {"after", "between"}), (3, (2, 2), "b", {"after", "next", "pos"})],
    4: [(4, (2, 3), "q", {"pos", "after", "between"}), (4, (2, 3), "b", {"pos", "after", "next"})],
    5: [(4, (3, 3), "q", {"after", "between", "notpos"}), (4, (3, 3), "b", {"after", "next", "notnext", "pos"}), (5, (3, 4), "q", {"after", "between", "notpos", "pos"}), (5, (3, 4), "b", {"after", "next", "notnext", "pos"})],
    6: [(5, (3, 4), "q", {"after", "between", "notpos", "pos"}), (5, (3, 4), "b", {"after", "next", "notnext", "pos"})],
}
HINT_Q = ["Первый стоит ближе всех к началу очереди. Расставь зверей по подсказкам по одному.", "Начни с самой понятной подсказки. Кто точно стоит на своём месте?", "Пальчиком покажи места в очереди и поставь каждого зверя по подсказке."]
HINT_B = ["Слева — там, где твоя левая рука. Рассаживай зверей по одной подсказке.", "Начни с подсказки, где сразу ясно место. Кто где сидит?"]
def seat_tasks(per_level):
    out, seen = [], set()
    for lvl, want in per_level.items():
        made, tries = 0, 0
        while made < want and tries < 20000:
            tries += 1
            n, (c0, c1), mode, kinds = R.choice(SPEC[lvl])
            cast = R.sample(CH, n); perm = list(range(n)); R.shuffle(perm)
            pool = all_clues(n, perm, kinds)
            k = R.randint(c0, c1)
            if len(pool) < k: continue
            clues = R.sample(pool, k)
            if lvl >= 3 and mode == "q" and "between" in kinds and not any(c[0] == "between" for c in clues) and R.random() < 0.6: continue
            qpos = R.randrange(n)
            a = answers(cast, clues, qpos)
            if a is None: continue
            if any(answers(cast, [c for c in clues if c is not x], qpos) is not None for x in clues): continue  # every clue needed
            if lvl >= 2 and any(c[0] == "pos" and c[2] == qpos for c in clues): continue  # answer not said directly
            if lvl == 1 and n == 3 and any(c[0] == "pos" and c[2] == qpos for c in clues): continue
            if mode == "q":
                scene, intro = R.choice(QSC); show = [[scene] + ["?" if i == qpos else "⬜" for i in range(n)]]
            else:
                scene = None; intro = R.choice(BSC)[0]; show = [["?" if i == qpos else "⬜" for i in range(n)]]
            text = "%s %s. %s %s" % (intro, listing(cast), " ".join(clue_text(c, cast, mode, n) for c in clues), qtext(mode, qpos, n, scene))
            if text in seen: continue
            seen.add(text)
            opts = [c[0] for c in cast]; R.shuffle(opts)
            hint = R.choice(HINT_Q if mode == "q" else HINT_B)
            out.append(mk("logic", lvl, "seat", show, opts, opts.index(cast[a][0]), hint, [{"key": "hints/" + hk(text), "text": text}], text=text, mode=mode))
            made += 1
    return out
# ---------------------------------------------------------------- puzzles
SYM = ["🍎", "🍌", "🍇", "🍓", "🍊", "🍉", "🥕", "🌽", "⭐", "🌙", "☀️", "❤️", "🚗", "⚽", "🎈", "🐞"]
def latin_count(g, n, limit=2):
    cells = [(r, c) for r in range(n) for c in range(n) if g[r][c] is None]
    cnt = [0]
    def rec(i):
        if cnt[0] >= limit: return
        if i == len(cells): cnt[0] += 1; return
        r, c = cells[i]
        for v in range(n):
            if v not in g[r] and all(g[x][c] != v for x in range(n)):
                g[r][c] = v; rec(i + 1); g[r][c] = None
    rec(0); return cnt[0]
def latin_tasks(per_level):
    out, seen = [], set()
    spec = {2: (3, 2), 3: (3, 3), 4: (3, 5), 5: (4, 7), 6: (4, 9)}  # n, blanks
    for lvl, want in per_level.items():
        n, blanks = spec[lvl]; made = 0
        while made < want:
            base = [[(r + c) % n for c in range(n)] for r in range(n)]
            rows = shuffled(range(n)); cols = shuffled(range(n)); sy = R.sample(SYM, n)
            sol = [[base[rows[r]][cols[c]] for c in range(n)] for r in range(n)]
            cells = R.sample([(r, c) for r in range(n) for c in range(n)], blanks)
            g = [row[:] for row in sol]
            for r, c in cells: g[r][c] = None
            if latin_count(g, n) != 1: continue
            q = cells[0]
            if lvl >= 3:  # the asked cell must not be solvable from its row alone or its column alone with one look
                if sum(1 for c in range(n) if g[q[0]][c] is None) == 1 and sum(1 for r in range(n) if g[r][q[1]] is None) == 1: continue
            show = [["?" if (r, c) == q else "⬜" if g[r][c] is None else sy[g[r][c]] for c in range(n)] for r in range(n)]
            key = json.dumps(show, ensure_ascii=False)
            if key in seen: continue
            seen.add(key)
            right = sy[sol[q[0]][q[1]]]
            wrong = [s for s in sy if s != right][:3]
            if len(wrong) < 3: wrong.append(R.choice([s for s in SYM if s not in sy]))
            opts = shuffled([right] + wrong)
            out.append(mk("jigsaw", lvl, "latin", show, opts, opts.index(right), R.choice(["Посмотри на ряд и на столбик с вопросом. Какой картинки там ещё нет?", "Сначала заполни клетку, где пусто только одно место. Потом будет легче!"]), ["latin"]))
            made += 1
    return out
ARR = {(0, 1): "➡️", (0, -1): "⬅️", (1, 0): "⬇️", (-1, 0): "⬆️"}
ITEMS = ["🍎", "🍌", "🍇", "🍓", "🍉", "🥕", "🌽", "🍄", "🌸", "⭐", "🎈", "⚽", "🧸", "🚗", "🍪", "🧀", "🐟", "🦋", "🌳", "🏠"]
def path_tasks(per_level):
    out, seen = [], set()
    spec = {2: (3, 2), 3: (3, 3), 4: (4, 4), 5: (4, 5), 6: (4, 7)}
    for lvl, want in per_level.items():
        n, steps = spec[lvl]; made = 0
        while made < want:
            items = R.sample(ITEMS, n * n); grid = [items[r * n:(r + 1) * n] for r in range(n)]
            s = (R.randrange(n), R.randrange(n)); pos = s; moves = []; ok = True; visited = {s}
            for _ in range(steps):
                ds = [d for d in ARR if 0 <= pos[0] + d[0] < n and 0 <= pos[1] + d[1] < n and (pos[0] + d[0], pos[1] + d[1]) not in visited]
                if not ds: ok = False; break
                d = R.choice(ds); moves.append(d); pos = (pos[0] + d[0], pos[1] + d[1]); visited.add(pos)
            if not ok: continue
            grid[s[0]][s[1]] = "🐱"
            right = grid[pos[0]][pos[1]]
            # likely mistakes: stop one step early, mirror the last arrow, neighbours of the end
            cand = []
            prev = (pos[0] - moves[-1][0], pos[1] - moves[-1][1])
            if prev != s: cand.append(grid[prev[0]][prev[1]])
            m = (prev[0] - moves[-1][0], prev[1] - moves[-1][1])
            if 0 <= m[0] < n and 0 <= m[1] < n and m != s: cand.append(grid[m[0]][m[1]])
            for d in ARR:
                q = (pos[0] + d[0], pos[1] + d[1])
                if 0 <= q[0] < n and 0 <= q[1] < n and q != s: cand.append(grid[q[0]][q[1]])
            wrong = [c for c in dict.fromkeys(cand) if c != right][:3]
            if len(wrong) < 3: continue
            show = [[ARR[d] for d in moves]] + grid
            key = json.dumps(show, ensure_ascii=False)
            if key in seen: continue
            seen.add(key); opts = shuffled([right] + wrong)
            out.append(mk("jigsaw", lvl, "path", show, opts, opts.index(right), R.choice(["Поставь пальчик на котика и шагай по одной стрелке за раз. Где ты остановился?", "Каждая стрелка — один шаг котика. Считай шаги по порядку."]), ["path"], arrows=len(moves)))
            made += 1
    return out
def diff_tasks(per_level):
    out, seen = [], set()
    spec = {1: (3, "new", False), 2: (4, "new", False), 3: (4, "gone", True), 4: (6, "new", True)}
    for lvl, want in per_level.items():
        n, var, shuf = spec[lvl]; made = 0
        while made < want:
            it = R.sample(ITEMS, n + 1); a = it[:n]; extra = it[n]
            if var == "new":
                b = a[:]; i = R.randrange(n); gone = b[i]; b[i] = extra; right = extra
                if shuf: R.shuffle(b)
                wrong = [gone] + R.sample([x for x in b if x != extra], 2)
            else:
                b = a[:]; i = R.randrange(n); right = b.pop(i)
                if shuf: R.shuffle(b)
                wrong = R.sample(b, 2) + [extra]
            show = [a, ["⬇️"], b]
            key = json.dumps(show, ensure_ascii=False)
            if key in seen: continue
            seen.add(key); opts = shuffled([right] + wrong)
            hint = "Сравни верхний ряд и нижний. Назови каждую картинку сверху и найди её внизу." 
            out.append(mk("jigsaw", lvl, "diff", show, opts, opts.index(right), hint, ["diff_" + var]))
            made += 1
    return out
FR = ["🍎", "🍌", "🍉", "🍐", "🥕", "🍓", "🍊"]
def scale_tasks(per_level):
    out, seen = [], set()
    for lvl, want in per_level.items():
        made = 0
        while made < want:
            a, b, c = R.choice(["🍓", "🍒", "🥜"]), R.choice(["🍎", "🍊", "🍐"]), R.choice(["🍉", "🍍", "🎃"])
            if lvl == 4:  # b = k a ; m b = ? a
                k = R.randint(2, 3); m = 2; rows = [[b, "=", a * k], [b * m, "=", "?"]]; val = k * m
            elif lvl == 5:  # b = k a ; c = b b ; c = ? a
                k = 2; rows = [[b, "=", a * k], [c, "=", b * 2], [c, "=", "?"]]; val = 4
                if R.random() < 0.5: k = 3; rows = [[b, "=", a * 3], [c, "=", b + a], [c, "=", "?"]]; val = 4
            else:  # b = k a ; c = b + j a ; c c = ?  or 3 links
                k = R.randint(2, 3); j = R.randint(1, 2); rows = [[b, "=", a * k], [c, "=", b + a * j], [c, "=", "?"]]; val = k + j
                if R.random() < 0.5: rows = [[b, "=", a * 2], [c, "=", b * 2], [c + a, "=", "?"]]; val = 5
            if val > 6: continue
            right = a * val; wrong = [a * v for v in dict.fromkeys([val - 1, val + 1, val - 2 if val > 2 else val + 2, k]) if v != val and v > 0][:3]
            if len(wrong) < 3: continue
            key = json.dumps(rows, ensure_ascii=False)
            if key in seen: continue
            seen.add(key); opts = shuffled([right] + wrong)
            out.append(mk("jigsaw", lvl, "scale", [["⚖️"]] + rows, opts, opts.index(right), R.choice(["Замени большой фрукт на маленькие, как показывают верхние весы. Потом посчитай.", "Каждая строчка — ровные весы. Слева и справа поровну. Посчитай маленькие фрукты."]), ["scale"]))
            made += 1
    return out
NARR3 = {
 "latin": ["В каждом ряду и в каждом столбике все картинки разные. Какая спряталась под вопросом?", "Головоломка для Мегамозга! В ряду и в столбике картинки не повторяются. Что под вопросом?", "Тут каждая картинка встречается в ряду только один раз. Что нужно поставить на вопрос?"],
 "path": ["Котик шагает по стрелкам сверху. Куда он придёт?", "Помоги котику пройти по стрелкам. Где он окажется?", "Каждая стрелка — один шаг. Куда дойдёт котик?"],
 "diff_new": ["Посмотри: сверху было, снизу стало. Какая картинка появилась?", "Одна картинка внизу новая. Найди её!", "Что-то поменялось! Какая картинка пришла вниз?"],
 "diff_gone": ["Посмотри: сверху было, снизу стало. Какая картинка пропала?", "Кто-то убежал из нижнего ряда! Кого нет?", "Внизу одной картинки не хватает. Какой?"],
 "scale": ["Весы стоят ровно. Что нужно положить вместо вопроса?", "Задачка про весы для Супермозга! Сколько маленьких фруктов нужно?", "Слева и справа поровну. Что будет на месте вопроса?"],
 "seat": ["Послушай историю про зверей и подумай, кто где.", "Загадка для Мегамозга: кто где стоит?"],
 "trick": ["Загадка с подвохом! Слушай внимательно.", "Осторожно, тут хитрость! Подумай хорошенько."],
}
