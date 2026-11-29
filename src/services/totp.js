// Time-based one-time passwords (RFC 6238): 6 digits, 30 s step, SHA-1.
// Compatible with Google Authenticator, Microsoft Authenticator, Authy, 1Password…
const crypto = require('node:crypto');

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const STEP_MS = 30 * 1000;

function generateSecret(bytes = 20) {
  const bits = [...crypto.randomBytes(bytes)].map((b) => b.toString(2).padStart(8, '0')).join('');
  let secret = '';
  for (let i = 0; i + 5 <= bits.length; i += 5) secret += BASE32[parseInt(bits.slice(i, i + 5), 2)];
  return secret;
}

function base32Decode(secret) {
  const bits = [...secret.toUpperCase()].map((c) => BASE32.indexOf(c).toString(2).padStart(5, '0')).join('');
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}

function generateToken(secret, time = Date.now()) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(time / STEP_MS)));
  const hmac = crypto.createHmac('sha1', base32Decode(secret)).update(counter).digest();
  const offset = hmac[hmac.length - 1] & 0xf;
  const value = (hmac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
  return String(value).padStart(6, '0');
}

// Accepts the previous, current and next 30 s window to tolerate clock drift.
function verifyToken(secret, token, time = Date.now()) {
  const candidate = String(token ?? '').replace(/\s/g, '');
  if (!secret || !/^\d{6}$/.test(candidate)) return false;
  return [-1, 0, 1].some((window) =>
    crypto.timingSafeEqual(
      Buffer.from(generateToken(secret, time + window * STEP_MS)),
      Buffer.from(candidate)
    )
  );
}

function otpauthUri(account, secret, issuer = 'CareerConnect') {
  return `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(account)}`
    + `?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
}

// In-memory limiter: `max` failures per `windowMs` per key (resets when the server restarts).
function createAttemptLimiter({ max = 5, windowMs = 15 * 60 * 1000 } = {}) {
  const failures = new Map();
  const recent = (key) => (failures.get(key) || []).filter((t) => Date.now() - t < windowMs);
  return {
    isLimited: (key) => recent(key).length >= max,
    fail: (key) => failures.set(key, [...recent(key), Date.now()]),
    clear: (key) => failures.delete(key),
  };
}

module.exports = { generateSecret, generateToken, verifyToken, otpauthUri, createAttemptLimiter };
