# Hosting Korobok (plain Node)

Node.js 22 (or 20+) on Linux. No Docker.

From the unpacked directory:

```bash
npm ci
npm run build
mkdir -p /var/lib/korobok
```

`npm ci` installs the Vite build tools as well as the server. The production process serves the `dist/` folder from `npm run build`.

Run on port 3000:

```bash
export PARENT_PIN=1234          # 4–8 digits; change this
export STATS_TOKEN=replace-with-a-long-random-string
export DATA_DIR=/var/lib/korobok
export PORT=3000
npm start
```

`npm start` is `NODE_ENV=production node server/index.js`.

- `PARENT_PIN` — 4 to 8 digits. Parent page: `http://<host>:3000/parent`
- `STATS_TOKEN` — at least 16 characters.
  `curl -H "Authorization: Bearer $STATS_TOKEN" http://<host>:3000/api/export`
- `DATA_DIR` — directory for the attempt log, settings, and generated secrets. Created if missing. Keep it outside the app directory.
- `PORT` — defaults to 8787 when unset. Set it to `3000`.

If `PARENT_PIN` or `STATS_TOKEN` is unset, the server creates one under `DATA_DIR` (`parent-pin.txt`, `stats-token.txt`) and prints that path at startup.

systemd unit:

```ini
[Service]
WorkingDirectory=/opt/korobok
Environment=NODE_ENV=production
Environment=PARENT_PIN=1234
Environment=STATS_TOKEN=replace-with-a-long-random-string
Environment=DATA_DIR=/var/lib/korobok
Environment=PORT=3000
ExecStart=/usr/bin/node server/index.js
Restart=always
```
