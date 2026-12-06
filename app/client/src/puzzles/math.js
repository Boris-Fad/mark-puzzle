const say = {
  apple: { ru: 'яблок', en: 'apples' },
  cookie: { ru: 'печенек', en: 'cookies' },
  star: { ru: 'звёзд', en: 'stars' },
  cat: { ru: 'котов', en: 'cats' },
  ball: { ru: 'мячей', en: 'balls' },
  fish: { ru: 'рыбок', en: 'fish' },
  bee: { ru: 'пчёл', en: 'bees' },
  heart: { ru: 'сердечек', en: 'hearts' },
  moon: { ru: 'лун', en: 'moons' },
  balloon: { ru: 'шариков', en: 'balloons' },
  frog: { ru: 'лягушек', en: 'frogs' },
  duck: { ru: 'уток', en: 'ducks' },
  flower: { ru: 'цветов', en: 'flowers' },
  car: { ru: 'машин', en: 'cars' },
  hat: { ru: 'шляп', en: 'hats' },
  book: { ru: 'книг', en: 'books' },
  bird: { ru: 'птиц', en: 'birds' },
  cheese: { ru: 'сырков', en: 'cheeses' },
};

function count(n, level, picture, howMany, choices) {
  const name = say[picture];
  return {
    id: `math-count-${n}`,
    level,
    kind: 'count',
    picture,
    count: howMany,
    choices,
    answer: howMany,
    speak: {
      ru: `Сколько ${name.ru}? Посчитай и нажми число.`,
      en: `How many ${name.en}? Count, then tap the number.`,
    },
    hint: { ru: 'Веди пальцем по каждому и считай вслух.', en: 'Point at each one and count out loud.' },
  };
}

function more(n, level, picture, left, right) {
  const name = say[picture];
  const answer = left === right ? 'same' : left > right ? 'left' : 'right';
  return {
    id: `math-more-${n}`,
    level,
    kind: 'more',
    picture,
    left,
    right,
    answer,
    allowSame: left === right,
    speak: {
      ru: left === right
        ? `Где ${name.ru} больше? Если поровну, нажми знак равно.`
        : `Где ${name.ru} больше? Нажми ту сторону.`,
      en: left === right
        ? `Which side has more ${name.en}? If they match, tap the equals sign.`
        : `Which side has more ${name.en}? Tap that side.`,
    },
    hint: { ru: 'Посчитай слева, потом справа.', en: 'Count the left side, then the right side.' },
  };
}

function add(n, level, picture, a, b, choices) {
  const name = say[picture];
  return {
    id: `math-add-${n}`,
    level,
    kind: 'add',
    picture,
    left: a,
    right: b,
    choices,
    answer: a + b,
    speak: {
      ru: `Сначала ${a}, потом ещё ${b}. Сколько ${name.ru} вместе?`,
      en: `First ${a}, then ${b} more. How many ${name.en} together?`,
    },
    hint: { ru: 'Посчитай все картинки подряд.', en: 'Count every picture, straight through.' },
  };
}

function sub(n, level, picture, total, remove, choices) {
  const name = say[picture];
  return {
    id: `math-sub-${n}`,
    level,
    kind: 'sub',
    picture,
    total,
    remove,
    choices,
    answer: total - remove,
    speak: {
      ru: `Было ${total}. Коробок съел ${remove}. Сколько ${name.ru} осталось?`,
      en: `There were ${total}. Boxy ate ${remove}. How many ${name.en} are left?`,
    },
    hint: { ru: 'Считай только те, которые не надкусаны.', en: 'Count only the ones without a bite.' },
  };
}

function pattern(n, level, sequence, choices, answer, ruSpeak, enSpeak, ruHint, enHint) {
  return {
    id: `math-pattern-${n}`,
    level,
    kind: 'pattern',
    sequence,
    choices,
    answer,
    speak: { ru: ruSpeak, en: enSpeak },
    hint: { ru: ruHint, en: enHint },
  };
}

