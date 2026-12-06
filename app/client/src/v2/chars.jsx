import { useId } from 'react';

export const CHARS = [
  { id: 'kitten', name: 'Пушинка', blurb: 'Мягкая плюшевая котёнка' },
  { id: 'bim', name: 'Бим', blurb: 'Пушистый шалун' },
  { id: 'kaya', name: 'Кайя', blurb: 'Смелая девочка с острова' },
  { id: 'bip', name: 'Бип', blurb: 'Добрый робот' },
  { id: 'tasya', name: 'Тася', blurb: 'Лисичка-учительница' },
];

// Fluffy outline: many little circles around a centre.
function Fluff({ cx, cy, r, n, size, fill, rot = 0 }) {
  const dots = [];
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2 + rot;
    dots.push(<circle key={i} cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r={size} fill={fill} />);
  }
  return <g>{dots}</g>;
}

// Shared face. mood: idle | happy | think | cheer | party
function Face({ mood, ink = '#4a3329', cheek = '#ff9db1', mouthY = 132, eyeY = 98, eyeDx = 30, cx = 100, eyeR = 11 }) {
  const happy = mood === 'happy' || mood === 'party';
  const eyes = [-1, 1].map((s) => {
    const x = cx + s * eyeDx;
    if (happy) return <path key={s} d={`M ${x - 11} ${eyeY + 3} Q ${x} ${eyeY - 14} ${x + 11} ${eyeY + 3}`} stroke={ink} strokeWidth="5" fill="none" strokeLinecap="round" />;
    if (mood === 'think') {
      return (
        <g key={s}>
          <ellipse cx={x} cy={eyeY} rx={eyeR} ry={eyeR + 1} fill={ink} />
          <circle cx={x + 3} cy={eyeY - 5} r="4" fill="#fff" />
          <path d={`M ${x - 13} ${eyeY - 17 - s * 0} L ${x + 13} ${eyeY - 17 + s * 7 * -1 + 7}`} stroke={ink} strokeWidth="4" strokeLinecap="round" fill="none" opacity="0" />
        </g>
      );
    }
    return (
      <g key={s} className="blink">
        <ellipse cx={x} cy={eyeY} rx={eyeR} ry={eyeR + 3} fill={ink} />
        <circle cx={x + 3.5} cy={eyeY - 5} r="4.2" fill="#fff" />
        <circle cx={x - 3.5} cy={eyeY + 5} r="2" fill="#fff" opacity=".8" />
      </g>
    );
  });
  const brows = mood === 'think'
    ? (<g stroke={ink} strokeWidth="4.5" strokeLinecap="round" fill="none">
        <path d={`M ${cx - eyeDx - 12} ${eyeY - 16} L ${cx - eyeDx + 10} ${eyeY - 23}`} />
        <path d={`M ${cx + eyeDx - 10} ${eyeY - 22} L ${cx + eyeDx + 12} ${eyeY - 17}`} />
      </g>)
    : mood === 'cheer'
      ? (<g stroke={ink} strokeWidth="4" strokeLinecap="round" fill="none" opacity=".75">
          <path d={`M ${cx - eyeDx - 12} ${eyeY - 19} Q ${cx - eyeDx} ${eyeY - 26} ${cx - eyeDx + 12} ${eyeY - 20}`} />
          <path d={`M ${cx + eyeDx - 12} ${eyeY - 20} Q ${cx + eyeDx} ${eyeY - 26} ${cx + eyeDx + 12} ${eyeY - 19}`} />
        </g>)
      : null;
  let mouth;
  if (mood === 'party') mouth = <g><path d={`M ${cx - 17} ${mouthY - 4} Q ${cx} ${mouthY + 30} ${cx + 17} ${mouthY - 4} Z`} fill="#c2445a" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" /><ellipse cx={cx} cy={mouthY + 11} rx="8" ry="5" fill="#ff8aa0" /></g>;
  else if (mood === 'happy') mouth = <path d={`M ${cx - 15} ${mouthY - 2} Q ${cx} ${mouthY + 22} ${cx + 15} ${mouthY - 2}`} fill="#c2445a" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />;
  else if (mood === 'think') mouth = <path d={`M ${cx - 11} ${mouthY + 6} Q ${cx - 4} ${mouthY - 1} ${cx} ${mouthY + 5} Q ${cx + 5} ${mouthY + 10} ${cx + 11} ${mouthY + 3}`} stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" />;
  else if (mood === 'cheer') mouth = <path d={`M ${cx - 12} ${mouthY} Q ${cx} ${mouthY + 12} ${cx + 12} ${mouthY}`} stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" />;
  else mouth = <path d={`M ${cx - 11} ${mouthY} Q ${cx} ${mouthY + 11} ${cx + 11} ${mouthY}`} stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" />;
  return (
    <g>
      <ellipse cx={cx - eyeDx - 13} cy={eyeY + 22} rx="11" ry="7" fill={cheek} opacity=".65" />
      <ellipse cx={cx + eyeDx + 13} cy={eyeY + 22} rx="11" ry="7" fill={cheek} opacity=".65" />
      {eyes}
      {brows}
      {mouth}
    </g>
  );
}

