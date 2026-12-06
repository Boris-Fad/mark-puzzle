import { useEffect, useRef, useState } from 'react';
import { shuffle } from '../choose.js';
import { Scene } from '../scenes.jsx';
import { usePlay } from '../PlaySession.jsx';

function trayStyle(piece, drag, rots) {
  const ratio = piece.w / piece.h;
  const max = 86;
  const width = ratio >= 1 ? max : Math.max(48, max * ratio);
  const height = ratio >= 1 ? Math.max(48, max / ratio) : max;
  return {
    width,
    height,
    transform: `rotate(${rots[piece.id] || 0}deg)`,
    ...(drag?.id === piece.id ? {
      position: 'fixed',
      left: drag.x - drag.dx,
      top: drag.y - drag.dy,
      width: drag.w,
      height: drag.h,
      zIndex: 30,
    } : {}),
  };
}

function ShapeSvg({ shape, color }) {
  const common = { fill: color, stroke: '#3B2A1A', strokeWidth: 3, strokeLinejoin: 'round' };
  if (shape === 'tri-up') return <polygon points="50,6 96,94 4,94" {...common} />;
  if (shape === 'tri-down') return <polygon points="4,6 96,6 50,94" {...common} />;
  if (shape === 'tri-left') return <polygon points="94,6 94,94 6,50" {...common} />;
  if (shape === 'tri-right') return <polygon points="6,6 94,50 6,94" {...common} />;
  if (shape === 'circle') return <circle cx="50" cy="50" r="46" {...common} />;
  if (shape === 'para') return <polygon points="28,8 98,8 72,92 2,92" {...common} />;
  if (shape === 'trap') return <polygon points="22,8 78,8 96,92 4,92" {...common} />;
  if (shape === 'semi') return <path d="M8 62 A42 42 0 0 1 92 62 Z" {...common} />;
  if (shape === 'hull') return <path d="M6 28 H94 L78 84 H22 Z" {...common} />;
  return <rect x="6" y="6" width="88" height="88" rx="8" {...common} />;
}

function Slice({ scene, cols, rows, r, c }) {
  return (
    <svg viewBox={`${c * 100} ${r * 100} 100 100`} className="slice">
      <Scene name={scene} cols={cols} rows={rows} />
    </svg>
  );
}

export function JigsawGame() {
  const { puzzle, solve, noteMiss, hintCount } = usePlay();
  if (puzzle.mode === 'tangram') {
    return <Tangram puzzle={puzzle} solve={solve} noteMiss={noteMiss} hintCount={hintCount} />;
  }
  return <GridPuzzle puzzle={puzzle} solve={solve} noteMiss={noteMiss} hintCount={hintCount} />;
}

function GridPuzzle({ puzzle, solve, noteMiss, hintCount }) {
  const { rows, cols, scene, roundId } = puzzle;
  const [order] = useState(() => {
    const all = [];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) all.push({ id: `${r}-${c}`, r, c });
    }
    let mixed = shuffle(all);
    if (mixed.every((piece, index) => piece.id === all[index].id) && mixed.length > 1) {
      mixed = [mixed[1], mixed[0], ...mixed.slice(2)];
    }
    return mixed;
  });
  const [placed, setPlaced] = useState({});
  const [drag, setDrag] = useState(null);
  const wrongs = useRef(0);
  const cellRefs = useRef({});
  const done = useRef(false);

  function finish(nextPlaced, slips) {
    if (Object.keys(nextPlaced).length === order.length && !done.current) {
      done.current = true;
      solve({ wrongTries: slips, drag: true });
    }
  }

  useEffect(() => {
    if (!hintCount) return;
    setPlaced((prev) => {
      const left = order.filter((piece) => !prev[piece.id]);
      if (!left.length) return prev;
      const next = { ...prev, [left[0].id]: true };
      finish(next, wrongs.current);
      return next;
    });
  }, [hintCount]);

  function onPointerDown(event, piece) {
    if (placed[piece.id]) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const rect = event.currentTarget.getBoundingClientRect();
    setDrag({
      id: piece.id,
      dx: event.clientX - rect.left,
      dy: event.clientY - rect.top,
      x: event.clientX,
      y: event.clientY,
      w: rect.width,
      h: rect.height,
    });
  }

  function onPointerMove(event) {
    if (!drag) return;
    setDrag((current) => current && ({ ...current, x: event.clientX, y: event.clientY }));
  }

  function onPointerUp(event) {
    if (!drag) return;
    const piece = order.find((item) => item.id === drag.id);
    let hit = null;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const el = cellRefs.current[`${r}-${c}`];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom) {
          hit = { r, c };
        }
      }
    }
    if (hit && hit.r === piece.r && hit.c === piece.c) {
      const next = { ...placed, [piece.id]: true };
      setPlaced(next);
      finish(next, wrongs.current);
    } else if (hit) {
      wrongs.current += 1;
      noteMiss();
    }
    setDrag(null);
  }

  return (
    <div className="jigsaw" data-round={roundId}>
      <div className="board" ref={(node) => { cellRefs.current.board = node; }} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, aspectRatio: `${cols} / ${rows}` }}>
        {Array.from({ length: rows * cols }, (_, index) => {
          const r = Math.floor(index / cols);
          const c = index % cols;
          const id = `${r}-${c}`;
          return (
            <div key={id} className="cell" data-testid={`cell-${r}-${c}`} ref={(node) => { cellRefs.current[id] = node; }}>
              {placed[id] && <Slice scene={scene} cols={cols} rows={rows} r={r} c={c} />}
            </div>
          );
        })}
      </div>
      <div className="tray">
        {order.filter((piece) => !placed[piece.id]).map((piece) => (
          <button
            key={piece.id}
            type="button"
            className="piece"
            data-testid={`piece-${piece.id}`}
            style={drag?.id === piece.id ? {
              position: 'fixed',
              left: drag.x - drag.dx,
              top: drag.y - drag.dy,
              width: drag.w,
              height: drag.h,
              zIndex: 30,
            } : undefined}
            onPointerDown={(event) => onPointerDown(event, piece)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
          >
            <Slice scene={scene} cols={cols} rows={rows} r={piece.r} c={piece.c} />
          </button>
        ))}
      </div>
      <div className="reference" aria-hidden="true">
        <svg viewBox={`0 0 ${cols * 100} ${rows * 100}`}><Scene name={scene} cols={cols} rows={rows} /></svg>
      </div>
    </div>
  );
}