function balance(n, level, picture, left, right, choices) {
  return {
    id: `math-balance-${n}`,
    level,
    kind: 'balance',
    picture,
    left,
    right,
    choices,
    answer: left - right,
    speak: {
      ru: `Слева ${left}, справа ${right}. Сколько добавить справа, чтобы стало поровну?`,
      en: `${left} on the left, ${right} on the right. How many should we add on the right to make them equal?`,
    },
    hint: { ru: 'Посчитай, на сколько слева больше.', en: 'How many more are on the left?' },
  };
}

function heavier(n, level, picture, left, right) {
  const answer = left === right ? 'same' : left > right ? 'left' : 'right';
  return {
    id: `math-heavy-${n}`,
    level,
    kind: 'heavier',
    picture,
    left,
    right,
    answer,
    allowSame: true,
    speak: {
      ru: 'Какая чаша тяжелее? Если поровну, нажми равно.',
      en: 'Which side of the scale is heavier? If they match, tap equals.',
    },
    hint: { ru: 'Где больше предметов, там тяжелее.', en: 'The side with more things is heavier.' },
  };
}

function countSome(n, level, items, target, choices, answer) {
  const name = say[target];
  return {
    id: `math-some-${n}`,
    level,
    kind: 'count-some',
    items,
    target,
    choices,
    answer,
    speak: {
      ru: `Сколько ${name.ru}? Остальные не считай.`,
      en: `How many ${name.en}? Do not count the others.`,
    },
    hint: { ru: 'Смотри только на нужную картинку.', en: 'Look only at the picture I named.' },
  };
}

function story(n, level, picture, visual, choices, answer, ruSpeak, enSpeak, ruHint, enHint) {
  return {
    id: `math-story-${n}`,
    level,
    kind: 'story',
    picture,
    visual,
    choices,
    answer,
    speak: { ru: ruSpeak, en: enSpeak },
    hint: { ru: ruHint, en: enHint },
  };
}

