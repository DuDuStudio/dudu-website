import { securityHeaders } from '../server/security.mjs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';

const rootDir = resolve('.');
const distDir = resolve('dist');
const textExts = new Set([
  '.html',
  '.js',
  '.jsx',
  '.mjs',
  '.css',
  '.xml',
  '.txt',
  '.json',
  '.md',
  '.conf',
  '.webmanifest',
  '.svg',
]);

const forbiddenRules = [
  { label: 'Internal GCP project ID', pattern: /louis-460302/i },
  { label: 'Fake LINE URL', pattern: /line\.me\/R\/ti\/p\/@dudustudio/i },
  { label: 'Fake LINE label', pattern: /LINE\s*@dudustudio/i },
  { label: 'Fake LINE handle', pattern: /@dudustudio(?!\.monster\b)/i },
  { label: 'GA4 ID', pattern: /G-VBQXEDKNMH/ },
  { label: 'Google Tag Manager', pattern: /googletagmanager/i },
  { label: 'Google Analytics', pattern: /google-analytics/i },
  { label: 'Google Analytics collect', pattern: /analytics\.google\.com/i },
  { label: 'Google Fonts CSS CDN', pattern: /fonts\.googleapis/i },
  { label: 'Google Fonts static CDN', pattern: /fonts\.gstatic/i },
  { label: 'Old Firebase Hosting template', pattern: /Welcome to Firebase Hosting/i },
  { label: 'Legacy Firebase reference', pattern: /Firebase/i },
  { label: 'Prohibited case (zhihong)', pattern: /志宏/ },
  { label: 'Prohibited case (catering)', pattern: /團膳/ },
  { label: 'Prohibited case (weekly menu)', pattern: /週菜單/ },
  { label: 'Old NewebPay text', pattern: /藍新/ },
  { label: 'Old Gantt chart text', pattern: /甘特圖/ },
  { label: 'Refund fee wording', pattern: /手續費/ },
  { label: 'Legacy Portaly billing', pattern: /\bPortaly\b/i },
  { label: 'Stale 0.3.0 release mention', pattern: /\b0\.3\.0\b/ },
  { label: 'Deprecated repaint claim', pattern: /\brepaint\b/i },
  { label: 'Deprecated song.repaint claim', pattern: /song\.repaint/i },
  { label: 'Deprecated partial repaint (zh)', pattern: /局部重繪/ },
  { label: 'Deprecated partial redo (zh)', pattern: /局部重做/ },
  { label: 'Deprecated partial redo (en)', pattern: /partial redo/i },
  { label: 'Unfinished draft marker', pattern: /draft under review/i },
  { label: 'Unapproved Pair 02 asset reference', pattern: /02-vocal-retake/i },
  { label: 'Stale demo placeholder (zh)', pattern: /0\.4\s*私測實錄準備中/ },
  { label: 'Stale demo placeholder (en)', pattern: /0\.4 private test recording in progress/i },
  { label: 'TBC placeholder', pattern: /\bTBC\b/i },
  { label: 'Unconfirmed placeholder (zh)', pattern: /待確認/ },
  { label: 'Deletion receipt claim (zh)', pattern: /刪除收據/ },
  { label: 'Deletion receipt claim (en)', pattern: /deletion receipts?/i },
  { label: 'Fixed-second deletion claim (zh)', pattern: /固定秒數/ },
  { label: 'Fixed-second deletion claim (en)', pattern: /fixed-second/i },
  { label: 'Unverified PreOrder offer', pattern: /schema\.org\/PreOrder/i },
  { label: 'Legacy ironvox MCP command', pattern: /claude mcp add ironvox/i },
  { label: 'Legacy ironvox name', pattern: /\bironvox\b/i },
  { label: 'Stale date 2026-12-03', pattern: /2026-12-03/ },
  { label: 'Local absolute macOS path', pattern: /\/Users\// },
  { label: 'Legacy Plausible script', pattern: /plausible\.io\/js\/script[^"'\s]*/i },
];

const expectedPlausibleScript = 'https://plausible.io/js/pa-S9W9p3LC1_yYc_S0fq0Ce.js';
const expectedPlausibleInit = '/plausible-init.js';

function walk(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      walk(full, acc);
    } else {
      acc.push(full);
    }
  }
  return acc;
}

function extractBodyBuffer(html, label) {
  const match = html.match(/<body\b[^>]*>[\s\S]*?<\/body>/i);
  if (!match) {
    throw new Error(`Could not extract <body>...</body> from ${label}`);
  }
  return Buffer.from(match[0], 'utf8');
}

function sha256(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

const errors = [];

if (!existsSync(distDir)) {
  console.error('Compliance gate failed: dist/ does not exist. Run npm run build first.');
  process.exit(1);
}

// 1. Scan index.html, src/, public/, dist/, nginx.conf, README.md (excluding this script)
const scanTargets = [
  resolve('index.html'),
  ...walk(resolve('src')),
  ...walk(resolve('public')),
  ...walk(distDir),
  resolve('nginx.conf'),
  resolve('README.md'),
].filter((filePath) => {
  if (!existsSync(filePath)) return false;
  const rel = relative(rootDir, filePath);
  if (rel === 'scripts/compliance-gate.mjs') return false;
  return textExts.has(extname(filePath).toLowerCase());
});

for (const file of scanTargets) {
  const rel = relative(rootDir, file);
  const content = readFileSync(file, 'utf8');
  for (const rule of forbiddenRules) {
    const match = content.match(rule.pattern);
    if (match) {
      errors.push(`[FORBIDDEN] ${rule.label} matched "${match[0]}" in ${rel}`);
    }
  }
}

// 2. Verify PR #14 protected DuDuClaw privacy policy <body> byte/SHA-256 identity
const publicPrivacyPath = resolve('public/duduclaw/privacy/index.html');
const distPrivacyPath = join(distDir, 'duduclaw/privacy/index.html');
let pr14Summary = '';
if (!existsSync(publicPrivacyPath) || !existsSync(distPrivacyPath)) {
  errors.push('[PROTECTED] Missing public or dist duduclaw/privacy/index.html');
} else {
  try {
    const originHtml = execFileSync(
      'git',
      ['show', 'origin/main:public/duduclaw/privacy/index.html'],
      { encoding: 'utf8' },
    );
    const publicHtml = readFileSync(publicPrivacyPath, 'utf8');
    const distHtml = readFileSync(distPrivacyPath, 'utf8');

    const originBody = extractBodyBuffer(originHtml, 'origin/main:public/duduclaw/privacy/index.html');
    const publicBody = extractBodyBuffer(publicHtml, 'public/duduclaw/privacy/index.html');
    const distBody = extractBodyBuffer(distHtml, 'dist/duduclaw/privacy/index.html');

    const originHash = sha256(originBody);
    const publicHash = sha256(publicBody);
    const distHash = sha256(distBody);

    if (publicHash !== originHash || !publicBody.equals(originBody)) {
      errors.push(
        `[PROTECTED] public/duduclaw/privacy/index.html <body> drifted from origin/main (public=${publicHash}, origin=${originHash})`,
      );
    }
    if (distHash !== originHash || !distBody.equals(originBody)) {
      errors.push(
        `[PROTECTED] dist/duduclaw/privacy/index.html <body> drifted from origin/main (dist=${distHash}, origin=${originHash})`,
      );
    }
    pr14Summary = `PR #14 <body> SHA-256 exact match (${originBody.length} bytes, ${originHash.slice(0, 12)})`;
  } catch (err) {
    errors.push(`[PROTECTED] Failed PR #14 <body> comparison: ${err.message}`);
  }
}

function readWebpDimensions(buf) {
  if (buf.length < 30 || buf.subarray(0, 4).toString('ascii') !== 'RIFF' || buf.subarray(8, 12).toString('ascii') !== 'WEBP') {
    return null;
  }
  const chunk = buf.subarray(12, 16).toString('ascii');
  if (chunk === 'VP8X') {
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width, height };
  }
  if (chunk === 'VP8L' && buf.length >= 25 && buf[20] === 0x2f) {
    const bits = buf.readUInt32LE(21);
    return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
  }
  if (chunk === 'VP8 ' && buf.length >= 30) {
    return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  }
  return null;
}

function parseCspDirectives(policyValue, sourceLabel) {
  const directives = new Map();
  for (const rawPart of policyValue.split(';')) {
    const trimmed = rawPart.trim();
    if (!trimmed) continue;
    const tokens = trimmed.split(/\s+/);
    const name = tokens[0].toLowerCase();
    if (directives.has(name)) {
      errors.push(`[CSP] ${sourceLabel} contains duplicate directive "${name}"`);
      continue;
    }
    directives.set(name, tokens.slice(1).join(' '));
  }
  return directives;
}

// 3. Verify Gigra 1200x630 OG image and Wave 1 Hero + Demo assets
const ogPath = join(distDir, 'gigra/og-1200x630.png');
if (!existsSync(ogPath)) {
  errors.push('[REQUIRED] Missing dist/gigra/og-1200x630.png');
} else {
  const buf = readFileSync(ogPath);
  const pngSig = buf.subarray(0, 8).toString('hex');
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (pngSig !== '89504e470d0a1a0a' || width !== 1200 || height !== 630) {
    errors.push(`[ASSET] dist/gigra/og-1200x630.png invalid PNG dimensions: ${width}x${height} (expected 1200x630)`);
  }
}

const wave1AssetSpecs = [
  {
    rel: 'gigra/hero-workspace-2x.png',
    bytes: 194394,
    sha256: 'de6e1cd3f4db68d3fb30bf4990be1e5e62f9d76f95ee35bb9a81ce18d152ebca',
    kind: 'png',
    width: 1440,
    height: 900,
  },
  {
    rel: 'gigra/hero-workspace-2x.webp',
    bytes: 76456,
    sha256: 'e88e9a51fa14a7c0aafa34d6b8054c60693d2190082de5cf2268898d7d7eb8ad',
    kind: 'webp',
    width: 1440,
    height: 900,
  },
  {
    rel: 'gigra/demos/01-vocal-sing-before.m4a',
    bytes: 149489,
    sha256: '2f5a8a4248a98da1a6597f54e8fe77e253ed500986f9c661ac8fb0e6fffc84a8',
    kind: 'm4a',
  },
  {
    rel: 'gigra/demos/01-vocal-sing-before.mp3',
    bytes: 145197,
    sha256: '1e8fc7d95f6fca91a618e0e12d93e76356b29d77f032629c75dabfe98f0651ce',
    kind: 'mp3',
  },
  {
    rel: 'gigra/demos/01-vocal-sing-after.m4a',
    bytes: 149509,
    sha256: 'a1bf2b72084a9bce183b1dcb0aef41dacd6e8a3c34f59d0b5cf7beb7bb06b9f1',
    kind: 'm4a',
  },
  {
    rel: 'gigra/demos/01-vocal-sing-after.mp3',
    bytes: 145197,
    sha256: '615eb0d442d7033fc74f35908f2ab8d44863e466d7f42c797cff08cf2ee9e443',
    kind: 'mp3',
  },
  {
    rel: 'gigra/demos/03-song-generate-before.m4a',
    bytes: 369638,
    sha256: '3eac95c39772b0bcc357a103fb32a15398b66f77e54c1f6d024ed7a868f641b2',
    kind: 'm4a',
  },
  {
    rel: 'gigra/demos/03-song-generate-before.mp3',
    bytes: 361197,
    sha256: 'fccd68880c9f544669032133f834f24112d3ccec5b6a4e12b9cd1ad0b39f5823',
    kind: 'mp3',
  },
  {
    rel: 'gigra/demos/03-song-generate-after.m4a',
    bytes: 369869,
    sha256: 'd2ae68d594329a692dfa5b1759744ff93d2c0c0a04de3802d797a361ab5396dd',
    kind: 'm4a',
  },
  {
    rel: 'gigra/demos/03-song-generate-after.mp3',
    bytes: 361197,
    sha256: '346b2afce49c5d85eee1a547420fc0c0453ae9c8e1289d0ad6c9d8676a1b1b5e',
    kind: 'mp3',
  },
];

const verifiedAssetHashes = { public: new Map(), dist: new Map() };

for (const baseLabel of ['public', 'dist']) {
  const baseDir = baseLabel === 'public' ? resolve('public') : distDir;
  for (const spec of wave1AssetSpecs) {
    const full = join(baseDir, spec.rel);
    if (!existsSync(full)) {
      errors.push(`[REQUIRED] Missing Wave 1 asset: ${baseLabel}/${spec.rel}`);
      continue;
    }
    const buf = readFileSync(full);
    if (buf.length !== spec.bytes) {
      errors.push(`[ASSET] ${baseLabel}/${spec.rel} unexpected byte size: ${buf.length} (expected ${spec.bytes})`);
      continue;
    }
    const actualHash = sha256(buf);
    verifiedAssetHashes[baseLabel].set(spec.rel, actualHash);
    if (actualHash !== spec.sha256) {
      errors.push(`[ASSET] ${baseLabel}/${spec.rel} SHA-256 mismatch: ${actualHash} (expected ${spec.sha256})`);
    }
    if (spec.kind === 'png') {
      const pngSig = buf.subarray(0, 8).toString('hex');
      const width = buf.readUInt32BE(16);
      const height = buf.readUInt32BE(20);
      if (pngSig !== '89504e470d0a1a0a' || width !== spec.width || height !== spec.height) {
        errors.push(`[ASSET] ${baseLabel}/${spec.rel} invalid PNG header or dimensions: ${width}x${height}`);
      }
    } else if (spec.kind === 'webp') {
      const dims = readWebpDimensions(buf);
      if (!dims || dims.width !== spec.width || dims.height !== spec.height) {
        errors.push(`[ASSET] ${baseLabel}/${spec.rel} invalid WebP header or dimensions`);
      }
    } else if (spec.kind === 'm4a') {
      if (buf.length < 12 || buf.subarray(4, 8).toString('ascii') !== 'ftyp') {
        errors.push(`[ASSET] ${baseLabel}/${spec.rel} missing ISO ftyp box header`);
      }
    } else if (spec.kind === 'mp3') {
      const hasId3 = buf.length >= 3 && buf.subarray(0, 3).toString('ascii') === 'ID3';
      const hasMpegSync = buf.length >= 2 && buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
      if (!hasId3 && !hasMpegSync) {
        errors.push(`[ASSET] ${baseLabel}/${spec.rel} missing ID3 or MPEG frame sync header`);
      }
    }
  }
}

for (const spec of wave1AssetSpecs) {
  const pubHash = verifiedAssetHashes.public.get(spec.rel);
  const distHash = verifiedAssetHashes.dist.get(spec.rel);
  if (pubHash && distHash && pubHash !== distHash) {
    errors.push(`[ASSET] public/${spec.rel} and dist/${spec.rel} SHA-256 diverged (${pubHash} vs ${distHash})`);
  }
}

const allowedGigraStaticFiles = new Set([
  'icon-32.png',
  'icon-180.png',
  'icon-192.png',
  'icon-512.png',
  'icon.svg',
  'og-1200x630.png',
  'site.webmanifest',
  ...wave1AssetSpecs.map((spec) => spec.rel.replace(/^gigra\//, '')),
]);

const allowedDistGigraRoutes = new Set([
  'index.html',
  'features/index.html',
  'features/ai/index.html',
  'pricing/index.html',
  'waitlist/index.html',
  'waitlist/confirm/index.html',
  'waitlist/unsubscribe/index.html',
  'release-notes/index.html',
  'manual/index.html',
  'privacy/index.html',
  'terms/index.html',
  'refund/index.html',
]);

for (const [label, dirToCheck, allowRoutes] of [
  ['public/gigra', resolve('public/gigra'), false],
  ['dist/gigra', join(distDir, 'gigra'), true],
]) {
  for (const filePath of walk(dirToCheck)) {
    const relFromGigra = relative(dirToCheck, filePath).replaceAll('\\', '/');
    const isAllowed =
      allowedGigraStaticFiles.has(relFromGigra) || (allowRoutes && allowedDistGigraRoutes.has(relFromGigra));
    if (!isAllowed) {
      errors.push(`[BOUNDARY] Unexpected file in ${label}: ${relFromGigra}`);
    }
  }
}

// 4. Verify local self-hosted font and Plausible init script
const fontPath = join(distDir, 'fonts/UncutSans-Variable.woff2');
if (!existsSync(fontPath) || statSync(fontPath).size < 10000) {
  errors.push('[REQUIRED] Missing or invalid dist/fonts/UncutSans-Variable.woff2');
}
const plausibleInitPath = join(distDir, 'plausible-init.js');
if (!existsSync(plausibleInitPath)) {
  errors.push('[REQUIRED] Missing dist/plausible-init.js');
} else {
  const initContent = readFileSync(plausibleInitPath, 'utf8');
  if (!initContent.includes('window.plausible') || !/plausible\.init\s*\(\s*\{/.test(initContent)) {
    errors.push('[ANALYTICS] dist/plausible-init.js is missing Plausible initialization options');
  }
  for (const key of ['formSubmissions', 'fileDownloads', 'outboundLinks']) {
    if (!new RegExp(`\\b${key}\\s*:\\s*false\\b`).test(initContent)) {
      errors.push(`[ANALYTICS] dist/plausible-init.js must disable ${key}`);
    }
  }
}

// 5. Verify canonical tags and Plausible script on static legal pages
for (const [relPath, expectedCanonical] of [
  ['dist/privacy.html', 'https://www.dudustudio.monster/privacy.html'],
  ['dist/terms.html', 'https://www.dudustudio.monster/terms.html'],
]) {
  const html = readFileSync(resolve(relPath), 'utf8');
  if (!html.includes(`rel="canonical" href="${expectedCanonical}"`)) {
    errors.push(`[SEO] Missing canonical link ${expectedCanonical} in ${relPath}`);
  }
  if (!html.includes(`src="${expectedPlausibleScript}"`) || !html.includes(`src="${expectedPlausibleInit}"`)) {
    errors.push(`[ANALYTICS] Missing upgraded Plausible scripts in ${relPath}`);
  }
}

// 6. Verify all 26 prerendered routes & sitemap entries
const expectedRoutes = [
  '/',
  '/en/',
  ...['', 'features', 'features/ai', 'pricing', 'waitlist', 'release-notes', 'manual', 'privacy', 'terms', 'refund', 'waitlist/confirm', 'waitlist/unsubscribe'].flatMap(
    (p) => [`/gigra${p ? `/${p}` : ''}/`, `/en/gigra${p ? `/${p}` : ''}/`],
  ),
];

const sitemapPath = join(distDir, 'sitemap.xml');
const sitemapXml = existsSync(sitemapPath) ? readFileSync(sitemapPath, 'utf8') : '';
if (!sitemapXml) {
  errors.push('[REQUIRED] Missing dist/sitemap.xml');
}

for (const route of expectedRoutes) {
  const actionPage = /waitlist\/(?:confirm|unsubscribe)\/$/.test(route);
  const htmlPath = route === '/' ? join(distDir, 'index.html') : join(distDir, route.slice(1), 'index.html');
  if (!existsSync(htmlPath)) {
    errors.push(`[ROUTE] Missing prerendered page: dist${route}index.html`);
  } else {
    const html = readFileSync(htmlPath, 'utf8');
    if (actionPage) {
      if (
        !html.includes('content="noindex, nofollow"') ||
        html.includes('data-site-analytics') ||
        html.includes('plausible.io') ||
        html.includes(expectedPlausibleInit)
      ) {
        errors.push(`[ROUTE] Action page must disable indexing and analytics: ${route}`);
      }
    } else if (
      !html.includes(`src="${expectedPlausibleScript}"`) ||
      !html.includes(`src="${expectedPlausibleInit}"`)
    ) {
      errors.push(`[ANALYTICS] Missing upgraded Plausible scripts on route: ${route}`);
    }
    if (html.includes('<div id="root"></div>')) {
      errors.push(`[SSR] Empty root div in dist${route}index.html`);
    }
  }
  const fullUrl = `https://www.dudustudio.monster${route}`;
  if (sitemapXml && sitemapXml.includes(`<loc>${fullUrl}</loc>`) === actionPage) {
    errors.push(`[SITEMAP] Incorrect visibility in dist/sitemap.xml: ${fullUrl}`);
  }
}

// 7. Verify the active CSP and the archived Nginx policy via full directive parsing.
const nginxConfig = readFileSync(resolve('nginx.conf'), 'utf8');
const nginxCspMatch = nginxConfig.match(/add_header\s+Content-Security-Policy\s+"([^"]+)"/i);
if (!nginxCspMatch) {
  errors.push('[CSP] nginx.conf is missing a Content-Security-Policy header');
}

const policies = {
  'server/security.mjs': securityHeaders['Content-Security-Policy'],
  ...(nginxCspMatch ? { 'nginx.conf': nginxCspMatch[1] } : {}),
};
for (const [source, policy] of Object.entries(policies)) {
  const directives = parseCspDirectives(policy, source);
  const scriptSrc = directives.get('script-src');
  if (scriptSrc !== "'self' https://plausible.io") {
    errors.push(`[CSP] ${source} script-src must be exactly "'self' https://plausible.io" (got ${JSON.stringify(scriptSrc)})`);
  }
  const mediaSrc = directives.get('media-src');
  if (mediaSrc !== "'self'") {
    errors.push(`[CSP] ${source} media-src must be exactly "'self'" (got ${JSON.stringify(mediaSrc)})`);
  }
  if (/googletagmanager|google-analytics|analytics\.google\.com|fonts\.googleapis|fonts\.gstatic|unsafe-eval|G-VBQXEDKNMH/i.test(policy)) {
    errors.push(`[CSP] ${source} contains a prohibited directive, identifier or domain`);
  }
}

if (errors.length > 0) {
  console.error(`Compliance gate FAILED with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Compliance gate PASSED: scanned ${scanTargets.length} files across src/, public/, dist/, nginx.conf, README.md; verified 26 prerendered routes, ${pr14Summary}, 1200x630 OG PNG, self-hosted font, canonical links, sitemap, and Node/Nginx CSP.`,
);
