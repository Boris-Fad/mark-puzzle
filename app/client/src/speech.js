const PRAISE = {
  ru: ['Ура!', 'Здорово!', 'Вот это да!', 'Коробок хлопает!', 'Супер!'],
  en: ['Yay!', 'Great!', 'Wow!', 'Boxy claps!', 'Super!'],
};
const OOPS = {
  ru: ['Ой, почти!', 'Хм, другая картинка.', 'Попробуй ещё.'],
  en: ['Almost!', 'Try a different one.', 'Have another go.'],
};

let picked = null;

function score(voice, prefix) {
  const lang = (voice.lang || '').toLowerCase().replace('_', '-');
  if (!lang.startsWith(prefix)) return 0;
  let value = 10;
  const name = (voice.name || '').toLowerCase();
  if (voice.localService) value += 3;
  if (/premium|enhanced|natural|neural|siri/.test(name)) value += 8;
  if (/compact|novelty/.test(name)) value -= 4;
  if (prefix === 'ru' && /milena|katya/.test(name)) value += 6;
  if (prefix === 'ru' && /yuri|dmitri/.test(name)) value += 2;
  if (prefix === 'en' && /samantha|karen|moira|allison|ava|nicky|aaron/.test(name)) value += 4;
  if (prefix === 'ru' && lang.startsWith('ru-ru')) value += 3;
  if (prefix === 'en' && lang.startsWith('en-us')) value += 3;
  return value;
}

export function bestVoice(lang) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  const prefix = lang === 'en' ? 'en' : 'ru';
  const voices = window.speechSynthesis.getVoices();
  let winner = null;
  let best = 0;
  for (const voice of voices) {
    const value = score(voice, prefix);
    if (value > best) {
      best = value;
      winner = voice;
    }
  }
  return winner;
}

export function voiceLabel(lang) {
  const voice = bestVoice(lang);
  if (!voice) return lang === 'en' ? 'system English voice' : 'системный русский голос';
  return voice.name;
}

export function speak(text, lang) {
  if (!text || typeof window === 'undefined' || !window.speechSynthesis) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang === 'en' ? 'en-US' : 'ru-RU';
  utterance.rate = lang === 'en' ? 0.92 : 0.88;
  utterance.pitch = 1.05;
  const voice = bestVoice(lang);
  if (voice) utterance.voice = voice;
  picked = utterance;
  synth.speak(utterance);
  return true;
}

export function praise(lang) {
  const list = PRAISE[lang] || PRAISE.ru;
  return list[Math.floor(Math.random() * list.length)];
}

export function oops(lang) {
  const list = OOPS[lang] || OOPS.ru;
  return list[Math.floor(Math.random() * list.length)];
}

export function warmupVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener('voiceschanged', () => {
    window.speechSynthesis.getVoices();
  });
}

if (typeof window !== 'undefined') {
  window.setInterval(() => {
    if (window.speechSynthesis?.speaking && picked) {
      window.speechSynthesis.pause();
      window.speechSynthesis.resume();
    }
  }, 9000);
}
