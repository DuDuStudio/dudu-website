import assert from 'node:assert/strict';
import { once } from 'node:events';
import { execFileSync, spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { FieldValue } from '@google-cloud/firestore';
import { cohortCollection, cohortKey } from '../cohort.mjs';
import { readCohortReport } from '../scripts/waitlist-cohorts.mjs';
import { extractUtmSearch } from '../../public/waitlist-utm.js';
import { withWaitlistUtm } from '../../src/gigra/useWaitlistUtm.js';
import { createResendMailer } from '../email.mjs';
import { createFirestoreStore, PENDING_TTL_MS, RESEND_COOLDOWN_MS } from '../firestore.mjs';
import { createSiteServer, resolveProxyHops } from '../index.mjs';
import { createRateLimiter, isToken, sha256 } from '../security.mjs';
import {
  isKnownGigraPath,
  isWaitlistAction,
  matchGigra,
  pages as gigraPages,
  resolveWaitlistActionToken,
} from '../../src/gigra/data.js';
import { scanTextForForbidden, stripNginxComments, validateNginxConfig } from '../../scripts/compliance-gate.mjs';
import {
  companyCopy,
  companyMetadata,
  companyPages,
  companyPathFor,
  companyStructuredData,
  matchCompany,
  resolveLegacyCompanyHash,
} from '../../src/data/companyContent.js';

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
  const paths = [
    '.well-known',
    '.git',
    'duduclaw/privacy',
    'research',
    'en/research',
    'enterprise',
    'en/enterprise',
    'gigra/waitlist/confirm',
    'gigra/waitlist/unsubscribe',
    'en/gigra/waitlist/confirm',
    'en/gigra/waitlist/unsubscribe',
    'fonts',
    'assets',
    'gigra/demos',
  ];
  await Promise.all(paths.map((path) => mkdir(join(distDir, path), { recursive: true })));
  await Promise.all([
    writeFile(join(distDir, 'index.html'), '<main>Website</main>'.repeat(100)),
    writeFile(join(distDir, 'research/index.html'), '<main>Research zh-TW</main>'),
    writeFile(join(distDir, 'en/research/index.html'), '<main>Research en</main>'),
    writeFile(join(distDir, 'enterprise/index.html'), '<main>Enterprise zh-TW</main>'),
    writeFile(join(distDir, 'en/enterprise/index.html'), '<main>Enterprise en</main>'),
    writeFile(join(distDir, 'gigra/waitlist/confirm/index.html'), '<h1>確認 Gigra 候補名單登記</h1>'),
    writeFile(join(distDir, 'gigra/waitlist/unsubscribe/index.html'), '<h1>刪除候補名單資料</h1>'),
    writeFile(join(distDir, 'en/gigra/waitlist/confirm/index.html'), '<h1>Confirm your Gigra waitlist signup</h1>'),
    writeFile(join(distDir, 'en/gigra/waitlist/unsubscribe/index.html'), '<h1>Delete your waitlist entry</h1>'),
    writeFile(join(distDir, 'assets/index-Ab123_-9.js'), 'export {};'),
    writeFile(join(distDir, 'gigra/demos/sample.m4a'), audioFixture),
    writeFile(join(distDir, 'gigra/demos/sample.mp3'), audioFixture),
    writeFile(join(distDir, '.env'), 'SECRET=do_not_expose\n'),
    writeFile(join(distDir, '.git/HEAD'), 'ref: refs/heads/main\n'),
    writeFile(join(distDir, '.git/config'), '[core]\n'),
    writeFile(join(distDir, '.well-known/unknown'), 'not-allowed\n'),
    writeFile(join(distDir, '.well-known/other'), 'not-allowed\n'),
    cp('public/.well-known/security.txt', join(distDir, '.well-known/security.txt')),
    cp('public/duduclaw/privacy/index.html', join(distDir, 'duduclaw/privacy/index.html')),
    cp('public/privacy.html', join(distDir, 'privacy.html')),
    cp('public/terms.html', join(distDir, 'terms.html')),
    cp('public/fonts/UncutSans-Variable.woff2', join(distDir, 'fonts/UncutSans-Variable.woff2')),
    cp('public/plausible-init.js', join(distDir, 'plausible-init.js')),
  ]);
});
after(() => rm(distDir, { recursive: true, force: true }));

