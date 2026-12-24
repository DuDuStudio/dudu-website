import assert from 'node:assert/strict';
import { once } from 'node:events';
import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { FieldValue } from '@google-cloud/firestore';
import { createResendMailer } from '../email.mjs';
import { createFirestoreStore, PENDING_TTL_MS, RESEND_COOLDOWN_MS } from '../firestore.mjs';
import { createSiteServer } from '../index.mjs';
import { createRateLimiter, sha256 } from '../security.mjs';

const origin = 'https://www.dudustudio.monster';
const api = '/api/gigra/waitlist';
const signup = {
  email: ' Artist@Example.net ',
  primaryDaw: 'Logic Pro',
  creationFocus: 'Guitar recording',
  locale: 'en',
  utm_source: 'newsletter',
  utm_medium: 'email',
  utm_campaign: 'launch',
  utm_term: 'daw',
  utm_content: 'link',
};
const emailHash = sha256('artist@example.net');
const deletion = FieldValue.delete();
const audioFixture = Buffer.from(
  Array.from({ length: 1024 }, (_, idx) => String.fromCharCode(65 + (idx % 26))).join(''),
  'ascii',
);
let distDir;

before(async () => {
  distDir = await mkdtemp(join(tmpdir(), 'gigra-waitlist-'));
  const paths = ['duduclaw/privacy', 'en/gigra/waitlist/confirm', 'en/gigra/waitlist/unsubscribe', 'fonts', 'assets', 'gigra/demos'];
  await Promise.all(paths.map((path) => mkdir(join(distDir, path), { recursive: true })));
  await Promise.all([
    writeFile(join(distDir, 'index.html'), '<main>Website</main>'.repeat(100)),
    writeFile(join(distDir, 'en/gigra/waitlist/confirm/index.html'), '<h1>Confirm your Gigra waitlist signup</h1>'),
    writeFile(join(distDir, 'en/gigra/waitlist/unsubscribe/index.html'), '<h1>Delete your waitlist entry</h1>'),
    writeFile(join(distDir, 'assets/index-Ab123_-9.js'), 'export {};'),
    writeFile(join(distDir, 'gigra/demos/sample.m4a'), audioFixture),
    writeFile(join(distDir, 'gigra/demos/sample.mp3'), audioFixture),
    cp('public/duduclaw/privacy/index.html', join(distDir, 'duduclaw/privacy/index.html')),
    cp('public/fonts/UncutSans-Variable.woff2', join(distDir, 'fonts/UncutSans-Variable.woff2')),
    cp('public/plausible-init.js', join(distDir, 'plausible-init.js')),
  ]);
});
after(() => rm(distDir, { recursive: true, force: true }));

function memoryFirestore() {
  const records = new Map();
  let writes = 0;
  let pending = Promise.resolve();
  const snapshot = (id) => ({ data: () => records.get(id), ref: id });
  const db = {
    collection(name) {
      assert.equal(name, 'waitlist_entries');
      return {
        doc: (id) => ({ id, get: async () => snapshot(id) }),
        where: (key, operator, value) => ({
          limit: () => ({ query: true, key, operator, value }),
        }),
      };
    },
    runTransaction(operation) {
      const result = pending.then(() => operation({
        async get(target) {
          if (!target.query) return snapshot(target.id);
          const match = [...records].find(([, entry]) =>
            target.operator === 'array-contains' ? entry[target.key]?.includes(target.value) : entry[target.key] === target.value);
          return { docs: match ? [snapshot(match[0])] : [] };
        },
        set(ref, data) {
          writes += 1;
          records.set(ref.id, data);
        },
        update(id, fields) {
          writes += 1;
          const entry = records.get(id);
          for (const [key, value] of Object.entries(fields)) {
            if (deletion.isEqual(value)) delete entry[key];
            else entry[key] = value;
          }
        },
        delete(id) {
          writes += 1;
          records.delete(id);
        },
      }));
      pending = result.catch(() => {});
      return result;
    },
  };
  return { db, records, writes: () => writes };
}

function token(url) {
  return new URLSearchParams(new URL(url).hash.slice(1)).get('token');
}

