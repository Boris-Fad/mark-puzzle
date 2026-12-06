import { PICTURES } from '@shared/pictures.js';

const INK = '#3B2A1A';
const SI = '#2C2416';

function Eye({ x, y, sc = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <circle r="7.2" fill="#fff" stroke={INK} strokeWidth="2.2" />
      <circle cx="1.5" cy="1" r="3.1" fill="#2C2416" />
      <circle cx="3" cy="-1.2" r="1.2" fill="#fff" />
    </g>
  );
}

function Glyph({ shapes, silhouette }) {
  return shapes.map((shape, index) => {
    const fill = shape.f === 'none' ? 'none' : (silhouette ? SI : shape.f);
    const stroke = silhouette ? SI : (shape.s || INK);
    const common = {
      fill,
      stroke,
      strokeWidth: 3,
      strokeLinejoin: 'round',
      strokeLinecap: 'round',
    };
    if (shape.k === 'c') return <circle key={index} cx={shape.x} cy={shape.y} r={shape.r} {...common} />;
    if (shape.k === 'e') return <ellipse key={index} cx={shape.x} cy={shape.y} rx={shape.rx} ry={shape.ry} {...common} />;
    if (shape.k === 'r') return <rect key={index} x={shape.x} y={shape.y} width={shape.w} height={shape.h} rx={shape.rx || 4} {...common} />;
    if (shape.k === 'p') return <path key={index} d={shape.d} {...common} />;
    if (shape.k === 'g') {
      if (silhouette) return null;
      return <Eye key={index} x={shape.x} y={shape.y} sc={shape.sc || 1} />;
    }
    return null;
  });
}

export function Picture({ name, silhouette = false, className }) {
  const spec = PICTURES[name];
  if (!spec) return null;
  const transform = spec.tiny ? 'translate(60 60) scale(0.82) translate(-60 -60)' : undefined;
  return (
    <svg viewBox="0 0 120 120" className={className || 'pic'} aria-hidden="true">
      {!silhouette && (
        <rect x="4" y="4" width="112" height="112" rx="28" fill={spec.bg} stroke={INK} strokeWidth="3.5" />
      )}
      <g transform={transform}>
        <Glyph shapes={spec.shapes} silhouette={silhouette} />
      </g>
    </svg>
  );
}
