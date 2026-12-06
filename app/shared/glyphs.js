/** Shape lists for the sticker drawings. No JSX, so tests and the server can share them. */

export function face(o) {
  const fur = o.fur;
  const s = [];
  if (o.mane) s.push({ k: 'c', x: 60, y: 54, r: 38, f: o.mane });
  if (o.ears === 'point') {
    s.push({ k: 'p', d: 'M36 48 L28 14 L56 38 Z', f: fur });
    s.push({ k: 'p', d: 'M84 48 L92 14 L64 38 Z', f: fur });
    if (o.inner) {
      s.push({ k: 'p', d: 'M38 46 L34 22 L52 38 Z', f: o.inner });
      s.push({ k: 'p', d: 'M82 46 L86 22 L68 38 Z', f: o.inner });
    }
  } else if (o.ears === 'round') {
    s.push({ k: 'c', x: 36, y: 40, r: o.ear || 13, f: o.earColor || fur });
    s.push({ k: 'c', x: 84, y: 40, r: o.ear || 13, f: o.earColor || fur });
    if (o.inner) {
      s.push({ k: 'c', x: 36, y: 40, r: (o.ear || 13) * 0.55, f: o.inner });
      s.push({ k: 'c', x: 84, y: 40, r: (o.ear || 13) * 0.55, f: o.inner });
    }
  } else if (o.ears === 'floppy') {
    s.push({ k: 'e', x: 28, y: 62, rx: 14, ry: 20, f: o.earColor || fur });
    s.push({ k: 'e', x: 92, y: 62, rx: 14, ry: 20, f: o.earColor || fur });
  } else if (o.ears === 'long') {
    s.push({ k: 'e', x: 40, y: 30, rx: 9, ry: 24, f: fur });
    s.push({ k: 'e', x: 80, y: 30, rx: 9, ry: 24, f: fur });
    if (o.inner) {
      s.push({ k: 'e', x: 40, y: 32, rx: 4, ry: 14, f: o.inner });
      s.push({ k: 'e', x: 80, y: 32, rx: 4, ry: 14, f: o.inner });
    }
  }
  if (o.horns) {
    s.push({ k: 'p', d: 'M40 36 L34 10 L50 32 Z', f: '#F3E2B8' });
    s.push({ k: 'p', d: 'M80 36 L86 10 L70 32 Z', f: '#F3E2B8' });
  }
  s.push({ k: 'e', x: 60, y: 82, rx: o.bx || 34, ry: o.by || 26, f: fur });
  s.push({ k: 'c', x: 60, y: 52, r: o.head || 27, f: fur });
  if (o.belly) s.push({ k: 'e', x: 60, y: 88, rx: 16, ry: 12, f: o.belly });
  if (o.spots) {
    s.push({ k: 'c', x: 40, y: 76, r: 6, f: o.spots });
    s.push({ k: 'c', x: 80, y: 80, r: 5, f: o.spots });
    s.push({ k: 'c', x: 66, y: 70, r: 4, f: o.spots });
  }
  if (o.stripes) {
    s.push({ k: 'p', d: 'M32 72 H50 M70 72 H90 M34 82 H48 M74 82 H88', f: 'none', s: o.stripes });
  }
  if (o.trunk) {
    s.push({ k: 'p', d: 'M50 64 C48 86 68 90 72 108 C82 108 86 98 78 90 C72 74 70 66 66 62 Z', f: fur });
  }
  if (o.horn) s.push({ k: 'p', d: 'M68 58 L96 36 L76 66 Z', f: '#E7D7B8' });
  if (o.snout) s.push({ k: 'e', x: 60, y: 66, rx: 16, ry: 10, f: o.snout });
  if (o.bill) s.push({ k: 'e', x: 86, y: 58, rx: 18, ry: 9, f: o.bill });
  if (o.hat === 'cowboy') {
    s.push({ k: 'p', d: 'M38 34 L46 16 H74 L82 34 Z', f: '#8A5A34' });
    s.push({ k: 'e', x: 60, y: 34, rx: 36, ry: 8, f: '#8A5A34' });
  }
  if (o.bow) {
    s.push({ k: 'p', d: 'M78 28 L96 18 L94 36 Z', f: o.bow });
    s.push({ k: 'p', d: 'M78 28 L98 38 L86 18 Z', f: o.bow });
    s.push({ k: 'c', x: 80, y: 28, r: 4, f: '#3B2A1A' });
  }
  if (o.patches) {
    s.push({ k: 'e', x: 44, y: 52, rx: 12, ry: 14, f: '#2C2416' });
    s.push({ k: 'e', x: 76, y: 52, rx: 12, ry: 14, f: '#2C2416' });
  }
  if (o.beak) s.push({ k: 'p', d: 'M54 60 L60 72 L66 60 Z', f: '#F5C518' });
  const shift = o.eyeShift || 0;
  s.push({ k: 'g', x: 47 - shift, y: 50, sc: o.eye || 1 });
  s.push({ k: 'g', x: 73 - shift, y: 50, sc: o.eye || 1 });
  if (o.nose) s.push({ k: 'e', x: 60, y: 62, rx: 5, ry: 3.6, f: o.nose });
  if (o.tongue) s.push({ k: 'e', x: 60, y: 74, rx: 6, ry: 7, f: '#E24B4B' });
  if (o.smile && !o.trunk) s.push({ k: 'p', d: 'M48 68 Q60 78 72 68', f: 'none' });
  if (o.whiskers) s.push({ k: 'p', d: 'M16 56 H42 M16 66 H42 M78 56 H104 M78 66 H104', f: 'none' });
  if (o.blush) {
    s.push({ k: 'c', x: 38, y: 64, r: 4.5, f: '#F4A0B5' });
    s.push({ k: 'c', x: 82, y: 64, r: 4.5, f: '#F4A0B5' });
  }
  if (o.teeth) {
    s.push({ k: 'r', x: 54, y: 68, w: 5, h: 8, rx: 1, f: '#fff' });
    s.push({ k: 'r', x: 61, y: 68, w: 5, h: 8, rx: 1, f: '#fff' });
  }
  if (o.mask) {
    s.push({ k: 'e', x: 42, y: 56, rx: 10, ry: 8, f: '#fff' });
    s.push({ k: 'e', x: 78, y: 56, rx: 10, ry: 8, f: '#fff' });
  }
  return s;
}

