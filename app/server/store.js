import fs from 'fs';
import path from 'path';
import { defaultSettings, GAME_TYPES, clampLevel, clampInt } from '../shared/games.js';

export function openStore(dataDir) {
  fs.mkdirSync(dataDir, { recursive: true });
  const eventsPath = path.join(dataDir, 'events.jsonl');
  const settingsPath = path.join(dataDir, 'settings.json');
  const extrasPath = path.join(dataDir, 'extras.json');
  const seen = new Set();

  function rememberExisting() {
    if (!fs.existsSync(eventsPath)) return;
    const text = fs.readFileSync(eventsPath, 'utf8');
    for (const line of text.split('\n')) {
      if (!line.trim()) continue;
      try {
        const event = JSON.parse(line);
        if (event && event.id) seen.add(event.id);
      } catch {
        // Ignore a torn final line.
      }
    }
  }
  rememberExisting();

  function loadSettings() {
    if (!fs.existsSync(settingsPath)) return defaultSettings();
    try {
      const parsed = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
      const settings = defaultSettings();
      settings.notes = typeof parsed.notes === 'string' ? parsed.notes : '';
      settings.notesHistory = Array.isArray(parsed.notesHistory) ? parsed.notesHistory.slice(-50) : [];
      settings.updatedAt = parsed.updatedAt || settings.updatedAt;
      for (const type of GAME_TYPES) {
        const src = parsed.types?.[type] || {};
        settings.types[type] = {
          level: clampLevel(src.level) || 1,
          locked: !!src.locked,
          enabled: src.enabled !== false,
          streak: clampInt(src.streak, 0, 20),
          missStreak: clampInt(src.missStreak, 0, 20),
          seq: clampInt(src.seq, 0, 1000000),
        };
      }
      return settings;
    } catch {
      return defaultSettings();
    }
  }

  function saveSettings(settings) {
    const tmp = `${settingsPath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(settings, null, 2));
    fs.renameSync(tmp, settingsPath);
  }

  function loadEvents() {
    if (!fs.existsSync(eventsPath)) return [];
    const text = fs.readFileSync(eventsPath, 'utf8');
    const events = [];
    for (const line of text.split('\n')) {
      if (!line.trim()) continue;
      try {
        events.push(JSON.parse(line));
      } catch {
        // skip
      }
    }
    return events;
  }

  function appendEvents(events) {
    const added = [];
    const duplicates = [];
    for (const event of events) {
      if (seen.has(event.id)) {
        duplicates.push(event.id);
        continue;
      }
      seen.add(event.id);
      added.push(event);
    }
    if (added.length) {
      fs.appendFileSync(eventsPath, `${added.map((event) => JSON.stringify(event)).join('\n')}\n`);
    }
    return { added, duplicates };
  }

  function loadExtras() {
    if (!fs.existsSync(extrasPath)) return [];
    try {
      const parsed = JSON.parse(fs.readFileSync(extrasPath, 'utf8'));
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveExtras(puzzles) {
    const tmp = `${extrasPath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(puzzles, null, 2));
    fs.renameSync(tmp, extrasPath);
  }

  return { dataDir, loadSettings, saveSettings, loadEvents, appendEvents, loadExtras, saveExtras };
}
