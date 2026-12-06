import { useRef, useState } from 'react';
import { shortestPath, walkable } from '@shared/maze.js';
import { Picture } from '../Picture.jsx';
import { Shape } from '../Shape.jsx';
import { usePlay } from '../PlaySession.jsx';

function ChoiceButton({ id, wrongId, disabled, onPick, children }) {
  return (
    <button
      type="button"
      className={wrongId === String(id) ? 'choice wrong' : 'choice'}
      data-testid={`choice-${id}`}
      disabled={disabled}
      onClick={() => onPick(id)}
    >
      {children}
    </button>
  );
}

function Odd({ puzzle, pick, wrongId, disabled }) {
  return (
    <div className={`choices c${puzzle.items.length}`}>
      {puzzle.items.map((item) => (
        <ChoiceButton key={item.id} id={item.id} wrongId={wrongId} disabled={disabled} onPick={pick}>
          {item.picture ? <Picture name={item.picture} /> : (
            <Shape type={item.shape} color={item.color} size={item.size || 'md'} />
          )}
        </ChoiceButton>
      ))}
    </div>
  );
}

function Sequence({ puzzle, pick, wrongId, disabled }) {
  return (
    <div className="play-layout">
      <div className="sequence">
        {puzzle.sequence.map((item, index) => (
          <span key={index} className="num-box plain">
            <Shape type={item.shape} color={item.color} size={item.size || 'md'} count={item.count || 1} turn={item.turn || 0} />
          </span>
        ))}
        <span className="num-box mystery">?</span>
      </div>
      <div className={`choices c${puzzle.choices.length}`}>
        {puzzle.choices.map((item) => (
          <ChoiceButton key={item.id} id={item.id} wrongId={wrongId} disabled={disabled} onPick={pick}>
            <Shape type={item.shape} color={item.color} size={item.size || 'md'} count={item.count || 1} turn={item.turn || 0} />
          </ChoiceButton>
        ))}
      </div>
    </div>
  );
}

function Maze({ puzzle, solve, hintCount }) {
  const grid = puzzle.grid;
  const start = (() => {
    for (let y = 0; y < grid.length; y += 1) {
      const x = grid[y].indexOf('S');
      if (x >= 0) return { x, y };
    }
    return { x: 1, y: 1 };
  })();
  const pos = useRef(start);
  const [at, setAt] = useState(start);
  const [trail, setTrail] = useState([`${start.x},${start.y}`]);
  const gridRef = useRef(null);
  const done = useRef(false);

  function commit(x, y) {
    pos.current = { x, y };
    setAt({ x, y });
    setTrail((list) => [...list, `${x},${y}`]);
    if (grid[y][x] === 'E' && !done.current) {
      done.current = true;
      solve({ wrongTries: 0, drag: true });
    }
  }

  function step(x, y) {
    const cur = pos.current;
    if (x === cur.x && y === cur.y) return;
    if (!walkable(grid, x, y)) return;
    const dist = Math.abs(x - cur.x) + Math.abs(y - cur.y);
    if (dist === 1) commit(x, y);
    else if (dist === 2 && (x === cur.x || y === cur.y)) {
      const mx = cur.x + Math.sign(x - cur.x);
      const my = cur.y + Math.sign(y - cur.y);
      if (walkable(grid, mx, my)) {
        commit(mx, my);
        commit(x, y);
      }
    }
  }

  function fromEvent(event) {
    const rect = gridRef.current.getBoundingClientRect();
    const x = Math.min(grid[0].length - 1, Math.max(0, Math.floor((event.clientX - rect.left) / (rect.width / grid[0].length))));
    const y = Math.min(grid.length - 1, Math.max(0, Math.floor((event.clientY - rect.top) / (rect.height / grid.length))));
    step(x, y);
  }

  const hintCell = (() => {
    if (!hintCount) return null;
    const copy = grid.map((row, y) => row.split('').map((ch, x) => (x === pos.current.x && y === pos.current.y ? 'S' : ch === 'S' ? ' ' : ch)).join(''));
    const path = shortestPath(copy);
    return path && path[1] ? path[1] : null;
  })();

  return (
    <div
      className="maze"
      data-testid="maze"
      ref={gridRef}
      style={{ gridTemplateColumns: `repeat(${grid[0].length}, 1fr)` }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        fromEvent(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture?.(event.pointerId)) fromEvent(event);
      }}
    >
      {grid.map((row, y) => [...row].map((cell, x) => {
        const here = at.x === x && at.y === y;
        const hint = hintCell && hintCell.x === x && hintCell.y === y;
        const walked = trail.includes(`${x},${y}`);
        return (
          <div key={`${x}-${y}`} className={`maze-cell ${cell === '#' ? 'wall' : 'path'} ${walked ? 'walked' : ''} ${hint ? 'hinted' : ''}`}>
            {here && <span className="maze-hero">▣</span>}
            {cell === 'E' && !here && <span className="maze-star">★</span>}
          </div>
        );
      }))}
    </div>
  );
}

export function LogicGame() {
  const { puzzle, pick, solve, disabled, wrongId, hintCount } = usePlay();
  if (puzzle.kind === 'maze') return <Maze puzzle={puzzle} solve={solve} hintCount={hintCount} />;
  if (puzzle.kind === 'sequence') return <Sequence puzzle={puzzle} pick={pick} wrongId={wrongId} disabled={disabled} />;
  if (puzzle.kind === 'shadow') {
    return (
      <div className="play-layout">
        <div className="prompt-card shadow-card">
          <Picture name={puzzle.picture} silhouette />
        </div>
        <div className={`choices c${puzzle.choices.length}`}>
          {puzzle.choices.map((name) => (
            <ChoiceButton key={name} id={name} wrongId={wrongId} disabled={disabled} onPick={pick}>
              <Picture name={name} />
            </ChoiceButton>
          ))}
        </div>
      </div>
    );
  }
  if (puzzle.kind === 'who') {
    return (
      <div className={`choices c${puzzle.choices.length}`}>
        {puzzle.choices.map((item) => (
          <ChoiceButton key={item.id} id={item.id} wrongId={wrongId} disabled={disabled} onPick={pick}>
            <Picture name={item.picture} />
          </ChoiceButton>
        ))}
      </div>
    );
  }
  return <Odd puzzle={puzzle} pick={pick} wrongId={wrongId} disabled={disabled} />;
}