export const mathPuzzles = [
  count(1, 1, 'apple', 1, [1, 2, 3]),
  count(2, 1, 'cookie', 2, [1, 2, 3]),
  count(3, 1, 'star', 3, [2, 3, 4]),
  count(4, 1, 'cat', 4, [3, 4, 5]),
  count(5, 1, 'ball', 5, [3, 4, 5, 6]),
  count(6, 2, 'fish', 6, [5, 6, 7, 8]),
  count(7, 2, 'bee', 7, [6, 7, 8, 9]),
  count(8, 2, 'heart', 8, [6, 7, 8, 9]),
  count(9, 2, 'balloon', 9, [7, 8, 9, 10]),
  count(10, 3, 'frog', 10, [8, 9, 10, 11]),

  more(1, 1, 'cookie', 1, 4),
  more(2, 1, 'star', 2, 5),
  more(3, 1, 'apple', 4, 1),
  more(4, 2, 'ball', 3, 6),
  more(5, 2, 'fish', 7, 4),
  more(6, 2, 'cat', 5, 8),
  more(7, 3, 'moon', 6, 6),

  add(1, 1, 'ball', 1, 1, [1, 2, 3]),
  add(2, 1, 'apple', 2, 1, [2, 3, 4]),
  add(3, 1, 'cookie', 1, 2, [2, 3, 4]),
  add(4, 1, 'star', 3, 1, [3, 4, 5]),
  add(5, 2, 'fish', 2, 2, [3, 4, 5]),
  add(6, 2, 'heart', 3, 2, [4, 5, 6]),
  add(7, 2, 'balloon', 4, 2, [5, 6, 7]),
  add(8, 3, 'flower', 4, 3, [6, 7, 8]),
  add(9, 3, 'duck', 5, 3, [7, 8, 9]),
  add(10, 3, 'bird', 6, 4, [8, 9, 10, 11]),
  add(11, 4, 'car', 7, 5, [10, 11, 12, 13]),
  add(12, 4, 'hat', 8, 6, [12, 13, 14, 15]),

  sub(1, 2, 'cookie', 3, 1, [1, 2, 3]),
  sub(2, 2, 'apple', 4, 2, [1, 2, 3]),
  sub(3, 2, 'star', 5, 1, [3, 4, 5]),
  sub(4, 3, 'ball', 6, 2, [3, 4, 5]),
  sub(5, 3, 'fish', 8, 3, [4, 5, 6]),
  sub(6, 3, 'bee', 9, 4, [4, 5, 6]),
  sub(7, 4, 'heart', 12, 3, [8, 9, 10]),
  sub(8, 4, 'balloon', 11, 5, [5, 6, 7]),
  sub(9, 4, 'frog', 15, 5, [8, 10, 12]),

  pattern(1, 1, [1, 2, 3, 4], [3, 4, 5, 6], 5,
    'Какое число дальше? Один, два, три, четыре…',
    'What number comes next? One, two, three, four…',
    'Каждый раз на один больше.',
    'It grows by one each time.'),
  pattern(2, 1, [2, 2, 2, 2], [1, 2, 3, 4], 2,
    'Какое число дальше? Тут одна и та же двойка. Хитро!',
    'What comes next? It is the same number again. Tricky!',
    'Все двойки. Дальше тоже два.',
    'They are all twos. The next one is two.'),
  pattern(3, 1, [5, 4, 3, 2], [1, 2, 3, 4], 1,
    'Числа идут назад. Пять, четыре, три, два… Что дальше?',
    'The numbers go backward. Five, four, three, two… What is next?',
    'Каждый раз на один меньше.',
    'It shrinks by one each time.'),
  pattern(4, 2, [2, 4, 6, 8], [8, 9, 10, 12], 10,
    'Какое число дальше? Два, четыре, шесть, восемь…',
    'What comes next? Two, four, six, eight…',
    'Это чётные числа. Шаг два.',
    'Even numbers. They jump by two.'),
  pattern(5, 2, [10, 9, 8, 7], [4, 5, 6, 7], 6,
    'Считаем назад от десяти. Десять, девять, восемь, семь…',
    'Counting down from ten. Ten, nine, eight, seven…',
    'Каждый раз минус один.',
    'Minus one each time.'),
  pattern(6, 2, [1, 3, 5, 7], [8, 9, 10, 11], 9,
    'Нечётные числа: один, три, пять, семь… Что дальше?',
    'Odd numbers: one, three, five, seven… What is next?',
    'Каждый раз плюс два.',
    'Plus two each time.'),
  pattern(7, 3, [5, 10, 15, 20], [22, 25, 30, 35], 25,
    'Пять, десять, пятнадцать, двадцать… Какое число дальше?',
    'Five, ten, fifteen, twenty… What comes next?',
    'Каждый раз плюс пять.',
    'Plus five each time.'),
  pattern(8, 3, [1, 2, 4, 7], [8, 10, 11, 14], 11,
    'Смотри, на сколько растёт: плюс один, плюс два, плюс три. Что дальше?',
    'See how it grows: plus one, plus two, plus three. What is next?',
    'Дальше плюс четыре. Семь плюс четыре.',
    'Next is plus four. Seven plus four.'),
  pattern(9, 3, [3, 6, 9, 12], [13, 14, 15, 18], 15,
    'Три, шесть, девять, двенадцать… Что дальше?',
    'Three, six, nine, twelve… What is next?',
    'Считаем по три.',
    'Count by threes.'),
  pattern(10, 4, [2, 3, 5, 8], [10, 11, 12, 13], 12,
    'Плюс один, плюс два, плюс три. Два, три, пять, восемь… Что дальше?',
    'Plus one, plus two, plus three. Two, three, five, eight… What is next?',
    'Дальше плюс четыре.',
    'Next, add four.'),
  pattern(11, 4, [11, 9, 7, 5], [1, 2, 3, 4], 3,
    'Одиннадцать, девять, семь, пять… Числа прыгают назад. Что дальше?',
    'Eleven, nine, seven, five… The numbers jump backward. What is next?',
    'Каждый раз минус два.',
    'Minus two each time.'),
  pattern(12, 4, [4, 4, 3, 3, 2], [1, 2, 3, 4], 2,
    'Четыре, четыре, три, три, два… Какое число повторится?',
    'Four, four, three, three, two… Which number repeats?',
    'Числа идут парами. После двух будет ещё два.',
    'They come in pairs. After two comes another two.'),

  balance(1, 2, 'apple', 3, 1, [1, 2, 3]),
  balance(2, 2, 'ball', 4, 2, [1, 2, 3]),
  balance(3, 3, 'cookie', 6, 2, [3, 4, 5]),
  balance(4, 3, 'star', 7, 3, [3, 4, 5]),
  balance(5, 4, 'fish', 8, 5, [2, 3, 4]),
  balance(6, 4, 'heart', 9, 4, [4, 5, 6]),

  heavier(1, 1, 'apple', 1, 4),
  heavier(2, 1, 'cookie', 5, 2),
  heavier(3, 2, 'ball', 3, 3),
  heavier(4, 3, 'star', 6, 4),

  countSome(1, 3, ['cat', 'cat', 'ball', 'cat', 'ball'], 'cat', [2, 3, 4, 5], 3),
  countSome(2, 3, ['star', 'moon', 'star', 'moon', 'star', 'star'], 'star', [3, 4, 5, 6], 4),
  countSome(3, 3, ['apple', 'cookie', 'apple', 'cookie', 'cookie'], 'apple', [1, 2, 3, 4], 2),
  countSome(4, 4, ['bee', 'flower', 'bee', 'butterfly', 'bee', 'flower', 'bee'], 'bee', [2, 3, 4, 5], 4),
  countSome(5, 4, ['fish', 'whale', 'fish', 'fish', 'boat', 'fish', 'star'], 'fish', [3, 4, 5, 6], 4),

  story(1, 1, 'cookie', [{ picture: 'cookie', count: 2 }, { picture: 'cookie', count: 1 }], [2, 3, 4], 3,
    'У Марка два печенья. Папа Боря дал ещё одно. Сколько печенек стало?',
    'Mark has two cookies. Dad Boris gives him one more. How many cookies now?',
    'Два и ещё один.',
    'Two and one more.'),
  story(2, 1, 'apple', [{ picture: 'apple', count: 4 }], [2, 3, 4], 3,
    'На столе четыре яблока. Коробок уронил одно, и оно укатилось. Сколько осталось?',
    'Four apples are on the table. Boxy bumps one and it rolls away. How many are left?',
    'Было четыре, одно уехало.',
    'There were four, and one left.'),
  story(3, 2, 'star', [{ picture: 'star', count: 3 }, { picture: 'star', count: 2 }], [4, 5, 6], 5,
    'Птичка Пип нашла три звёздочки, а потом ещё две. Сколько звёздочек?',
    'Pip the bird finds three stars, then two more. How many stars?',
    'Три плюс два.',
    'Three plus two.'),
  story(4, 2, 'frog', [{ picture: 'frog', count: 4 }], [2, 3, 4], 3,
    'В луже сидели четыре лягушки. Одна упрыгала. Сколько осталось?',
    'Four frogs sit in a puddle. One hops away. How many are left?',
    'Четыре минус одна.',
    'Four minus one.'),
  story(5, 3, 'syrnik', [{ picture: 'syrnik', count: 2 }, { picture: 'syrnik', count: 2 }], [3, 4, 5], 4,
    'Шутка: на луне Коробок увидел два сырника, а потом ещё два. Сколько сырников на луне?',
    'Joke: on the moon, Boxy sees two syrniki, then two more. How many syrniki are on the moon?',
    'Два плюс два, даже на луне.',
    'Two plus two, even on the moon.'),
  story(6, 3, 'balloon', [{ picture: 'balloon', count: 6 }], [3, 4, 5], 4,
    'У Коробка шесть шариков. Два улетели. Сколько осталось в лапках?',
    'Boxy has six balloons. Two float away. How many are still in his paws?',
    'Шесть минус два.',
    'Six minus two.'),
  story(7, 4, 'fish', [{ picture: 'fish', count: 4 }, { picture: 'fish', count: 3 }], [6, 7, 8], 7,
    'В аквариуме четыре рыбки. Марк подселил ещё трёх. Сколько рыбок плавает?',
    'Four fish live in the tank. Mark adds three more. How many fish are swimming?',
    'Четыре плюс три.',
    'Four plus three.'),
  story(8, 4, 'book', [{ picture: 'book', count: 9 }], [5, 6, 7], 6,
    'На полке девять книг. Коробок утащил три, чтобы построить башню. Сколько книг осталось на полке?',
    'Nine books are on the shelf. Boxy borrows three to build a tower. How many books stay on the shelf?',
    'Девять минус три.',
    'Nine minus three.'),
];