function Tangram({ puzzle, solve, noteMiss, hintCount }) {
  const [order] = useState(() => shuffle(puzzle.pieces));
  const [placed, setPlaced] = useState({});
  const [rots, setRots] = useState(() => Object.fromEntries(puzzle.pieces.map((piece) => [piece.id, piece.startRot || 0])));
  const [drag, setDrag] = useState(null);
  const boardRef = useRef(null);
  const wrongs = useRef(0);
  const done = useRef(false);

  function finish(next) {
    if (Object.keys(next).length === puzzle.pieces.length && !done.current) {
      done.current = true;
      solve({ wrongTries: wrongs.current, drag: true });
    }
  }

  useEffect(() => {
    if (!hintCount) return;
    setPlaced((prev) => {
      const left = puzzle.pieces.filter((piece) => !prev[piece.id]);
      if (!left.length) return prev;
      const next = { ...prev, [left[0].id]: true };
      setRots((current) => ({ ...current, [left[0].id]: 0 }));
      finish(next);
      return next;
    });
  }, [hintCount]);

  function onPointerDown(event, piece) {
    if (placed[piece.id]) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const rect = event.currentTarget.getBoundingClientRect();
    setDrag({
      id: piece.id,
      dx: event.clientX - rect.left,
      dy: event.clientY - rect.top,
      x: event.clientX,
      y: event.clientY,
      w: rect.width,
      h: rect.height,
    });
  }

  function onPointerUp(event) {
    if (!drag || !boardRef.current) {
      setDrag(null);
      return;
    }
    const piece = puzzle.pieces.find((item) => item.id === drag.id);
    const rect = boardRef.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const near = Math.hypot(px - (piece.x + piece.w / 2), py - (piece.y + piece.h / 2)) < 0.14;
    const rotOk = ((rots[piece.id] || 0) % 360) === 0;
    const inside = px >= 0 && px <= 1 && py >= 0 && py <= 1;
    if (near && rotOk) {
      const next = { ...placed, [piece.id]: true };
      setPlaced(next);
      finish(next);
    } else if (inside) {
      wrongs.current += 1;
      noteMiss();
    }
    setDrag(null);
  }

  return (
    <div className="jigsaw">
      <div className="tangram-board" ref={boardRef}>
        {puzzle.pieces.map((piece) => (
          <div
            key={piece.id}
            className="ghost"
            style={{ left: `${piece.x * 100}%`, top: `${piece.y * 100}%`, width: `${piece.w * 100}%`, height: `${piece.h * 100}%` }}
          >
            <svg viewBox="0 0 100 100"><ShapeSvg shape={piece.shape} color={piece.color} /></svg>
          </div>
        ))}
        {puzzle.pieces.filter((piece) => placed[piece.id]).map((piece) => (
          <div key={`p-${piece.id}`} className="ghost solid" style={{ left: `${piece.x * 100}%`, top: `${piece.y * 100}%`, width: `${piece.w * 100}%`, height: `${piece.h * 100}%` }}>
            <svg viewBox="0 0 100 100"><ShapeSvg shape={piece.shape} color={piece.color} /></svg>
          </div>
        ))}
      </div>
      <div className="tray">
        {order.filter((piece) => !placed[piece.id]).map((piece) => (
          <div key={piece.id} className="tan-wrap">
            <button
              type="button"
              className="piece tan"
              data-testid={`piece-${piece.id}`}
              style={trayStyle(piece, drag, rots)}
              onPointerDown={(event) => onPointerDown(event, piece)}
              onPointerMove={(event) => drag && setDrag((current) => current && ({ ...current, x: event.clientX, y: event.clientY }))}
              onPointerUp={onPointerUp}
            >
              <svg viewBox="0 0 100 100"><ShapeSvg shape={piece.shape} color={piece.color} /></svg>
            </button>
            {piece.spin && (
              <button
                type="button"
                className="turn"
                data-testid={`turn-${piece.id}`}
                onClick={() => setRots((current) => ({ ...current, [piece.id]: ((current[piece.id] || 0) + 90) % 360 }))}
              >
                ↻
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