function Confetti() {
  const bits = [['#ff5d8f', 20, 30], ['#ffd23f', 170, 25], ['#3fb8ff', 35, 70], ['#7bd88f', 165, 70], ['#ff9f43', 100, 8], ['#b388ff', 60, 12], ['#ff5d8f', 140, 12]];
  return <g className="v2-confetti">{bits.map(([c, x, y], i) => <rect key={i} x={x} y={y} width="9" height="9" rx="2" fill={c} transform={`rotate(${i * 35} ${x} ${y})`} />)}</g>;
}

function Kitten({ mood }) {
  const id = useId().replace(/:/g, '');
  const fur = '#fff1e3'; const furDark = '#f7d9bf'; const pink = '#ffb3c6';
  const pawUp = mood === 'party' || mood === 'happy';
  return (
    <g>
      <defs>
        <radialGradient id={`kg${id}`} cx="45%" cy="35%" r="75%"><stop offset="0%" stopColor="#fffaf3" /><stop offset="100%" stopColor={furDark} /></radialGradient>
      </defs>
      {/* tail */}
      <path className="tail" d="M 150 178 C 190 170 196 130 176 118" stroke={fur} strokeWidth="17" fill="none" strokeLinecap="round" />
      <path d="M 150 178 C 190 170 196 130 176 118" stroke={furDark} strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray="1 9" />
      {/* body */}
      <ellipse cx="100" cy="170" rx="46" ry="30" fill={`url(#kg${id})`} />
      <Fluff cx={100} cy={172} r={44} n={14} size={8} fill="#fbe4d0" />
      <ellipse cx="100" cy="178" rx="20" ry="16" fill="#fff" opacity=".85" />
      {/* paws */}
      <g className={pawUp ? 'pawsup' : ''}>
        <ellipse cx="68" cy={pawUp ? 150 : 192} rx="14" ry="12" fill={fur} stroke={furDark} strokeWidth="2" />
        <ellipse cx="132" cy={pawUp ? 150 : 192} rx="14" ry="12" fill={fur} stroke={furDark} strokeWidth="2" />
        <circle cx="68" cy={pawUp ? 152 : 194} r="4.5" fill={pink} /><circle cx="132" cy={pawUp ? 152 : 194} r="4.5" fill={pink} />
      </g>
      {mood === 'cheer' && <path className="heart" d="M 176 34 C 170 24 158 30 166 40 L 176 49 L 186 40 C 194 30 182 24 176 34 Z" fill="#ff7aa2" />}
      {/* ears */}
      <path d="M 40 70 L 46 22 Q 48 14 56 18 L 92 46 Z" fill={fur} stroke={furDark} strokeWidth="3" strokeLinejoin="round" />
      <path d="M 160 70 L 154 22 Q 152 14 144 18 L 108 46 Z" fill={fur} stroke={furDark} strokeWidth="3" strokeLinejoin="round" />
      <path d="M 50 58 L 54 34 L 78 50 Z" fill={pink} /><path d="M 150 58 L 146 34 L 122 50 Z" fill={pink} />
      {/* head */}
      <Fluff cx={100} cy={102} r={62} n={26} size={13} fill="#fbe4d0" />
      <Fluff cx={100} cy={100} r={60} n={22} size={12} fill="#fff1e3" rot={0.15} />
      <ellipse cx="100" cy="100" rx="68" ry="58" fill={`url(#kg${id})`} />
      <ellipse cx="100" cy="124" rx="26" ry="18" fill="#fffaf5" opacity=".9" />
      {/* forehead stripes */}
      <g stroke="#f0c9a6" strokeWidth="4" strokeLinecap="round"><path d="M 100 52 L 100 64" /><path d="M 86 55 L 88 65" /><path d="M 114 55 L 112 65" /></g>
      <Face mood={mood} />
      {/* nose + whiskers */}
      <path d="M 93 114 L 107 114 L 100 123 Z" fill={pink} stroke="#e58aa3" strokeWidth="1.5" strokeLinejoin="round" />
      <g stroke="#cdb09a" strokeWidth="2.5" strokeLinecap="round"><path d="M 52 116 L 24 110" /><path d="M 52 124 L 26 128" /><path d="M 148 116 L 176 110" /><path d="M 148 124 L 174 128" /></g>
      {/* ribbon bow */}
      <g><path d="M 100 150 L 82 142 L 82 160 Z" fill="#ff7aa2" /><path d="M 100 150 L 118 142 L 118 160 Z" fill="#ff7aa2" /><circle cx="100" cy="150" r="6" fill="#ff5d8f" /></g>
    </g>
  );
}

