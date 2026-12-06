import { Picture } from '../Picture.jsx';
import { usePlay } from '../PlaySession.jsx';

function Tile({ ch, kind, badge }) {
  return (
    <span className={`tile ${kind || ''}`}>
      {badge && <small>{badge}</small>}
      {ch}
    </span>
  );
}

function Tiles({ puzzle }) {
  const word = Array.from(puzzle.baseWord || '');
  const letters = Array.from(puzzle.letters || '');
  if (puzzle.op === 'add-end') {
    return (
      <div className="tiles">
        {word.map((ch, index) => <Tile key={index} ch={ch} />)}
        <span className="plus">+</span>
        {letters.map((ch, index) => <Tile key={`a${index}`} ch={ch} kind="add" />)}
      </div>
    );
  }
  if (puzzle.op === 'add-start') {
    return (
      <div className="tiles">
        {letters.map((ch, index) => <Tile key={`a${index}`} ch={ch} kind="add" />)}
        <span className="plus">+</span>
        {word.map((ch, index) => <Tile key={index} ch={ch} />)}
      </div>
    );
  }
  if (puzzle.op === 'remove') {
    return (
      <div className="tiles">
        {word.map((ch, index) => <Tile key={index} ch={ch} kind={index === puzzle.index ? 'gone' : ''} />)}
      </div>
    );
  }
  if (puzzle.op === 'replace') {
    return (
      <div className="tiles">
        {word.map((ch, index) => (
          index === puzzle.index
            ? <Tile key={index} ch={puzzle.letter} kind="add" badge={ch} />
            : <Tile key={index} ch={ch} />
        ))}
      </div>
    );
  }
  if (puzzle.op === 'insert') {
    const at = puzzle.index || 0;
    return (
      <div className="tiles">
        {word.slice(0, at).map((ch, index) => <Tile key={index} ch={ch} />)}
        {letters.map((ch, index) => <Tile key={`a${index}`} ch={ch} kind="add" />)}
        {word.slice(at).map((ch, index) => <Tile key={`b${index}`} ch={ch} />)}
      </div>
    );
  }
  const head = word.slice(0, -1);
  return (
    <div className="tiles">
      {head.map((ch, index) => <Tile key={index} ch={ch} />)}
      <Tile ch={word[word.length - 1]} kind="gone" />
      <span className="plus">→</span>
      {letters.map((ch, index) => <Tile key={`a${index}`} ch={ch} kind="add" />)}
    </div>
  );
}

export function RebusGame() {
  const { puzzle, pick, disabled, wrongId } = usePlay();
  return (
    <div className="play-layout">
      <div className="prompt-card">
        <Picture name={puzzle.base} className="pic hero" />
        <Tiles puzzle={puzzle} />
      </div>
      <div className={`choices c${puzzle.choices.length}`}>
        {puzzle.choices.map((name) => (
          <button
            key={name}
            type="button"
            className={wrongId === name ? 'choice wrong' : 'choice'}
            data-testid={`choice-${name}`}
            disabled={disabled}
            onClick={() => pick(name)}
          >
            <Picture name={name} />
          </button>
        ))}
      </div>
    </div>
  );
}
