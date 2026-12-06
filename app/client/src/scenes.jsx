const INK = '#3B2A1A';

function Sky({ w, h, color = '#8FD3FF' }) {
  return <rect x="0" y="0" width={w} height={h} fill={color} />;
}

export const scenes = {
  house(cols, rows) {
    const w = cols * 100;
    const h = rows * 100;
    return (
      <g>
        <Sky w={w} h={h} />
        <circle cx={w * 0.8} cy={h * 0.18} r={Math.min(w, h) * 0.08} fill="#F5C518" stroke={INK} strokeWidth="4" />
        <rect x="0" y={h * 0.78} width={w} height={h * 0.22} fill="#7DCE6A" />
        <path d={`M ${w * 0.16} ${h * 0.52} L ${w * 0.5} ${h * 0.16} L ${w * 0.84} ${h * 0.52} Z`} fill="#E24B4B" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <rect x={w * 0.24} y={h * 0.5} width={w * 0.52} height={h * 0.32} fill="#F6D38A" stroke={INK} strokeWidth="4" />
        <rect x={w * 0.44} y={h * 0.62} width={w * 0.14} height={h * 0.2} fill="#7C5CD6" stroke={INK} strokeWidth="3" />
        <rect x={w * 0.3} y={h * 0.58} width={w * 0.1} height={h * 0.1} fill="#BEE4FF" stroke={INK} strokeWidth="3" />
        <circle cx={w * 0.78} cy={h * 0.86} r={Math.min(w, h) * 0.04} fill="#E24B4B" stroke={INK} strokeWidth="3" />
      </g>
    );
  },
  boat(cols, rows) {
    const w = cols * 100;
    const h = rows * 100;
    return (
      <g>
        <Sky w={w} h={h} color="#B7E3FF" />
        <circle cx={w * 0.18} cy={h * 0.2} r={Math.min(w, h) * 0.07} fill="#F5C518" stroke={INK} strokeWidth="4" />
        <path d={`M 0 ${h * 0.72} Q ${w * 0.25} ${h * 0.62} ${w * 0.5} ${h * 0.74} T ${w} ${h * 0.68} V ${h} H 0 Z`} fill="#4C9BE8" />
        <path d={`M ${w * 0.18} ${h * 0.66} H ${w * 0.82} L ${w * 0.7} ${h * 0.84} H ${w * 0.3} Z`} fill="#C4844A" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <rect x={w * 0.48} y={h * 0.28} width={w * 0.03} height={h * 0.4} fill="#8A5A34" />
        <path d={`M ${w * 0.51} ${h * 0.3} L ${w * 0.74} ${h * 0.58} H ${w * 0.51} Z`} fill="#fff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      </g>
    );
  },
  cat(cols, rows) {
    const w = cols * 100;
    const h = rows * 100;
    return (
      <g>
        <rect width={w} height={h} fill="#FFE1B5" />
        <path d={`M ${w * 0.22} ${h * 0.38} L ${w * 0.18} ${h * 0.08} L ${w * 0.42} ${h * 0.28} Z`} fill="#F08A24" stroke={INK} strokeWidth="4" />
        <path d={`M ${w * 0.78} ${h * 0.38} L ${w * 0.82} ${h * 0.08} L ${w * 0.58} ${h * 0.28} Z`} fill="#F08A24" stroke={INK} strokeWidth="4" />
        <ellipse cx={w * 0.5} cy={h * 0.58} rx={w * 0.3} ry={h * 0.28} fill="#F08A24" stroke={INK} strokeWidth="4" />
        <circle cx={w * 0.38} cy={h * 0.5} r={Math.min(w, h) * 0.07} fill="#fff" stroke={INK} strokeWidth="3" />
        <circle cx={w * 0.62} cy={h * 0.5} r={Math.min(w, h) * 0.07} fill="#fff" stroke={INK} strokeWidth="3" />
        <circle cx={w * 0.4} cy={h * 0.52} r={Math.min(w, h) * 0.03} fill={INK} />
        <circle cx={w * 0.64} cy={h * 0.52} r={Math.min(w, h) * 0.03} fill={INK} />
        <path d={`M ${w * 0.5} ${h * 0.6} L ${w * 0.46} ${h * 0.66} L ${w * 0.54} ${h * 0.66} Z`} fill="#E36A8A" />
        <path d={`M ${w * 0.18} ${h * 0.62} H ${w * 0.36} M ${w * 0.64} ${h * 0.62} H ${w * 0.84}`} stroke={INK} strokeWidth="3" />
      </g>
    );
  },
  rocket(cols, rows) {
    const w = cols * 100;
    const h = rows * 100;
    return (
      <g>
        <rect width={w} height={h} fill="#1E2A4A" />
        <circle cx={w * 0.2} cy={h * 0.2} r="6" fill="#fff" />
        <circle cx={w * 0.75} cy={h * 0.15} r="4" fill="#fff" />
        <circle cx={w * 0.85} cy={h * 0.4} r="5" fill="#F6E27A" />
        <path d={`M ${w * 0.5} ${h * 0.08} L ${w * 0.66} ${h * 0.32} H ${w * 0.34} Z`} fill="#E24B4B" stroke={INK} strokeWidth="4" />
        <rect x={w * 0.38} y={h * 0.3} width={w * 0.24} height={h * 0.36} rx="10" fill="#F7F7F2" stroke={INK} strokeWidth="4" />
        <circle cx={w * 0.5} cy={h * 0.46} r={Math.min(w, h) * 0.06} fill="#7EC8E8" stroke={INK} strokeWidth="3" />
        <path d={`M ${w * 0.38} ${h * 0.52} L ${w * 0.26} ${h * 0.7} L ${w * 0.42} ${h * 0.62} Z`} fill="#F08A24" stroke={INK} strokeWidth="3" />
        <path d={`M ${w * 0.62} ${h * 0.52} L ${w * 0.74} ${h * 0.7} L ${w * 0.58} ${h * 0.62} Z`} fill="#F08A24" stroke={INK} strokeWidth="3" />
        <path d={`M ${w * 0.44} ${h * 0.66} H ${w * 0.56} L ${w * 0.5} ${h * 0.86} Z`} fill="#F5C518" stroke={INK} strokeWidth="3" />
      </g>
    );
  },
  tree(cols, rows) {
    const w = cols * 100;
    const h = rows * 100;
    return (
      <g>
        <Sky w={w} h={h} />
        <rect x="0" y={h * 0.8} width={w} height={h * 0.2} fill="#7DCE6A" />
        <rect x={w * 0.44} y={h * 0.48} width={w * 0.12} height={h * 0.36} fill="#8A5A34" stroke={INK} strokeWidth="4" />
        <circle cx={w * 0.5} cy={h * 0.4} r={Math.min(w, h) * 0.22} fill="#2F8A58" stroke={INK} strokeWidth="4" />
        <circle cx={w * 0.38} cy={h * 0.36} r={Math.min(w, h) * 0.04} fill="#E24B4B" stroke={INK} strokeWidth="3" />
        <circle cx={w * 0.58} cy={h * 0.32} r={Math.min(w, h) * 0.04} fill="#E24B4B" stroke={INK} strokeWidth="3" />
        <circle cx={w * 0.5} cy={h * 0.5} r={Math.min(w, h) * 0.035} fill="#F5C518" stroke={INK} strokeWidth="3" />
      </g>
    );
  },
  car(cols, rows) {
    const w = cols * 100;
    const h = rows * 100;
    return (
      <g>
        <Sky w={w} h={h} color="#C6E8FF" />
        <rect x="0" y={h * 0.72} width={w} height={h * 0.28} fill="#6E7A86" />
        <rect x="0" y={h * 0.78} width={w} height={h * 0.04} fill="#F5C518" />
        <path d={`M ${w * 0.12} ${h * 0.62} H ${w * 0.88} V ${h * 0.78} H ${w * 0.12} Z`} fill="#E24B4B" stroke={INK} strokeWidth="4" />
        <path d={`M ${w * 0.28} ${h * 0.62} L ${w * 0.36} ${h * 0.42} H ${w * 0.66} L ${w * 0.74} ${h * 0.62} Z`} fill="#F08A24" stroke={INK} strokeWidth="4" />
        <rect x={w * 0.4} y={h * 0.46} width={w * 0.1} height={h * 0.12} fill="#BEE4FF" stroke={INK} strokeWidth="3" />
        <rect x={w * 0.54} y={h * 0.46} width={w * 0.1} height={h * 0.12} fill="#BEE4FF" stroke={INK} strokeWidth="3" />
        <circle cx={w * 0.28} cy={h * 0.78} r={Math.min(w, h) * 0.07} fill="#2C2416" stroke={INK} strokeWidth="3" />
        <circle cx={w * 0.74} cy={h * 0.78} r={Math.min(w, h) * 0.07} fill="#2C2416" stroke={INK} strokeWidth="3" />
      </g>
    );
  },
  fish(cols, rows) {
    const w = cols * 100;
    const h = rows * 100;
    return (
      <g>
        <rect width={w} height={h} fill="#1F6FBE" />
        <circle cx={w * 0.2} cy={h * 0.2} r="8" fill="#BEE4FF" opacity="0.8" />
        <circle cx={w * 0.8} cy={h * 0.3} r="6" fill="#BEE4FF" opacity="0.8" />
        <path d={`M ${w * 0.18} ${h * 0.55} C ${w * 0.3} ${h * 0.28} ${w * 0.62} ${h * 0.28} ${w * 0.74} ${h * 0.48} L ${w * 0.9} ${h * 0.55} L ${w * 0.74} ${h * 0.66} C ${w * 0.6} ${h * 0.82} ${w * 0.3} ${h * 0.82} ${w * 0.18} ${h * 0.55} Z`} fill="#F08A24" stroke={INK} strokeWidth="4" />
        <path d={`M ${w * 0.2} ${h * 0.55} L ${w * 0.06} ${h * 0.4} L ${w * 0.1} ${h * 0.55} L ${w * 0.06} ${h * 0.7} Z`} fill="#E24B4B" stroke={INK} strokeWidth="3" />
        <circle cx={w * 0.7} cy={h * 0.5} r={Math.min(w, h) * 0.04} fill="#fff" stroke={INK} strokeWidth="3" />
        <circle cx={w * 0.72} cy={h * 0.5} r={Math.min(w, h) * 0.02} fill={INK} />
      </g>
    );
  },
  castle(cols, rows) {
    const w = cols * 100;
    const h = rows * 100;
    return (
      <g>
        <Sky w={w} h={h} color="#C9D6FF" />
        <rect x="0" y={h * 0.8} width={w} height={h * 0.2} fill="#8FCB78" />
        <rect x={w * 0.22} y={h * 0.42} width={w * 0.56} height={h * 0.4} fill="#D9C7A6" stroke={INK} strokeWidth="4" />
        <rect x={w * 0.16} y={h * 0.28} width={w * 0.16} height={h * 0.54} fill="#CDB892" stroke={INK} strokeWidth="4" />
        <rect x={w * 0.68} y={h * 0.28} width={w * 0.16} height={h * 0.54} fill="#CDB892" stroke={INK} strokeWidth="4" />
        <path d={`M ${w * 0.44} ${h * 0.62} H ${w * 0.56} V ${h * 0.82} H ${w * 0.44} Z`} fill="#5C3B22" stroke={INK} strokeWidth="3" />
        <path d={`M ${w * 0.76} ${h * 0.28} L ${w * 0.9} ${h * 0.34} L ${w * 0.76} ${h * 0.4} Z`} fill="#E24B4B" stroke={INK} strokeWidth="3" />
        <rect x={w * 0.74} y={h * 0.16} width="4" height={h * 0.14} fill="#8A5A34" />
      </g>
    );
  },
  train(cols, rows) {
    const w = cols * 100;
    const h = rows * 100;
    return (
      <g>
        <Sky w={w} h={h} />
        <rect x="0" y={h * 0.78} width={w} height={h * 0.22} fill="#C4A574" />
        <rect x="0" y={h * 0.74} width={w} height="6" fill="#6E5344" />
        <rect x={w * 0.12} y={h * 0.46} width={w * 0.7} height={h * 0.28} rx="8" fill="#4C9BE8" stroke={INK} strokeWidth="4" />
        <rect x={w * 0.58} y={h * 0.28} width={w * 0.22} height={h * 0.22} fill="#E24B4B" stroke={INK} strokeWidth="4" />
        <rect x={w * 0.2} y={h * 0.54} width={w * 0.12} height={h * 0.12} fill="#BEE4FF" stroke={INK} strokeWidth="3" />
        <rect x={w * 0.38} y={h * 0.54} width={w * 0.12} height={h * 0.12} fill="#BEE4FF" stroke={INK} strokeWidth="3" />
        <circle cx={w * 0.28} cy={h * 0.78} r={Math.min(w, h) * 0.06} fill="#2C2416" />
        <circle cx={w * 0.7} cy={h * 0.78} r={Math.min(w, h) * 0.06} fill="#2C2416" />
        <circle cx={w * 0.18} cy={h * 0.32} r={Math.min(w, h) * 0.06} fill="#F7FBFF" stroke={INK} strokeWidth="3" />
      </g>
    );
  },
  hills(cols, rows) {
    const w = cols * 100;
    const h = rows * 100;
    return (
      <g>
        <Sky w={w} h={h} color="#B7E3FF" />
        <circle cx={w * 0.82} cy={h * 0.2} r={Math.min(w, h) * 0.08} fill="#F5C518" stroke={INK} strokeWidth="4" />
        <path d={`M 0 ${h * 0.7} Q ${w * 0.25} ${h * 0.4} ${w * 0.45} ${h * 0.68} T ${w} ${h * 0.55} V ${h} H 0 Z`} fill="#3EAE6A" />
        <path d={`M 0 ${h * 0.82} Q ${w * 0.4} ${h * 0.62} ${w} ${h * 0.8} V ${h} H 0 Z`} fill="#7DCE6A" />
        <path d={`M ${w * 0.18} ${h * 0.62} L ${w * 0.28} ${h * 0.42} L ${w * 0.38} ${h * 0.62} Z`} fill="#E24B4B" stroke={INK} strokeWidth="3" />
        <rect x={w * 0.22} y={h * 0.62} width={w * 0.12} height={h * 0.14} fill="#F6D38A" stroke={INK} strokeWidth="3" />
        <rect x={w * 0.62} y={h * 0.5} width={w * 0.04} height={h * 0.2} fill="#8A5A34" />
        <circle cx={w * 0.64} cy={h * 0.46} r={Math.min(w, h) * 0.08} fill="#2F8A58" stroke={INK} strokeWidth="3" />
      </g>
    );
  },
};

export function Scene({ name, cols, rows }) {
  const draw = scenes[name] || scenes.house;
  return draw(cols, rows);
}
