import os, sys, json, base64, urllib.request, urllib.error, wave, time
K=os.environ["GEMINI_API_KEY"]
def tts(text, voice="Sulafat", model="gemini-3.8-flash-tts", style="Скажи тепло, весело и выразительно, как добрый друг шестилетнему мальчику: "):
    body={"contents":[{"parts":[{"text":style+text}]}],
          "generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":voice}}}}}
    req=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",json.dumps(body).encode(),{"x-goog-api-key":K,"Content-Type":"application/json"})
    d=json.load(urllib.request.urlopen(req,timeout=120))
    part=d["candidates"][0]["content"]["parts"][0]["inlineData"]
    return base64.b64decode(part["data"]), part.get("mimeType"), d.get("usageMetadata")
def save_wav(pcm,path,rate=24000):
    with wave.open(path,"wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(pcm)
if __name__=="__main__":
    for model in ["gemini-3.8-flash-tts","gemini-2.5-flash-preview-tts"]:
        try:
            t=time.time(); pcm,mt,u=tts("Ура! Молодец, Марк! Ты справился!",model=model)
            save_wav(pcm,f"tts-test/{model}.wav"); print(model,"OK",mt,len(pcm),round(time.time()-t,1),"s",u)
        except urllib.error.HTTPError as e:
            print(model,"HTTP",e.code,e.read().decode()[:300])
        except Exception as e:
            print(model,"ERR",type(e).__name__,e)
