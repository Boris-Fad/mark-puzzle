import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export function readOrCreateSecret(dataDir) {
  const file = path.join(dataDir, 'secret.txt');
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8').trim();
  const secret = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(file, secret, { mode: 0o600 });
  return secret;
}

export function resolvePin(dataDir) {
  const fromEnv = process.env.PARENT_PIN;
  if (fromEnv) {
    if (!/^\d{4,8}$/.test(fromEnv)) {
      throw new Error('PARENT_PIN must be 4 to 8 digits');
    }
    return fromEnv;
  }
  const file = path.join(dataDir, 'parent-pin.txt');
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8').trim();
  const pin = String(crypto.randomInt(0, 10000)).padStart(4, '0');
  fs.writeFileSync(file, `${pin}\n`, { mode: 0o600 });
  console.log(`Parent PIN generated and saved to ${file}`);
  return pin;
}

export function resolveToken(dataDir) {
  const fromEnv = process.env.STATS_TOKEN;
  if (fromEnv) {
    if (fromEnv.length < 16) throw new Error('STATS_TOKEN must be at least 16 characters');
    return fromEnv;
  }
  const file = path.join(dataDir, 'stats-token.txt');
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8').trim();
  const token = crypto.randomBytes(24).toString('hex');
  fs.writeFileSync(file, `${token}\n`, { mode: 0o600 });
  console.log(`Stats token generated and saved to ${file}`);
  return token;
}

export function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  if (left.length !== right.length) {
    crypto.timingSafeEqual(left, left);
    return false;
  }
  return crypto.timingSafeEqual(left, right);
}

export function signSession(secret, ttlMs) {
  const exp = Date.now() + ttlMs;
  const body = `v1.${exp}`;
  const mac = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${mac}`;
}

export function verifySession(secret, token) {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [version, exp, mac] = parts;
  if (version !== 'v1') return false;
  const body = `${version}.${exp}`;
  const expected = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  if (!safeEqual(mac, expected)) return false;
  if (Number(exp) < Date.now()) return false;
  return true;
}

export function readCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (!key) continue;
    out[key] = decodeURIComponent(rest.join('='));
  }
  return out;
}

const attempts = new Map();

export function rateLimit(key, limit, windowMs) {
  const now = Date.now();
  const row = attempts.get(key);
  if (!row || row.reset < now) {
    attempts.set(key, { count: 1, reset: now + windowMs });
    return false;
  }
  row.count += 1;
  return row.count > limit;
}
