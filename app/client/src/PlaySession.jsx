import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { applyResult } from '@shared/adapt.js';
import { useLang } from './i18n.jsx';
import { enqueue } from './api.js';
import { choosePuzzle, takeArm } from './choose.js';
import { hintOf, promptOf, revealOf } from './text.js';
import { oops, praise, speak } from './speech.js';
import { playNo, playOk } from './sounds.js';
import { Mascot } from './Mascot.jsx';
import { RebusGame } from './games/RebusGame.jsx';
import { MathGame } from './games/MathGame.jsx';
import { LogicGame } from './games/LogicGame.jsx';
import { JigsawGame } from './games/JigsawGame.jsx';

const PlayContext = createContext(null);
export function usePlay() {
  return useContext(PlayContext);
}

function readStars() {
  return Number(localStorage.getItem('boxy-stars') || 0);
}

export function PlaySession({ type, adapt, setAdapt, onHome }) {
  const { lang, t } = useLang();
  const adaptRef = useRef(adapt);
  adaptRef.current = adapt;
  const puzzleRef = useRef(null);
  const levelRef = useRef(1);
  const [round, setRound] = useState(() => {
    const armed = takeArm(type);
    const level = adapt.types[type]?.level || 1;
    const puzzle = armed ? armed.puzzle : choosePuzzle(type, lang, level);
    puzzleRef.current = puzzle;
    levelRef.current = armed?.level || level;
    return { puzzle, level: levelRef.current };
  });
  const [phase, setPhase] = useState('play');
  const [wrongId, setWrongId] = useState(null);
  const [hintCount, setHintCount] = useState(0);
  const [change, setChange] = useState(null);
  const [stars, setStars] = useState(readStars);
  const [activity, setActivity] = useState(0);
  const settled = useRef(false);
  const started = useRef(Date.now());
  const tries = useRef(0);
  const hintUsed = useRef(false);
  const replayUsed = useRef(false);
  const solvedCount = useRef(0);

  function persist(types) {
    adaptRef.current = { types };
    setAdapt({ types });
    localStorage.setItem('boxy-adapt', JSON.stringify({ types }));
  }

  function snapshot() {
    const row = adaptRef.current.types[type];
    return {
      [type]: {
        level: row.level,
        streak: row.streak,
        missStreak: row.missStreak,
        seq: row.seq,
      },
    };
  }

  function send(fields) {
    const puzzle = puzzleRef.current;
    if (!puzzle) return;
    enqueue({
      events: [{
        id: crypto.randomUUID(),
        ts: new Date().toISOString(),
        localDay: new Date().toLocaleDateString('en-CA'),
        kind: 'attempt',
        gameType: type,
        puzzleId: puzzle.id,
        level: levelRef.current,
        roundId: puzzle.roundId,
        timeMs: Math.min(600000, Date.now() - started.current),
        tries: tries.current,
        hintUsed: hintUsed.current,
        replayUsed: replayUsed.current,
        selfChosen: true,
        lang,
        final: false,
        wrongTries: 0,
        ...fields,
      }],
      progress: snapshot(),
    });
  }

  function applyAdapt(outcome, wrongTries, drag) {
    const current = adaptRef.current.types[type];
    const next = applyResult(current, {
      outcome,
      level: levelRef.current,
      timeMs: Date.now() - started.current,
      hintUsed: hintUsed.current,
      wrongTries,
      drag,
    });
    const types = {
      ...adaptRef.current.types,
      [type]: { ...current, level: next.level, streak: next.streak, missStreak: next.missStreak, seq: next.seq, locked: current.locked, enabled: current.enabled },
    };
    persist(types);
    return next.change;
  }

  function openRound(puzzle, level) {
    settled.current = false;
    started.current = Date.now();
    tries.current = 0;
    hintUsed.current = false;
    replayUsed.current = false;
    puzzleRef.current = puzzle;
    levelRef.current = level;
    setWrongId(null);
    setHintCount(0);
    setChange(null);
    setPhase('play');
    setRound({ puzzle, level });
    setActivity((value) => value + 1);
  }

  useEffect(() => {
    if (!round || phase !== 'play') return undefined;
    const wait = type === 'jigsaw' || round.puzzle.kind === 'maze' ? 180000 : 90000;
    const timer = window.setTimeout(() => abandon(), wait);
    return () => window.clearTimeout(timer);
  }, [round?.puzzle.roundId, phase, activity]);

  useEffect(() => {
    let timer;
    function onHide() {
      if (document.hidden) timer = window.setTimeout(() => abandon(), 20000);
      else window.clearTimeout(timer);
    }
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.clearTimeout(timer);
    };
  }, [round?.puzzle.roundId, phase]);

  function abandon() {
    if (settled.current || phase !== 'play') return;
    settled.current = true;
    send({ outcome: 'abandoned', final: true, wrongTries: tries.current });
    const moved = applyAdapt('abandoned', tries.current, false);
    setChange(moved);
    setPhase('abandon');
  }

  function pick(value) {
    if (settled.current) return;
    const puzzle = puzzleRef.current;
    const good = String(value) === String(puzzle.answer);
    tries.current += 1;
    if (good) {
      settled.current = true;
      const wrongTries = tries.current - 1;
      const moved = applyAdapt('correct', wrongTries, false);
      send({ outcome: 'correct', final: true, wrongTries, tries: tries.current });
      solvedCount.current += 1;
      const gained = readStars() + 1;
      localStorage.setItem('boxy-stars', String(gained));
      setStars(gained);
      playOk();
      const line = praise(lang) + (moved === 'up' ? ` ${t.levelUp}` : '');
      speak(line, lang);
      setChange(moved);
      setPhase(solvedCount.current >= 4 ? 'rest' : 'success');
    } else {
      setWrongId(String(value));
      send({ outcome: 'incorrect', final: false, wrongTries: tries.current, tries: tries.current });
      playNo();
      if (tries.current === 1) speak(oops(lang), lang);
    }
  }

  function solve({ wrongTries = 0, drag = true } = {}) {
    if (settled.current) return;
    settled.current = true;
    tries.current = wrongTries + 1;
    const moved = applyAdapt('correct', wrongTries, drag);
    send({ outcome: 'correct', final: true, wrongTries, tries: tries.current });
    solvedCount.current += 1;
    const gained = readStars() + 1;
    localStorage.setItem('boxy-stars', String(gained));
    setStars(gained);
    playOk();
    speak(praise(lang) + (moved === 'up' ? ` ${t.levelUp}` : ''), lang);
    setChange(moved);
    setPhase(solvedCount.current >= 4 ? 'rest' : 'success');
  }

  function noteMiss() {
    tries.current += 1;
    playNo();
    if (tries.current === 1) speak(oops(lang), lang);
  }

  function replay() {
    replayUsed.current = true;
    setActivity((value) => value + 1);
    speak(promptOf(puzzleRef.current, lang), lang);
  }

  function hint() {
    hintUsed.current = true;
    setHintCount((count) => count + 1);
    setActivity((value) => value + 1);
    const text = hintCount >= 1 ? revealOf(puzzleRef.current, lang) : hintOf(puzzleRef.current, lang);
    speak(text || revealOf(puzzleRef.current, lang), lang);
  }

  function skip() {
    if (settled.current) return;
    settled.current = true;
    const moved = applyAdapt('skipped', tries.current, type === 'jigsaw');
    send({ outcome: 'skipped', final: true, wrongTries: tries.current });
    setChange(moved);
    const nextPuzzle = choosePuzzle(type, lang, adaptRef.current.types[type].level);
    speak(promptOf(nextPuzzle, lang), lang);
    openRound(nextPuzzle, adaptRef.current.types[type].level);
  }

  function next() {
    if (phase === 'rest') return;
    const level = adaptRef.current.types[type].level;
    const puzzle = choosePuzzle(type, lang, level);
    speak(promptOf(puzzle, lang), lang);
    openRound(puzzle, level);
  }

  function more() {
    solvedCount.current = 0;
    const level = adaptRef.current.types[type].level;
    const puzzle = choosePuzzle(type, lang, level);
    speak(promptOf(puzzle, lang), lang);
    openRound(puzzle, level);
  }

  function home() {
    if (!settled.current && phase === 'play') {
      settled.current = true;
      send({ outcome: 'abandoned', final: true, wrongTries: tries.current });
      applyAdapt('abandoned', tries.current, false);
    }
    onHome();
  }

  const api = {
    puzzle: round?.puzzle,
    level: round?.level || 1,
    phase,
    wrongId,
    disabled: phase !== 'play',
    hintCount,
    pick,
    solve,
    noteMiss,
  };

  const sticker = Math.floor(stars / 3) > Math.floor((stars - 1) / 3);

  return (
    <PlayContext.Provider value={api}>
      <div className="screen game-screen" data-testid="game" data-puzzle={round?.puzzle.id || ''} onPointerDown={() => setActivity((value) => value + 1)}>
        <header className="bar">
          <button type="button" className="icon-btn" data-testid="home-btn" aria-label={t.home} onClick={home}>
            <HomeIcon />
          </button>
          <LevelDots level={round?.level || 1} />
          <button type="button" className="icon-btn speaker" data-testid="replay" aria-label={t.replay} onClick={replay}>
            <SpeakerIcon />
          </button>
          <div className="star-count" aria-label={t.stars}>★ {stars}</div>
        </header>
        <div className="game-body">
          {round && phase === 'play' && (
            <div key={round.puzzle.roundId}>
              {type === 'rebus' && <RebusGame />}
              {type === 'math' && <MathGame />}
              {type === 'logic' && <LogicGame />}
              {type === 'jigsaw' && <JigsawGame />}
            </div>
          )}
          {round && phase !== 'play' && (
            <div className="play-layout dimmed">
              {type === 'rebus' && <RebusGame />}
              {type === 'math' && <MathGame />}
              {type === 'logic' && <LogicGame />}
              {type === 'jigsaw' && <JigsawGame />}
            </div>
          )}
        </div>
        <footer className="bar">
          <button type="button" className="icon-btn" data-testid="hint" aria-label={t.hint} onClick={hint} disabled={phase !== 'play'}>
            <LampIcon />
          </button>
          <p className="prompt-caption">{round ? promptOf(round.puzzle, lang) : ''}</p>
          <button type="button" className="icon-btn" data-testid="skip" aria-label={t.skip} onClick={skip} disabled={phase !== 'play'}>
            <SkipIcon />
          </button>
        </footer>
        {phase === 'success' && (
          <div className="overlay">
            <Confetti />
            <Mascot mood="happy" />
            <p className="overlay-title">{change === 'up' ? t.levelUp : '★'}</p>
            {sticker && <p className="overlay-title">{t.sticker}</p>}
            <button type="button" className="big-btn" data-testid="next" onClick={next}>{t.next}</button>
          </div>
        )}
        {phase === 'abandon' && (
          <div className="overlay">
            <Mascot mood="oops" />
            <p className="overlay-title">{t.abandon}</p>
            <button type="button" className="big-btn" data-testid="next" onClick={next}>{t.next}</button>
          </div>
        )}
        {phase === 'rest' && (
          <div className="overlay">
            <Confetti />
            <Mascot mood="happy" />
            <p className="overlay-title">{t.restTitle}</p>
            <p>{t.restBody}</p>
            <div className="row">
              <button type="button" className="big-btn" data-testid="more" onClick={more}>{t.more}</button>
              <button type="button" className="big-btn ghost" onClick={home}>{t.enough}</button>
            </div>
          </div>
        )}
      </div>
    </PlayContext.Provider>
  );
}

