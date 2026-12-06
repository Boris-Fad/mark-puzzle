# Rules for anything a TTS voice reads: only whole natural sentences; letters by name; short syllables as «слог»; never raw letter strings.
RU = {"а": "а", "б": "бэ", "в": "вэ", "г": "гэ", "д": "дэ", "е": "е", "ё": "ё", "ж": "жэ", "з": "зэ", "и": "и", "й": "и краткое", "к": "ка", "л": "эль", "м": "эм", "н": "эн", "о": "о", "п": "пэ", "р": "эр", "с": "эс", "т": "тэ", "у": "у", "ф": "эф", "х": "ха", "ц": "цэ", "ч": "че", "ш": "ша", "щ": "ща", "ъ": "твёрдый знак", "ы": "ы", "ь": "мягкий знак", "э": "э", "ю": "ю", "я": "я"}
VOW = set("аеёиоуыэюя")
def letter(c): return "буква " + RU[c.lower()]
def frag(s):
    """How to say a fragment of letters: one letter -> 'буква эм'; consonant+vowel / vowel+consonant pair -> 'слог ка'; otherwise letter by letter."""
    s = s.lower()
    if len(s) == 1: return letter(s)
    if len(s) == 2 and (s[0] not in VOW) != (s[1] not in VOW) and s[0] not in "ъь" and s[1] not in "ъь": return "слог " + s
    return "буквы " + ", ".join(RU[c] for c in s)
