import sys, base64, subprocess
from tts2 import call
def tr(path, model="gemini-3.8-flash"):
    b = base64.b64encode(open(path, "rb").read()).decode()
    d = call(model, {"contents": [{"parts": [{"text": "Дословно транскрибируй это аудио на русском, только текст."}, {"inlineData": {"mimeType": "audio/mpeg", "data": b}}]}]})
    return d["candidates"][0]["content"]["parts"][0]["text"].strip()
if __name__ == "__main__":
    for p in sys.argv[1:]:
        try: print(p, "|", tr(p), flush=True)
        except Exception as e: print(p, "ERR", repr(e)[:100], flush=True)
