const INK = '#3B2A1A';

function Path({ type, color }) {
  const common = { fill: color, stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' };
  if (type === 'square') return <rect x="12" y="12" width="76" height="76" rx="10" {...common} />;
  if (type === 'triangle') return <polygon points="50,10 92,88 8,88" {...common} />;
  if (type === 'diamond') return <polygon points="50,8 92,50 50,92 8,50" {...common} />;
  if (type === 'star') {
    return <polygon points="50,8 61,38 92,38 67,58 76,90 50,72 24,90 33,58 8,38 39,38" {...common} />;
  }
  if (type === 'heart') {
    return <path d="M50 86 C18 64 16 40 30 32 C40 26 48 34 50 42 C52 34 60 26 70 32 C84 40 82 64 50 86 Z" {...common} />;
  }
  return <circle cx="50" cy="50" r="38" {...common} />;
}

export function Shape({ type = 'circle', color = '#E24B4B', size = 'md', count = 1, turn = 0 }) {
  const dim = size === 'sm' ? 42 : size === 'lg' ? 84 : 64;
  return (
    <span className="shape-row">
      {Array.from({ length: count }, (_, index) => (
        <svg key={index} width={dim} height={dim} viewBox="0 0 100 100" style={{ transform: `rotate(${turn}deg)` }} aria-hidden="true">
          <Path type={type} color={color} />
        </svg>
      ))}
    </span>
  );
}
