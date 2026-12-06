import time
from gem import *
for m in ["gemini-flash-latest", "gemini-3.8-flash"]:
    t = time.time()
    try:
        r = ask_json("Верни JSON-массив из 3 русских слов-существительных для детей: [{\"w\":\"кот\"}]", model=m, tries=1)
        print(m, round(time.time() - t, 1), r, flush=True)
    except Exception as e:
        print(m, "ERR", e, round(time.time() - t, 1), flush=True)
