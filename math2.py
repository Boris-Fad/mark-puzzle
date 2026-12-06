from pooltools import *
EM = ["🍎", "⭐", "🐟", "🚗", "🌸", "🎈", "🍪", "🐞", "⚽", "🍓", "🐥", "🧸", "🍬", "🔵"]
H_ADD = "Сначала прибавь десятки, потом единицы. Или дополни первое число до круглого десятка, а остаток прибавь."
H_SUB = "Отними по частям: сначала до круглого десятка, потом остаток. Сколько получилось?"
def dist_addsub(ans, a, b, op):
    c = [ans + 10, ans - 10, ans + 1, ans - 1, ans + 2, ans - 2, (a + b if op == "-" else abs(a - b))]
    c = [x for x in dict.fromkeys(c) if x >= 0 and x != ans]
    R.shuffle(c)
    # make sure the "forgot to carry" error (+-10) appears
    pri = [x for x in (ans + 10, ans - 10) if x >= 0]; rest = [x for x in c if x not in pri]
    return (pri[:1] + rest)[:3] if pri else rest[:3]
def num_task(sec_lvl, a, op, b, hint):
    ans = {"+": a + b, "-": a - b, "*": a * b, "/": a // b}[op]
    sign = {"+": "+", "-": "−", "*": "×", "/": ":"}[op]
    if op in "*/":
        d = [x for x in dict.fromkeys([ans + 1, ans - 1, ans + a, ans - a, ans + b, ans - b, ans + 10, ans * 2 if op == "*" else ans + 2]) if x != ans and x >= 0]
        R.shuffle(d); d = d[:3]
    else: d = dist_addsub(ans, a, b, op)
    o, i = place(str(ans), [str(x) for x in d])
    return T("math", sec_lvl, "calc", [[str(a), sign, str(b), "=", "?"]], o, i, hint, say_calc(a, op, b))
def gen_math(problems):
    M = []
    def rep(n, f, lvl_name=None):
        got, tries = [], 0
        while len(got) < n and tries < n * 30:
            tries += 1
            t = f()
            if t and all(json.dumps(t["show"]) != json.dumps(g["show"]) for g in got): got.append(t)
        M.extend(got)
    # ---- L1: his normal level: 12+9, 30-9
    rep(14, lambda: (lambda a, b: num_task(1, a, "+", b, H_ADD))(R.randint(11, 38), R.randint(5, 9)) if True else None)
    def l1_add():
        a = R.randint(11, 38); b = R.randint(5, 9)
        return num_task(1, a, "+", b, H_ADD) if (a % 10) + b >= 10 else None
    def l1_sub():
        t = R.choice([10, 20, 30, 40, 50]); b = R.randint(3, 9); a = t + R.randint(0, 3) if R.random() < .4 else t
        return num_task(1, a, "-", b, H_SUB) if (a % 10) < b else None
    M[:] = []
    rep(14, l1_add); rep(14, l1_sub)
    rep(5, lambda: num_task(1, R.choice(range(10, 60, 10)), "+", R.choice(range(10, 50, 10)), "Сколько десятков в каждом числе? Сложи десятки."))
    def l1_miss():
        b = R.randint(5, 9); a = R.randint(10, 25) ; tot = a + b
        if (a % 10) + b < 10: return None
        o, i = place(str(b), [str(b + d) for d in (1, -1, 2, -2) if b + d > 0])
        return T("math", 1, "missing", [[str(a), "+", "?", "=", str(tot)]], o, i, "Сколько нужно добавить к " + str(a) + ", чтобы получилось " + str(tot) + "? Считай от меньшего к большему.", ["missing"])
    rep(6, l1_miss)
    def l1_cmp():
        a, b = R.sample(range(20, 99), 2)
        if abs(a - b) < 3: return None
        o, i = place(str(max(a, b)), [str(min(a, b))], 2)
        return T("math", 1, "more", [["?"]], o, i, "Сначала сравни десятки. Если десятков поровну, сравни единицы.")
    rep(5, l1_cmp)
    def l1_seq():
        st = R.choice([2, 5, 10, 3]); s0 = R.randint(1, 20); seq = [s0 + i * st for i in range(4)]; ans = s0 + 4 * st
        o, i = place(str(ans), [str(ans + d) for d in (1, -1, st, -st, 2) if ans + d > 0])
        return T("math", 1, "seq", [[str(v) for v in seq] + ["?"]], o, i, "На сколько каждое число больше прошлого? Прибавь столько же к последнему.")
    rep(6, l1_seq)
    # ---- L2
    def l2_add():
        a = R.randint(23, 79); b = R.randint(6, 19)
        return num_task(2, a, "+", b, H_ADD) if (a % 10) + (b % 10) >= 10 else None
    def l2_sub():
        a = R.randint(31, 95); b = R.randint(6, 19)
        return num_task(2, a, "-", b, H_SUB) if (a % 10) < (b % 10) else None
    def l2_add2():
        a = R.randint(11, 54); b = R.randint(11, 45)
        return num_task(2, a, "+", b, "Сложи десятки, потом единицы, потом сложи результаты.") if (a % 10) + (b % 10) < 10 else None
    rep(12, l2_add); rep(12, l2_sub); rep(6, l2_add2)
    def l2_miss():
        b = R.randint(6, 9); a = R.randint(11, 60); tot = a + b
        o, i = place(str(b), [str(b + d) for d in (1, -1, 2, 3, -2) if b + d > 0])
        return T("math", 2, "missing", [["?", "+", str(b), "=", str(tot)]] if R.random() < .5 else [[str(b), "+", "?", "=", str(tot)]], o, i, "Какое число надо прибавить к " + str(b) + ", чтобы получилось " + str(tot) + "? Попробуй отнять.", ["missing"]) if False else None
    def l2_miss2():
        b = R.randint(6, 9); a = R.randint(11, 70); tot = a + b
        o, i = place(str(a), [str(a + d) for d in (10, -10, 1, -1, 2) if a + d > 0])
        return T("math", 2, "missing", [["?", "+", str(b), "=", str(tot)]], o, i, "Чтобы найти пропущенное, из " + str(tot) + " отними " + str(b) + ".", ["missing"])
    rep(8, l2_miss2)
    def l2_cmpexp():
        a, b, c, d = R.randint(3, 15), R.randint(3, 15), R.randint(3, 15), R.randint(3, 15)
        x, y = a + b, c + d
        sym = "=" if x == y else (">" if x > y else "<")
        if R.random() < .3 and x != y: return None
        o = ["<", ">", "="]; return T("math", 2, "cmp", [["%d+%d" % (a, b), "?", "%d+%d" % (c, d)]], o, o.index(sym), "Посчитай левую сторону, потом правую. Какое число больше?")
    rep(8, l2_cmpexp)
    def l2_groups():
        g = R.choice([2, 5, 10, 3]); n = R.randint(2, 5); e = R.choice(EM)
        ans = g * n
        o, i = place(str(ans), [str(ans + d) for d in (g, -g, 1, -1, 2) if ans + d > 0])
        return T("math", 2, "groups", [[e * g] * n], o, i, "Сколько в одной группе? Сколько групп? Считай группами: " + ", ".join(str(g * k) for k in range(1, 3)) + " и дальше.", ["groups"])
    rep(8, l2_groups)
    def l2_seq():
        st = R.choice([3, 4, 6, 7]); s0 = R.randint(1, 30); seq = [s0 + i * st for i in range(4)]; ans = s0 + 4 * st
        o, i = place(str(ans), [str(ans + d) for d in (1, -1, st, -st, 2) if ans + d > 0])
        return T("math", 2, "seq", [[str(v) for v in seq] + ["?"]], o, i, "На сколько каждое число больше прошлого? Прибавь столько же к последнему.")
    rep(6, l2_seq)
    # ---- L3 : 2-digit +- 2-digit with carry; table <=5x5, half/double
    def l3_add():
        a = R.randint(24, 68); b = R.randint(17, 39)
        return num_task(3, a, "+", b, "Сначала десятки, потом единицы. Единицы вместе дали больше десяти? Один десяток переходит в десятки.") if (a % 10) + (b % 10) >= 10 and a + b < 100 else None
    def l3_sub():
        a = R.randint(41, 95); b = R.randint(17, 38)
        return num_task(3, a, "-", b, "Отними десятки, потом единицы. Если единиц не хватает, займи один десяток.") if (a % 10) < (b % 10) and a > b + 10 else None
    rep(14, l3_add); rep(14, l3_sub)
    def l3_mul():
        a = R.randint(2, 5); b = R.randint(2, 5)
        return num_task(3, a, "*", b, "Умножение это одинаковые группы. Сколько в группе и сколько групп? Прибавляй по очереди.")
    rep(8, l3_mul)
    def l3_miss():
        a = R.randint(21, 49); b = R.randint(21, 49); tot = a + b
        o, i = place(str(b), [str(b + d) for d in (10, -10, 1, -1, 2) if b + d > 0])
        return T("math", 3, "missing", [[str(a), "+", "?", "=", str(tot)]], o, i, "Из " + str(tot) + " отними " + str(a) + ", получишь пропущенное число.", ["missing"])
    rep(8, l3_miss)
    def l3_half():
        n = R.choice([4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 30, 40, 50])
        if R.random() < .5:
            ans = n // 2; o, i = place(str(ans), [str(ans + d) for d in (1, -1, 2, 5) if ans + d > 0])
            return T("math", 3, "calc", [[str(n), ":", "2", "=", "?"]], o, i, "Раздели поровну на двоих. Сколько каждому?", ["calc_how", *numkeys(n), "div", "n2"])
        ans = n * 2; o, i = place(str(ans), [str(ans + d) for d in (2, -2, 10, -10, 1) if ans + d > 0])
        return T("math", 3, "calc", [[str(n), "+", str(n), "=", "?"]], o, i, "Это то же самое, что взять число два раза.", ["calc_how", *numkeys(n), "plus", *numkeys(n)])
    rep(6, l3_half)
    def l3_cmp():
        a, b, c, d = R.randint(10, 49), R.randint(5, 30), R.randint(10, 49), R.randint(5, 30)
        x, y = a - b + 30, c - d + 30
        x, y = a + b, c + d
        if abs(x - y) > 12 and R.random() < .6: return None
        sym = "=" if x == y else (">" if x > y else "<")
        o = ["<", ">", "="]; return T("math", 3, "cmp", [["%d+%d" % (a, b), "?", "%d+%d" % (c, d)]], o, o.index(sym), "Посчитай обе стороны. Какая сумма больше?")
    rep(6, l3_cmp)
    # ---- L4: table up to 10, division, two-step, missing factor
    def l4_mul():
        a = R.randint(3, 9); b = R.randint(3, 10)
        return num_task(4, a, "*", b, "Умножение это одинаковые группы. Знаешь таблицу на " + str(min(a, b)) + "? Прибавляй по " + str(max(a, b)) + ".")
    def l4_div():
        b = R.randint(2, 9); q = R.randint(2, 10); a = b * q
        return num_task(4, a, "/", b, "Раздели поровну. Сколько раз по " + str(b) + " поместится в " + str(a) + "? Подумай, на что умножить " + str(b) + ".")
    def l4_two():
        a = R.randint(20, 60); b = R.randint(8, 25); c = R.randint(4, 9)
        if R.random() < .5: ans = a + b - c; show = [[str(a), "+", str(b), "−", str(c), "=", "?"]]
        else: ans = a - b + c; show = [[str(a), "−", str(b), "+", str(c), "=", "?"]]
        if ans < 0: return None
        o, i = place(str(ans), [str(ans + d) for d in (1, -1, 10, -10, 2 * c) if ans + d >= 0])
        return T("math", 4, "calc", show, o, i, "Делай по шагам, слева направо. Что получилось после первого действия?", ["calc_how"])
    def l4_mf():
        a = R.randint(3, 9); q = R.randint(3, 9)
        o, i = place(str(q), [str(q + d) for d in (1, -1, 2, -2) if q + d > 0])
        return T("math", 4, "missing", [[str(a), "×", "?", "=", str(a * q)]], o, i, "Сколько раз взять " + str(a) + ", чтобы получилось " + str(a * q) + "? Раздели.", ["missing"])
    rep(14, l4_mul); rep(10, l4_div); rep(10, l4_two); rep(6, l4_mf)
    def l4_big():
        a = R.randint(46, 78); b = R.randint(27, 49)
        return num_task(4, a, "+", b, "Сначала десятки, потом единицы, потом сложи результаты.") if a + b < 130 else None
    rep(6, l4_big)
    # ---- L5
    def l5_round():
        a = R.choice(range(100, 700, 10)); b = R.choice(range(20, 90, 10))
        return num_task(5, a, "+" if R.random() < .5 else "-", b, "Сотни и десятки считай как обычные числа: десятки с десятками.")
    rep(10, l5_round)
    def l5_mix():
        a = R.randint(2, 9); b = R.randint(2, 9); c = R.randint(3, 20); ans = a * b + c
        o, i = place(str(ans), [str(ans + d) for d in (1, -1, 10, a, b) if ans + d > 0])
        return T("math", 5, "calc", [[str(a), "×", str(b), "+", str(c), "=", "?"]], o, i, "Сначала умножение, потом сложение. Чему равно произведение?", ["calc_how"])
    rep(10, l5_mix)
    def l5_div():
        b = R.randint(3, 9); q = R.randint(5, 12); a = b * q
        return num_task(5, a, "/", b, "Раздели поровну. На что умножить " + str(b) + ", чтобы получить " + str(a) + "?")
    rep(8, l5_div)
    def l5_hard():
        a = R.randint(127, 389); b = R.randint(14, 59)
        return num_task(5, a, "+", b, "Единицы с единицами, десятки с десятками, сотни остаются.")
    rep(8, l5_hard)
    def l5_half():
        n = R.choice([20, 30, 40, 60, 80, 100, 120]); ans = n // 4 if R.random() < .5 else n // 2
        k = n // ans
        o, i = place(str(ans), [str(ans + d) for d in (2, -2, 5, 10, -5) if ans + d > 0])
        return T("math", 5, "calc", [[str(n), ":", str(k), "=", "?"]], o, i, "Раздели на " + str(k) + " равных частей.", ["calc_how"])
    rep(6, l5_half)
    # ---- L6
    def l6_mul2():
        a = R.randint(11, 19); b = R.randint(3, 6)
        return num_task(6, a, "*", b, "Умножь отдельно десятки и единицы, потом сложи.")
    def l6_div():
        b = R.randint(4, 9); q = R.randint(8, 14); return num_task(6, b * q, "/", b, "Раздели поровну. Подбери число, которое умножить на " + str(b) + " даст " + str(b * q) + ".")
    def l6_big():
        a = R.randint(236, 689); b = R.randint(125, 298)
        return num_task(6, a, "+", b, "Складывай по разрядам: единицы, десятки, сотни. Следи за переходом.") if (a % 10) + (b % 10) >= 10 else None
    def l6_sub():
        a = R.randint(412, 900); b = R.randint(118, 299)
        return num_task(6, a, "-", b, "Вычитай по разрядам. Если не хватает, занимай у соседнего разряда.") if (a % 10) < (b % 10) else None
    def l6_seq():
        s0 = R.randint(1, 5); kind = R.choice(["dbl", "sq", "inc"])
        if kind == "dbl": seq = [s0 * 2 ** i for i in range(4)]; ans = s0 * 16; hint = "Во сколько раз каждое число больше прошлого?"
        elif kind == "sq": seq = [(s0 + i) ** 2 for i in range(4)]; ans = (s0 + 4) ** 2; hint = "Посмотри, на сколько растёт разница между числами."
        else: seq = [s0 * 3 + sum(range(i + 1)) * 2 for i in range(4)]; ans = s0 * 3 + sum(range(5)) * 2; hint = "Разница между соседними числами сама растёт. На сколько?"
        o, i = place(str(ans), [str(ans + d) for d in (1, -1, 2, 4, -4, 10) if ans + d > 0])
        return T("math", 6, "seq", [[str(v) for v in seq] + ["?"]], o, i, hint)
    rep(8, l6_mul2); rep(8, l6_div); rep(6, l6_big); rep(6, l6_sub); rep(6, l6_seq)
    # ---- word problems (Gemini), re-validated here
    wp = 0
    for p in problems:
        try:
            a, b, op, lvl = int(p["a"]), int(p["b"]), p["op"], int(p.get("lvl", 4))
            text = str(p["text"]).strip()
            if op not in "+-*/" or lvl < 3 or lvl > 6: continue
            if op == "/" and (b == 0 or a % b): continue
            ans = {"+": a + b, "-": a - b, "*": a * b, "/": a // b}[op]
            if ans < 0 or ans > 1000: continue
            nums = [int(x) for x in re.findall(r"\d+", text)]
            if a not in nums or b not in nums or ans in nums: continue
            d = [x for x in dict.fromkeys([ans + 1, ans - 1, ans + 10, ans - 10, a + b if op != "+" else abs(a - b), ans + b, ans + 2]) if x != ans and x >= 0]
            R.shuffle(d); o, i = place(str(ans), [str(x) for x in d[:3]])
            e = p.get("e") or "🧮"
            hint = {"+": "Что случилось: стало больше? Тогда нужно прибавить.", "-": "Что случилось: стало меньше? Тогда нужно отнять.", "*": "Одинаковые группы? Тогда умножь: сколько в группе и сколько групп.", "/": "Нужно разделить поровну. Сколько получит каждый?"}[op]
            M.append(T("math", lvl, "wp", [[e]], o, i, hint, [{"key": "hints/" + hashlib.md5(text.encode()).hexdigest()[:10], "text": text}], text=text)); wp += 1
        except Exception: continue
    print("wp ok", wp)
    # ---- ease the start (Boris, Dec 5 2026): every old level moves up one, a new gentler level 1 is added
    for t in M: t["lvl"] += 1
    N = []
    def e_rep(n, f):
        got, tries = [], 0
        while len(got) < n and tries < n * 40:
            tries += 1; t = f()
            if t and all(json.dumps(t["show"]) != json.dumps(g["show"]) for g in got): got.append(t)
        N.extend(got)
    def e_add():  # 12+9, 15+7: within ~30, one crossing of ten
        a = R.randint(8, 19); b = R.randint(3, 9)
        return num_task(1, a, "+", b, H_ADD) if (a % 10) + b >= 10 and a + b <= 28 else None
    def e_sub():  # 30-9, 24-6: one crossing of ten
        a = R.randint(12, 30); b = R.randint(3, 9)
        return num_task(1, a, "-", b, H_SUB) if (a % 10) < b else None
    def e_easy():  # no crossing at all: 13+4, 18-5, 20+7
        a = R.randint(10, 22); b = R.randint(2, 6)
        if R.random() < .5: return num_task(1, a, "+", b, "Прибавь к единицам. Десяток не меняется.") if (a % 10) + b < 10 else None
        return num_task(1, a, "-", b, "Отними от единиц. Десяток не меняется.") if (a % 10) >= b else None
    def e_miss():  # __+5=12: small numbers only
        b = R.randint(3, 9); a = R.randint(3, 9); tot = a + b
        if tot > 15: return None
        o, i = place(str(a), [str(a + d) for d in (1, -1, 2, -2, 3) if a + d > 0])
        return T("math", 1, "missing", [["?", "+", str(b), "=", str(tot)]], o, i, "Чтобы найти пропущенное, из " + str(tot) + " отними " + str(b) + ".", ["missing"])
    def e_miss2():
        b = R.randint(2, 9); tot = R.randint(b + 2, 14); a = tot - b
        o, i = place(str(b), [str(b + d) for d in (1, -1, 2, -2) if b + d > 0])
        return T("math", 1, "missing", [[str(a), "+", "?", "=", str(tot)]], o, i, "Сколько нужно добавить к " + str(a) + ", чтобы получилось " + str(tot) + "? Считай от меньшего к большему.", ["missing"])
    def e_cmp():
        a, b = R.sample(range(5, 40), 2)
        if abs(a - b) < 4: return None
        o, i = place(str(max(a, b)), [str(min(a, b))], 2)
        return T("math", 1, "more", [["?"]], o, i, "Сначала сравни десятки. Если десятков поровну, сравни единицы.")
    def e_seq():
        st = R.choice([1, 2, 5, 10]); s0 = R.randint(1, 12); seq = [s0 + i * st for i in range(4)]; ans = s0 + 4 * st
        o, i = place(str(ans), [str(ans + d) for d in (1, -1, st, -st, 2) if ans + d > 0])
        return T("math", 1, "seq", [[str(v) for v in seq] + ["?"]], o, i, "На сколько каждое число больше прошлого? Прибавь столько же к последнему.")
    e_rep(14, e_add); e_rep(14, e_sub); e_rep(8, e_easy); e_rep(6, e_miss); e_rep(6, e_miss2); e_rep(5, e_cmp); e_rep(5, e_seq)
    M.extend(N)
    return M
