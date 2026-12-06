import { useEffect, useState } from 'react';
import { defaultSettings, GAME_TYPES } from '@shared/games.js';
import { LangProvider, useLang } from './i18n.jsx';
import { armGame } from './choose.js';
import { promptOf } from './text.js';
import { speak, warmupVoices } from './speech.js';
import { playTap, unlockAudio } from './sounds.js';
import { bindSync, enqueue } from './api.js';
import { setExtras } from './puzzles/index.js';
import { Mascot } from './Mascot.jsx';
import { Picture } from './Picture.jsx';
import { PlaySession } from './PlaySession.jsx';
import { Dashboard } from './parent/Dashboard.jsx';

const STICKERS = ['star', 'crown', 'rocket', 'moon', 'fish', 'heart', 'leaf', 'balloon', 'sun', 'cookie'];

function mergeState(local, server) {
  if (!server?.types) return local;
  const types = {};
  for (const type of GAME_TYPES) {
    const remote = server.types[type];
    const here = local.types?.[type];
    if (!here || remote.locked || (remote.seq || 0) >= (here.seq || 0)) types[type] = remote;
    else types[type] = here;
  }
  return { ...local, types };
}

function loadLocal() {
  try {
    const saved = JSON.parse(localStorage.getItem('boxy-adapt') || '');
    if (saved?.types?.rebus) return saved;
  } catch {
    // use defaults
  }
  return defaultSettings();
}

export function App() {
  return (
    <LangProvider>
      <Shell />
    </LangProvider>
  );
}

function Shell() {
  const [path, setPath] = useState(window.location.pathname);
  const [adapt, setAdapt] = useState(loadLocal);
  const [ready, setReady] = useState(false);
  const [navTick, setNavTick] = useState(0);

  useEffect(() => {
    warmupVoices();
    bindSync();
    const onPop = () => setPath(window.location.pathname);
    const onState = (event) => setAdapt((prev) => mergeState(prev, event.detail));
    window.addEventListener('popstate', onPop);
    window.addEventListener('boxy-state', onState);
    fetch('/api/state').then((res) => res.json()).then((server) => {
      setAdapt((prev) => {
        const next = mergeState(prev, server);
        localStorage.setItem('boxy-adapt', JSON.stringify(next));
        return next;
      });
    }).catch(() => {}).finally(() => setReady(true));
    fetch('/api/extras').then((res) => res.json()).then((data) => setExtras(data.puzzles || [])).catch(() => {});
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('boxy-state', onState);
    };
  }, []);

  function go(to) {
    window.history.pushState({}, '', to);
    setPath(to);
    setNavTick((value) => value + 1);
  }

  const play = path.match(/^\/play\/(rebus|math|logic|jigsaw)$/);
  void navTick;
  let screen = <Home adapt={adapt} go={go} />;
  if (!sessionStorage.getItem('boxy-hello') && !play && path !== '/parent') screen = <Hello go={go} />;
  if (play && ready) {
    screen = (
      <PlaySession
        type={play[1]}
        adapt={adapt}
        setAdapt={setAdapt}
        onHome={() => go('/')}
      />
    );
  }
  if (path === '/parent') screen = <Dashboard onHome={() => { window.location.href = '/'; }} />;

  return screen;
}

function Hello({ go }) {
  const { lang, t } = useLang();
  return (
    <div className="screen welcome">
      <Mascot mood="idle" />
      <h1>{t.helloTitle}</h1>
      <p className="lead">{t.helloBody}</p>
      <button
        type="button"
        className="big-btn"
        data-testid="hello"
        onClick={() => {
          unlockAudio();
          speak(lang === 'en' ? 'Hi, Mark! I am Boxy. Let us play.' : 'Привет, Марк! Я Коробок. Давай поиграем.', lang);
          sessionStorage.setItem('boxy-hello', '1');
          go('/');
        }}
      >
        {t.helloGo}
      </button>
    </div>
  );
}

function Home({ adapt, go }) {
  const { lang, setLang, t } = useLang();
  const stars = Number(localStorage.getItem('boxy-stars') || 0);
  const earned = Math.min(STICKERS.length, Math.floor(stars / 3));
  const enabled = GAME_TYPES.filter((type) => adapt.types[type]?.enabled !== false);

  function start(type) {
    const level = adapt.types[type]?.level || 1;
    const armed = armGame(type, lang, level);
    unlockAudio();
    playTap();
    speak(promptOf(armed.puzzle, lang), lang);
    enqueue({
      events: [{
        id: crypto.randomUUID(),
        ts: new Date().toISOString(),
        localDay: new Date().toLocaleDateString('en-CA'),
        kind: 'choice',
        gameType: type,
        lang,
      }],
    });
    go(`/play/${type}`);
  }

  return (
    <div className="screen home">
      <header className="home-top">
        <div className="langs">
          <button type="button" className={lang === 'ru' ? 'lang on' : 'lang'} data-testid="lang-ru" onClick={() => { setLang('ru'); speak('Русский', 'ru'); }}>РУ</button>
          <button type="button" className={lang === 'en' ? 'lang on' : 'lang'} data-testid="lang-en" onClick={() => { setLang('en'); speak('English', 'en'); }}>EN</button>
        </div>
        <div className="star-count">★ {stars}</div>
      </header>
      <div className="home-grid">
        <div className="hello-card">
          <Mascot />
          <div>
            <h1>{t.homeTitle}</h1>
            <p className="lead">{lang === 'en' ? 'Tap a game.' : 'Нажми игру.'}</p>
          </div>
        </div>
        <div className="game-cards">
          {enabled.map((type) => (
            <button key={type} type="button" className={`game-card ${type}`} data-testid={`game-${type}`} onClick={() => start(type)}>
              <CardArt type={type} />
              <span>{t.games[type]}</span>
            </button>
          ))}
          {!enabled.length && <p className="lead">{lang === 'en' ? 'Rest time.' : 'Время отдыха.'}</p>}
        </div>
      </div>
      <footer className="home-foot">
        <div className="stickers">
          {STICKERS.slice(0, earned).map((name) => <Picture key={name} name={name} />)}
        </div>
        <button type="button" className="parent-link" data-testid="parent-link" onClick={() => go('/parent')}>{t.parent}</button>
      </footer>
    </div>
  );
}

function CardArt({ type }) {
  if (type === 'rebus') return <Picture name="cat" />;
  if (type === 'math') return <Picture name="apple" />;
  if (type === 'logic') return <Picture name="star" />;
  return <Picture name="rocket" />;
}
