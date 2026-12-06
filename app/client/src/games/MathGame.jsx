import { Picture } from '../Picture.jsx';
import { usePlay } from '../PlaySession.jsx';

function Cluster({ picture, count, eaten = 0, tiny = false }) {
  return (
    <div className={tiny ? 'cluster tiny' : 'cluster'}>
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className={index >= count - eaten ? 'bitten' : ''}>
          <Picture name={picture} />
        </span>
      ))}
    </div>
  );
}

function Numbers({ choices, pick, wrongId, disabled }) {
  return (
    <div className={`choices c${Math.min(4, choices.length)}`}>
      {choices.map((number) => (
        <button
          key={number}
          type="button"
          className={wrongId === String(number) ? 'choice num wrong' : 'choice num'}
          data-testid={`choice-${number}`}
          disabled={disabled}
          onClick={() => pick(number)}
        >
          {number}
        </button>
      ))}
    </div>
  );
}

function Sides({ puzzle, pick, wrongId, disabled }) {
  return (
    <div className="sides">
      {['left', 'right'].map((side) => (
        <button
          key={side}
          type="button"
          className={wrongId === side ? 'choice side wrong' : 'choice side'}
          data-testid={`choice-${side}`}
          disabled={disabled}
          onClick={() => pick(side)}
        >
          <Cluster picture={puzzle.picture} count={puzzle[side]} tiny={puzzle[side] > 6} />
        </button>
      ))}
      {puzzle.allowSame && (
        <button type="button" className={wrongId === 'same' ? 'choice num wrong' : 'choice num'} data-testid="choice-same" disabled={disabled} onClick={() => pick('same')}>=</button>
      )}
    </div>
  );
}

function Scale({ left, right }) {
  const tilt = left === right ? 0 : left > right ? -8 : 8;
  return (
    <svg viewBox="0 0 220 120" className="scale" aria-hidden="true">
      <polygon points="110,28 98,18 122,18" fill="#C4844A" stroke="#3B2A1A" strokeWidth="3" />
      <rect x="104" y="28" width="12" height="70" fill="#C4844A" stroke="#3B2A1A" strokeWidth="3" />
      <g style={{ transform: `rotate(${tilt}deg)`, transformOrigin: '110px 36px' }}>
        <rect x="24" y="32" width="172" height="8" rx="3" fill="#8A5A34" />
        <path d="M28 40 L48 78 H8 Z" fill="#F6D38A" stroke="#3B2A1A" strokeWidth="3" />
        <path d="M192 40 L212 78 H172 Z" fill="#F6D38A" stroke="#3B2A1A" strokeWidth="3" />
      </g>
    </svg>
  );
}

export function MathGame() {
  const { puzzle, pick, disabled, wrongId } = usePlay();
  if (puzzle.kind === 'count') {
    return (
      <div className="play-layout">
        <Cluster picture={puzzle.picture} count={puzzle.count} tiny={puzzle.count > 6} />
        <Numbers choices={puzzle.choices} pick={pick} wrongId={wrongId} disabled={disabled} />
      </div>
    );
  }
  if (puzzle.kind === 'more' || puzzle.kind === 'heavier') {
    return (
      <div className="play-layout">
        <div>
          {puzzle.kind === 'heavier' && <Scale left={puzzle.left} right={puzzle.right} />}
          <Sides puzzle={puzzle} pick={pick} wrongId={wrongId} disabled={disabled} />
        </div>
      </div>
    );
  }
  if (puzzle.kind === 'add') {
    return (
      <div className="play-layout">
        <div className="sum">
          <Cluster picture={puzzle.picture} count={puzzle.left} tiny />
          <span className="plus">+</span>
          <Cluster picture={puzzle.picture} count={puzzle.right} tiny />
        </div>
        <Numbers choices={puzzle.choices} pick={pick} wrongId={wrongId} disabled={disabled} />
      </div>
    );
  }
  if (puzzle.kind === 'sub') {
    return (
      <div className="play-layout">
        <Cluster picture={puzzle.picture} count={puzzle.total} eaten={puzzle.remove} tiny={puzzle.total > 6} />
        <Numbers choices={puzzle.choices} pick={pick} wrongId={wrongId} disabled={disabled} />
      </div>
    );
  }
  if (puzzle.kind === 'pattern') {
    return (
      <div className="play-layout">
        <div className="sequence">
          {puzzle.sequence.map((number, index) => <span key={index} className="num-box">{number}</span>)}
          <span className="num-box mystery">?</span>
        </div>
        <Numbers choices={puzzle.choices} pick={pick} wrongId={wrongId} disabled={disabled} />
      </div>
    );
  }
  if (puzzle.kind === 'balance') {
    return (
      <div className="play-layout">
        <div>
          <Scale left={puzzle.left} right={puzzle.right} />
          <div className="sum">
            <Cluster picture={puzzle.picture} count={puzzle.left} tiny />
            <Cluster picture={puzzle.picture} count={puzzle.right} tiny />
            <span className="num-box mystery">?</span>
          </div>
        </div>
        <Numbers choices={puzzle.choices} pick={pick} wrongId={wrongId} disabled={disabled} />
      </div>
    );
  }
  if (puzzle.kind === 'count-some') {
    return (
      <div className="play-layout">
        <div className="cluster">
          {puzzle.items.map((name, index) => <Picture key={index} name={name} />)}
        </div>
        <Numbers choices={puzzle.choices} pick={pick} wrongId={wrongId} disabled={disabled} />
      </div>
    );
  }
  return (
    <div className="play-layout">
      <div className="sum">
        {(puzzle.visual || []).map((group, index) => (
          <Cluster key={index} picture={group.picture} count={group.count} eaten={group.eaten ? group.count : 0} tiny />
        ))}
      </div>
      <Numbers choices={puzzle.choices} pick={pick} wrongId={wrongId} disabled={disabled} />
    </div>
  );
}