function Bim({ mood }) {
  const fur = '#8f6bff'; const light = '#b79dff';
  return (
    <g>
      <Fluff cx={100} cy={118} r={66} n={26} size={15} fill={fur} />
      <circle cx="100" cy="118" r="68" fill={fur} />
      <Fluff cx={100} cy={118} r={50} n={16} size={11} fill={light} rot={0.1} />
      <ellipse cx="100" cy="130" rx="46" ry="38" fill="#e8dcff" />
      <g fill={fur}><path d="M 62 56 Q 54 22 76 14 Q 80 38 84 54 Z" /><path d="M 138 56 Q 146 22 124 14 Q 120 38 116 54 Z" /></g>
      <circle cx="76" cy="14" r="6" fill="#ffd23f" /><circle cx="124" cy="14" r="6" fill="#ffd23f" />
      <ellipse cx="68" cy="186" rx="15" ry="10" fill={light} /><ellipse cx="132" cy="186" rx="15" ry="10" fill={light} />
      <Face mood={mood} ink="#3a2a66" cheek="#ff8fb7" eyeY={104} eyeDx={27} mouthY={138} eyeR={13} />
      <path d="M 92 122 Q 100 128 108 122" fill="#ff8fb7" />
    </g>
  );
}

function Kaya({ mood }) {
  const skin = '#d9976a'; const hair = '#3b2418';
  return (
    <g>
      <path d="M 40 110 C 24 160 36 190 60 196 L 60 120 Z" fill={hair} />
      <path d="M 160 110 C 176 160 164 190 140 196 L 140 120 Z" fill={hair} />
      <circle cx="100" cy="100" r="62" fill={hair} />
      <ellipse cx="100" cy="176" rx="38" ry="26" fill="#2fb8c9" />
      <path d="M 70 176 Q 85 164 100 176 T 130 176" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <ellipse cx="100" cy="106" rx="52" ry="50" fill={skin} />
      <path d="M 48 92 Q 100 20 152 92 Q 128 62 100 66 Q 72 62 48 92 Z" fill={hair} />
      <g transform="translate(138 52)"><circle r="5" fill="#ffd23f" />{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-11" rx="6" ry="9" fill="#ff5d8f" transform={`rotate(${a})`} />)}<circle r="5" fill="#ffd23f" /></g>
      <Face mood={mood} ink="#2a1810" cheek="#ff8a7a" eyeY={104} eyeDx={26} mouthY={134} />
    </g>
  );
}

function Bip({ mood }) {
  const metal = '#9fd0ff'; const dark = '#2f4a6b';
  const happy = mood === 'happy' || mood === 'party';
  return (
    <g>
      <line x1="100" y1="22" x2="100" y2="44" stroke={dark} strokeWidth="5" /><circle className="blinklight" cx="100" cy="18" r="9" fill="#ff5d6c" />
      <rect x="62" y="150" width="76" height="46" rx="14" fill="#7fb6ec" stroke={dark} strokeWidth="4" />
      <circle cx="100" cy="172" r="9" fill="#ffd23f" stroke={dark} strokeWidth="3" />
      <rect x="30" y="44" width="140" height="110" rx="30" fill={metal} stroke={dark} strokeWidth="5" />
      <rect x="44" y="58" width="112" height="82" rx="22" fill="#1b2f4a" />
      <rect x="18" y="80" width="14" height="36" rx="7" fill={dark} /><rect x="168" y="80" width="14" height="36" rx="7" fill={dark} />
      <g>
        {[-1, 1].map((s) => (happy
          ? <path key={s} d={`M ${100 + s * 28 - 12} 98 Q ${100 + s * 28} 80 ${100 + s * 28 + 12} 98`} stroke="#6af0ff" strokeWidth="6" fill="none" strokeLinecap="round" />
          : <g key={s} className="blink"><rect x={100 + s * 28 - 11} y={mood === 'think' ? 84 : 82} width="22" height={mood === 'think' ? 18 : 28} rx="9" fill="#6af0ff" /></g>))}
        {mood === 'think' && <g stroke="#6af0ff" strokeWidth="4" strokeLinecap="round"><path d="M 62 78 L 84 72" /><path d="M 116 72 L 138 78" /></g>}
        {mood === 'party' ? <path d="M 80 118 Q 100 142 120 118 Z" fill="#6af0ff" /> : mood === 'think' ? <path d="M 86 126 L 114 126" stroke="#6af0ff" strokeWidth="5" strokeLinecap="round" /> : <path d="M 82 120 Q 100 136 118 120" stroke="#6af0ff" strokeWidth="5" fill="none" strokeLinecap="round" />}
      </g>
      <ellipse cx="52" cy="116" rx="8" ry="5" fill="#ff8fb7" opacity=".7" /><ellipse cx="148" cy="116" rx="8" ry="5" fill="#ff8fb7" opacity=".7" />
    </g>
  );
}

function Tasya({ mood }) {
  const fur = '#ff9a3c'; const dark = '#c4651a';
  return (
    <g>
      <path className="tail" d="M 150 180 C 196 176 200 120 176 112 C 176 140 166 160 150 170 Z" fill={fur} stroke={dark} strokeWidth="3" />
      <path d="M 186 124 C 196 132 196 150 188 160 C 182 150 180 136 186 124 Z" fill="#fff" />
      <ellipse cx="100" cy="176" rx="40" ry="26" fill={fur} />
      <ellipse cx="100" cy="182" rx="22" ry="16" fill="#fff4e0" />
      <path d="M 40 74 L 46 18 L 90 50 Z" fill={fur} stroke={dark} strokeWidth="3" strokeLinejoin="round" /><path d="M 160 74 L 154 18 L 110 50 Z" fill={fur} stroke={dark} strokeWidth="3" strokeLinejoin="round" />
      <path d="M 52 60 L 54 34 L 74 50 Z" fill="#3b2a22" /><path d="M 148 60 L 146 34 L 126 50 Z" fill="#3b2a22" />
      <ellipse cx="100" cy="102" rx="62" ry="54" fill={fur} />
      <path d="M 38 110 Q 60 150 100 152 Q 140 150 162 110 Q 130 128 100 126 Q 70 128 38 110 Z" fill="#fff4e0" />
      <g><rect x="52" y="84" width="38" height="26" rx="13" fill="none" stroke="#6b4a8f" strokeWidth="3.5" opacity=".0" /></g>
      <Face mood={mood} ink="#3b2a22" cheek="#ff7a6a" eyeY={98} eyeDx={27} mouthY={130} />
      <path d="M 94 112 L 106 112 L 100 120 Z" fill="#3b2a22" />
    </g>
  );
}

const BODY = { kitten: Kitten, bim: Bim, kaya: Kaya, bip: Bip, tasya: Tasya };

export function Character({ who, mood = 'idle', size = '100%', label }) {
  const Body = BODY[who] || Kitten;
  return (
    <svg className={`char char-${mood}`} viewBox="0 0 200 210" style={{ width: size, height: size }} role="img" aria-label={label || who}>
      <Body mood={mood} />
      {mood === 'party' && <Confetti />}
    </svg>
  );
}
