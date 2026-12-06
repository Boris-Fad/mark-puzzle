import { useEffect, useState } from 'react';
import { GAME_TYPES } from '@shared/games.js';
import { useLang } from '../i18n.jsx';
import { voiceLabel } from '../speech.js';
import { PICTURE_NAMES } from '@shared/pictures.js';
import { Picture } from '../Picture.jsx';
import { V2Panel } from './V2Panel.jsx';

function pct(value) {
  if (value == null || Number.isNaN(value)) return '—';
  return `${Math.round(value * 100)}%`;
}

function seconds(ms) {
  if (ms == null) return '—';
  return `${(ms / 1000).toFixed(1)} с`;
}

export function Dashboard({ onHome }) {
  const { lang, t } = useLang();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [data, setData] = useState(null);
  const [notes, setNotes] = useState('');
  const [draft, setDraft] = useState(null);
  const [filter, setFilter] = useState('all');
  const [saved, setSaved] = useState(false);
  const [gallery, setGallery] = useState(false);

  async function load() {
    const today = new Date().toLocaleDateString('en-CA');
    const response = await fetch(`/api/parent/dashboard?today=${today}`, { credentials: 'same-origin' });
    if (response.status === 401) {
      setData(null);
      return;
    }
    const body = await response.json();
    setData(body);
    setNotes(body.settings?.notes || '');
  }

  useEffect(() => { load().catch(() => setError('offline')); }, []);

  async function login() {
    setError('');
    const response = await fetch('/api/parent/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin }),
    });
    if (!response.ok) {
      setError(t.pinWrong);
      setPin('');
      return;
    }
    await load();
  }

  async function save(patch) {
    setSaved(false);
    const response = await fetch('/api/parent/settings', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (response.ok) {
      setSaved(true);
      await load();
    }
  }

  function updateType(type, patch) {
    const types = { [type]: { ...data.settings.types[type], ...patch } };
    save({ types });
  }

  if (!data) {
    return (
      <div className="screen parent-screen">
        <button type="button" className="text-btn" onClick={onHome}>{t.back}</button>
        <h1>{t.pinTitle}</h1>
        <div className="pin-pad" data-testid="pin-pad">
          <div className="pin-dots">{pin.replace(/./g, '●') || '—'}</div>
          <div className="pin-keys">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((digit) => (
              <button key={digit} type="button" data-testid={`pin-${digit}`} onClick={() => setPin((value) => (value + digit).slice(0, 8))}>{digit}</button>
            ))}
          </div>
          <button type="button" className="big-btn" data-testid="pin-ok" onClick={login}>{t.pinOk}</button>
          {error && <p className="warn">{error}</p>}
        </div>
      </div>
    );
  }

  const summary = data.summary;
  const days = summary.recentDays || [];
  const names = { rebus: t.games.rebus, math: t.games.math, logic: t.games.logic, jigsaw: t.games.jigsaw };

  return (
    <div className="screen parent-screen" data-testid="dashboard">
      <header className="bar">
        <button type="button" className="text-btn" onClick={onHome}>{t.back}</button>
        <h1>{t.dashTitle}</h1>
        <button type="button" className="text-btn" onClick={async () => { await fetch('/api/parent/logout', { method: 'POST' }); setData(null); }}>{t.logout}</button>
      </header>
      <V2Panel />
      <p className="fine">{lang === 'en' ? 'Voice' : 'Голос'}: {voiceLabel(lang)}</p>
      <div className="stat-grid">
        {GAME_TYPES.map((type) => {
          const row = summary.byType[type];
          const settings = data.settings.types[type];
          return (
            <section key={type} className="stat-card" data-testid={`stat-${type}`}>
              <h2>{names[type]}</h2>
              <dl>
                <div><dt>{t.accuracy}</dt><dd>{pct(row.accuracy)}</dd></div>
                <div><dt>{t.time}</dt><dd>{seconds(row.avgTimeMs)}</dd></div>
                <div><dt>{t.level}</dt><dd>{settings.level}</dd></div>
                <div><dt>{t.chosen}</dt><dd>{pct(row.choiceShare)}</dd></div>
                <div><dt>{t.abandonRate}</dt><dd>{pct(row.abandonRate)}</dd></div>
                <div><dt>{t.solved}</dt><dd>{row.solved || 0}/{row.started || 0}</dd></div>
                <div><dt>{t.tries}</dt><dd>{row.avgTries ?? '—'}</dd></div>
              </dl>
              <div className="level-row">
                <button type="button" onClick={() => updateType(type, { level: Math.max(1, settings.level - 1) })}>−</button>
                <span>{t.level} {settings.level}</span>
                <button type="button" onClick={() => updateType(type, { level: Math.min(4, settings.level + 1) })}>+</button>
              </div>
              <label className="check"><input type="checkbox" checked={settings.locked} onChange={(event) => updateType(type, { locked: event.target.checked })} /> {t.lock}</label>
              <label className="check"><input type="checkbox" checked={settings.enabled} onChange={(event) => updateType(type, { enabled: event.target.checked })} /> {t.enabled}</label>
            </section>
          );
        })}
      </div>
      <section className="panel">
        <h2>{t.trend}</h2>
        <div className="filters">
          <button type="button" className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>{t.all}</button>
          {GAME_TYPES.map((type) => (
            <button key={type} type="button" className={filter === type ? 'on' : ''} onClick={() => setFilter(type)}>{names[type]}</button>
          ))}
        </div>
        <div className="chart">
          {days.map((day) => {
            const types = filter === 'all' ? GAME_TYPES : [filter];
            const correct = types.reduce((sum, type) => sum + (day.byType[type]?.correct || 0), 0);
            const abandoned = types.reduce((sum, type) => sum + (day.byType[type]?.abandoned || 0), 0);
            const height = Math.min(96, (correct + abandoned) * 14);
            return (
              <div key={day.day} className="chart-col" title={`${day.day}: ${correct}`}>
                <div className="chart-stack" style={{ height: Math.max(height, 4) }}>
                  <span style={{ flex: correct || 0.2 }} className="ok" />
                  <span style={{ flex: abandoned }} className="bad" />
                </div>
                <small>{day.day.slice(5)}</small>
              </div>
            );
          })}
        </div>
      </section>
      <section className="panel">
        <h2>{t.notes}</h2>
        <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={4} data-testid="notes" />
        <button type="button" className="big-btn" data-testid="save-notes" onClick={() => save({ notes })}>{t.save}</button>
        {saved && <p>{t.saved}</p>}
        {data.settings.notesHistory?.length > 0 && (
          <ul className="history">
            {data.settings.notesHistory.slice().reverse().map((note) => (
              <li key={note.ts}><time>{note.ts.slice(0, 16).replace('T', ' ')}</time> {note.text}</li>
            ))}
          </ul>
        )}
      </section>
      <section className="panel">
        <h2>{t.recent}</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{lang === 'en' ? 'When' : 'Когда'}</th>
                <th>{lang === 'en' ? 'Game' : 'Игра'}</th>
                <th>ID</th>
                <th>{t.level}</th>
                <th>{lang === 'en' ? 'Result' : 'Итог'}</th>
                <th>{t.time}</th>
                <th>{t.tries}</th>
              </tr>
            </thead>
            <tbody>
              {(data.recent || []).filter((event) => event.kind !== 'parent').slice(0, 20).map((event) => (
                <tr key={event.id}>
                  <td>{(event.localDay || event.ts || '').slice(0, 16).replace('T', ' ')}</td>
                  <td>{names[event.gameType] || event.kind}</td>
                  <td>{event.puzzleId || event.kind}</td>
                  <td>{event.level || ''}</td>
                  <td>{event.outcome || ''}</td>
                  <td>{event.timeMs ? seconds(event.timeMs) : ''}</td>
                  <td>{event.tries ?? ''}{event.hintUsed ? ' ?' : ''}{event.replayUsed ? ' ♪' : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="panel">
        <h2>{t.generate}</h2>
        <p>{data.openai ? 'OpenAI key is set.' : t.noKey}</p>
        <button
          type="button"
          className="text-btn"
          onClick={async () => {
            const response = await fetch('/api/parent/generate', {
              method: 'POST',
              credentials: 'same-origin',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ type: 'math', level: 1, lang, count: 2 }),
            });
            const body = await response.json();
            setDraft(body);
          }}
        >
          {lang === 'en' ? 'Try a draft' : 'Попросить черновик'}
        </button>
        {draft && <pre className="draft">{JSON.stringify(draft, null, 2).slice(0, 800)}</pre>}
      </section>
      <button type="button" className="text-btn" onClick={() => setGallery((value) => !value)}>{gallery ? t.back : 'Gallery'}</button>
      {gallery && (
        <div className="gallery">
          {PICTURE_NAMES.map((name) => (
            <figure key={name}><Picture name={name} /><figcaption>{name}</figcaption></figure>
          ))}
        </div>
      )}
    </div>
  );
}
