import { createHash, randomBytes } from 'node:crypto';
import { isIP } from 'node:net';

export const securityHeaders = {
  'X-Frame-Options': 'SAMEORIGIN',
  'X-Content-Type-Options': 'nosniff',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=31536000',
  'Content-Security-Policy': "default-src 'self'; script-src 'self' https://plausible.io; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: https:; media-src 'self'; connect-src 'self' https://plausible.io; frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self';",
};

export const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
export const sha256 = (value) => createHash('sha256').update(value).digest('hex');
export const createToken = () => randomBytes(32).toString('base64url');
export const isToken = (value) => typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value);

const emailPattern = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/;
const cleanText = (value, max) =>
  typeof value === 'string' ? value.replace(/\p{Cc}/gu, '').trim().slice(0, max) : '';

export function normalizeSignup(body) {
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const local = email.split('@')[0];
  if (email.length > 254 || local.length > 64 || local.startsWith('.') || local.endsWith('.') ||
      local.includes('..') || !emailPattern.test(email)) return null;

  const utm = {};
  for (const key of utmKeys) {
    const value = cleanText(body[key], 200);
    if (value) utm[key] = value;
  }
  return {
    email,
    primaryDaw: cleanText(body.primaryDaw, 100),
    creationFocus: cleanText(body.creationFocus, 100),
    locale: body.locale === 'en' ? 'en' : 'zh-TW',
    utm,
  };
}

export function isSameOrigin(request, origin) {
  const { origin: sentOrigin, referer, 'sec-fetch-site': fetchSite } = request.headers;
  if (fetchSite && fetchSite !== 'same-origin') return false;
  if (sentOrigin !== undefined) return sentOrigin === origin;
  try {
    return new URL(referer).origin === origin;
  } catch {
    return false;
  }
}

export function clientIp(request, proxyHops) {
  const peer = request.socket.remoteAddress ?? 'unknown';
  if (!proxyHops) return peer;
  const forwarded = (request.headers['x-forwarded-for'] || '').split(',');
  const candidate = forwarded.at(-proxyHops)?.trim();
  return candidate && isIP(candidate) ? candidate : peer;
}

export function createRateLimiter({ max = 8, windowMs = 60_000, maxKeys = 10_000, now = Date.now } = {}) {
  const windows = new Map();
  return (key) => {
    const time = now();
    const cutoff = time - windowMs;
    for (const [oldKey, timestamps] of windows) {
      if (timestamps.at(-1) > cutoff) break;
      windows.delete(oldKey);
    }
    const timestamps = (windows.get(key) || []).filter((stamp) => stamp > cutoff);
    if (timestamps.length >= max || (!windows.has(key) && windows.size >= maxKeys)) return false;
    timestamps.push(time);
    windows.delete(key);
    windows.set(key, timestamps);
    return true;
  };
}
