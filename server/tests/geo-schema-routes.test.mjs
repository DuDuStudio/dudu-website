import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { request as httpRequest } from 'node:http';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { createSiteServer, knownSpaRoutes } from '../index.mjs';
import { companyPages } from '../../src/data/companyContent.js';
import { isWaitlistAction, pages as gigraPages, structuredData as gigraStructuredData } from '../../src/gigra/data.js';
import { scanTextForForbidden, validateNginxConfig } from '../../scripts/compliance-gate.mjs';

const PR14_EXPECTED_BYTES = 22_735;
const PR14_EXPECTED_SHA256 = '26c99ad70c075352f8b56c3adb986361f049ae847ee018ead0ec57032ef26ff9';

function extractBodyBuffer(html, label) {
  const match = html.match(/<body\b[^>]*>[\s\S]*?<\/body>/i);
  assert.ok(match, `expected <body>...</body> in ${label}`);
  return Buffer.from(match[0], 'utf8');
}

function sha256Hex(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function assertCompleteOrganization(org, lang, label) {
  assert.equal(org?.['@type'], 'Organization', `${label}: expected Organization type`);
  assert.equal(org.name, 'Dudu Technology Ltd.', `${label}: name`);
  assert.equal(org.legalName, '嘟嘟數位科技有限公司', `${label}: legalName`);
  assert.equal(org.taxID, '94139082', `${label}: taxID`);
  assert.equal(org.url, 'https://www.dudustudio.monster/', `${label}: url`);
  assert.equal(org.address?.['@type'], 'PostalAddress', `${label}: address @type`);
  assert.equal(org.address?.postalCode, '806002', `${label}: postalCode`);
  assert.equal(org.address?.addressCountry, 'TW', `${label}: addressCountry`);
  if (lang === 'en') {
    assert.equal(org.address?.streetAddress, '3F., No. 42, Yixin 2nd Rd., Qianzhen Dist.', `${label}: en streetAddress`);
    assert.equal(org.address?.addressLocality, 'Kaohsiung City', `${label}: en addressLocality`);
  } else {
    assert.equal(org.address?.streetAddress, '一心二路42號3樓', `${label}: zh streetAddress`);
    assert.equal(org.address?.addressLocality, '高雄市前鎮區', `${label}: zh addressLocality`);
  }
}

test('public/llms.txt and public/llms-full.txt align with live product versions and pass forbidden scan', async () => {
  const [llms, llmsFull] = await Promise.all([
    readFile('public/llms.txt', 'utf8'),
    readFile('public/llms-full.txt', 'utf8'),
  ]);

  for (const [label, text] of [
    ['public/llms.txt', llms],
    ['public/llms-full.txt', llmsFull],
  ]) {
    assert.deepEqual(scanTextForForbidden(text, label), [], `${label} must have zero forbidden hits`);
    assert.doesNotMatch(text, /\bv0\.11\.0\b/, `${label} must not contain stale Vettalon v0.11.0`);
    assert.doesNotMatch(text, /\bv1\.1\.0\b/, `${label} must not contain stale vettalon-action v1.1.0`);
    assert.match(text, /\bv0\.16\.0\b/, `${label} must mention Vettalon v0.16.0`);
    assert.match(text, /vettalon-action v1\.2\.0/, `${label} must mention vettalon-action v1.2.0`);
    assert.match(text, /tc-rules-5/, `${label} must mention tc-rules-5`);
    assert.match(text, /dc-rules-1/, `${label} must mention dc-rules-1`);
    assert.match(text, /40 條規則/, `${label} must mention 40 rules`);
    assert.match(text, /Policy-as-Code/, `${label} must mention Policy-as-Code`);
    assert.match(text, /Verified-Only/, `${label} must mention Verified-Only`);
    assert.match(text, /verification-gate/, `${label} must mention four-mode verification-gate`);
    assert.match(text, /\bv1\.89\.0\b/, `${label} must mention DuDuClaw v1.89.0`);
    assert.match(text, /v0\.6\.0 \(pre-GA\)/, `${label} must mention DuDuClaw-OS v0.6.0 (pre-GA)`);
    assert.match(text, /Future Corp/, `${label} must mention Future Corp distributor`);
    assert.match(text, /嘟嘟數位科技有限公司/, `${label} must include zh legalName`);
    assert.match(text, /Dudu Technology Ltd\./, `${label} must include en legalName`);
    assert.match(text, /94139082/, `${label} must include taxID`);
    assert.match(text, /806002 高雄市前鎮區一心二路42號3樓/, `${label} must include registered address`);
    assert.match(text, /Gigra[^\n]*0\.4\.0/, `${label} must mention Gigra 0.4.0`);
    for (const route of ['research/', 'en/research/', 'enterprise/']) {
      assert.ok(text.includes(`https://www.dudustudio.monster/${route}`), `${label} must link to ${route}`);
    }
    assert.match(text, /ToneLab/, `${label} must mention ToneLab`);
    assert.match(text, /Tech Preview/, `${label} must mark ToneLab as Tech Preview`);
  }

  assert.match(llmsFull, /最後更新:\s*2026-12-25/);
});

test('Gigra JSON-LD includes complete Organization author and publisher fields with zero PreOrder', () => {
  for (const lang of ['zh-TW', 'en']) {
    for (const page of gigraPages) {
      const data = gigraStructuredData(lang, page);
      const serialized = JSON.stringify(data);
      assert.doesNotMatch(serialized, /PreOrder/i, `PreOrder offer is forbidden on ${lang}/${page}`);
      const softwareApp = data['@graph'].find((node) => node['@type'] === 'SoftwareApplication');
      assert.ok(softwareApp, `expected SoftwareApplication node on ${lang}/${page}`);
      assertCompleteOrganization(softwareApp.author, lang, `${lang}/${page} author`);
      assertCompleteOrganization(softwareApp.publisher, lang, `${lang}/${page} publisher`);
    }
  }
});

test('knownSpaRoutes stays aligned with non-action company and Gigra pages', () => {
  const expected = new Set([
    ...companyPages.map(({ path }) => (path.length > 1 ? path.replace(/\/+$/, '') : path)),
    ...['zh-TW', 'en'].flatMap((lang) =>
      gigraPages
        .filter((page) => !isWaitlistAction(page))
        .map((page) => `${lang === 'en' ? '/en' : ''}/gigra${page ? `/${page}` : ''}`),
    ),
  ]);
  assert.deepEqual(knownSpaRoutes, expected);
});

test('PR #14 public/duduclaw/privacy/index.html body stays exact 22,735 bytes and SHA-256 unchanged', async () => {
  const html = await readFile('public/duduclaw/privacy/index.html', 'utf8');
  const body = extractBodyBuffer(html, 'public/duduclaw/privacy/index.html');
  assert.equal(body.length, PR14_EXPECTED_BYTES);
  assert.equal(sha256Hex(body), PR14_EXPECTED_SHA256);
});

test('built dist/ satisfies all 28 sitemap URLs, Gigra JSON-LD, 301 legal redirects, 404 hygiene, and PR #14 body identity', async (t) => {
  const distDir = resolve('dist');
  if (!existsSync(resolve(distDir, 'sitemap.xml'))) {
    t.skip('dist/ has not been built yet; run npm run build before full dist verification');
    return;
  }

  const server = createSiteServer({
    distDir,
    origin: 'https://www.dudustudio.monster',
    store: {
      findByEmailHash: async () => null,
      createOrRefreshPending: async () => null,
      confirmByTokenHash: async () => 'invalid',
      deleteByUnsubTokenHash: async () => false,
    },
    mailer: null,
    proxyHops: 0,
  }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((done) => server.close(done)));

  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  const fetchNoRedirect = (path, init) => fetch(`${baseUrl}${path}`, { redirect: 'manual', ...init });
  const rawHttp = (path, method = 'GET') =>
    new Promise((resolvePromise, reject) => {
      const req = httpRequest({ hostname: '127.0.0.1', port, path, method }, (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () =>
          resolvePromise({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
          }),
        );
      });
      req.on('error', reject);
      req.end();
    });

  // 1. All 28 sitemap URLs must return 200.
  const sitemapXml = await readFile(resolve(distDir, 'sitemap.xml'), 'utf8');
  const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 28, `expected 28 sitemap URLs, got ${locs.length}`);
  for (const loc of locs) {
    const pathname = new URL(loc).pathname;
    const res = await fetchNoRedirect(pathname);
    assert.equal(res.status, 200, `expected 200 for sitemap URL ${pathname}`);
    await res.text();
  }

  // 2. Gigra prerendered pages embed valid JSON-LD with complete Organization fields and zero PreOrder.
  for (const [route, lang] of [
    ['/gigra/', 'zh-TW'],
    ['/en/gigra/', 'en'],
    ['/gigra/waitlist/', 'zh-TW'],
    ['/en/gigra/waitlist/', 'en'],
  ]) {
    const res = await fetchNoRedirect(route);
    assert.equal(res.status, 200, `expected 200 for ${route}`);
    const html = await res.text();
    const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(jsonLdMatch, `expected JSON-LD script in ${route}`);
    assert.doesNotMatch(jsonLdMatch[1], /PreOrder/i, `PreOrder forbidden in ${route}`);
    const parsed = JSON.parse(jsonLdMatch[1]);
    const softwareApp = parsed['@graph'].find((node) => node['@type'] === 'SoftwareApplication');
    assert.ok(softwareApp, `expected SoftwareApplication in ${route}`);
    assertCompleteOrganization(softwareApp.author, lang, `${route} author`);
    assertCompleteOrganization(softwareApp.publisher, lang, `${route} publisher`);
  }

  // 3. Directory-style legal paths redirect 301 to existing static .html files; non-existent /en/ legal paths return 404.
  for (const [source, target] of [
    ['/privacy', '/privacy.html'],
    ['/privacy/', '/privacy.html'],
    ['/terms', '/terms.html'],
    ['/terms/', '/terms.html'],
  ]) {
    for (const method of ['GET', 'HEAD']) {
      const res = await fetchNoRedirect(source, { method });
      assert.equal(res.status, 301, `expected 301 for ${method} ${source}`);
      assert.equal(res.headers.get('location'), target);
      assert.equal(res.headers.get('strict-transport-security'), 'max-age=31536000');
      assert.match(res.headers.get('content-security-policy'), /script-src 'self' https:\/\/plausible\.io;/);
      await res.text();
    }
  }

  // 4. Undefined unknown paths (including query strings, encoded paths, /health-check, and direct /404.html)
  //    must return real 404 with noindex, no-store, strict CSP, and zero reflection of request path or query string.
  const unknownCases = [
    { path: '/nonexistent-path-check/', forbiddenTokens: ['nonexistent-path-check'] },
    { path: '/foo/bar', forbiddenTokens: ['/foo/bar'] },
    { path: '/en/privacy', forbiddenTokens: ['/en/privacy'] },
    { path: '/en/privacy/', forbiddenTokens: ['/en/privacy'] },
    { path: '/en/terms', forbiddenTokens: ['/en/terms'] },
    { path: '/en/terms/', forbiddenTokens: ['/en/terms'] },
    {
      path: '/nonexistent-check/?q=unique-query-marker',
      forbiddenTokens: ['nonexistent-check', 'unique-query-marker'],
    },
    {
      path: '/bad%20path%3Cimg%3E',
      forbiddenTokens: ['bad path', 'bad%20path', '<img>', '%3Cimg%3E'],
    },
    { path: '/health-check', forbiddenTokens: ['health-check'] },
    { path: '/404.html', forbiddenTokens: [] },
  ];

  for (const { path: unknownPath, forbiddenTokens } of unknownCases) {
    const res = await fetchNoRedirect(unknownPath);
    assert.equal(res.status, 404, `expected 404 for GET ${unknownPath}`);
    assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow');
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(res.headers.get('strict-transport-security'), 'max-age=31536000');
    const csp = res.headers.get('content-security-policy');
    assert.match(csp, /script-src 'self' https:\/\/plausible\.io;/);
    assert.doesNotMatch(csp, /script-src[^;]*unsafe-inline/i);
    const body = await res.text();
    assert.match(body, /<meta name="robots" content="noindex, nofollow" \/>/);
    assert.doesNotMatch(body, /<script\b/i);
    for (const token of forbiddenTokens) {
      assert.ok(!body.includes(token), `404 body must not reflect "${token}" for ${unknownPath}`);
    }

    const headRes = await fetchNoRedirect(unknownPath, { method: 'HEAD' });
    assert.equal(headRes.status, 404, `expected 404 for HEAD ${unknownPath}`);
    assert.equal(headRes.headers.get('x-robots-tag'), 'noindex, nofollow');
    assert.equal(headRes.headers.get('cache-control'), 'no-store');
    assert.equal(await headRes.text(), '');
  }

  // 4a. Direct requests to internal 404.html variants (/404.html, /404.html/, //404.html) via raw HTTP GET & HEAD
  //     must all return 404 with noindex, no-store, HSTS, and strict CSP (never 200).
  for (const internalPath of ['/404.html', '/404.html/', '//404.html']) {
    for (const method of ['GET', 'HEAD']) {
      const res = await rawHttp(internalPath, method);
      assert.equal(res.status, 404, `expected 404 for raw ${method} ${internalPath}`);
      assert.equal(res.headers['x-robots-tag'], 'noindex, nofollow');
      assert.equal(res.headers['cache-control'], 'no-store');
      assert.equal(res.headers['strict-transport-security'], 'max-age=31536000');
      assert.match(res.headers['content-security-policy'], /script-src 'self' https:\/\/plausible\.io;/);
      if (method === 'HEAD') {
        assert.equal(res.body, '');
      } else {
        assert.match(res.body, /<meta name="robots" content="noindex, nofollow" \/>/);
      }
    }
  }

  // 4b. Exact /health remains 200 ok.
  const healthRes = await fetchNoRedirect('/health');
  assert.equal(healthRes.status, 200);
  assert.equal(await healthRes.text(), 'ok');

  // 5. GET /api/gigra/waitlist returns 405 Method Not Allowed.
  const apiGet = await fetchNoRedirect('/api/gigra/waitlist');
  assert.equal(apiGet.status, 405);
  assert.equal(apiGet.headers.get('allow'), 'POST');
  await apiGet.text();

  // 6. PR #14 /duduclaw/privacy/ served <body> matches exact 22,735 bytes and SHA-256.
  const privacyRes = await fetchNoRedirect('/duduclaw/privacy/');
  assert.equal(privacyRes.status, 200);
  const servedBody = extractBodyBuffer(await privacyRes.text(), 'GET /duduclaw/privacy/');
  assert.equal(servedBody.length, PR14_EXPECTED_BYTES);
  assert.equal(sha256Hex(servedBody), PR14_EXPECTED_SHA256);

  // 7. Static dist/404.html exists, sets noindex/nofollow, and has zero scripts.
  const static404 = await readFile(resolve(distDir, '404.html'), 'utf8');
  assert.match(static404, /<meta name="robots" content="noindex, nofollow" \/>/);
  assert.doesNotMatch(static404, /<script\b/i);
  assert.deepEqual(scanTextForForbidden(static404, 'dist/404.html'), []);
});

