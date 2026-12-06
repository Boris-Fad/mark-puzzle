import { useEffect, useRef, useState } from 'react';
import { Character, CHARS } from './chars.jsx';
import { Play } from './Play.jsx';
import { loadManifest, say, stop, unlock, setMuted, isMuted } from './voice.js';
import { unlockAudio } from '../sounds.js';
import { warmupVoices } from '../speech.js';
import { PosRebus } from './PosRebus.jsx';
import { SECS, SEC_INFO, TIERS, defaultLevels, tierOf } from './engine.js';

const KEY = 'mark2-profile';
function loadProfile() {
  const base = { char: null, names: {}, levels: defaultLevels(), sessions: [], trophies: [], bookDone: 0, ver: 4 };
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || '');
    if (p && typeof p === 'object') { const m = { ...base, ...p }; if (p.ver !== 4) { m.levels = p.ver === 3 ? { ...defaultLevels(), ...(p.levels || {}), math: 1, rebus: 1 } : defaultLevels(); m.ver = 4; } return m; }
  } catch { /* default */ }
  return base;
}
function saveProfile(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* ignore */ } }
const uid = () => (crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);

function pushSession(body) {
  return fetch('/api/v2/sessions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.ok).catch(() => false);
}

export function V2App() {
  const [profile, setProfile] = useState(loadProfile);
  const [pool, setPool] = useState(null);
  const [screen, setScreen] = useState('start');
  const [summary, setSummary] = useState(null);
  const [draft, setDraft] = useState(null);
  const [nameText, setNameText] = useState('');
  const [playKey, setPlayKey] = useState(0);
  const [muted, setMut] = useState(false);
  const pending = useRef([]);

  useEffect(() => {
    warmupVoices(); loadManifest();
    fetch('/v2/pool.json?v=' + Date.now()).then((r) => r.json()).then(setPool).catch(() => {});
    fetch('/api/v2/state').then((r) => r.json()).then((s) => {
      if (!s?.ok) return;
      setProfile((p) => {
        const next = { ...p };
        if (!p.char && s.char) next.char = s.char;
        if (s.charName && !p.names?.[s.char]) next.names = { ...p.names, [s.char]: s.charName };
        if (Array.isArray(s.trophies) && s.trophies.length > (p.trophies || []).length) next.trophies = s.trophies.slice(-60);
        if (s.levels && s.levelsVer === 4 && !p.sessions.length) next.levels = { ...defaultLevels(), ...s.levels };
        saveProfile(next); return next;
      });
    }).catch(() => {});
  }, []);

  const who = profile.char || 'kitten';
  const name = profile.names?.[who] || CHARS.find((c) => c.id === who)?.name;

  function update(patch) { setProfile((p) => { const n = { ...p, ...patch }; saveProfile(n); return n; }); }

  function begin() {
    unlockAudio(); unlock();
    if (!profile.char) { setScreen('pick'); setTimeout(() => say(['narr/choose'], 'kitten'), 300); } else { setScreen('home'); say([{ key: 'hello0' }], who); }
  }
  function choose(id) { setDraft(id); say([{ key: 'hello0' }], id); }
  function confirmChar() {
    setNameText(profile.names?.[draft] || ''); setScreen('name'); say(['narr/name'], 'kitten');
  }
  function saveName(skip) {
    const nm = skip ? '' : nameText.trim().slice(0, 14);
    const names = { ...profile.names }; if (nm) names[draft] = nm; else delete names[draft];
    update({ char: draft, names }); setScreen('home'); say([{ key: 'hello0' }], draft);
    fetch('/api/v2/profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ char: draft, charName: nm || CHARS.find((c) => c.id === draft)?.name }) }).catch(() => {});
  }
  async function finish(res) {
    const prizeOk = !res.quit; // prize only for a finished game (all tasks or timer)
    const tier = prizeOk ? tierOf(res.coins) : null;
    const rec = { id: res.sid || uid(), ts: new Date().toISOString(), char: who, coins: res.coins, tier: tier?.id || null, tasks: res.tasks, durationSec: res.durationSec, bonusRounds: res.bonusRounds, bySection: res.stats, levels: res.levels, complete: !!res.complete, quit: !!res.quit, byTimer: !!res.byTimer, bookTasks: res.bookTasks || 0, ver: 4, log: res.log };
    const sessions = [...profile.sessions, { id: rec.id, ts: rec.ts, coins: rec.coins, tier: rec.tier, tasks: rec.tasks }].slice(-40);
    const trophies = res.complete ? [...(profile.trophies || []), { ts: rec.ts, coins: res.coins, tier: rec.tier }].slice(-60) : (profile.trophies || []);
    update({ levels: res.levels, sessions, trophies, bookDone: (profile.bookDone || 0) + (res.bookTasks || 0) });
    setSummary({ ...res, tier, prizeOk });
    setScreen('end');
    say([res.quit ? 'p0' : tier ? `p${TIERS.indexOf(tier) + 1}` : 'p0'], who);
    const ok = await pushSession({ ...rec, charName: name });
    if (!ok) { pending.current.push(rec); try { localStorage.setItem('mark2-pending', JSON.stringify(pending.current)); } catch { /* ignore */ } }
  }
  useEffect(() => { // retry pending uploads
    try { const p = JSON.parse(localStorage.getItem('mark2-pending') || '[]'); p.forEach((r) => pushSession(r).then((ok) => { if (ok) { const rest = JSON.parse(localStorage.getItem('mark2-pending') || '[]').filter((x) => x.id !== r.id); localStorage.setItem('mark2-pending', JSON.stringify(rest)); } })); } catch { /* ignore */ }
  }, []);

  const demoId = new URLSearchParams(window.location.search).get('demo');
  if (demoId && pool) {
    const dt = pool.rebus.find((x) => x.id === demoId);
    if (dt) return <div className="v2-root"><div className="v2-center"><PosRebus task={dt} guided={false} hintCount={Number(new URLSearchParams(window.location.search).get('h') || 0)} speak={() => {}} onWrong={() => {}} onDone={() => {}} onMood={() => {}} /></div></div>;
  }
  if (new URLSearchParams(window.location.search).has('moods')) {
    return <div className="v2-root" style={{ overflow: 'auto' }}><div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, padding: 8 }}>{CHARS.flatMap((c) => ['idle', 'happy', 'think', 'cheer', 'party'].map((m) => <div key={c.id + m} style={{ background: '#fff', borderRadius: 16, padding: 6 }}><Character who={c.id} mood={m} size="100%" /></div>))}</div></div>;
  }
  const best = Math.max(0, ...profile.sessions.map((s) => s.coins || 0));
  let body;
  if (!pool && screen === 'play') body = <div className="v2-center"><Character who={who} mood="think" size="40vmin" /></div>;
  else if (screen === 'start') {
    body = (
      <div className="v2-center">
        <div className="v2-hero"><Character who={profile.char || 'kitten'} mood="happy" size="min(52vmin, 360px)" /></div>
        <div className="title">Коробок</div>
        <button type="button" className="v2-btn go" onClick={begin}>Поехали!</button>
      </div>
    );
  } else if (screen === 'pick') {
    body = (
      <div className="v2-center pick">
        <div className="title small">Выбери друга!</div>
        <div className="pick-grid">
          {CHARS.map((c) => (
            <button type="button" key={c.id} className={`pick-card${draft === c.id ? ' sel' : ''}`} onClick={() => choose(c.id)}>
              <Character who={c.id} mood={draft === c.id ? 'happy' : 'idle'} size="100%" />
              <span>{c.name}</span>
            </button>
          ))}
        </div>
        <div className="v2-row">
          {profile.char && <button type="button" className="v2-btn alt" onClick={() => setScreen('home')}>Назад</button>}
          <button type="button" className="v2-btn" disabled={!draft} onClick={confirmChar}>Это мой друг ✓</button>
        </div>
      </div>
    );
  } else if (screen === 'name') {
    body = (
      <div className="v2-center">
        <div className="v2-hero"><Character who={draft} mood="happy" size="min(40vmin, 300px)" /></div>
        <div className="title small">Как назовёшь друга?</div>
        <input className="name-input" value={nameText} maxLength={14} placeholder={CHARS.find((c) => c.id === draft)?.name} onChange={(e) => setNameText(e.target.value)} />
        <div className="v2-row">
          <button type="button" className="v2-btn alt" onClick={() => saveName(true)}>Пропустить</button>
          <button type="button" className="v2-btn" onClick={() => saveName(false)}>Готово ✓</button>
        </div>
      </div>
    );
  } else if (screen === 'home') {
    body = (
      <div className="v2-center home">
        <div className="v2-hero"><Character who={who} mood="happy" size="min(46vmin, 340px)" /></div>
        <div className="helper-name v2big">{name}</div>
        <button type="button" className="v2-btn go" onClick={() => { unlock(); setPlayKey((k) => k + 1); setScreen('play'); say(['narr/ready'], who); }}>▶ Играть</button>
        <div className="prizes">
          {TIERS.map((t) => <div key={t.id} className="prize"><span>{t.icon}</span><b>{t.at}+</b><small>{t.name.split(' ')[0]}</small></div>)}
        </div>
        <div className="best">🎁 Приз выдаётся в конце игры (когда пройдёшь все 60 заданий или выйдет время)</div>
        <div className="trophy-shelf"><div className="trophies">{(profile.trophies || []).length ? (profile.trophies || []).slice(-12).map((t, i) => <span key={i} title={new Date(t.ts).toLocaleDateString('ru-RU')}>🏆</span>) : <span style={{ opacity: .3 }}>🏆</span>}</div><small>Полка трофеев: {(profile.trophies || []).length} (золотой кубок за все 60 заданий)</small></div>
        {best > 0 && <div className="best">Лучший результат: 🪙 {best}</div>}
        <div className="v2-row small-row">
          <button type="button" className="pill" onClick={() => { setDraft(profile.char); setScreen('pick'); }}>🔄 Сменить друга</button>
          <button type="button" className="pill" onClick={() => { const m = !isMuted(); setMuted(m); setMut(m); }}>{muted ? '🔇' : '🔊'}</button>
          <a className="pill dim" href="/parent">🔒 Родителям</a>
        </div>
      </div>
    );
  } else if (screen === 'play' && pool) {
    body = <Play key={playKey} pool={pool} who={who} name={name} levels0={profile.levels} bookDone0={profile.bookDone || 0} onFinish={finish} />;
  } else if (screen === 'end' && summary) {
    const t = summary.tier;
    body = (
      <div className="v2-center end">
        <div className="v2-hero"><Character who={who} mood="party" size="min(44vmin, 330px)" /></div>
        <div className="title">🪙 {summary.coins}</div>
        {summary.complete && <div className="prize-line">🏆 Золотой кубок! Все 60 заданий!</div>}
        <div className="prize-line">{summary.quit ? 'Монетки сохранены. Приз — за законченную игру.' : t ? `${t.icon} ${t.name}!` : 'Хорошая работа!'}</div>
        <div className="secs">
          {SECS.map((s) => { const st = summary.stats[s]; const ok = st.first + st.second; return (
            <div key={s} className="sec-card" style={{ background: SEC_INFO[s].color }}><span>{SEC_INFO[s].icon}</span><b>{ok}/{st.done}</b></div>
          ); })}
        </div>
        <div className="v2-row">
          <button type="button" className="v2-btn" onClick={() => { stop(); setScreen('home'); }}>Готово</button>
          <button type="button" className="v2-btn go" onClick={() => { setPlayKey((k) => k + 1); setScreen('play'); }}>Ещё раз ▶</button>
        </div>
      </div>
    );
  } else body = <div className="v2-center">…</div>;
  return <div className="v2-root">{body}</div>;
}
