import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STRINGS = {
  ru: {
    helloTitle: 'Привет, Марк!',
    helloBody: 'Я Коробок. Нажми большую кнопку, и мы поиграем.',
    helloGo: 'Поехали',
    homeTitle: 'Задачки Марка',
    games: {
      rebus: 'Картинки',
      math: 'Счёт',
      logic: 'Логика',
      jigsaw: 'Пазлы',
    },
    replay: 'Ещё раз',
    hint: 'Подсказка',
    skip: 'Другая',
    home: 'Домой',
    next: 'Дальше',
    more: 'Ещё',
    enough: 'Хватит',
    restTitle: 'Четыре задачки готовы!',
    restBody: 'Можно отдохнуть или сыграть ещё.',
    abandon: 'Эта задачка заскучала. Возьмём другую?',
    levelUp: 'Ого, задачки чуть сложнее!',
    levelDown: 'Сделаем чуточку проще.',
    parent: 'Для мамы и папы',
    stars: 'звёзды',
    sticker: 'Новая наклейка!',
    pinTitle: 'Пин для родителей',
    pinWrong: 'Не тот пин. Это уголок для взрослых.',
    pinOk: 'Открыть',
    back: 'Назад',
    notes: 'Заметки',
    save: 'Сохранить',
    saved: 'Сохранено',
    logout: 'Выйти',
    level: 'Уровень',
    lock: 'Держать уровень',
    enabled: 'Игра включена',
    accuracy: 'Точность',
    time: 'Среднее время',
    chosen: 'Выбирает сам',
    abandonRate: 'Бросает',
    solved: 'Решено',
    tries: 'Попытки',
    trend: 'По дням',
    recent: 'Последние попытки',
    all: 'Все',
    generate: 'Черновик новых задачек',
    noKey: 'Ключ OpenAI на сервере не задан. Игра и так полная.',
    dashTitle: 'Как играет Марк',
  },
  en: {
    helloTitle: 'Hi, Mark!',
    helloBody: 'I am Boxy. Tap the big button and we will play.',
    helloGo: 'Let’s go',
    homeTitle: 'Mark’s puzzles',
    games: {
      rebus: 'Pictures',
      math: 'Numbers',
      logic: 'Logic',
      jigsaw: 'Puzzles',
    },
    replay: 'Again',
    hint: 'Hint',
    skip: 'Another',
    home: 'Home',
    next: 'Next',
    more: 'More',
    enough: 'Enough',
    restTitle: 'Four puzzles done!',
    restBody: 'Rest a bit, or play some more.',
    abandon: 'This puzzle got sleepy. Want another?',
    levelUp: 'Ooh, a little harder!',
    levelDown: 'Let’s make it a bit easier.',
    parent: 'For mom and dad',
    stars: 'stars',
    sticker: 'A new sticker!',
    pinTitle: 'Parent PIN',
    pinWrong: 'That PIN is not it. This corner is for grown-ups.',
    pinOk: 'Open',
    back: 'Back',
    notes: 'Notes',
    save: 'Save',
    saved: 'Saved',
    logout: 'Log out',
    level: 'Level',
    lock: 'Hold this level',
    enabled: 'Game on',
    accuracy: 'Accuracy',
    time: 'Average time',
    chosen: 'Chooses this',
    abandonRate: 'Gives up',
    solved: 'Solved',
    tries: 'Tries',
    trend: 'By day',
    recent: 'Recent tries',
    all: 'All',
    generate: 'Draft new puzzles',
    noKey: 'No OpenAI key on the server. The built-in games are complete.',
    dashTitle: 'How Mark is playing',
  },
};

const LangContext = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('boxy-lang') || 'ru');
  useEffect(() => {
    localStorage.setItem('boxy-lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);
  const value = useMemo(() => ({
    lang,
    setLang,
    t: STRINGS[lang] || STRINGS.ru,
  }), [lang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}
