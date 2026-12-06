import { useCallback, useEffect, useRef, useState } from 'react';
import { Character } from './chars.jsx';
import { RebusBook } from './RebusBook.jsx';
import { PosRebus } from './PosRebus.jsx';
import { say, stop, keysAvailable, textFor, pickVariant, frameKey, allRecorded } from './voice.js';
import { playOk, playNo, playTap } from '../sounds.js';
import {
  SECS, SEC_INFO, TIERS, SESSION_TASKS, TIME_CAP, BONUS_TIME, BONUS_TASKS, SCALE_MAX, FINAL_FROM, MAXL,
  pickTask, adapt, fastFor, taskScore, nextTier, nearNext,
} from './engine.js';

const KIND_ICON = { rebus: '🧩', math: '🔢', logic: '🤔', jigsaw: '🧱' };
// new task kinds start very easy: the first time(s) a kind appears for this child it comes at its lowest level, then normal adaptive levels
const INTRO = { seat: 2, trick: 1, latin: 1, path: 1, diff: 1, scale: 1 };
function kindCounts() { try { return JSON.parse(localStorage.getItem('mark2-kinds') || '{}') || {}; } catch { return {}; } }
function introPick(pool, sec, seen, prefer) {
  const m = kindCounts(); const list = pool[sec] || [];
  const need = (x) => INTRO[x] && (m[x] || 0) < INTRO[x] && list.some((t) => t.k === x && !seen.has(t.id));
  const k = need(prefer) ? prefer : Object.keys(INTRO).find((x) => (m[x] || 0) < INTRO[x] && list.some((t) => t.k === x && !seen.has(t.id)));
  if (!k) return null;
  const of = list.filter((t) => t.k === k && !seen.has(t.id));
  const minL = Math.min(...of.map((t) => t.lvl));
  let c = of.filter((t) => t.lvl === minL + (m[k] || 0)); if (!c.length) c = of.filter((t) => t.lvl === minL);
  return c[Math.floor(Math.random() * c.length)];
}
function countKind(k) { if (!INTRO[k]) return; const m = kindCounts(); m[k] = (m[k] || 0) + 1; try { localStorage.setItem('mark2-kinds', JSON.stringify(m)); } catch { /* ignore */ } }

