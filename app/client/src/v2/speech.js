// Everything the voice reads must be whole natural sentences; letters are said by their names, never as raw letter strings.
const RU = { а: 'а', б: 'бэ', в: 'вэ', г: 'гэ', д: 'дэ', е: 'е', ё: 'ё', ж: 'жэ', з: 'зэ', и: 'и', й: 'и краткое', к: 'ка', л: 'эль', м: 'эм', н: 'эн', о: 'о', п: 'пэ', р: 'эр', с: 'эс', т: 'тэ', у: 'у', ф: 'эф', х: 'ха', ц: 'цэ', ч: 'че', ш: 'ша', щ: 'ща', ъ: 'твёрдый знак', ы: 'ы', ь: 'мягкий знак', э: 'э', ю: 'ю', я: 'я' };
const EN = { a: 'ay', b: 'bee', c: 'see', d: 'dee', e: 'ee', f: 'eff', g: 'gee', h: 'aitch', i: 'eye', j: 'jay', k: 'kay', l: 'ell', m: 'em', n: 'en', o: 'oh', p: 'pee', q: 'cue', r: 'ar', s: 'ess', t: 'tee', u: 'you', v: 'vee', w: 'double you', x: 'ex', y: 'why', z: 'zee' };
const name = (c) => RU[String(c).toLowerCase()] || EN[String(c).toLowerCase()] || String(c);
const letters = (x) => [...String(x)].map(name).join(', ');
const kind = (x) => (String(x).length === 1 ? `букву ${name(x)}` : `буквы ${letters(x)}`);
export function opSentence(op, lang) {
  if (op.t === 'rm') return `Вычёркиваем ${kind(op.x)}.`;
  if (op.t === 'sub') return `Заменяем букву ${name(op.a)} на букву ${name(op.b)}.`;
  if (op.t === 'pre') return `Добавляем в начало ${kind(op.x)}.`;
  if (op.t === 'suf') return `Добавляем в конец ${kind(op.x)}.`;
  if (op.t === 'cut') return op.side === 'start' ? (op.n === 1 ? 'Запятая забирает первую букву.' : 'Запятые забирают первые буквы.') : (op.n === 1 ? 'Запятая забирает последнюю букву.' : 'Запятые забирают последние буквы.');
  return '';
}
