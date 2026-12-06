# Boxy — puzzles for Mark

A touch-first puzzle site for a 6-year-old iPad. Russian by default, English optional. Every task is spoken. Answers are pictures, numbers, or shapes. No accounts, no ads, no outbound links.

## Run

```bash
npm install
npm run build
cp .env.example .env   # then edit the PIN and token
npm start
```

Open `http://<the-computer>:8787` on the iPad (same Wi-Fi), or the deployed URL. In Safari: Share → Add to Home Screen. The app opens full screen.

`npm run dev` serves the API and the Vite app on one port for local work.

## Parent PIN

Set `PARENT_PIN` to 4–8 digits before starting the server. The pad is at `/parent`.

If `PARENT_PIN` is missing, the server creates one and writes it to `data/parent-pin.txt` (mode 600). Change it by editing the env var and restarting. The PIN is never sent to the browser bundle and never included in the stats export.

## Stats export

```bash
curl -sS -H "Authorization: Bearer $STATS_TOKEN" https://HOST/api/export
```

`STATS_TOKEN` must be at least 16 characters. If it is unset, the server writes a token to `data/stats-token.txt`. A `?token=` query also works; the header is better because it stays out of access logs.

The JSON includes every event, the current levels, parent notes, and a summary:

| Field | Meaning |
| --- | --- |
| `accuracy` | correct taps ÷ (correct + incorrect taps) |
| `avgTimeMs` | mean time from showing a puzzle to the correct answer |
| `abandonRate` | puzzles left or idle-timeout with no correct answer ÷ puzzles started |
| `solveRate` | puzzles solved ÷ puzzles started |
| `choiceShare` | home-screen picks of this game ÷ all home-screen picks |
| `avgTries` | mean taps on solved puzzles, counting the correct one |
| `level` | adaptive level, unless a parent locked it |

Events the iPad could not send (offline, asleep) stay in `localStorage` and sync later.

## Levels

Each game has levels 1–4. Three fast, unaided correct puzzles in a row move up. Two give-ups, or two puzzles that needed several wrong taps, move down. Drag puzzles (jigsaws and mazes) do not drop a level for a slipped finger. A parent can set a level, lock it, or hide a game from `/parent`.

## Later: generated puzzles

Leave `OPENAI_API_KEY` empty. The built-in bank is enough. If a key is set on the server only, `/parent` can ask for a draft. Drafts are not shown to Mark until a parent saves them through `POST /api/parent/extras`. The key never reaches the browser.

## Data

`data/events.jsonl` is the attempt log. `data/settings.json` holds levels, locks, and notes. Keep this directory on a persistent disk.

## Hosting

The site is one Node process. It will not keep logs on a serverless host. Run the Docker image (or `npm start`) somewhere with a disk mounted at `/app/data`, and set `PARENT_PIN` and `STATS_TOKEN`.

## Later ideas

A recorded Russian voice, puzzles drafted with `OPENAI_API_KEY` and approved by a parent, a cardboard-building game, a “today’s three” list, and a fuller sticker book.