async function fixture(t, { mailer, ...rateOptions } = {}) {
  let time = Date.parse('2026-12-22T00:00:00Z');
  const now = () => time;
  const memory = memoryFirestore();
  const store = createFirestoreStore(memory.db, now);
  const mail = [];
  const server = createSiteServer({
    origin, distDir, store, mailer: mailer === undefined ? async (message) => mail.push(message) : mailer,
    allow: createRateLimiter({ now, ...rateOptions }),
  }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((done) => server.close(done)));
  const port = server.address().port;
  const get = (path, headers) => fetch(`http://127.0.0.1:${port}${path}`, { headers });
  const head = (path, headers) => fetch(`http://127.0.0.1:${port}${path}`, { method: 'HEAD', headers });
  const post = (path, data, headers = {}) => fetch(`http://127.0.0.1:${port}${path}`, {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(data),
  });
  const raw = (path) => new Promise((resolve, reject) => {
    const req = request({ hostname: '127.0.0.1', port, path }, (response) => {
      response.resume();
      response.on('end', () => resolve(response.statusCode));
    });
    req.on('error', reject);
    req.end();
  });
  return { ...memory, mail, store, get, head, post, raw, now, advance: (ms) => { time += ms; } };
}

test('signup normalizes the email and stores optional answers, locale, UTM and hash-only tokens', async (t) => {
  const f = await fixture(t);
  assert.deepEqual(await (await f.post(api, signup)).json(), { ok: true });
  const entry = await f.store.findByEmailHash(emailHash);
  assert.equal(entry.email, 'artist@example.net');
  assert.equal(entry.status, 'pending');
  assert.equal(entry.primaryDaw, signup.primaryDaw);
  assert.equal(entry.creationFocus, signup.creationFocus);
  assert.equal(entry.locale, 'en');
  assert.deepEqual(entry.utm, Object.fromEntries(Object.entries(signup).filter(([key]) => key.startsWith('utm_'))));
  assert.equal(entry.expiresAt.getTime(), f.now() + PENDING_TTL_MS);
  assert.equal(f.mail.length, 1);
  const { confirmUrl, unsubscribeUrl } = f.mail[0];
  for (const url of [confirmUrl, unsubscribeUrl]) {
    assert.match(url, /^https:\/\/www\.dudustudio\.monster\/en\/gigra\/waitlist\//);
    assert.equal(new URL(url).search, '');
    assert.ok(!url.includes('artist'));
    assert.equal(Buffer.from(token(url), 'base64url').length, 32);
    assert.ok(!JSON.stringify(entry).includes(token(url)));
  }
  assert.equal(entry.confirmTokenHash, sha256(token(confirmUrl)));
  assert.equal(entry.unsubTokenHash, sha256(token(unsubscribeUrl)));
});

test('honeypot returns the standard success with no storage or mail', async (t) => {
  const f = await fixture(t);
  const response = await f.post(api, { ...signup, website: 'autofilled' });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(f.writes(), 0);
  assert.equal(f.mail.length, 0);
});

test('concurrent repeats reserve a single send and the sliding window recovers', async (t) => {
  const f = await fixture(t, { max: 2 });
  const responses = await Promise.all([f.post(api, signup), f.post(api, signup)]);
  assert.deepEqual(responses.map(({ status }) => status), [200, 200]);
  assert.equal(f.mail.length, 1);
  assert.equal((await f.post(api, signup)).status, 429);
  f.advance(60_000);
  assert.equal((await f.post(api, signup)).status, 200);
  assert.equal(f.mail.length, 1);
  f.advance(RESEND_COOLDOWN_MS);
  assert.equal((await f.post(api, signup)).status, 200);
  assert.equal(f.mail.length, 2);
});

test('GET preloads both pages without mutations and explicit POST confirms once', async (t) => {
  const f = await fixture(t);
  await f.post(api, signup);
  const { confirmUrl, unsubscribeUrl } = f.mail[0];
  for (const url of [confirmUrl, unsubscribeUrl]) {
    const path = new URL(url).pathname;
    const link = await f.get(`${path}?token=${token(url)}`);
    assert.equal(link.status, 200);
    assert.equal(link.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(link.headers.get('x-robots-tag'), 'noindex, nofollow');
  }
  assert.equal((await f.get(`${api}/confirm?token=${token(confirmUrl)}`)).status, 405);
  assert.equal(f.writes(), 1);
  assert.equal((await f.post(api + '/confirm', { token: token(confirmUrl) })).status, 200);
  const entry = f.records.get(emailHash);
  assert.equal(entry.status, 'confirmed');
  assert.ok(entry.confirmedAt instanceof Date);
  assert.ok(!('expiresAt' in entry || 'confirmTokenHash' in entry || 'confirmTokenHashes' in entry));
  assert.equal((await f.post(api + '/confirm', { token: token(confirmUrl) })).status, 400);
  assert.equal((await f.post(api, signup)).status, 200);
  assert.equal(f.mail.length, 1);
});

test('confirmation rejects expired tokens before Firestore TTL deletion', async (t) => {
  const f = await fixture(t);
  await f.post(api, signup);
  f.advance(PENDING_TTL_MS);
  const response = await f.post(api + '/confirm', { token: token(f.mail[0].confirmUrl) });
  assert.equal(response.status, 410);
  assert.deepEqual(await response.json(), { error: 'expired_token' });
  assert.equal(f.records.get(emailHash).status, 'pending');
});

test('unsubscribe permanently deletes a confirmed record using a previous email link', async (t) => {
  const f = await fixture(t);
  await f.post(api, signup);
  f.advance(RESEND_COOLDOWN_MS);
  await f.post(api, signup);
  await f.post(api + '/confirm', { token: token(f.mail[0].confirmUrl) });
  assert.equal(f.records.get(emailHash).status, 'confirmed');
  assert.equal((await f.post(api + '/unsubscribe', { token: token(f.mail[0].unsubscribeUrl) })).status, 200);
  assert.equal(f.records.size, 0);
  assert.equal(await f.store.findByEmailHash(emailHash), null);
});

test('serves health, directory indexes, SPA, gzip, caching and security headers', async (t) => {
  const f = await fixture(t);
  const health = await f.get('/health');
  assert.equal(health.status, 200);
  assert.equal(await health.text(), 'ok');
  const home = await f.get('/', { 'Accept-Encoding': 'gzip' });
  const csp = home.headers.get('content-security-policy');
  assert.match(csp, /script-src 'self' https:\/\/plausible\.io;/);
  assert.match(csp, /media-src 'self';/);
  assert.match(csp, /connect-src 'self' https:\/\/plausible\.io;/);
  assert.doesNotMatch(csp, /script-src[^;]*unsafe-inline/i);
  assert.doesNotMatch(csp, /unsafe-eval|google-analytics|googletagmanager|fonts\.google/i);
  const initScript = await f.get('/plausible-init.js');
  assert.equal(initScript.status, 200);
  assert.match(initScript.headers.get('content-type'), /text\/javascript/);
  const initSource = await initScript.text();
  const sandbox = {};
  sandbox.window = sandbox;
  runInNewContext(initSource, sandbox);
  assert.equal(typeof sandbox.plausible, 'function');
  assert.deepEqual({ ...sandbox.plausible.o }, {
    formSubmissions: false,
    fileDownloads: false,
    outboundLinks: false,
  });
  for (const header of ['x-frame-options', 'x-content-type-options', 'x-xss-protection', 'referrer-policy', 'permissions-policy', 'strict-transport-security']) {
    assert.ok(home.headers.get(header));
  }
  assert.equal(home.headers.get('content-encoding'), 'gzip');
  assert.match(await home.text(), /Website/);
  assert.equal((await f.get('/', { 'Accept-Encoding': 'gzip;q=0' })).headers.get('content-encoding'), null);
  assert.equal((await f.get('/duduclaw/privacy/')).status, 200);
  assert.match(await (await f.get('/spa/deep-link')).text(), /Website/);
  const font = await f.get('/fonts/UncutSans-Variable.woff2');
  assert.equal(font.status, 200);
  assert.match(font.headers.get('cache-control'), /31536000, immutable/);
  assert.match((await f.get('/assets/index-Ab123_-9.js')).headers.get('cache-control'), /immutable/);
  assert.equal((await f.get('/fonts/missing')).status, 404);
  assert.equal(await f.raw('/../package.json'), 400);
  assert.equal(await f.raw('/%2e%2e/package.json'), 400);
  const missing = await f.get('/api/foo');
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), { error: 'not_found' });
});

