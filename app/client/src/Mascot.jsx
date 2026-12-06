export function Mascot({ mood = 'idle' }) {
  return (
    <svg viewBox="0 0 180 160" className={`mascot mood-${mood}`} aria-hidden="true">
      <ellipse cx="90" cy="148" rx="46" ry="8" fill="#000" opacity="0.12" />
      <g className="mascot-body">
        <rect x="48" y="58" width="84" height="70" rx="12" fill="#E7B56A" stroke="#3B2A1A" strokeWidth="4" />
        <path d="M56 58 L70 36 H110 L124 58" fill="#F3D08A" stroke="#3B2A1A" strokeWidth="4" strokeLinejoin="round" />
        <rect x="86" y="34" width="10" height="28" rx="2" fill="#C9894A" />
        <rect x="36" y="78" width="16" height="12" rx="6" fill="#E7B56A" stroke="#3B2A1A" strokeWidth="4" />
        <rect x="128" y="78" width="16" height="12" rx="6" fill="#E7B56A" stroke="#3B2A1A" strokeWidth="4" />
        <rect x="66" y="124" width="14" height="18" rx="4" fill="#C4894A" stroke="#3B2A1A" strokeWidth="3" />
        <rect x="100" y="124" width="14" height="18" rx="4" fill="#C4894A" stroke="#3B2A1A" strokeWidth="3" />
        <g className="eyes">
          <circle cx="74" cy="86" r="10" fill="#fff" stroke="#3B2A1A" strokeWidth="3" />
          <circle cx="108" cy="86" r="10" fill="#fff" stroke="#3B2A1A" strokeWidth="3" />
          <circle cx="77" cy="88" r="4.5" fill="#3B2A1A" />
          <circle cx="111" cy="88" r="4.5" fill="#3B2A1A" />
        </g>
        <circle cx="64" cy="100" r="5" fill="#F4A0B5" />
        <circle cx="118" cy="100" r="5" fill="#F4A0B5" />
        {mood === 'oops' ? (
          <path d="M78 112 Q90 104 102 112" fill="none" stroke="#3B2A1A" strokeWidth="4" strokeLinecap="round" />
        ) : (
          <path d="M74 108 Q90 124 106 108" fill="none" stroke="#3B2A1A" strokeWidth="4" strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
}
