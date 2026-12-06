const RU = [
  'ноль', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять', 'десять',
  'одиннадцать', 'двенадцать', 'тринадцать', 'четырнадцать', 'пятнадцать', 'шестнадцать',
  'семнадцать', 'восемнадцать', 'девятнадцать', 'двадцать',
];
const EN = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen',
  'nineteen', 'twenty',
];

export function numberWord(n, lang) {
  const list = lang === 'en' ? EN : RU;
  if (Number.isInteger(n) && n >= 0 && n < list.length) return list[n];
  return String(n);
}

export function revealText(puzzle, lang) {
  if (puzzle.reveal && typeof puzzle.reveal === 'object') {
    return puzzle.reveal[lang] || puzzle.reveal.ru;
  }
  if (typeof puzzle.answer === 'number') {
    const word = numberWord(puzzle.answer, lang);
    return lang === 'en' ? `The answer is ${word}.` : `Ответ: ${word}.`;
  }
  if (puzzle.answer === 'left') return lang === 'en' ? 'Tap the left side.' : 'Нажми левую сторону.';
  if (puzzle.answer === 'right') return lang === 'en' ? 'Tap the right side.' : 'Нажми правую сторону.';
  if (puzzle.answer === 'same') return lang === 'en' ? 'They are the same. Tap the equals sign.' : 'Поровну. Нажми знак равно.';
  return lang === 'en' ? 'Listen again and look carefully.' : 'Послушай ещё раз и посмотри внимательно.';
}
