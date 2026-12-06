import { useEffect, useState } from 'react';
import { QUESTION } from './guide.js';

// Multiple choice by words: tap a word to answer, tap the speaker to hear the word read aloud.
export function Choices({ task, speak, onWrong, onDone, disabled }) {
  const [wrong, setWrong] = useState([]);
  const [right, setRight] = useState(false);
  const lang = task.lang === 'en' ? 'en' : 'ru';
  useEffect(() => { setWrong([]); setRight(false); }, [task]);
  function pick(i) {
    if (right || disabled || wrong.includes(i)) return;
    if (i === task.ans) { window.__ansAt = Date.now(); setRight(true); setTimeout(onDone, 250); } else { setWrong((w) => [...w, i]); onWrong(); }
  }
  return (
    <div className="ch-wrap">
    <div className="ch-q">{QUESTION[lang].text}</div>
    <div className="ch-grid">
      {task.opts.map((w, i) => (
        <div key={w} className={`ch-item${wrong.includes(i) ? ' wrong' : ''}${right && i === task.ans ? ' right' : ''}`}>
          <button type="button" className="ch-word" onClick={() => pick(i)}>{task.pics?.[w] && <span className="ch-pic">{task.pics[w]}</span>}<span>{w.toUpperCase()}</span></button>
          <button type="button" className="ch-ear" aria-label="Послушать" onClick={() => speak([{ text: w, lang }])}>🔊</button>
        </div>
      ))}
    </div>
    </div>
  );
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Result reveal: the word assembles letter by letter, the picture of the answer pops up, the kitten says the whole word. Waits ~3.5 s or a tap on «Дальше».
export function Reveal({ task, speak, onNext }) {
  const lang = task.lang === 'en' ? 'en' : 'ru';
  const w = task.answer; const pic = task.pics?.[w];
  useEffect(() => {
    let dead = false; let fired = false;
    const go = () => { if (!fired && !dead) { fired = true; onNext(); } };
    window.__rvGo = go;
    (async () => {
      const t0 = Date.now();
      await Promise.race([speak([{ key: task.reveal?.key, text: task.reveal?.say || `${w}!`, lang }]), sleep(4500)]);
      await sleep(Math.max(0, 3500 - (Date.now() - t0)));
      go();
    })();
    return () => { dead = true; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="rv">
      <div className="rv-tiles">{[...w].map((c, i) => <span key={i} className="rv-t" style={{ animationDelay: `${i * 160}ms` }}>{c.toUpperCase()}</span>)}</div>
      {pic && <div className="rv-pic" style={{ animationDelay: `${w.length * 160 + 200}ms` }}>{pic}</div>}
      <button type="button" className="v2-btn go rb-next" onClick={() => window.__rvGo?.()}>{lang === 'en' ? 'Next ▶' : 'Дальше ▶'}</button>
    </div>
  );
}