export function useStars() {
  const [stars, setStars] = useState(readStars);
  useEffect(() => {
    const on = () => setStars(readStars());
    window.addEventListener('focus', on);
    return () => window.removeEventListener('focus', on);
  }, []);
  return stars;
}

function LevelDots({ level }) {
  return (
    <div className="dots" aria-label={String(level)}>
      {[1, 2, 3, 4].map((dot) => <span key={dot} className={dot <= level ? 'dot on' : 'dot'} />)}
    </div>
  );
}

function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 16 }, (_, index) => <i key={index} style={{ left: `${(index * 6.2) % 100}%`, animationDelay: `${index * 0.04}s` }} />)}
    </div>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 22 L24 8 L40 22 V40 H30 V28 H18 V40 H8 Z" fill="#F6D38A" stroke="#3B2A1A" strokeWidth="3" strokeLinejoin="round" /></svg>
  );
}
function SpeakerIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 18 H18 L28 10 V38 L18 30 H10 Z" fill="#F5C518" stroke="#3B2A1A" strokeWidth="3" strokeLinejoin="round" /><path d="M32 16 Q40 24 32 32 M36 12 Q46 24 36 36" fill="none" stroke="#3B2A1A" strokeWidth="3" strokeLinecap="round" /></svg>
  );
}
function LampIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6 C16 6 12 14 12 20 C12 26 16 28 18 32 H30 C32 28 36 26 36 20 C36 14 32 6 24 6 Z" fill="#F5C518" stroke="#3B2A1A" strokeWidth="3" /><rect x="18" y="34" width="12" height="6" rx="2" fill="#F6D38A" stroke="#3B2A1A" strokeWidth="3" /></svg>
  );
}
function SkipIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 14 H28 V8 L42 20 L28 32 V26 H10 Z" fill="#7DCE6A" stroke="#3B2A1A" strokeWidth="3" strokeLinejoin="round" /></svg>
  );
}