function memoryFirestore() {
  const records = new Map();
  const cohorts = new Map();
  const collections = { waitlist_entries: records, [cohortCollection]: cohorts };
  let version = 0;
  let writes = 0;
  let retries = 0;
  let failCommit = false;
  let rendezvous;
  const snapshot = (ref, map) => ({
    id: ref.id,
    ref,
    data: () => structuredClone(map.get(ref.id)),
  });

  function query(collection, filters = []) {
    return {
      collection,
      filters,
      where: (key, operator, value) => query(collection, [...filters, { key, operator, value }]),
      limit: (limit) => ({ ...query(collection, filters), max: limit }),
      async get() {
        return select(this, collections[collection]);
      },
    };
  }

  function select(target, map) {
    const docs = [...map].filter(([, row]) => target.filters.every(({ key, operator, value }) => {
      if (operator === '>=') return row[key] >= value;
      if (operator === '<=') return row[key] <= value;
      assert.equal(operator, 'array-contains');
      return row[key]?.includes(value);
    })).map(([id]) => snapshot({ collection: target.collection, id }, map));
    return { docs: docs.slice(0, target.max) };
  }

  function applyFields(original, fields) {
    const next = { ...original };
    for (const [key, value] of Object.entries(fields)) {
      if (deletion.isEqual(value)) delete next[key];
      else if (value && typeof value.operand === 'number' && FieldValue.increment(value.operand).isEqual(value)) {
        next[key] = (next[key] ?? 0) + value.operand;
      } else next[key] = value;
    }
    return next;
  }

  const db = {
    collection(collection) {
      assert.ok(Object.hasOwn(collections, collection));
      return {
        ...query(collection),
        doc: (id) => ({ id, collection, get: async () => snapshot({ id, collection }, collections[collection]) }),
      };
    },
    async runTransaction(operation) {
      for (;;) {
        const readVersion = version;
        const draft = Object.fromEntries(Object.entries(collections).map(([name, map]) => [name, new Map(map)]));
        let changed = 0;
        const result = await operation({
          async get(target) {
            assert.equal(changed, 0, 'Firestore requires reads before writes');
            const map = draft[target.collection];
            return target.filters ? select(target, map) : snapshot(target, map);
          },
          set(ref, data, options) {
            const map = draft[ref.collection];
            map.set(ref.id, applyFields(options?.merge ? map.get(ref.id) : {}, data));
            changed += 1;
          },
          update(ref, data) {
            const map = draft[ref.collection];
            assert.ok(map.has(ref.id), 'Firestore update requires an existing document');
            map.set(ref.id, applyFields(map.get(ref.id), data));
            changed += 1;
          },
          delete(ref) {
            draft[ref.collection].delete(ref.id);
            changed += 1;
          },
        });
        if (rendezvous) {
          const pair = rendezvous;
          pair.remaining -= 1;
          if (pair.remaining === 0) {
            rendezvous = undefined;
            pair.release();
          }
          await pair.ready;
        }
        if (changed === 0) return result;
        if (failCommit) {
          failCommit = false;
          throw new Error('injected atomic commit failure');
        }
        if (readVersion !== version) {
          retries += 1;
          continue;
        }
        for (const [name, map] of Object.entries(draft)) {
          collections[name].clear();
          for (const [id, row] of map) collections[name].set(id, row);
        }
        writes += changed;
        version += 1;
        return result;
      }
    },
  };
  return {
    db, records, cohorts, writes: () => writes, retries: () => retries,
    failNextCommit: () => { failCommit = true; },
    interleaveNextPair: () => {
      const { promise, resolve } = Promise.withResolvers();
      rendezvous = { remaining: 2, ready: promise, release: resolve };
    },
    expirePending: (time) => {
      for (const [id, record] of records) {
        if (record.expiresAt?.getTime() <= time) {
          records.delete(id);
          version += 1;
        }
      }
    },
  };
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
  const get = (path, headers, init = {}) => fetch(`http://127.0.0.1:${port}${path}`, { headers, ...init });
  const head = (path, headers, init = {}) => fetch(`http://127.0.0.1:${port}${path}`, { method: 'HEAD', headers, ...init });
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
  assert.equal(entry.expiresAt.getTime(), f.now() + PENDING_TTL_MS + 1);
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
  assert.equal(f.writes(), 2);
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
  f.advance(PENDING_TTL_MS + 1);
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

test('cohort submission pins UTC date, locale and four UTMs through mock transaction retries and resends', async (t) => {
  const f = await fixture(t, { max: 20 });
  const before = f.now();
  const changed = { ...signup, locale: 'zh-TW', utm_source: 'threads', utm_medium: 'social', utm_campaign: 'gigra_beta' };
  f.interleaveNextPair();
  const attempts = await Promise.all(Array.from({ length: 4 }, () => f.post(api, signup)));
  assert.deepEqual(attempts.map(({ status }) => status), [200, 200, 200, 200]);
  assert.equal(f.mail.length, 1);
  assert.ok(f.retries() > 0, 'concurrent submissions must exercise transaction retry');
  const pinned = f.records.get(emailHash);
  assert.equal(pinned.cohortDate, '2026-12-22');
  assert.equal(pinned.cohortKey, '2026-12-22|en|newsletter|email|launch|link');
  assert.equal(pinned.createdAt.getTime(), before);
  assert.equal(pinned.cohortLocale, 'en');
  assert.equal(pinned.cohortSubmissionCounted, true);
  assert.deepEqual(pinned.cohortUtm, { utm_source: 'newsletter', utm_medium: 'email', utm_campaign: 'launch', utm_content: 'link' });
  f.advance(24 * 60 * 60 * 1000);
  assert.equal((await f.post(api, changed)).status, 200);
  assert.equal(f.mail.length, 2);
  assert.match(f.mail[1].confirmUrl, /\/gigra\/waitlist/);
  const latest = f.records.get(emailHash);
  for (const key of ['cohortDate', 'createdAt', 'cohortLocale', 'cohortUtm', 'cohortKey', 'cohortSubmissionCounted', 'expiresAt', 'utm']) {
    assert.deepEqual(latest[key], pinned[key]);
  }
  assert.deepEqual([...f.cohorts.values()], [{
    date: '2026-12-22', locale: 'en', ...pinned.cohortUtm, submissions: 1, confirmedWithin7d: 0,
  }]);
  const retries = f.retries();
  f.interleaveNextPair();
  const confirmations = await Promise.all(f.mail.map(({ confirmUrl }) => f.post(api + '/confirm', { token: token(confirmUrl) })));
  assert.deepEqual(confirmations.map(({ status }) => status).sort(), [200, 400]);
  assert.ok(f.retries() > retries, 'concurrent confirmations must exercise transaction retry');
  assert.equal([...f.cohorts.values()][0].confirmedWithin7d, 1);
  assert.equal(f.records.get(emailHash).cohortConfirmedCounted, true);
});

test('separate signups share one cohort atomically and an aborted transaction leaves both collections unchanged', async (t) => {
  const f = await fixture(t, { max: 20 });
  f.interleaveNextPair();
  const responses = await Promise.all([signup, { ...signup, email: 'other@example.invalid' }].map((body) => f.post(api, body)));
  assert.deepEqual(responses.map(({ status }) => status), [200, 200]);
  assert.equal(f.cohorts.size, 1);
  assert.equal([...f.cohorts.values()][0].submissions, 2);
  assert.ok(f.retries() > 0);
  const id = sha256('third@example.invalid');
  const entry = { locale: 'en', utm: signup, confirmTokenHash: 'third-confirm', unsubTokenHash: 'third-unsub' };
  f.failNextCommit();
  await assert.rejects(f.store.createOrRefreshPending(id, entry), /atomic commit/);
  assert.equal(f.records.has(id), false);
  assert.equal([...f.cohorts.values()][0].submissions, 2);
  await f.store.createOrRefreshPending(id, entry);
  f.failNextCommit();
  await assert.rejects(f.store.confirmByTokenHash('third-confirm'), /atomic commit/);
  assert.equal(f.records.get(id).status, 'pending');
  assert.equal([...f.cohorts.values()][0].confirmedWithin7d, 0);
  assert.equal(await f.store.confirmByTokenHash('third-confirm'), 'confirmed');
  assert.equal([...f.cohorts.values()][0].confirmedWithin7d, 1);
  await Promise.all(f.mail.map(({ confirmUrl }) => f.post(api + '/confirm', { token: token(confirmUrl) })));
  assert.equal([...f.cohorts.values()][0].confirmedWithin7d, 3);
  assert.equal(await f.store.confirmByTokenHash('third-confirm'), 'invalid');
});

test('exactly seven days counts, but a fresh confirmation link after seven days does not', async (t) => {
  const f = await fixture(t, { max: 20 });
  await f.post(api, signup);
  const late = { ...signup, email: 'late@example.invalid' };
  await f.post(api, late);
  const originalLate = token(f.mail[1].confirmUrl);
  f.advance(PENDING_TTL_MS);
  const exact = await f.post(api + '/confirm', { token: token(f.mail[0].confirmUrl) });
  assert.equal(exact.status, 200);
  assert.equal(f.records.get(emailHash).confirmedAt.getTime() - f.records.get(emailHash).createdAt.getTime(), PENDING_TTL_MS);
  assert.equal(f.records.get(emailHash).cohortConfirmedCounted, true);
  f.advance(1);
  assert.equal((await f.post(api + '/confirm', { token: originalLate })).status, 410);
  await f.post(api, { ...late, utm_source: 'threads' });
  assert.equal((await f.post(api + '/confirm', { token: originalLate })).status, 400);
  assert.equal((await f.post(api + '/confirm', { token: token(f.mail[2].confirmUrl) })).status, 200);
  const lateEntry = f.records.get(sha256(late.email));
  assert.equal(lateEntry.confirmedAt.getTime() - lateEntry.createdAt.getTime(), PENDING_TTL_MS + 1);
  assert.equal(lateEntry.cohortConfirmedCounted, undefined);
  assert.deepEqual([...f.cohorts.values()].map(({ submissions, confirmedWithin7d }) => [submissions, confirmedWithin7d]), [[2, 1]]);
});

test('TTL and unsubscribe remove individual records while retaining anonymous counts and invalidating old tokens', async (t) => {
  const f = await fixture(t, { max: 20 });
  await f.post(api, signup);
  await f.post(api, { ...signup, email: 'confirmed@example.invalid' });
  await f.post(api, { ...signup, email: 'unsubscribed@example.invalid' });
  assert.equal((await f.post(api + '/confirm', { token: token(f.mail[1].confirmUrl) })).status, 200);
  for (const { confirmUrl, unsubscribeUrl } of f.mail.slice(1)) {
    assert.equal((await f.post(api + '/unsubscribe', { token: token(unsubscribeUrl) })).status, 200);
    assert.equal((await f.post(api + '/confirm', { token: token(confirmUrl) })).status, 400);
    assert.equal((await f.post(api + '/unsubscribe', { token: token(unsubscribeUrl) })).status, 400);
  }
  f.advance(PENDING_TTL_MS + 1);
  const expiring = token(f.mail[0].confirmUrl);
  assert.equal((await f.post(api + '/confirm', { token: expiring })).status, 410);
  f.expirePending(f.now());
  assert.equal(f.records.size, 0);
  assert.equal((await f.post(api + '/confirm', { token: expiring })).status, 400);
  assert.deepEqual([...f.cohorts.values()].map(({ submissions, confirmedWithin7d }) => [submissions, confirmedWithin7d]), [[3, 1]]);
});

test('existing entries can resend and confirm without being backfilled into anonymous cohorts', async (t) => {
  const f = await fixture(t);
  const previousDate = new Date(f.now() - RESEND_COOLDOWN_MS);
  f.records.set(emailHash, {
    email: 'artist@example.net', locale: 'en', utm: { utm_source: 'legacy' },
    status: 'pending', lastSendAttemptAt: previousDate, expiresAt: new Date(f.now() + PENDING_TTL_MS),
    confirmTokenHashes: [], unsubTokenHashes: [],
  });
  await f.post(api, signup);
  assert.equal((await f.post(api + '/confirm', { token: token(f.mail[0].confirmUrl) })).status, 200);
  const entry = f.records.get(emailHash);
  assert.deepEqual(entry.utm, { utm_source: 'legacy' });
  assert.equal(entry.cohortDate, undefined);
  assert.equal(entry.cohortConfirmedCounted, undefined);
  assert.equal(f.cohorts.size, 0);
});

test('retired campaign uses its saved cohort key in confirmation and preserves the historical report label', async (t) => {
  const f = await fixture(t);
  await f.post(api, signup);
  const [activeKey, active] = [...f.cohorts][0];
  const label = 'retired_synthetic_campaign';
  assert.equal(extractUtmSearch('?utm_campaign=' + label), '');
  const retiredKey = activeKey.replace('|launch|', '|' + label + '|');
  const retired = { ...active, utm_campaign: label };
  f.cohorts.set(retiredKey, retired);
  const entry = f.records.get(emailHash);
  Object.assign(entry, { cohortKey: retiredKey, cohortUtm: { ...entry.cohortUtm, utm_campaign: label } });
  const noneKey = activeKey.replace('|launch|', '|(none)|');
  f.cohorts.set(noneKey, { ...active, utm_campaign: '(none)' });

  assert.equal((await f.post(api + '/confirm', { token: token(f.mail[0].confirmUrl) })).status, 200);
  const confirmed = { ...retired, confirmedWithin7d: 1 };
  assert.deepEqual(f.cohorts.get(retiredKey), confirmed);
  assert.equal(f.cohorts.get(noneKey).confirmedWithin7d, 0);
  assert.equal(f.cohorts.get(activeKey).confirmedWithin7d, 0);
  assert.deepEqual((await readCohortReport(f.db)).groups.find((row) => row.utm_campaign === label), confirmed);

  const input = join(distDir, 'retired-cohort-test.json');
  await writeFile(input, JSON.stringify([{ ...confirmed, cohortKey: retiredKey }]));
  const output = execFileSync(process.execPath, ['server/scripts/waitlist-cohorts.mjs', '--input', input], { encoding: 'utf8' });
  assert.deepEqual(JSON.parse(output), {
    groups: [confirmed], totals: { submissions: 1, confirmedWithin7d: 1 },
  });
});

test('anonymous CLI never emits token-shaped or unregistered UTM labels, with or without a cohort key', async () => {
  const privateValue = 't' + 'abc123_-'.repeat(5) + 'yz';
  assert.equal(isToken(privateValue), true);
  const row = {
    date: '2026-12-22', locale: 'en',
    utm_source: 'newsletter', utm_medium: 'email', utm_campaign: privateValue,
    utm_content: 'unregistered-label', submissions: 2, confirmedWithin7d: 1,
  };
  const safeRow = { ...row, utm_campaign: '(none)', utm_content: '(none)' };
  const input = join(distDir, 'unsafe-historical-cohort-test.json');
  const args = ['server/scripts/waitlist-cohorts.mjs', '--input', input];

  for (const cohort of [row, { ...row, cohortKey: cohortKey(safeRow) }]) {
    await writeFile(input, JSON.stringify([cohort]));
    const output = execFileSync(process.execPath, args, { encoding: 'utf8' });
    assert.ok(!output.includes(privateValue));
    assert.deepEqual(JSON.parse(output), {
      groups: [safeRow], totals: { submissions: 2, confirmedWithin7d: 1 },
    });
  }

  const unsafeKey = cohortKey({ ...safeRow, utm_campaign: privateValue });
  await writeFile(input, JSON.stringify([{ ...row, cohortKey: unsafeKey }]));
  const result = spawnSync(process.execPath, args, { encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /Cohort key does not match/);
  assert.ok(!result.stderr.includes(privateValue));
});

test('anonymous report filters UTC dates, groups counts and exposes only the allowed dimensions', async (t) => {
  const f = await fixture(t);
  await f.post(api, { ...signup, utm_source: 'user@example.invalid', utm_campaign: 'a'.repeat(64), utm_content: 'alice-smith' });
  const [id, row] = [...f.cohorts][0];
  assert.equal(id, '2026-12-22|en|(none)|email|(none)|(none)');
  assert.equal(f.records.get(emailHash).utm.utm_term, 'daw');
  const extra = { email: 'user@example.invalid', token: 'private-token', emailHash, individualId: 'private-id' };
  const later = { ...row, date: '2026-12-23', locale: 'zh-TW' };
  f.cohorts.set(id.replace('2026-12-22|en', '2026-12-23|zh-TW'), later);
  const range = { from: '2026-12-22', to: '2026-12-22' };
  assert.deepEqual(await readCohortReport(f.db), { groups: [row, later], totals: { submissions: 2, confirmedWithin7d: 0 } });
  const report = await readCohortReport(f.db, range);
  assert.deepEqual(report, { groups: [row], totals: { submissions: 1, confirmedWithin7d: 0 } });
  const input = join(distDir, 'anonymous-cohort-test.json');
  await writeFile(input, JSON.stringify([{ ...row, ...extra }, { ...row, utm_source: extra.email, ...extra }, later]));
  const args = ['server/scripts/waitlist-cohorts.mjs', '--input', input, '--from', range.from, '--to', range.to];
  const output = execFileSync(process.execPath, args, { encoding: 'utf8' });
  assert.deepEqual(JSON.parse(output), { groups: [{ ...row, submissions: 2 }], totals: { submissions: 2, confirmedWithin7d: 0 } });
  assert.doesNotMatch(output, /example\.invalid|private-|emailHash|individualId|utm_term|@|[a-f0-9]{64}/);
  await assert.rejects(readCohortReport(f.db, { from: '2026-02-30' }), /valid UTC/);
  await assert.rejects(readCohortReport(f.db, { from: range.from, to: '2026-12-21' }), /on or before/);
});

test('serves health, directory indexes, SPA, gzip, caching and security headers', async (t) => {
  const f = await fixture(t);
  const health = await f.get('/health');
  assert.equal(health.status, 200);
  assert.equal(await health.text(), 'ok');
  const home = await f.get('/', { 'Accept-Encoding': 'gzip' });
  const csp = home.headers.get('content-security-policy');
  assert.match(csp, /(?:^|; )script-src 'self';/);
  assert.match(csp, /img-src 'self' data:;/);
  assert.match(csp, /media-src 'self';/);
  assert.match(csp, /connect-src 'self' https:\/\/plausible\.io;/);
  assert.doesNotMatch(csp, /script-src[^;]*unsafe-inline/i);
  assert.doesNotMatch(csp, /unsafe-eval|google-analytics|googletagmanager|fonts\.google/i);
  const initScript = await f.get('/plausible-init.js');
  assert.equal(initScript.status, 200);
  assert.match(initScript.headers.get('content-type'), /text\/javascript/);
  const initSource = await initScript.text();
  assert.match(initSource, /import \{ init \} from '\.\/vendor\/plausible-tracker\.js'/);
  assert.match(initSource, /domain: 'dudustudio\.monster'/);
  for (const feature of ['formSubmissions', 'fileDownloads', 'outboundLinks']) {
    assert.match(initSource, new RegExp(`\\b${feature}: false`));
  }
  assert.match(csp, /(?:^|; )style-src 'self';/);
  for (const header of ['x-frame-options', 'x-content-type-options', 'referrer-policy', 'permissions-policy', 'strict-transport-security']) {
    assert.ok(home.headers.get(header));
  }
  assert.equal(home.headers.get('x-xss-protection'), null);
  assert.equal(home.headers.get('content-encoding'), 'gzip');
  assert.match(await home.text(), /Website/);
  assert.equal((await f.get('/', { 'Accept-Encoding': 'gzip;q=0' })).headers.get('content-encoding'), null);
  assert.equal((await f.get('/duduclaw/privacy/')).status, 200);
  // Known SPA routes fall back to /index.html when not individually prerendered.
  assert.match(await (await f.get('/en/')).text(), /Website/);
  assert.match(await (await f.get('/gigra/pricing/')).text(), /Website/);
  assert.match(await (await f.get('/en/gigra/waitlist')).text(), /Website/);
  // Unknown paths must return real HTTP 404 instead of soft-200 SPA fallback.
  const unknown = await f.get('/spa/deep-link');
  assert.equal(unknown.status, 404);
  assert.equal(unknown.headers.get('x-robots-tag'), 'noindex, nofollow');
  assert.equal(unknown.headers.get('cache-control'), 'no-store');
  assert.doesNotMatch(await unknown.text(), /Website/);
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
  assert.equal((await f.post(api, signup, { 'Content-Type': 'application/x-www-form-urlencoded' })).status, 415);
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
    '/gigra/confirm/index.html',
    '/gigra/unsubscribe',
    '/gigra/unsubscribe/',
    '/gigra/unsubscribe/index.html',
    '/en/gigra/confirm',
    '/en/gigra/confirm/',
    '/en/gigra/confirm/index.html',
    '/en/gigra/unsubscribe',
    '/en/gigra/unsubscribe/',
    '/en/gigra/unsubscribe/index.html',
  ];
  for (const path of shorthandPaths) {
    const res = await f.get(path);
    assert.equal(res.status, 404, `expected 404 for GET ${path}`);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow');
    assert.doesNotMatch(res.headers.get('content-security-policy'), /plausible\.io/i);
    const body = await res.text();
    assert.deepEqual(JSON.parse(body), { error: 'not_found' });
    assert.ok(!body.includes('Website'));

    const headRes = await f.head(path);
    assert.equal(headRes.status, 404, `expected 404 for HEAD ${path}`);
    assert.equal(headRes.headers.get('cache-control'), 'no-store');
    assert.equal(headRes.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(headRes.headers.get('x-robots-tag'), 'noindex, nofollow');
    assert.doesNotMatch(headRes.headers.get('content-security-policy'), /plausible\.io/i);
    assert.equal(await headRes.text(), '');
  }
});

test('direct static index.html entrypoints for waitlist action pages enforce no-store, no-referrer, noindex and zero-analytics CSP', async (t) => {
  const f = await fixture(t);
  const actionPaths = [
    '/gigra/waitlist/confirm',
    '/gigra/waitlist/confirm/',
    '/gigra/waitlist/confirm/index.html',
    '/gigra/waitlist/unsubscribe',
    '/gigra/waitlist/unsubscribe/',
    '/gigra/waitlist/unsubscribe/index.html',
    '/en/gigra/waitlist/confirm',
    '/en/gigra/waitlist/confirm/',
    '/en/gigra/waitlist/confirm/index.html',
    '/en/gigra/waitlist/unsubscribe',
    '/en/gigra/waitlist/unsubscribe/',
    '/en/gigra/waitlist/unsubscribe/index.html',
  ];
  for (const path of actionPaths) {
    const res = await f.get(path);
    assert.equal(res.status, 200, `expected 200 for GET ${path}`);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow');
    const csp = res.headers.get('content-security-policy');
    assert.match(csp, /script-src 'self';/);
    assert.match(csp, /connect-src 'self';/);
    assert.doesNotMatch(csp, /plausible\.io/i);
  }
});

test('warns in production when TRUSTED_PROXY_HOPS is not explicitly configured', () => {
  const warnings = [];
  const logger = { error: (message) => warnings.push(message) };

  assert.equal(resolveProxyHops({ env: { NODE_ENV: 'production' }, logger }), 0);
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /TRUSTED_PROXY_HOPS/);

  warnings.length = 0;
  assert.equal(resolveProxyHops({ env: { NODE_ENV: 'production', TRUSTED_PROXY_HOPS: '1' }, logger }), 1);
  assert.equal(resolveProxyHops({ env: { NODE_ENV: 'production', TRUSTED_PROXY_HOPS: '0' }, logger }), 0);
  assert.equal(resolveProxyHops({ env: { NODE_ENV: 'development' }, logger }), 0);
  assert.equal(warnings.length, 0);

  assert.throws(() => resolveProxyHops({ env: { TRUSTED_PROXY_HOPS: '-1' }, logger }), /Invalid TRUSTED_PROXY_HOPS/);
  assert.throws(() => resolveProxyHops({ env: { TRUSTED_PROXY_HOPS: 'abc' }, logger }), /Invalid TRUSTED_PROXY_HOPS/);

  // Verify createSiteServer also surfaces the production warning at startup.
  const serverWarnings = [];
  const memory = memoryFirestore();
  const server = createSiteServer({
    origin,
    distDir,
    store: createFirestoreStore(memory.db),
    mailer: null,
    env: { NODE_ENV: 'production' },
    logger: { error: (message) => serverWarnings.push(message) },
  });
  server.close();
  assert.equal(serverWarnings.length, 1);
  assert.match(serverWarnings[0], /TRUSTED_PROXY_HOPS/);
});

test('UTM accepts five registered labels and rejects free text, overlength and unrelated query keys', () => {
  const input = '?utm_source=Threads&utm_medium=social&utm_campaign=launch&utm_term=mac_daw&utm_content=hero_cta';
  const expected = '?utm_source=threads&utm_medium=social&utm_campaign=launch&utm_content=hero_cta&utm_term=mac_daw';
  assert.equal(extractUtmSearch(input + '&token=secret&email=user@example.invalid&fbclid=ignored'), expected);
  assert.equal(extractUtmSearch('?utm_source=user%40example.invalid&utm_medium=0912345678&utm_term=alice-smith'), '');
  assert.equal(extractUtmSearch('?utm_campaign=' + 'c'.repeat(250)), '');
  assert.equal(extractUtmSearch('?utm_campaign=launch%00'), '');
  assert.equal(extractUtmSearch('?utm_source=newsletter&utm_medium=   &ref=other'), '?utm_source=newsletter');
  assert.equal(withWaitlistUtm('/en/gigra/waitlist/', expected), '/en/gigra/waitlist/' + expected);
  assert.equal(withWaitlistUtm('/gigra/waitlist/confirm/', expected), '/gigra/waitlist/confirm/');
  assert.equal(withWaitlistUtm('/en/gigra/waitlist/unsubscribe/', expected), '/en/gigra/waitlist/unsubscribe/');
});

test('compliance gate blocks host absolute paths and docs stay portable and aligned', async () => {
  const hostPathSamples = [
    '/Volumes/Build/v3-demolab-tools/run-v3-qa.mjs',
    '/Users/developer/repo/file.md',
    '/home/ubuntu/workspace/script.sh',
    'C:\\Users\\developer\\Desktop\\qa.txt',
  ];
  for (const sample of hostPathSamples) {
    const hits = scanTextForForbidden(`QA path: ${sample}`, 'docs/example.md');
    assert.ok(hits.length > 0, `expected compliance gate to reject host path: ${sample}`);
  }

  const featureMap = await readFile('docs/feature-map.md', 'utf8');
  const waitlistSetup = await readFile('docs/ops/gigra-waitlist-setup.md', 'utf8');
  assert.deepEqual(scanTextForForbidden(featureMap, 'docs/feature-map.md'), []);
  assert.deepEqual(scanTextForForbidden(waitlistSetup, 'docs/ops/gigra-waitlist-setup.md'), []);
  assert.doesNotMatch(featureMap, /<PORT>/);
  assert.match(featureMap, /node server\/index\.mjs/);
  assert.match(featureMap, /gigra-waitlist-runtime/);
  assert.match(featureMap, /gigra-waitlist-resend-key:2/);
  assert.match(waitlistSetup, /RUNTIME_SA_NAME=gigra-waitlist-runtime/);
  assert.match(waitlistSetup, /gigra-waitlist-resend-key:<VERSION>/);
  assert.match(waitlistSetup, /gigra-waitlist-resend-key:2/);
  assert.match(waitlistSetup, /GIGRA_SECRET_VERSION="\$\{GIGRA_SECRET_VERSION:-2\}"/);
  assert.doesNotMatch(waitlistSetup, /RESEND_API_KEY=\$SECRET_ID:latest/i);
});

test('frontend Gigra route matcher normalizes all 4 direct action /index.html entrypoints and rejects shorthand 404 paths', () => {
  const directActionCases = [
    ['/gigra/waitlist/confirm/index.html', 'zh-TW', 'waitlist/confirm'],
    ['/gigra/waitlist/unsubscribe/index.html', 'zh-TW', 'waitlist/unsubscribe'],
    ['/en/gigra/waitlist/confirm/index.html', 'en', 'waitlist/confirm'],
    ['/en/gigra/waitlist/unsubscribe/index.html', 'en', 'waitlist/unsubscribe'],
    ['/gigra/waitlist/confirm/', 'zh-TW', 'waitlist/confirm'],
    ['/en/gigra/waitlist/unsubscribe', 'en', 'waitlist/unsubscribe'],
  ];
  for (const [pathname, expectedLang, expectedPage] of directActionCases) {
    const matched = matchGigra(pathname);
    assert.deepEqual(matched, { lang: expectedLang, page: expectedPage }, `unexpected match for ${pathname}`);
    assert.equal(gigraPages.includes(matched.page), true);
    assert.equal(isWaitlistAction(matched.page), true);
    assert.equal(isKnownGigraPath(pathname), true);
    assert.equal(resolveWaitlistActionToken(pathname, '', '#token=abc123'), 'abc123');
    assert.equal(resolveWaitlistActionToken(pathname, '?token=qry456', '#token=abc123'), 'qry456');
  }

  const shorthand404Cases = [
    '/gigra/confirm',
    '/gigra/confirm/',
    '/gigra/confirm/index.html',
    '/gigra/unsubscribe',
    '/gigra/unsubscribe/',
    '/gigra/unsubscribe/index.html',
    '/en/gigra/confirm',
    '/en/gigra/confirm/',
    '/en/gigra/confirm/index.html',
    '/en/gigra/unsubscribe',
    '/en/gigra/unsubscribe/',
    '/en/gigra/unsubscribe/index.html',
  ];
  for (const pathname of shorthand404Cases) {
    const matched = matchGigra(pathname);
    assert.ok(matched, `expected gigra prefix match for ${pathname}`);
    assert.equal(gigraPages.includes(matched.page), false, `${pathname} must not resolve to a valid Gigra page`);
    assert.equal(isWaitlistAction(matched.page), false);
    assert.equal(isKnownGigraPath(pathname), false);
    assert.equal(resolveWaitlistActionToken(pathname, '', '#token=abc123'), undefined);
  }
});

test('validateNginxConfig enforces headers, CSP and 404 rules per location block independently', async () => {
  const realNginx = await readFile('nginx.conf', 'utf8');
  assert.deepEqual(validateNginxConfig(realNginx), []);

  // Dropping Cache-Control: no-store inside only the waitlist action block must fail even though shorthand-404 still has it.
  const brokenAction = realNginx.replace(
    /(location ~ \^\/\(\?:en\/\)?\?gigra\/waitlist\/\(\?:confirm\|unsubscribe\)[\s\S]*?)add_header Cache-Control "no-store" always;/,
    '$1',
  );
  const actionErrors = validateNginxConfig(brokenAction);
  assert.ok(
    actionErrors.some((e) => e.includes('[NGINX:waitlist-action]') && e.includes('Cache-Control')),
    `expected block-scoped waitlist-action Cache-Control error, got: ${JSON.stringify(actionErrors)}`,
  );

  // Allowing plausible.io inside the waitlist action block CSP must fail.
  const plausibleInAction = realNginx.replace(
    /(location ~ \^\/\(\?:en\/\)?\?gigra\/waitlist\/\(\?:confirm\|unsubscribe\)[\s\S]*?)script-src 'self';/,
    "$1script-src 'self' https://plausible.io;",
  );
  const cspErrors = validateNginxConfig(plausibleInAction);
  assert.ok(
    cspErrors.some((e) => e.includes('nginx.conf [waitlist-action]')),
    `expected block-scoped waitlist-action CSP error, got: ${JSON.stringify(cspErrors)}`,
  );

  // Dropping strict return 404 inside only the shorthand-404 block must fail.
  const brokenShorthand = realNginx.replace(/return 404 '[^']*';/, 'try_files $uri /index.html;');
  const shorthandErrors = validateNginxConfig(brokenShorthand);
  assert.ok(
    shorthandErrors.some((e) => e.includes('[NGINX:shorthand-404]') && e.includes('return 404')),
    `expected block-scoped shorthand-404 return 404 error, got: ${JSON.stringify(shorthandErrors)}`,
  );

  // Commenting out return 404 in shorthand-404 or Cache-Control in waitlist-action must fail, while hashes inside quotes stay intact.
  assert.equal(
    stripNginxComments('add_header X-Test "keep#hash" always; # trailing comment\n# full line comment\n'),
    'add_header X-Test "keep#hash" always; \n\n',
  );
  const commentedReturn404 = realNginx.replace(/return 404 '[^']*';/, "# return 404 '{\"error\":\"not_found\"}';");
  const commented404Errors = validateNginxConfig(commentedReturn404);
  assert.ok(
    commented404Errors.some((e) => e.includes('[NGINX:shorthand-404]') && e.includes('return 404')),
    `expected commented return 404 to fail, got: ${JSON.stringify(commented404Errors)}`,
  );

  const commentedCacheControl = realNginx.replace(
    /(location ~ \^\/\(\?:en\/\)?\?gigra\/waitlist\/\(\?:confirm\|unsubscribe\)[\s\S]*?)add_header Cache-Control "no-store" always;/,
    '$1# add_header Cache-Control "no-store" always;',
  );
  const commentedCacheErrors = validateNginxConfig(commentedCacheControl);
  assert.ok(
    commentedCacheErrors.some((e) => e.includes('[NGINX:waitlist-action]') && e.includes('Cache-Control')),
    `expected commented Cache-Control in waitlist-action to fail, got: ${JSON.stringify(commentedCacheErrors)}`,
  );

  const missingSecurityTxt = realNginx.replace(
    /location\s*=\s*\/\.well-known\/security\.txt\s*\{[\s\S]*?\}/,
    '',
  );
  const securityTxtErrors = validateNginxConfig(missingSecurityTxt);
  assert.ok(
    securityTxtErrors.some((e) => e.includes('[NGINX:security-txt]')),
    `expected missing security.txt location error, got: ${JSON.stringify(securityTxtErrors)}`,
  );

  const brokenDotfiles = realNginx.replace(/location\s*~\s*\/\\\.\s*\{[\s\S]*?\}/, '');
  const dotfilesErrors = validateNginxConfig(brokenDotfiles);
  assert.ok(
    dotfilesErrors.some((e) => e.includes('[NGINX:dotfiles]')),
    `expected missing dotfiles deny-all error, got: ${JSON.stringify(dotfilesErrors)}`,
  );
});

test('waitlist form avoids no-JS 415 POST and states double opt-in guidance accurately', async () => {
  const formSource = await readFile('src/gigra/WaitlistForm.jsx', 'utf8');
  assert.doesNotMatch(formSource, /action=\{endpoint\}/);
  assert.doesNotMatch(formSource, /method="post"/i);
  assert.match(formSource, /type=\{hydrated \? 'submit' : 'button'\}/);
  assert.match(formSource, /double opt-in/i);
  assert.match(formSource, /does not automatically add you to the waitlist/i);
  assert.match(formSource, /來信不會自動加入候補名單/);
});

test('company v3 multi-page routes match, resolve metadata, and keep EN enterprise out of the sitemap', async (t) => {
  const routeCases = [
    ['/', { lang: 'zh-TW', page: 'home', path: '/' }],
    ['/en/', { lang: 'en', page: 'home', path: '/en/' }],
    ['/research', { lang: 'zh-TW', page: 'research', path: '/research/' }],
    ['/research/', { lang: 'zh-TW', page: 'research', path: '/research/' }],
    ['/en/research/', { lang: 'en', page: 'research', path: '/en/research/' }],
    ['/enterprise', { lang: 'zh-TW', page: 'enterprise', path: '/enterprise/' }],
    ['/enterprise/', { lang: 'zh-TW', page: 'enterprise', path: '/enterprise/' }],
    ['/en/enterprise/', { lang: 'en', page: 'enterprise', path: '/en/enterprise/' }],
  ];
  for (const [pathname, expected] of routeCases) {
    assert.deepEqual(matchCompany(pathname), expected, `unexpected matchCompany result for ${pathname}`);
  }
  assert.equal(matchCompany('/unknown-path/'), null);
  assert.equal(companyPages.length, 6);
  assert.equal(companyPathFor('zh-TW', 'research'), '/research/');
  assert.equal(companyPathFor('en', 'research'), '/en/research/');
  assert.equal(companyPathFor('zh-TW', 'enterprise'), '/enterprise/');

  const researchMeta = companyMetadata('zh-TW', 'research');
  assert.equal(researchMeta.url, 'https://www.dudustudio.monster/research/');
  assert.equal(researchMeta.noindex, false);

  const enEnterpriseMeta = companyMetadata('en', 'enterprise');
  assert.equal(enEnterpriseMeta.url, 'https://www.dudustudio.monster/en/enterprise/');
  assert.equal(enEnterpriseMeta.noindex, true);

  // Both localized drawers expose the enterprise link.
  assert.equal('enterprise' in companyCopy['zh-TW'].nav, true);
  assert.equal('enterprise' in companyCopy.en.nav, true);

  // Verify Research Lab Switcher has all 4 interactive product tracks in both locales.
  for (const lang of ['zh-TW', 'en']) {
    const ids = companyCopy[lang].labSwitcher.lines.map((line) => line.id);
    assert.deepEqual(ids, ['vettalon', 'duduclaw', 'gigra', 'games']);
  }

  // Verify server returns HTTP 200 for all new multi-page routes (including /en/enterprise/ with zero 500).
  const f = await fixture(t);
  for (const [routePath, expectedText] of [
    ['/research/', 'Research zh-TW'],
    ['/en/research/', 'Research en'],
    ['/enterprise/', 'Enterprise zh-TW'],
    ['/en/enterprise/', 'Enterprise en'],
  ]) {
    const res = await f.get(routePath);
    assert.equal(res.status, 200, `expected HTTP 200 for ${routePath}`);
    assert.match(await res.text(), new RegExp(expectedText));
  }
});

test('legacy homepage hash anchors map cleanly to v3 multi-page targets in both locales', () => {
  const cases = [
    ['/', '#divisions', '/#lab-switcher'],
    ['/en/', '#divisions', '/en/#lab-switcher'],
    ['/', '#track-devsec', '/research/?node=vettalon#architecture-map'],
    ['/en/', '#track-devsec', '/en/research/?node=vettalon#architecture-map'],
    ['/', '#track-creative', '/research/?node=gigra#architecture-map'],
    ['/en/', '#track-creative', '/en/research/?node=gigra#architecture-map'],
    ['/', '#track-enterprise', '/enterprise/#enterprise-scope'],
    ['/en/', '#track-enterprise', '/en/enterprise/#enterprise-scope'],
    ['/', '#about', '/research/#principles'],
    ['/en/', '#about', '/en/research/#principles'],
    ['/', '#contact', '/enterprise/#enterprise-contact'],
    ['/en/', '#contact', '/en/#quick-contact'],
  ];
  for (const [pathname, hash, expected] of cases) {
    assert.equal(resolveLegacyCompanyHash(pathname, hash), expected, `unexpected legacy mapping for ${pathname}${hash}`);
  }
  assert.equal(resolveLegacyCompanyHash('/', '#unknown'), null);
  assert.equal(resolveLegacyCompanyHash('/research/', '#about'), null);
});

test('R2 regression guards: verified versions, ARIA/focus continuity, simulation disclaimer, Gigra aria-current, and canvas motion listener', async () => {
  // Verified public versions & real Vettalon rule code across both locales.
  for (const lang of ['zh-TW', 'en']) {
    const versions = Object.fromEntries(companyCopy[lang].hero.versions.map((v) => [v.name, v.version]));
    assert.deepEqual(versions, { Vettalon: 'v0.17.0', DuDuClaw: 'v1.89.1', Gigra: '0.4.0' });
    for (const { page } of companyPages.filter((route) => route.lang === lang)) {
      const data = companyStructuredData(lang, page);
      const organization = data['@graph']?.find((node) => node['@type'] === 'Organization') ?? data;
      const offer = organization.makesOffer.find(({ itemOffered }) => itemOffered.name === 'DuDuClaw');
      assert.equal(offer?.itemOffered.softwareVersion, 'v1.89.1', `${lang}/${page} DuDuClaw JSON-LD version`);
    }
    const vettalonRules = companyCopy[lang].labSwitcher.lines[0].preview.findings.map((f) => f.rule);
    assert.deepEqual(vettalonRules, ['ST001', 'MC001', 'DC001']);
  }

  const [contentSrc, archSrc, switcherSrc, canvasSrc, gigraSrc] = await Promise.all([
    readFile('src/data/companyContent.js', 'utf8'),
    readFile('src/components/PlanBArchitectureSvg.jsx', 'utf8'),
    readFile('src/components/ResearchLabSwitcher.jsx', 'utf8'),
    readFile('src/components/SignalTopologyCanvas.jsx', 'utf8'),
    readFile('src/gigra/Gigra.jsx', 'utf8'),
  ]);

  // Zero unverified 0.4.3, internal Plan B codenames, local paths, or fourth-wall copy.
  for (const [label, src] of [
    ['companyContent.js', contentSrc],
    ['PlanBArchitectureSvg.jsx', archSrc],
    ['ResearchLabSwitcher.jsx', switcherSrc],
  ]) {
    assert.doesNotMatch(src, /0\.4\.3/, `unverified 0.4.3 in ${label}`);
    assert.doesNotMatch(src, /~\/\.duduclaw/, `local path claim in ${label}`);
    assert.doesNotMatch(src, /不再閱讀長篇|規格牆/, `fourth-wall copy in ${label}`);
    assert.doesNotMatch(src, /方案\s*B|\bPlan\s+B\b/, `internal codename in ${label}`);
  }

  // M3: all 4 tabpanels rendered with hidden toggle + focus recovery refs.
  assert.match(switcherSrc, /hidden=\{!isActive\}/);
  assert.match(switcherSrc, /resetBtnRef\.current\?\.focus\(\)/);
  assert.match(switcherSrc, /approveBtnRef\.current\?\.focus\(\)/);

  // L2: Gigra brand & waitlist nav links expose aria-current="page".
  assert.match(gigraSrc, /className="gx-brand"[\s\S]*?aria-current=\{page === '' \? 'page' : undefined\}/);
  assert.match(gigraSrc, /className="gx-button gx-nav-cta"[\s\S]*?aria-current=\{page === 'waitlist' \? 'page' : undefined\}/);

  // L3: SignalTopologyCanvas subscribes to dynamic prefers-reduced-motion changes and cleans up.
  assert.match(canvasSrc, /motionMedia\.addEventListener\('change',\s*syncMotionPreference\)/);
  assert.match(canvasSrc, /motionMedia\.removeEventListener\('change',\s*syncMotionPreference\)/);
});

test('legal directory redirects and unknown paths enforce 301/404 hygiene without soft-200', async (t) => {
  const f = await fixture(t);
  for (const [source, expectedTarget] of [
    ['/privacy', '/privacy.html'],
    ['/privacy/', '/privacy.html'],
    ['/terms', '/terms.html'],
    ['/terms/', '/terms.html'],
  ]) {
    const getRes = await f.get(source, undefined, { redirect: 'manual' });
    assert.equal(getRes.status, 301, `expected 301 for GET ${source}`);
    assert.equal(getRes.headers.get('location'), expectedTarget);
    assert.equal(getRes.headers.get('strict-transport-security'), 'max-age=31536000');

    const headRes = await f.head(source, undefined, { redirect: 'manual' });
    assert.equal(headRes.status, 301, `expected 301 for HEAD ${source}`);
    assert.equal(headRes.headers.get('location'), expectedTarget);
  }

  for (const missingPath of ['/en/privacy', '/en/privacy/', '/en/terms', '/en/terms/', '/nonexistent-path-check/', '/foo/bar']) {
    const res = await f.get(missingPath, undefined, { redirect: 'manual' });
    assert.equal(res.status, 404, `expected 404 for GET ${missingPath}`);
    assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow');
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.match(res.headers.get('content-security-policy'), /(?:^|; )script-src 'self';/);
    const body = await res.text();
    assert.match(body, /<meta name="robots" content="noindex, nofollow" \/>/);
    assert.doesNotMatch(body, /Website/);

    const headRes = await f.head(missingPath, undefined, { redirect: 'manual' });
    assert.equal(headRes.status, 404, `expected 404 for HEAD ${missingPath}`);
    assert.equal(headRes.headers.get('x-robots-tag'), 'noindex, nofollow');
    assert.equal(await headRes.text(), '');
  }
});

test('precision allowlist serves RFC 9116 /.well-known/security.txt and strictly rejects all other dotfile and traversal vectors', async (t) => {
  const f = await fixture(t);

  const getRes = await f.get('/.well-known/security.txt');
  assert.equal(getRes.status, 200);
  assert.equal(getRes.headers.get('content-type'), 'text/plain; charset=utf-8');
  assert.equal(getRes.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(getRes.headers.get('cache-control'), 'public, max-age=3600');
  for (const header of [
    'x-frame-options',
    'referrer-policy',
    'permissions-policy',
    'strict-transport-security',
    'content-security-policy',
  ]) {
    assert.ok(getRes.headers.get(header), `missing security header ${header}`);
  }
  assert.equal(getRes.headers.get('x-xss-protection'), null);

  const body = await getRes.text();
  assert.match(body, /^Contact:\s*mailto:info@dudustudio\.monster$/m);
  assert.match(body, /^Canonical:\s*https:\/\/www\.dudustudio\.monster\/\.well-known\/security\.txt$/m);
  assert.match(body, /^Preferred-Languages:\s*zh-Hant,\s*en$/m);
  assert.match(body, /^Policy:\s*https:\/\/www\.dudustudio\.monster\/privacy\.html$/m);
  const expiresMatch = body.match(/^Expires:\s*(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))$/m);
  assert.ok(expiresMatch, 'expected valid RFC 3339 Expires line');
  assert.ok(Date.parse(expiresMatch[1]) > Date.now(), 'expected Expires timestamp in the future');

  const headRes = await f.head('/.well-known/security.txt');
  assert.equal(headRes.status, 200);
  assert.equal(headRes.headers.get('content-type'), 'text/plain; charset=utf-8');
  assert.equal(headRes.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(headRes.headers.get('cache-control'), 'public, max-age=3600');
  assert.equal(await headRes.text(), '');

  const postRes = await f.post('/.well-known/security.txt', {});
  assert.equal(postRes.status, 405);
  assert.equal(postRes.headers.get('allow'), 'GET, HEAD');

  // Negative attack vectors must never return 200 even when corresponding dotfiles exist in distDir.
  const attackVectors = [
    '/.env',
    '/.git/config',
    '/.git/HEAD',
    '/.well-known/other',
    '/.well-known/unknown',
    '/.well-known/../.env',
    '/.well-known/../server/index.mjs',
    '/%2ewell-known/security.txt',
    '/.well-known/security.txt/',
    '/.well-known/security.txt/extra',
    '/%2e%2e/.well-known/security.txt',
    '//.well-known/security.txt',
    '/.well-known/%73ecurity.txt',
    '/.WELL-KNOWN/security.txt',
  ];
  for (const vector of attackVectors) {
    const status = await f.raw(vector);
    assert.ok(status === 400 || status === 404, `expected 400/404 for ${vector}, got ${status}`);
    assert.equal(status, 400, `expected strict 400 invalid_path for ${vector}, got ${status}`);
  }
});