test('serves audio MIME types and enforces RFC 9110 Range boundaries', async (t) => {
  const f = await fixture(t);
  const fullText = audioFixture.toString('ascii');

  // Full audio fetch verifies MIME, Accept-Ranges, and 30-day caching.
  const m4a = await f.get('/gigra/demos/sample.m4a');
  assert.equal(m4a.status, 200);
  assert.equal(m4a.headers.get('content-type'), 'audio/mp4');
  assert.equal(m4a.headers.get('accept-ranges'), 'bytes');
  assert.equal(m4a.headers.get('content-length'), '1024');
  assert.match(m4a.headers.get('cache-control'), /2592000/);
  assert.equal(await m4a.text(), fullText);

  // Prefix range returns 206 with exact Content-Range and Content-Length.
  const prefix = await f.get('/gigra/demos/sample.mp3', { Range: 'bytes=0-99' });
  assert.equal(prefix.status, 206);
  assert.equal(prefix.headers.get('content-type'), 'audio/mpeg');
  assert.equal(prefix.headers.get('accept-ranges'), 'bytes');
  assert.equal(prefix.headers.get('content-range'), 'bytes 0-99/1024');
  assert.equal(prefix.headers.get('content-length'), '100');
  assert.equal(await prefix.text(), fullText.slice(0, 100));

  // Case-insensitive range unit per RFC 9110 §14.1.1 returns 206.
  const upperUnit = await f.get('/gigra/demos/sample.mp3', { Range: 'Bytes=0-15' });
  assert.equal(upperUnit.status, 206);
  assert.equal(upperUnit.headers.get('content-range'), 'bytes 0-15/1024');
  assert.equal(upperUnit.headers.get('content-length'), '16');
  assert.equal(await upperUnit.text(), fullText.slice(0, 16));

  // Suffix range returns 206 with exact last 500 bytes.
  const suffix = await f.get('/gigra/demos/sample.mp3', { Range: 'bytes=-500' });
  assert.equal(suffix.status, 206);
  assert.equal(suffix.headers.get('content-range'), 'bytes 524-1023/1024');
  assert.equal(suffix.headers.get('content-length'), '500');
  assert.equal(await suffix.text(), fullText.slice(524));

  // Open-ended and end-clamped ranges return 206 up to the last byte.
  const openEnded = await f.get('/gigra/demos/sample.mp3', { Range: 'bytes=1000-' });
  assert.equal(openEnded.status, 206);
  assert.equal(openEnded.headers.get('content-range'), 'bytes 1000-1023/1024');
  assert.equal(await openEnded.text(), fullText.slice(1000));

  const clamped = await f.get('/gigra/demos/sample.mp3', { Range: 'bytes=1000-5000' });
  assert.equal(clamped.status, 206);
  assert.equal(clamped.headers.get('content-range'), 'bytes 1000-1023/1024');
  assert.equal(await clamped.text(), fullText.slice(1000));

  // HEAD with Range ignores Range and returns 200 with full Content-Length and empty body.
  const headRange = await f.head('/gigra/demos/sample.mp3', { Range: 'bytes=0-99' });
  assert.equal(headRange.status, 200);
  assert.equal(headRange.headers.get('content-length'), '1024');
  assert.equal(headRange.headers.get('accept-ranges'), 'bytes');
  assert.equal(headRange.headers.get('content-range'), null);
  assert.equal(await headRange.text(), '');

  // If-Range without validators ignores Range and returns full 200.
  const ifRange = await f.get('/gigra/demos/sample.mp3', {
    Range: 'bytes=0-99',
    'If-Range': '"v1"',
  });
  assert.equal(ifRange.status, 200);
  assert.equal(ifRange.headers.get('content-length'), '1024');
  assert.equal(ifRange.headers.get('content-range'), null);
  assert.equal(await ifRange.text(), fullText);

  // Malformed or multi-range headers are ignored and return full 200.
  for (const malformed of [
    'bytes=0x0-10',
    'bytes=1e2-200',
    'bytes=+1-10',
    'bytes= 0-10',
    'bytes=0-10,20-30',
    'bytes=-',
    'items=0-10',
    'invalid-range',
  ]) {
    const res = await f.get('/gigra/demos/sample.mp3', { Range: malformed });
    assert.equal(res.status, 200, `expected 200 for malformed Range "${malformed}"`);
    assert.equal(res.headers.get('content-length'), '1024');
    assert.equal(await res.text(), fullText);
  }

  // Unsatisfiable single decimal ranges return 416 with Content-Range: bytes */<size>.
  for (const unsatisfiable of ['bytes=99999999-', 'bytes=-0', 'bytes=1024-1030', 'bytes=50-10']) {
    const res = await f.get('/gigra/demos/sample.mp3', { Range: unsatisfiable });
    assert.equal(res.status, 416, `expected 416 for Range "${unsatisfiable}"`);
    assert.equal(res.headers.get('content-range'), 'bytes */1024');
    assert.equal(res.headers.get('accept-ranges'), 'bytes');
  }
});

