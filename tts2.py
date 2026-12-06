import os, json, base64, urllib.request, wave, subprocess
K = os.environ["GEMINI_API_KEY"]

def call(model, body, timeout=180):
    url = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent" % model
    req = urllib.request.Request(url, json.dumps(body).encode(), {"x-goog-api-key": K, "Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(req, timeout=timeout))

def tts(text, style, voice, model="gemini-3.8-flash-tts", persona="A warm, kind, playful Russian-speaking friend of a 6-year-old boy named Mark."):
    prompt = "# AUDIO PROFILE\n%s\n\n## DIRECTOR'S NOTES\nStyle: %s\nSpeak ONLY the transcript below, in Russian. Do not read these notes aloud.\n\n## TRANSCRIPT\n%s" % (persona, style, text)
    body = {"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    d = call(model, body)
    p = d["candidates"][0]["content"]["parts"][0]["inlineData"]
    return base64.b64decode(p["data"]), p.get("mimeType", "")

def to_wav(raw, mime, path):
    if "wav" in mime:
        open(path, "wb").write(raw)
    else:
        w = wave.open(path, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(raw); w.close()

def transcribe(path):
    b = base64.b64encode(open(path, "rb").read()).decode()
    d = call("gemini-flash-latest", {"contents": [{"parts": [{"text": "Transcribe this audio exactly in Russian, word for word, nothing else."}, {"inlineData": {"mimeType": "audio/wav", "data": b}}]}]})
    return d["candidates"][0]["content"]["parts"][0]["text"].strip()

def dur(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]).decode())
