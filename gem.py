import os, json, time, urllib.request, urllib.error, re
K = os.environ["GEMINI_API_KEY"]
LOG = "/workspace/mark-v2/gen/usage.log"

def log(kind, model, note=""):
    open(LOG, "a").write("%s | %s | %s | %s\n" % (time.strftime("%Y-%m-%d %H:%M"), kind, model, note))

TEXT_MODELS = ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-flash-latest", "gemini-2.5-flash", "gemini-3.1-flash-lite", "gemini-3.1-pro-preview"]
DEAD = {}

def ask_json(prompt, model=None, tries=12):
    body = {"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"responseMimeType": "application/json", "temperature": 0.9}}
    last = None
    for i in range(tries):
        live = [m for m in TEXT_MODELS if DEAD.get(m, 0) < time.time()]
        if not live: time.sleep(60); continue
        model = live[i % len(live)] if model is None or DEAD.get(model, 0) > time.time() else model
        url = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent" % model
        try:
            req = urllib.request.Request(url, json.dumps(body).encode(), {"x-goog-api-key": K, "Content-Type": "application/json"})
            d = json.load(urllib.request.urlopen(req, timeout=240))
            txt = "".join(p.get("text", "") for p in d["candidates"][0]["content"]["parts"])
            log("text", model, prompt[:50].replace("\n", " "))
            return json.loads(txt)
        except urllib.error.HTTPError as e:
            last = "HTTP %s %s" % (e.code, e.read().decode()[:200])
            if e.code == 429: DEAD[model] = time.time() + 3600; model = None
            if e.code in (404, 400) and model: DEAD[model] = time.time() + 86400; model = None
        except Exception as e:
            last = repr(e)[:200]
        time.sleep(4 + 6 * i)
    raise RuntimeError(last)
