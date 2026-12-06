import { useEffect, useState } from 'react';

const NAMES = { rebus: 'Ребусы', math: 'Математика', logic: 'Логика', jigsaw: 'Пазлы' };
const PRIZE = { p1: 'маленький', p2: 'средний', p3: 'большой' };
const pct = (v) => (v == null ? '—' : `${Math.round(v * 100)}%`);

export function V2Panel() {
  const [d, setD] = useState(null);
  useEffect(() => { fetch('/api/v2/parent', { credentials: 'same-origin' }).then((r) => r.json()).then((b) => { if (b.ok) setD(b); }).catch(() => {}); }, []);
  if (!d) return null;
  return (
    <section className="panel" data-testid="v2-panel">
      <h2>Новая игра (60 заданий, монетки)</h2>
      <p className="fine">
        Игр: {d.sessions} · монет всего: {d.totalCoins} · лучший результат: {d.bestCoins} · призы (маленький 40–79, средний 80–109, большой 110+): {d.prizeCounts.p1} / {d.prizeCounts.p2} / {d.prizeCounts.p3} · доиграно до конца (кубков): {d.completed ?? 0} · вышел раньше: {d.quit ?? 0}
        {d.characterName ? ` · друг: ${d.characterName}` : ''}
      </p>
      <table className="v2-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr><th align="left">Раздел</th><th>Уровень</th><th>Верно</th><th>С 1 раза</th><th>Ошибок</th><th>Пропусков</th><th>Подсказок</th><th>Сек/задание</th></tr></thead>
        <tbody>
          {Object.keys(NAMES).map((s) => { const b = d.bySection[s]; return (
            <tr key={s}><td>{NAMES[s]}</td><td align="center">{d.currentLevels?.[s] ?? '—'}</td><td align="center">{pct(b.accuracy)}</td><td align="center">{b.done ? pct(b.firstTry / b.done) : '—'}</td><td align="center">{b.wrong}</td><td align="center">{b.skipped}</td><td align="center">{b.hints}</td><td align="center">{b.avgSec ?? '—'}</td></tr>
          ); })}
        </tbody>
      </table>
      <h3>Последние игры</h3>
      <ul className="fine">
        {d.recent.map((r) => <li key={r.id}>{new Date(r.ts).toLocaleString('ru-RU')}: 🪙 {r.coins}{r.tier ? ` (${PRIZE[r.tier]} приз)` : ''}{r.complete ? ' 🏆' : ''}{r.quit ? ' (вышел раньше, приз не выдаётся)' : ''}, заданий {r.tasks}, {Math.round(r.durationSec / 60)} мин</li>)}
        {!d.recent.length && <li>Пока нет игр.</li>}
      </ul>
    </section>
  );
}