test('rejects cross-origin, non-JSON, oversized and malformed requests before writes', async (t) => {
  const f = await fixture(t);
  assert.equal((await f.post(api, signup, { Origin: 'https://example.net' })).status, 403);
  assert.equal((await f.post(api, signup, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await f.post(api, { ...signup, extras: 'x'.repeat(8192) })).status, 413);
  assert.equal((await f.post(api, null)).status, 400);
  assert.equal(f.writes(), 0);
});

test('Resend request uses the approved sender, reply address and both links in either language', async () => {
  for (const locale of ['en', 'zh-TW']) {
    const mailer = createResendMailer({
      apiKey: 'fixture-key',
      async fetchImpl(url, options) {
        assert.equal(url, 'https://api.resend.com/emails');
        assert.equal(options.method, 'POST');
        assert.ok(options.signal instanceof AbortSignal);
        const body = JSON.parse(options.body);
        assert.equal(body.from, 'Gigra <noreply@dudustudio.monster>');
        assert.equal(body.reply_to, 'info@dudustudio.monster');
        assert.deepEqual(body.to, ['artist@example.net']);
        assert.match(body.html, /confirm\/#token=first/);
        assert.match(body.text, /unsubscribe\/#token=second/);
        assert.match(body.text, locale === 'en' ? /7 days/ : /7 天/);
        return new Response(null, { status: 200 });
      },
    });
    await mailer({
      email: 'artist@example.net', locale,
      confirmUrl: origin + '/gigra/waitlist/confirm/#token=first',
      unsubscribeUrl: origin + '/gigra/waitlist/unsubscribe/#token=second',
    });
  }
});

test('missing mail credentials leave signup disabled without collecting information', async (t) => {
  const f = await fixture(t, { mailer: null });
  assert.equal(createResendMailer({ apiKey: '' }), null);
  assert.equal((await f.post(api, signup)).status, 503);
  assert.equal(f.writes(), 0);
});

test('shorthand gigra confirm and unsubscribe paths return strict 404 without SPA fallback', async (t) => {
  const f = await fixture(t);
  const shorthandPaths = [
    '/gigra/confirm',
    '/gigra/confirm/',
    '/gigra/unsubscribe',
    '/gigra/unsubscribe/',
    '/en/gigra/confirm',
    '/en/gigra/confirm/',
    '/en/gigra/unsubscribe',
    '/en/gigra/unsubscribe/',
  ];
  for (const path of shorthandPaths) {
    const res = await f.get(path);
    assert.equal(res.status, 404, `expected 404 for GET ${path}`);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow');
    const body = await res.text();
    assert.deepEqual(JSON.parse(body), { error: 'not_found' });
    assert.ok(!body.includes('Website'));

    const headRes = await f.head(path);
    assert.equal(headRes.status, 404, `expected 404 for HEAD ${path}`);
    assert.equal(headRes.headers.get('cache-control'), 'no-store');
    assert.equal(headRes.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(headRes.headers.get('x-robots-tag'), 'noindex, nofollow');
    assert.equal(await headRes.text(), '');
  }
});