export function fish(o) {
  const s = [
    {
      k: 'p',
      d: o.fat
        ? 'M22 62 C34 24 78 26 96 48 L114 62 L96 78 C78 100 34 98 22 62 Z'
        : 'M18 60 C36 34 74 36 92 50 L114 60 L92 72 C74 88 36 86 18 60 Z',
      f: o.fur,
    },
    { k: 'p', d: 'M20 60 L4 40 L10 60 L4 80 Z', f: o.fur },
  ];
  if (o.stripes) s.push({ k: 'p', d: 'M40 46 L34 76 M56 42 L50 80 M72 46 L68 76', f: 'none', s: o.stripes });
  if (o.spout) s.push({ k: 'p', d: 'M70 36 Q78 16 88 30', f: 'none', s: '#7EC8E8' });
  s.push({ k: 'g', x: 82, y: 54 });
  s.push({ k: 'c', x: 98, y: 62, r: 3.2, f: o.lip || '#E24B4B' });
  if (o.whiskers) s.push({ k: 'p', d: 'M100 66 Q114 74 116 86 M100 60 Q116 54 118 44', f: 'none' });
  if (o.bill) s.push({ k: 'e', x: 108, y: 64, rx: 14, ry: 7, f: o.bill });
  return s;
}

export function bird(o) {
  const s = [
    { k: 'e', x: 54, y: 76, rx: 30, ry: 22, f: o.fur },
    { k: 'c', x: 82, y: 50, r: 16, f: o.fur },
    { k: 'p', d: 'M94 48 L118 44 L96 60 Z', f: o.bill || '#F5C518' },
    { k: 'p', d: 'M40 68 Q12 46 36 38 Q18 74 46 76 Z', f: o.wing || o.fur },
  ];
  if (o.comb) s.push({ k: 'p', d: 'M74 36 L80 22 L86 34 L94 20 L98 38 Z', f: '#E24B4B' });
  if (o.tail) s.push({ k: 'p', d: 'M28 74 L6 48 L12 80 L30 82 Z', f: o.tail });
  s.push({ k: 'g', x: 88, y: 46 });
  return s;
}

