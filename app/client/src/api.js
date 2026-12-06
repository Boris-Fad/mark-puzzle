const KEY = 'boxy-queue-v1';

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || '');
    return { events: parsed.events || [], progress: parsed.progress || {} };
  } catch {
    return { events: [], progress: {} };
  }
}

function save(queue) {
  localStorage.setItem(KEY, JSON.stringify(queue));
}

let flushing = false;

export function queueSize() {
  return load().events.length;
}

export async function flush() {
  if (flushing) return null;
  flushing = true;
  let last = null;
  try {
    for (let guard = 0; guard < 8; guard += 1) {
      const queue = load();
      const progress = queue.progress || {};
      if (!queue.events.length && !Object.keys(progress).length) break;
      const batch = queue.events.slice(0, 40);
      const response = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ events: batch, progress }),
      });
      if (!response.ok) break;
      const data = await response.json();
      last = data;
      const done = new Set([
        ...(data.accepted || []),
        ...(data.duplicates || []),
        ...((data.rejected || []).map((row) => row.id).filter(Boolean)),
      ]);
      const fresh = load();
      fresh.events = fresh.events.filter((event) => !done.has(event.id));
      for (const [type, patch] of Object.entries(progress)) {
        if (fresh.progress?.[type]?.seq === patch.seq) delete fresh.progress[type];
      }
      save(fresh);
      if (data.state) {
        window.dispatchEvent(new CustomEvent('boxy-state', { detail: data.state }));
      }
      if (!fresh.events.length && !Object.keys(fresh.progress || {}).length) break;
    }
  } catch {
    return null;
  } finally {
    flushing = false;
  }
  return last;
}

export function enqueue({ events = [], progress } = {}) {
  const queue = load();
  queue.events.push(...events);
  if (progress) queue.progress = { ...queue.progress, ...progress };
  save(queue);
  flush();
}

export function bindSync() {
  const kick = () => { flush(); };
  window.addEventListener('online', kick);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) kick();
  });
  window.setInterval(kick, 8000);
  kick();
}
