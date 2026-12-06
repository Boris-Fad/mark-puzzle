from tts2 import *
txt = "Ура! Молодец, Марк! Ты справился!"
for v in ["Sulafat", "Puck", "Leda", "Zephyr", "Achird", "Laomedeia"]:
    try:
        raw, m = tts(txt, "excited, bubbly, delighted praise with big smiles in the voice", v)
        p = "tts-test/%s.wav" % v
        to_wav(raw, m, p)
        print(v, m, round(dur(p), 1), "s |", transcribe(p), flush=True)
    except Exception as e:
        print(v, "ERR", repr(e)[:200], flush=True)
