import { useEffect, useId, useState } from 'react';
import { Choices, Reveal } from './Choices.jsx';
import { useGuide } from './guide.js';

const UP = (s) => String(s).toUpperCase();

function Scene({ task }) {
  const { tpl, lay } = task; const uid = useId().replace(/:/g, '');
  const big = (t, cls = '') => <span className={`ps-big ${cls}`}>{t}</span>;
  switch (tpl) {
    case 'in': return <div className="ps-box ps-in">{big(lay.x)}<span className="ps-small mid">{lay.y}</span></div>;
    case 'po': return <div className="ps-box ps-in">{big(lay.x)}<span className="ps-small diag">{lay.y}</span></div>;
    case 'na': return <div className="ps-col"><span className="ps-small top">{lay.y}</span>{big(lay.x)}</div>;
    case 'pod': return <div className="ps-col">{big(lay.x)}<span className="ps-small">{lay.y}</span></div>;
    case 'za': return <div className="ps-za">{big(lay.y, 'back')}{big(lay.x, 'front')}</div>;
    case 'u': return <div className="ps-u">{big(lay.x, 'lean')}{big(lay.y)}</div>;
    case 'iz': return (
      <svg className="ps-iz" viewBox="0 0 130 150" role="img" aria-label={lay.y}>
        <defs><pattern id={`p${uid}`} patternUnits="userSpaceOnUse" width="15" height="15"><text x="7.5" y="12" textAnchor="middle" fontSize="13" fontWeight="800" fill="#4a3329" fontFamily="Nunito, sans-serif">{lay.x}</text></pattern></defs>
        <text x="65" y="128" textAnchor="middle" fontSize="150" fontWeight="900" fill={`url(#p${uid})`} stroke="#d9c7bd" strokeWidth="1.5" fontFamily="Nunito, sans-serif">{lay.y}</text>
      </svg>
    );
    case 'digit': return <div className="ps-row">{lay.tokens.map((t, i) => <span key={i} className={`ps-tok${t.d ? ' dig' : ''}`}>{t.d || t.c}</span>)}</div>;
    case 'flip': return <div className="ps-flip">{lay.pic}</div>;
    case 'line': return (
      <div className="ps-line">
        {lay.dir === 'over' && <span className="ps-pic">{lay.pic}</span>}
        <span className="ps-bar" />
        {lay.dir === 'under' && <span className="ps-pic">{lay.pic}</span>}
      </div>
    );
    default: return null;
  }
}

function Tiles({ tiles, prepIdx, join }) {
  return (
    <div className="rb-tiles pos">
      {tiles.map((t, i) => {
        const dig = typeof t === 'object';
        const txt = dig ? t.c : t;
        return (
          <span key={i} className={`rb-tile ${join ? 'd' : 'new'}${!join && i === prepIdx ? ' prep' : ''}${dig ? ' digit' : ''}`}>
            {dig && <i className="ps-dg">{t.d}</i>}
            {UP(txt)}
          </span>
        );
      })}
    </div>
  );
}

export function PosRebus({ task, guided, hintCount, speak, onWrong, onDone, onMood }) {
  const steps = task.steps;
  const lang = task.lang === 'en' ? 'en' : 'ru';
  const ans = UP(task.answer);
  const narrate = (idx) => (steps[idx] ? speak([{ key: steps[idx].key, text: steps[idx].say, lang }]) : Promise.resolve());
  const cur = useGuide({ task, n: steps.length, guided, hintCount, speak, narrate, lang });
  const step = cur >= 0 ? steps[cur] : null;
  const joined = cur >= steps.length - 1;
  const [done, setDone] = useState(false);
  useEffect(() => { setDone(false); }, [task]);
  const boxes = [...ans].map((c, i) => (
    <span key={i} className={`rb-box${done ? ' on' : ''}`}>{done ? c : ''}</span>
  ));
  const prepIdx = task.tpl === 'u' ? 1 : task.tpl === 'digit' || task.tpl === 'flip' ? -1 : 0;
  return (
    <div className="rb-wrap">
      <div className="rb-L">
      <div className="rb-card ps-card"><Scene task={task} /></div>
      {step && <Tiles tiles={step.tiles} prepIdx={prepIdx} join={!!step.join} />}
      {step && <div className="hinttext">{step.say}</div>}
      </div>
      <div className="rb-R">
            {done ? <Reveal task={task} speak={speak} onNext={onDone} /> : <Choices task={task} speak={speak} onWrong={onWrong} onDone={() => setDone(true)} />}
      </div>
    </div>
  );
}
