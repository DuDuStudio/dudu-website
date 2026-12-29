import { sanitizeUtm } from '../public/waitlist-utm.js';
import { clientIp, createRateLimiter, createToken, isSameOrigin, isToken, normalizeSignup, sha256 } from './security.mjs';

export const waitlistPath = '/api/gigra/waitlist';
const maxBodyBytes = 8192;

export function sendJson(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

async function readJson(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > maxBodyBytes) return { error: 413 };
    chunks.push(chunk);
  }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (body && typeof body === 'object' && !Array.isArray(body)) return { body };
  } catch {
    return { error: 400 };
  }
  return { error: 400 };
}

export function createWaitlistHandler({ store, mailer, origin, proxyHops, allow = createRateLimiter() }) {
  return async (request, response, pathname) => {
    const action = pathname.slice(waitlistPath.length);
    const reply = (status, body) => sendJson(response, status, body);
    if (!['', '/confirm', '/unsubscribe'].includes(action)) return reply(404, { error: 'not_found' });
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST');
      return reply(405, { error: 'method_not_allowed' });
    }
    if (!isSameOrigin(request, origin)) return reply(403, { error: 'forbidden' });
    if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return reply(415, { error: 'unsupported_media_type' });
    }
    if (Number(request.headers['content-length']) > maxBodyBytes) {
      response.setHeader('Connection', 'close');
      return reply(413, { error: 'body_too_large' });
    }

    const { body, error } = await readJson(request);
    if (error === 413) {
      response.setHeader('Connection', 'close');
      return reply(413, { error: 'body_too_large' });
    }
    if (error) return reply(error, { error: 'invalid_json' });
    if (!action && body.website) return reply(200, { ok: true });
    if (!allow(clientIp(request, proxyHops))) return reply(429, { error: 'rate_limited' });

    if (action) {
      if (!isToken(body.token)) return reply(400, { error: 'invalid_token' });
      const hash = sha256(body.token);
      if (action === '/unsubscribe') {
        const deleted = await store.deleteByUnsubTokenHash(hash);
        return deleted ? reply(200, { ok: true }) : reply(400, { error: 'invalid_token' });
      }
      const status = await store.confirmByTokenHash(hash);
      if (status === 'confirmed') return reply(200, { ok: true });
      if (status === 'expired') return reply(410, { error: 'expired_token' });
      return reply(400, { error: 'invalid_token' });
    }

    const signup = normalizeSignup(body);
    if (!signup) return reply(400, { error: 'invalid_email' });
    if (!mailer) return reply(503, { error: 'unavailable' });
    const confirmToken = createToken();
    const unsubToken = createToken();
    const expiresAt = await store.createOrRefreshPending(sha256(signup.email), {
      ...signup,
      utm: sanitizeUtm(body),
      confirmTokenHash: sha256(confirmToken),
      unsubTokenHash: sha256(unsubToken),
    });
    if (expiresAt) {
      const path = `${signup.locale === 'en' ? '/en' : ''}/gigra/waitlist`;
      await mailer({
        email: signup.email,
        locale: signup.locale,
        confirmUrl: `${origin}${path}/confirm/#token=${confirmToken}`,
        unsubscribeUrl: `${origin}${path}/unsubscribe/#token=${unsubToken}`,
      });
    }
    return reply(200, { ok: true });
  };
}