function Token({ t, size }) {
  if (t === '?') return <span className="tok tq" style={{ fontSize: size }}>?</span>;
  const op = /^[+−=→×:<>]$/.test(t) || /→/.test(t);
  return <span className={`tok${op ? ' op' : ''}`} style={{ fontSize: op ? size * 0.8 : size }}>{t}</span>;
}
function ShowRows({ task }) {
  const rows = task.show || [];
  const maxLen = Math.max(1, ...rows.map((r) => r.reduce((n, t) => n + [...t].length, 0)));
  const long = (task.text || '').length > 110;
  const size = Math.min(long ? 62 : rows.length >= 5 ? 66 : rows.length === 4 ? 72 : rows.length === 3 ? 88 : 110, Math.max(34, Math.round(520 / Math.max(3, maxLen * 0.9))));
  if (task.k === 'odd') return <div className="show"><div className="trow"><span className="tok" style={{ fontSize: 90 }}>👀</span></div></div>;
  if (task.k === 'more' || task.k === 'less') return <div className="show"><div className="trow"><span className="tok" style={{ fontSize: 90 }}>{task.k === 'more' ? '⬆️' : '⬇️'}</span></div></div>;
  return (
    <div className="show">
      {rows.map((r, i) => <div className="trow" key={i}>{r.map((t, j) => <Token key={j} t={t} size={size} />)}</div>)}
      {task.text && <div className={`wptext${long ? ' long' : ''}`}>{task.text}</div>}
    </div>
  );
}
function optSize(task) {
  const n = Math.max(...task.opts.map((o) => [...o].length));
  return n <= 2 ? 78 : n <= 4 ? 54 : n <= 8 ? 40 : 30;
}
function mmss(sec) { const s = Math.max(0, Math.floor(sec)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

const newId = () => (crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);
// progress snapshot of the game so far: kept on the server as an unfinished game until the final session (same id) replaces it
function sendProgress(body, beacon) {
  try {
    const data = JSON.stringify(body);
    if (beacon && navigator.sendBeacon && navigator.sendBeacon('/api/v2/progress', new Blob([data], { type: 'application/json' }))) return;
    fetch('/api/v2/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: data, keepalive: true }).catch(() => {});
  } catch { /* ignore */ }
}
export function Play({ pool, who, name, levels0, bookDone0 = 0, onFinish }) {
  const [idx, setIdx] = useState(0);
  const [task, setTask] = useState(null);
  const [wrongSet, setWrongSet] = useState([]);
  const [hintText, setHintText] = useState('');
  const [hintCount, setHintCount] = useState(0);
  const [mood, setMood] = useState('idle');
  const [coins, setCoins] = useState(0);
  const [pop, setPop] = useState(null);
  const [bubble, setBubble] = useState('');
  const [banner, setBanner] = useState(null);
  const [locked, setLocked] = useState(false);
  const [left, setLeft] = useState(TIME_CAP);
  const [bonusLeft, setBonusLeft] = useState(0);
  const [bonusUsed, setBonusUsed] = useState(false);
  const [ending, setEnding] = useState(false);
  const [ask, setAsk] = useState(false);
  const [quit, setQuit] = useState(false);
  const R = useRef({
    seen: new Set(), levels: Object.fromEntries(SECS.map((s) => [s, { level: levels0[s] || 1, up: 0, down: 0 }])),
    stats: Object.fromEntries(SECS.map((s) => [s, { done: 0, first: 0, second: 0, wrong: 0, skipped: 0, hints: 0, ms: 0, coins: 0 }])),
    t0: Date.now(), cap: TIME_CAP, taskStart: 0, wrong: 0, hint: false, coins: 0, idx: 0, over: false, bonusLeft: 0, bonusRounds: 0, log: [], asked: false,
    books: 0, lastK: {}, wrongs: [], finalSaid: false, quitFlag: false, byTimer: false, tierSeen: 0, sid: newId(), ts0: new Date().toISOString(),
  });
  const snapshot = useCallback(() => {
    const r = R.current;
    return { id: r.sid, ts: r.ts0, char: who, charName: name, coins: r.coins, tier: null, tasks: r.log.length, durationSec: Math.round((Date.now() - r.t0) / 1000), bonusRounds: r.bonusRounds, bySection: r.stats, levels: Object.fromEntries(SECS.map((s) => [s, r.levels[s].level])), complete: false, quit: false, byTimer: false, bookTasks: r.books, ver: 4, log: r.log };
  }, [who, name]);
  useEffect(() => {
    const away = () => { const r = R.current; if (!r.over && r.log.length && document.visibilityState === 'hidden') sendProgress(snapshot(), true); };
    const hide = () => { const r = R.current; if (!r.over && r.log.length) sendProgress(snapshot(), true); };
    document.addEventListener('visibilitychange', away); window.addEventListener('pagehide', hide);
    return () => { document.removeEventListener('visibilitychange', away); window.removeEventListener('pagehide', hide); };
  }, [snapshot]);
  const nPraise = useRef(keysAvailable(who, 'praise', 16) || 0);
  const nTry = useRef(keysAvailable(who, 'try', 6) || 0);
  const nHint = useRef(keysAvailable(who, 'hint', 4) || 0);

  const finish = useCallback((quitFlag = false) => {
    if (R.current.over) return; R.current.over = true; stop();
    const r = R.current;
    onFinish({
      sid: r.sid, log: r.log, coins: r.coins, tasks: r.log.length, stats: r.stats, levels: Object.fromEntries(SECS.map((s) => [s, r.levels[s].level])),
      durationSec: Math.round((Date.now() - r.t0) / 1000), bonusRounds: r.bonusRounds, bookTasks: r.books,
      complete: !quitFlag && r.idx >= SESSION_TASKS && r.bonusLeft <= 0 && !r.byTimer, quit: quitFlag, byTimer: r.byTimer,
    });
  }, [onFinish]);

  const speakTask = useCallback((t) => {
    if (t.k === 'book' || t.k === 'pos') return;
    let parts = (t.say || [t.k]).map((k) => (typeof k === 'string' ? `narr/${t.k === k || k === t.say?.[0] ? pickVariant(k) : k}` : k));
    // one voice: if the spoken task text is not recorded yet, read only that text (one voice), never half kitten / half device
    if (!allRecorded(parts, who) && parts.some((p) => typeof p === 'object' && p.text)) parts = parts.filter((p) => typeof p === 'object');
    const fk = !t.repeat && Math.random() < 0.35 && allRecorded(parts, who) ? frameKey() : null;
    say(fk ? [`narr/${fk}`, ...parts] : parts, who);
  }, [who]);

  const wrapUp = useCallback(() => {
    const r = R.current;
    if (r.over) return;
    if (r.bonusRounds === 0 && nearNext(r.coins)) { setAsk(true); say(['narr/bonus'], who); } else setEnding(true);
  }, [who]);

  const loadNext = useCallback(() => {
    const r = R.current;
    if (r.over) return;
    if (r.bonusLeft <= 0 && r.idx >= SESSION_TASKS) { wrapUp(); return; }
    let t; let sec;
    if (r.bonusLeft > 0) {
      r.bonusLeft -= 1; setBonusLeft(r.bonusLeft); sec = SECS[Math.floor(Math.random() * 4)];
      t = { ...pickTask(pool, sec, 4, r.seen, true, r.lastK[sec]), sec, bonus: true };
    } else {
      sec = SECS[r.idx % 4];
      let base = pickTask(pool, sec, r.levels[sec].level, r.seen, false, r.lastK[sec]);
      const intro = introPick(pool, sec, r.seen, base.k);
      if (intro && (intro.k === base.k || (r.idx >= 4 && Math.random() < 0.4))) base = intro; // a new kind is first met at its easiest level
      t = { ...base, sec };
      countKind(t.k);
      r.idx += 1; setIdx(r.idx);
      if (r.idx === FINAL_FROM + 1 && !r.finalSaid) {
        r.finalSaid = true; setBanner({ icon: '🔥', name: 'Финальный рывок!' }); setTimeout(() => setBanner(null), 2800);
        say(['narr/final_start'], who); setMood('party'); setTimeout(() => setMood('idle'), 2500);
      }
    }
    r.lastK[sec] = t.k; r.seen.add(t.id); r.wrong = 0; r.wrongs = []; r.hint = false; r.taskStart = Date.now();
    const bk = t.k === 'book' || t.k === 'pos';
    t.guided = bk && bookDone0 + r.books < 3;
    if (bk) r.books += 1;
    setTask(t); setWrongSet([]); setHintText(''); setHintCount(0); setLocked(false); setMood('idle'); setPop(null); setBubble('');
    if (!bk) setTimeout(() => { if (!R.current.over) speakTask(t); }, r.finalSaid && r.idx === FINAL_FROM + 1 ? 3200 : 350);
  }, [pool, speakTask, wrapUp, who, bookDone0]);

  useEffect(() => { loadNext(); return () => stop(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const iv = setInterval(() => {
      const r = R.current; const rest = r.cap - (Date.now() - r.t0) / 1000; setLeft(rest);
      if (rest <= 0 && !r.over && !r.asked) { r.asked = true; r.byTimer = true; wrapUp(); }
    }, 500);
    return () => clearInterval(iv);
  }, [wrapUp]);
  useEffect(() => { if (ending) { say(['narr/timeup'], who); const t = setTimeout(() => finish(false), 1300); return () => clearTimeout(t); } return undefined; }, [ending]); // eslint-disable-line react-hooks/exhaustive-deps

  function record(res) {
    const r = R.current; const sec = task.sec; const st = r.stats[sec];
    const score = taskScore(res);
    st.done += 1; st.coins += score; st.wrong += res.wrong; st.ms += res.ms; if (res.hint) st.hints += 1;
    if (res.skipped) st.skipped += 1; else if (res.wrong === 0 && !res.hint) st.first += 1; else st.second += 1;
    if (!task.bonus) r.levels[sec] = { ...r.levels[sec], ...adapt(r.levels[sec], res, fastFor(task.lvl, sec), MAXL[sec] || 4, sec) };
    r.log.push({ id: task.id, sec, lvl: task.lvl, k: task.k, ...res, score, wr: r.wrongs.slice(0, 6) });
    if (r.log.length % 5 === 0) sendProgress(snapshot(), false);
    return score;
  }
  function solved() {
    const r = R.current;
    setLocked(true);
    const res = { wrong: r.wrong, hint: r.hint, skipped: false, ms: (window.__ansAt || Date.now()) - r.taskStart, firstTry: r.wrong === 0 };
    window.__ansAt = 0;
    const score = record(res);
    const before = r.coins; r.coins += score; setCoins(r.coins);
    setMood('happy'); playOk(); setPop(score > 0 ? `+${score}` : '0');
    const crossed = TIERS.filter((t) => before < t.at && r.coins >= t.at).pop();
    let sayP; let advance = task.k === 'book' || task.k === 'pos' ? 300 : 2300; // normal tasks: the right answer stays highlighted a little longer
    if (crossed && TIERS.indexOf(crossed) >= r.tierSeen) {
      r.tierSeen = TIERS.indexOf(crossed) + 1;
      setBanner({ icon: crossed.icon, name: 'Ты на пути к призу! Доиграй до конца' }); setTimeout(() => setBanner(null), 3400);
      setMood('party'); sayP = say(['narr/keep_going'], who); advance = 3400;
    } else if (task.k === 'book' || task.k === 'pos') {
      sayP = Promise.resolve(); setBubble(''); // the reveal sentence was the praise
    } else {
      const i = nPraise.current ? Math.floor(Math.random() * nPraise.current) : -1;
      if (i >= 0) { setBubble(textFor(who, `praise${i}`) || ''); sayP = say([`praise${i}`], who); } else { setBubble('Молодец!'); sayP = say([{ text: 'Молодец!' }], who); }
    }
    Promise.all([Promise.race([sayP, sleep(advance + 3000)]), sleep(advance)]).then(() => { if (!R.current.over) loadNext(); });
  }
  function wrongTap() {
    const r = R.current; r.wrong += 1; playNo(); setPop('−1'); setMood('cheer');
    const i = nTry.current ? Math.floor(Math.random() * nTry.current) : -1;
    say([i >= 0 ? `try${i}` : { text: 'Попробуй ещё!' }], who).then(() => setMood('idle'));
    setTimeout(() => setPop(null), 1100);
  }
  function pick(i) {
    if (locked || ending) return;
    if (wrongSet.includes(i)) return;
    if (i === task.ans || task.acc?.includes(i)) solved(); else { R.current.wrongs.push(String(task.opts[i]).slice(0, 12)); setWrongSet((s) => [...s, i]); wrongTap(); }
  }
  function hint() {
    if (locked || !task) return;
    const r = R.current; r.hint = true; setMood('think');
    if (task.k === 'book' || task.k === 'pos') { setHintCount((c) => c + 1); setTimeout(() => setMood('idle'), 1500); return; }
    setHintText(task.hint || '');
    const intro = nHint.current ? `hint${Math.floor(Math.random() * nHint.current)}` : { text: 'Подсказка!' };
    const hp = { key: `hints/${task.hk}`, text: task.hint || '' };
    say(allRecorded([intro, hp], who) ? [intro, hp] : [hp], who).then(() => setMood('idle'));
  }
  function skip() {
    if (locked || !task) return;
    const r = R.current; setLocked(true);
    record({ wrong: r.wrong, hint: r.hint, skipped: true, ms: Date.now() - r.taskStart, firstTry: false });
    stop();
    if (task.k === 'book' || task.k === 'pos') loadNext(); else setTimeout(() => { if (!R.current.over) loadNext(); }, 1900); // show the right answer briefly
  }
  function bonus() {
    const r = R.current;
    r.asked = false; r.byTimer = false; setAsk(false); r.bonusRounds += 1; r.cap += BONUS_TIME; r.bonusLeft = BONUS_TASKS; setBonusLeft(BONUS_TASKS); setBonusUsed(true);
    say(['narr/bonus_go'], who);
    if (r.idx >= SESSION_TASKS || locked || ask) loadNext();
  }
  const near = nearNext(coins);
  const showBonus = near && !bonusUsed && bonusLeft === 0 && !ask;
  const final = idx > FINAL_FROM && !task?.bonus;
  if (!task) return null;
  const isBook = task.k === 'book' || task.k === 'pos';
  const cols = isBook ? 1 : task.opts.length <= 3 ? task.opts.length : task.opts.length >= 5 ? 3 : 2;
  return (
    <div className="v2-play">
      <div className={`topbar${final ? ' final' : ''}`}>
        <button type="button" className="v2-icon small" onClick={() => { stop(); say(['narr/quit_warn'], who); setQuit(true); }} aria-label="Выйти">✖</button>
        <div className={`prize-track${final ? ' glow' : ''}`} title="Монеты и призы в конце игры">
          <div className="coins" aria-label={`Монеты: ${coins}`}><span className="coin">🪙</span><b>{coins}</b></div>
          <div className="tierbar">
            <div className="fill" style={{ width: `${Math.min(100, (coins / SCALE_MAX) * 100)}%` }} />
            {TIERS.map((t) => <span key={t.id} className={`mark${coins >= t.at ? ' got' : ''}`} style={{ left: `${(t.at / SCALE_MAX) * 100}%` }}>{t.icon}<small>{t.at}</small></span>)}
          </div>
        </div>
        <div className={`timer${left < 120 ? ' low' : ''}`} aria-label="Время">⏱ {mmss(left)}</div>
        {showBonus && <button type="button" className="bonus-btn" onClick={bonus}>⏱ Доп время</button>}
      </div>
      <div className="stage">
        <div className="helper">
          {bubble && !pop && <div className="bubble">{bubble}</div>}
          <Character who={who} mood={final && mood === 'idle' ? 'cheer' : mood} />
          <div className="helper-name">{name}</div>
          {pop && <div className={`pop ${pop.startsWith('+') ? 'good' : pop === '0' ? 'zero' : 'v2-bad'}`}>{pop} 🪙</div>}
        </div>
        <div className="v2-board">
          <div className="board-head">
            <span className="kind">{KIND_ICON[task.sec]}</span>
            {!isBook && <button type="button" className="v2-icon" onClick={() => speakTask({ ...task, repeat: true })} aria-label="Повторить">🔊</button>}
            {!(isBook && task.guided) && <button type="button" className="v2-icon" onClick={hint} disabled={locked} aria-label="Подсказка">💡</button>}
            <button type="button" className="v2-icon" onClick={skip} disabled={locked} aria-label="Пропустить">⏭</button>
          </div>
          {isBook ? (
            task.k === 'pos' ? <PosRebus task={task} guided={task.guided} hintCount={hintCount} speak={(p) => say(p, who)} onWrong={wrongTap} onDone={solved} onMood={setMood} /> : <RebusBook task={task} guided={task.guided} hintCount={hintCount} speak={(p) => say(p, who)} onWrong={wrongTap} onDone={solved} onMood={setMood} />
          ) : (
            <>
              <ShowRows task={task} />
              {hintText && <div className="hinttext">💡 {hintText}</div>}
              <div className="opts" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
                {task.opts.map((o, i) => (
                  <button key={`${task.id}-${i}`} type="button" className={`opt${wrongSet.includes(i) ? ' v2-wrong' : ''}${locked && i === task.ans ? ' right' : ''}`} style={{ fontSize: optSize(task) }} onClick={() => { playTap(); pick(i); }}>{o}</button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      {banner && <div className="prize-banner"><div className="pb-in"><div className="pb-icon">{banner.icon}</div><div>{banner.name}</div></div></div>}
      {ask && <div className="prize-banner"><div className="pb-in"><div className="pb-icon">🎯</div><div>Ещё чуть-чуть до приза!</div><div className="pb-row"><button type="button" className="v2-btn" onClick={bonus}>⏱ Доп время</button><button type="button" className="v2-btn alt" onClick={() => { setAsk(false); setEnding(true); }}>Хватит</button></div></div></div>}
      {quit && <div className="prize-banner"><div className="pb-in"><div className="pb-icon">🎁</div><div>Приз ты получишь, только если доиграешь до конца. Выйти?</div><div className="pb-row"><button type="button" className="v2-btn go" onClick={() => setQuit(false)}>Играть дальше</button><button type="button" className="v2-btn alt" onClick={() => { setQuit(false); finish(true); }}>Выйти</button></div></div></div>}
      {ending && <div className="prize-banner"><div className="pb-in"><div className="pb-icon">⏰</div><div>Время вышло!</div></div></div>}
    </div>
  );
}
