import { useEffect, useMemo, useState } from 'react';
import { Choices, Reveal } from './Choices.jsx';
import { useGuide } from './guide.js';
import { opSentence } from './speech.js';

const UP = (s) => s.toUpperCase();

// frames: for every operation of a part, the tiles before/after.
function partFrames(part) {
  const frames = [{ kind: 'name', tiles: [...part.word].map((c) => ({ c: UP(c), s: 'n' })) }];
  let w = part.word;
  part.ops.forEach((op, oi) => {
    let tiles = [...w].map((c) => ({ c: UP(c), s: 'n' }));
    let next = w;
    if (op.t === 'rm') {
      const i = w.indexOf(op.x);
      tiles = tiles.map((t, k) => (k >= i && k < i + op.x.length ? { ...t, s: 'x' } : t));
      next = w.slice(0, i) + w.slice(i + op.x.length);
    } else if (op.t === 'sub') {
      tiles = tiles.map((t, k) => (w[k] === op.a ? { c: UP(op.b), old: UP(op.a), s: 'sub' } : t));
      next = w.split(op.a).join(op.b);
    } else if (op.t === 'pre') { tiles = [{ c: UP(op.x), s: 'new' }, ...tiles]; next = op.x + w; }
    else if (op.t === 'suf') { tiles = [...tiles, { c: UP(op.x), s: 'new' }]; next = w + op.x; }
    else if (op.t === 'cut') {
      tiles = tiles.map((t, k) => ((op.side === 'start' ? k < op.n : k >= w.length - op.n) ? { ...t, s: 'x' } : t));
      next = op.side === 'start' ? w.slice(op.n) : w.slice(0, -op.n);
    }
    frames.push({ kind: 'op', op, tiles, next });
    w = next;
  });
  frames.push({ kind: 'done', tiles: [...w].map((c) => ({ c: UP(c), s: 'd' })) });
  return frames;
}
function opLabel(op) {
  if (op.t === 'rm') return `−${UP(op.x)}`;
  if (op.t === 'sub') return `${UP(op.a)}=${UP(op.b)}`;
  return '';
}
function buildSteps(parts) {
  const steps = [];
  parts.forEach((p, pi) => {
    const fr = partFrames(p);
    fr.forEach((f, fi) => steps.push({ pi, fi, f, last: fi === fr.length - 1 }));
  });
  steps.push({ join: true });
  return steps;
}
const NARR_OP = { rm: 'rb_rm', sub: 'rb_sub', pre: 'rb_pre', suf: 'rb_suf', cut: 'rb_cut' };
const CAP = { rm: 'Вычёркиваем эти буквы', sub: 'Заменяем букву', pre: 'Добавляем букву в начало', suf: 'Добавляем букву в конец', cut: 'Запятая забирает букву' };

function Tiles({ tiles, small }) {
  return (
    <div className={`rb-tiles${small ? ' small' : ''}`}>
      {tiles.map((t, i) => (
        <span key={i} className={`rb-tile ${t.s}`}>
          {t.old && <i>{t.old}</i>}
          {t.c}
        </span>
      ))}
    </div>
  );
}

export function RebusBook({ task, guided, hintCount, speak, onWrong, onDone, onMood }) {
  const steps = useMemo(() => buildSteps(task.parts), [task]);
  const ans = UP(task.answer);
  const lang = task.lang === 'en' ? 'en' : 'ru';
  const narrate = (idx) => {
    const st = steps[idx]; if (!st) return Promise.resolve();
    if (st.join) return speak([{ text: lang === 'en' ? `Now we read it all together. The word is: ${task.answer}!` : `Теперь читаем всё вместе. Получилось слово: ${task.answer}!`, lang }]);
    const p = task.parts[st.pi];
    if (st.f.kind === 'name') return speak([{ text: lang === 'en' ? (st.pi === 0 ? `Look. This is a ${p.word}.` : `Next, a ${p.word}.`) : (st.pi === 0 ? `Смотри. Это ${p.word}.` : `Дальше: ${p.word}.`), lang }]);
    if (st.f.kind === 'op') return speak([{ text: opSentence(st.f.op, lang), lang: 'ru' }]);
    return Promise.resolve();
  };
  const cur = useGuide({ task, n: steps.length, guided, hintCount, speak, narrate, lang });
  const step = cur >= 0 ? steps[cur] : null;
  const joined = cur >= steps.length - 1;
  const [done, setDone] = useState(false);
  useEffect(() => { setDone(false); }, [task]);

  function partView(p, pi) {
    let tiles = null;
    if (step && !step.join) {
      if (pi < step.pi) tiles = [...applyAll(p)].map((c) => ({ c: UP(c), s: 'd' }));
      else if (pi === step.pi) tiles = step.f.kind === 'op' ? step.f.tiles : step.f.tiles;
    } else if (step && step.join) tiles = [...applyAll(p)].map((c) => ({ c: UP(c), s: 'd' }));
    const pre = p.ops.find((o) => o.t === 'pre'); const suf = p.ops.find((o) => o.t === 'suf');
    const cutS = p.ops.filter((o) => o.t === 'cut' && o.side === 'start').reduce((n, o) => n + o.n, 0);
    const cutE = p.ops.filter((o) => o.t === 'cut' && o.side === 'end').reduce((n, o) => n + o.n, 0);
    const labels = p.ops.filter((o) => o.t === 'rm' || o.t === 'sub').map(opLabel);
    const active = step && !step.join && step.pi === pi && step.f.kind === 'op';
    return (
      <div className={`rb-part${active ? ' active' : ''}`} key={pi}>
        <div className="rb-pic">
          {pre && <span className="rb-side">{UP(pre.x)}+</span>}
          {cutS > 0 && <span className="rb-side">{','.repeat(cutS)}</span>}
          <span className="rb-emoji">{p.pic}</span>
          {cutE > 0 && <span className="rb-side">{','.repeat(cutE)}</span>}
          {suf && <span className="rb-side">+{UP(suf.x)}</span>}
        </div>
        <div className="rb-ops">{labels.map((l, i) => <span key={i}>{l}</span>)}</div>
        {tiles && <Tiles tiles={tiles} small />}
      </div>
    );
  }
  const boxes = [...ans].map((c, i) => (
    <span key={i} className={`rb-box${done ? ' on' : ''}`}>{done ? c : ''}</span>
  ));
  const caption = step && !step.join && step.f.kind === 'op' ? CAP[step.f.op.t] : null;
  return (
    <div className="rb-wrap">
      <div className="rb-L">
      <div className="rb-card">
        {task.parts.map((p, i) => (
          <span key={i} className="rb-partwrap">{i > 0 && <span className="rb-plus">+</span>}{partView(p, i)}</span>
        ))}
      </div>
            {caption && <div className="hinttext">{caption}</div>}
      </div>
      <div className="rb-R">
      {done ? <Reveal task={task} speak={speak} onNext={onDone} /> : <Choices task={task} speak={speak} onWrong={onWrong} onDone={() => setDone(true)} />}
      </div>
    </div>
  );
}
function applyAll(p) {
  let w = p.word;
  for (const op of p.ops) {
    if (op.t === 'rm') { const i = w.indexOf(op.x); w = w.slice(0, i) + w.slice(i + op.x.length); }
    else if (op.t === 'sub') w = w.split(op.a).join(op.b);
    else if (op.t === 'pre') w = op.x + w;
    else if (op.t === 'suf') w += op.x;
    else if (op.t === 'cut') w = op.side === 'start' ? w.slice(op.n) : w.slice(0, -op.n);
  }
  return w;
}
