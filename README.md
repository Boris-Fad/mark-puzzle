# Mark Puzzle

An adaptive learning and puzzle game for a 6-year-old bilingual child. It covers math, logic riddles with a twist, and picture rebuses in English and Russian. A kitten character speaks hints and praise using Gemini text-to-speech.

The game adjusts difficulty as the child plays: most tasks stay in a comfortable range so it stays fun, and a smaller share targets weaker skills. A parent page (PIN-protected) shows progress.

Built with [Grok Bot](https://grok.com).

**Live site:** https://mark-puzzle-production.up.railway.app

## What’s in this repo

- `app/` — the Node.js game (client, server, tests). See `app/README.md` and `app/HOSTING.md`.
- `audio/` — recorded character voices (kitten and friends).
- `bank/` and `out/` — static puzzle pools served by the game.
- Python scripts at the repo root — tools that build pools and voice lines with the Gemini API (free tier). They read `GEMINI_API_KEY` from the environment; no keys are stored in the repo.

## Run locally

```bash
cd app
cp .env.example .env   # set PARENT_PIN and STATS_TOKEN
npm install
npm run build
npm start
```

Then open http://localhost:8787. The parent page is at `/parent`.

For hosting, set `PARENT_PIN`, `STATS_TOKEN`, and `DATA_DIR` as described in `app/HOSTING.md`. Deploy with `deploy.sh` only if you have a Railway token in your environment.

## Privacy

This public copy does not include play-session logs, parent PIN, API keys, or hosting tokens. Those live only in environment variables and a private data volume.
