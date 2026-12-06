import { useEffect, useRef, useState } from 'react';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const QUESTION = {
  ru: { key: 'narr/rb_choose', text: 'Какое слово спрятано? Выбери ответ.', lang: 'ru' },
  en: { key: 'narr/rb_choose_en', text: 'Which word is hiding? Choose the answer.', lang: 'en' },
};
// Walks through the explanation steps on its own (guided) or one step per lightbulb tap (hint mode). Never needs input; the answer buttons are always usable.
export function useGuide({ task, n, guided, hintCount, speak, narrate, lang }) {
  const [auto, setAuto] = useState(-1);
  const narrateRef = useRef(narrate); narrateRef.current = narrate;
  useEffect(() => {
    let dead = false; setAuto(-1);
    (async () => {
      await sleep(250);
      if (dead) return;
      await Promise.race([speak([QUESTION[lang]]), sleep(6000)]);
      if (!guided) return;
      for (let i = 0; i < n && !dead; i += 1) {
        setAuto(i);
        await Promise.all([Promise.race([narrateRef.current(i), sleep(9000)]), sleep(1700)]);
        await sleep(500);
      }
    })();
    return () => { dead = true; };
  }, [task]); // eslint-disable-line react-hooks/exhaustive-deps
  const cur = guided ? auto : Math.min(hintCount, n) - 1;
  useEffect(() => { if (!guided && cur >= 0) narrateRef.current(cur); }, [cur]); // eslint-disable-line react-hooks/exhaustive-deps
  return cur;
}