test('nginx.conf enforces exact /health, file-checked legal 301s, and internal /404.html security headers', async () => {
  const realNginx = await readFile('nginx.conf', 'utf8');
  assert.deepEqual(validateNginxConfig(realNginx), []);

  // Prefix /health must fail validation.
  const prefixHealth = realNginx.replace('location = /health {', 'location /health {');
  assert.ok(
    validateNginxConfig(prefixHealth).some((e) => e.includes('[NGINX:health]')),
    'expected prefix location /health to fail validation',
  );

  // Strict allowlist mutations for /privacy and /terms blocks: any bypass form or extra directive must fail.
  const privacyMutations = [
    ['unconditional 301 without -f guard', 'return 301 /privacy.html;'],
    ['return 301 moved outside if (-f)', 'if (-f $document_root/privacy.html) {\n        }\n        return 301 /privacy.html;\n        return 404;'],
    ['quoted return "301" outside if (-f)', 'if (-f $document_root/privacy.html) {\n            return 301 /privacy.html;\n        }\n        return "301" /privacy.html;\n        return 404;'],
    ['leading-zero return 0301 outside if (-f)', 'if (-f $document_root/privacy.html) {\n            return 301 /privacy.html;\n        }\n        return 0301 /privacy.html;\n        return 404;'],
    ['extra return 302 outside if (-f)', 'if (-f $document_root/privacy.html) {\n            return 301 /privacy.html;\n        }\n        return 302 /privacy.html;\n        return 404;'],
  ];
  for (const [label, body] of privacyMutations) {
    const mutated = realNginx.replace(
      /location ~ \^\/privacy\/\?\$ \{[\s\S]*?\n {4}\}/,
      `location ~ ^/privacy/?$ {\n        ${body}\n    }`,
    );
    const errs = validateNginxConfig(mutated);
    assert.ok(
      errs.some((e) => e.includes('[NGINX:legal-301-privacy]')),
      `expected mutation (${label}) to fail validation, got: ${JSON.stringify(errs)}`,
    );
  }

  const termsMutations = [
    ['extra return 301 outside if (-f)', 'if (-f $document_root/terms.html) {\n            return 301 /terms.html;\n        }\n        return 301 /terms.html;\n        return 404;'],
    ['return 404 before if (-f)', 'return 404;\n        if (-f $document_root/terms.html) {\n            return 301 /terms.html;\n        }'],
  ];
  for (const [label, body] of termsMutations) {
    const mutated = realNginx.replace(
      /location ~ \^\/terms\/\?\$ \{[\s\S]*?\n {4}\}/,
      `location ~ ^/terms/?$ {\n        ${body}\n    }`,
    );
    const errs = validateNginxConfig(mutated);
    assert.ok(
      errs.some((e) => e.includes('[NGINX:legal-301-terms]')),
      `expected mutation (${label}) to fail validation, got: ${JSON.stringify(errs)}`,
    );
  }

  // Dropping internal, X-Robots-Tag, Cache-Control, or HSTS inside location = /404.html must fail.
  for (const [label, pattern] of [
    ['internal', /(location = \/404\.html \{[\s\S]*?)internal;/],
    ['X-Robots-Tag', /(location = \/404\.html \{[\s\S]*?)add_header X-Robots-Tag "noindex, nofollow" always;/],
    ['Cache-Control', /(location = \/404\.html \{[\s\S]*?)add_header Cache-Control "no-store" always;/],
    ['Strict-Transport-Security', /(location = \/404\.html \{[\s\S]*?)add_header Strict-Transport-Security "max-age=31536000" always;/],
  ]) {
    const mutated = realNginx.replace(pattern, '$1');
    const errs = validateNginxConfig(mutated);
    assert.ok(
      errs.some((e) => e.includes('[NGINX:404-page]')),
      `expected missing ${label} in location = /404.html to fail validation, got: ${JSON.stringify(errs)}`,
    );
  }
});