export function bug(o) {
  const s = [];
  if (o.glow) s.push({ k: 'c', x: 60, y: 66, r: 40, f: o.glow });
  if (o.wings) {
    s.push({ k: 'e', x: 34, y: 58, rx: 22, ry: 16, f: o.wings });
    s.push({ k: 'e', x: 86, y: 58, rx: 22, ry: 16, f: o.wings });
    if (o.four) {
      s.push({ k: 'e', x: 32, y: 80, rx: 18, ry: 12, f: o.wings });
      s.push({ k: 'e', x: 88, y: 80, rx: 18, ry: 12, f: o.wings });
    }
  }
  if (o.long) {
    s.push({ k: 'e', x: 60, y: 72, rx: 12, ry: 30, f: o.fur });
    s.push({ k: 'c', x: 60, y: 36, r: 11, f: o.fur });
  } else if (o.ants) {
    s.push({ k: 'c', x: 60, y: 34, r: 10, f: o.fur });
    s.push({ k: 'c', x: 60, y: 54, r: 12, f: o.fur });
    s.push({ k: 'c', x: 60, y: 80, r: 16, f: o.fur });
  } else {
    s.push({ k: 'e', x: 60, y: 74, rx: o.rx || 26, ry: o.ry || 22, f: o.fur });
    s.push({ k: 'c', x: 60, y: 44, r: o.head || 14, f: o.headColor || o.fur });
  }
  if (o.spots) {
    s.push({ k: 'c', x: 48, y: 70, r: 5, f: o.spots });
    s.push({ k: 'c', x: 70, y: 80, r: 4.5, f: o.spots });
    s.push({ k: 'c', x: 62, y: 64, r: 3.5, f: o.spots });
  }
  if (o.stripes) s.push({ k: 'p', d: 'M40 66 H80 M42 76 H78 M44 86 H76', f: 'none', s: o.stripes });
  if (o.claws) {
    s.push({ k: 'e', x: 22, y: 72, rx: 14, ry: 8, f: o.fur });
    s.push({ k: 'e', x: 98, y: 72, rx: 14, ry: 8, f: o.fur });
  }
  if (o.antennae) {
    s.push({ k: 'p', d: 'M50 34 Q38 16 30 14', f: 'none' });
    s.push({ k: 'p', d: 'M70 34 Q82 16 90 14', f: 'none' });
    s.push({ k: 'c', x: 30, y: 14, r: 3, f: o.fur });
    s.push({ k: 'c', x: 90, y: 14, r: 3, f: o.fur });
  }
  s.push({ k: 'g', x: 52, y: 42, sc: 0.85 });
  s.push({ k: 'g', x: 68, y: 42, sc: 0.85 });
  return s;
}

export function flower(cx, cy, sc, petal, core) {
  const p = (dx, dy) => ({ k: 'c', x: cx + dx * sc, y: cy + dy * sc, r: 10 * sc, f: petal });
  return [
    p(0, -1.1), p(1, -0.2), p(0.7, 0.9), p(-0.7, 0.9), p(-1, -0.2),
    { k: 'c', x: cx, y: cy, r: 6 * sc, f: core },
  ];
}
